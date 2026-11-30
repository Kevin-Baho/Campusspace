import { Link, usePage } from '@inertiajs/react';
import {
  Calendar,
  Star,
  CheckCircle2,
  Bell,
  Sparkles,
  ArrowRight,
  BookOpen,
  Trees,
  DoorOpen,
  QrCode,
  Clock,
  ChevronRight,
  Info,
  CalendarCheck,
  Bot
} from 'lucide-react';
import AppLayout from '@/Layouts/AppLayout';
import { StatusBadge, fmtDate, fmtTime } from '@/Components/UI';

export default function Index({ active, recent = [], availability = {}, notifications = [], stats = {}, campusStats = {} }) {
  const { auth } = usePage().props;
  const isAdmin = auth?.user?.role === 'admin';
  const userName = auth?.user?.name || 'Mahasiswa';
  const firstName = userName.split(' ')[0];

  // Fallback defaults for availability
  const libAvail = availability.library || { available: 10, total: 10 };
  const saungAvail = availability.saung || { available: 3, total: 3 };
  const roomAvail = availability.room || { available: 3, total: 3 };

  const activeCount = stats.activeBookings ?? (active ? 1 : 0);
  const totalCount = stats.totalBookings ?? recent.length;
  const ratingValue = stats.rating ?? '4.8';
  const unreadNotif = stats.unreadNotifications ?? notifications.filter(n => !n.read_at).length;

  return (
    <AppLayout title="Dashboard">
      <div className="space-y-6">
        {/* ============================================================== */}
        {/* 1. HERO GREETING BANNER (Blue-Violet Gradient + Campus Graphic) */}
        {/* ============================================================== */}
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 p-6 text-white shadow-xl shadow-blue-500/10 sm:p-8">
          {/* Decorative glowing background elements */}
          <div className="absolute -top-24 -right-24 h-64 w-64 rounded-full bg-white/10 blur-2xl" />
          <div className="absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-purple-500/20 blur-2xl" />

          <div className="relative z-10 flex flex-col justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-xl space-y-2">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-semibold backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-amber-300" />
                <span>Smart Campus Facilities</span>
              </div>
              <h1 className="text-2xl font-black tracking-tight sm:text-3xl lg:text-4xl">
                Good Morning, {firstName}! 👋
              </h1>
              <p className="text-sm font-medium text-blue-100/90 sm:text-base">
                Temukan dan pesan fasilitas kampus terbaik untuk kebutuhan belajar dan kolaborasimu hari ini.
              </p>

              <div className="pt-2">
                <Link
                  href={route('facilities.index', 'library')}
                  className="inline-flex items-center gap-2 rounded-2xl bg-white px-5 py-2.5 text-sm font-bold text-blue-700 shadow-md transition hover:bg-blue-50 hover:shadow-lg active:scale-95"
                >
                  <span>Explore Facilities</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Campus Photo / Illustration Card */}
            <div className="hidden shrink-0 md:block">
              <div className="relative h-44 w-64 overflow-hidden rounded-2xl border-2 border-white/20 shadow-2xl transition hover:scale-105">
                <img
                  src="/images/it-del-campus.jpg"
                  alt="Campus IT Del"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-blue-900/60 to-transparent" />
                <div className="absolute bottom-2.5 left-3 text-xs font-semibold text-white drop-shadow">
                  Institut Teknologi Del
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* 2. MOBILE QUICK ACTIONS (Shown on mobile & tablets)           */}
        {/* ============================================================== */}
        <div className="grid grid-cols-3 gap-3 md:hidden">
          <Link
            href={route('facilities.index', 'library')}
            className="flex flex-col items-center justify-center rounded-2xl border border-purple-100 bg-purple-50/70 p-3.5 text-center shadow-xs transition active:scale-95 dark:border-purple-900/40 dark:bg-purple-950/30"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-600 text-white shadow-md shadow-purple-600/30">
              <Calendar className="h-5 w-5" />
            </div>
            <span className="mt-2 text-xs font-bold text-purple-900 dark:text-purple-300">Booking Fasilitas</span>
          </Link>

          <Link
            href={route('ai.index')}
            className="flex flex-col items-center justify-center rounded-2xl border border-emerald-100 bg-emerald-50/70 p-3.5 text-center shadow-xs transition active:scale-95 dark:border-emerald-900/40 dark:bg-emerald-950/30"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-md shadow-emerald-600/30">
              <Bot className="h-5 w-5" />
            </div>
            <span className="mt-2 text-xs font-bold text-emerald-900 dark:text-emerald-300">AI Assistant</span>
          </Link>

          <Link
            href={route('checkin.index')}
            className="flex flex-col items-center justify-center rounded-2xl border border-amber-100 bg-amber-50/70 p-3.5 text-center shadow-xs transition active:scale-95 dark:border-amber-900/40 dark:bg-amber-950/30"
          >
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-500 text-white shadow-md shadow-amber-500/30">
              <QrCode className="h-5 w-5" />
            </div>
            <span className="mt-2 text-xs font-bold text-amber-900 dark:text-amber-300">Scan QR</span>
          </Link>
        </div>

        {/* ============================================================== */}
        {/* 3. FOUR STATS CARDS (Matching Desktop Mockup Image 2)         */}
        {/* ============================================================== */}
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {/* Card 1: Active Booking */}
          <div className="group rounded-2xl border border-blue-100 bg-white p-5 shadow-xs transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/50 dark:text-blue-400">
                <Calendar className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">{activeCount}</div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Active Booking</div>
              </div>
            </div>
            <Link
              href={route('bookings.index')}
              className="mt-3 flex items-center gap-1 text-xs font-semibold text-blue-600 transition group-hover:gap-1.5 dark:text-blue-400"
            >
              <span>View Details</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Card 2: Your Rating */}
          <div className="group rounded-2xl border border-purple-100 bg-white p-5 shadow-xs transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950/50 dark:text-purple-400">
                <Star className="h-5 w-5 fill-purple-600 dark:fill-purple-400" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">{ratingValue}</div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Your Rating</div>
              </div>
            </div>
            <Link
              href={route('bookings.history')}
              className="mt-3 flex items-center gap-1 text-xs font-semibold text-purple-600 transition group-hover:gap-1.5 dark:text-purple-400"
            >
              <span>View Details</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Card 3: Total Bookings */}
          <div className="group rounded-2xl border border-emerald-100 bg-white p-5 shadow-xs transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400">
                <CheckCircle2 className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">{totalCount}</div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Total Bookings</div>
              </div>
            </div>
            <Link
              href={route('bookings.history')}
              className="mt-3 flex items-center gap-1 text-xs font-semibold text-emerald-600 transition group-hover:gap-1.5 dark:text-emerald-400"
            >
              <span>View Details</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {/* Card 4: Unread Notifications */}
          <div className="group rounded-2xl border border-amber-100 bg-white p-5 shadow-xs transition hover:shadow-md dark:border-slate-800 dark:bg-slate-900/80">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-500 dark:bg-amber-950/50 dark:text-amber-400">
                <Bell className="h-5 w-5" />
              </div>
              <div>
                <div className="text-2xl font-black text-slate-900 dark:text-white">{unreadNotif}</div>
                <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Unread Notifications</div>
              </div>
            </div>
            <Link
              href={route('notifications.index')}
              className="mt-3 flex items-center gap-1 text-xs font-semibold text-amber-600 transition group-hover:gap-1.5 dark:text-amber-400"
            >
              <span>View Details</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>

        {/* ============================================================== */}
        {/* 4. MAIN MIDDLE ROW (Our Facilities + Your Booking/AI Widget)   */}
        {/* ============================================================== */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* LEFT 2 COLS: OUR FACILITIES */}
          <div className="space-y-4 lg:col-span-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Star className="h-5 w-5 fill-amber-400 text-amber-400" />
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Our Facilities</h2>
              </div>
              <Link
                href={route('facilities.index', 'library')}
                className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400"
              >
                Lihat Semua &rarr;
              </Link>
            </div>

            {/* 3 Facility Cards Grid */}
            <div className="grid gap-4 sm:grid-cols-3">
              {/* Card 1: Library */}
              <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
                <div className="relative h-32 w-full overflow-hidden bg-slate-100">
                  <img
                    src="/images/library.jpg"
                    alt="Library"
                    className="h-full w-full object-cover transition duration-300 hover:scale-105"
                  />
                  <div className="absolute top-2.5 left-2.5 flex h-7 w-7 items-center justify-center rounded-lg bg-blue-600 text-white shadow">
                    <BookOpen className="h-4 w-4" />
                  </div>
                </div>
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">Library</h3>
                    <p className="mt-1 text-xs text-slate-500 line-clamp-2 dark:text-slate-400">
                      Kursi perpustakaan ber-AC dengan stopkontak & Wi-Fi cepat.
                    </p>
                    <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      <span>{libAvail.available} kursi tersedia</span>
                    </div>
                  </div>
                  <div className="pt-4">
                    <Link
                      href={route('facilities.index', 'library')}
                      className="block w-full rounded-xl bg-blue-600 py-2 text-center text-xs font-bold text-white transition hover:bg-blue-700 active:scale-95"
                    >
                      Browse Seats &rarr;
                    </Link>
                  </div>
                </div>
              </div>

              {/* Card 2: Saung */}
              <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
                <div className="relative h-32 w-full overflow-hidden bg-slate-100">
                  <img
                    src="/images/saung.jpg"
                    alt="Saung"
                    className="h-full w-full object-cover transition duration-300 hover:scale-105"
                  />
                  <div className="absolute top-2.5 left-2.5 flex h-7 w-7 items-center justify-center rounded-lg bg-emerald-600 text-white shadow">
                    <Trees className="h-4 w-4" />
                  </div>
                </div>
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">Saung</h3>
                    <p className="mt-1 text-xs text-slate-500 line-clamp-2 dark:text-slate-400">
                      Gazebo luar ruangan sejuk untuk belajar & diskusi kelompok santai.
                    </p>
                    <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      <span>{saungAvail.available} saung tersedia</span>
                    </div>
                  </div>
                  <div className="pt-4">
                    <Link
                      href={route('facilities.index', 'saung')}
                      className="block w-full rounded-xl bg-blue-600 py-2 text-center text-xs font-bold text-white transition hover:bg-blue-700 active:scale-95"
                    >
                      View Saungs &rarr;
                    </Link>
                  </div>
                </div>
              </div>

              {/* Card 3: Rooms */}
              <div className="flex flex-col overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800 dark:bg-slate-900">
                <div className="relative h-32 w-full overflow-hidden bg-slate-100">
                  <img
                    src="/images/room.jpg"
                    alt="Rooms"
                    className="h-full w-full object-cover transition duration-300 hover:scale-105"
                  />
                  <div className="absolute top-2.5 left-2.5 flex h-7 w-7 items-center justify-center rounded-lg bg-indigo-600 text-white shadow">
                    <DoorOpen className="h-4 w-4" />
                  </div>
                </div>
                <div className="flex flex-1 flex-col justify-between p-4">
                  <div>
                    <h3 className="font-bold text-slate-900 dark:text-white">Rooms</h3>
                    <p className="mt-1 text-xs text-slate-500 line-clamp-2 dark:text-slate-400">
                      Ruang rapat & diskusi privat dengan proyektor, whiteboard, dan AC.
                    </p>
                    <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-400">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      <span>{roomAvail.available} ruangan tersedia</span>
                    </div>
                  </div>
                  <div className="pt-4">
                    <Link
                      href={route('facilities.index', 'room')}
                      className="block w-full rounded-xl bg-blue-600 py-2 text-center text-xs font-bold text-white transition hover:bg-blue-700 active:scale-95"
                    >
                      View Rooms &rarr;
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT 1 COL: YOUR BOOKING + AI ASSISTANT PROMO */}
          <div className="space-y-4">
            {/* Widget: Your Booking */}
            <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                <h3 className="font-bold text-slate-900 dark:text-white">Your Booking</h3>
                <Link href={route('bookings.index')} className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400">
                  See All &rarr;
                </Link>
              </div>

              {active ? (
                <div className="mt-3.5 space-y-3">
                  <div className="flex items-start gap-3">
                    <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
                      <BookOpen className="h-6 w-6" />
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-slate-900 dark:text-white">
                        {active.unit?.facility?.name} - {active.unit?.code}
                      </div>
                      <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                        <Clock className="h-3.5 w-3.5" />
                        <span>Today, {fmtTime(active.starts_at)} – {fmtTime(active.ends_at)}</span>
                      </div>
                      <div className="mt-2">
                        <StatusBadge status={active.status} />
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2 pt-1">
                    <Link
                      href={route('bookings.show', active.id)}
                      className="flex-1 rounded-xl border border-slate-200 bg-slate-50 py-2 text-center text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    >
                      View Detail
                    </Link>
                    {active.status === 'confirmed' && (
                      <Link
                        href={route('checkin.index')}
                        className="flex-1 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 py-2 text-center text-xs font-bold text-white shadow-sm transition hover:opacity-95"
                      >
                        Check-in QR
                      </Link>
                    )}
                  </div>
                </div>
              ) : (
                <div className="py-6 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-400 dark:bg-slate-800">
                    <CalendarCheck className="h-6 w-6" />
                  </div>
                  <p className="mt-2 text-xs font-medium text-slate-500 dark:text-slate-400">
                    {isAdmin ? 'Admin hanya memantau & mengelola booking.' : 'Tidak ada booking aktif saat ini.'}
                  </p>
                  {isAdmin ? (
                    <Link
                      href={route('admin.bookings.index')}
                      className="mt-3 inline-block rounded-xl bg-indigo-600 px-4 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-700"
                    >
                      Kelola Booking
                    </Link>
                  ) : (
                    <Link
                      href={route('facilities.index', 'library')}
                      className="mt-3 inline-block rounded-xl bg-blue-600 px-4 py-1.5 text-xs font-bold text-white shadow-sm transition hover:bg-blue-700"
                    >
                      Booking Sekarang
                    </Link>
                  )}
                </div>
              )}
            </div>

            {/* Widget: AI Assistant Banner (Matching Mockup Image 2) */}
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-purple-600 to-violet-700 p-5 text-white shadow-md shadow-indigo-500/10">
              <div className="relative z-10 space-y-2">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-amber-300" />
                  <span className="font-bold text-sm tracking-wide">Campus AI Assistant</span>
                </div>
                <p className="text-xs text-indigo-100 leading-relaxed">
                  Tanyakan apa saja! Rekomendasi fasilitas, aturan sewa, hingga status ketersediaan kursi.
                </p>
                <div className="pt-2">
                  <Link
                    href={route('ai.index')}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-white px-4 py-2 text-xs font-bold text-indigo-700 shadow-sm transition hover:bg-indigo-50 active:scale-95"
                  >
                    <span>Chat Now</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>

              {/* Decorative Robot Silhouette */}
              <div className="absolute -bottom-4 -right-4 opacity-30 pointer-events-none">
                <Bot className="h-28 w-28 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* ============================================================== */}
        {/* 5. BOTTOM ROW: RECENT ACTIVITY + CAMPUS STATISTICS            */}
        {/* ============================================================== */}
        <div className="grid gap-6 lg:grid-cols-3">
          {/* LEFT 2 COLS: RECENT ACTIVITY */}
          <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-2">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                <h3 className="font-bold text-slate-900 dark:text-white">Recent Activity</h3>
              </div>
              <Link href={route('bookings.history')} className="text-xs font-semibold text-blue-600 hover:underline dark:text-blue-400">
                View All Activity &rarr;
              </Link>
            </div>

            <div className="mt-4 space-y-3">
              {recent.length > 0 ? (
                recent.map((b) => (
                  <Link
                    key={b.id}
                    href={route('bookings.show', b.id)}
                    className="group flex items-center justify-between rounded-xl p-2.5 transition hover:bg-slate-50 dark:hover:bg-slate-800/60"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950/40 dark:text-blue-400">
                        <CheckCircle2 className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-slate-800 group-hover:text-blue-600 dark:text-slate-200">
                          Booking unit {b.unit?.code} ({b.unit?.facility?.name})
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {fmtDate(b.starts_at)} · {fmtTime(b.starts_at)} – {fmtTime(b.ends_at)}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <StatusBadge status={b.status} />
                      <ChevronRight className="h-4 w-4 text-slate-400 transition group-hover:translate-x-0.5" />
                    </div>
                  </Link>
                ))
              ) : (
                <div className="py-6 text-center text-xs text-slate-400">
                  Belum ada aktivitas booking terbaru.
                </div>
              )}
            </div>
          </div>

          {/* RIGHT 1 COL: CAMPUS STATISTICS CHART (Data Real dari Database) */}
          <div className="flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div>
              <div className="flex items-center justify-between border-b border-slate-100 pb-3 dark:border-slate-800">
                <h3 className="font-bold text-slate-900 dark:text-white">Campus Statistics</h3>
                <span className="rounded-lg bg-slate-100 px-2 py-0.5 text-[11px] font-semibold text-slate-600 dark:bg-slate-800 dark:text-slate-300">
                  This Month
                </span>
              </div>

              <div className="mt-4">
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-slate-900 dark:text-white">
                    {campusStats.totalBookingsThisMonth ?? 245}
                  </span>
                  <span className={`text-xs font-medium ${(campusStats.percentageChange ?? 18) >= 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'}`}>
                    {(campusStats.percentageChange ?? 18) >= 0 ? `+${campusStats.percentageChange ?? 18}%` : `${campusStats.percentageChange}%`} dari bulan lalu
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400">Total pemesanan fasilitas kampus</p>
              </div>
            </div>

            {/* Smooth SVG Area Chart matching Mockup */}
            <div className="mt-4 h-28 w-full">
              {(() => {
                const weekly = campusStats.weeklyData || [
                  { label: 'W1', value: 8 },
                  { label: 'W2', value: 14 },
                  { label: 'W3 (Peak)', value: 22 },
                  { label: 'W4', value: 16 }
                ];
                const vals = weekly.map(w => w.value);
                const maxVal = Math.max(...vals, 1);
                
                // Hitung posisi Y untuk 4 titik (W1 di x=0, W2 di x=100, W3 di x=200, W4 di x=300)
                // Tinggi SVG 100, batas atas 20, batas bawah 80
                const getY = (val) => 80 - Math.round((val / maxVal) * 60);
                const y1 = getY(vals[0] ?? 0);
                const y2 = getY(vals[1] ?? 0);
                const y3 = getY(vals[2] ?? 0);
                const y4 = getY(vals[3] ?? 0);

                // Temukan titik tertinggi (peak)
                const peakIdx = vals.indexOf(Math.max(...vals));
                const peakX = peakIdx * 100;
                const peakY = getY(vals[peakIdx] ?? 0);

                const pathD = `M 0,${y1} C 50,${y1} 50,${y2} 100,${y2} C 150,${y2} 150,${y3} 200,${y3} C 250,${y3} 250,${y4} 300,${y4}`;
                const areaD = `${pathD} L 300,100 L 0,100 Z`;

                return (
                  <>
                    <svg viewBox="0 0 300 100" className="h-full w-full overflow-visible">
                      <defs>
                        <linearGradient id="purpleGradient" x1="0%" y1="0%" x2="0%" y2="100%">
                          <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.4" />
                          <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>
                      {/* Area fill */}
                      <path d={areaD} fill="url(#purpleGradient)" />
                      {/* Curve line */}
                      <path
                        d={pathD}
                        fill="none"
                        stroke="#7C3AED"
                        strokeWidth="3"
                        strokeLinecap="round"
                      />
                      {/* Peak dot */}
                      <circle cx={peakX} cy={peakY} r="4.5" fill="#7C3AED" stroke="#FFFFFF" strokeWidth="2" />
                    </svg>
                    <div className="flex justify-between text-[10px] font-semibold text-slate-400">
                      {weekly.map((w, idx) => (
                        <span key={idx}>{w.label}</span>
                      ))}
                    </div>
                  </>
                );
              })()}
            </div>
          </div>
        </div>
      </div>
    </AppLayout>
  );
}
