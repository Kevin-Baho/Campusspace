import { useForm } from '@inertiajs/react';
import { Save, Settings as SettingsIcon } from 'lucide-react';
import AdminLayout from '@/Layouts/AdminLayout';

const settingFields = [
    { key: 'min_duration_minutes', label: 'Durasi Minimal', hint: 'Menit. Kosong = tanpa batas', icon: '⏱️' },
    { key: 'max_duration_minutes', label: 'Durasi Maksimal', hint: 'Menit. Kosong = tanpa batas', icon: '⏰' },
    { key: 'checkin_grace_minutes', label: 'Toleransi Check-in', hint: 'Menit setelah jam mulai. Default: 10', icon: '🔔' },
    { key: 'checkin_open_before_minutes', label: 'Check-in Dibuka Sebelum', hint: 'Menit sebelum jam mulai. Default: 0', icon: '🚪' },
];

export default function Settings({ settings }) {
    const { data, setData, patch, processing, errors } = useForm({ ...settings });

    return (
        <AdminLayout title="System Settings">
            <div className="mb-5">
                <h2 className="text-lg font-bold text-slate-800 dark:text-white flex items-center gap-2"><SettingsIcon size={18} /> Pengaturan Sistem</h2>
                <p className="text-sm text-slate-500 dark:text-slate-400">Konfigurasi aturan booking dan check-in.</p>
            </div>

            <div className="max-w-xl">
                <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-5">
                    <form onSubmit={(e) => { e.preventDefault(); patch(route('admin.settings.update')); }} className="space-y-5">
                        {settingFields.map(({ key, label, hint, icon }) => (
                            <div key={key}>
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                                    <span className="mr-1">{icon}</span> {label}
                                </label>
                                <input
                                    type="number"
                                    min="0"
                                    value={data[key] ?? ''}
                                    onChange={(e) => setData(key, e.target.value)}
                                    className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition"
                                    placeholder={hint}
                                />
                                {hint && <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">{hint}</p>}
                                {errors[key] && <p className="text-xs text-red-500 mt-1">{errors[key]}</p>}
                            </div>
                        ))}

                        <div className="pt-2 border-t border-slate-100 dark:border-slate-700">
                            <button
                                type="submit"
                                disabled={processing}
                                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-semibold text-sm hover:shadow-md transition disabled:opacity-60"
                            >
                                <Save size={15} /> {processing ? 'Menyimpan...' : 'Simpan Pengaturan'}
                            </button>
                        </div>
                    </form>
                </div>

                <div className="mt-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 rounded-2xl p-4 text-sm text-blue-700 dark:text-blue-300">
                    <p className="font-semibold mb-1">ℹ️ Panduan Pengaturan</p>
                    <ul className="space-y-1 text-xs list-disc list-inside">
                        <li>Durasi minimal & maksimal mengatur berapa lama mahasiswa bisa booking.</li>
                        <li>Toleransi check-in = berapa menit setelah jam mulai masih bisa check-in.</li>
                        <li>Check-in dibuka sebelum = berapa menit sebelum jam mulai check-in sudah bisa dilakukan.</li>
                    </ul>
                </div>
            </div>
        </AdminLayout>
    );
}
