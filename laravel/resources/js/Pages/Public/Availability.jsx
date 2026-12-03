import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Clock, Filter, CheckCircle2, XCircle, Search, RefreshCw, Calendar, ArrowRight } from 'lucide-react';

export default function AvailabilityPage({ unitsByCategory, selectedCategory, filters, now }) {
    const [cat, setCat] = useState(selectedCategory || 'all');
    const [startTime, setStartTime] = useState(filters?.start_time || '');
    const [endTime, setEndTime] = useState(filters?.end_time || '');

    const handleFilter = (e) => {
        e?.preventDefault();
        router.get(route('public.availability'), {
            category: cat === 'all' ? undefined : cat,
            start_time: startTime || undefined,
            end_time: endTime || undefined,
        }, { preserveState: true });
    };

    const handleCategoryPill = (c) => {
        setCat(c);
        router.get(route('public.availability'), {
            category: c === 'all' ? undefined : c,
            start_time: startTime || undefined,
            end_time: endTime || undefined,
        }, { preserveState: true });
    };

    return (
        <PublicLayout>
            <Head title="Ketersediaan Fasilitas Real-Time" />

            {/* Header */}
            <div className="bg-slate-900 dark:bg-[#0B132B] border-b border-slate-200 dark:border-slate-800 text-white py-14 transition-colors">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="max-w-3xl space-y-3">
                        <span className="text-xs font-bold uppercase tracking-widest text-blue-400">
                            Live Availability Monitor
                        </span>
                        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                            Ketersediaan Fasilitas Kampus Real-Time
                        </h1>
                        <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
                            Cek ketersediaan kursi perpustakaan, saung diskusi, dan ruangan rapat hari ini. Status diperbarui secara otomatis berdasarkan sistem transaksi kampus.
                        </p>
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 text-xs font-semibold border border-slate-700">
                            <Clock size={13} className="text-blue-400" /> Waktu Kampus: {now || 'Hari Ini'} WIB
                        </div>
                    </div>
                </div>
            </div>

            {/* Time Filter Bar */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
                <div className="bg-white dark:bg-[#0B132B] rounded-3xl border border-slate-200 dark:border-slate-800 p-4 shadow-lg space-y-3">
                    <form onSubmit={handleFilter} className="flex flex-col sm:flex-row items-center gap-3">
                        <div className="flex-1 grid grid-cols-2 gap-3 w-full">
                            <div>
                                <label className="block text-[11px] font-bold text-slate-500 mb-1">Mulai Jam</label>
                                <input
                                    type="time"
                                    value={startTime}
                                    onChange={(e) => setStartTime(e.target.value)}
                                    className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs px-3 py-2 text-slate-800 dark:text-white"
                                />
                            </div>
                            <div>
                                <label className="block text-[11px] font-bold text-slate-500 mb-1">Selesai Jam</label>
                                <input
                                    type="time"
                                    value={endTime}
                                    onChange={(e) => setEndTime(e.target.value)}
                                    className="w-full rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs px-3 py-2 text-slate-800 dark:text-white"
                                />
                            </div>
                        </div>

                        <div className="flex gap-2 w-full sm:w-auto pt-4 sm:pt-0">
                            <button
                                type="submit"
                                className="flex-1 sm:flex-initial px-6 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow transition"
                            >
                                Cek Rentang Jam
                            </button>
                            <button
                                type="button"
                                onClick={() => { setStartTime(''); setEndTime(''); setCat('all'); router.get(route('public.availability')); }}
                                className="px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-800"
                            >
                                Reset
                            </button>
                        </div>
                    </form>

                    {/* Category Filter Pills */}
                    <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                        <span className="text-xs font-semibold text-slate-500 mr-1">Tampilkan:</span>
                        {[
                            { key: 'all', label: 'Semua Kategori' },
                            { key: 'library', label: '📚 Perpustakaan' },
                            { key: 'saung', label: '🏡 Saung' },
                            { key: 'room', label: '🚪 Ruangan' },
                        ].map((item) => (
                            <button
                                key={item.key}
                                type="button"
                                onClick={() => handleCategoryPill(item.key)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                                    cat === item.key
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                                }`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Availability Matrix by Category */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
                {Object.entries(unitsByCategory || {}).map(([categoryName, unitList]) => {
                    const safeList = Array.isArray(unitList) ? unitList : [];
                    const total = safeList.length;
                    const available = safeList.filter((u) => u.available).length;
                    const percent = total > 0 ? Math.round((available / total) * 100) : 0;

                    return (
                        <div
                            key={categoryName}
                            className="bg-white dark:bg-[#0B132B] rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 shadow-sm space-y-6"
                        >
                            {/* Category Title & Summary */}
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className="text-xl">
                                            {categoryName === 'library' ? '📚' : categoryName === 'saung' ? '🏡' : '🚪'}
                                        </span>
                                        <h2 className="text-xl font-extrabold text-slate-900 dark:text-white capitalize">
                                            {categoryName === 'library' ? 'Kursi Perpustakaan' : categoryName === 'saung' ? 'Saung Outdoor' : 'Ruang Rapat'}
                                        </h2>
                                    </div>
                                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                                        {available} dari {total} unit siap dipesan saat ini ({percent}% ketersediaan)
                                    </p>
                                </div>

                                <Link
                                    href={route('login', { redirect: `/facilities/${categoryName}` })}
                                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-900 text-xs font-bold hover:bg-blue-100 transition"
                                >
                                    Pesan {categoryName} Sekarang <ArrowRight size={13} />
                                </Link>
                            </div>

                            {/* Units Grid */}
                            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
                                {safeList.map((u) => (
                                    <Link
                                        key={u.id}
                                        href={route('login', { redirect: `/facilities/${categoryName}` })}
                                        className={`p-3 rounded-2xl border text-center transition group ${
                                            u.available
                                                ? 'bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60 hover:border-emerald-400 hover:shadow-md'
                                                : 'bg-slate-100 dark:bg-slate-800/40 border-slate-200 dark:border-slate-800 opacity-60 cursor-not-allowed'
                                        }`}
                                    >
                                        <div className="font-extrabold text-xs sm:text-sm text-slate-900 dark:text-white group-hover:text-blue-400">
                                            {u.code}
                                        </div>
                                        <div className="text-[10px] text-slate-400 mt-0.5 truncate">
                                            {u.capacity ? `${u.capacity} org` : (u.floor ? `Lt ${u.floor}` : '-')}
                                        </div>
                                        <div className="mt-2">
                                            <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-full ${
                                                u.available
                                                    ? 'bg-emerald-100 dark:bg-emerald-900/60 text-emerald-800 dark:text-emerald-300'
                                                    : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                                            }`}>
                                                {u.available ? 'Bebas' : 'Terisi'}
                                            </span>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    );
                })}
            </div>
        </PublicLayout>
    );
}
