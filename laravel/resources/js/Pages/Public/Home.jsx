import { Head, Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { 
    BookOpen, Home, Building2, Calendar, CheckCircle2, Clock, 
    ArrowRight, Star, ShieldCheck, QrCode, Sparkles, Users, MapPin, 
    ChevronRight, Zap
} from 'lucide-react';

export default function HomePage({ stats, featuredFacilities, recentReviews }) {
    return (
        <PublicLayout>
            <Head title="Pusat Ketersediaan & Booking Fasilitas Kampus" />

            {/* HERO SECTION */}
            <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
                {/* Background Glows */}
                <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-blue-500/10 dark:bg-blue-600/5 blur-3xl -z-10 rounded-full" />
                
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
                        {/* Text Left */}
                        <div className="cs-fade-up lg:col-span-7 space-y-6 text-center lg:text-left">
                            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blue-50/90 dark:bg-blue-950/60 border border-blue-200/80 dark:border-blue-800/80 text-blue-700 dark:text-blue-300 text-xs font-semibold shadow-sm backdrop-blur-sm">
                                <Sparkles size={14} className="text-blue-600 dark:text-blue-400" />
                                <span>Platform Reservasi Fasilitas Cerdas Kampus</span>
                            </div>

                            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight text-slate-900 dark:text-white leading-[1.15]">
                                Temukan Ruang Belajar & Fasilitas Terbaik{' '}
                                <span className="bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 bg-clip-text text-transparent dark:from-blue-400 dark:via-indigo-400 dark:to-violet-400">
                                    Institut Del
                                </span>
                            </h1>

                            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
                                Pantau kursi perpustakaan, saung diskusi outdoor, dan ruang rapat secara real-time. Bebas repot, transparan, dan terhubung sistem QR Check-in.
                            </p>

                            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                                <Link
                                    href={route('public.facilities')}
                                    className="cs-btn-luxury w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-white font-bold text-sm shadow-lg shadow-blue-600/25 flex items-center justify-center gap-2 group"
                                >
                                    Eksplor Fasilitas <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                                </Link>

                                <Link
                                    href={route('public.availability')}
                                    className="w-full sm:w-auto px-7 py-3.5 rounded-2xl bg-white/90 dark:bg-[#0B132B]/90 backdrop-blur-sm border border-slate-200 dark:border-slate-700/80 hover:bg-slate-50 dark:hover:bg-slate-800 hover:border-blue-300 dark:hover:border-blue-700 text-slate-700 dark:text-slate-200 font-bold text-sm shadow-sm transition-all flex items-center justify-center gap-2"
                                >
                                    <Clock size={16} className="text-blue-600 dark:text-blue-400" /> Cek Ketersediaan Real-Time
                                </Link>
                            </div>

                            {/* Trust badges */}
                            <div className="pt-6 grid grid-cols-3 gap-4 border-t border-slate-200 dark:border-slate-800 max-w-lg mx-auto lg:mx-0 text-left">
                                <div>
                                    <div className="text-2xl font-black text-slate-900 dark:text-white">100%</div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400">Data Real-time</div>
                                </div>
                                <div>
                                    <div className="text-2xl font-black text-slate-900 dark:text-white">10 Menit</div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400">Toleransi Check-in</div>
                                </div>
                                <div>
                                    <div className="text-2xl font-black text-slate-900 dark:text-white">24/7</div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400">AI Assistance</div>
                                </div>
                            </div>
                        </div>

                        {/* Interactive Widget Right */}
                        <div className="cs-fade-up cs-delay-2 lg:col-span-5">
                            <div className="cs-float-slow relative mx-auto max-w-md">
                                <div className="cs-card-luxury bg-white/95 dark:bg-[#0B132B]/90 backdrop-blur-xl rounded-3xl border border-slate-200/80 dark:border-slate-700/70 p-6 space-y-4">
                                    <div className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
                                        <div className="flex items-center gap-2.5">
                                            <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-ping"></div>
                                            <span className="font-bold text-sm text-slate-800 dark:text-white">Status Kampus Saat Ini</span>
                                        </div>
                                        <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-300 border border-blue-200 dark:border-blue-900">
                                            Live Update
                                        </span>
                                    </div>

                                    {/* Quick Stats Bars */}
                                    <div className="space-y-3">
                                        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center text-lg shadow-sm">
                                                    📚
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-xs text-slate-800 dark:text-slate-100">Perpustakaan</h4>
                                                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Meja & Kursi Belajar</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                                                    {stats?.library_available || 0} Tersedia
                                                </span>
                                                <p className="text-[10px] text-slate-400">dari {stats?.library_total || 0} unit</p>
                                            </div>
                                        </div>

                                        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center text-lg shadow-sm">
                                                    🏡
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-xs text-slate-800 dark:text-slate-100">Saung Kampus</h4>
                                                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Diskusi & Kerja Kelompok</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                                                    {stats?.saung_available || 0} Tersedia
                                                </span>
                                                <p className="text-[10px] text-slate-400">dari {stats?.saung_total || 0} unit</p>
                                            </div>
                                        </div>

                                        <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/60 flex items-center justify-between">
                                            <div className="flex items-center gap-3">
                                                <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center text-lg shadow-sm">
                                                    🚪
                                                </div>
                                                <div>
                                                    <h4 className="font-bold text-xs text-slate-800 dark:text-slate-100">Ruangan Rapat</h4>
                                                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Seminar & Presentasi</p>
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400">
                                                    {stats?.room_available || 0} Tersedia
                                                </span>
                                                <p className="text-[10px] text-slate-400">dari {stats?.room_total || 0} unit</p>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="pt-2">
                                        <Link
                                            href={route('public.availability')}
                                            className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition"
                                        >
                                            Lihat Denah Ketersediaan Lengkap <ChevronRight size={14} />
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* FITUR UTAMA 3 KATEGORI */}
            <section className="py-16 bg-white dark:bg-[#0B132B]/60 border-y border-slate-200/80 dark:border-slate-800">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center max-w-2xl mx-auto mb-12">
                        <h2 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-2">
                            Pilihan Fasilitas
                        </h2>
                        <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white">
                            Ruang Sesuai Segala Kebutuhan Akademik
                        </h3>
                        <p className="text-sm text-slate-500 dark:text-slate-400 mt-2">
                            Mulai dari fokus belajar individu tanpa gangguan hingga kolaborasi tim berskala besar.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {/* 1. Perpustakaan */}
                        <div className="cs-card-luxury group rounded-3xl bg-slate-50/90 dark:bg-[#070D1E] border border-slate-200/90 dark:border-slate-800 p-7 hover:border-blue-400/80">
                            <div className="w-14 h-14 rounded-2xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center text-2xl mb-6 group-hover:scale-105 transition-transform">
                                📚
                            </div>
                            <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Library Booking</h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
                                Meja belajar tenang dengan soket listrik, koneksi internet berkecepatan tinggi, serta sistem denah kursi interaktif (A1–D5).
                            </p>
                            <Link
                                href={route('public.facilities', { category: 'library' })}
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-blue-600 dark:text-blue-400 group-hover:gap-2.5 transition-all"
                            >
                                Lihat Kursi Tersedia <ChevronRight size={14} />
                            </Link>
                        </div>

                        {/* 2. Saung Outdoor */}
                        <div className="cs-card-luxury group rounded-3xl bg-slate-50/90 dark:bg-[#070D1E] border border-slate-200/90 dark:border-slate-800 p-7 hover:border-emerald-400/80">
                            <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center text-2xl mb-6 group-hover:scale-105 transition-transform">
                                🏡
                            </div>
                            <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Saung Booking</h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
                                Area terbuka asri dengan udara segar kampus untuk diskusi kelompok santai, kerja kelompok proyek, atau istirahat akademik.
                            </p>
                            <Link
                                href={route('public.facilities', { category: 'saung' })}
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-600 dark:text-emerald-400 group-hover:gap-2.5 transition-all"
                            >
                                Cek Saung Outdoor <ChevronRight size={14} />
                            </Link>
                        </div>

                        {/* 3. Ruangan Rapat */}
                        <div className="cs-card-luxury group rounded-3xl bg-slate-50/90 dark:bg-[#070D1E] border border-slate-200/90 dark:border-slate-800 p-7 hover:border-indigo-400/80">
                            <div className="w-14 h-14 rounded-2xl bg-indigo-100 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 flex items-center justify-center text-2xl mb-6 group-hover:scale-105 transition-transform">
                                🚪
                            </div>
                            <h4 className="text-xl font-bold text-slate-900 dark:text-white mb-2">Room Booking</h4>
                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mb-6">
                                Ruang rapat formal ber-AC dilengkapi proyektor, whiteboard, dan mikrofon untuk presentasi sidang, webinar, maupun organisasi kampus.
                            </p>
                            <Link
                                href={route('public.facilities', { category: 'room' })}
                                className="inline-flex items-center gap-1.5 text-xs font-bold text-indigo-600 dark:text-indigo-400 group-hover:gap-2.5 transition-all"
                            >
                                Cari Ruangan Presentasi <ChevronRight size={14} />
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            {/* FASILITAS UNGGULAN DARI DATABASE */}
            <section className="py-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
                        <div>
                            <h2 className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400 mb-1">
                                Rekomendasi
                            </h2>
                            <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white">
                                Fasilitas Populer Kampus
                            </h3>
                        </div>
                        <Link
                            href={route('public.facilities')}
                            className="inline-flex items-center gap-1 text-xs font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400"
                        >
                            Lihat Semua Fasilitas <ArrowRight size={14} />
                        </Link>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {(Array.isArray(featuredFacilities) ? featuredFacilities : []).map((f) => (
                            <div
                                key={f.id}
                                className="cs-card-luxury bg-white dark:bg-[#0B132B] rounded-3xl border border-slate-200/80 dark:border-slate-800 overflow-hidden flex flex-col"
                            >
                                {/* Header clean banner */}
                                <div className="h-28 bg-slate-900 dark:bg-slate-900/80 border-b border-slate-800 p-5 flex items-start justify-between text-white relative">
                                    <div>
                                        <span className="text-[10px] font-bold uppercase tracking-widest bg-blue-600 text-white px-2.5 py-0.5 rounded-full">
                                            {f.category}
                                        </span>
                                        <h4 className="text-base font-bold mt-1.5 leading-snug">{f.name}</h4>
                                    </div>
                                    <span className="text-3xl opacity-90">
                                        {f.category === 'library' ? '📚' : f.category === 'saung' ? '🏡' : '🚪'}
                                    </span>
                                </div>

                                <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                                    <div className="space-y-2">
                                        <div className="flex items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                                            <span className="flex items-center gap-1">
                                                <MapPin size={13} /> {f.location || 'Kampus Del'}
                                            </span>
                                            {f.capacity && (
                                                <span className="flex items-center gap-1">
                                                    <Users size={13} /> {f.capacity} orang
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-slate-600 dark:text-slate-300 line-clamp-2">
                                            {f.description || 'Fasilitas kampus terawat dengan infrastruktur modern dan nyaman.'}
                                        </p>
                                    </div>

                                    {/* Amenities */}
                                    {Array.isArray(f.amenities) && f.amenities.length > 0 && (
                                        <div className="flex flex-wrap gap-1">
                                            {f.amenities.slice(0, 3).map((a) => (
                                                <span key={a.id} className="text-[10px] px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400">
                                                    {a.name}
                                                </span>
                                            ))}
                                        </div>
                                    )}

                                    {/* Action buttons */}
                                    <div className="pt-2 flex items-center gap-2 border-t border-slate-100 dark:border-slate-800">
                                        <Link
                                            href={route('public.facilityDetail', f.id)}
                                            className="flex-1 text-center py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                                        >
                                            Detail & Jadwal
                                        </Link>
                                        <Link
                                            href={route('login', { redirect: `/facilities/${f.category}` })}
                                            className="cs-btn-luxury flex-1 text-center py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold shadow"
                                        >
                                            Booking Now
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* HOW IT WORKS BANNER */}
            <section className="py-16 bg-slate-900 dark:bg-[#0B132B] border-y border-slate-800 text-white relative overflow-hidden">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
                    <div className="max-w-3xl mx-auto text-center space-y-4 mb-12">
                        <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
                            Mudah & Cepat
                        </span>
                        <h3 className="text-3xl font-extrabold text-white">
                            Alur 4 Langkah Reservasi Fasilitas
                        </h3>
                        <p className="text-sm text-slate-300">
                            Semua mahasiswa dapat melakukan pemesanan langsung dari smartphone mereka tanpa antre manual.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {[
                            { step: '01', title: 'Pilih Fasilitas', desc: 'Buka katalog Library, Saung, atau Ruang Rapat sesuai kebutuhan.' },
                            { step: '02', title: 'Tentukan Jam', desc: 'Pilih durasi dan jam mulai penggunaan pada hari yang sama.' },
                            { step: '03', title: 'Datang & Scan QR', desc: 'Lakukan check-in via kamera HP maksimal 10 menit setelah jam mulai.' },
                            { step: '04', title: 'Gunakan & Review', desc: 'Gunakan fasilitas dengan nyaman dan berikan rating pengalaman Anda.' },
                        ].map((item) => (
                            <div key={item.step} className="bg-slate-800/80 dark:bg-[#070D1E]/80 rounded-2xl p-6 border border-slate-700/80 space-y-2">
                                <div className="text-2xl font-black text-blue-400">{item.step}</div>
                                <h4 className="font-bold text-sm text-white">{item.title}</h4>
                                <p className="text-xs text-slate-400 leading-relaxed">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* CALL TO ACTION */}
            <section className="py-20 text-center">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
                    <div className="w-16 h-16 rounded-2xl bg-blue-100 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center text-3xl mx-auto shadow-sm">
                        🚀
                    </div>
                    <h3 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
                        Siap Memanfaatkan Fasilitas Kampus Hari Ini?
                    </h3>
                    <p className="text-sm sm:text-base text-slate-500 dark:text-slate-400 max-w-xl mx-auto">
                        Masuk sekarang dengan akun mahasiswa Anda untuk langsung memesan kursi atau ruangan secara instan.
                    </p>
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                        <Link
                            href={route('login')}
                            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm shadow-md transition"
                        >
                            Masuk ke Akun
                        </Link>
                        <Link
                            href={route('register')}
                            className="w-full sm:w-auto px-8 py-3.5 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 font-bold text-sm transition"
                        >
                            Daftar Mahasiswa Baru
                        </Link>
                    </div>
                </div>
            </section>
        </PublicLayout>
    );
}
