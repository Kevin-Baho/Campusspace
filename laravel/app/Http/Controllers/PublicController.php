<?php

namespace App\Http\Controllers;

use App\Models\Booking;
use App\Models\BookingReview;
use App\Models\Facility;
use App\Models\FacilityAmenity;
use App\Models\FacilityUnit;
use App\Services\AvailabilityService;
use App\Services\GroqAIService;
use App\Support\SqlHelper;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Inertia\Inertia;

class PublicController extends Controller
{
    /**
     * 1. Home / Landing Page
     */
    public function home(AvailabilityService $availability)
    {
        $summary = $availability->summaryByCategory();

        $stats = [
            'library_total' => $summary['library']['total'] ?? 0,
            'library_available' => $summary['library']['available'] ?? 0,
            'saung_total' => $summary['saung']['total'] ?? 0,
            'saung_available' => $summary['saung']['available'] ?? 0,
            'room_total' => $summary['room']['total'] ?? 0,
            'room_available' => $summary['room']['available'] ?? 0,
            'total_bookings' => Cache::remember(
                'public_total_bookings',
                30,
                fn () => Booking::count()
            ),
        ];

        $featuredFacilities = Cache::remember(
            'public_featured_facilities',
            30,
            function () {
                return Facility::with([
                    'amenities',
                    'units' => fn ($q) => $q->where('is_active', true),
                ])
                    ->where('is_active', true)
                    ->take(6)
                    ->get()
                    ->values();
            }
        );

        $recentReviews = Cache::remember(
            'public_recent_reviews',
            30,
            function () {
                return BookingReview::with(['user', 'facility'])
                    ->latest('created_at')
                    ->take(4)
                    ->get()
                    ->values();
            }
        );

        return Inertia::render('Public/Home', [
            'stats' => $stats,
            'featuredFacilities' => $featuredFacilities,
            'recentReviews' => $recentReviews,
        ]);
    }

    /**
     * 2. Facilities List
     */
    public function facilities(Request $request, AvailabilityService $availability)
    {
        $category = $request->input('category');
        $search = $request->input('search');

        $query = Facility::with([
            'amenities',
            'units' => fn ($q) => $q->where('is_active', true),
        ])
            ->where('is_active', true)
            ->when(
                $category && in_array($category, ['library', 'saung', 'room']),
                fn ($q) => $q->where('category', $category)
            )
            ->when(
                $search,
                fn ($q) => SqlHelper::applyLike($q, ['name', 'location', 'description'], $search)
            );

        $facilities = $query->paginate(9)->withQueryString();

        $ratings = BookingReview::selectRaw(
            'facility_id, AVG(rating) as avg_rating, COUNT(*) as total'
        )
            ->whereIn('facility_id', $facilities->pluck('id'))
            ->groupBy('facility_id')
            ->get()
            ->keyBy('facility_id');

        return Inertia::render('Public/Facilities', [
            'facilities' => $facilities,
            'ratings' => $ratings,
            'selectedCategory' => $category,
            'search' => $search,
        ]);
    }

    /**
     * 3. Facility Details
     */
    public function facilityDetail(int $id, AvailabilityService $availability)
    {
        $facility = Facility::with([
            'amenities',
            'units' => fn ($q) => $q->where('is_active', true),
        ])
            ->where('is_active', true)
            ->findOrFail($id);

        $busyUnits = $availability->busyUnitIdsNow(
            $facility->units->pluck('id')->all()
        );

        $facilityUnits = $facility->units->map(function ($u) use ($busyUnits) {
            $u->is_available_now = !in_array($u->id, $busyUnits)
                && $u->status === 'available';

            return $u;
        });

        $reviews = BookingReview::with('user')
            ->where('facility_id', $facility->id)
            ->latest('created_at')
            ->take(10)
            ->get();

        $ratingAgg = BookingReview::where('facility_id', $facility->id)
            ->selectRaw('AVG(rating) as avg_rating, COUNT(*) as total')
            ->first();

        $ratingSummary = [
            'avg' => round((float) ($ratingAgg->avg_rating ?? 0), 1),
            'total' => (int) ($ratingAgg->total ?? 0),
        ];

        return Inertia::render('Public/FacilityDetail', [
            'facility' => $facility,
            'units' => $facilityUnits,
            'reviews' => $reviews,
            'ratingSummary' => $ratingSummary,
        ]);
    }

    /**
     * 4. Availability Dashboard
     */
    public function availability(Request $request, AvailabilityService $availability)
    {
        $category = $request->input('category', 'all');
        $startTime = $request->input('start_time');
        $endTime = $request->input('end_time');

        $start = $end = null;

        if (!empty($startTime) && !empty($endTime)) {
            $d = $availability->now()->toDateString();

            $start = Carbon::parse("$d {$startTime}", $availability->tz());
            $end = Carbon::parse("$d {$endTime}", $availability->tz());

            if ($end->lte($start)) {
                $start = $end = null;
            }
        }

        $categories = in_array($category, ['library', 'saung', 'room'])
            ? [$category]
            : ['library', 'saung', 'room'];

        $unitsByCategory = [];

        foreach ($categories as $cat) {
            $units = $availability->unitsWithStatus($cat, $start, $end);
            $unitsByCategory[$cat] = $units->values();
        }

        return Inertia::render('Public/Availability', [
            'unitsByCategory' => $unitsByCategory,
            'selectedCategory' => $category,
            'filters' => [
                'start_time' => $startTime,
                'end_time' => $endTime,
            ],
            'now' => $availability->now()->format('H:i'),
        ]);
    }

    /**
     * 5. About CampusSpace
     */
    public function about()
    {
        return Inertia::render('Public/About');
    }

    /**
     * 6. How It Works
     */
    public function howItWorks()
    {
        return Inertia::render('Public/HowItWorks');
    }

    /**
     * 7. FAQ
     */
    public function faq()
    {
        return Inertia::render('Public/FAQ');
    }

    /**
     * Public AI Assistant endpoint (General Info only)
     */
    public function aiMessage(Request $request, GroqAIService $ai)
    {
        $data = $request->validate([
            'message' => ['required', 'string', 'max:500'],
            'history' => ['nullable', 'array', 'max:8'],
            'history.*.role' => ['required_with:history', 'in:user,assistant'],
            'history.*.content' => ['required_with:history', 'string', 'max:500'],
        ]);

        $history = $data['history'] ?? [];
        $history[] = [
            'role' => 'user',
            'content' => $data['message'],
        ];

        try {
            // Null user = Public Guest mode (strict general info only)
            $reply = $ai->reply(auth()->user(), $history);

            if ($reply === '') {
                throw new \RuntimeException('Empty reply');
            }
        } catch (\Throwable $e) {
            report($e);

            $reply = 'Halo! Saya CampusSpace Assistant. Untuk melakukan reservasi fasilitas atau mengecek data pribadi Anda, silakan masuk ke akun Anda terlebih dahulu.';
        }

        return response()->json([
            'reply' => $reply,
        ]);
    }
}
