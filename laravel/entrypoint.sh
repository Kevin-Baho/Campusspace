#!/bin/sh
# Entrypoint: jalankan migration, lalu start FrankenPHP segera agar healthcheck Vercel tidak timeout.
# Seeder dijalankan di background bila data belum lengkap.

echo "[entrypoint] Running migrations..."
php artisan migrate --force || echo "[entrypoint] WARNING: migration failed, continuing..."

(
    php -r '
    require "vendor/autoload.php";
    $app = require "bootstrap/app.php";
    $app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
    try {
        if (App\Models\User::count() === 0 || App\Models\FacilityUnit::count() < 100) {
            echo "[entrypoint] Seeding CampusSpaceSeeder...\n";
            Illuminate\Support\Facades\Artisan::call("db:seed", ["--class" => "CampusSpaceSeeder", "--force" => true]);
            echo "[entrypoint] Seeding done.\n";
        } else {
            echo "[entrypoint] Data already seeded, skipping.\n";
        }
    } catch (Throwable $e) {
        echo "[entrypoint] WARNING: seed check failed: " . $e->getMessage() . "\n";
    }
    '
) &

echo "[entrypoint] Starting FrankenPHP..."
exec frankenphp run --config /etc/frankenphp/Caddyfile
