import { Link, router, useForm, usePage } from '@inertiajs/react';
import { BookOpen, Building2, Calendar, ChevronDown, ChevronUp, Clock, Compass, Home, Info, MapPin, Search, SlidersHorizontal, Star, Target, Users } from 'lucide-react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import { Button, Field, fmtTime, inputCls } from '@/Components/UI';

const categoryConfig = {
    library: {
        title: 'Library Booking',
        subtitle: 'Pilih kursi yang tersedia di perpustakaan kampus',
        icon: BookOpen,
        color: 'from-blue-500 to-cyan-500',
        bg: 'bg-blue-50 dark:bg-blue-900/20',
        emoji: '📚',
    },
    saung: {
        title: 'Saung Booking',
        subtitle: 'Pesan saung outdoor untuk belajar bersama',
        icon: Home,
        color: 'from-green-500 to-emerald-500',
        bg: 'bg-green-50 dark:bg-green-900/20',
        emoji: '🏡',
    },
    room: {
        title: 'Room Booking',
        subtitle: 'Pesan ruangan untuk rapat, seminar, atau kegiatan kampus',
        icon: Building2,
        color: 'from-purple-500 to-indigo-500',
        bg: 'bg-purple-50 dark:bg-purple-900/20',
        emoji: '🚪',
    },
};

function SeatGrid({ units }) {
    // For library: render as a seat grid
    const groups = {};
    units.forEach((u) => {
        const prefix = u.code?.match(/^[A-Z]+/)?.[0] || 'A';
        if (!groups[prefix]) groups[prefix] = [];
        groups[prefix].push(u);
    });

    return (
        <div className="space-y-4">
            {Object.entries(groups).map(([row, seats]) => (
                <div key={row}>
                    <div className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-2">
                        Baris {row}
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {seats.map((u) => (
                            <Link
                                key={u.id}
                                href={u.available ? route('bookings.create', { unit: u.id }) : '#'}
                                className={`w-12 h-12 rounded-xl flex items-center justify-center text-xs font-bold transition border-2 ${
                                    !u.available
                                        ? 'bg-slate-100 dark:bg-slate-700 border-slate-200 dark:border-slate-600 text-slate-400 cursor-not-allowed'
                                        : 'bg-green-50 dark:bg-green-900/30 border-green-300 dark:border-green-600 text-green-700 dark:text-green-400 hover:bg-green-100 hover:border-green-400'
                                }`}
                            >
                                {u.code}
                            </Link>
                        ))}
                    </div>
                </div>
            ))}
        </div>
    );
}

function UnitCardView({ unit, rating, onView, isAdmin = false }) {
    const f = unit.facility;
    const available = unit.available;
    return (
        <div className="cs-card-luxury bg-white dark:bg-slate-800 rounded-2xl border border-slate-200/80 dark:border-slate-700/80 overflow-hidden flex flex-col">
            {/* Top color bar */}
            <div className={`h-1.5 ${available ? 'bg-gradient-to-r from-green-400 to-emerald-400' : 'bg-slate-200 dark:bg-slate-700'}`} />
            <div className="p-4 flex flex-col flex-1">
                <div className="flex items-start justify-between mb-3">
                    <div>
                        <div className="font-semibold text-slate-800 dark:text-white">
                            {unit.name || f?.name}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">{unit.code}</div>
                    </div>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${available ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400' : 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400'}`}>
                        {available ? '● Tersedia' : '● Penuh'}
                    </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400 mb-3">
                    {(unit.floor || unit.location || f?.location) && (
                        <div className="flex items-center gap-1.5">
                            <MapPin size={12} />
                            <span>{[unit.floor && `Lantai ${unit.floor}`, unit.location || f?.location].filter(Boolean).join(' · ')}</span>
                        </div>
                    )}
                    {(unit.capacity || f?.capacity) && (
                        <div className="flex items-center gap-1.5">
                            <Users size={12} />
                            <span>Kapasitas {unit.capacity || f?.capacity} orang</span>
                        </div>
                    )}
                    {rating && (
                        <div className="flex items-center gap-1.5">
                            <Star size={12} className="text-amber-400" />
                            <span>{Number(rating.avg_rating).toFixed(1)} ({rating.total} ulasan)</span>
                        </div>
                    )}
                </div>

                {f?.amenities?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                        {f.amenities.map((a) => (
                            <span key={a.id} className="text-xs bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full border border-blue-100 dark:border-blue-800">
                                {a.name}
                            </span>
                        ))}
                    </div>
                )}

                {f?.category === 'room' && (
                    <div className="mb-3 rounded-xl bg-slate-50 dark:bg-slate-700/50 p-2.5 text-xs space-y-1.5">
                        {unit.is_night_room ? (
                            <div className="font-semibold text-indigo-600 dark:text-indigo-400">
                                🌙 Khusus Malam Hari: 17:00–22:00
                            </div>
                        ) : unit.schedule_slots?.length > 0 ? (
                            <div>
                                <div className="font-semibold text-emerald-700 dark:text-emerald-400 mb-1">
                                    Jadwal kosong hari ini:
                                </div>
                                <div className="flex flex-wrap gap-1">
                                    {unit.schedule_slots.map(([s, e], i) => (
                                        <span key={i} className="px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300 font-semibold">
                                            {s}–{e}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <div className="font-semibold text-rose-600 dark:text-rose-400">
                                {unit.code === 'R-722' ? 'Tidak ada waktu kosong' : 'Tidak ada jadwal kosong hari ini'}
                            </div>
                        )}
                        {unit.weekly_schedule && Object.keys(unit.weekly_schedule).length > 0 && (
                            <div className="pt-1 border-t border-slate-200/70 dark:border-slate-600/60 text-[11px] text-slate-500 dark:text-slate-400 space-y-0.5">
                                {Object.entries(unit.weekly_schedule).map(([day, slots]) => (
                                    <div key={day}>
                                        <span className="font-semibold text-slate-600 dark:text-slate-300">{day}:</span> {Array.isArray(slots) ? slots.join(', ') : ''}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                <div className="mt-auto flex gap-2">
                    {onView && (
                        <button
                            onClick={() => onView(unit)}
                            className="flex-1 py-2 rounded-xl border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition"
                        >
                            Lihat Lokasi
                        </button>
                    )}
                    {isAdmin ? (
                        <span className="flex-1 py-2 rounded-xl bg-slate-100 dark:bg-slate-700/70 text-slate-500 dark:text-slate-300 text-xs font-semibold text-center">
                            Mode Lihat (Admin)
                        </span>
                    ) : available ? (
                        <Link
                            href={route('bookings.create', { unit: unit.id })}
                            onClick={(e) => e.stopPropagation()}
                            className={`flex-1 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold text-center hover:shadow-md transition`}
                        >
                            Pesan →
                        </Link>
                    ) : (
                        <button disabled className="flex-1 py-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-400 text-sm font-medium cursor-not-allowed">
                            Tidak Tersedia
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

function toMinutes(hhmm) {
    const [h, m] = (hhmm || '00:00').split(':').map(Number);
    return h * 60 + m;
}

function toHHMM(mins) {
    const h = String(Math.floor(mins / 60)).padStart(2, '0');
    const m = String(mins % 60).padStart(2, '0');
    return `${h}:${m}`;
}

function computeFreeSlots(taken = [], startLimit = '07:00', endLimit = '21:00') {
    const dayStart = toMinutes(startLimit);
    const dayEnd = toMinutes(endLimit);
    const busy = taken
        .map((t) => [toMinutes(fmtTime(t.starts_at)), toMinutes(fmtTime(t.ends_at))])
        .filter(([s, e]) => e > dayStart && s < dayEnd)
        .sort((a, b) => a[0] - b[0]);

    const free = [];
    let cursor = dayStart;
    for (const [s, e] of busy) {
        if (s > cursor) free.push({ start: toHHMM(cursor), end: toHHMM(Math.min(s, dayEnd)) });
        cursor = Math.max(cursor, e);
    }
    if (cursor < dayEnd) free.push({ start: toHHMM(cursor), end: toHHMM(dayEnd) });
    return free;
}

function SaungFrontIllustration({ unit }) {
    if (unit?.view_images?.length > 0) {
        return (
            <div className="relative rounded-2xl overflow-hidden aspect-video bg-slate-100 dark:bg-slate-700">
                <img src={unit.view_images[0]} alt={unit.name || unit.code} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 text-white">
                    <span className="text-[11px] font-bold uppercase tracking-wider bg-emerald-600/90 px-2 py-0.5 rounded-md">Tampak Depan</span>
                    <div className="font-bold text-base mt-1">{unit.name || unit.facility?.name} · {unit.code}</div>
                </div>
            </div>
        );
    }

    return (
        <div className="relative rounded-2xl overflow-hidden aspect-video bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-100 dark:from-slate-800 dark:via-slate-800 dark:to-emerald-950/50 border border-emerald-200/70 dark:border-emerald-900/50 flex items-center justify-center">
            <svg viewBox="0 0 360 200" className="w-full h-full">
                {/* Sky & Sun */}
                <circle cx="305" cy="40" r="18" fill="#FDE047" opacity="0.85" />
                {/* Distant Trees */}
                <circle cx="45" cy="128" r="28" fill="#15803D" opacity="0.7" />
                <circle cx="72" cy="134" r="22" fill="#16A34A" opacity="0.75" />
                <circle cx="315" cy="130" r="26" fill="#15803D" opacity="0.7" />
                {/* Grass Ground */}
                <rect x="0" y="145" width="360" height="55" fill="#22C55E" opacity="0.3" />
                <path d="M135 200 L165 148 L195 148 L225 200 Z" fill="#CBD5E1" opacity="0.75" />
                {/* Saung Roof (Front View) */}
                <polygon points="180,28 84,84 276,84" fill="#92400E" />
                <polygon points="180,34 94,84 266,84" fill="#B45309" />
                <line x1="82" y1="84" x2="278" y2="84" stroke="#78350F" strokeWidth="5" strokeLinecap="round" />
                {/* Saung Pillars */}
                <rect x="112" y="84" width="10" height="68" fill="#78350F" />
                <rect x="238" y="84" width="10" height="68" fill="#78350F" />
                {/* Back Bench & Table */}
                <rect x="136" y="122" width="88" height="8" rx="2" fill="#92400E" />
                <rect x="148" y="130" width="8" height="20" fill="#78350F" />
                <rect x="204" y="130" width="8" height="20" fill="#78350F" />
                {/* Raised Deck */}
                <rect x="102" y="146" width="156" height="10" rx="3" fill="#B45309" />
                <rect x="106" y="156" width="148" height="6" fill="#78350F" />
                {/* Unit Sign */}
                <rect x="148" y="62" width="64" height="16" rx="4" fill="#FFFFFF" opacity="0.95" />
                <text x="180" y="73" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#065F46">
                    {unit?.code || 'SAUNG'}
                </text>
            </svg>
            <div className="absolute top-3 left-3 flex items-center gap-2">
                <span className="text-[11px] font-bold uppercase tracking-wider bg-emerald-600/90 text-white px-2.5 py-1 rounded-full shadow-sm">
                    Tampak Depan · {unit?.code}
                </span>
            </div>
            <div className="absolute bottom-2.5 right-3 bg-white/90 dark:bg-slate-900/90 backdrop-blur-xs px-2.5 py-1 rounded-full text-[11px] font-semibold text-slate-700 dark:text-slate-200 shadow-xs">
                Kapasitas {unit?.capacity || unit?.facility?.capacity || 8} orang
            </div>
        </div>
    );
}

function MapBookingModal({ category, unit, taken = [], libraryWindows = null, now, today, rules, isAdmin = false, onClose }) {
    const [scheduleOpen, setScheduleOpen] = useState(true);
    const isLibrary = category === 'library';
    const safeTaken = Array.isArray(taken) ? taken : [];
    const freeSlots = useMemo(
        () => (isLibrary
            ? (libraryWindows || []).flatMap(([wStart, wEnd]) => computeFreeSlots(safeTaken, wStart, wEnd))
            : computeFreeSlots(safeTaken)),
        [isLibrary, libraryWindows, safeTaken]
    );
    const { data, setData, post, processing, errors, reset } = useForm({
        facility_unit_id: unit.id,
        start_time: now || '08:00',
        end_time: '',
        purpose: '',
    });

    useEffect(() => {
        reset();
        setData('facility_unit_id', unit.id);
        setData('start_time', now || '08:00');
    }, [unit.id]);

    const pickSlot = (slot) => {
        const effectiveStart = now && slot.start < now && now < slot.end ? now : slot.start;
        setData((prev) => ({ ...prev, start_time: effectiveStart, end_time: slot.end }));
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('bookings.store'), {
            onSuccess: () => onClose(),
        });
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 overflow-y-auto" onClick={onClose}>
            <div className="bg-white dark:bg-slate-800 rounded-3xl p-5 sm:p-6 max-w-lg w-full shadow-2xl my-auto max-h-[92vh] overflow-y-auto space-y-4" onClick={(e) => e.stopPropagation()}>
                {/* Header */}
                <div className="flex items-center justify-between">
                    <div>
                        <h3 className="font-bold text-lg text-slate-800 dark:text-white">
                            {unit.name || unit.facility?.name} · {unit.code}
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1 mt-0.5">
                            <MapPin size={12} /> {unit.location || unit.facility?.location || (isLibrary ? 'Gedung Perpustakaan · Lantai 1' : 'Taman Kampus')} · Hari ini ({today})
                        </p>
                    </div>
                    <button onClick={onClose} className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-600 text-xl leading-none">
                        &times;
                    </button>
                </div>

                {/* Front-View Saung or Library Info Banner */}
                {isLibrary ? (
                    <div className="rounded-2xl border border-blue-200 dark:border-blue-800/60 bg-gradient-to-br from-blue-50 to-cyan-50 dark:from-blue-950/30 dark:to-cyan-950/20 p-4 text-xs text-blue-900 dark:text-blue-200 space-y-1.5">
                        <div className="flex items-center justify-between">
                            <span className="font-bold text-sm text-blue-800 dark:text-blue-300">Jam Operasional Perpustakaan</span>
                            <span className="px-2.5 py-0.5 rounded-full bg-white/80 dark:bg-slate-800 font-semibold text-[11px] text-slate-700 dark:text-slate-200">
                                Kapasitas {unit.capacity || 1} orang
                            </span>
                        </div>
                        <div>• <strong>Senin – Sabtu:</strong> 08:00–12:00 &amp; 13:00–17:00</div>
                        <div>• <strong>Senin – Jumat Malam:</strong> 19:30–21:30</div>
                        <div className="pt-1 text-[11px] font-medium text-blue-700 dark:text-blue-300">
                            Booking dibuka maksimal <strong>1 jam sebelum jam mulai</strong> (contoh: untuk jam 08:00, booking bisa dilakukan pukul 07:00–08:00). Rentang waktu bebas ditentukan dalam jam operasional.
                        </div>
                    </div>
                ) : (
                    <SaungFrontIllustration unit={unit} />
                )}

                {/* Dropdown Menu: Kapan saja kosong */}
                <div className="rounded-2xl border border-emerald-200 dark:border-emerald-800/60 bg-emerald-50/50 dark:bg-emerald-950/20 overflow-hidden">
                    <button
                        type="button"
                        onClick={() => setScheduleOpen(!scheduleOpen)}
                        className="w-full flex items-center justify-between px-4 py-3 text-left text-sm font-semibold text-emerald-900 dark:text-emerald-200 hover:bg-emerald-100/50 dark:hover:bg-emerald-900/30 transition"
                    >
                        <span className="flex items-center gap-2">
                            <Calendar size={16} className="text-emerald-600 dark:text-emerald-400" />
                            <span>Jadwal Kosong Hari Ini ({freeSlots.length} slot tersedia)</span>
                        </span>
                        {scheduleOpen ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                    </button>

                    {scheduleOpen && (
                        <div className="px-4 pb-3.5 pt-1 border-t border-emerald-100 dark:border-emerald-900/40 space-y-2.5">
                            {freeSlots.length > 0 ? (
                                <div>
                                    <div className="text-[11px] font-medium text-emerald-700 dark:text-emerald-300 mb-1.5">
                                        Klik jam kosong untuk mengisi waktu booking otomatis (bisa disesuaikan manual):
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                        {freeSlots.map((slot, i) => (
                                            <button
                                                key={i}
                                                type="button"
                                                onClick={() => pickSlot(slot)}
                                                className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-emerald-300 dark:border-emerald-700 text-xs font-semibold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white dark:hover:bg-emerald-600 transition shadow-2xs"
                                            >
                                                {slot.start} – {slot.end} (Kosong)
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <p className="text-xs text-rose-600 dark:text-rose-400 font-medium">
                                    {isLibrary && (!libraryWindows || libraryWindows.length === 0)
                                        ? 'Perpustakaan tutup hari ini (Minggu).'
                                        : 'Semua jam hari ini sudah terisi.'}
                                </p>
                            )}

                            {safeTaken.length > 0 && (
                                <div className="pt-1 border-t border-emerald-100 dark:border-emerald-900/40">
                                    <div className="text-[11px] font-medium text-amber-700 dark:text-amber-300 mb-1">Sudah dipesan:</div>
                                    <div className="flex flex-wrap gap-1.5">
                                        {safeTaken.map((t, i) => (
                                            <span key={i} className="px-2 py-0.5 rounded-md bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-200 text-[11px] font-semibold">
                                                {fmtTime(t.starts_at)} – {fmtTime(t.ends_at)}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Inline Booking Form (Disabled for Admin) */}
                {isAdmin ? (
                    <div className="space-y-3 pt-1">
                        <div className="flex items-start gap-2 rounded-xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800/60 p-3 text-xs text-amber-800 dark:text-amber-200">
                            <Info className="h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400 mt-0.5" />
                            <span>
                                <strong>Mode Admin (Lihat Saja):</strong> Akun admin tidak diperbolehkan melakukan booking fasilitas.
                            </span>
                        </div>
                        <button
                            type="button"
                            onClick={onClose}
                            className="w-full py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition text-sm"
                        >
                            Tutup
                        </button>
                    </div>
                ) : (
                <form onSubmit={submit} className="space-y-3.5 pt-1">
                    <div className="grid grid-cols-2 gap-3">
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
                                placeholder={isLibrary ? 'Contoh: Belajar Mandiri, Diskusi Kelompok' : 'Contoh: Belajar Kelompok, Diskusi Tugas'}
                                className={inputCls + ' pl-9'}
                                value={data.purpose}
                                onChange={(e) => setData('purpose', e.target.value)}
                                maxLength={255}
                            />
                        </div>
                    </Field>

                    {errors.facility_unit_id && (
                        <p className="text-xs font-semibold text-rose-600">{errors.facility_unit_id}</p>
                    )}

                    <div className="flex items-start gap-2 rounded-xl bg-blue-50/80 dark:bg-blue-950/30 p-3 text-xs text-blue-800 dark:text-blue-200">
                        <Info className="h-4 w-4 shrink-0 text-blue-600 dark:text-blue-400 mt-0.5" />
                        <span>
                            Setelah booking dibuat, lakukan scan QR check-in maksimal <strong>{rules?.grace ?? 10} menit</strong> setelah jam mulai.
                        </span>
                    </div>

                    <div className="flex gap-2 pt-1">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition text-sm"
                        >
                            Tutup
                        </button>
                        <Button
                            type="submit"
                            disabled={processing}
                            className="flex-1 py-2.5 rounded-xl font-semibold text-sm"
                        >
                            {processing ? 'Memproses...' : isLibrary ? 'Booking Tempat →' : 'Booking Saung →'}
                        </Button>
                    </div>
                </form>
                )}
            </div>
        </div>
    );
}

export default function Index({ category, units = [], ratings = {}, amenities = [], filters = {}, takenByUnit = {}, libraryWindows = null, now, today, rules = {} }) {
    const { auth } = usePage().props;
    const isAdmin = auth?.user?.role === 'admin';
    const cfg = categoryConfig[category] || categoryConfig.room;
    const Icon = cfg.icon;
    const safeUnits = Array.isArray(units) ? units : [];

    const [f, setF] = useState({
        start_time: filters?.start_time || '',
        end_time: filters?.end_time || '',
        min_capacity: filters?.min_capacity || '',
        amenity: filters?.amenity || '',
    });
    const [showFilters, setShowFilters] = useState(false);
    const [view, setView] = useState(null);
    const libIframeRef = useRef(null);
    const libIframeLoaded = useRef(false);

    const syncLibraryMap = useCallback(() => {
        if (category !== 'library' || !libIframeRef.current?.contentWindow) return;
        const bookedCodes = safeUnits.filter((u) => !u.available).map((u) => u.code);
        libIframeRef.current.contentWindow.postMessage({ type: 'library-sync', bookedCodes }, '*');
    }, [category, safeUnits]);

    useEffect(() => {
        if (libIframeLoaded.current) {
            syncLibraryMap();
        }
    }, [syncLibraryMap]);

    useEffect(() => {
        if (category !== 'saung' && category !== 'library') return;
        const expectedType = category === 'saung' ? 'saung-click' : 'library-click';
        const onMessage = (e) => {
            if (e.data?.type !== expectedType) return;
            const found = safeUnits.find(
                (u) => u.code === e.data.code || (u.name && u.name.toLowerCase() === e.data.name?.toLowerCase())
            );
            if (found) setView(found);
        };
        window.addEventListener('message', onMessage);
        return () => window.removeEventListener('message', onMessage);
    }, [category, safeUnits]);

    const apply = (e) => {
        e.preventDefault();
        router.get(
            route('facilities.index', category),
            Object.fromEntries(Object.entries(f).filter(([, v]) => v)),
            { preserveState: true }
        );
    };
    const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

    const availableCount = safeUnits.filter((u) => u.available).length;

    return (
        <AppLayout title={cfg.title}>
            {/* Hero Header */}
            <div className={`rounded-2xl bg-gradient-to-r ${cfg.color} p-6 text-white mb-6 relative overflow-hidden`}>
                <div className="absolute right-4 top-1/2 -translate-y-1/2 text-7xl opacity-20">{cfg.emoji}</div>
                <div className="relative z-10">
                    <div className="flex items-center gap-2 mb-1">
                        <Icon size={20} />
                        <span className="font-semibold text-sm uppercase tracking-wide opacity-80">{category}</span>
                    </div>
                    <h1 className="text-2xl font-bold">{cfg.title}</h1>
                    <p className="text-white/80 text-sm mt-1">{cfg.subtitle}</p>
                    <div className="mt-3 inline-flex items-center gap-1.5 bg-white/20 rounded-full px-3 py-1 text-sm">
                        <span className="w-2 h-2 rounded-full bg-green-300"></span>
                        <span>{availableCount} dari {safeUnits.length} unit tersedia</span>
                    </div>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm mb-6">
                <div className="flex items-center justify-between p-4">
                    <div className="flex items-center gap-2 text-slate-600 dark:text-slate-300 font-medium">
                        <Search size={18} />
                        <span>Filter Fasilitas</span>
                    </div>
                    <button
                        onClick={() => setShowFilters(!showFilters)}
                        className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium"
                    >
                        <SlidersHorizontal size={15} />
                        {showFilters ? 'Sembunyikan' : 'Tampilkan Filter'}
                    </button>
                </div>

                {showFilters && (
                    <form onSubmit={apply} className="px-4 pb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4 border-t border-slate-100 dark:border-slate-700 pt-4">
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Mulai pukul</label>
                            <input type="time" className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" value={f.start_time} onChange={set('start_time')} />
                        </div>
                        <div>
                            <label className="block text-xs font-medium text-slate-500 mb-1">Selesai pukul</label>
                            <input type="time" className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" value={f.end_time} onChange={set('end_time')} />
                        </div>
                        {category !== 'library' && (
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">Kapasitas min.</label>
                                <input type="number" min="1" className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" value={f.min_capacity} onChange={set('min_capacity')} />
                            </div>
                        )}
                        {category !== 'library' && amenities?.length > 0 && (
                            <div>
                                <label className="block text-xs font-medium text-slate-500 mb-1">Fasilitas</label>
                                <select className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500" value={f.amenity} onChange={set('amenity')}>
                                    <option value="">Semua</option>
                                    {amenities.map((a) => <option key={a}>{a}</option>)}
                                </select>
                            </div>
                        )}
                        <div className="flex items-end gap-2 sm:col-span-2 lg:col-span-4">
                            <button type="submit" className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold hover:shadow-md transition">
                                Terapkan
                            </button>
                            <button type="button" onClick={() => router.get(route('facilities.index', category))} className="px-5 py-2 rounded-xl border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition">
                                Reset
                            </button>
                        </div>
                    </form>
                )}
            </div>

            {/* Interactive 3D Jalan Kampus / Denah Perpustakaan */}
            {category === 'saung' ? (
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
                    <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 border-b border-slate-100 dark:border-slate-700">
                        <div className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-slate-200">
                            <Compass size={17} className="text-emerald-600" />
                            <span>Klik objek Saung (Saung A – Saung F) di tampilan 3D untuk melihat tampak depan & booking</span>
                        </div>
                    </div>
                    <div className="relative w-full h-[460px] sm:h-[560px] bg-slate-900">
                        <iframe
                            src="/jalan-kampus.html?v=4"
                            title="Jalan Kampus 3D"
                            loading="lazy"
                            className="w-full h-full border-0"
                            allowFullScreen
                        />
                    </div>
                </div>
            ) : category === 'library' ? (
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
                    <div className="relative w-full h-[270px] sm:h-[580px] bg-slate-100 dark:bg-slate-900">
                        <iframe
                            ref={libIframeRef}
                            src="/denah-perpus.html?v=4"
                            title="Denah Perpustakaan Lantai 1"
                            className="w-full h-full border-0"
                            onLoad={() => { libIframeLoaded.current = true; syncLibraryMap(); }}
                        />
                    </div>
                </div>
            ) : safeUnits.length === 0 ? (
                <div className="text-center py-16">
                    <div className="text-5xl mb-4">🔍</div>
                    <div className="text-slate-500 dark:text-slate-400 font-medium">Tidak ada unit yang cocok dengan filter.</div>
                    <button onClick={() => router.get(route('facilities.index', category))} className="mt-4 text-blue-600 hover:text-blue-700 text-sm font-medium">Reset filter →</button>
                </div>
            ) : (
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {safeUnits.map((u) => (
                        <UnitCardView key={u.id} unit={u} rating={ratings?.[u.facility_id]} onView={null} isAdmin={isAdmin} />
                    ))}
                </div>
            )}

            {/* Map viewer & booking modal (Saung & Library) */}
            {view && (
                <MapBookingModal
                    category={category}
                    unit={view}
                    taken={takenByUnit?.[view.id] || []}
                    libraryWindows={libraryWindows}
                    now={now}
                    today={today}
                    rules={rules}
                    isAdmin={isAdmin}
                    onClose={() => setView(null)}
                />
            )}
        </AppLayout>
    );
}
