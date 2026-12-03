import AdminLayout from '@/Layouts/AdminLayout';
import { BookOpen, Building2, CheckCircle, TrendingUp, Users } from 'lucide-react';

const statConfig = {
    users: { label: 'Pengguna', icon: Users, color: 'from-blue-500 to-cyan-500', bg: 'bg-blue-50 dark:bg-blue-900/20' },
    facilities: { label: 'Fasilitas', icon: Building2, color: 'from-purple-500 to-indigo-500', bg: 'bg-purple-50 dark:bg-purple-900/20' },
    units: { label: 'Unit', icon: BookOpen, color: 'from-green-500 to-emerald-500', bg: 'bg-green-50 dark:bg-green-900/20' },
    bookings: { label: 'Total Booking', icon: TrendingUp, color: 'from-indigo-500 to-blue-500', bg: 'bg-indigo-50 dark:bg-indigo-900/20' },
    active: { label: 'Booking Aktif', icon: CheckCircle, color: 'from-amber-500 to-orange-500', bg: 'bg-amber-50 dark:bg-amber-900/20' },
    completed: { label: 'Selesai', icon: CheckCircle, color: 'from-teal-500 to-green-500', bg: 'bg-teal-50 dark:bg-teal-900/20' },
};

function MiniChart({ data, color }) {
    if (!Array.isArray(data) || data.length === 0) return null;
    const max = Math.max(...data.map((d) => d.value), 1);
    const h = 80;
    const w = 300;
    const denom = Math.max(data.length - 1, 1);
    const pts = data.map((d, i) => {
        const x = data.length === 1 ? w / 2 : (i / denom) * w;
        const y = h - (d.value / max) * h;
        return `${x},${y}`;
    });
    const poly = pts.join(' ');
    const area = `${pts[0].split(',')[0]},${h} ${poly} ${pts[pts.length - 1].split(',')[0]},${h}`;

    return (
        <div className="mt-4">
            <svg viewBox={`0 0 ${w} ${h}`} className="w-full" style={{ height: 80 }}>
                <defs>
                    <linearGradient id={`grad-${color}`} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={color} stopOpacity="0.3" />
                        <stop offset="100%" stopColor={color} stopOpacity="0" />
                    </linearGradient>
                </defs>
                {data.length > 1 && <polygon points={area} fill={`url(#grad-${color})`} />}
                {data.length > 1 && <polyline points={poly} fill="none" stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />}
                {data.map((d, i) => {
                    const x = data.length === 1 ? w / 2 : (i / denom) * w;
                    const y = h - (d.value / max) * h;
                    return <circle key={i} cx={x} cy={y} r="3" fill={color} />;
                })}
            </svg>
            <div className="flex justify-between text-xs text-slate-400 mt-1">
                {data.filter((_, i) => i % Math.ceil(data.length / 5) === 0).map((d, i) => (
                    <span key={i}>{d.label}</span>
                ))}
            </div>
        </div>
    );
}

function BarChart({ data, color = '#6366f1' }) {
    if (!data || data.length === 0) return null;
    const max = Math.max(...data.map((d) => d.value), 1);
    return (
        <div className="mt-4 flex items-end gap-2 h-24">
            {data.map((d, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1">
                    <div
                        className="w-full rounded-t-lg transition-all"
                        style={{ height: `${Math.max((d.value / max) * 80, 4)}px`, background: color }}
                        title={`${d.label}: ${d.value}`}
                    />
                    <span className="text-xs text-slate-400 truncate max-w-full">{d.label}</span>
                </div>
            ))}
        </div>
    );
}

export default function Dashboard({ stats, trend, usage }) {
    const statEntries = Object.entries(stats || {});
    const safeTrend = Array.isArray(trend) ? trend : [];
    const safeUsage = Array.isArray(usage) ? usage : [];

    return (
        <AdminLayout title="Dashboard">
            {/* Stat Cards */}
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 mb-6">
                {statEntries.map(([k, v]) => {
                    const cfg = statConfig[k] || { label: k, icon: TrendingUp, color: 'from-slate-400 to-slate-500', bg: 'bg-slate-50' };
                    const Icon = cfg.icon;
                    return (
                        <div key={k} className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-4">
                            <div className="flex items-center justify-between mb-2">
                                <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${cfg.color} flex items-center justify-center`}>
                                    <Icon size={16} className="text-white" />
                                </div>
                            </div>
                            <div className="text-3xl font-bold text-slate-800 dark:text-white">{v}</div>
                            <div className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{cfg.label}</div>
                        </div>
                    );
                })}
            </div>

            {/* Charts */}
            <div className="grid gap-4 lg:grid-cols-2">
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-5">
                    <h3 className="font-bold text-slate-800 dark:text-white mb-1">📈 Tren Booking (14 hari)</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Total booking per hari dalam 14 hari terakhir</p>
                    <MiniChart
                        data={safeTrend.map((t) => ({ label: String(t.d).slice(8, 10), value: Number(t.total) }))}
                        color="#6366f1"
                    />
                </div>

                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-5">
                    <h3 className="font-bold text-slate-800 dark:text-white mb-1">📊 Penggunaan per Kategori</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">Total booking berdasarkan kategori fasilitas</p>
                    <BarChart
                        data={safeUsage.map((u) => ({ label: u.category, value: Number(u.total) }))}
                        color="#3b82f6"
                    />
                </div>
            </div>
        </AdminLayout>
    );
}
