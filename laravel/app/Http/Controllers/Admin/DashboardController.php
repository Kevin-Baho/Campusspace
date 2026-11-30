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

        $trend = Booking::selectRaw('DATE(booking_date) as d, COUNT(*) as total')
            ->when($assignedCategory, fn ($q, $cat) => $q->whereHas('unit.facility', fn ($f) => $f->where('category', $cat)))
            ->where('booking_date', '>=', now()->subDays(13)->toDateString())
            ->groupBy('d')->orderBy('d')->get();

        $usage = Booking::join('facility_units', 'facility_units.id', '=', 'bookings.facility_unit_id')
            ->join('facilities', 'facilities.id', '=', 'facility_units.facility_id')
            ->when($assignedCategory, fn ($q, $cat) => $q->where('facilities.category', $cat))
            ->whereIn('bookings.status', ['checked_in', 'completed'])
            ->select('facilities.category', DB::raw('COUNT(*) as total'))->groupBy('facilities.category')->get();

        $facilityQuery = Facility::when($assignedCategory, fn ($q, $cat) => $q->where('category', $cat));
        $unitQuery = FacilityUnit::when($assignedCategory, fn ($q, $cat) => $q->whereHas('facility', fn ($f) => $f->where('category', $cat)));
        $bookingQuery = Booking::when($assignedCategory, fn ($q, $cat) => $q->whereHas('unit.facility', fn ($f) => $f->where('category', $cat)));

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'users' => $user->isAdmin() ? User::count() : User::where('role', 'student')->count(),
                'facilities' => (clone $facilityQuery)->count(),
                'units' => (clone $unitQuery)->count(),
                'bookings' => (clone $bookingQuery)->count(),
                'active' => (clone $bookingQuery)->whereIn('status', ['confirmed', 'checked_in'])->count(),
                'completed' => (clone $bookingQuery)->where('status', 'completed')->count(),
            ],
            'trend' => $trend,
            'usage' => $usage,
            'assignedCategory' => $assignedCategory,
        ]);
    }
}
