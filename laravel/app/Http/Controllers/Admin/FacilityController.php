<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\Facility;
use App\Models\FacilityAmenity;
use App\Support\CampusCache;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;
use Inertia\Inertia;

class FacilityController extends Controller
{
    private function rules(): array
    {
        return [
            'category' => ['required', Rule::in(['library', 'saung', 'room'])], 'name' => ['required', 'string', 'max:255'],
            'description' => ['nullable', 'string'], 'location' => ['nullable', 'string', 'max:255'], 'floor' => ['nullable', 'string', 'max:20'],
            'capacity' => ['nullable', 'integer', 'min:1'], 'image_url' => ['nullable', 'url', 'max:255'], 'is_active' => ['boolean'],
            'amenities' => ['array'], 'amenities.*' => ['string', 'max:100'],
        ];
    }

    public function index()
    {
        return Inertia::render('Admin/Facilities', ['facilities' => Facility::with('amenities')->withCount('units')->orderBy('category')->orderBy('name')->paginate(20)]);
    }

    public function store(Request $request)
    {
        $data = $request->validate($this->rules());
        DB::transaction(function () use ($data) {
            $f = Facility::create(collect($data)->except('amenities')->all());
            $this->syncAmenities($f, $data['amenities'] ?? []);
        });
        CampusCache::forgetFacilityRelated();
        return back()->with('success', 'Fasilitas dibuat.');
    }

    public function update(Request $request, Facility $facility)
    {
        $data = $request->validate($this->rules());
        DB::transaction(function () use ($facility, $data) {
            $facility->update(collect($data)->except('amenities')->all());
            $this->syncAmenities($facility, $data['amenities'] ?? []);
        });
        CampusCache::forgetFacilityRelated();
        return back()->with('success', 'Fasilitas diperbarui.');
    }

    public function destroy(Facility $facility)
    {
        $blocked = DB::transaction(function () use ($facility) {
            $locked = Facility::whereKey($facility->id)->lockForUpdate()->first();
            if ($locked->units()->whereHas('bookings', fn ($q) => $q->active())->exists()) {
                return true;
            }
            $locked->update(['is_active' => false]); // nonaktifkan, jangan hapus riwayat
            return false;
        });
        if ($blocked) {
            return back()->with('error', 'Masih ada booking aktif pada unit fasilitas ini.');
        }
        CampusCache::forgetFacilityRelated();
        return back()->with('success', 'Fasilitas dinonaktifkan.');
    }

    private function syncAmenities(Facility $f, array $names): void
    {
        $clean = collect($names)
            ->map(fn ($n) => trim((string) $n))
            ->filter()
            ->unique()
            ->values()
            ->all();

        $f->amenities()->whereNotIn('name', $clean)->delete();
        if (empty($clean)) {
            return;
        }

        $existing = $f->amenities()->pluck('name')->all();
        $missing = array_diff($clean, $existing);
        if (!empty($missing)) {
            $now = now();
            $rows = array_map(fn ($name) => [
                'facility_id' => $f->id,
                'name' => $name,
                'created_at' => $now,
                'updated_at' => $now,
            ], $missing);
            FacilityAmenity::insert($rows);
        }
    }
}
