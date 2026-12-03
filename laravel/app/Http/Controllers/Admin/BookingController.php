<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Booking;
use App\Services\BookingService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class BookingController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $assignedCategory = $user->isStaff() ? $user->assigned_category : null;

        return Inertia::render('Admin/Bookings', [
            'bookings' => Booking::with('user:id,name,email', 'unit.facility:id,name,category')
                ->when($assignedCategory, fn ($q, $cat) => $q->whereHas('unit.facility', fn ($f) => $f->where('category', $cat)))
                ->when($request->string('status')->toString(), fn ($q, $s) => $q->where('status', $s))
                ->latest('starts_at')->paginate(25)->withQueryString(),
            'status' => $request->string('status')->toString(),
            'assignedCategory' => $assignedCategory,
        ]);
    }

    public function approve(Request $request, Booking $booking, BookingService $svc)
    {
        $user = $request->user();
        if ($user->isStaff() && $user->assigned_category) {
            $booking->loadMissing('unit.facility:id,category');
            $bookingCategory = $booking->unit?->facility?->category;
            abort_unless($user->canManageCategory($bookingCategory), 403, 'Anda tidak berwenang menyetujui booking fasilitas ini.');
        }

        $svc->approve($booking);
        return back()->with('success', 'Booking disetujui.');
    }

    public function cancel(Request $request, Booking $booking, BookingService $svc)
    {
        $user = $request->user();
        if ($user->isStaff() && $user->assigned_category) {
            $booking->loadMissing('unit.facility:id,category');
            $bookingCategory = $booking->unit?->facility?->category;
            abort_unless($user->canManageCategory($bookingCategory), 403, 'Anda tidak berwenang membatalkan booking fasilitas ini.');
        }

        $svc->cancel($booking);
        return back()->with('success', 'Booking dibatalkan.');
    }
}
