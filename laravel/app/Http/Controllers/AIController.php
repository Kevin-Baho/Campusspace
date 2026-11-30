<?php

namespace App\Http\Controllers;

use App\Models\AIConversation;
use App\Services\GroqAIService;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AIController extends Controller
{
    public function index(Request $request)
    {
        $conv = AIConversation::where('user_id', $request->user()->id)->latest('updated_at')->first();
        return Inertia::render('AI/Chat', [
            'messages' => $conv ? $conv->messages()->latest('id')->limit(40)->get(['id', 'role', 'content'])->reverse()->values() : [],
        ]);
    }

    public function message(Request $request, GroqAIService $ai)
    {
        $data = $request->validate(['message' => ['required', 'string', 'max:1000']]);
        $user = $request->user();
        $conv = AIConversation::firstOrCreate(['user_id' => $user->id], ['title' => 'Percakapan']);
        $conv->messages()->create(['role' => 'user', 'content' => $data['message']]);

        $history = $conv->messages()->orderByDesc('id')->limit(12)->get(['role', 'content'])->reverse()
            ->map(fn ($m) => ['role' => $m->role, 'content' => $m->content])->values()->all();

        try {
            $reply = $ai->reply($user, $history);
            // Jika jawaban kosong, beri fallback yang tetap membantu
            if (trim($reply) === '') {
                $reply = 'Maaf, saya tidak bisa memproses pertanyaan itu. Coba tanya tentang ketersediaan library, saung, atau ruangan kampus ya! 😊';
            }
        } catch (\Throwable $e) {
            \Illuminate\Support\Facades\Log::error('AIController error: ' . $e->getMessage(), [
                'exception' => get_class($e),
                'file' => $e->getFile(),
                'line' => $e->getLine(),
            ]);
            $reply = 'Maaf, AI Assistant sedang tidak dapat dihubungi. Anda tetap bisa memesan fasilitas lewat menu Library, Saung, atau Room.';
        }
        $conv->messages()->create(['role' => 'assistant', 'content' => $reply]);
        $conv->touch();
        return back();
    }

    public function clear(Request $request)
    {
        AIConversation::where('user_id', $request->user()->id)->delete();
        return back();
    }
}
