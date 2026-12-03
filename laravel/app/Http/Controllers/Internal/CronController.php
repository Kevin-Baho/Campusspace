<?php

namespace App\Http\Controllers\Internal;

use App\Http\Controllers\Controller;
use App\Services\BookingService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class CronController extends Controller
{
    public function __invoke(Request $request, BookingService $svc)
    {
        $secret = (string) config('services.cron.secret');
        $given = (string) $request->bearerToken();
        abort_unless($secret !== '' && hash_equals($secret, $given), 403);

        $lock = Cache::lock('cron_process_bookings', 55);
        if (!$lock->get()) {
            return response()->json(['status' => 'skipped', 'reason' => 'already_running']);
        }

        try {
            return response()->json($svc->processDue());
        } finally {
            $lock->release();
        }
    }
}
