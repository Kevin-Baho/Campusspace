#!/bin/sh
set -e

php artisan migrate --force

php -r '
require "vendor/autoload.php";
$app = require "bootstrap/app.php";
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();
if (App\Models\User::count() === 0) {
    Illuminate\Support\Facades\Artisan::call("db:seed", ["--class" => "CampusSpaceSeeder", "--force" => true]);
}
'

exec frankenphp run --config /etc/frankenphp/Caddyfile
