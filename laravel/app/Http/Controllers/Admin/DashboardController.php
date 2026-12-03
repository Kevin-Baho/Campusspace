<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Models\Facility;
use App\Models\FacilityUnit;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class DashboardController extends Controller
{
    public function __invoke(Request $request)
    {
        $user = $request->user();
        $assignedCategory = $user->isStaff() ? $user->assigned_category : null;

        $trend = Booking::selectRaw('booking_date as d, COUNT(*) as total')
            ->when($assignedCategory, fn ($q, $cat) => $q->whereHas('unit.facility', fn ($f) => $f->where('category', $cat)))
            ->where('booking_date', '>=', now()->subDays(13)->toDateString())
            ->groupBy('booking_date')->orderBy('booking_date')->get();

        $usage = Booking::join('facility_units', 'facility_units.id', '=', 'bookings.facility_unit_id')
            ->join('facilities', 'facilities.id', '=', 'facility_units.facility_id')
            ->when($assignedCategory, fn ($q, $cat) => $q->where('facilities.category', $cat))
            ->whereIn('bookings.status', ['checked_in', 'completed'])
            ->select('facilities.category', DB::raw('COUNT(*) as total'))->groupBy('facilities.category')->get();

        $facilityQuery = Facility::when($assignedCategory, fn ($q, $cat) => $q->where('category', $cat));
        $unitQuery = FacilityUnit::when($assignedCategory, fn ($q, $cat) => $q->whereHas('facility', fn ($f) => $f->where('category', $cat)));
        $bookingAgg = Booking::when($assignedCategory, fn ($q, $cat) => $q->whereHas('unit.facility', fn ($f) => $f->where('category', $cat)))
            ->selectRaw('COUNT(*) as total')
            ->selectRaw("SUM(CASE WHEN status IN ('confirmed', 'checked_in') THEN 1 ELSE 0 END) as active")
            ->selectRaw("SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) as completed")
            ->first();

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'users' => $user->isAdmin() ? User::count() : User::where('role', 'student')->count(),
                'facilities' => (clone $facilityQuery)->count(),
                'units' => (clone $unitQuery)->count(),
                'bookings' => (int) ($bookingAgg->total ?? 0),
                'active' => (int) ($bookingAgg->active ?? 0),
                'completed' => (int) ($bookingAgg->completed ?? 0),
            ],
            'trend' => $trend,
            'usage' => $usage,
            'assignedCategory' => $assignedCategory,
        ]);
    }
}
