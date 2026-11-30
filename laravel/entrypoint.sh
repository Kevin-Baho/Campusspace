#!/bin/sh
# Entrypoint: jalankan migration + seed, lalu start FrankenPHP.
# Migration/seed boleh gagal (misalnya DB belum siap) — app tetap jalan.

echo "[entrypoint] Running migrations..."
php artisan migrate --force || echo "[entrypoint] WARNING: migration failed, continuing..."

echo "[entrypoint] Checking if seeding is needed..."
php -r '
require "vendor/autoload.php";
$app = require "bootstrap/app.php";
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
try {
    if (App\Models\User::count() === 0) {
        echo "[entrypoint] Seeding CampusSpaceSeeder...\n";
        Illuminate\Support\Facades\Artisan::call("db:seed", ["--class" => "CampusSpaceSeeder", "--force" => true]);
        echo "[entrypoint] Seeding done.\n";
    } else {
        echo "[entrypoint] Users already exist, skipping seed.\n";
    }
} catch (Throwable $e) {
    echo "[entrypoint] WARNING: seed check failed: " . $e->getMessage() . "\n";
}
'

echo "[entrypoint] Starting FrankenPHP..."
exec frankenphp run --config /etc/frankenphp/Caddyfile
