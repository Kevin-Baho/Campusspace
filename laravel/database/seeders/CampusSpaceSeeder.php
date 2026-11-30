<?php

namespace Database\Seeders;

use App\Models\Facility;
use App\Models\FacilityAmenity;
use App\Models\FacilityUnit;
use App\Models\User;
use App\Services\QRCodeService;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

/**
 * Seeder DEMO, aman dijalankan ulang (firstOrCreate). Jangan dipakai di produksi tanpa mengganti password.
 * Tidak menghapus data apa pun.
 */
class CampusSpaceSeeder extends Seeder
{
    public function run(): void
    {
        $qr = app(QRCodeService::class);
        $pw = env('SEED_PASSWORD', 'ChangeMe!12345');

        $users = [
            ['Admin CampusSpace', 'admin@campusspace.test', 'admin', null],
            ['Mahasiswa Demo', 'student@campusspace.test', 'student', null],
        ];

        foreach ($users as [$n, $e, $r, $cat]) {
            $u = User::firstOrCreate(['email' => $e], ['name' => $n, 'password' => Hash::make($pw)]);
            $u->forceFill(['role' => $r, 'assigned_category' => $cat, 'email_verified_at' => now()])->save();
        }

        $lib = Facility::firstOrCreate(['name' => 'Perpustakaan Lantai 1', 'category' => 'library'], ['location' => 'Gedung Perpustakaan', 'floor' => '1', 'is_active' => true]);
        $tableChairs = [1 => 8, 2 => 8, 3 => 8, 4 => 4, 5 => 4, 6 => 4, 7 => 4, 8 => 4, 9 => 8];
        foreach ($tableChairs as $tableNo => $chairCount) {
            for ($c = 1; $c <= $chairCount; $c++) {
                $this->unit($lib, "M{$tableNo}-{$c}", "Meja {$tableNo} · Kursi {$c}", 1, '1', $qr);
            }
        }
        for ($i = 1; $i <= 38; $i++) {
            $this->unit($lib, "S$i", "Meja Sekat $i", 1, '1', $qr);
        }
        $libRooms = [
            ['RAV', 'Ruangan Audio Visual', 8, '1'],
            ['BIC', 'BI Corner', 6, '1'],
            ['RD', 'Ruangan Diskusi', 8, '1'],
            ['RK', 'BRI Corner', 9, '1'],
        ];
        foreach ($libRooms as [$c, $name, $cap, $fl]) {
            $this->unit($lib, $c, $name, $cap, $fl, $qr);
        }

        $saung = Facility::firstOrCreate(['name' => 'Saung Taman', 'category' => 'saung'], ['location' => 'Taman Kampus', 'capacity' => 8, 'is_active' => true]);
        foreach (['Colokan listrik', 'Wi-Fi'] as $a) FacilityAmenity::firstOrCreate(['facility_id' => $saung->id, 'name' => $a]);
        foreach (['A', 'B', 'C', 'D', 'E', 'F'] as $letter) $this->unit($saung, "SAUNG-$letter", "Saung $letter", 8, null, $qr);

        $room = Facility::firstOrCreate(['name' => 'Ruangan Kelas', 'category' => 'room'], ['location' => 'Gedung 7', 'floor' => '1', 'is_active' => true]);
        foreach (['Proyektor', 'Whiteboard', 'AC'] as $a) FacilityAmenity::firstOrCreate(['facility_id' => $room->id, 'name' => $a]);
        $classrooms = [
            ['R-711', 'Ruangan 711', 30, '1'],
            ['R-712', 'Ruangan 712', 30, '1'],
            ['R-714', 'Ruangan 714', 30, '1'],
            ['R-721', 'Ruangan 721', 30, '2'],
            ['R-722', 'Ruangan 722', 30, '2'],
            ['R-723', 'Ruangan 723', 30, '2'],
            ['AUD', 'Auditorium', 100, '1'],
        ];
        foreach ($classrooms as [$c, $name, $cap, $fl]) $this->unit($room, $c, $name, $cap, $fl, $qr);
    }

    private function unit(Facility $f, string $code, string $name, int $cap, ?string $floor, QRCodeService $qr): void
    {
        if (FacilityUnit::where('code', $code)->exists()) return;
        $u = new FacilityUnit(['facility_id' => $f->id, 'code' => $code, 'name' => $name, 'capacity' => $cap, 'floor' => $floor, 'status' => 'available', 'is_active' => true]);
        $u->forceFill(['qr_token' => $qr->newToken()])->save();
    }
}
