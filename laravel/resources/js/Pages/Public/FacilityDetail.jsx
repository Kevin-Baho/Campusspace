import { Head, Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { 
    MapPin, Users, Star, ArrowLeft, CheckCircle2, Clock, 
    ShieldAlert, Calendar, Sparkles, ChevronRight, Share2
} from 'lucide-react';

export default function FacilityDetailPage({ facility = {}, units = [], reviews = [], ratingSummary = {} }) {
    const safeUnits = Array.isArray(units) ? units : [];
    const safeReviews = Array.isArray(reviews) ? reviews : [];
    const availableUnitsCount = safeUnits.filter((u) => u.is_available_now).length;

    return (
        <PublicLayout>
            <Head title={`${facility.name} - Detail Fasilitas`} />

            {/* Breadcrumb & Header */}
            <div className="bg-slate-900 text-white py-10 border-b border-slate-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
                    <Link
                        href={route('public.facilities')}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-400 hover:text-white transition"
                    >
                        <ArrowLeft size={14} /> Kembali ke Semua Fasilitas
                    </Link>

                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="text-xs font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 border border-blue-500/30">
                                    {facility.category}
                                </span>
                                <span className="text-xs text-green-400 font-medium">● Beroperasi</span>
                            </div>
                            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold mt-2 tracking-tight">
                                {facility.name}
                            </h1>
                            <div className="flex items-center gap-4 text-xs text-slate-400 mt-2">
                                <span className="flex items-center gap-1">
                                    <MapPin size={13} /> {facility.location || 'Kampus Institut Del'}
                                </span>
                                {facility.capacity && (
                                    <span className="flex items-center gap-1">
                                        <Users size={13} /> Kapasitas {facility.capacity} orang
                                    </span>
                                )}
                            </div>
                        </div>

                        {/* Top quick booking CTA */}
                        <div className="flex items-center gap-3">
                            <Link
                                href={route('login', { redirect: `/facilities/${facility.category}` })}
                                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold text-xs sm:text-sm shadow-lg shadow-indigo-500/25 transition"
                            >
                                Booking Sekarang →
                            </Link>
                        </div>
                    </div>
                </div>
            </div>

            {/* Content Body */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                    {/* Left Details */}
                    <div className="lg:col-span-8 space-y-8">
                        {/* Deskripsi & Info */}
                        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-4 shadow-sm">
                            <h2 className="text-lg font-bold text-slate-900 dark:text-white">Tentang Fasilitas Ini</h2>
                            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                                {facility.description || 'Fasilitas kampus terawat yang dirancang untuk mendukung fokus belajar, interaksi kelompok santai, maupun kebutuhan rapat resmi di lingkungan kampus.'}
                            </p>

                            {/* Sarana & Prasarana */}
                            {facility.amenities?.length > 0 && (
                                <div className="pt-4 border-t border-slate-100 dark:border-slate-800">
                                    <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                                        Sarana yang Tersedia
                                    </h3>
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                                        {facility.amenities.map((a) => (
                                            <div
                                                key={a.id}
                                                className="flex items-center gap-2 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 text-xs font-medium text-slate-700 dark:text-slate-200"
                                            >
                                                <CheckCircle2 size={14} className="text-green-500 flex-shrink-0" />
                                                <span className="truncate">{a.name}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Status Unit & Kursi Real-Time */}
                        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-4 shadow-sm">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                                <div>
                                    <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                                        Unit & Ketersediaan Saat Ini
                                    </h2>
                                    <p className="text-xs text-slate-400">
                                        Diperbarui langsung dari database transaksi pemesanan hari ini
                                    </p>
                                </div>
                                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green-50 dark:bg-green-950/60 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 text-xs font-bold">
                                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                                    {availableUnitsCount} dari {safeUnits.length} Unit Tersedia
                                </span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3 pt-2">
                                {safeUnits.map((u) => (
                                    <div
                                        key={u.id}
                                        className={`p-4 rounded-2xl border text-center transition ${
                                            u.is_available_now
                                                ? 'bg-green-50/60 dark:bg-green-950/30 border-green-200 dark:border-green-900'
                                                : 'bg-slate-100 dark:bg-slate-800/80 border-slate-200 dark:border-slate-700 opacity-70'
                                        }`}
                                    >
                                        <div className="font-extrabold text-sm text-slate-900 dark:text-white">
                                            {u.code}
                                        </div>
                                        <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 truncate">
                                            {u.name || (u.floor ? `Lt ${u.floor}` : 'Standar')}
                                        </div>
                                        <div className="mt-2.5">
                                            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                                                u.is_available_now
                                                    ? 'bg-green-200 dark:bg-green-800 text-green-800 dark:text-green-200'
                                                    : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                                            }`}>
                                                {u.is_available_now ? 'Tersedia' : 'Terisi'}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Ulasan Mahasiswa */}
                        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 sm:p-8 space-y-4 shadow-sm">
                            <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                                    Ulasan Pengguna ({safeReviews.length})
                                </h2>
                                <div className="flex items-center gap-1.5 text-amber-500 text-sm font-extrabold">
                                    <Star size={16} fill="currentColor" />
                                    <span>{ratingSummary?.avg || '4.8'}</span>
                                    <span className="text-xs text-slate-400 font-normal">/ 5.0</span>
                                </div>
                            </div>

                            {safeReviews.length === 0 ? (
                                <p className="text-xs text-slate-500 py-4 text-center">
                                    Belum ada ulasan untuk fasilitas ini. Jadilah yang pertama memberikan ulasan setelah menggunakan fasilitas!
                                </p>
                            ) : (
                                <div className="space-y-3">
                                    {safeReviews.map((rev) => (
                                        <div
                                            key={rev.id}
                                            className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-1.5"
                                        >
                                            <div className="flex items-center justify-between">
                                                <span className="font-bold text-xs text-slate-800 dark:text-white">
                                                    {rev.user?.name || 'Mahasiswa'}
                                                </span>
                                                <div className="flex text-amber-400 text-xs">
                                                    {'★'.repeat(Math.min(5, Math.max(0, Number(rev.rating) || 0)))}
                                                </div>
                                            </div>
                                            <p className="text-xs text-slate-600 dark:text-slate-400 italic">
                                                "{rev.comment || 'Fasilitas sangat nyaman dan kondusif.'}"
                                            </p>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Right Sticky Card */}
                    <div className="lg:col-span-4">
                        <div className="sticky top-24 space-y-5">
                            {/* Card Booking CTA */}
                            <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 p-6 shadow-xl space-y-5">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold uppercase tracking-wider text-slate-400">
                                        Pemesanan Fasilitas
                                    </span>
                                    <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-900/40 text-blue-600 dark:text-blue-400">
                                        Mahasiswa & Staff
                                    </span>
                                </div>

                                <div className="space-y-3 text-xs text-slate-600 dark:text-slate-300">
                                    <div className="flex items-center gap-2">
                                        <Clock size={14} className="text-blue-600" />
                                        <span>Buka: 08:00 - 21:00 WIB</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <Calendar size={14} className="text-blue-600" />
                                        <span>Pemesanan berlaku pada hari yang sama</span>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <CheckCircle2 size={14} className="text-green-600" />
                                        <span>Check-in QR code di lokasi fasilitas</span>
                                    </div>
                                </div>

                                <div className="pt-2">
                                    <Link
                                        href={route('login', { redirect: `/facilities/${facility.category}` })}
                                        className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold text-xs sm:text-sm text-center shadow-lg shadow-blue-500/25 flex items-center justify-center gap-2 transition"
                                    >
                                        Booking Sekarang
                                    </Link>
                                    <p className="text-[11px] text-center text-slate-400 mt-2">
                                        *Pengunjung publik akan diarahkan untuk Login terlebih dahulu.
                                    </p>
                                </div>
                            </div>

                            {/* Help Box */}
                            <div className="bg-slate-100 dark:bg-slate-800/80 rounded-3xl p-5 text-xs space-y-2 border border-slate-200 dark:border-slate-700">
                                <h4 className="font-bold text-slate-800 dark:text-white flex items-center gap-1.5">
                                    💡 Perlu Bantuan?
                                </h4>
                                <p className="text-slate-500 dark:text-slate-400 leading-relaxed">
                                    Gunakan CampusSpace AI Assistant untuk menanyakan fasilitas lain yang sesuai kapasitas tim Anda.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
