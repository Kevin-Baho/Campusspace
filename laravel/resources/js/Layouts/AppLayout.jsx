import { Head, usePage } from '@inertiajs/react';
import {
  LayoutDashboard,
  BookOpen,
  Trees,
  DoorOpen,
  Sparkles,
  CalendarCheck,
  History,
  Bell,
  User,
  ShieldCheck
} from 'lucide-react';
import Shell from '@/Components/Navigation/Shell';
import AdminLayout from '@/Layouts/AdminLayout';

export default function AppLayout({ title, children }) {
  const { unread, auth } = usePage().props;

  if (auth?.user?.role === 'admin') {
    return <AdminLayout title={title}>{children}</AdminLayout>;
  }

  const items = [
    { href: route('dashboard'), label: 'Dashboard', icon: LayoutDashboard },
    { href: route('facilities.index', 'library'), label: 'Library Booking', icon: BookOpen },
    { href: route('facilities.index', 'saung'), label: 'Saung Booking', icon: Trees },
    { href: route('facilities.index', 'room'), label: 'Room Booking', icon: DoorOpen },
    { href: route('ai.index'), label: 'AI Assistant', icon: Sparkles },
    { divider: true },
    { href: route('bookings.index'), label: 'My Booking', icon: CalendarCheck },
    { href: route('bookings.history'), label: 'Booking History', icon: History },
    { href: route('notifications.index'), label: 'Notifications', icon: Bell, badge: unread },
    { href: route('profile.edit'), label: 'Profile', icon: User },
  ];

  if (auth?.user && auth.user.role !== 'student') {
    items.push({ divider: true });
    items.push({ href: route('admin.dashboard'), label: 'Panel Manajemen', icon: ShieldCheck });
  }

  return (
    <>
      <Head title={title} />
      <Shell title={title} items={items} brand="CampusSpace">
        {children}
      </Shell>
    </>
  );
}
