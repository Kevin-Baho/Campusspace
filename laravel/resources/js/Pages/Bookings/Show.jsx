import { router, useForm } from '@inertiajs/react';
import { ArrowLeft, Calendar, CheckCircle, Clock, QrCode } from 'lucide-react';
import { Link } from '@inertiajs/react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import { fmtDate, fmtTime } from '@/Components/UI';

const statusConfig = {
    pending: { label: 'Menunggu Persetujuan', color: 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400' },
    confirmed: { label: 'Belum Check-in', color: 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400' },
    confirmed_room: { label: 'Disetujui Admin', color: 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400' },
    checked_in: { label: 'Sudah Check-in', color: 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400' },
    completed: { label: 'Selesai', color: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400' },
    cancelled: { label: 'Dibatalkan', color: 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400' },
    expired: { label: 'Kedaluwarsa', color: 'bg-slate-100 dark:bg-slate-700 text-slate-500' },
};

function StarRating({ value, onChange }) {
    return (
        <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((n) => (
                <button
                    key={n}
                    type="button"
                    onClick={() => onChange(n)}
                    className={`text-2xl transition ${n <= value ? 'text-amber-400' : 'text-slate-200 dark:text-slate-600'}`}
                >
                    ★
                </button>
            ))}
        </div>
    );
}

function ReviewForm({ booking }) {
    const { data, setData, post, processing, errors } = useForm({ rating: 5, comment: '' });
    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-5 mt-4">
            <h3 className="font-bold text-slate-800 dark:text-white mb-4">⭐ Beri Ulasan</h3>
            <form onSubmit={(e) => { e.preventDefault(); post(route('reviews.store', booking.id)); }} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-2">Rating</label>
                    <StarRating value={data.rating} onChange={(n) => setData('rating', n)} />
                    {errors.rating && <p className="text-xs text-red-500 mt-1">{errors.rating}</p>}
                </div>
                <div>
                    <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1.5">Komentar</label>
                    <textarea
                        className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        rows={3}
                        maxLength={1000}
                        placeholder="Bagaimana pengalaman Anda menggunakan fasilitas ini?"
                        value={data.comment}
                        onChange={(e) => setData('comment', e.target.value)}
                    />
                    {errors.comment && <p className="text-xs text-red-500 mt-1">{errors.comment}</p>}
                </div>
                <button
                    type="submit"
                    disabled={processing}
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold text-sm hover:shadow-md transition disabled:opacity-60"
                >
                    {processing ? 'Mengirim...' : 'Kirim Ulasan'}
                </button>
            </form>
        </div>
    );
}

export default function Show({ booking, canCancel }) {
    const [cancelling, setCancelling] = useState(false);
    if (!booking) return null;
    const facility = booking.unit?.facility;
    const isRoom = facility?.category === 'room';
    const st = (isRoom && booking.status === 'confirmed') ? statusConfig.confirmed_room : (statusConfig[booking.status] || statusConfig.expired);
    const reviewRating = Math.min(5, Math.max(0, Number(booking.review?.rating) || 0));

    return (
        <AppLayout title="Detail Booking">
            {/* Back button */}
            <div className="mb-4">
                <Link href={route('bookings.index')} className="inline-flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400 hover:text-blue-600 transition">
                    <ArrowLeft size={16} /> Kembali ke My Booking
                </Link>
            </div>

            {/* Main Card */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
                {/* Gradient header */}
                <div className="bg-gradient-to-r from-blue-600 to-indigo-600 p-5 text-white">
                    <div className="flex flex-wrap items-start justify-between gap-2">
                        <div>
                            <div className="text-blue-100 text-xs font-medium mb-1 uppercase tracking-wide">
                                {facility?.category || 'Fasilitas'}
                            </div>
                            <h2 className="text-xl font-bold">{facility?.name}</h2>
                            <p className="text-blue-100 text-sm mt-0.5">{booking.unit?.code}</p>
                        </div>
                        <span className={`text-xs font-semibold px-3 py-1.5 rounded-full ${st.color}`}>
                            {st.label}
                        </span>
                    </div>
                </div>

                <div className="p-5">
                    {/* Detail grid */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                        <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center flex-shrink-0">
                                <Calendar size={16} className="text-blue-600" />
                            </div>
                            <div>
                                <div className="text-xs text-slate-500 dark:text-slate-400">Tanggal</div>
                                <div className="text-sm font-semibold text-slate-800 dark:text-white mt-0.5">{fmtDate(booking.starts_at)}</div>
                            </div>
                        </div>
                        <div className="flex items-start gap-3">
                            <div className="w-9 h-9 rounded-xl bg-purple-50 dark:bg-purple-900/30 flex items-center justify-center flex-shrink-0">
                                <Clock size={16} className="text-purple-600" />
                            </div>
                            <div>
                                <div className="text-xs text-slate-500 dark:text-slate-400">Waktu</div>
                                <div className="text-sm font-semibold text-slate-800 dark:text-white mt-0.5">{fmtTime(booking.starts_at)} – {fmtTime(booking.ends_at)}</div>
                            </div>
                        </div>
                        {!isRoom && (
                            <>
                                <div className="flex items-start gap-3">
                                    <div className="w-9 h-9 rounded-xl bg-orange-50 dark:bg-orange-900/30 flex items-center justify-center flex-shrink-0">
                                        <Clock size={16} className="text-orange-500" />
                                    </div>
                                    <div>
                                        <div className="text-xs text-slate-500 dark:text-slate-400">Batas Check-in</div>
                                        <div className="text-sm font-semibold text-slate-800 dark:text-white mt-0.5">{fmtTime(booking.checkin_deadline_at)}</div>
                                    </div>
                                </div>
                                <div className="flex items-start gap-3">
                                    <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${booking.check_in ? 'bg-green-50 dark:bg-green-900/30' : 'bg-slate-50 dark:bg-slate-700'}`}>
                                        <CheckCircle size={16} className={booking.check_in ? 'text-green-600' : 'text-slate-400'} />
                                    </div>
                                    <div>
                                        <div className="text-xs text-slate-500 dark:text-slate-400">Check-in</div>
                                        <div className="text-sm font-semibold text-slate-800 dark:text-white mt-0.5">
                                            {booking.check_in ? fmtTime(booking.check_in.checked_in_at) : 'Belum check-in'}
                                        </div>
                                    </div>
                                </div>
                            </>
                        )}
                        {isRoom && (
                            <div className="flex items-start gap-3 col-span-2 sm:col-span-1">
                                <div className={`w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0 ${booking.status === 'confirmed' || booking.status === 'completed' ? 'bg-green-50 dark:bg-green-900/30' : 'bg-amber-50 dark:bg-amber-900/30'}`}>
                                    <CheckCircle size={16} className={booking.status === 'confirmed' || booking.status === 'completed' ? 'text-green-600' : 'text-amber-500'} />
                                </div>
                                <div>
                                    <div className="text-xs text-slate-500 dark:text-slate-400">Validasi Admin</div>
                                    <div className="text-sm font-semibold text-slate-800 dark:text-white mt-0.5">
                                        {booking.status === 'pending' ? 'Menunggu Persetujuan' : booking.status === 'cancelled' ? 'Dibatalkan' : 'Disetujui Admin'}
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Purpose */}
                    {booking.purpose && (
                        <div className="bg-slate-50 dark:bg-slate-700/50 rounded-xl p-3 mb-4 text-sm">
                            <span className="text-slate-500 dark:text-slate-400 text-xs font-medium">Tujuan · </span>
                            <span className="text-slate-700 dark:text-slate-200">{booking.purpose}</span>
                        </div>
                    )}

                    {/* Room approval status info (tanpa barcode/QR) */}
                    {isRoom && booking.status === 'pending' && (
                        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/60 rounded-2xl p-4 mb-4 text-sm text-amber-800 dark:text-amber-200">
                            <div className="font-semibold">Menunggu Persetujuan Admin</div>
                            <p className="text-xs opacity-90 mt-0.5">
                                Booking ruangan ini tidak memerlukan barcode/QR. Ruangan sudah dikunci untuk Anda hingga admin menyetujui atau membatalkan booking.
                            </p>
                        </div>
                    )}
                    {isRoom && booking.status === 'confirmed' && (
                        <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800/60 rounded-2xl p-4 mb-4 text-sm text-green-800 dark:text-green-200">
                            <div className="font-semibold">Disetujui Admin</div>
                            <p className="text-xs opacity-90 mt-0.5">
                                Booking ruangan Anda telah disetujui oleh admin dan siap digunakan sesuai jadwal tanpa perlu scan QR.
                            </p>
                        </div>
                    )}

                    {/* QR Check-in CTA for confirmed (belum check-in, non-room) */}
                    {!isRoom && booking.status === 'confirmed' && !booking.check_in && (
                        <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/60 rounded-2xl p-4 mb-4 space-y-3">
                            <div className="flex items-start gap-2.5 text-sm text-amber-800 dark:text-amber-200">
                                <QrCode size={18} className="mt-0.5 flex-shrink-0 text-amber-600 dark:text-amber-400" />
                                <div>
                                    <div className="font-semibold">Validasi Kehadiran (QR Check-in)</div>
                                    <p className="text-xs opacity-90 mt-0.5">
                                        Scan QR Code di lokasi fasilitas paling lambat pukul {fmtTime(booking.checkin_deadline_at)} agar booking tidak kedaluwarsa.
                                    </p>
                                </div>
                            </div>
                            <Link
                                href={route('checkin.index')}
                                className="flex w-full items-center justify-center gap-2 py-2.5 rounded-xl bg-gradient-to-r from-green-500 to-emerald-600 text-white font-semibold text-sm shadow-sm hover:shadow-md transition"
                            >
                                <QrCode size={16} />
                                Scan QR Check-in Sekarang
                            </Link>
                        </div>
                    )}

                    {/* Cancel button */}
                    {canCancel && (
                        <button
                            disabled={cancelling}
                            onClick={() => {
                                if (!confirm('Batalkan booking ini?')) return;
                                setCancelling(true);
                                router.post(route('bookings.cancel', booking.id), {}, { onFinish: () => setCancelling(false) });
                            }}
                            className="w-full py-2.5 rounded-xl border-2 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 font-semibold text-sm hover:bg-red-50 dark:hover:bg-red-900/30 transition disabled:opacity-50"
                        >
                            {cancelling ? 'Membatalkan...' : 'Batalkan Booking'}
                        </button>
                    )}
                </div>
            </div>

            {/* Review section */}
            {booking.status === 'completed' && (
                booking.review ? (
                    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-5 mt-4">
                        <h3 className="font-bold text-slate-800 dark:text-white mb-3">⭐ Ulasan Anda</h3>
                        <div className="flex items-center gap-2 mb-2">
                            <span className="text-amber-400 text-lg">{'★'.repeat(reviewRating)}{'☆'.repeat(5 - reviewRating)}</span>
                            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">{reviewRating}/5</span>
                        </div>
                        {booking.review.comment && (
                            <p className="text-sm text-slate-600 dark:text-slate-400 italic">"{booking.review.comment}"</p>
                        )}
                    </div>
                ) : (
                    <ReviewForm booking={booking} />
                )
            )}
        </AppLayout>
    );
}
