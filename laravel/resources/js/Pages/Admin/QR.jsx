import { router, usePage } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Printer, QrCode, RefreshCw } from 'lucide-react';
import { useState } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';

export default function QR({ units }) {
    const isAdmin = usePage().props.auth?.user?.role === 'admin';
    const [busyId, setBusyId] = useState(null);
    const rows = Array.isArray(units?.data) ? units.data : [];

    return (
        <AdminLayout title="QR Management">
            <div className="mb-5">
                <h2 className="text-lg font-bold text-slate-800 dark:text-white">QR Code Fasilitas</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">QR Code untuk setiap unit fasilitas. Pasang di lokasi untuk memudahkan check-in.</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {rows.map((u) => (
                    <div key={u.id} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
                        {/* Category color bar */}
                        <div className={`h-1.5 ${u.facility?.category === 'library' ? 'bg-gradient-to-r from-blue-500 to-cyan-500' : u.facility?.category === 'saung' ? 'bg-gradient-to-r from-green-500 to-emerald-500' : 'bg-gradient-to-r from-purple-500 to-indigo-500'}`} />

                        <div className="p-5 text-center">
                            {/* QR Code */}
                            <div className="inline-block bg-white p-3 rounded-2xl shadow-sm border border-slate-100 mb-4"
                                dangerouslySetInnerHTML={{ __html: u.qr_svg }}
                                style={{ maxWidth: 160 }}
                            />

                            <div className="font-bold text-lg text-slate-800 dark:text-white">{u.code}</div>
                            <div className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">{u.facility?.name}</div>
                            <div className="inline-flex items-center gap-1 mt-1 text-xs font-medium px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400 capitalize">
                                <QrCode size={11} /> {u.facility?.category}
                            </div>

                            <div className="flex gap-2 mt-4 justify-center">
                                <button
                                    onClick={() => window.print()}
                                    className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 text-xs font-semibold hover:bg-slate-50 dark:hover:bg-slate-700 transition"
                                >
                                    <Printer size={13} /> Cetak
                                </button>
                                {isAdmin && (
                                    <button
                                        disabled={busyId === u.id}
                                        onClick={() => {
                                            if (!confirm('QR lama akan tidak berlaku. Lanjut?')) return;
                                            setBusyId(u.id);
                                            router.post(route('admin.qr.regenerate', u.id), {}, { preserveScroll: true, onFinish: () => setBusyId(null) });
                                        }}
                                        className="flex items-center gap-1.5 px-4 py-2 rounded-xl border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-50 dark:hover:bg-red-900/20 transition disabled:opacity-50"
                                    >
                                        <RefreshCw size={13} /> Buat Ulang
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Pagination */}
            {units?.links?.length > 3 && (
                <div className="flex items-center justify-center gap-1 mt-6">
                    {units.links.map((link, i) => (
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
