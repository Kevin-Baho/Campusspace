import { Head, Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { ShieldCheck, Heart, Sparkles, Target, Award, Users, BookOpen, Layers } from 'lucide-react';

export default function AboutPage() {
    return (
        <PublicLayout>
            <Head title="Tentang CampusSpace - Sistem Fasilitas Kampus" />

            {/* Header */}
            <div className="bg-slate-900 dark:bg-[#0B132B] border-b border-slate-200 dark:border-slate-800 text-white py-16 text-center transition-colors">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
                    <span className="text-xs font-bold uppercase tracking-widest text-blue-400">
                        Tentang Kami
                    </span>
                    <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-white">
                        Mewujudkan Kampus yang Lebih Cerdas & Terkoneksi
                    </h1>
                    <p className="text-sm sm:text-base text-slate-300 max-w-2xl mx-auto leading-relaxed">
                        CampusSpace adalah inovasi manajemen fasilitas terpadu di Institut Del untuk menjamin akses belajar yang adil, transparan, dan tanpa hambatan.
                    </p>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
                {/* Latar Belakang */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10 items-center">
                    <div className="space-y-4">
                        <span className="text-xs font-bold uppercase tracking-wider text-blue-600 dark:text-blue-400">
                            Latar Belakang
                        </span>
                        <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white leading-snug">
                            Mengapa CampusSpace Diciptakan?
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                            Sebelum adanya CampusSpace, mahasiswa sering menghadapi ketidakpastian saat mencari kursi belajar kosong di perpustakaan atau saung diskusi outdoor. Sering kali saung telah dipesan secara lisan namun tidak digunakan.
                        </p>
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed font-normal">
                            CampusSpace mengatasi masalah ini dengan menghadirkan visualisasi denah real-time, aturan check-in 10 menit dengan QR Code fisik, serta asisten AI pintar yang merekomendasikan ruangan sesuai kapasitas peserta.
                        </p>
                    </div>

                    <div className="bg-white dark:bg-[#0B132B] p-8 rounded-3xl border border-slate-200 dark:border-slate-800 space-y-4 shadow-sm">
                        <div className="w-12 h-12 rounded-2xl bg-blue-600 text-white flex items-center justify-center text-2xl shadow-md">
                            💡
                        </div>
                        <h3 className="font-bold text-lg text-slate-900 dark:text-white">Misi Kami</h3>
                        <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                            Mendorong efisiensi pemanfaatan aset kampus dan menumbuhkan budaya disiplin melalui integrasi teknologi otomatisasi cerdas.
                        </p>
                    </div>
                </div>

                {/* Nilai Utama */}
                <div className="space-y-8">
                    <div className="text-center max-w-2xl mx-auto">
                        <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                            Pilar Utama CampusSpace
                        </h2>
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
                            Tiga prinsip dasar yang memandu setiap baris kode dan rancangan fitur aplikasi.
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="p-6 rounded-3xl bg-white dark:bg-[#0B132B] border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm">
                            <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                                <ShieldCheck size={20} />
                            </div>
                            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Transparansi Nyata</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                Seluruh ketersediaan fasilitas dapat dilihat siapa saja secara publik tanpa perlu menebak-nebak.
                            </p>
                        </div>

                        <div className="p-6 rounded-3xl bg-white dark:bg-[#0B132B] border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm">
                            <div className="w-10 h-10 rounded-xl bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                                <Award size={20} />
                            </div>
                            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Kedisiplinan Check-in</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                Jika pengguna tidak hadir dan melakukan QR Check-in dalam 10 menit, fasilitas otomatis dialihkan ke mahasiswa lain.
                            </p>
                        </div>

                        <div className="p-6 rounded-3xl bg-white dark:bg-[#0B132B] border border-slate-200 dark:border-slate-800 space-y-3 shadow-sm">
                            <div className="w-10 h-10 rounded-xl bg-purple-50 dark:bg-purple-950/40 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                                <Sparkles size={20} />
                            </div>
                            <h3 className="font-bold text-sm text-slate-900 dark:text-white">Bantuan Asisten AI</h3>
                            <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                                Cukup ketik jumlah orang dan kebutuhan Anda, AI akan langsung memberikan pilihan ruang terbaik.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
