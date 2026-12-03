<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\BookingReview;
use App\Support\CampusCache;
use Illuminate\Http\Request;
use Inertia\Inertia;

class ReviewController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        $assignedCategory = $user->isStaff() ? $user->assigned_category : null;

        return Inertia::render('Admin/Reviews', [
            'reviews' => BookingReview::with('user:id,name', 'facility:id,name,category')
                ->when($assignedCategory, fn ($q, $cat) => $q->whereHas('facility', fn ($f) => $f->where('category', $cat)))
                ->latest()->paginate(25),
            'assignedCategory' => $assignedCategory,
        ]);
    }

    public function destroy(BookingReview $review)
    {
        $review->delete();
        CampusCache::forgetReviewRelated();
        return back()->with('success', 'Review dihapus.');
    }
}
