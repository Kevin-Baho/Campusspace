<?php
require __DIR__ . '/vendor/autoload.php';
$app = require_once __DIR__ . '/bootstrap/app.php';
$app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

$t0 = microtime(true);
$ai = app(App\Services\GroqAIService::class);
$ctx = $ai->buildContext(null);
$t1 = microtime(true);
echo "buildContext time: " . round(($t1 - $t0) * 1000, 2) . " ms\n";
echo "Context chars: " . strlen($ctx) . "\n";

$t2 = microtime(true);
$reply = $ai->reply(null, [['role' => 'user', 'content' => 'Halo apa kabar?']]);
$t3 = microtime(true);
echo "Groq API roundtrip: " . round(($t3 - $t2) * 1000, 2) . " ms\n";
echo "Reply preview: " . mb_substr($reply, 0, 100) . "...\n";
