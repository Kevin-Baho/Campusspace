<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\SystemSetting;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class SettingController extends Controller
{
    private const KEYS = ['min_duration_minutes', 'max_duration_minutes', 'checkin_grace_minutes', 'checkin_open_before_minutes'];

    public function index()
    {
        return Inertia::render('Admin/Settings', ['settings' => collect(self::KEYS)->mapWithKeys(fn ($k) => [$k => SystemSetting::get($k)])]);
    }

    public function update(Request $request)
    {
        $data = $request->validate([
            'min_duration_minutes' => ['nullable', 'integer', 'min:1'],
            'max_duration_minutes' => ['nullable', 'integer', 'min:1'],
            'checkin_grace_minutes' => ['nullable', 'integer', 'min:1', 'max:120'],
            'checkin_open_before_minutes' => ['nullable', 'integer', 'min:0', 'max:120'],
        ]);

        $min = array_key_exists('min_duration_minutes', $data) ? $data['min_duration_minutes'] : SystemSetting::get('min_duration_minutes');
        $max = array_key_exists('max_duration_minutes', $data) ? $data['max_duration_minutes'] : SystemSetting::get('max_duration_minutes');
        if ($min !== null && $max !== null && (int) $max < (int) $min) {
            throw ValidationException::withMessages([
                'max_duration_minutes' => 'Durasi maksimal harus lebih besar atau sama dengan durasi minimal.',
            ]);
        }

        DB::transaction(function () use ($data) {
            foreach (self::KEYS as $k) {
                if (array_key_exists($k, $data)) {
                    SystemSetting::updateOrCreate(['key' => $k], ['value' => $data[$k]]);
                }
            }
        });
        Cache::forget('system_settings');

        return back()->with('success', 'Pengaturan disimpan.');
    }
}
