import { router } from '@inertiajs/react';
import { useState } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Button, Card, Pagination, StatusBadge, fmtDate, fmtTime, inputCls } from '@/Components/UI';

export default function Bookings({ bookings, status, assignedCategory }) {
  const [busyId, setBusyId] = useState(null);
  const rows = Array.isArray(bookings?.data) ? bookings.data : [];
  const categoryNames = {
    library: 'Perpustakaan',
    saung: 'Saung',
    room: 'Ruang Diskusi',
  };

  return (
    <AdminLayout title="Bookings">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <select
          className={inputCls + ' !w-auto'}
          value={status || ''}
          onChange={(e) => router.get(route('admin.bookings.index'), e.target.value ? { status: e.target.value } : {}, { preserveState: true })}
        >
          <option value="">Semua status</option>
          {['pending', 'confirmed', 'checked_in', 'completed', 'cancelled', 'expired'].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>

        {assignedCategory && (
          <div className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400">
            Penugasan Operasional: {categoryNames[assignedCategory] || assignedCategory}
          </div>
        )}
      </div>

      <Card className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="text-slate-500">
            <tr>
              <th className="p-2">Pengguna</th>
              <th>Fasilitas & Unit</th>
              <th>Waktu</th>
              <th>Status</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((b) => (
              <tr key={b.id} className="border-t border-slate-100 dark:border-slate-700">
                <td className="p-2">
                  <div className="font-medium text-slate-800 dark:text-slate-200">{b.user?.name || '-'}</div>
                  <div className="text-xs text-slate-500">{b.user?.email || '-'}</div>
                </td>
                <td>
                  <span className="font-semibold text-slate-700 dark:text-slate-300">{b.unit?.code || '-'}</span>
                  {b.unit?.facility && (
                    <span className="ml-1 text-xs text-slate-500">({b.unit.facility.name})</span>
                  )}
                  {b.purpose && (
                    <div className="text-xs text-slate-500 mt-0.5">Tujuan: {b.purpose}</div>
                  )}
                </td>
                <td>{fmtDate(b.starts_at)} {fmtTime(b.starts_at)}–{fmtTime(b.ends_at)}</td>
                <td><StatusBadge status={b.status} /></td>
                <td className="text-right space-x-2 whitespace-nowrap">
                  {b.status === 'pending' && (
                    <Button
                      disabled={busyId === b.id}
                      onClick={() => {
                        if (!confirm('Setujui booking ini?')) return;
                        setBusyId(b.id);
                        router.post(route('admin.bookings.approve', b.id), {}, { preserveScroll: true, onFinish: () => setBusyId(null) });
                      }}
                    >
                      Setujui
                    </Button>
                  )}
                  {['pending', 'confirmed'].includes(b.status) && (
                    <Button
                      variant="danger"
                      disabled={busyId === b.id}
                      onClick={() => {
                        if (!confirm('Batalkan booking?')) return;
                        setBusyId(b.id);
                        router.post(route('admin.bookings.cancel', b.id), {}, { preserveScroll: true, onFinish: () => setBusyId(null) });
                      }}
                    >
                      Batalkan
                    </Button>
                  )}
                </td>
              </tr>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan="5" className="p-4 text-center text-sm text-slate-400">Tidak ada booking yang ditemukan.</td>
              </tr>
            )}
          </tbody>
        </table>
      </Card>
      <Pagination links={bookings?.links} />
    </AdminLayout>
  );
}
