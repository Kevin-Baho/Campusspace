<?php

namespace Tests\Feature;

use App\Models\Booking;
use Carbon\Carbon;

class LibraryBookingTest extends CampusSpaceTestCase
{
    public function test_library_booking_allowed_within_1_hour_before_start_in_valid_window(): void
    {
        $u = $this->user();
        $seat = $this->unit('S1', 'library', 1);

        // Senin 07:00 -> boleh booking 08:00-10:30 (1 jam sebelum masuk, di sesi 08:00-12:00)
        Carbon::setTestNow(Carbon::parse('2026-11-16 07:00:00', config('app.timezone')));
        $this->actingAs($u)->post('/bookings', [
            'facility_unit_id' => $seat->id,
            'start_time' => '08:00',
            'end_time' => '10:30',
        ])->assertRedirect()->assertSessionHasNoErrors();

        $b = Booking::first();
        $this->assertSame('confirmed', $b->status);
        $this->assertSame('08:00', $b->starts_at->format('H:i'));
        $this->assertSame('10:30', $b->ends_at->format('H:i'));
    }

    public function test_library_booking_rejected_more_than_1_hour_before_start(): void
    {
        $u = $this->user();
        $seat = $this->unit('S2', 'library', 1);

        // Senin 06:59 -> tidak boleh booking 08:00 (lebih dari 1 jam sebelum masuk)
        Carbon::setTestNow(Carbon::parse('2026-11-16 06:59:00', config('app.timezone')));
        $this->actingAs($u)->post('/bookings', [
            'facility_unit_id' => $seat->id,
            'start_time' => '08:00',
            'end_time' => '09:30',
        ])->assertSessionHasErrors('start_time');

        $this->assertSame(0, Booking::count());
    }

    public function test_library_booking_outside_operating_windows_is_rejected(): void
    {
        $u = $this->user();
        $room = $this->unit('RD', 'library', 8);

        // Senin 11:30 -> tidak boleh booking menyeberang 12:00-13:00 (11:30-13:30)
        Carbon::setTestNow(Carbon::parse('2026-11-16 11:15:00', config('app.timezone')));
        $this->actingAs($u)->post('/bookings', [
            'facility_unit_id' => $room->id,
            'start_time' => '11:30',
            'end_time' => '13:30',
        ])->assertSessionHasErrors('start_time');

        // Senin 18:35 -> boleh booking sesi malam 19:30-21:30
        Carbon::setTestNow(Carbon::parse('2026-11-16 18:35:00', config('app.timezone')));
        $this->actingAs($u)->post('/bookings', [
            'facility_unit_id' => $room->id,
            'start_time' => '19:30',
            'end_time' => '21:30',
        ])->assertSessionHasNoErrors();
    }

    public function test_library_saturday_night_and_sunday_are_rejected(): void
    {
        $u = $this->user();
        $seat = $this->unit('S3', 'library', 1);

        // Sabtu (2026-11-21) malam 19:30-21:30 ditolak (malam hanya Senin-Jumat)
        Carbon::setTestNow(Carbon::parse('2026-11-21 18:45:00', config('app.timezone')));
        $this->actingAs($u)->post('/bookings', [
            'facility_unit_id' => $seat->id,
            'start_time' => '19:30',
            'end_time' => '21:30',
        ])->assertSessionHasErrors('start_time');

        // Minggu (2026-11-22) siang ditolak (tutup)
        Carbon::setTestNow(Carbon::parse('2026-11-22 08:30:00', config('app.timezone')));
        $this->actingAs($u)->post('/bookings', [
            'facility_unit_id' => $seat->id,
            'start_time' => '09:00',
            'end_time' => '10:00',
        ])->assertSessionHasErrors('start_time');
    }

    public function test_library_facility_page_loads_with_windows(): void
    {
        $u = $this->user();
        $this->unit('S1', 'library', 1);
        $this->actingAs($u)->get('/facilities/library')->assertOk();
    }
}
