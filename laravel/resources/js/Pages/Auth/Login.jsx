import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import { Eye, EyeOff, Lock, Mail, ArrowLeft } from 'lucide-react';
import { useState } from 'react';

export default function Login({ status, canResetPassword, redirect }) {
    const [showPass, setShowPass] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({
        email: '',
        password: '',
        remember: false,
        redirect: redirect || '',
    });

    const submit = (e) => {
        e.preventDefault();
        post(route('login'), { onFinish: () => reset('password') });
    };

    return (
        <GuestLayout>
            <Head title="Login" />

            {/* Back Button Container */}
            <div className="mb-4 flex items-center justify-between">
                <Link
                    href={route('public.home')}
                    className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:text-blue-600 hover:border-blue-400 hover:shadow-sm transition group"
                >
                    <ArrowLeft size={15} className="group-hover:-translate-x-0.5 transition-transform text-blue-600" />
                    <span>Kembali ke Beranda</span>
                </Link>
                <Link
                    href={route('public.facilities')}
                    className="text-xs font-semibold text-slate-500 hover:text-blue-600 dark:text-slate-400"
                >
                    Lihat Fasilitas
                </Link>
            </div>

            <div className="bg-white dark:bg-slate-800 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-700 p-8">
                {/* Header */}
                <div className="text-center mb-6">
                    <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 text-white text-2xl mb-4 shadow-lg">
                        🎓
                    </div>
                    <h1 className="text-2xl font-bold text-slate-800 dark:text-white">Selamat Datang Kembali 👋</h1>
                    <p className="text-slate-500 dark:text-slate-400 text-xs sm:text-sm mt-1">
                        {redirect ? 'Masuk untuk melanjutkan reservasi fasilitas yang Anda pilih' : 'Masuk ke akun CampusSpace Anda'}
                    </p>
                </div>

                {redirect && (
                    <div className="mb-4 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900 text-blue-700 dark:text-blue-300 px-3.5 py-2.5 text-xs font-medium flex items-center gap-2">
                        <span>ℹ️ Anda akan diarahkan ke fasilitas tujuan setelah berhasil login.</span>
                    </div>
                )}

                {status && (
                    <div className="mb-4 rounded-xl bg-green-50 border border-green-200 text-green-700 px-4 py-3 text-sm">
                        {status}
                    </div>
                )}

                <form onSubmit={submit} className="space-y-4">
                    <input type="hidden" name="redirect" value={data.redirect} />

                    {/* Email */}
                    <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">
                            Email Kampus
                        </label>
                        <div className="relative">
                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                                <Mail size={16} />
                            </span>
                            <input
                                type="email"
                                value={data.email}
                                onChange={(e) => setData('email', e.target.value)}
                                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                                placeholder="nama@student.del.ac.id"
                                autoComplete="username"
                                autoFocus
                            />
                        </div>
                        {errors.email && <p className="mt-1 text-xs text-red-500">{errors.email}</p>}
                    </div>

                    {/* Password */}
                    <div>
                        <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5 uppercase tracking-wider">
                            Password
                        </label>
                        <div className="relative">
                            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400">
                                <Lock size={16} />
                            </span>
                            <input
                                type={showPass ? 'text' : 'password'}
                                value={data.password}
                                onChange={(e) => setData('password', e.target.value)}
                                className="w-full pl-10 pr-11 py-2.5 rounded-xl border border-slate-200 dark:border-slate-600 bg-slate-50 dark:bg-slate-700 text-slate-800 dark:text-white text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                                placeholder="Masukkan password"
                                autoComplete="current-password"
                            />
                            <button
                                type="button"
                                onClick={() => setShowPass(!showPass)}
                                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                            >
                                {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                            </button>
                        </div>
                        {errors.password && <p className="mt-1 text-xs text-red-500">{errors.password}</p>}
                    </div>

                    {/* Remember + Forgot */}
                    <div className="flex items-center justify-between text-xs">
                        <label className="flex items-center gap-2 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={data.remember}
                                onChange={(e) => setData('remember', e.target.checked)}
                                className="w-4 h-4 rounded text-blue-600 border-slate-300 focus:ring-blue-500"
                            />
                            <span className="text-slate-600 dark:text-slate-400 font-medium">Ingat saya</span>
                        </label>
                        {canResetPassword && (
                            <Link
                                href={route('password.request')}
                                className="text-blue-600 hover:text-blue-700 font-semibold"
                            >
                                Lupa password?
                            </Link>
                        )}
                    </div>

                    {/* Submit */}
                    <button
                        type="submit"
                        disabled={processing}
                        className="w-full py-3 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white font-bold text-sm shadow-lg hover:shadow-xl transition disabled:opacity-60 disabled:cursor-not-allowed"
                    >
                        {processing ? 'Memproses Masuk...' : 'Masuk Sekarang →'}
                    </button>
                </form>

                <p className="text-center text-xs text-slate-500 dark:text-slate-400 mt-6">
                    Belum punya akun mahasiswa?{' '}
                    <Link href={route('register')} className="text-blue-600 hover:text-blue-700 font-bold">
                        Daftar di sini
                    </Link>
                </p>
            </div>
        </GuestLayout>
    );
}
