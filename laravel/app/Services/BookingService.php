<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\FacilityUnit;
use App\Models\SystemSetting;
use App\Models\User;
use App\Support\CampusCache;
use Carbon\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class BookingService
{
    public function __construct(
        private AvailabilityService $availability,
        private NotificationService $notifications,
    ) {}

    /**
     * Buat booking. Status ditentukan di sini (bukan dari request/AI).
     * Locking: baris user dikunci (cegah 2 booking aktif paralel dari akun sama) lalu baris unit
     * dikunci (cegah bentrok dari dua pengguna). Di SQLite (test) lockForUpdate diabaikan.
     */
    public function create(User $user, int $unitId, string $startTime, string $endTime, ?string $purpose = null, ?string $bookingDate = null): Booking
    {
        if ($user->isAdmin()) {
            $this->fail('facility_unit_id', 'Akun admin tidak diperbolehkan melakukan booking.');
        }

        $tz = $this->availability->tz();
        $now = $this->availability->now();
        $refDate = $now->toDateString();

        $refStart = Carbon::parse("$refDate $startTime", $tz);
        $refEnd = Carbon::parse("$refDate $endTime", $tz);

        if ($refEnd->lte($refStart)) $this->fail('end_time', 'Jam selesai harus setelah jam mulai.');

        $minutes = $refStart->diffInMinutes($refEnd);
        $min = SystemSetting::get('min_duration_minutes');
        $max = SystemSetting::get('max_duration_minutes');
        if ($min !== null && $minutes < (int) $min) $this->fail('end_time', "Durasi minimal {$min} menit.");
        if ($max !== null && $minutes > (int) $max) $this->fail('end_time', "Durasi maksimal {$max} menit.");

        return DB::transaction(function () use ($user, $unitId, $startTime, $endTime, $purpose, $bookingDate, $now, $tz) {
            User::whereKey($user->id)->lockForUpdate()->first();

            if (Booking::where('user_id', $user->id)->active()->exists()) {
                $this->fail('facility_unit_id', 'Anda sudah memiliki booking aktif. Selesaikan atau batalkan terlebih dahulu.');
            }

            $unit = FacilityUnit::with('facility')->whereKey($unitId)->lockForUpdate()->first();
            if (!$unit || !$unit->is_active || $unit->status !== 'available') {
                $this->fail('facility_unit_id', 'Unit tidak tersedia.');
            }
            $category = $unit->facility?->category;
            $isRoom = $category === 'room';

            $date = $isRoom
                ? ($bookingDate ?: $now->copy()->addDay()->toDateString())
                : $now->toDateString(); // Non-ruangan selalu hari ini

            $start = Carbon::parse("$date $startTime", $tz);
            $end = Carbon::parse("$date $endTime", $tz);

            if ($isRoom) {
                if ($start->copy()->startOfDay()->lte($now->copy()->startOfDay())) {
                    $this->fail('booking_date', 'Booking ruangan harus dilakukan minimal 1 hari sebelumnya (paling lambat pukul 23:59:59 sehari sebelum jadwal).');
                }
                $scheduleError = $this->availability->validateRoomSchedule($unit, $start, $end);
                if ($scheduleError !== null) {
                    $this->fail('start_time', $scheduleError);
                }
            } else {
                if ($start->lt($now->copy()->startOfMinute())) {
                    $this->fail('start_time', 'Jam mulai tidak boleh sudah lewat.');
                }
                if ($category === 'library') {
                    $libError = $this->availability->validateLibraryBooking($start, $end, $now);
                    if ($libError !== null) {
                        $this->fail($libError[0], $libError[1]);
                    }
                }
            }
            if (!$this->availability->isFree($unit->id, $start, $end)) {
                $this->fail('start_time', 'Unit sudah dipesan pada rentang waktu tersebut.');
            }

            $booking = Booking::create([
                'user_id' => $user->id,
                'facility_unit_id' => $unit->id,
                'booking_date' => $date,
                'starts_at' => $start,
                'ends_at' => $end,
                'purpose' => $purpose,
                'status' => $isRoom ? 'pending' : 'confirmed',
                'checkin_deadline_at' => $isRoom ? null : $start->copy()->addMinutes($this->availability->graceMinutes()),
            ]);

            $label = $unit->code;
            if ($isRoom) {
                $this->notifications->forBooking($booking, 'booking_created', 'Menunggu persetujuan admin',
                    "Booking Ruang {$label} ({$start->format('H:i')}–{$end->format('H:i')}) menunggu persetujuan admin.");
                $this->notifications->notifyAdmins(
                    'admin_booking_pending',
                    'Permintaan Konfirmasi Booking Ruangan',
                    "{$user->name} memboking {$unit->name} ({$label}) pada {$date} pukul {$start->format('H:i')}–{$end->format('H:i')} dan membutuhkan konfirmasi admin.",
                    $booking->id
                );
            } else {
                $this->notifications->forBooking($booking, 'booking_created', 'Booking berhasil dibuat',
                    "Unit {$label}, {$start->format('H:i')}–{$end->format('H:i')}. Check-in paling lambat {$booking->checkin_deadline_at->format('H:i')}.");
                $this->notifications->forBooking($booking, 'booking_confirmed', 'Booking dikonfirmasi', "Unit {$label} telah dikonfirmasi.");

                $catLabel = $category === 'library' ? 'Perpustakaan' : 'Saung';
                $this->notifications->notifyAdmins(
                    'admin_booking_report',
                    "Laporan Booking {$catLabel}",
                    "{$user->name} memboking {$unit->name} ({$label}) pada {$date} pukul {$start->format('H:i')}–{$end->format('H:i')}.",
                    $booking->id
                );
            }

            CampusCache::forgetBookingRelated();

            return $booking;
        });
    }

    public function approve(Booking $booking): Booking
    {
        return DB::transaction(function () use ($booking) {
            $b = Booking::with('unit')->whereKey($booking->id)->lockForUpdate()->first();
            if ($b->status !== 'pending') {
                $this->fail('booking', 'Hanya booking berstatus menunggu yang dapat disetujui.');
            }
            $b->update(['status' => 'confirmed']);
            $this->notifications->forBooking($b, 'booking_confirmed', 'Booking disetujui admin', "Booking {$b->unit?->code} telah disetujui oleh admin.");
            CampusCache::forgetBookingRelated();
            return $b;
        });
    }

    public function cancel(Booking $booking): Booking
    {
        return DB::transaction(function () use ($booking) {
            $b = Booking::whereKey($booking->id)->lockForUpdate()->first();
            // Hanya booking yang belum check-in yang bisa dibatalkan pengguna.
            if (!in_array($b->status, ['pending', 'confirmed'], true)) {
                $this->fail('booking', 'Booking ini tidak dapat dibatalkan.');
            }
            $b->update(['status' => 'cancelled', 'cancelled_at' => now()]);
            $this->notifications->forBooking($b, 'booking_cancelled', 'Booking dibatalkan', 'Booking Anda telah dibatalkan.');
            CampusCache::forgetBookingRelated();
            return $b;
        });
    }

    /** Dipanggil scheduler: expire yang lewat batas check-in, selesaikan yang lewat jam selesai, kirim pengingat. */
    public function processDue(): array
    {
        $now = $this->availability->now();
        $expired = $completed = $reminded = 0;

        Booking::where('status', 'confirmed')->where('checkin_deadline_at', '<', $now)->get()
            ->each(function (Booking $b) use (&$expired) {
                $updated = Booking::whereKey($b->id)->where('status', 'confirmed')->update(['status' => 'expired']);
                if ($updated) {
                    $expired++;
                    $this->notifications->forBooking($b, 'booking_expired', 'Booking kedaluwarsa', 'Anda tidak check-in sebelum batas waktu, booking dibatalkan otomatis.');
                }
            });

        Booking::where('status', 'checked_in')->where('ends_at', '<=', $now)->get()
            ->each(function (Booking $b) use (&$completed) {
                $updated = Booking::whereKey($b->id)->where('status', 'checked_in')->update(['status' => 'completed']);
                if ($updated) {
                    $completed++;
                    $this->notifications->forBooking($b, 'booking_completed', 'Booking selesai', 'Terima kasih. Anda dapat memberi ulasan fasilitas.');
                }
            });

        // Booking ruangan yang disetujui admin (tanpa QR check-in) otomatis selesai setelah jam berakhir.
        Booking::where('status', 'confirmed')->whereNull('checkin_deadline_at')->where('ends_at', '<=', $now)->get()
            ->each(function (Booking $b) use (&$completed) {
                $updated = Booking::whereKey($b->id)->where('status', 'confirmed')->update(['status' => 'completed']);
                if ($updated) {
                    $completed++;
                    $this->notifications->forBooking($b, 'booking_completed', 'Booking selesai', 'Terima kasih. Anda dapat memberi ulasan fasilitas.');
                }
            });

        // Pengingat: booking confirmed yang mulai dalam <= 5 menit, sekali saja (atomik).
        Booking::with('unit')
            ->where('status', 'confirmed')
            ->whereNotNull('checkin_deadline_at')
            ->whereNull('reminder_sent_at')
            ->where('starts_at', '<=', $now->copy()->addMinutes(5))
            ->where('starts_at', '>=', $now->copy()->subMinutes(1))
            ->get()
            ->each(function (Booking $b) use (&$reminded) {
                $updated = Booking::whereKey($b->id)->whereNull('reminder_sent_at')->update(['reminder_sent_at' => now()]);
                if ($updated) {
                    $reminded++;
                    $code = $b->unit?->code ?? '-';
                    $this->notifications->forBooking($b, 'checkin_reminder', 'Pengingat check-in', "Segera scan QR di unit {$code}. Batas check-in {$b->checkin_deadline_at->format('H:i')}.");
                }
            });

        if ($expired > 0 || $completed > 0) {
            CampusCache::forgetBookingRelated();
        }

        return compact('expired', 'completed', 'reminded');
    }

    private function fail(string $field, string $message): never
    {
        throw ValidationException::withMessages([$field => $message]);
    }
}
