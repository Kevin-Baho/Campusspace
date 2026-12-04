import { Link, router, usePage } from '@inertiajs/react';
import { memo, useEffect, useState } from 'react';
import {
  GraduationCap,
  Bell,
  User,
  Moon,
  Sun,
  Search,
  LogOut,
  ChevronDown,
  ShieldCheck,
  CheckCircle2,
  AlertCircle,
  Menu,
  X
} from 'lucide-react';

export function useDark() {
  const [dark, setDark] = useState(() => typeof localStorage !== 'undefined' && localStorage.getItem('theme') === 'dark');
  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
    localStorage.setItem('theme', dark ? 'dark' : 'light');
  }, [dark]);
  return [dark, setDark];
}

const HeaderSearch = memo(function HeaderSearch({ currentUrl }) {
  const [searchQuery, setSearchQuery] = useState('');

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && searchQuery.trim()) {
      const match = String(currentUrl || '').match(/^\/facilities\/(library|saung|room)/);
      const targetCategory = match ? match[1] : 'room';
      router.get(route('facilities.index', targetCategory), { q: searchQuery.trim() });
    }
  };

  return (
    <div className="hidden flex-1 max-w-md lg:block">
      <div className="relative">
        <Search className="absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search facilities, rooms, or ask AI..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          className="w-full rounded-2xl border border-slate-200/90 bg-slate-50/70 py-2 pr-4 pl-10 text-sm text-slate-700 placeholder-slate-400 transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 dark:border-slate-700/80 dark:bg-slate-800/40 dark:text-slate-200 dark:placeholder-slate-500 dark:focus:border-blue-400 dark:focus:bg-slate-900"
        />
      </div>
    </div>
  );
});

export default function Shell({ title, items = [], children, brand = 'CampusSpace' }) {
  const { url, props } = usePage();
  const [dark, setDark] = useDark();
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [avatarFailed, setAvatarFailed] = useState(false);

  const flash = props.flash || {};
  const user = props.auth?.user || {};
  const unreadCount = props.unread || 0;

  useEffect(() => {
    setAvatarFailed(false);
  }, [user.avatar]);

  const currentPath = String(url || '/').split('?')[0];
  const active = (href) => {
    if (!href) return false;
    let hrefPath = href;
    try {
      hrefPath = new URL(href, 'http://localhost').pathname;
    } catch {
      hrefPath = String(href).split('?')[0];
    }
    if (currentPath === hrefPath) return true;
    if (hrefPath.length > 1 && currentPath.startsWith(hrefPath + '/')) return true;
    return false;
  };

  const isStudent = user.role === 'student';
  const roleName = user.role === 'admin' ? 'Administrator' : user.role === 'staff' ? 'Staff Operasional' : 'Mahasiswa';
  const homeHref = user.role === 'admin' ? route('admin.dashboard') : route('dashboard');

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-800 transition-colors duration-200 dark:bg-[#070D1E] dark:text-slate-100">
      {/* ============================================================== */}
      {/* HAMBURGER DRAWER (Semua menu navigasi)                         */}
      {/* ============================================================== */}
      {menuOpen && (
        <div className="fixed inset-0 z-50 flex">
          <div className="cs-fade-in fixed inset-0 bg-slate-950/60 backdrop-blur-sm" onClick={() => setMenuOpen(false)} />
          <aside className="cs-drawer-in relative z-10 flex w-72 max-w-[85vw] flex-col justify-between border-r border-slate-800/80 bg-[#0B132B]/95 p-5 text-slate-300 shadow-2xl backdrop-blur-xl dark:bg-[#060A18]/95">
            <div className="flex-1 overflow-y-auto pr-1">
              <div className="mb-6 flex items-center justify-between">
                <Link href={homeHref} onClick={() => setMenuOpen(false)} className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-500 shadow-md shadow-blue-500/20">
                    <GraduationCap className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <span className="bg-gradient-to-r from-white via-slate-100 to-slate-300 bg-clip-text text-lg font-bold tracking-tight text-transparent">
                      {brand}
                    </span>
                    <p className="text-[10px] font-medium tracking-wider text-blue-400 uppercase">Smart Campus</p>
                  </div>
                </Link>
                <button
                  onClick={() => setMenuOpen(false)}
                  aria-label="Tutup menu"
                  className="rounded-xl p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <div className="mb-2 px-2 text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                Menu Navigasi
              </div>

              <nav className="space-y-1.5">
                {items.map((item, index) => {
                  if (item.divider) {
                    return <div key={`div-${index}`} className="my-2 border-t border-slate-800/80" />;
                  }
                  const Icon = item.icon;
                  const isItemActive = active(item.href);

                  return (
                    <Link
                      key={item.href || index}
                      href={item.href}
                      onClick={() => setMenuOpen(false)}
                      className={`group flex items-center gap-3.5 rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all duration-150 ${
                        isItemActive
                          ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md shadow-blue-600/30 font-semibold'
                          : 'text-slate-400 hover:bg-slate-800/60 hover:text-white'
                      }`}
                    >
                      <Icon className={`h-5 w-5 transition-transform duration-150 group-hover:scale-105 ${isItemActive ? 'text-white' : 'text-slate-400'}`} />
                      <span className="flex-1">{item.label}</span>
                      {item.badge > 0 && (
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-rose-500 text-[11px] font-bold text-white shadow">
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Dark Mode Toggle */}
            <div className="border-t border-slate-800/80 pt-4">
              <button
                onClick={() => setDark(!dark)}
                className="flex w-full items-center justify-between rounded-xl bg-slate-900/60 px-3.5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-slate-800 hover:text-white"
              >
                <div className="flex items-center gap-2.5">
                  {dark ? <Moon className="h-4 w-4 text-indigo-400" /> : <Sun className="h-4 w-4 text-amber-400" />}
                  <span>Dark Mode</span>
                </div>
                <div className={`h-5 w-9 rounded-full p-0.5 transition-colors ${dark ? 'bg-indigo-600' : 'bg-slate-700'}`}>
                  <div className={`h-4 w-4 rounded-full bg-white shadow-sm transition-transform ${dark ? 'translate-x-4' : 'translate-x-0'}`} />
                </div>
              </button>
            </div>
          </aside>
        </div>
      )}

      {/* ============================================================== */}
      {/* MAIN CONTENT AREA + TOP HEADER                                 */}
      {/* ============================================================== */}
      <div>
        {/* Top Header */}
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-slate-200/75 bg-white/80 px-4 shadow-[0_1px_12px_-4px_rgba(15,23,42,0.06)] backdrop-blur-xl dark:border-slate-800/80 dark:bg-[#070D1E]/80 sm:px-6">
          {/* Left: Hamburger Button + Brand */}
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMenuOpen(true)}
              aria-label="Buka menu"
              className="rounded-xl border border-slate-200/80 bg-white p-2 text-slate-700 shadow-2xs transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Menu className="h-5 w-5" />
            </button>
            <Link href={homeHref} className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-tr from-blue-600 to-indigo-500 text-white shadow-sm">
                <GraduationCap className="h-5 w-5" />
              </div>
              <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-lg font-bold text-transparent dark:from-blue-400 dark:to-indigo-400">
                {brand}
              </span>
            </Link>
          </div>

          {/* Desktop Search Bar (Matching Mockup) */}
          <HeaderSearch currentUrl={url} />

          {/* Right Header: Dark Mode, Notifications, User Avatar */}
          <div className="flex items-center gap-3">
            {/* Quick Dark Toggle on mobile */}
            <button
              onClick={() => setDark(!dark)}
              aria-label="Ganti tema"
              className="rounded-xl p-2 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 lg:hidden"
            >
              {dark ? <Sun className="h-5 w-5 text-amber-400" /> : <Moon className="h-5 w-5 text-indigo-500" />}
            </button>

            {/* Notification Bell */}
            <Link
              href={route('notifications.index')}
              className="relative rounded-xl p-2 text-slate-600 transition hover:bg-slate-100 hover:text-blue-600 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              <Bell className="h-5 w-5" />
              {unreadCount > 0 && (
                <span className="absolute top-1 right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-500 text-[10px] font-bold text-white shadow-sm ring-2 ring-white dark:ring-slate-900">
                  {unreadCount}
                </span>
              )}
            </Link>

            {/* User Profile Pill */}
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen(!userMenuOpen)}
                className="flex items-center gap-2.5 rounded-full border border-slate-200 bg-white p-1 pr-3 shadow-xs transition hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/80 dark:hover:border-slate-600"
              >
                <div className="flex h-8 w-8 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 text-xs font-bold text-white shadow-sm">
                  {user.avatar && !avatarFailed ? (
                    <img
                      src={user.avatar}
                      alt={user.name || 'Avatar'}
                      onError={() => setAvatarFailed(true)}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    user.name ? user.name.slice(0, 2).toUpperCase() : 'CS'
                  )}
                </div>
                <div className="hidden text-left lg:block">
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-100 leading-tight">
                    {user.name || 'Pengguna'}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 capitalize">
                    {roleName}
                  </div>
                </div>
                <ChevronDown className="hidden h-3.5 w-3.5 text-slate-400 lg:block" />
              </button>

              {/* User Dropdown Menu */}
              {userMenuOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setUserMenuOpen(false)} />
                  <div className="cs-dropdown-in absolute right-0 mt-2 z-40 w-52 rounded-2xl border border-slate-200/80 bg-white/95 py-2 shadow-2xl backdrop-blur-xl dark:border-slate-700/80 dark:bg-slate-900/95">
                    <div className="border-b border-slate-100 px-4 py-2 dark:border-slate-800">
                      <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{user.name}</p>
                      <p className="text-xs text-slate-500 truncate">{user.email}</p>
                    </div>

                    <Link
                      href={route('profile.edit')}
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2 text-sm text-slate-600 transition hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
                    >
                      <User className="h-4 w-4" />
                      <span>Profil Pengguna</span>
                    </Link>

                    {!isStudent && (
                      <Link
                        href={route('admin.dashboard')}
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2 text-sm text-indigo-600 transition hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950/30"
                      >
                        <ShieldCheck className="h-4 w-4" />
                        <span>Panel Manajemen</span>
                      </Link>
                    )}

                    <div className="my-1 border-t border-slate-100 dark:border-slate-800" />

                    <Link
                      href={route('logout')}
                      method="post"
                      as="button"
                      className="flex w-full items-center gap-2.5 px-4 py-2 text-left text-sm text-rose-600 transition hover:bg-rose-50 dark:hover:bg-rose-950/20"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>Keluar (Logout)</span>
                    </Link>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Content Container */}
        <main className="mx-auto max-w-7xl px-4 py-6 pb-10 sm:px-6">
          {/* Flash Messages with Modern Cards */}
          {flash.success && (
            <div className="cs-fade-up mb-6 flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50/90 p-4 text-sm text-emerald-800 shadow-sm backdrop-blur-sm dark:border-emerald-800/40 dark:bg-emerald-950/30 dark:text-emerald-300">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span className="font-medium">{flash.success}</span>
            </div>
          )}
          {flash.error && (
            <div className="cs-fade-up mb-6 flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50/90 p-4 text-sm text-rose-800 shadow-sm backdrop-blur-sm dark:border-rose-800/40 dark:bg-rose-950/30 dark:text-rose-300">
              <AlertCircle className="h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400" />
              <span className="font-medium">{flash.error}</span>
            </div>
          )}

          {children}
        </main>
      </div>
    </div>
  );
}
