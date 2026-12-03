import { Link, router, useForm } from '@inertiajs/react';
import {
  BookOpen,
  DoorOpen,
  Calendar,
  Clock,
  Target,
  Info,
  ArrowLeft
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { Button, Field, fmtTime, inputCls } from '@/Components/UI';

export default function Create({ unit = {}, now, today, selectedDate, minDate, rules = {}, taken = [], scheduleSlots = null, weeklySchedule = null, isNightRoom = false }) {
  const f = unit?.facility || {};
  const safeTaken = Array.isArray(taken) ? taken : [];
  const safeRules = rules || {};
  const isLibrary = f.category === 'library';
  const isSaung = f.category === 'saung';
  const isRoom = f.category === 'room';

  const firstSlot = Array.isArray(scheduleSlots) && scheduleSlots.length > 0 ? scheduleSlots[0] : null;
  const { data, setData, post, processing, errors } = useForm({
    facility_unit_id: unit?.id || '',
    booking_date: isRoom ? (selectedDate || minDate) : today,
    start_time: isRoom && firstSlot ? firstSlot[0] : now,
    end_time: isRoom && firstSlot && !isNightRoom ? firstSlot[1] : '',
    purpose: ''
  });

  const onRoomDateChange = (nextDate) => {
    setData('booking_date', nextDate);
    if (!nextDate) return;
    router.get(
      route('bookings.create'),
      { unit: unit.id, date: nextDate },
      { preserveState: true, replace: true, only: ['selectedDate', 'taken', 'scheduleSlots'] }
    );
  };

  const submit = (e) => {
    e.preventDefault();
    post(route('bookings.store'));
  };

  const defaultImage = isLibrary
    ? '/images/library.jpg'
    : isSaung
    ? '/images/saung.jpg'
    : '/images/room.jpg';

  return (
    <AppLayout title="Konfirmasi Booking">
      <div className="mx-auto max-w-3xl space-y-5">
        {/* Header Breadcrumb */}
        <div className="flex items-center gap-2">
          <Link
            href={route('facilities.index', f.category || 'library')}
            className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-blue-600 dark:text-slate-400"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Kembali ke Pilih Fasilitas</span>
          </Link>
        </div>

        {/* Main Confirmation Card */}
        <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-md dark:border-slate-800 dark:bg-slate-900">
          {/* Banner Photo */}
          <div className="relative h-48 w-full overflow-hidden bg-slate-100 sm:h-56">
            <img
              src={f.image_url || defaultImage}
              alt={f.name}
              className="h-full w-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/30 to-transparent" />
            <div className="absolute bottom-4 left-6 text-white">
              <span className="rounded-md bg-blue-600/90 px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider">
                {f.category}
              </span>
              <h1 className="mt-1 text-2xl font-black drop-shadow sm:text-3xl">
                {f.name} · {unit.code}
              </h1>
              <p className="text-xs text-slate-200">
                {[unit.floor && `Lantai ${unit.floor}`, unit.location || f.location].filter(Boolean).join(' · ')}
              </p>
            </div>
          </div>

          {/* Form and Details */}
          <form onSubmit={submit} className="p-6 space-y-6 sm:p-8">
            {/* Breakdown List (Matching Mockup Image 1 Screen 4) */}
            <div className="space-y-4 rounded-2xl bg-slate-50/70 p-4 dark:bg-slate-800/40">
              <div className="flex items-center justify-between border-b border-slate-200/60 pb-3 text-sm dark:border-slate-700/60">
                <div className="flex items-center gap-2.5 text-slate-500 dark:text-slate-400">
                  <BookOpen className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                  <span>Fasilitas</span>
                </div>
                <div className="font-bold text-slate-900 dark:text-white capitalize">{f.name || f.category}</div>
              </div>

              <div className="flex items-center justify-between border-b border-slate-200/60 pb-3 text-sm dark:border-slate-700/60">
                <div className="flex items-center gap-2.5 text-slate-500 dark:text-slate-400">
                  <DoorOpen className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                  <span>Unit</span>
                </div>
                <div className="font-bold text-blue-600 dark:text-blue-400">{unit.code} ({unit.name || 'Unit'})</div>
              </div>

              {isRoom ? (
                <div className="border-b border-slate-200/60 pb-3 dark:border-slate-700/60">
                  <Field label="Tanggal Booking (Minimal H-1)" error={errors.booking_date}>
                    <div className="relative">
                      <Calendar className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-emerald-600 dark:text-emerald-400" />
                      <input
                        type="date"
                        min={minDate}
                        className={inputCls + ' pl-9 font-medium'}
                        value={data.booking_date}
                        onChange={(e) => onRoomDateChange(e.target.value)}
                        required
                      />
                    </div>
                  </Field>
                </div>
              ) : (
                <div className="flex items-center justify-between border-b border-slate-200/60 pb-3 text-sm dark:border-slate-700/60">
                  <div className="flex items-center gap-2.5 text-slate-500 dark:text-slate-400">
                    <Calendar className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
                    <span>Tanggal</span>
                  </div>
                  <div className="font-bold text-slate-900 dark:text-white">Hari Ini, {today}</div>
                </div>
              )}

              <div className="grid gap-3 sm:grid-cols-2 pt-1">
                <Field label="Jam Mulai" error={errors.start_time}>
                  <div className="relative">
                    <Clock className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="time"
                      className={inputCls + ' pl-9 font-medium'}
                      value={data.start_time}
                      onChange={(e) => setData('start_time', e.target.value)}
                      required
                    />
                  </div>
                </Field>
                <Field label="Jam Selesai" error={errors.end_time}>
                  <div className="relative">
                    <Clock className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="time"
                      className={inputCls + ' pl-9 font-medium'}
                      value={data.end_time}
                      onChange={(e) => setData('end_time', e.target.value)}
                      required
                    />
                  </div>
                </Field>
              </div>

              <Field label="Tujuan Penggunaan" error={errors.purpose}>
                <div className="relative">
                  <Target className="absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Contoh: Belajar Kelompok, Rapat Organisasi"
                    className={inputCls + ' pl-9'}
                    value={data.purpose}
                    onChange={(e) => setData('purpose', e.target.value)}
                    maxLength={255}
                  />
                </div>
              </Field>
            </div>

            {/* Jadwal Kosong Ruangan */}
            {isRoom && (scheduleSlots !== null || weeklySchedule) && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 text-xs space-y-2 dark:border-emerald-900/40 dark:bg-emerald-950/20">
                {isNightRoom ? (
                  <div className="font-bold text-indigo-800 dark:text-indigo-300">
                    🌙 Ruangan Malam Hari: dapat dibooking pukul 17:00 – 22:00.
                  </div>
                ) : scheduleSlots?.length > 0 ? (
                  <div>
                    <div className="font-bold text-emerald-900 dark:text-emerald-300 mb-1.5">
                      Slot waktu kosong pada {selectedDate || data.booking_date} (klik untuk isi otomatis):
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {scheduleSlots.map(([s, e], i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setData((prev) => ({ ...prev, start_time: s, end_time: e }))}
                          className="rounded-lg bg-white dark:bg-slate-800 border border-emerald-300 dark:border-emerald-700 px-2.5 py-1 font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white transition"
                        >
                          {s} – {e}
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="font-bold text-rose-700 dark:text-rose-400">
                    Tidak ada waktu kosong pada tanggal {selectedDate || data.booking_date} untuk ruangan ini.
                  </div>
                )}
                {weeklySchedule && Object.keys(weeklySchedule).length > 0 && (
                  <div className="pt-2 border-t border-emerald-200/70 dark:border-emerald-900/40 text-slate-600 dark:text-slate-300 space-y-0.5">
                    <div className="font-semibold">Jadwal kosong mingguan:</div>
                    {Object.entries(weeklySchedule).map(([day, slots]) => (
                      <div key={day}>
                        <span className="font-semibold">{day}:</span> {Array.isArray(slots) ? slots.join(', ') : ''}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* Sudah Dipesan Hari Ini (Informasi Bentrok) */}
            {safeTaken.length > 0 && (
              <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 text-xs dark:border-amber-900/40 dark:bg-amber-950/20">
                <div className="font-bold text-amber-900 dark:text-amber-300">Jam yang sudah terisi hari ini:</div>
                <div className="mt-1 flex flex-wrap gap-2 text-amber-800 dark:text-amber-200">
                  {safeTaken.map((t, i) => (
                    <span key={i} className="rounded-lg bg-amber-100 px-2.5 py-1 font-semibold dark:bg-amber-900/40">
                      {fmtTime(t.starts_at)} – {fmtTime(t.ends_at)}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Info Alert Box (Matching Mockup) */}
            <div className="flex items-start gap-3 rounded-2xl bg-blue-50/80 p-4 text-xs text-blue-900 dark:bg-blue-950/30 dark:text-blue-200">
              <Info className="h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" />
              <div>
                <p className="font-semibold">Ketentuan Booking:</p>
                <p className="mt-0.5 text-blue-800/80 dark:text-blue-300/80">
                  {isRoom ? (
                    <>
                      Booking ruangan harus dilakukan minimal <strong>1 hari sebelumnya (H-1)</strong>, paling lambat pukul <strong>23:59:59</strong> sehari sebelum jadwal. Booking menggunakan <strong>persetujuan Admin</strong> (tanpa scan barcode/QR) dan mengunci slot selama menunggu atau setelah disetujui.
                    </>
                  ) : (
                    <>
                      Pastikan data sudah benar sebelum melanjutkan. Anda wajib melakukan scan QR check-in paling lambat{' '}
                      <span className="font-bold">{safeRules.grace ?? 10} menit</span> setelah jam mulai.
                    </>
                  )}
                </p>
              </div>
            </div>

            {errors.facility_unit_id && (
              <p className="text-xs font-semibold text-rose-600">{errors.facility_unit_id}</p>
            )}

            {/* Action Buttons */}
            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end pt-2">
              <Link
                href={route('facilities.index', f.category || 'library')}
                className="rounded-2xl border border-slate-300 py-3 px-6 text-center text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                Kembali
              </Link>
              <Button
                type="submit"
                disabled={processing}
                className="w-full sm:w-auto py-3 px-8 text-sm font-bold shadow-lg shadow-blue-500/25"
              >
                {processing ? 'Memproses...' : 'Booking Sekarang →'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </AppLayout>
  );
}
