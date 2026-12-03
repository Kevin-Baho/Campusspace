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

        // 1. Data statistik personal mahasiswa (1 query agregasi)
        $activePlaceholders = implode(', ', array_fill(0, count(Booking::ACTIVE), '?'));
        $myBookingAgg = Booking::where('user_id', $uid)
            ->selectRaw('COUNT(*) as total_bookings')
            ->selectRaw("SUM(CASE WHEN status IN ({$activePlaceholders}) THEN 1 ELSE 0 END) as active_bookings", Booking::ACTIVE)
            ->first();

        $myActiveBookings = (int) ($myBookingAgg->active_bookings ?? 0);
        $myTotalBookings = (int) ($myBookingAgg->total_bookings ?? 0);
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

        // 2. Data statistik keseluruhan kampus (Real Campus Statistics) - 1 query agregasi, dicache 30 detik
        $campusStats = \Illuminate\Support\Facades\Cache::remember('campus_statistics_data', 30, function () use ($now) {
            $thisMonthStart = $now->copy()->startOfMonth();
            $thisMonthEnd = $now->copy()->endOfMonth();
            $lastMonthStart = $now->copy()->subMonth()->startOfMonth();
            $lastMonthEnd = $now->copy()->subMonth()->endOfMonth();

            $w1End = $thisMonthStart->copy()->addDays(6)->endOfDay();
            $w2Start = $thisMonthStart->copy()->addDays(7)->startOfDay();
            $w2End = $thisMonthStart->copy()->addDays(13)->endOfDay();
            $w3Start = $thisMonthStart->copy()->addDays(14)->startOfDay();
            $w3End = $thisMonthStart->copy()->addDays(20)->endOfDay();
            $w4Start = $thisMonthStart->copy()->addDays(21)->startOfDay();

            $agg = Booking::selectRaw('COUNT(*) as all_total')
                ->selectRaw('SUM(CASE WHEN created_at BETWEEN ? AND ? THEN 1 ELSE 0 END) as this_month', [$thisMonthStart, $thisMonthEnd])
                ->selectRaw('SUM(CASE WHEN created_at BETWEEN ? AND ? THEN 1 ELSE 0 END) as last_month', [$lastMonthStart, $lastMonthEnd])
                ->selectRaw('SUM(CASE WHEN created_at BETWEEN ? AND ? THEN 1 ELSE 0 END) as w1', [$thisMonthStart, $w1End])
                ->selectRaw('SUM(CASE WHEN created_at BETWEEN ? AND ? THEN 1 ELSE 0 END) as w2', [$w2Start, $w2End])
                ->selectRaw('SUM(CASE WHEN created_at BETWEEN ? AND ? THEN 1 ELSE 0 END) as w3', [$w3Start, $w3End])
                ->selectRaw('SUM(CASE WHEN created_at BETWEEN ? AND ? THEN 1 ELSE 0 END) as w4', [$w4Start, $thisMonthEnd])
                ->first();

            $thisMonthTotal = (int) ($agg->this_month ?? 0);
            $lastMonthTotal = (int) ($agg->last_month ?? 0);

            if ($lastMonthTotal > 0) {
                $percentageChange = round((($thisMonthTotal - $lastMonthTotal) / $lastMonthTotal) * 100);
            } else {
                $percentageChange = $thisMonthTotal > 0 ? 100 : 0;
            }

            return [
                'totalBookingsThisMonth' => $thisMonthTotal ?: (int) ($agg->all_total ?? 0),
                'percentageChange' => $percentageChange,
                'weeklyData' => [
                    ['label' => 'W1', 'value' => (int) ($agg->w1 ?? 0)],
                    ['label' => 'W2', 'value' => (int) ($agg->w2 ?? 0)],
                    ['label' => 'W3 (Peak)', 'value' => (int) ($agg->w3 ?? 0)],
                    ['label' => 'W4', 'value' => (int) ($agg->w4 ?? 0)],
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
