<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('users')) {
            Schema::table('users', function (Blueprint $table) {
                if (!Schema::hasColumn('users', 'phone')) {
                    $table->string('phone', 30)->nullable()->after('student_id');
                }
                if (!Schema::hasColumn('users', 'department')) {
                    $table->string('department', 100)->nullable()->after('phone');
                }
                if (!Schema::hasColumn('users', 'bio')) {
                    $table->text('bio')->nullable()->after('department');
                }
                if (!Schema::hasColumn('users', 'avatar')) {
                    $table->string('avatar', 255)->nullable()->after('bio');
                }
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('users')) {
            Schema::table('users', function (Blueprint $table) {
                $cols = array_values(array_filter(
                    ['phone', 'department', 'bio', 'avatar'],
                    fn ($col) => Schema::hasColumn('users', $col)
                ));
                if (!empty($cols)) {
                    $table->dropColumn($cols);
                }
            });
        }
    }
};
