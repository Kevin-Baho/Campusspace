import { Head, Link, router } from '@inertiajs/react';
import { useState } from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import { Search, MapPin, Users, Star, ArrowRight, Filter, ChevronRight } from 'lucide-react';

export default function FacilitiesPage({ facilities, ratings, selectedCategory, search }) {
    const [searchTerm, setSearchTerm] = useState(search || '');
    const [category, setCategory] = useState(selectedCategory || '');

    const handleFilter = (e) => {
        e?.preventDefault();
        router.get(route('public.facilities'), {
            category: category || undefined,
            search: searchTerm || undefined,
        }, { preserveState: true });
    };

    const handleCategoryClick = (cat) => {
        const next = category === cat ? '' : cat;
        setCategory(next);
        router.get(route('public.facilities'), {
            category: next || undefined,
            search: searchTerm || undefined,
        }, { preserveState: true });
    };

    return (
        <PublicLayout>
            <Head title="Katalog Fasilitas Kampus" />

            {/* Header */}
            <div className="bg-slate-900 dark:bg-[#0B132B] border-b border-slate-200 dark:border-slate-800 text-white py-14 transition-colors">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="max-w-3xl space-y-3">
                        <span className="text-xs font-bold uppercase tracking-widest text-blue-400">
                            Katalog Publik
                        </span>
                        <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
                            Semua Fasilitas Kampus
                        </h1>
                        <p className="text-sm text-slate-300 max-w-2xl leading-relaxed">
                            Cari dan pelajari spesifikasi setiap fasilitas belajar, saung, dan ruang pertemuan di lingkungan kampus Institut Del.
                        </p>
                    </div>
                </div>
            </div>

            {/* Filter Bar */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6">
                <div className="bg-white dark:bg-[#0B132B] rounded-3xl border border-slate-200 dark:border-slate-800 p-4 shadow-lg space-y-3">
                    <form onSubmit={handleFilter} className="flex flex-col sm:flex-row gap-3">
                        {/* Search Input */}
                        <div className="relative flex-1">
                            <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                            <input
                                type="text"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                placeholder="Cari nama fasilitas, lokasi (Gedung 5, Lt 2), atau deskripsi..."
                                className="w-full pl-10 pr-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 text-xs sm:text-sm text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        {/* Search Action */}
                        <button
                            type="submit"
                            className="px-6 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow transition"
                        >
                            Cari Fasilitas
                        </button>
                    </form>

                    {/* Category Filter Pills */}
                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-slate-100 dark:border-slate-800">
                        <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 mr-1">
                            Kategori:
                        </span>
                        {[
                            { key: '', label: 'Semua Kategori' },
                            { key: 'library', label: '📚 Perpustakaan' },
                            { key: 'saung', label: '🏡 Saung Outdoor' },
                            { key: 'room', label: '🚪 Ruangan Rapat' },
                        ].map((item) => (
                            <button
                                key={item.key}
                                type="button"
                                onClick={() => handleCategoryClick(item.key)}
                                className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition ${
                                    category === item.key
                                        ? 'bg-blue-600 text-white shadow-sm'
                                        : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                                }`}
                            >
                                {item.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Facility Cards Grid */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                {(Array.isArray(facilities?.data) ? facilities.data : []).length === 0 ? (
                    <div className="text-center py-20 bg-white dark:bg-[#0B132B] rounded-3xl border border-slate-200 dark:border-slate-800">
                        <div className="text-5xl mb-3">🔍</div>
                        <h3 className="text-lg font-bold text-slate-800 dark:text-white">Tidak ada fasilitas ditemukan</h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 max-w-sm mx-auto">
                            Coba ubah kata kunci pencarian atau reset filter kategori untuk melihat opsi lain.
                        </p>
                        <button
                            onClick={() => { setSearchTerm(''); setCategory(''); router.get(route('public.facilities')); }}
                            className="mt-4 px-4 py-2 rounded-xl text-xs font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/60"
                        >
                            Reset Filter
                        </button>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {(Array.isArray(facilities?.data) ? facilities.data : []).map((f) => {
                            const rating = ratings?.[f.id];
                            return (
                                <div
                                    key={f.id}
                                    className="bg-white dark:bg-[#0B132B] rounded-3xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-lg transition-all flex flex-col justify-between"
                                >
                                    <div>
                                        {/* Color Accent Bar */}
                                        <div className={`h-2 ${
                                            f.category === 'library' ? 'bg-blue-500' :
                                            f.category === 'saung' ? 'bg-emerald-500' :
                                            'bg-indigo-500'
                                        }`} />

                                        <div className="p-6 space-y-4">
                                            {/* Category & Status */}
                                            <div className="flex items-center justify-between">
                                                <span className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-1 rounded-full ${
                                                    f.category === 'library' ? 'bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300 border border-blue-200 dark:border-blue-900' :
                                                    f.category === 'saung' ? 'bg-green-100 dark:bg-green-950/60 text-green-700 dark:text-green-300 border border-green-200 dark:border-green-900' :
                                                    'bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-900'
                                                }`}>
                                                    {f.category}
                                                </span>
                                                <span className="text-xs text-green-600 dark:text-green-400 font-semibold flex items-center gap-1">
                                                    ● Aktif
                                                </span>
                                            </div>

                                            <div>
                                                <h3 className="text-lg font-bold text-slate-900 dark:text-white leading-snug">
                                                    {f.name}
                                                </h3>
                                                <div className="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-1">
                                                    <span className="flex items-center gap-1">
                                                        <MapPin size={12} /> {f.location || 'Kampus Del'}
                                                    </span>
                                                    {f.capacity && (
                                                        <span className="flex items-center gap-1">
                                                            <Users size={12} /> {f.capacity} orang
                                                        </span>
                                                    )}
                                                </div>
                                            </div>

                                            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                                                {f.description || 'Fasilitas kampus terawat untuk menunjang kegiatan akademik mahasiswa dan staf.'}
                                            </p>

                                            {/* Amenities Badges */}
                                            {f.amenities?.length > 0 && (
                                                <div className="flex flex-wrap gap-1.5 pt-1">
                                                    {f.amenities.map((a) => (
                                                        <span
                                                            key={a.id}
                                                            className="text-[10px] px-2 py-0.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border border-slate-200/50 dark:border-slate-700/50"
                                                        >
                                                            {a.name}
                                                        </span>
                                                    ))}
                                                </div>
                                            )}

                                            {/* Rating indicator */}
                                            <div className="pt-2 flex items-center gap-2 text-xs">
                                                <div className="flex text-amber-400">
                                                    <Star size={13} fill="currentColor" />
                                                </div>
                                                <span className="font-bold text-slate-800 dark:text-slate-200">
                                                    {rating ? Number(rating.avg_rating).toFixed(1) : '4.8'}
                                                </span>
                                                <span className="text-slate-400 text-[11px]">
                                                    ({rating ? rating.total : '12'} review)
                                                </span>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Action Footnotes */}
                                    <div className="p-6 pt-0">
                                        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                                            <Link
                                                href={route('public.facilityDetail', f.id)}
                                                className="flex-1 text-center py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition"
                                            >
                                                Lihat Detail
                                            </Link>
                                            <Link
                                                href={route('login', { redirect: `/facilities/${f.category}` })}
                                                className="flex-1 text-center py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold shadow transition"
                                            >
                                                Booking Now
                                            </Link>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}

                {/* Pagination */}
                {facilities.links?.length > 3 && (
                    <div className="flex items-center justify-center gap-1.5 mt-10">
                        {facilities.links.map((link, i) => (
                            link.url ? (
                                <Link
                                    key={i}
                                    href={link.url}
                                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition ${
                                        link.active
                                            ? 'bg-blue-600 text-white shadow-sm'
                                            : 'border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B132B] text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                                    }`}
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            ) : (
                                <span
                                    key={i}
                                    className="px-3.5 py-2 text-xs text-slate-400"
                                    dangerouslySetInnerHTML={{ __html: link.label }}
                                />
                            )
                        ))}
                    </div>
                )}
            </div>
        </PublicLayout>
    );
}
