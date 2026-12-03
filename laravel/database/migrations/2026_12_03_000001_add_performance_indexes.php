<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Migration NON-DESTRUKTIF: menambahkan indeks FK & komposit untuk optimasi query PostgreSQL.
 */
return new class extends Migration
{
    private function addIndexIfMissing(string $table, array|string $columns, string $indexName): void
    {
        if (!Schema::hasTable($table) || Schema::hasIndex($table, $indexName)) {
            return;
        }
        Schema::table($table, function (Blueprint $t) use ($columns, $indexName) {
            $t->index($columns, $indexName);
        });
    }

    private function dropIndexIfExists(string $table, string $indexName): void
    {
        if (!Schema::hasTable($table) || !Schema::hasIndex($table, $indexName)) {
            return;
        }
        Schema::table($table, function (Blueprint $t) use ($indexName) {
            $t->dropIndex($indexName);
        });
    }

    public function up(): void
    {
        $this->addIndexIfMissing('facilities', ['category', 'is_active'], 'facilities_category_active_index');
        $this->addIndexIfMissing('facility_units', ['facility_id', 'is_active', 'status'], 'facility_units_fac_active_status_index');
        $this->addIndexIfMissing('facility_amenities', 'facility_id', 'facility_amenities_facility_id_index');
        $this->addIndexIfMissing('bookings', ['facility_unit_id', 'status', 'starts_at', 'ends_at'], 'bookings_unit_status_window_index');
        $this->addIndexIfMissing('bookings', ['status', 'checkin_deadline_at'], 'bookings_status_deadline_index');
        $this->addIndexIfMissing('bookings', ['status', 'ends_at'], 'bookings_status_ends_at_index');
        $this->addIndexIfMissing('check_ins', 'user_id', 'check_ins_user_id_index');
        $this->addIndexIfMissing('check_ins', 'facility_unit_id', 'check_ins_facility_unit_id_index');
        $this->addIndexIfMissing('booking_reviews', 'facility_id', 'booking_reviews_facility_id_index');
        $this->addIndexIfMissing('booking_reviews', 'user_id', 'booking_reviews_user_id_index');
        $this->addIndexIfMissing('booking_reviews', 'created_at', 'booking_reviews_created_at_index');
        $this->addIndexIfMissing('ai_conversations', 'user_id', 'ai_conversations_user_id_index');
        $this->addIndexIfMissing('ai_messages', 'ai_conversation_id', 'ai_messages_conv_id_index');
        $this->addIndexIfMissing('campus_notifications', 'booking_id', 'campus_notifications_booking_id_index');
    }

    public function down(): void
    {
        $this->dropIndexIfExists('facilities', 'facilities_category_active_index');
        $this->dropIndexIfExists('facility_units', 'facility_units_fac_active_status_index');
        $this->dropIndexIfExists('facility_amenities', 'facility_amenities_facility_id_index');
        $this->dropIndexIfExists('bookings', 'bookings_unit_status_window_index');
        $this->dropIndexIfExists('bookings', 'bookings_status_deadline_index');
        $this->dropIndexIfExists('bookings', 'bookings_status_ends_at_index');
        $this->dropIndexIfExists('check_ins', 'check_ins_user_id_index');
        $this->dropIndexIfExists('check_ins', 'check_ins_facility_unit_id_index');
        $this->dropIndexIfExists('booking_reviews', 'booking_reviews_facility_id_index');
        $this->dropIndexIfExists('booking_reviews', 'booking_reviews_user_id_index');
        $this->dropIndexIfExists('booking_reviews', 'booking_reviews_created_at_index');
        $this->dropIndexIfExists('ai_conversations', 'ai_conversations_user_id_index');
        $this->dropIndexIfExists('ai_messages', 'ai_messages_conv_id_index');
        $this->dropIndexIfExists('campus_notifications', 'campus_notifications_booking_id_index');
    }
};
