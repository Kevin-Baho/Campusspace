<?php

namespace App\Services;

use App\Models\Booking;
use App\Models\SystemSetting;
use App\Models\User;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Http;
use Illuminate\Support\Facades\Log;

/**
 * AI asisten ketersediaan dan informasi umum fasilitas kampus (Optimized).
 */
class GroqAIService
{
    public function __construct(private AvailabilityService $availability) {}

    public function buildContext(?User $user = null): string
    {
        // Cache data ketersediaan unit yang dipadatkan (compact context) selama 10 detik
        // Menghemat 85%+ token input untuk akselerasi TTFT dan latensi pemrosesan Groq
        $facilityData = Cache::remember('groq_facility_context_compact', 10, function () {
            $lines = [];

            // 1. Library: ringkasan ketersediaan kursi tanpa dump 60+ baris repetitif
            $libUnits = $this->availability->unitsWithStatus('library');
            $libTotal = $libUnits->count();
            $libAvail = $libUnits->where('available', true)->count();
            $lines[] = "== Library ==";
            $lines[] = "Kapasitas total {$libTotal} kursi ({$libAvail} kursi sedang kosong/tersedia). Lokasi Gedung Perpustakaan Lt 1 & Lt 2. Fasilitas: Wi-Fi cepat, Colokan listrik di setiap meja, AC, Meja belajar perorangan. Suasana hening untuk belajar mandiri.";

            // 2. Saung: cantumkan setiap saung spesifik (hanya 3 unit)
            $saungUnits = $this->availability->unitsWithStatus('saung');
            $lines[] = "== Saung ==";
            foreach ($saungUnits as $u) {
                $status = $u->available ? 'TERSEDIA' : 'SEDANG DIGUNAKAN';
                $am = $u->facility->amenities->pluck('name')->implode(', ');
                $lines[] = sprintf('%s (Kapasitas %s orang, %s) status: %s. Fasilitas: %s', $u->name ?? $u->code, $u->capacity ?? 8, $u->location ?? 'Taman Kampus', $status, $am ?: 'Wi-Fi, Colokan listrik');
            }

            // 3. Room: cantumkan ruangan spesifik
            $roomUnits = $this->availability->unitsWithStatus('room');
            $lines[] = "== Rooms (Ruang Diskusi & Rapat) ==";
            foreach ($roomUnits as $u) {
                $status = $u->available ? 'TERSEDIA' : 'SEDANG DIGUNAKAN';
                $lines[] = sprintf('%s (%s, kapasitas %s orang) status: %s', $u->name ?? $u->code, $u->location ?? 'Gedung Utama', $u->capacity ?? '-', $status);
            }

            return implode("\n", $lines);
        });

        $lines = ['Waktu sekarang: ' . $this->availability->now()->format('Y-m-d H:i') . ' (' . $this->availability->tz() . ')'];
        $lines[] = $facilityData;

        if ($user) {
            $active = Booking::with('unit')->where('user_id', $user->id)->active()->first();
            $lines[] = "Status Pengguna: SUDAH LOGIN atas nama {$user->name} (role: {$user->role}). Sapa dengan nama akunnya dan JANGAN suruh login.";
            $lines[] = $active
                ? "Booking aktif pengguna: unit {$active->unit->code}, {$active->starts_at->format('H:i')}-{$active->ends_at->format('H:i')}, status {$active->status}."
                : 'Pengguna tidak memiliki booking aktif.';
        } else {
            $lines[] = 'Status Pengguna: Tamu Publik (Belum Login).';
            $lines[] = 'Catatan: Beri tahu tamu dengan santai bahwa bila ingin booking, silakan login terlebih dahulu via tombol Masuk.';
        }

        $lines[] = 'Aturan booking: hanya untuk hari ini; 1 booking aktif per orang; check-in via QR maks '
            . $this->availability->graceMinutes() . ' menit setelah jam mulai.';

        return implode("\n", $lines);
    }

    /** @param array<int,array{role:string,content:string}> $history */
    public function reply(?User $user, array $history): string
    {
        $key = config('services.groq.key');
        if (!$key) throw new \RuntimeException('AI belum dikonfigurasi.');

        $userName = $user ? ($user->name ? explode(' ', $user->name)[0] : 'Kak') : 'Kak';

        // Prompt ringkas dan instruksi respons cepat alami
        $system = "Kamu CampusAI, asisten kampus Institut Del.
Karakter: Ramah, santun, hangat, mengalir alami layaknya teman ngobrol manusia asli. BUKAN robot dan BUKAN membaca tabel.

ATURAN WAJIB:
1. Sapa ramah (misal: 'Halo {$userName}!' atau 'Halo Kak!').
2. Jawab langsung pada intinya dalam 1-3 kalimat yang mengalir dan hangat. Jangan berbelit-belit.
3. JANGAN GUNAKAN format markdown tebal atau judul (dilarang pakai tanda bintang ** atau pagar #). Tulis teks polos yang rapi.
4. Jangan salin teks kaku seperti 'TERSEDIA' atau 'SEDANG DIGUNAKAN'. Bahasakan dengan santai, misal: 'Saat ini saung 1 dan 2 sedang kosong dan bisa langsung dipakai...'.
5. Kamu hanya asisten informasi dan TIDAK dapat membuat, mengubah, atau membatalkan booking secara langsung.
6. Jika belum login (tamu), ingatkan dengan halus di kalimat penutup untuk masuk ke akun jika ingin memesan tempat.
7. Berikan emoji ramah di akhir kalimat (😊, ✨, 🙏).

DATA REAL-TIME:
" . $this->buildContext($user);

        // Hanya sertakan 4 riwayat pesan terakhir untuk memangkas latensi prompt token
        $trimmedHistory = array_slice($history, -4);
        $messages = array_merge([['role' => 'system', 'content' => $system]], $trimmedHistory);

        $model = (string) config('services.groq.model', 'qwen/qwen3.8-27b');
        $payload = [
            'model'       => $model,
            'messages'    => $messages,
            'temperature' => 0.5,
            'max_tokens'  => 512,
        ];
        // Model reasoning (gpt-oss) butuh reasoning_effort + token ekstra
        if (str_contains($model, 'gpt-oss')) {
            $payload['reasoning_effort'] = 'low';
            $payload['max_tokens'] = 1024;
        }

        $res = Http::withToken($key)
            ->timeout((int) config('services.groq.timeout', 20))
            ->post(rtrim(config('services.groq.base_url'), '/') . '/chat/completions', $payload);

        if (!$res->successful()) {
            Log::warning('Groq error', [
                'status' => $res->status(),
                'body'   => $res->body(),
                'model'  => $model,
            ]);
            throw new \RuntimeException('Groq API error: ' . $res->status());
        }

        // Ambil content — model qwen kadang mengembalikan string kosong di content
        // tapi mengisi di field 'reasoning'; fallback ke field tersebut jika perlu.
        $json = $res->json();
        $rawReply = trim((string) data_get($json, 'choices.0.message.content', ''));
        if ($rawReply === '') {
            $rawReply = trim((string) data_get($json, 'choices.0.message.reasoning', ''));
        }

        // Pembersihan simbol markdown sisa
        $cleanReply = preg_replace('/\*\*(.*?)\*\*/', '$1', $rawReply);
        $cleanReply = preg_replace('/^#+\s*/m', '', $cleanReply ?? '');

        return $cleanReply ?? '';
    }
}
