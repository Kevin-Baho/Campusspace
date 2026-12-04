import { Link, usePage } from '@inertiajs/react';
import { useState, useEffect } from 'react';
import FormattedText from '@/Components/FormattedText';
import {
    Menu, X, Sun, Moon, ArrowRight,
    Sparkles, LogIn, UserPlus, ChevronRight
} from 'lucide-react';

export default function PublicLayout({ children, title = 'CampusSpace' }) {
    const { auth } = usePage().props;
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [isDark, setIsDark] = useState(false);
    const [showAiModal, setShowAiModal] = useState(false);
    const [aiQuery, setAiQuery] = useState('');
    const [aiMessages, setAiMessages] = useState([
        {
            role: 'assistant',
            content: 'Halo! Saya CampusSpace Assistant Publik 👋 Ada yang bisa saya bantu tentang informasi fasilitas di perpustakaan, saung, atau ruangan kampus?'
        }
    ]);
    const [aiLoading, setAiLoading] = useState(false);

    useEffect(() => {
        const theme = localStorage.getItem('theme');
        if (theme === 'dark') {
            setIsDark(true);
            document.documentElement.classList.add('dark');
        } else {
            setIsDark(false);
            document.documentElement.classList.remove('dark');
        }
    }, []);

    const toggleTheme = () => {
        if (isDark) {
            document.documentElement.classList.remove('dark');
            localStorage.setItem('theme', 'light');
            setIsDark(false);
        } else {
            document.documentElement.classList.add('dark');
            localStorage.setItem('theme', 'dark');
            setIsDark(true);
        }
    };

    const handleSendAi = async (e) => {
        e.preventDefault();
        if (!aiQuery.trim() || aiLoading) return;

        const userMsg = { role: 'user', content: aiQuery.trim() };
        const newHistory = [...aiMessages, userMsg];
        setAiMessages(newHistory);
        setAiQuery('');
        setAiLoading(true);

        try {
            const res = await fetch(route('public.aiMessage'), {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Accept': 'application/json',
                    'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || ''
                },
                body: JSON.stringify({
                    message: userMsg.content,
                    history: newHistory.slice(-6)
                })
            });
            if (!res.ok) {
                throw new Error(`HTTP ${res.status}`);
            }
            const data = await res.json();
            setAiMessages([...newHistory, { role: 'assistant', content: data.reply || 'Informasi fasilitas tersedia di halaman fasilitas kami.' }]);
        } catch (err) {
            setAiMessages([
                ...newHistory,
                { role: 'assistant', content: 'Maaf, layanan AI sedang sibuk. Silakan cek menu Fasilitas dan Ketersediaan untuk info lengkap.' }
            ]);
        } finally {
            setAiLoading(false);
        }
    };

    const navLinks = [
        { name: 'Beranda', href: route('public.home') },
        { name: 'Fasilitas', href: route('public.facilities') },
        { name: 'Ketersediaan', href: route('public.availability') },
        { name: 'Cara Kerja', href: route('public.howItWorks') },
        { name: 'Tentang Kami', href: route('public.about') },
        { name: 'FAQ', href: route('public.faq') },
    ];

    return (
        <div className="min-h-screen bg-slate-50 dark:bg-[#070D1E] text-slate-800 dark:text-slate-100 flex flex-col font-sans transition-colors duration-200">
            {/* Top Notification Banner */}
            <div className="bg-slate-900 dark:bg-[#0B132B] border-b border-slate-800 text-slate-300 text-xs py-2 px-4 text-center font-medium shadow-sm">
                🎓 Portal Publik CampusSpace Institut Del · Cek ketersediaan fasilitas real-time 08:00 - 21:00 WIB
            </div>

            {/* Navbar */}
            <header className="sticky top-0 z-40 bg-white/80 dark:bg-[#0B132B]/80 backdrop-blur-xl border-b border-slate-200/80 dark:border-slate-800/80 shadow-[0_1px_16px_-6px_rgba(15,23,42,0.08)] transition-colors">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
                    {/* Brand Logo */}
                    <Link href={route('public.home')} className="flex items-center gap-2.5 group">
                        <div className="w-10 h-10 rounded-xl bg-blue-600 dark:bg-blue-600 flex items-center justify-center text-white text-xl shadow-md group-hover:scale-105 transition-transform">
                            🎓
                        </div>
                        <div>
                            <span className="font-extrabold text-xl tracking-tight text-slate-900 dark:text-white">
                                Campus<span className="text-blue-600 dark:text-blue-400">Space</span>
                            </span>
                            <span className="hidden sm:block text-[10px] text-slate-400 dark:text-slate-400 font-semibold -mt-1 tracking-wider uppercase">
                                Institut Del
                            </span>
                        </div>
                    </Link>

                    {/* Desktop Navigation */}
                    <nav className="hidden md:flex items-center gap-1 lg:gap-2">
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                href={link.href}
                                className="px-3 py-1.5 rounded-lg text-sm font-medium text-slate-600 hover:text-blue-600 dark:text-slate-300 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60 transition-colors"
                            >
                                {link.name}
                            </Link>
                        ))}
                    </nav>

                    {/* Right Action Buttons */}
                    <div className="hidden sm:flex items-center gap-2.5">
                        <button
                            onClick={toggleTheme}
                            className="p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
                            title="Toggle Mode"
                        >
                            {isDark ? <Sun size={17} className="text-amber-400" /> : <Moon size={17} />}
                        </button>

                        <button
                            onClick={() => setShowAiModal(true)}
                            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl bg-blue-50 dark:bg-blue-950/40 text-blue-600 dark:text-blue-300 border border-blue-200 dark:border-blue-800/60 hover:bg-blue-100 dark:hover:bg-blue-900/40 transition"
                        >
                            <Sparkles size={14} className="text-blue-500 dark:text-blue-400" /> AI Assistant
                        </button>

                        {auth?.user ? (
                            <Link
                                href={route('dashboard')}
                                className="cs-btn-luxury flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold shadow-md shadow-blue-600/20"
                            >
                                Dashboard <ChevronRight size={14} />
                            </Link>
                        ) : (
                            <div className="flex items-center gap-2">
                                <Link
                                    href={route('login')}
                                    className="flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition"
                                >
                                    <LogIn size={14} /> Masuk
                                </Link>
                                <Link
                                    href={route('register')}
                                    className="cs-btn-luxury flex items-center gap-1 px-4 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold shadow-md shadow-blue-600/20"
                                >
                                    <UserPlus size={14} /> Daftar
                                </Link>
                            </div>
                        )}
                    </div>

                    {/* Mobile & Tablet Hamburger Button */}
                    <div className="flex md:hidden items-center gap-2">
                        <button
                            onClick={toggleTheme}
                            aria-label="Ganti tema"
                            className="sm:hidden p-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300"
                        >
                            {isDark ? <Sun size={16} className="text-amber-400" /> : <Moon size={16} />}
                        </button>
                        <button
                            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                            aria-label="Menu navigasi"
                            className="p-2 rounded-xl text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                        >
                            {mobileMenuOpen ? <X size={22} /> : <Menu size={22} />}
                        </button>
                    </div>
                </div>

                {/* Mobile Dropdown Menu */}
                {mobileMenuOpen && (
                    <div className="cs-dropdown-in md:hidden border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-[#0B132B]/95 backdrop-blur-xl px-4 pt-3 pb-5 space-y-2 shadow-xl">
                        {navLinks.map((link) => (
                            <Link
                                key={link.name}
                                href={link.href}
                                onClick={() => setMobileMenuOpen(false)}
                                className="block px-3 py-2 rounded-xl text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                            >
                                {link.name}
                            </Link>
                        ))}
                        <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                            <button
                                onClick={() => { setMobileMenuOpen(false); setShowAiModal(true); }}
                                className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/50 text-blue-600 dark:text-blue-300 font-semibold text-xs border border-blue-200 dark:border-blue-800/60"
                            >
                                <Sparkles size={14} /> Tanya AI Assistant
                            </button>
                            {auth?.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl bg-blue-600 text-white font-bold text-xs shadow"
                                >
                                    {auth.user.role === 'student' ? 'Dashboard Mahasiswa' : 'Panel Manajemen'} <ArrowRight size={14} />
                                </Link>
                            ) : (
                                <div className="grid grid-cols-2 gap-2 pt-1">
                                    <Link
                                        href={route('login')}
                                        className="text-center py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200"
                                    >
                                        Masuk
                                    </Link>
                                    <Link
                                        href={route('register')}
                                        className="text-center py-2.5 rounded-xl bg-blue-600 text-white text-xs font-bold shadow"
                                    >
                                        Daftar
                                    </Link>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </header>

            {/* Main Content */}
            <main className="flex-1">
                {children}
            </main>

            {/* Footer */}
            <footer className="bg-slate-900 dark:bg-[#070D1E] text-slate-400 text-sm border-t border-slate-800 mt-16">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-10">
                        {/* Col 1 */}
                        <div className="md:col-span-1 space-y-3">
                            <div className="flex items-center gap-2">
                                <span className="text-2xl">🎓</span>
                                <span className="font-bold text-white text-lg tracking-tight">CampusSpace</span>
                            </div>
                            <p className="text-xs text-slate-400 leading-relaxed">
                                Sistem manajemen ketersediaan dan reservasi fasilitas cerdas kampus Institut Del. Didesain cepat, transparan, dan terintegrasi QR Check-in.
                            </p>
                        </div>

                        {/* Col 2 */}
                        <div>
                            <h4 className="font-semibold text-white text-xs tracking-wider uppercase mb-3">Fasilitas Kampus</h4>
                            <ul className="space-y-2 text-xs">
                                <li><Link href={route('public.facilities', { category: 'library' })} className="hover:text-blue-400">Library & Meja Belajar</Link></li>
                                <li><Link href={route('public.facilities', { category: 'saung' })} className="hover:text-blue-400">Saung Outdoor</Link></li>
                                <li><Link href={route('public.facilities', { category: 'room' })} className="hover:text-blue-400">Ruangan & Rapat</Link></li>
                                <li><Link href={route('public.availability')} className="hover:text-blue-400">Cek Jadwal Real-time</Link></li>
                            </ul>
                        </div>

                        {/* Col 3 */}
                        <div>
                            <h4 className="font-semibold text-white text-xs tracking-wider uppercase mb-3">Tautan Publik</h4>
                            <ul className="space-y-2 text-xs">
                                <li><Link href={route('public.howItWorks')} className="hover:text-blue-400">Alur & Aturan Booking</Link></li>
                                <li><Link href={route('public.about')} className="hover:text-blue-400">Tentang CampusSpace</Link></li>
                                <li><Link href={route('public.faq')} className="hover:text-blue-400">Pertanyaan Umum (FAQ)</Link></li>
                                <li><Link href={route('login')} className="hover:text-blue-400">Portal Petugas & Admin</Link></li>
                            </ul>
                        </div>

                        {/* Col 4 */}
                        <div>
                            <h4 className="font-semibold text-white text-xs tracking-wider uppercase mb-3">Lokasi & Jam</h4>
                            <p className="text-xs text-slate-400 leading-relaxed mb-2">
                                📍 Kampus Institut Del, Laguboti, Toba, Sumatera Utara.
                            </p>
                            <p className="text-xs text-slate-400">
                                ⏰ Operasional: 08:00 - 21:00 WIB (Senin - Sabtu).
                            </p>
                        </div>
                    </div>

                    <div className="pt-8 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs">
                        <p>© {new Date().getFullYear()} CampusSpace Institut Del. Hak Cipta Dilindungi.</p>
                        <div className="flex gap-4">
                            <span className="text-slate-500">PABWE Semester 5</span>
                            <span className="text-slate-500">·</span>
                            <span className="text-slate-500">Smart Campus Experience</span>
                        </div>
                    </div>
                </div>
            </footer>

            {/* Public AI Assistant Modal */}
            {showAiModal && (
                <div className="cs-fade-in fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-sm p-4">
                    <div className="cs-scale-in bg-white dark:bg-[#0B132B] rounded-3xl w-full max-w-lg shadow-2xl border border-slate-200/80 dark:border-slate-700/80 flex flex-col h-[520px] max-h-[85dvh] overflow-hidden">
                        {/* Header */}
                        <div className="px-5 py-4 bg-slate-900 dark:bg-slate-900 border-b border-slate-800 text-white flex items-center justify-between">
                            <div className="flex items-center gap-2.5">
                                <div className="w-8 h-8 rounded-lg bg-blue-600 flex items-center justify-center text-lg shadow-sm">
                                    🤖
                                </div>
                                <div>
                                    <h3 className="font-bold text-sm">CampusSpace Assistant (Publik)</h3>
                                    <p className="text-[11px] text-slate-300">Informasi fasilitas & tata tertib kampus</p>
                                </div>
                            </div>
                            <button
                                onClick={() => setShowAiModal(false)}
                                className="text-white/80 hover:text-white p-1 rounded-lg"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {/* Notice for guest */}
                        <div className="bg-blue-50/80 dark:bg-[#070D1E] border-b border-blue-100 dark:border-slate-800 px-4 py-2.5 text-[11px] text-blue-900 dark:text-blue-300 flex items-center justify-between">
                            <span>💡 Mode Tamu Publik: Untuk membuat booking, silakan login ke akun Anda.</span>
                            <Link href={route('login')} className="font-bold underline ml-2 whitespace-nowrap text-blue-600 dark:text-blue-400">
                                Login
                            </Link>
                        </div>

                        {/* Chat Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/50 dark:bg-[#070D1E]/60">
                            {aiMessages.map((msg, i) => (
                                <div
                                    key={i}
                                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div
                                        className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-xs leading-relaxed ${
                                            msg.role === 'user'
                                                ? 'bg-blue-600 text-white rounded-br-none shadow-sm'
                                                : 'bg-white dark:bg-[#0B132B] text-slate-800 dark:text-slate-200 rounded-bl-none border border-slate-200 dark:border-slate-800 shadow-sm'
                                        }`}
                                    >
                                        <FormattedText content={msg.content} />
                                    </div>
                                </div>
                            ))}
                            {aiLoading && (
                                <div className="flex justify-start">
                                    <div className="bg-white dark:bg-[#0B132B] border border-slate-200 dark:border-slate-800 rounded-2xl px-4 py-2 text-xs text-slate-500 animate-pulse">
                                        Mengetik balasan...
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Input Box */}
                        <form onSubmit={handleSendAi} className="p-3 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0B132B] flex gap-2">
                            <input
                                type="text"
                                value={aiQuery}
                                onChange={(e) => setAiQuery(e.target.value)}
                                placeholder="Tanyakan: Saung mana yang cocok untuk 6 orang?"
                                className="flex-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 px-3.5 py-2 text-xs text-slate-800 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            />
                            <button
                                type="submit"
                                disabled={aiLoading || !aiQuery.trim()}
                                className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold disabled:opacity-50 transition"
                            >
                                Kirim
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
