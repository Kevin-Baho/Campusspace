import { Link, router } from '@inertiajs/react';
import { BookOpen, Calendar, Clock, QrCode } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';
import { fmtDate, fmtTime } from '@/Components/UI';

const statusConfig = {
    pending: { label: 'Menunggu Persetujuan', color: 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400', dot: 'bg-amber-400' },
    confirmed: { label: 'Belum Check-in', color: 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400', dot: 'bg-amber-500' },
    confirmed_room: { label: 'Disetujui Admin', color: 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400', dot: 'bg-green-500' },
    checked_in: { label: 'Sudah Check-in', color: 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400', dot: 'bg-green-400' },
    completed: { label: 'Selesai', color: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400', dot: 'bg-blue-400' },
    cancelled: { label: 'Dibatalkan', color: 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400', dot: 'bg-red-400' },
    expired: { label: 'Kedaluwarsa', color: 'bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400', dot: 'bg-slate-400' },
};

function BookingCard({ b, busyId, onCancel }) {
    const isRoom = b.unit?.facility?.category === 'room';
    const needsCheckIn = !isRoom && b.status === 'confirmed' && !b.check_in;
    const st = (isRoom && b.status === 'confirmed') ? statusConfig.confirmed_room : (statusConfig[b.status] || statusConfig.expired);
    return (
        <div
            onClick={() => needsCheckIn && router.visit(route('checkin.index'))}
            className={`bg-white dark:bg-slate-800 rounded-2xl border shadow-sm p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 transition ${
                needsCheckIn
                    ? 'border-amber-200 dark:border-amber-800/60 cursor-pointer hover:border-amber-400 hover:shadow-md'
                    : 'border-slate-100 dark:border-slate-700'
            }`}
        >
            <div className="flex items-start gap-3">
                <div className={`w-11 h-11 rounded-xl flex items-center justify-center text-white flex-shrink-0 ${
                    needsCheckIn ? 'bg-gradient-to-br from-amber-500 to-orange-500' : 'bg-gradient-to-br from-blue-500 to-indigo-500'
                }`}>
                    {needsCheckIn ? <QrCode size={18} /> : <BookOpen size={18} />}
                </div>
                <div>
                    <div className="font-semibold text-slate-800 dark:text-white">
                        {b.unit?.facility?.name} · {b.unit?.code}
                    </div>
                    <div className="flex items-center gap-3 mt-1 text-xs text-slate-500 dark:text-slate-400">
                        <span className="flex items-center gap-1"><Calendar size={11} /> {fmtDate(b.starts_at)}</span>
                        <span className="flex items-center gap-1"><Clock size={11} /> {fmtTime(b.starts_at)}–{fmtTime(b.ends_at)}</span>
                    </div>
                    {needsCheckIn && (
                        <div className="mt-1 text-[11px] font-medium text-amber-600 dark:text-amber-400">
                            Klik kartu ini untuk membuka kamera QR Check-in →
                        </div>
                    )}
                </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 flex-shrink-0">
                <span className={`flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full ${st.color}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${st.dot}`}></span>
                    {st.label}
                </span>
                {needsCheckIn && (
                    <Link
                        href={route('checkin.index')}
                        onClick={(e) => e.stopPropagation()}
                        className="inline-flex items-center gap-1 text-xs font-semibold px-3 py-1.5 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 text-white hover:shadow-md transition"
                    >
                        <QrCode size={13} />
                        QR Check-in
                    </Link>
                )}
                {['pending', 'confirmed'].includes(b.status) && (
                    <button
                        disabled={busyId === b.id}
                        onClick={(e) => {
                            e.stopPropagation();
                            onCancel(b.id);
                        }}
                        className="text-xs font-semibold px-3 py-1.5 rounded-xl border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/30 transition disabled:opacity-50"
                    >
                        {busyId === b.id ? 'Membatalkan...' : 'Batalkan'}
                    </button>
                )}
                <Link
                    href={route('bookings.show', b.id)}
                    onClick={(e) => e.stopPropagation()}
                    className="text-xs font-medium px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700 transition"
                >
                    Detail
                </Link>
            </div>
        </div>
    );
}

export default function Index({ mode, bookings }) {
    const [busyId, setBusyId] = useState(null);
    const rawRows = mode === 'history' ? bookings?.data : bookings;
    const rows = Array.isArray(rawRows) ? rawRows : [];

    const handleCancel = (id) => {
        if (!confirm('Batalkan booking ini?')) return;
        setBusyId(id);
        router.post(route('bookings.cancel', id), {}, { preserveScroll: true, onFinish: () => setBusyId(null) });
    };

    return (
        <AppLayout title={mode === 'history' ? 'Riwayat Booking' : 'My Booking'}>
            {/* Tabs */}
            <div className="flex gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl mb-6 w-fit">
                <Link
                    href={route('bookings.index')}
                    className={`px-5 py-2 rounded-xl text-sm font-semibold transition ${mode !== 'history' ? 'bg-white dark:bg-slate-700 text-blue-600 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'}`}
                >
                    My Booking
                </Link>
                <Link
                    href={route('bookings.history')}
                    className={`px-5 py-2 rounded-xl text-sm font-semibold transition ${mode === 'history' ? 'bg-white dark:bg-slate-700 text-blue-600 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'}`}
                >
                    Riwayat
                </Link>
            </div>

            {/* Content */}
            {rows.length === 0 ? (
                <div className="text-center py-16">
                    <div className="text-5xl mb-4">{mode === 'history' ? '📋' : '📅'}</div>
                    <p className="font-semibold text-slate-700 dark:text-slate-200 text-lg">
                        {mode === 'history' ? 'Belum ada riwayat booking' : 'Tidak ada booking aktif'}
                    </p>
                    <p className="text-slate-500 dark:text-slate-400 text-sm mt-1">
                        {mode === 'history' ? 'Riwayat booking Anda akan muncul di sini.' : 'Mulai booking dari menu Library, Saung, atau Room.'}
                    </p>
                    {mode !== 'history' && (
                        <Link href={route('facilities.index', 'library')} className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold hover:shadow-md transition text-sm">
                            Booking Sekarang →
                        </Link>
                    )}
                </div>
            ) : (
                <div className="space-y-3">
                    {rows.map((b) => <BookingCard key={b.id} b={b} busyId={busyId} onCancel={handleCancel} />)}
                </div>
            )}

            {/* Pagination for history */}
            {mode === 'history' && bookings?.links?.length > 3 && (
                <div className="flex items-center justify-center gap-1 mt-6">
                    {bookings.links.map((link, i) => (
                        link.url ? (
                            <Link
                                key={i}
                                href={link.url}
                                className={`px-3 py-2 rounded-xl text-sm font-medium transition ${link.active ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm' : 'border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ) : (
                            <span key={i} className="px-3 py-2 rounded-xl text-sm text-slate-300 dark:text-slate-600" dangerouslySetInnerHTML={{ __html: link.label }} />
                        )
                    ))}
                </div>
            )}
        </AppLayout>
    );
}
