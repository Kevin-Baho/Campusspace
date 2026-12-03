<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('bookings')) {
            Schema::table('bookings', function (Blueprint $table) {
                if (!Schema::hasIndex('bookings', 'bookings_created_at_index')) {
                    $table->index('created_at', 'bookings_created_at_index');
                }
                if (!Schema::hasIndex('bookings', 'bookings_booking_date_index')) {
                    $table->index('booking_date', 'bookings_booking_date_index');
                }
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('bookings')) {
            Schema::table('bookings', function (Blueprint $table) {
                if (Schema::hasIndex('bookings', 'bookings_created_at_index')) {
                    $table->dropIndex('bookings_created_at_index');
                }
                if (Schema::hasIndex('bookings', 'bookings_booking_date_index')) {
                    $table->dropIndex('bookings_booking_date_index');
                }
            });
        }
    }
};
