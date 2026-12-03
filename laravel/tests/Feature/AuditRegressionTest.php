<?php

namespace Tests\Feature;

use App\Models\Booking;
use App\Models\BookingReview;
use App\Models\Facility;
use App\Models\FacilityUnit;
use App\Models\Notification;
use App\Models\SystemSetting;
use App\Services\AvailabilityService;
use App\Services\BookingService;
use Illuminate\Support\Facades\Cache;

class AuditRegressionTest extends CampusSpaceTestCase
{
    public function test_public_pages_and_diagnostic_removal(): void
    {
        $unit = $this->unit('SAUNG-A', 'saung', 8);

        $this->get('/')->assertOk();
        $this->get('/public-facilities')->assertOk();
        $this->get('/public-facilities/' . $unit->facility_id)->assertOk();
        $this->get('/availability')->assertOk();
        $this->get('/about')->assertOk();
        $this->get('/how-it-works')->assertOk();
        $this->get('/faq')->assertOk();
        $this->get('/_diag/performance')->assertNotFound();
    }

    public function test_admin_dashboard_and_user_search_work_cleanly(): void
    {
        $admin = $this->user('admin');
        $student = $this->user('student');
        $student->forceFill(['name' => 'Budi Santoso'])->save();

        $unit = $this->unit('SAUNG-B', 'saung', 8);
        app(BookingService::class)->create($student, $unit->id, '11:00', '12:00');

        $this->actingAs($admin)->get('/admin')->assertOk();
        $this->actingAs($admin)->get('/admin/users?q=budi')
            ->assertOk()
            ->assertSee('Budi Santoso');
    }

    public function test_qr_hides_units_of_deactivated_facility(): void
    {
        $admin = $this->user('admin');
        $unit = $this->unit('SAUNG-Z', 'saung', 8);

        $this->actingAs($admin)->get('/admin/qr')->assertOk()->assertSee('SAUNG-Z');

        $this->actingAs($admin)->delete('/admin/facilities/' . $unit->facility_id)->assertRedirect();

        $this->actingAs($admin)->get('/admin/qr')->assertOk()->assertDontSee('SAUNG-Z');
    }

    public function test_settings_allows_null_min_duration_and_preserves_omitted_keys(): void
    {
        $admin = $this->user('admin');
        SystemSetting::put('checkin_grace_minutes', 15);

        $this->actingAs($admin)->patch('/admin/settings', [
            'min_duration_minutes' => null,
            'max_duration_minutes' => 120,
        ])->assertSessionHasNoErrors();

        $this->assertSame('120', (string) SystemSetting::get('max_duration_minutes'));
        $this->assertSame('15', (string) SystemSetting::get('checkin_grace_minutes'));

        $this->actingAs($admin)->patch('/admin/settings', [
            'min_duration_minutes' => 60,
            'max_duration_minutes' => 30,
        ])->assertSessionHasErrors('max_duration_minutes');
    }

    public function test_process_due_reminders_are_idempotent_and_cron_requires_secret(): void
    {
        $student = $this->user('student');
        $unit = $this->unit('SAUNG-C', 'saung', 8);

        // Booking starts in 3 minutes (within <= 5 min reminder window)
        $b = app(BookingService::class)->create($student, $unit->id, '10:03', '11:03');

        $svc = app(BookingService::class);
        $first = $svc->processDue();
        $second = $svc->processDue();

        $this->assertSame(1, $first['reminded']);
        $this->assertSame(0, $second['reminded']);
        $this->assertSame(
            1,
            Notification::where('booking_id', $b->id)->where('type', 'checkin_reminder')->count()
        );

        config(['services.cron.secret' => 'test-cron-secret']);
        $this->get('/internal/cron/process-bookings')->assertForbidden();
        $this->withHeaders(['Authorization' => 'Bearer test-cron-secret'])
            ->get('/internal/cron/process-bookings')
            ->assertOk()
            ->assertJsonStructure(['expired', 'completed', 'reminded']);
    }

    public function test_cache_is_invalidated_when_booking_and_facility_mutate(): void
    {
        $student = $this->user('student');
        $unit = $this->unit('SAUNG-D', 'saung', 8);

        $avail = app(AvailabilityService::class);
        $before = $avail->summaryByCategory();
        $this->assertSame(1, $before['saung']['total']);
        $this->assertSame(1, $before['saung']['available']);

        // Book now -> available should immediately become 0 without waiting 30s TTL
        $b = app(BookingService::class)->create($student, $unit->id, '10:00', '11:00');
        $during = $avail->summaryByCategory();
        $this->assertSame(0, $during['saung']['available']);

        // Cancel -> available should immediately return to 1
        app(BookingService::class)->cancel($b);
        $after = $avail->summaryByCategory();
        $this->assertSame(1, $after['saung']['available']);
    }

    public function test_student_dashboard_and_facility_search_work(): void
    {
        $student = $this->user('student');
        $this->unit('SAUNG-E', 'saung', 8);

        $this->actingAs($student)->get('/dashboard')->assertOk();
        $this->actingAs($student)->get('/facilities/saung?q=saung-e')->assertOk();
        $this->actingAs($student)->get('/notifications')->assertOk();
    }

    public function test_persistent_avatar_upload_and_serving(): void
    {
        $student = $this->user('student');
        $png = base64_decode('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=');
        $file = \Illuminate\Http\UploadedFile::fake()->createWithContent('avatar.png', $png);

        $this->actingAs($student)->patch('/profile', [
            'name' => $student->name,
            'email' => $student->email,
            'avatar' => $file,
        ])->assertSessionHasNoErrors();

        $student->refresh();
        $this->assertStringStartsWith('/avatars/' . $student->id, (string) $student->avatar);
        $this->assertNotEmpty($student->avatar_data);

        $this->get('/avatars/' . $student->id)->assertOk();
    }
}
