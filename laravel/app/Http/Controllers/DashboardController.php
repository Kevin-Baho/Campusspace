<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\BookingReview;
use App\Models\Notification;
use App\Services\AvailabilityService;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function __invoke(Request $request, AvailabilityService $availability)
    {
        if ($request->user()->isAdmin()) {
            return redirect()->route('admin.dashboard');
        }

        $uid = $request->user()->id;
        $now = $availability->now();

        // 1. Data statistik personal mahasiswa
        $myActiveBookings = Booking::where('user_id', $uid)->active()->count();
        $myTotalBookings = Booking::where('user_id', $uid)->count();
        $myUnreadNotifications = Notification::where('user_id', $uid)->whereNull('read_at')->count();

        // Rata-rata rating personal atau rating kampus jika belum pernah review
        $myAvgRating = BookingReview::where('user_id', $uid)->avg('rating');
        $campusAvgRating = \Illuminate\Support\Facades\Cache::remember('campus_avg_rating', 60, fn () => BookingReview::avg('rating') ?: 4.8);
        $rating = $myAvgRating ? round((float) $myAvgRating, 1) : round((float) $campusAvgRating, 1);

        $stats = [
            'activeBookings' => $myActiveBookings,
            'totalBookings' => $myTotalBookings,
            'rating' => $rating,
            'unreadNotifications' => $myUnreadNotifications,
        ];

        // 2. Data statistik keseluruhan kampus (Real Campus Statistics) - Dicache 30 detik untuk akselerasi performa
        $campusStats = \Illuminate\Support\Facades\Cache::remember('campus_statistics_data', 30, function () use ($now) {
            $thisMonthStart = $now->copy()->startOfMonth();
            $thisMonthEnd = $now->copy()->endOfMonth();
            $lastMonthStart = $now->copy()->subMonth()->startOfMonth();
            $lastMonthEnd = $now->copy()->subMonth()->endOfMonth();

            $thisMonthTotal = Booking::whereBetween('created_at', [$thisMonthStart, $thisMonthEnd])->count();
            $lastMonthTotal = Booking::whereBetween('created_at', [$lastMonthStart, $lastMonthEnd])->count();

            // Hitung persentase kenaikan/penurunan
            if ($lastMonthTotal > 0) {
                $percentageChange = round((($thisMonthTotal - $lastMonthTotal) / $lastMonthTotal) * 100);
            } else {
                $percentageChange = $thisMonthTotal > 0 ? 100 : 0;
            }

            // Hitung pembagian mingguan W1 (tgl 1-7), W2 (tgl 8-14), W3 (tgl 15-21), W4 (tgl 22-akhir)
            $w1 = Booking::whereYear('created_at', $now->year)->whereMonth('created_at', $now->month)
                ->whereDay('created_at', '<=', 7)->count();
            $w2 = Booking::whereYear('created_at', $now->year)->whereMonth('created_at', $now->month)
                ->whereDay('created_at', '>', 7)->whereDay('created_at', '<=', 14)->count();
            $w3 = Booking::whereYear('created_at', $now->year)->whereMonth('created_at', $now->month)
                ->whereDay('created_at', '>', 14)->whereDay('created_at', '<=', 21)->count();
            $w4 = Booking::whereYear('created_at', $now->year)->whereMonth('created_at', $now->month)
                ->whereDay('created_at', '>', 21)->count();

            return [
                'totalBookingsThisMonth' => $thisMonthTotal ?: Booking::count(),
                'percentageChange' => $percentageChange,
                'weeklyData' => [
                    ['label' => 'W1', 'value' => $w1],
                    ['label' => 'W2', 'value' => $w2],
                    ['label' => 'W3 (Peak)', 'value' => $w3],
                    ['label' => 'W4', 'value' => $w4],
                ],
            ];
        });

        return Inertia::render('Dashboard/Index', [
            'active' => Booking::with('unit.facility')->where('user_id', $uid)->active()->first(),
            'recent' => Booking::with('unit.facility')->where('user_id', $uid)->latest('starts_at')->limit(5)->get(),
            'availability' => $availability->summaryByCategory(),
            'notifications' => Notification::where('user_id', $uid)->latest()->limit(5)->get(),
            'stats' => $stats,
            'campusStats' => $campusStats,
        ]);
    }
}
