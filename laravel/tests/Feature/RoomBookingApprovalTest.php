<?php

namespace Tests\Feature;

use App\Models\Booking;
use Carbon\Carbon;

class RoomBookingApprovalTest extends CampusSpaceTestCase
{
    public function test_room_booking_requires_admin_approval_and_blocks_other_users_while_pending(): void
    {
        $u1 = $this->user();
        $u2 = $this->user();
        $admin = $this->user('admin');
        $room = $this->unit('R-711', 'room', 30);

        // Rabu 2026-11-18 -> booking untuk Kamis 2026-11-19 (H-1), Ruangan 711 kosong 10:00-10:50
        Carbon::setTestNow(Carbon::parse('2026-11-18 09:00:00', config('app.timezone')));

        $this->actingAs($u1)->post('/bookings', [
            'facility_unit_id' => $room->id,
            'booking_date' => '2026-11-19',
            'start_time' => '10:00',
            'end_time' => '10:50',
            'purpose' => 'Rapat Himpunan',
        ])->assertRedirect();

        $b = Booking::first();
        $this->assertSame('pending', $b->status);
        $this->assertSame('2026-11-19', $b->booking_date->toDateString());
        $this->assertNull($b->checkin_deadline_at);

        // Pengguna lain tidak bisa membooking slot yang sama walaupun masih pending
        $this->actingAs($u2)->post('/bookings', [
            'facility_unit_id' => $room->id,
            'booking_date' => '2026-11-19',
            'start_time' => '10:00',
            'end_time' => '10:50',
        ])->assertSessionHasErrors('start_time');

        // QR check-in ditolak untuk ruangan
        $this->actingAs($u1)->post('/check-in', ['token' => $room->qr_token])
            ->assertSessionHasErrors('token');

        // Admin menyetujui booking
        $this->actingAs($admin)->post("/admin/bookings/{$b->id}/approve")
            ->assertSessionHasNoErrors();
        $this->assertSame('confirmed', $b->fresh()->status);

        // Admin membatalkan booking -> slot bisa dibooking pengguna lain
        $this->actingAs($admin)->post("/admin/bookings/{$b->id}/cancel")
            ->assertSessionHasNoErrors();
        $this->assertSame('cancelled', $b->fresh()->status);

        $this->actingAs($u2)->post('/bookings', [
            'facility_unit_id' => $room->id,
            'booking_date' => '2026-11-19',
            'start_time' => '10:00',
            'end_time' => '10:50',
        ])->assertSessionHasNoErrors();
    }

    public function test_room_booking_requires_at_least_1_day_in_advance(): void
    {
        $u = $this->user();
        $r712 = $this->unit('R-712', 'room', 30);

        // Kamis 2026-11-19 pukul 23:59:59 -> tidak boleh booking untuk hari yang sama (Kamis)
        Carbon::setTestNow(Carbon::parse('2026-11-19 23:59:59', config('app.timezone')));
        $this->actingAs($u)->post('/bookings', [
            'facility_unit_id' => $r712->id,
            'booking_date' => '2026-11-19',
            'start_time' => '10:00',
            'end_time' => '10:50',
        ])->assertSessionHasErrors('booking_date');

        // Masih di Kamis 23:59:59 -> boleh booking untuk Jumat 2026-11-20 (slot kosong 09:00-09:50)
        $this->actingAs($u)->post('/bookings', [
            'facility_unit_id' => $r712->id,
            'booking_date' => '2026-11-20',
            'start_time' => '09:00',
            'end_time' => '09:50',
        ])->assertSessionHasNoErrors();
    }

    public function test_classroom_schedule_night_rooms_and_auditorium_are_enforced(): void
    {
        $u1 = $this->user();
        $u2 = $this->user();
        $r711 = $this->unit('R-711', 'room', 30);
        $r722 = $this->unit('R-722', 'room', 30);
        $r714 = $this->unit('R-714', 'room', 30);
        $aud = $this->unit('AUD', 'room', 100);

        // Rabu 2026-11-18 -> booking untuk Kamis 2026-11-19
        Carbon::setTestNow(Carbon::parse('2026-11-18 08:00:00', config('app.timezone')));

        // 711 di luar jam kosong Kamis
        $this->actingAs($u1)->post('/bookings', [
            'facility_unit_id' => $r711->id,
            'booking_date' => '2026-11-19',
            'start_time' => '09:00',
            'end_time' => '09:50',
        ])->assertSessionHasErrors('start_time');

        // 722 tidak ada waktu kosong
        $this->actingAs($u1)->post('/bookings', [
            'facility_unit_id' => $r722->id,
            'booking_date' => '2026-11-19',
            'start_time' => '10:00',
            'end_time' => '10:50',
        ])->assertSessionHasErrors('start_time');

        // 714 tidak bisa dibooking siang hari
        $this->actingAs($u1)->post('/bookings', [
            'facility_unit_id' => $r714->id,
            'booking_date' => '2026-11-19',
            'start_time' => '10:00',
            'end_time' => '11:00',
        ])->assertSessionHasErrors('start_time');

        // Auditorium tidak bisa dibooking siang hari pada Senin-Jumat
        $this->actingAs($u1)->post('/bookings', [
            'facility_unit_id' => $aud->id,
            'booking_date' => '2026-11-19',
            'start_time' => '09:00',
            'end_time' => '11:00',
        ])->assertSessionHasErrors('start_time');

        // Auditorium bisa dibooking malam hari pada Senin-Jumat (18:00-20:00)
        $this->actingAs($u1)->post('/bookings', [
            'facility_unit_id' => $aud->id,
            'booking_date' => '2026-11-19',
            'start_time' => '18:00',
            'end_time' => '20:00',
        ])->assertSessionHasNoErrors();

        // Auditorium pada hari Sabtu 2026-11-21 bisa dibooking 08:00-12:00 / 13:00-17:00, tidak bisa malam
        $this->actingAs($u2)->post('/bookings', [
            'facility_unit_id' => $aud->id,
            'booking_date' => '2026-11-21',
            'start_time' => '18:00',
            'end_time' => '20:00',
        ])->assertSessionHasErrors('start_time');

        $this->actingAs($u2)->post('/bookings', [
            'facility_unit_id' => $aud->id,
            'booking_date' => '2026-11-21',
            'start_time' => '08:00',
            'end_time' => '11:00',
        ])->assertSessionHasNoErrors();

        // Auditorium pada hari Minggu 2026-11-22 ditolak
        $u3 = $this->user();
        $this->actingAs($u3)->post('/bookings', [
            'facility_unit_id' => $aud->id,
            'booking_date' => '2026-11-22',
            'start_time' => '09:00',
            'end_time' => '11:00',
        ])->assertSessionHasErrors('start_time');
    }
}
