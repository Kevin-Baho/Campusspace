<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Models\FacilityUnit;
use App\Services\QRCodeService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class QRController extends Controller
{
    public function index(Request $request, QRCodeService $qr)
    {
        $user = $request->user();
        $assignedCategory = $user->isStaff() ? $user->assigned_category : null;

        $units = FacilityUnit::with('facility:id,name,category')
            ->whereHas('facility', function ($f) use ($assignedCategory) {
                $f->where('is_active', true)->where('category', '!=', 'room');
                if ($assignedCategory) {
                    $f->where('category', $assignedCategory);
                }
            })
            ->where('is_active', true)
            ->orderBy('code')->paginate(12);

        $units->getCollection()->transform(function ($u) use ($qr) {
            $u->setAttribute('qr_svg', $qr->svg($u, 180));
            $u->setAttribute('qr_url', $qr->urlFor($u));
            return $u;
        });

        return Inertia::render('Admin/QR', [
            'units' => $units,
            'assignedCategory' => $assignedCategory,
        ]);
    }

    public function regenerate(Request $request, FacilityUnit $unit, QRCodeService $qr)
    {
        $user = $request->user();
        if ($user->isStaff() && $user->assigned_category) {
            $unit->loadMissing('facility:id,category');
            abort_unless($user->canManageCategory($unit->facility?->category), 403, 'Akses ditolak.');
        }

        $qr->regenerate($unit);
        return back()->with('success', 'QR baru dibuat. QR lama tidak berlaku lagi; cetak ulang.');
    }
}
