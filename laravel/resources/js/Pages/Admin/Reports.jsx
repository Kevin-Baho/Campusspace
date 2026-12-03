import { router } from '@inertiajs/react';
import { useState } from 'react';
import { BarChart2 } from 'lucide-react';
import AdminLayout from '@/Layouts/AdminLayout';

export default function Reports({ perUnit, from, to }) {
    const [r, setR] = useState({ from: from || '', to: to || '' });
    const rows = Array.isArray(perUnit) ? perUnit : [];

    const totalBookings = rows.reduce((s, u) => s + Number(u.total), 0);
    const totalAttended = rows.reduce((s, u) => s + Number(u.attended), 0);
    const totalExpired = rows.reduce((s, u) => s + Number(u.expired), 0);
    const attendRate = totalBookings > 0 ? Math.round((totalAttended / totalBookings) * 100) : 0;

    return (
        <AdminLayout title="Reports">
            {/* Header */}
            <div className="mb-5">
                <h2 className="text-lg font-bold text-slate-800 dark:text-white">📊 Laporan Penggunaan</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Laporan booking dan check-in per unit fasilitas.</p>
            </div>

            {/* Filter */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-4 mb-5">
                <form
                    className="flex flex-wrap items-end gap-3"
                    onSubmit={(e) => { e.preventDefault(); router.get(route('admin.reports.index'), r, { preserveState: true }); }}
                >
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Dari tanggal</label>
                        <input
                            type="date"
                            value={r.from}
                            onChange={(e) => setR({ ...r, from: e.target.value })}
                            className="rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Sampai tanggal</label>
                        <input
                            type="date"
                            value={r.to}
                            onChange={(e) => setR({ ...r, to: e.target.value })}
                            className="rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>
                    <button
                        type="submit"
                        className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold hover:shadow-md transition"
                    >
                        Terapkan
                    </button>
                </form>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4 mb-5">
                {[
                    { label: 'Total Booking', value: totalBookings, color: 'from-blue-500 to-indigo-500', emoji: '📋' },
                    { label: 'Hadir / Check-in', value: totalAttended, color: 'from-green-500 to-emerald-500', emoji: '✅' },
                    { label: 'Kedaluwarsa', value: totalExpired, color: 'from-red-500 to-rose-500', emoji: '⏱️' },
                    { label: 'Tingkat Kehadiran', value: `${attendRate}%`, color: 'from-amber-500 to-orange-500', emoji: '📈' },
                ].map((s, i) => (
                    <div key={i} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-4">
                        <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${s.color} flex items-center justify-center text-lg mb-2`}>{s.emoji}</div>
                        <div className="text-2xl font-bold text-slate-800 dark:text-white">{s.value}</div>
                        <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{s.label}</div>
                    </div>
                ))}
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
                    <h3 className="font-semibold text-slate-800 dark:text-white flex items-center gap-2"><BarChart2 size={16} /> Detail per Unit</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-slate-50 dark:bg-slate-700/50">
                                <th className="text-left p-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Unit</th>
                                <th className="text-right p-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Total</th>
                                <th className="text-right p-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Hadir</th>
                                <th className="text-right p-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Kedaluwarsa</th>
                                <th className="text-right p-3 text-xs font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-wide">Kehadiran</th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((u, i) => {
                                const rate = u.total > 0 ? Math.round((u.attended / u.total) * 100) : 0;
                                return (
                                    <tr key={u.code} className={`border-t border-slate-100 dark:border-slate-700 ${i % 2 === 1 ? 'bg-slate-50/50 dark:bg-slate-700/20' : ''}`}>
                                        <td className="p-3 font-medium text-slate-800 dark:text-white">{u.code}</td>
                                        <td className="p-3 text-right text-slate-600 dark:text-slate-300">{u.total}</td>
                                        <td className="p-3 text-right text-green-600 dark:text-green-400 font-medium">{u.attended}</td>
                                        <td className="p-3 text-right text-red-500 dark:text-red-400">{u.expired}</td>
                                        <td className="p-3 text-right">
                                            <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${rate >= 70 ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400' : rate >= 40 ? 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400' : 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400'}`}>
                                                {rate}%
                                            </span>
                                        </td>
                                    </tr>
                                );
                            })}
                            {rows.length === 0 && (
                                <tr>
                                    <td colSpan="5" className="p-8 text-center text-slate-400">Tidak ada data untuk rentang tanggal ini.</td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </div>
        </AdminLayout>
    );
}
