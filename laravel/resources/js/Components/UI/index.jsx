import { Link } from '@inertiajs/react';

export const Card = ({ className = '', children }) => (
  <div className={`rounded-2xl border border-slate-200/80 bg-white/95 p-5 shadow-sm backdrop-blur-sm dark:border-slate-700/80 dark:bg-slate-800/90 ${className}`}>{children}</div>
);

const tones = {
  blue: 'bg-blue-100 text-blue-800 dark:bg-blue-900/40 dark:text-blue-200',
  violet: 'bg-violet-100 text-violet-800 dark:bg-violet-900/40 dark:text-violet-200',
  green: 'bg-emerald-100 text-emerald-800 dark:bg-emerald-900/40 dark:text-emerald-200',
  red: 'bg-rose-100 text-rose-800 dark:bg-rose-900/40 dark:text-rose-200',
  amber: 'bg-amber-100 text-amber-800 dark:bg-amber-900/40 dark:text-amber-200',
  gray: 'bg-slate-100 text-slate-700 dark:bg-slate-700 dark:text-slate-200',
};
export const Badge = ({ tone = 'gray', children }) => (
  <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${tones[tone]}`}>{children}</span>
);

const statusMap = {
  pending: ['amber', 'Menunggu'], confirmed: ['blue', 'Dikonfirmasi'], checked_in: ['violet', 'Check-in'],
  completed: ['green', 'Selesai'], cancelled: ['gray', 'Dibatalkan'], expired: ['red', 'Kedaluwarsa'],
};
export const StatusBadge = ({ status }) => {
  const [tone, label] = statusMap[status] || ['gray', status];
  return <Badge tone={tone}>{label}</Badge>;
};

export const Button = ({ as: As = 'button', variant = 'primary', className = '', ...p }) => {
  const v = {
    primary: 'cs-btn-luxury bg-gradient-to-r from-blue-600 via-indigo-600 to-violet-600 text-white shadow-md shadow-blue-600/20 hover:opacity-95',
    ghost: 'border border-slate-300/90 text-slate-700 hover:bg-slate-100/80 hover:border-slate-400/70 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-700/80',
    danger: 'cs-btn-luxury bg-gradient-to-r from-rose-600 to-red-600 text-white shadow-md shadow-rose-600/20 hover:opacity-95',
  }[variant];
  return <As {...p} className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2 text-sm font-medium transition-all duration-200 active:scale-[0.97] disabled:opacity-50 ${v} ${className}`} />;
};

export const Field = ({ label, error, children }) => (
  <label className="block text-sm">
    <span className="mb-1 block font-medium text-slate-700 dark:text-slate-200">{label}</span>
    {children}
    {error && <span className="mt-1 block text-rose-600">{error}</span>}
  </label>
);
export const inputCls = 'w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100';

export const Empty = ({ children }) => (
  <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-600">{children}</div>
);

export const Pagination = ({ links = [] }) => links.length > 3 ? (
  <div className="mt-4 flex flex-wrap gap-1">
    {links.map((l, i) => l.url
      ? <Link key={i} href={l.url} preserveScroll className={`rounded-lg px-3 py-1 text-sm font-medium transition-all duration-150 ${l.active ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-sm shadow-blue-500/25' : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-700 dark:text-slate-200 dark:hover:bg-slate-600'}`} dangerouslySetInnerHTML={{ __html: l.label }} />
      : <span key={i} className="px-3 py-1 text-sm text-slate-400" dangerouslySetInnerHTML={{ __html: l.label }} />)}
  </div>
) : null;

export const fmtTime = (iso) => iso ? new Date(iso).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : '';
export const fmtDate = (iso) => iso ? new Date(iso).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '';
