import { router, useForm } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Building2, Plus, Power, Pencil } from 'lucide-react';
import { useState } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';

const categoryColors = {
    library: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-400',
    saung: 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400',
    room: 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-400',
};

export default function Facilities({ facilities }) {
    const { data, setData, transform, post, processing, errors, reset } = useForm({
        category: 'room', name: '', location: '', floor: '', capacity: '', is_active: true, amenitiesText: '',
    });
    const [busyId, setBusyId] = useState(null);
    const rows = Array.isArray(facilities?.data) ? facilities.data : [];

    const submit = (e) => {
        e.preventDefault();
        transform((current) => ({
            ...current,
            amenities: String(current.amenitiesText || '').split(',').map((x) => x.trim()).filter(Boolean),
        }));
        post(route('admin.facilities.store'), {
            onSuccess: () => reset(),
        });
    };

    return (
        <AdminLayout title="Facilities">
            {/* Add Form */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-5 mb-5">
                <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2"><Plus size={16} /> Tambah Fasilitas</h3>
                <form onSubmit={submit} className="grid gap-3 sm:grid-cols-3">
                    <div>
                        <label className="block text-xs font-medium text-slate-500 mb-1">Kategori</label>
                        <select
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            value={data.category}
                            onChange={(e) => setData('category', e.target.value)}
                        >
                            <option value="library">Library</option>
                            <option value="saung">Saung</option>
                            <option value="room">Room</option>
                        </select>
                    </div>
                    {[
                        { key: 'name', label: 'Nama Fasilitas', required: true },
                        { key: 'location', label: 'Lokasi', required: false },
                        { key: 'floor', label: 'Lantai', required: false },
                        { key: 'capacity', label: 'Kapasitas (orang)', required: false, type: 'number' },
                        { key: 'amenitiesText', label: 'Fasilitas (pisah koma)', required: false },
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
                        <button
                            type="submit"
                            disabled={processing}
                            className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold hover:shadow-md transition disabled:opacity-60"
                        >
                            {processing ? 'Menyimpan...' : 'Tambah Fasilitas'}
                        </button>
                    </div>
                </form>
            </div>

            {/* Table */}
            <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
                <div className="p-4 border-b border-slate-100 dark:border-slate-700">
                    <h3 className="font-semibold text-slate-800 dark:text-white flex items-center gap-2"><Building2 size={16} /> Daftar Fasilitas</h3>
                </div>
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                        <thead>
                            <tr className="bg-slate-50 dark:bg-slate-700/50">
                                <th className="text-left p-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Nama</th>
                                <th className="text-left p-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Kategori</th>
                                <th className="text-left p-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Unit</th>
                                <th className="text-left p-3 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                                <th className="p-3"></th>
                            </tr>
                        </thead>
                        <tbody>
                            {rows.map((f) => (
                                <tr key={f.id} className="border-t border-slate-100 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-700/30 transition">
                                    <td className="p-3">
                                        <div className="font-medium text-slate-800 dark:text-white">{f.name}</div>
                                        {Array.isArray(f.amenities) && f.amenities.length > 0 && (
                                            <div className="text-xs text-slate-400 mt-0.5">{f.amenities.map((a) => a.name).join(', ')}</div>
                                        )}
                                    </td>
                                    <td className="p-3">
                                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full capitalize ${categoryColors[f.category] || 'bg-slate-100 text-slate-500'}`}>
                                            {f.category}
                                        </span>
                                    </td>
                                    <td className="p-3 text-slate-600 dark:text-slate-300">{f.units_count ?? 0}</td>
                                    <td className="p-3">
                                        <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${f.is_active ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400' : 'bg-slate-100 dark:bg-slate-700 text-slate-500'}`}>
                                            {f.is_active ? '● Aktif' : '○ Nonaktif'}
                                        </span>
                                    </td>
                                    <td className="p-3 text-right space-x-1 whitespace-nowrap">
                                        <button
                                            disabled={busyId === f.id}
                                            onClick={() => {
                                                const name = prompt('Nama fasilitas', f.name);
                                                if (!name) return;
                                                setBusyId(f.id);
                                                router.patch(route('admin.facilities.update', f.id), { category: f.category, name, is_active: f.is_active, amenities: (f.amenities || []).map((a) => a.name) }, { preserveScroll: true, onFinish: () => setBusyId(null) });
                                            }}
                                            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 text-xs font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition disabled:opacity-50"
                                        >
                                            <Pencil size={11} /> Ubah
                                        </button>
                                        <button
                                            disabled={busyId === f.id}
                                            onClick={() => {
                                                setBusyId(f.id);
                                                router.patch(route('admin.facilities.update', f.id), { category: f.category, name: f.name, is_active: !f.is_active, amenities: (f.amenities || []).map((a) => a.name) }, { preserveScroll: true, onFinish: () => setBusyId(null) });
                                            }}
                                            className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border text-xs font-medium transition disabled:opacity-50 ${f.is_active ? 'border-amber-200 dark:border-amber-800 text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-900/20' : 'border-green-200 dark:border-green-800 text-green-600 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-900/20'}`}
                                        >
                                            <Power size={11} /> {f.is_active ? 'Nonaktifkan' : 'Aktifkan'}
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Pagination */}
            {facilities?.links?.length > 3 && (
                <div className="flex items-center justify-center gap-1 mt-4">
                    {facilities.links.map((link, i) => (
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
