import { Link } from '@inertiajs/react';
import { useEffect } from 'react';

export default function GuestLayout({ children }) {
    useEffect(() => {
        const theme = localStorage.getItem('theme');
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
        } else {
            document.documentElement.classList.remove('dark');
        }
    }, []);

    return (
        <div className="flex min-h-screen bg-slate-50 dark:bg-slate-900">
            {/* Left Panel - Gradient */}
            <div className="hidden lg:flex lg:w-1/2 flex-col items-center justify-center bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-700 p-12 relative overflow-hidden">
                {/* Background circles */}
                <div className="absolute top-[-80px] right-[-80px] w-64 h-64 rounded-full bg-white/10" />
                <div className="absolute bottom-[-60px] left-[-60px] w-48 h-48 rounded-full bg-white/10" />
                <div className="absolute top-1/2 left-[-40px] w-32 h-32 rounded-full bg-white/5" />

                {/* Logo */}
                <div className="relative z-10 text-center mb-10">
                    <div className="flex items-center justify-center gap-3 mb-4">
                        <div className="w-14 h-14 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center text-3xl shadow-lg">
                            🎓
                        </div>
                        <span className="text-3xl font-bold text-white">CampusSpace</span>
                    </div>
                    <p className="text-blue-100 text-lg font-medium">Smart Campus, Better Experience</p>
                </div>

                {/* Campus illustration */}
                <div className="relative z-10 w-full max-w-sm">
                    <div className="bg-white/15 backdrop-blur-sm rounded-3xl p-6 border border-white/20 shadow-2xl">
                        {/* Building illustration */}
                        <div className="flex justify-center mb-4">
                            <div className="text-7xl">🏫</div>
                        </div>
                        <div className="space-y-3">
                            <div className="flex items-center gap-3 bg-white/20 rounded-xl p-3">
                                <span className="text-xl">📚</span>
                                <div>
                                    <div className="text-white font-semibold text-sm">Library</div>
                                    <div className="text-blue-100 text-xs">245 kursi tersedia</div>
                                </div>
                                <span className="ml-auto text-green-300 text-xs font-medium">● Buka</span>
                            </div>
                            <div className="flex items-center gap-3 bg-white/20 rounded-xl p-3">
                                <span className="text-xl">🏡</span>
                                <div>
                                    <div className="text-white font-semibold text-sm">Saung</div>
                                    <div className="text-blue-100 text-xs">3 saung tersedia</div>
                                </div>
                                <span className="ml-auto text-green-300 text-xs font-medium">● Buka</span>
                            </div>
                            <div className="flex items-center gap-3 bg-white/20 rounded-xl p-3">
                                <span className="text-xl">🚪</span>
                                <div>
                                    <div className="text-white font-semibold text-sm">Rooms</div>
                                    <div className="text-blue-100 text-xs">8 ruangan tersedia</div>
                                </div>
                                <span className="ml-auto text-green-300 text-xs font-medium">● Buka</span>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Footer text */}
                <p className="relative z-10 text-blue-200 text-sm mt-8 text-center">
                    Institut Del · Sistem Pemesanan Fasilitas Kampus
                </p>
            </div>

            {/* Right Panel - Form */}
            <div className="flex-1 flex items-center justify-center p-6">
                {/* Mobile header */}
                <div className="lg:hidden fixed top-0 left-0 right-0 bg-gradient-to-r from-blue-600 to-indigo-600 p-4 flex items-center gap-2 z-10">
                    <div className="w-8 h-8 rounded-lg bg-white/20 flex items-center justify-center text-lg">🎓</div>
                    <span className="text-white font-bold text-lg">CampusSpace</span>
                </div>

                <div className="w-full max-w-md mt-16 lg:mt-0">
                    {children}
                </div>
            </div>
        </div>
    );
}
