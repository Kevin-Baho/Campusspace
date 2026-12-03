import { Link, router, usePage } from '@inertiajs/react';
import { Check } from 'lucide-react';
import { useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';

const typeConfig = {
    booking_confirmed: { icon: '✅', color: 'bg-green-100 dark:bg-green-900/40 text-green-600', label: 'Booking' },
    admin_booking_pending: { icon: '⏳', color: 'bg-amber-100 dark:bg-amber-900/40 text-amber-600', label: 'Konfirmasi' },
    admin_booking_report: { icon: '📋', color: 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600', label: 'Laporan' },
    reminder: { icon: '🔔', color: 'bg-orange-100 dark:bg-orange-900/40 text-orange-500', label: 'Pengingat' },
    info: { icon: 'ℹ️', color: 'bg-blue-100 dark:bg-blue-900/40 text-blue-600', label: 'Info' },
    review: { icon: '⭐', color: 'bg-amber-100 dark:bg-amber-900/40 text-amber-500', label: 'Review' },
    completed: { icon: '🎉', color: 'bg-green-100 dark:bg-green-900/40 text-green-600', label: 'Selesai' },
    cancelled: { icon: '❌', color: 'bg-red-100 dark:bg-red-900/40 text-red-500', label: 'Dibatalkan' },
};

function relativeTime(dateStr) {
    const diff = Date.now() - new Date(dateStr).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Baru saja';
    if (mins < 60) return `${mins} menit lalu`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs} jam lalu`;
    const days = Math.floor(hrs / 24);
    return `${days} hari lalu`;
}

export default function Index({ items }) {
    const isAdmin = usePage().props.auth?.user?.role === 'admin';
    const [tab, setTab] = useState('all');
    const [busy, setBusy] = useState(false);
    const rows = Array.isArray(items?.data) ? items.data : [];

    const filtered = rows.filter((n) => {
        if (tab === 'unread') return !n.read_at;
        if (tab === 'read') return !!n.read_at;
        return true;
    });

    const unreadCount = rows.filter((n) => !n.read_at).length;

    return (
        <AppLayout title="Notifikasi">
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                <div>
                    <h1 className="text-xl font-bold text-slate-800 dark:text-white">Notifikasi</h1>
                    {unreadCount > 0 && (
                        <p className="text-sm text-slate-500 dark:text-slate-400">{unreadCount} belum dibaca</p>
                    )}
                </div>
                {unreadCount > 0 && (
                    <button
                        disabled={busy}
                        onClick={() => {
                            setBusy(true);
                            router.post(route('notifications.readAll'), {}, { preserveScroll: true, onFinish: () => setBusy(false) });
                        }}
                        className="flex items-center gap-1.5 text-sm text-blue-600 hover:text-blue-700 font-medium border border-blue-200 dark:border-blue-700 px-3 py-1.5 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20 transition disabled:opacity-50"
                    >
                        <Check size={15} /> Tandai Semua Dibaca
                    </button>
                )}
            </div>

            {/* Tabs */}
            <div className="flex flex-wrap gap-1 p-1 bg-slate-100 dark:bg-slate-800 rounded-2xl mb-5 w-fit max-w-full">
                {[
                    { key: 'all', label: `Semua (${rows.length})` },
                    { key: 'unread', label: `Belum Dibaca (${unreadCount})` },
                    { key: 'read', label: 'Sudah Dibaca' },
                ].map((t) => (
                    <button
                        key={t.key}
                        onClick={() => setTab(t.key)}
                        className={`px-4 py-1.5 rounded-xl text-sm font-semibold transition ${tab === t.key ? 'bg-white dark:bg-slate-700 text-blue-600 shadow-sm' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700'}`}
                    >
                        {t.label}
                    </button>
                ))}
            </div>

            {/* Notifications */}
            {filtered.length === 0 ? (
                <div className="text-center py-16">
                    <div className="text-5xl mb-4">🔔</div>
                    <p className="font-semibold text-slate-700 dark:text-slate-200">Tidak ada notifikasi</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
                        {tab === 'unread' ? 'Semua notifikasi sudah dibaca.' : 'Belum ada notifikasi masuk.'}
                    </p>
                </div>
            ) : (
                <div className="space-y-2">
                    {filtered.map((n) => {
                        const cfg = typeConfig[n.type] || typeConfig.info;
                        return (
                            <div
                                key={n.id}
                                className={`flex items-start gap-3 bg-white dark:bg-slate-800 rounded-2xl border p-4 transition ${
                                    n.read_at
                                        ? 'border-slate-100 dark:border-slate-700 opacity-70'
                                        : 'border-blue-100 dark:border-blue-800 shadow-sm'
                                }`}
                            >
                                {/* Icon */}
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-lg flex-shrink-0 ${cfg.color}`}>
                                    {cfg.icon}
                                </div>

                                {/* Content */}
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between gap-2">
                                        <div>
                                            <p className="font-semibold text-sm text-slate-800 dark:text-white">{n.title}</p>
                                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{n.message}</p>
                                        </div>
                                        {!n.read_at && (
                                            <span className="w-2 h-2 rounded-full bg-blue-500 flex-shrink-0 mt-1"></span>
                                        )}
                                    </div>
                                    <div className="flex items-center justify-between mt-2 gap-3">
                                        <span className="text-xs text-slate-400 dark:text-slate-500">{relativeTime(n.created_at)}</span>
                                        <div className="flex items-center gap-3">
                                            {isAdmin && n.type === 'admin_booking_pending' && (
                                                <Link
                                                    href={route('admin.bookings.index')}
                                                    className="text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline"
                                                >
                                                    Tinjau &amp; Konfirmasi →
                                                </Link>
                                            )}
                                            {!n.read_at && (
                                                <button
                                                    disabled={busy}
                                                    onClick={() => {
                                                        setBusy(true);
                                                        router.post(route('notifications.read', n.id), {}, { preserveScroll: true, onFinish: () => setBusy(false) });
                                                    }}
                                                    className="text-xs text-blue-600 hover:text-blue-700 font-medium disabled:opacity-50"
                                                >
                                                    Tandai dibaca
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        );
                    })}
                </div>
            )}

            {/* Pagination */}
            {items?.links?.length > 3 && (
                <div className="flex flex-wrap items-center justify-center gap-1 mt-6">
                    {items.links.map((link, i) => (
                        link.url ? (
                            <Link
                                key={i}
                                href={link.url}
                                className={`px-3 py-2 rounded-xl text-sm font-medium transition ${link.active ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm' : 'border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ) : (
                            <span key={i} className="px-3 py-2 text-sm text-slate-300 dark:text-slate-600" dangerouslySetInnerHTML={{ __html: link.label }} />
                        )
                    ))}
                </div>
            )}
        </AppLayout>
    );
}
