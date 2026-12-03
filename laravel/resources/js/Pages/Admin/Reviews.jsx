import { router, usePage } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Trash2 } from 'lucide-react';
import { useState } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';

function Stars({ n }) {
    const count = Math.min(5, Math.max(0, Number(n) || 0));
    return (
        <span className="text-amber-400">
            {'★'.repeat(count)}{'☆'.repeat(5 - count)}
        </span>
    );
}

function relativeTime(d) {
    const diff = Date.now() - new Date(d).getTime();
    const days = Math.floor(diff / 86400000);
    if (days < 1) return 'Hari ini';
    if (days === 1) return 'Kemarin';
    return `${days} hari lalu`;
}

export default function Reviews({ reviews }) {
    const isAdmin = usePage().props.auth?.user?.role === 'admin';
    const [busyId, setBusyId] = useState(null);
    const rows = Array.isArray(reviews?.data) ? reviews.data : [];

    return (
        <AdminLayout title="Reviews">
            <div className="mb-5">
                <h2 className="text-lg font-bold text-slate-800 dark:text-white">Ulasan Fasilitas</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Review dari mahasiswa untuk fasilitas kampus.</p>
            </div>

            {rows.length === 0 ? (
                <div className="text-center py-16">
                    <div className="text-5xl mb-4">⭐</div>
                    <p className="font-semibold text-slate-700 dark:text-slate-200">Belum ada review</p>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">Review dari mahasiswa akan muncul di sini.</p>
                </div>
            ) : (
                <div className="space-y-3">
                    {rows.map((r) => (
                        <div key={r.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-4 flex items-start gap-3">
                            {/* Avatar */}
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-500 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                                {r.user?.name?.[0]?.toUpperCase() || '?'}
                            </div>

                            <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <div className="font-semibold text-sm text-slate-800 dark:text-white">{r.user?.name}</div>
                                        <div className="flex items-center gap-2 mt-0.5">
                                            <Stars n={r.rating} />
                                            <span className="text-xs text-slate-400">· {r.facility?.name}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2 flex-shrink-0">
                                        <span className="text-xs text-slate-400">{relativeTime(r.created_at)}</span>
                                        {isAdmin && (
                                            <button
                                                disabled={busyId === r.id}
                                                onClick={() => {
                                                    if (!confirm('Hapus review ini?')) return;
                                                    setBusyId(r.id);
                                                    router.delete(route('admin.reviews.destroy', r.id), { preserveScroll: true, onFinish: () => setBusyId(null) });
                                                }}
                                                className="p-1.5 rounded-lg border border-red-200 dark:border-red-800 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition disabled:opacity-50"
                                            >
                                                <Trash2 size={13} />
                                            </button>
                                        )}
                                    </div>
                                </div>
                                {r.comment && (
                                    <p className="text-sm text-slate-600 dark:text-slate-400 mt-2 italic">"{r.comment}"</p>
                                )}
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Pagination */}
            {reviews?.links?.length > 3 && (
                <div className="flex items-center justify-center gap-1 mt-6">
                    {reviews.links.map((link, i) => (
                        link.url ? (
                            <Link
                                key={i}
                                href={link.url}
                                className={`px-3 py-2 rounded-xl text-sm font-medium transition ${link.active ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white' : 'border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-700'}`}
                                dangerouslySetInnerHTML={{ __html: link.label }}
                            />
                        ) : (
                            <span key={i} className="px-3 py-2 text-sm text-slate-300 dark:text-slate-600" dangerouslySetInnerHTML={{ __html: link.label }} />
                        )
                    ))}
                </div>
            )}
        </AdminLayout>
    );
}
