import { useForm, usePage } from '@inertiajs/react';
import { Link } from '@inertiajs/react';
import { Transition } from '@headlessui/react';
import { BookOpen, Camera, ChevronRight, HelpCircle, Info, KeyRound, LogOut, Phone, Settings, Star, Trash2, User } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import AppLayout from '@/Layouts/AppLayout';

function ProfileInfoForm({ mustVerifyEmail, status }) {
    const user = usePage().props.auth?.user || {};
    const objectUrlRef = useRef(null);
    const { data, setData, post, errors, processing, recentlySuccessful } = useForm({
        name: user.name || '',
        email: user.email || '',
        student_id: user.student_id || '',
        department: user.department || '',
        phone: user.phone || '',
        bio: user.bio || '',
        avatar: null,
        remove_avatar: false,
        _method: 'patch',
    });
    const [preview, setPreview] = useState(user.avatar || null);
    const [imgError, setImgError] = useState(false);

    useEffect(() => {
        setPreview(user.avatar || null);
        setImgError(false);
    }, [user.avatar]);

    useEffect(() => {
        return () => {
            if (objectUrlRef.current) {
                URL.revokeObjectURL(objectUrlRef.current);
            }
        };
    }, []);

    const handleAvatarChange = (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        if (objectUrlRef.current) {
            URL.revokeObjectURL(objectUrlRef.current);
        }
        const nextUrl = URL.createObjectURL(file);
        objectUrlRef.current = nextUrl;
        setData((prev) => ({ ...prev, avatar: file, remove_avatar: false }));
        setImgError(false);
        setPreview(nextUrl);
    };

    const handleRemoveAvatar = () => {
        if (objectUrlRef.current) {
            URL.revokeObjectURL(objectUrlRef.current);
            objectUrlRef.current = null;
        }
        setData((prev) => ({ ...prev, avatar: null, remove_avatar: true }));
        setPreview(null);
    };

    const submit = (e) => {
        e.preventDefault();
        post(route('profile.update'), {
            forceFormData: true,
            preserveScroll: true,
        });
    };

    const initials = user.name?.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();

    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-5">
            <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2"><User size={16} /> Edit &amp; Tambah Informasi Profil</h3>
            <form onSubmit={submit} className="space-y-4">
                {/* Foto Profil */}
                <div className="flex flex-wrap items-center gap-4 pb-2 border-b border-slate-100 dark:border-slate-700">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xl font-bold shadow-sm shrink-0">
                        {preview && !imgError ? (
                            <img src={preview} alt="Preview Foto Profil" onError={() => setImgError(true)} className="w-full h-full object-cover" />
                        ) : (
                            initials
                        )}
                    </div>
                    <div className="space-y-1.5">
                        <div className="flex flex-wrap items-center gap-2">
                            <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 text-xs font-semibold cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-900/50 transition">
                                <Camera size={14} />
                                <span>{preview ? 'Ganti Foto' : 'Upload Foto'}</span>
                                <input type="file" accept="image/*" className="hidden" onChange={handleAvatarChange} />
                            </label>
                            {preview && (
                                <button
                                    type="button"
                                    onClick={handleRemoveAvatar}
                                    className="px-3 py-1.5 rounded-xl bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 text-xs font-semibold hover:bg-red-100 dark:hover:bg-red-900/40 transition"
                                >
                                    Hapus Foto
                                </button>
                            )}
                        </div>
                        <p className="text-[11px] text-slate-400">JPG, PNG, atau WebP maksimal 2 MB.</p>
                        {errors.avatar && <p className="text-xs text-red-500">{errors.avatar}</p>}
                    </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Nama Lengkap</label>
                        <input
                            type="text"
                            value={data.name}
                            onChange={(e) => setData('name', e.target.value)}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                        {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Email</label>
                        <input
                            type="email"
                            value={data.email}
                            onChange={(e) => setData('email', e.target.value)}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                            required
                        />
                        {errors.email && <p className="text-xs text-red-500 mt-1">{errors.email}</p>}
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">NIM / NIP / ID</label>
                        <input
                            type="text"
                            value={data.student_id}
                            onChange={(e) => setData('student_id', e.target.value)}
                            placeholder="Contoh: 11S22001"
                            maxLength={30}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        {errors.student_id && <p className="text-xs text-red-500 mt-1">{errors.student_id}</p>}
                    </div>
                    <div>
                        <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Program Studi / Unit</label>
                        <input
                            type="text"
                            value={data.department}
                            onChange={(e) => setData('department', e.target.value)}
                            placeholder="Contoh: S1 Informatika"
                            maxLength={100}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        {errors.department && <p className="text-xs text-red-500 mt-1">{errors.department}</p>}
                    </div>
                    <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">No. Telepon / WhatsApp</label>
                        <input
                            type="text"
                            value={data.phone}
                            onChange={(e) => setData('phone', e.target.value)}
                            placeholder="Contoh: 081234567890"
                            maxLength={30}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        {errors.phone && <p className="text-xs text-red-500 mt-1">{errors.phone}</p>}
                    </div>
                    <div className="sm:col-span-2">
                        <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Bio / Tentang Saya</label>
                        <textarea
                            rows={3}
                            value={data.bio}
                            onChange={(e) => setData('bio', e.target.value)}
                            placeholder="Ceritakan singkat tentang Anda atau aktivitas kampus..."
                            maxLength={500}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        {errors.bio && <p className="text-xs text-red-500 mt-1">{errors.bio}</p>}
                    </div>
                </div>

                {mustVerifyEmail && user.email_verified_at === null && (
                    <div className="text-xs text-amber-600 dark:text-amber-400 bg-amber-50 dark:bg-amber-900/20 rounded-xl p-3">
                        Email belum diverifikasi.{' '}
                        <Link href={route('verification.send')} method="post" as="button" className="underline font-medium">
                            Kirim ulang link verifikasi.
                        </Link>
                        {status === 'verification-link-sent' && (
                            <span className="text-green-600 dark:text-green-400 block mt-1">Link verifikasi sudah dikirim.</span>
                        )}
                    </div>
                )}

                <div className="flex items-center gap-3">
                    <button
                        type="submit"
                        disabled={processing}
                        className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold hover:shadow-md transition disabled:opacity-60"
                    >
                        {processing ? 'Menyimpan...' : 'Simpan Profil'}
                    </button>
                    <Transition show={recentlySuccessful} enter="transition ease-in-out" enterFrom="opacity-0" leave="transition ease-in-out" leaveTo="opacity-0">
                        <span className="text-sm text-green-600 dark:text-green-400">✓ Profil tersimpan</span>
                    </Transition>
                </div>
            </form>
        </div>
    );
}

function PasswordForm() {
    const { data, setData, put, errors, processing, reset, recentlySuccessful } = useForm({ current_password: '', password: '', password_confirmation: '' });

    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm p-5">
            <h3 className="font-bold text-slate-800 dark:text-white mb-4 flex items-center gap-2"><KeyRound size={16} /> Ubah Password</h3>
            <form onSubmit={(e) => { e.preventDefault(); put(route('password.update'), { onSuccess: () => reset() }); }} className="space-y-4">
                {[
                    { key: 'current_password', label: 'Password Saat Ini', auto: 'current-password' },
                    { key: 'password', label: 'Password Baru', auto: 'new-password' },
                    { key: 'password_confirmation', label: 'Konfirmasi Password Baru', auto: 'new-password' },
                ].map(({ key, label, auto }) => (
                    <div key={key}>
                        <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">{label}</label>
                        <input
                            type="password"
                            value={data[key]}
                            onChange={(e) => setData(key, e.target.value)}
                            autoComplete={auto}
                            className="w-full rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        />
                        {errors[key] && <p className="text-xs text-red-500 mt-1">{errors[key]}</p>}
                    </div>
                ))}
                <div className="flex items-center gap-3">
                    <button
                        type="submit"
                        disabled={processing}
                        className="px-5 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold hover:shadow-md transition disabled:opacity-60"
                    >
                        {processing ? 'Menyimpan...' : 'Ubah Password'}
                    </button>
                    <Transition show={recentlySuccessful} enter="transition ease-in-out" enterFrom="opacity-0" leave="transition ease-in-out" leaveTo="opacity-0">
                        <span className="text-sm text-green-600 dark:text-green-400">✓ Password diperbarui</span>
                    </Transition>
                </div>
            </form>
        </div>
    );
}

function DeleteAccountSection() {
    const { data, setData, delete: destroy, processing, errors } = useForm({ password: '' });

    const submit = (e) => {
        e.preventDefault();
        if (confirm('Akun Anda akan dihapus permanen. Lanjutkan?')) {
            destroy(route('profile.destroy'));
        }
    };

    return (
        <div className="bg-white dark:bg-slate-800 rounded-2xl border border-red-100 dark:border-red-900/50 shadow-sm p-5">
            <h3 className="font-bold text-red-600 dark:text-red-400 mb-2 flex items-center gap-2"><Trash2 size={16} /> Hapus Akun</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">Setelah akun dihapus, semua data dan booking akan dihapus secara permanen.</p>
            <form onSubmit={submit} className="space-y-3">
                <div>
                    <label className="block text-xs font-medium text-slate-500 dark:text-slate-400 mb-1.5">Konfirmasi dengan password Anda</label>
                    <input
                        type="password"
                        value={data.password}
                        onChange={(e) => setData('password', e.target.value)}
                        className="w-full rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 text-slate-800 dark:text-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-red-500"
                        placeholder="Password Anda"
                    />
                    {errors.password && <p className="text-xs text-red-500 mt-1">{errors.password}</p>}
                </div>
                <button
                    type="submit"
                    disabled={processing}
                    className="px-5 py-2 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-semibold transition disabled:opacity-60"
                >
                    {processing ? 'Menghapus...' : 'Hapus Akun Saya'}
                </button>
            </form>
        </div>
    );
}

export default function Edit({ mustVerifyEmail, status }) {
    const user = usePage().props.auth?.user || {};
    const [headerAvatarError, setHeaderAvatarError] = useState(false);
    const initials = user.name?.split(' ').map((n) => n[0]).slice(0, 2).join('').toUpperCase();

    useEffect(() => {
        setHeaderAvatarError(false);
    }, [user.avatar]);

    const menuItems = [
        { icon: BookOpen, label: 'Riwayat Booking', href: route('bookings.history') },
        { icon: Star, label: 'AI Assistant', href: route('ai.index') },
        { icon: Settings, label: 'Notifikasi', href: route('notifications.index') },
        { icon: HelpCircle, label: 'Bantuan & FAQ', href: route('public.faq') },
        { icon: Info, label: 'Tentang Aplikasi', href: route('public.about') },
    ];

    return (
        <AppLayout title="Profil">
            {/* Profile Card */}
            <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-5 text-white mb-5">
                <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-2xl overflow-hidden bg-white/20 backdrop-blur flex items-center justify-center text-2xl font-bold shadow-lg shrink-0">
                        {user.avatar && !headerAvatarError ? (
                            <img src={user.avatar} alt={user.name} onError={() => setHeaderAvatarError(true)} className="w-full h-full object-cover" />
                        ) : (
                            initials
                        )}
                    </div>
                    <div className="min-w-0 flex-1">
                        <h2 className="text-xl font-bold truncate">{user.name}</h2>
                        <p className="text-blue-100 text-sm truncate">{user.email}</p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-2">
                            <span className="inline-block bg-white/20 text-white text-xs font-semibold px-2.5 py-0.5 rounded-full capitalize">
                                {user.role === 'admin' ? '⚡ Admin' : user.role === 'staff' ? '👷 Staff' : '🎓 Mahasiswa'}
                            </span>
                            {user.student_id && (
                                <span className="inline-block bg-white/15 text-blue-50 text-xs px-2.5 py-0.5 rounded-full">
                                    ID: {user.student_id}
                                </span>
                            )}
                            {user.department && (
                                <span className="inline-block bg-white/15 text-blue-50 text-xs px-2.5 py-0.5 rounded-full">
                                    {user.department}
                                </span>
                            )}
                            {user.phone && (
                                <span className="inline-flex items-center gap-1 bg-white/15 text-blue-50 text-xs px-2.5 py-0.5 rounded-full">
                                    <Phone size={11} /> {user.phone}
                                </span>
                            )}
                        </div>
                        {user.bio && (
                            <p className="mt-2 text-xs text-blue-100/90 line-clamp-2">{user.bio}</p>
                        )}
                    </div>
                </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-3">
                {/* Left column - forms */}
                <div className="lg:col-span-2 space-y-4">
                    <ProfileInfoForm mustVerifyEmail={mustVerifyEmail} status={status} />
                    <PasswordForm />
                    <DeleteAccountSection />
                </div>

                {/* Right column - quick links */}
                <div className="space-y-3">
                    <div className="bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm overflow-hidden">
                        {menuItems.map(({ icon: Icon, label, href }, i) => (
                            <Link
                                key={i}
                                href={href}
                                className="flex items-center gap-3 px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-700 transition border-b border-slate-100 dark:border-slate-700 last:border-0"
                            >
                                <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center">
                                    <Icon size={15} className="text-blue-600 dark:text-blue-400" />
                                </div>
                                <span className="flex-1 text-sm font-medium text-slate-700 dark:text-slate-200">{label}</span>
                                <ChevronRight size={15} className="text-slate-400" />
                            </Link>
                        ))}
                    </div>

                    <Link
                        href={route('logout')}
                        method="post"
                        as="button"
                        className="w-full flex items-center justify-center gap-2 py-3 rounded-2xl border-2 border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 font-semibold text-sm hover:bg-red-50 dark:hover:bg-red-900/20 transition"
                    >
                        <LogOut size={16} /> Keluar
                    </Link>
                </div>
            </div>
        </AppLayout>
    );
}
