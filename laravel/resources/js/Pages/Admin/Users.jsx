import { router } from '@inertiajs/react';
import { useState } from 'react';
import AdminLayout from '@/Layouts/AdminLayout';
import { Button, Card, Pagination, inputCls } from '@/Components/UI';

export default function Users({ users, q }) {
  const [s, setS] = useState(q || '');
  const [busyId, setBusyId] = useState(null);
  const rows = Array.isArray(users?.data) ? users.data : [];

  const handleRoleChange = (userId, newRole, currentCategory) => {
    setBusyId(userId);
    router.patch(route('admin.users.update', userId), {
      role: newRole,
      assigned_category: newRole === 'staff' ? (currentCategory || null) : null,
    }, { preserveScroll: true, onFinish: () => setBusyId(null) });
  };

  const handleCategoryChange = (userId, currentRole, newCategory) => {
    setBusyId(userId);
    router.patch(route('admin.users.update', userId), {
      role: currentRole,
      assigned_category: newCategory || null,
    }, { preserveScroll: true, onFinish: () => setBusyId(null) });
  };

  return (
    <AdminLayout title="Users">
      <form className="mb-4 flex gap-2" onSubmit={(e) => { e.preventDefault(); router.get(route('admin.users.index'), { q: s }, { preserveState: true }); }}>
        <input className={inputCls} placeholder="Cari nama/email" value={s} onChange={(e) => setS(e.target.value)} /><Button type="submit">Cari</Button>
      </form>
      <Card className="overflow-x-auto"><table className="w-full text-left text-sm">
        <thead className="text-slate-500">
          <tr>
            <th className="p-2">Nama</th>
            <th>Email</th>
            <th>Role</th>
            <th>Penugasan Fasilitas (Staff)</th>
          </tr>
        </thead>
        <tbody>{rows.map((u) => (
          <tr key={u.id} className="border-t border-slate-100 dark:border-slate-700">
            <td className="p-2 font-medium">{u.name}</td>
            <td>{u.email}</td>
            <td>
              <select
                disabled={busyId === u.id}
                className={inputCls + ' !w-auto disabled:opacity-50'}
                value={u.role}
                onChange={(e) => handleRoleChange(u.id, e.target.value, u.assigned_category)}
              >
                {['student', 'staff', 'admin'].map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </td>
            <td>
              {u.role === 'staff' ? (
                <select
                  disabled={busyId === u.id}
                  className={inputCls + ' !w-auto text-xs disabled:opacity-50'}
                  value={u.assigned_category || ''}
                  onChange={(e) => handleCategoryChange(u.id, u.role, e.target.value)}
                >
                  <option value="">Semua Fasilitas (Umum)</option>
                  <option value="library">Perpustakaan (Library)</option>
                  <option value="saung">Saung (Saung)</option>
                  <option value="room">Ruangan (Room)</option>
                </select>
              ) : (
                <span className="text-xs text-slate-400 italic">—</span>
              )}
            </td>
          </tr>))}</tbody>
      </table></Card>
      <Pagination links={users?.links} />
    </AdminLayout>
  );
}
