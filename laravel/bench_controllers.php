<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$t0 = microtime(true);
$dash = app(App\Http\Controllers\DashboardController::class);
$user = App\Models\User::first();
$req = Illuminate\Http\Request::create('/dashboard', 'GET');
$req->setUserResolver(fn() => $user);
$res = $dash($req, app(App\Services\AvailabilityService::class));
$t1 = microtime(true);
echo "DashboardController time: " . round(($t1 - $t0) * 1000, 2) . " ms\n";

$t2 = microtime(true);
$pub = app(App\Http\Controllers\PublicController::class);
$resPub = $pub->home(app(App\Services\AvailabilityService::class));
$t3 = microtime(true);
echo "PublicController home time: " . round(($t3 - $t2) * 1000, 2) . " ms\n";
