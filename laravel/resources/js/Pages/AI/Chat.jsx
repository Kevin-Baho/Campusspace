import { router, useForm } from '@inertiajs/react';
import { Send, Trash2, Bot, Sparkles, User } from 'lucide-react';
import { memo, useEffect, useRef, useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import FormattedText from '@/Components/FormattedText';
import { Button, inputCls } from '@/Components/UI';

const ChatMessage = memo(function ChatMessage({ m }) {
  return (
    <div
      className={`cs-fade-up flex items-start gap-3 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
    >
      {m.role !== 'user' && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-xs">
          <Bot className="h-4 w-4" />
        </div>
      )}

      <div
        className={`max-w-[85%] rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-xs ${
          m.role === 'user'
            ? 'rounded-tr-xs bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium shadow-blue-500/20'
            : 'rounded-tl-xs border border-slate-100 bg-slate-50 text-slate-800 dark:border-slate-800 dark:bg-slate-800/80 dark:text-slate-200'
        }`}
      >
        <FormattedText content={m.content} />
      </div>

      {m.role === 'user' && (
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-200 text-slate-700 dark:bg-slate-700 dark:text-slate-200">
          <User className="h-4 w-4" />
        </div>
      )}
    </div>
  );
});

export default function Chat({ messages = [] }) {
  const { data, setData, errors, reset } = useForm({ message: '' });
  const [sending, setSending] = useState(false);
  const [pendingMsg, setPendingMsg] = useState(null);
  const endRef = useRef(null);
  const busy = sending;
  const safeMessages = Array.isArray(messages) ? messages : [];

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [safeMessages.length, pendingMsg, busy]);

  const submitMessage = (text, restoreOnFail = false) => {
    const trimmed = String(text || '').trim();
    if (!trimmed || busy) return;

    setSending(true);
    setPendingMsg({ id: `pending-${Date.now()}`, role: 'user', content: trimmed });
    if (restoreOnFail) {
      reset();
    }

    router.post(
      route('ai.message'),
      { message: trimmed },
      {
        preserveScroll: true,
        onError: () => {
          if (restoreOnFail) {
            setData('message', trimmed);
          }
        },
        onFinish: () => {
          setPendingMsg(null);
          setSending(false);
        },
      }
    );
  };

  const send = (e) => {
    e?.preventDefault();
    submitMessage(data.message, true);
  };

  const sendPrompt = (text) => {
    submitMessage(text, false);
  };

  const samplePrompts = [
    'Rekomendasi ruang rapat untuk 10 orang',
    'Bagaimana cara booking saung?',
    'Kapan batas waktu check-in QR?',
    'Tampilkan kursi perpustakaan yang kosong sekarang',
  ];

  return (
    <AppLayout title="AI Assistant">
      <div className="cs-fade-up mx-auto flex h-[calc(100dvh-10rem)] min-h-[420px] max-w-4xl flex-col overflow-hidden rounded-3xl border border-slate-200/90 bg-white/95 shadow-2xl shadow-slate-900/5 backdrop-blur-xl dark:border-slate-700/80 dark:bg-[#0F172A]/95 dark:shadow-black/40">
        {/* Assistant Header */}
        <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50/70 px-5 py-3.5 dark:border-slate-700/80 dark:bg-[#0A0F1E]">
          <div className="flex items-center gap-3">
            <div className="relative flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-500/20">
              <Bot className="h-6 w-6" />
              <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-white bg-emerald-500 dark:border-slate-900" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h2 className="font-bold text-slate-900 dark:text-white">CampusAI Assistant</h2>
                <span className="rounded-full bg-blue-100 px-2 py-0.2 text-[10px] font-bold text-blue-700 dark:bg-blue-900/40 dark:text-blue-300">
                  AI v2
                </span>
              </div>
              <p className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
                • Online & siap membantu
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1">
            <button
              onClick={() => confirm('Hapus semua riwayat percakapan?') && router.delete(route('ai.clear'))}
              title="Hapus Percakapan"
              className="rounded-xl p-2 text-slate-400 transition hover:bg-slate-200 hover:text-rose-600 dark:hover:bg-slate-700"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Chat Scroll Area */}
        <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
          {/* Default Welcome Mascot & Suggestion Pills */}
          <div className="rounded-2xl border border-blue-100 bg-gradient-to-br from-blue-50/60 to-indigo-50/40 p-4 dark:border-slate-700/80 dark:from-slate-800/90 dark:to-slate-800/70">
            <div className="flex items-start gap-3">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white shadow-xs">
                <Sparkles className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  Halo! Saya CampusAI 👋
                </h3>
                <p className="mt-0.5 text-xs text-slate-600 dark:text-slate-300">
                  Saya bisa membantumu mengecek ketersediaan fasilitas, rekomendasi ruangan, dan aturan booking di kampus.
                </p>

                <div className="mt-3">
                  <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                    Contoh Pertanyaan Cepat:
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    {samplePrompts.map((prompt, i) => (
                      <button
                        key={i}
                        type="button"
                        disabled={busy}
                        onClick={() => sendPrompt(prompt)}
                        className="rounded-xl border border-blue-200/80 bg-white px-3 py-1.5 text-left text-xs font-semibold text-blue-700 shadow-2xs transition hover:border-blue-400 hover:bg-blue-50 active:scale-95 disabled:opacity-50 dark:border-slate-600/80 dark:bg-slate-900/90 dark:text-blue-300 dark:hover:border-blue-500/60 dark:hover:bg-slate-700"
                      >
                        {prompt}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Messages Flow */}
          {safeMessages.map((m) => (
            <ChatMessage key={m.id} m={m} />
          ))}

          {/* Optimistic Pending User Message */}
          {pendingMsg && <ChatMessage m={pendingMsg} />}

          {/* Typing Indicator */}
          {busy && (
            <div className="flex items-center gap-3">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-600 text-white">
                <Bot className="h-4 w-4" />
              </div>
              <div className="flex items-center gap-1.5 rounded-2xl bg-slate-100 px-4 py-2.5 text-xs font-semibold text-slate-500 dark:bg-slate-800 dark:text-slate-400">
                <span className="h-2 w-2 animate-bounce rounded-full bg-blue-500" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-blue-500 [animation-delay:0.2s]" />
                <span className="h-2 w-2 animate-bounce rounded-full bg-blue-500 [animation-delay:0.4s]" />
                <span className="ml-1">CampusAI sedang berpikir...</span>
              </div>
            </div>
          )}

          <div ref={endRef} />
        </div>

        {/* Input Bar */}
        <div className="border-t border-slate-100 bg-white p-3.5 dark:border-slate-700/80 dark:bg-[#0A0F1E]">
          {errors.message && (
            <p className="mb-2 text-xs font-semibold text-rose-600">{errors.message}</p>
          )}
          <form onSubmit={send} className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Tulis pesan atau pertanyaan Anda di sini..."
              className={inputCls + ' rounded-2xl py-3 pr-4 pl-4 text-sm'}
              value={data.message}
              onChange={(e) => setData('message', e.target.value)}
              disabled={busy}
              maxLength={1000}
            />
            <Button
              type="submit"
              disabled={busy || !data.message.trim()}
              className="h-11 w-11 shrink-0 rounded-2xl p-0 font-bold shadow-md shadow-blue-500/20"
              aria-label="Kirim Pesan"
            >
              <Send className="h-4 w-4" />
            </Button>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
