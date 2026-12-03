<?php

namespace App\Support;

use Illuminate\Support\Facades\Cache;

class CampusCache
{
    /**
     * Hapus cache ringkasan ketersediaan & statistik booking setelah ada mutasi booking.
     */
    public static function forgetBookingRelated(): void
    {
        Cache::forget('campus_summary_by_category');
        Cache::forget('campus_statistics_data');
        Cache::forget('public_total_bookings');
        Cache::forget('groq_facility_context_compact');
    }

    /**
     * Hapus cache daftar fasilitas & ketersediaan setelah fasilitas/unit diubah.
     */
    public static function forgetFacilityRelated(): void
    {
        Cache::forget('campus_summary_by_category');
        Cache::forget('public_featured_facilities');
        Cache::forget('groq_facility_context_compact');
    }

    /**
     * Hapus cache ulasan & rating setelah ulasan dibuat atau dihapus.
     */
    public static function forgetReviewRelated(): void
    {
        Cache::forget('public_recent_reviews');
        Cache::forget('campus_avg_rating');
    }
}
