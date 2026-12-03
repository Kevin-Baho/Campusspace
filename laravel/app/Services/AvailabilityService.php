<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\FacilityUnit;
use App\Models\SystemSetting;
use App\Support\SqlHelper;
use Carbon\Carbon;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;


class AvailabilityService
{
    /**
     * Jadwal waktu kosong ruangan kelas (Senin=1 ... Minggu=7).
     * Ruangan siang hanya boleh dibooking pada slot kosong
     * di pukul 08:00-12:00 dan 13:00-17:00.
     */
    public const ROOM_DAY_SCHEDULES = [
        'R-711' => [
            4 => [['10:00', '10:50']],
            5 => [
                ['08:00', '08:50'],
                ['09:00', '09:50'],
                ['11:00', '11:50'],
                ['13:00', '13:50'],
                ['14:00', '14:50'],
            ],
        ],
        'R-712' => [
            3 => [['10:00', '10:50'], ['11:00', '11:50']],
            4 => [['10:00', '10:50']],
            5 => [
                ['09:00', '09:50'],
                ['10:00', '10:50'],
                ['11:00', '11:50'],
                ['13:00', '13:50'],
                ['14:00', '14:50'],
            ],
        ],
        'R-721' => [
            2 => [
                ['08:00', '08:50'],
                ['09:00', '09:50'],
                ['13:00', '13:50'],
                ['14:00', '14:50'],
            ],
            4 => [['09:00', '09:50']],
            5 => [
                ['11:00', '11:50'],
                ['13:00', '13:50'],
                ['14:00', '14:50'],
            ],
        ],
        'R-722' => [],
    ];

    public const NIGHT_ROOMS = ['R-714', 'R-723'];

    public const NIGHT_WINDOW = ['17:00', '22:00'];

    public const AUDITORIUM_CODE = 'AUD';

    public const AUDITORIUM_SATURDAY_WINDOWS = [
        ['08:00', '12:00'],
        ['13:00', '17:00'],
    ];

    public const LIBRARY_DAY_WINDOWS = [
        ['08:00', '12:00'],
        ['13:00', '17:00'],
    ];

    public const LIBRARY_NIGHT_WINDOW = ['19:30', '21:30'];

    public function tz(): string
    {
        return config('app.timezone', 'UTC');
    }

    public function now(): Carbon
    {
        return Carbon::now($this->tz());
    }

    public function graceMinutes(): int
    {
        return (int) SystemSetting::get('checkin_grace_minutes', 10);
    }

    /**
     * Apakah unit bebas bentrok pada rentang waktu.
     * Batas waktu yang menempel dianggap tidak bentrok.
     */
    public function isFree(
        int $unitId,
        Carbon $start,
        Carbon $end,
        ?int $ignoreBookingId = null
    ): bool {
        return !Booking::query()
            ->where('facility_unit_id', $unitId)
            ->active()
            ->when(
                $ignoreBookingId,
                fn ($q) => $q->where('id', '!=', $ignoreBookingId)
            )
            ->where('starts_at', '<', $end)
            ->where('ends_at', '>', $start)
            ->exists();
    }

    /**
     * Unit yang sedang terisi sekarang berdasarkan booking aktif.
     */
    public function busyUnitIdsNow(array $unitIds = []): array
    {
        $now = $this->now();

        return Booking::query()
            ->active()
            ->when(
                $unitIds,
                fn ($q) => $q->whereIn('facility_unit_id', $unitIds)
            )
            ->where('starts_at', '<=', $now)
            ->where('ends_at', '>', $now)
            ->pluck('facility_unit_id')
            ->all();
    }

    public function isNightRoom(string $code): bool
    {
        return in_array($code, self::NIGHT_ROOMS, true);
    }

    public function hasCustomRoomSchedule(string $code): bool
    {
        return array_key_exists($code, self::ROOM_DAY_SCHEDULES)
            || $this->isNightRoom($code)
            || $code === self::AUDITORIUM_CODE;
    }

    /**
     * Slot kosong yang diizinkan untuk sebuah ruangan
     * pada tanggal tertentu.
     */
    public function roomAllowedWindowsForDate(
        string $code,
        Carbon $date
    ): ?array {
        if ($this->isNightRoom($code)) {
            return [self::NIGHT_WINDOW];
        }

        if ($code === self::AUDITORIUM_CODE) {
            $dow = $date->dayOfWeekIso;

            if ($dow >= 1 && $dow <= 5) {
                return [self::NIGHT_WINDOW];
            }

            if ($dow === 6) {
                return self::AUDITORIUM_SATURDAY_WINDOWS;
            }

            return [];
        }

        if (!array_key_exists($code, self::ROOM_DAY_SCHEDULES)) {
            return null;
        }

        return self::ROOM_DAY_SCHEDULES[$code][$date->dayOfWeekIso] ?? [];
    }

    /**
     * Ringkasan jadwal mingguan untuk ditampilkan di UI.
     */
    public function roomWeeklySchedule(string $code): ?array
    {
        if ($this->isNightRoom($code)) {
            return [
                'Setiap Hari (Malam)' => ['17:00–22:00'],
            ];
        }

        if ($code === self::AUDITORIUM_CODE) {
            return [
                'Senin – Jumat (Malam)' => ['17:00–22:00'],
                'Sabtu' => ['08:00–12:00', '13:00–17:00'],
            ];
        }

        if (!array_key_exists($code, self::ROOM_DAY_SCHEDULES)) {
            return null;
        }

        $dayNames = [
            1 => 'Senin',
            2 => 'Selasa',
            3 => 'Rabu',
            4 => 'Kamis',
            5 => 'Jumat',
            6 => 'Sabtu',
            7 => 'Minggu',
        ];

        $out = [];

        foreach (self::ROOM_DAY_SCHEDULES[$code] as $dow => $slots) {
            $out[$dayNames[$dow]] = array_map(
                fn ($s) => "{$s[0]}–{$s[1]}",
                $slots
            );
        }

        return $out;
    }

    /**
     * Validasi apakah rentang waktu berada di dalam
     * slot kosong ruangan.
     */
    public function validateRoomSchedule(
        FacilityUnit $unit,
        Carbon $start,
        Carbon $end
    ): ?string {
        $windows = $this->roomAllowedWindowsForDate(
            $unit->code,
            $start
        );

        if ($windows === null) {
            return null;
        }

        if ($this->isNightRoom($unit->code)) {
            $s = $start->format('H:i');
            $e = $end->format('H:i');

            if (
                $s < self::NIGHT_WINDOW[0]
                || $e > self::NIGHT_WINDOW[1]
            ) {
                return "{$unit->name} hanya dapat dibooking pada malam hari ("
                    . self::NIGHT_WINDOW[0]
                    . '–'
                    . self::NIGHT_WINDOW[1]
                    . ').';
            }

            return null;
        }

        if (empty($windows)) {
            return $unit->code === 'R-722'
                ? 'Ruangan 722 tidak memiliki waktu kosong.'
                : "{$unit->name} tidak memiliki waktu kosong pada hari ini.";
        }

        $s = $start->format('H:i');
        $e = $end->format('H:i');

        foreach ($windows as [$wStart, $wEnd]) {
            if ($s >= $wStart && $e <= $wEnd) {
                return null;
            }
        }

        $list = implode(
            ', ',
            array_map(
                fn ($w) => "{$w[0]}–{$w[1]}",
                $windows
            )
        );

        return "{$unit->name} hanya dapat dibooking pada waktu kosong: {$list}.";
    }

    /**
     * Jam operasional perpustakaan yang dapat dibooking
     * pada tanggal tertentu.
     */
    public function libraryAllowedWindowsForDate(Carbon $date): array
    {
        $dow = $date->dayOfWeekIso;

        if ($dow === 7) {
            return [];
        }

        $windows = self::LIBRARY_DAY_WINDOWS;

        if ($dow <= 5) {
            $windows[] = self::LIBRARY_NIGHT_WINDOW;
        }

        return $windows;
    }

    /**
     * Validasi jam operasional dan aturan booking
     * maksimal 1 jam sebelum masuk untuk perpustakaan.
     */
    public function validateLibraryBooking(
        Carbon $start,
        Carbon $end,
        Carbon $now
    ): ?array {
        $windows = $this->libraryAllowedWindowsForDate($start);

        if (empty($windows)) {
            return [
                'start_time',
                'Perpustakaan tutup pada hari Minggu dan tidak dapat dibooking.',
            ];
        }

        $s = $start->format('H:i');
        $e = $end->format('H:i');

        $inWindow = false;

        foreach ($windows as [$wStart, $wEnd]) {
            if ($s >= $wStart && $e <= $wEnd) {
                $inWindow = true;
                break;
            }
        }

        if (!$inWindow) {
            $list = implode(
                ', ',
                array_map(
                    fn ($w) => "{$w[0]}–{$w[1]}",
                    $windows
                )
            );

            return [
                'start_time',
                "Booking perpustakaan hanya tersedia pada pukul: {$list}.",
            ];
        }

        $earliestBookingAt = $start->copy()->subHour();

        if ($now->lt($earliestBookingAt)) {
            return [
                'start_time',
                "Booking perpustakaan hanya dapat dilakukan maksimal 1 jam sebelum jam mulai (dibuka pukul {$earliestBookingAt->format('H:i')}).",
            ];
        }

        return null;
    }

    /**
     * Daftar unit sebuah kategori beserta status ketersediaan.
     */
    public function unitsWithStatus(
        string $category,
        ?Carbon $start = null,
        ?Carbon $end = null,
        array $filters = []
    ) {
        $now = $this->now();

        $units = FacilityUnit::query()
            ->with(['facility.amenities'])
            ->where('is_active', true)
            ->whereHas('facility', fn ($q) => $q
                ->where('category', $category)
                ->where('is_active', true)
            )
            ->when(
                $filters['min_capacity'] ?? null,
                fn ($q, $c) => $q->where('capacity', '>=', (int) $c)
            )
            ->when(
                $filters['amenity'] ?? null,
                fn ($q, $a) => $q->whereHas(
                    'facility.amenities',
                    fn ($x) => $x->where('name', $a)
                )
            )
            ->when(
                $filters['q'] ?? null,
                fn ($q, $term) => $q->where(function ($sub) use ($term) {
                    SqlHelper::applyLike($sub, ['code', 'name', 'location'], $term);
                    $sub->orWhereHas('facility', fn ($f) => SqlHelper::applyLike($f, ['name', 'location'], $term));
                })
            )
            ->orderBy('code')
            ->get();

        $busy = $start && $end
            ? Booking::query()
                ->active()
                ->whereIn('facility_unit_id', $units->pluck('id'))
                ->where('starts_at', '<', $end)
                ->where('ends_at', '>', $start)
                ->pluck('facility_unit_id')
                ->all()
            : $this->busyUnitIdsNow($units->pluck('id')->all());

        return $units->map(function (FacilityUnit $u) use (
            $busy,
            $category,
            $start,
            $end,
            $now
        ) {
            $avail = $u->status === 'available'
                && !in_array($u->id, $busy, true);

            if (
                $category === 'room'
                && $this->hasCustomRoomSchedule($u->code)
            ) {
                $displayDate = $start ?: $now->copy()->addDay();

                $windows = $this->roomAllowedWindowsForDate(
                    $u->code,
                    $displayDate
                ) ?? [];

                $u->setAttribute('schedule_slots', $windows);

                $u->setAttribute(
                    'weekly_schedule',
                    $this->roomWeeklySchedule($u->code)
                );

                $u->setAttribute(
                    'is_night_room',
                    $this->isNightRoom($u->code)
                );

                if ($start && $end) {
                    $avail = $avail
                        && $this->validateRoomSchedule(
                            $u,
                            $start,
                            $end
                        ) === null;
                } else {
                    // Aturan lama: ruangan dengan jadwal mingguan
                    // tetap bisa dipilih untuk booking H-1.
                    $avail = $u->status === 'available'
                        && $u->code !== 'R-722';
                }
            }

            $u->setAttribute('available', $avail);

            return $u;
        });
    }

    /**
     * OPTIMIZED:
     * Ringkasan jumlah unit dan unit tersedia per kategori.
     *
     * Tidak mengambil seluruh objek unit atau relasi amenities.
     * Perhitungan dilakukan langsung melalui query database.
     */
    public function summaryByCategory(): array
    {
        return Cache::remember(
            'campus_summary_by_category',
            30,
            function () {
                $nowStr = $this->now()->toDateTimeString();

                $customRoomCodes = array_merge(
                    array_keys(self::ROOM_DAY_SCHEDULES),
                    self::NIGHT_ROOMS,
                    [self::AUDITORIUM_CODE]
                );
                $placeholders = implode(', ', array_fill(0, count($customRoomCodes), '?'));
                $activePlaceholders = implode(', ', array_fill(0, count(Booking::ACTIVE), '?'));

                $notBusySql = "NOT EXISTS (SELECT 1 FROM bookings WHERE bookings.facility_unit_id = facility_units.id AND bookings.status IN ({$activePlaceholders}) AND bookings.starts_at <= ? AND bookings.ends_at > ?)";

                $availExpr = "SUM(CASE WHEN facility_units.status = 'available' AND ("
                    . "(facilities.category = 'room' AND ((facility_units.code IN ({$placeholders}) AND facility_units.code != ?) OR (facility_units.code NOT IN ({$placeholders}) AND {$notBusySql})))"
                    . " OR (facilities.category != 'room' AND {$notBusySql})"
                    . ") THEN 1 ELSE 0 END) as available";

                $bindings = array_merge(
                    $customRoomCodes,
                    ['R-722'],
                    $customRoomCodes,
                    Booking::ACTIVE,
                    [$nowStr, $nowStr],
                    Booking::ACTIVE,
                    [$nowStr, $nowStr]
                );

                $rows = FacilityUnit::query()
                    ->join('facilities', 'facilities.id', '=', 'facility_units.facility_id')
                    ->where('facility_units.is_active', true)
                    ->where('facilities.is_active', true)
                    ->whereIn('facilities.category', ['library', 'saung', 'room'])
                    ->select('facilities.category')
                    ->selectRaw('COUNT(*) as total')
                    ->selectRaw($availExpr, $bindings)
                    ->groupBy('facilities.category')
                    ->get()
                    ->keyBy('category');

                $out = [];
                foreach (['library', 'saung', 'room'] as $cat) {
                    $row = $rows->get($cat);
                    $out[$cat] = [
                        'total' => (int) ($row->total ?? 0),
                        'available' => (int) ($row->available ?? 0),
                    ];
                }

                return $out;
            }
        );
    }
}