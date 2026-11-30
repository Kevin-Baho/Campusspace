import { Head, Link } from '@inertiajs/react';
import PublicLayout from '@/Layouts/PublicLayout';
import { 
    QrCode, Clock, CheckCircle2, AlertTriangle, ArrowRight, 
    Smartphone, Search, Calendar, Star, LogIn
} from 'lucide-react';

export default function HowItWorksPage() {
    return (
        <PublicLayout>
            <Head title="Cara Kerja & Tata Tertib Booking CampusSpace" />

            {/* Header */}
            <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 text-white py-16 text-center">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
                    <span className="text-xs font-bold uppercase tracking-widest text-blue-200">
                        Panduan Pengguna
                    </span>
                    <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
                        Cara Kerja & Aturan Booking
                    </h1>
                    <p className="text-sm sm:text-base text-blue-100 max-w-2xl mx-auto leading-relaxed">
                        Pahami aturan dan langkah-langkah pemesanan fasilitas kampus agar proses reservasi berjalan tertib dan lancar.
                    </p>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">
                {/* 4 Steps */}
                <div className="space-y-8">
                    <h2 className="text-2xl font-extrabold text-slate-900 dark:text-white text-center">
                        Langkah Mudah Reservasi
                    </h2>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                            <div className="w-10 h-10 rounded-2xl bg-blue-600 text-white font-black flex items-center justify-center">
                                1
                            </div>
                            <h3 className="font-bold text-base text-slate-900 dark:text-white">Pilih Fasilitas & Unit</h3>
                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                                Jelajahi katalog publik atau masuk ke akun Anda. Pilih kategori Library (kursi spesifik), Saung (outdoor), atau Room (rapat).
                            </p>
                        </div>

                        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                            <div className="w-10 h-10 rounded-2xl bg-indigo-600 text-white font-black flex items-center justify-center">
                                2
                            </div>
                            <h3 className="font-bold text-base text-slate-900 dark:text-white">Tentukan Jam Penggunaan</h3>
                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                                Reservasi berlaku pada hari yang sama. Masukkan jam mulai dan selesai. Pastikan jam tersebut tidak bertabrakan dengan jadwal mahasiswa lain.
                            </p>
                        </div>

                        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                            <div className="w-10 h-10 rounded-2xl bg-purple-600 text-white font-black flex items-center justify-center">
                                3
                            </div>
                            <h3 className="font-bold text-base text-slate-900 dark:text-white">Check-in dengan QR Code</h3>
                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                                Begitu tiba di lokasi, buka menu "Scan QR" di aplikasi mobile atau browser HP Anda dan arahkan kamera ke stiker QR fisik yang tertempel di fasilitas.
                            </p>
                        </div>

                        <div className="p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
                            <div className="w-10 h-10 rounded-2xl bg-green-600 text-white font-black flex items-center justify-center">
                                4
                            </div>
                            <h3 className="font-bold text-base text-slate-900 dark:text-white">Gunakan & Beri Ulasan</h3>
                            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                                Nikmati fasilitas untuk belajar. Setelah sesi berakhir, booking otomatis selesai dan Anda dapat meninggalkan rating serta ulasan.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Aturan & Kebijakan */}
                <div className="p-8 rounded-3xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900/60 space-y-4">
                    <div className="flex items-center gap-2 text-amber-800 dark:text-amber-300 font-bold text-base">
                        <AlertTriangle size={18} /> Aturan Penting CampusSpace
                    </div>
                    <ul className="space-y-2.5 text-xs text-amber-900 dark:text-amber-200 leading-relaxed list-disc list-inside">
                        <li><strong>Batas Toleransi Check-in:</strong> Mahasiswa wajib melakukan QR Check-in maksimal 10 menit setelah jam booking dimulai. Jika terlambat, sistem otomatis membatalkan status pemesanan (Expired) dan fasilitas dilepas ke publik.</li>
                        <li><strong>Batasan Booking Aktif:</strong> Setiap mahasiswa hanya diperbolehkan memiliki 1 (satu) pemesanan berstatus aktif dalam satu waktu demi keadilan bersama.</li>
                        <li><strong>Pemesanan Hari yang Sama:</strong> Seluruh pemesanan dibuka setiap hari untuk waktu penggunaan di hari yang sama.</li>
                        <li><strong>Pembatalan Mandiri:</strong> Jika berhalangan hadir, silakan tekan tombol "Batalkan Booking" sebelum waktu mulai agar dapat dimanfaatkan mahasiswa lain.</li>
                    </ul>
                </div>

                {/* Call to Action */}
                <div className="text-center pt-4">
                    <Link
                        href={route('login')}
                        className="inline-flex items-center gap-2 px-8 py-3.5 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-bold text-xs sm:text-sm shadow-lg shadow-blue-500/25 transition"
                    >
                        Mulai Booking Sekarang <ArrowRight size={16} />
                    </Link>
                </div>
            </div>
        </PublicLayout>
    );
}
