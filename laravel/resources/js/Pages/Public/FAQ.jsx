import { Head, Link } from '@inertiajs/react';
import { useState } from 'react';
import PublicLayout from '@/Layouts/PublicLayout';
import { ChevronDown, HelpCircle, ArrowRight, Sparkles } from 'lucide-react';

export default function FAQPage() {
    const [openIdx, setOpenIdx] = useState(0);

    const faqs = [
        {
            q: 'Apakah pengunjung publik bisa memesan fasilitas tanpa akun?',
            a: 'Pengunjung publik dapat melihat seluruh katalog fasilitas, foto, lokasi, kapasitas, dan ketersediaan unit secara bebas tanpa login. Namun untuk membuat pemesanan resmi (booking), Anda wajib mendaftar dan masuk menggunakan akun mahasiswa atau civitas kampus Institut Del.'
        },
        {
            q: 'Bagaimana jika saya terlambat melakukan QR Check-in?',
            a: 'Sistem CampusSpace menerapkan batas toleransi check-in selama 10 menit setelah jam booking dimulai. Jika dalam waktu 10 menit Anda belum memindai QR Code di fasilitas, sistem otomatis membatalkan pesanan (Expired) dan unit tersebut dapat dipesan oleh mahasiswa lain.'
        },
        {
            q: 'Bolehkah saya memesan lebih dari satu fasilitas sekaligus?',
            a: 'Tidak. Demi azas keadilan bagi seluruh mahasiswa kampus, setiap akun hanya dapat memiliki maksimal 1 (satu) pemesanan yang berstatus aktif dalam satu waktu.'
        },
        {
            q: 'Bagaimana cara melakukan QR Check-in?',
            a: 'Setelah tiba di lokasi fasilitas, buka aplikasi CampusSpace di smartphone Anda, pilih menu "Scan QR", lalu arahkan kamera ke kode QR fisik yang tertempel pada meja perpustakaan, tiang saung, atau pintu ruangan.'
        },
        {
            q: 'Apakah saya bisa membatalkan pesanan yang sudah dibuat?',
            a: 'Bisa. Anda dapat membatalkan pesanan kapan saja sebelum sesi dimulai melalui menu "My Booking" -> "Detail" -> "Batalkan Booking".'
        },
        {
            q: 'Bagaimana cara menggunakan fitur AI Assistant?',
            a: 'Anda cukup mengklik tombol "AI Assistant" di pojok kanan atas atau menu bar. Tanyakan rekomendasi ruangan, cara memesan, atau kapasitas saung, dan AI akan menganalisis data ketersediaan real-time untuk Anda.'
        },
        {
            q: 'Siapa yang harus saya hubungi jika ada fasilitas yang rusak atau kendala QR Code?',
            a: 'Anda dapat melapor ke Petugas (Staff) yang bertugas di lokasi masing-masing (Staff Perpustakaan, Staff Saung, atau Bagian Sarpras Kampus) atau menggunakan fitur review setelah sesi berakhir.'
        }
    ];

    return (
        <PublicLayout>
            <Head title="FAQ - Pertanyaan Umum CampusSpace" />

            {/* Header */}
            <div className="bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 text-white py-16 text-center">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
                    <span className="text-xs font-bold uppercase tracking-widest text-blue-200">
                        Pusat Bantuan
                    </span>
                    <h1 className="text-3xl sm:text-5xl font-black tracking-tight">
                        Pertanyaan yang Sering Diajukan
                    </h1>
                    <p className="text-sm sm:text-base text-blue-100 max-w-2xl mx-auto leading-relaxed">
                        Temukan jawaban cepat seputar tata cara pemesanan, kebijakan pembatalan, dan penggunaan QR Code di CampusSpace.
                    </p>
                </div>
            </div>

            {/* Content */}
            <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-4">
                {faqs.map((faq, i) => (
                    <div
                        key={i}
                        className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm transition"
                    >
                        <button
                            onClick={() => setOpenIdx(openIdx === i ? -1 : i)}
                            className="w-full text-left p-5 flex items-center justify-between gap-4 font-bold text-sm text-slate-800 dark:text-white"
                        >
                            <span>{faq.q}</span>
                            <ChevronDown
                                size={18}
                                className={`text-slate-400 transition-transform ${openIdx === i ? 'rotate-180 text-blue-600' : ''}`}
                            />
                        </button>
                        {openIdx === i && (
                            <div className="px-5 pb-5 pt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800 font-normal">
                                {faq.a}
                            </div>
                        )}
                    </div>
                ))}

                {/* Bottom CTA */}
                <div className="pt-10 text-center space-y-3">
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                        Masih ada pertanyaan yang belum terjawab?
                    </p>
                    <div className="flex justify-center gap-3">
                        <Link
                            href={route('login')}
                            className="inline-flex items-center gap-1.5 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold shadow hover:shadow-md transition"
                        >
                            Masuk & Hubungi AI Assistant <ArrowRight size={14} />
                        </Link>
                    </div>
                </div>
            </div>
        </PublicLayout>
    );
}
