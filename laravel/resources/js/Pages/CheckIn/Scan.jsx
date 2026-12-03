import { Link, router } from '@inertiajs/react';
import { useEffect, useRef, useState } from 'react';
import {
  QrCode,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  ScanLine,
  RefreshCw,
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { Button } from '@/Components/UI';

const tokenFrom = (text) => String(text || '').trim().split('/').filter(Boolean).pop();

export default function Scan({ token }) {
  const [processing, setProcessing] = useState(false);
  const [errors, setErrors] = useState({});
  const [camErr, setCamErr] = useState(null);
  const [scanSuccess, setScanSuccess] = useState(false);
  const [scanAttempt, setScanAttempt] = useState(0);
  const [cameraStopped, setCameraStopped] = useState(false);
  const scanner = useRef(null);
  const submitted = useRef(false);

  const submitToken = (t) => {
    if (submitted.current || !t) return;
    submitted.current = true;
    setProcessing(true);
    setErrors({});
    router.post(
      route('checkin.store'),
      { token: t },
      {
        onSuccess: () => {
          setScanSuccess(true);
        },
        onError: (errs) => {
          setErrors(errs || {});
        },
        onFinish: () => {
          submitted.current = false;
          setProcessing(false);
        },
      }
    );
  };

  useEffect(() => {
    if (token) return; // Opened from QR link directly: skip loading html5-qrcode

    let cancelled = false;
    let instance = null;
    setCamErr(null);
    setCameraStopped(false);

    import('html5-qrcode')
      .then(({ Html5Qrcode }) => {
        if (cancelled) return;
        instance = new Html5Qrcode('qr-reader');
        scanner.current = instance;

        return instance.start(
          { facingMode: 'environment' },
          { fps: 10, qrbox: 250 },
          (text) => {
            setCameraStopped(true);
            instance.stop().catch(() => {});
            submitToken(tokenFrom(text));
          }
        );
      })
      .catch(() => {
        if (!cancelled) {
          setCamErr('Kamera tidak aktif atau izin ditolak. Pastikan izin kamera aktif untuk memindai QR Code di lokasi fasilitas.');
        }
      });

    return () => {
      cancelled = true;
      if (instance && instance.isScanning) {
        instance.stop().catch(() => {});
      }
    };
  }, [token, scanAttempt]);

  const restartScanner = () => {
    setErrors({});
    setScanAttempt((n) => n + 1);
  };

  return (
    <AppLayout title="Scan QR">
      <div className="mx-auto max-w-md space-y-6">
        {/* Header Back Button */}
        <div className="flex items-center justify-between">
          <Link
            href={route('dashboard')}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 dark:text-slate-400"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Beranda</span>
          </Link>
          <span className="text-xs font-semibold text-slate-400">Verifikasi Lokasi</span>
        </div>

        {scanSuccess ? (
          <div className="overflow-hidden rounded-3xl border border-emerald-200 bg-white p-8 text-center shadow-xl dark:border-emerald-800/40 dark:bg-slate-900">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/60 dark:text-emerald-400">
              <CheckCircle2 className="h-12 w-12" />
            </div>
            <h2 className="mt-4 text-2xl font-black text-slate-900 dark:text-white">Check-in Berhasil!</h2>
            <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
              Booking Anda telah aktif. Selamat menggunakan fasilitas kampus!
            </p>
            <div className="mt-6 space-y-2">
              <Link
                href={route('bookings.index')}
                className="block w-full rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 py-3 text-sm font-bold text-white shadow-lg shadow-blue-500/25 transition hover:opacity-95"
              >
                Lihat Detail Booking
              </Link>
              <Link
                href={route('dashboard')}
                className="block w-full rounded-2xl border border-slate-200 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300"
              >
                Kembali ke Beranda
              </Link>
            </div>
          </div>
        ) : (
          <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white p-6 shadow-md dark:border-slate-800 dark:bg-slate-900">
            {token ? (
              <div className="space-y-4 py-4 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50 text-blue-600 dark:bg-blue-950/40">
                  <QrCode className="h-10 w-10" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-slate-900 dark:text-white">QR Code Terdeteksi</h3>
                  <p className="mt-1 text-xs text-slate-500">
                    Klik tombol di bawah untuk mengonfirmasi kehadiran Anda pada unit ini.
                  </p>
                </div>
                <Button
                  className="w-full py-3 font-bold"
                  disabled={processing}
                  onClick={() => submitToken(token)}
                >
                  {processing ? 'Memverifikasi...' : 'Konfirmasi Check-in Sekarang'}
                </Button>
              </div>
            ) : (
              <div>
                <div className="relative mx-auto aspect-square max-w-[280px] overflow-hidden rounded-3xl bg-slate-950 p-2 shadow-inner">
                  <div id="qr-reader" className="h-full w-full overflow-hidden rounded-2xl [&_video]:h-full [&_video]:w-full [&_video]:object-cover" />

                  <div className="pointer-events-none absolute inset-4">
                    <div className="absolute top-0 left-0 h-8 w-8 rounded-tl-xl border-t-4 border-l-4 border-blue-500" />
                    <div className="absolute top-0 right-0 h-8 w-8 rounded-tr-xl border-t-4 border-r-4 border-blue-500" />
                    <div className="absolute bottom-0 left-0 h-8 w-8 rounded-bl-xl border-b-4 border-l-4 border-blue-500" />
                    <div className="absolute bottom-0 right-0 h-8 w-8 rounded-br-xl border-b-4 border-r-4 border-blue-500" />
                    <div className="absolute inset-x-2 top-1/2 h-0.5 bg-gradient-to-r from-transparent via-blue-400 to-transparent shadow-[0_0_8px_rgba(59,130,246,0.8)] animate-pulse" />
                  </div>
                </div>

                <div className="mt-5 text-center">
                  <div className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                    <ScanLine className="h-3.5 w-3.5 text-blue-600" />
                    <span>Arahkan kamera ke QR Code fasilitas</span>
                  </div>
                </div>

                {camErr && (
                  <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-900/40 dark:bg-amber-950/30 dark:text-amber-300">
                    <AlertCircle className="h-4 w-4 shrink-0 text-amber-600" />
                    <span>{camErr}</span>
                  </div>
                )}

                {(cameraStopped || camErr) && (
                  <div className="mt-3 text-center">
                    <button
                      type="button"
                      onClick={restartScanner}
                      disabled={processing}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 px-4 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition disabled:opacity-50"
                    >
                      <RefreshCw className="h-3.5 w-3.5" />
                      Scan Ulang
                    </button>
                  </div>
                )}
              </div>
            )}

            {errors.token && (
              <div className="mt-4 flex items-center gap-2 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs font-medium text-rose-800 dark:border-rose-900/40 dark:bg-rose-950/30 dark:text-rose-300">
                <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                <span>{errors.token}</span>
              </div>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
