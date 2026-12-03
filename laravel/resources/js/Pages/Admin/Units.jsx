import { router, useForm } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Layers, Plus, Wrench } from 'lucide-react';
import { useState } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';

export default function Units({ units, facilities }) {
    const safeFacilities = Array.isArray(facilities) ? facilities : [];
    const safeUnits = Array.isArray(units?.data) ? units.data : [];
    const [busyId, setBusyId] = useState(null);
    const { data, setData, transform, post, processing, errors, reset } = useForm({
        facility_id: safeFacilities[0]?.id || '',
        code: '', name: '', capacity: '', floor: '', location: '', status: 'available', imagesText: '',
    });

    const submit = (e) => {
        e.preventDefault();
        transform((current) => ({
            ...current,
            view_images: String(current.imagesText || '').split('\n').map((x) => x.trim()).filter(Boolean),
            is_active: true,
        }));
        post(route('admin.units.store'), { onSuccess: () => reset() });
    };

    const toggle = (u) => {
        setBusyId(u.id);
        router.patch(
            route('admin.units.update', u.id),
            { facility_id: u.facility_id, code: u.code, name: u.name, capacity: u.capacity, floor: u.floor, location: u.location, view_images: u.view_images, status: u.status === 'available' ? 'maintenance' : 'available', is_active: u.is_active },
            { preserveScroll: true, onFinish: () => setBusyId(null) }
        );
    };

    const statusConfig = {
        available: 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400',
        maintenance: 'bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-400',
    };

    return (
        <AdminLayout title="Facility Units">
            {/* Add Form */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-5 mb-5">
                <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2"><Plus size={16} /> Tambah Unit</h3>
                <form onSubmit={submit} className="grid gap-3 sm:grid-cols-3">
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Fasilitas</label>
                        <select
                            value={data.facility_id}
                            onChange={(e) => setData('facility_id', e.target.value)}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            {safeFacilities.map((f) => <option key={f.id} value={f.id}>{f.name} ({f.category})</option>)}
                        </select>
                    </div>
                    {[
                        { key: 'code', label: 'Kode Unik', required: true },
                        { key: 'name', label: 'Nama Unit', required: false },
                        { key: 'capacity', label: 'Kapasitas', required: false, type: 'number' },
                        { key: 'floor', label: 'Lantai', required: false },
                        { key: 'location', label: 'Lokasi', required: false },
                    ].map(({ key, label, required, type }) => (
                        <div key={key}>
                            <label className="block text-xs font-medium text-slate-500 mb-1">{label}</label>
                            <input
                                type={type || 'text'}
                                min={type === 'number' ? 1 : undefined}
                                value={data[key]}
                                onChange={(e) => setData(key, e.target.value)}
                                required={required}
                                className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            {errors[key] && <p className="text-xs text-red-500 mt-1">{errors[key]}</p>}
                        </div>
                    ))}
                    <div className="sm:col-span-3">
                        <label className="block text-xs font-medium text-slate-500 mb-1">URL Foto Sudut Saung (satu per baris)</label>
                        <textarea
                            rows={2}
                            value={data.imagesText}
                            onChange={(e) => setData('imagesText', e.target.value)}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            placeholder="https://..."
                        />
                        {errors.view_images && <p className="text-xs text-red-500 mt-1">{errors.view_images}</p>}
                    </div>
                    <div>
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold hover:shadow-md transition disabled:opacity-60"
                        >
                            {processing ? 'Menyimpan...' : 'Tambah Unit'}
                        </button>
                    </div>
                </form>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 dark:border-slate-700">
                    <h3 className="font-semibold text-slate-800 dark:text-white flex items-center gap-2"><Layers size={16} /> Daftar Unit</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-slate-50 dark:bg-slate-700/50">
                                <th className="text-left p-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Kode</th>
                                <th className="text-left p-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Fasilitas</th>
                                <th className="text-left p-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Kapasitas</th>
                                <th className="text-left p-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                                <th className="p-3"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {safeUnits.map((u) => (
                                <tr key={u.id} className="border-t border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition">
                                    <td className="p-3 font-semibold text-slate-800 dark:text-white">{u.code}</td>
                                    <td className="p-3 text-slate-600 dark:text-slate-300">{u.facility?.name}</td>
                                    <td className="p-3 text-slate-600 dark:text-slate-300">{u.capacity ? `${u.capacity} orang` : '-'}</td>
                                    <td className="p-3">
                                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${!u.is_active ? 'bg-slate-100 dark:bg-slate-700 text-slate-500' : (statusConfig[u.status] || 'bg-slate-100 text-slate-500')}`}>
                                            {!u.is_active ? '○ Nonaktif' : u.status === 'available' ? '● Tersedia' : '⚠ Maintenance'}
                                        </span>
                                    </td>
                                    <td className="p-3 text-right space-x-1 whitespace-nowrap">
                                        <button
                                            disabled={busyId === u.id}
                                            onClick={() => toggle(u)}
                                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-medium transition disabled:opacity-50 ${u.status === 'available' ? 'border-amber-200 dark:border-amber-800 text-amber-600 dark:text-amber-400 hover:bg-amber-50' : 'border-green-200 dark:border-green-800 text-green-600 dark:text-green-400 hover:bg-green-50'}`}
                                        >
                                            <Wrench size={11} /> {u.status === 'available' ? 'Maintenance' : 'Aktifkan'}
                                        </button>
                                        <button
                                            disabled={busyId === u.id}
                                            onClick={() => {
                                                if (!confirm('Nonaktifkan unit ini?')) return;
                                                setBusyId(u.id);
                                                router.delete(route('admin.units.destroy', u.id), { preserveScroll: true, onFinish: () => setBusyId(null) });
                                            }}
                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-xs font-medium hover:bg-red-50 dark:hover:bg-red-900/20 transition disabled:opacity-50"
                                        >
                                            Nonaktifkan
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Pagination */}
            {units?.links?.length > 3 && (
                <div className="flex items-center justify-center gap-1 mt-4">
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
