import { Link } from '@inertiajs/react';
import { MapPin, Star, Users } from 'lucide-react';

export default function UnitCard({ unit, rating, onView }) {
    const f = unit.facility;
    const available = unit.available;

    return (
        <div className={`bg-white dark:bg-slate-800 rounded-2xl border shadow-sm overflow-hidden flex flex-col ${available ? 'border-slate-100 dark:border-slate-700' : 'border-slate-100 dark:border-slate-700 opacity-75'}`}>
            <div className={`h-1.5 ${available ? 'bg-gradient-to-r from-green-400 to-emerald-400' : 'bg-slate-200 dark:bg-slate-700'}`} />
            <div className="p-4 flex flex-col flex-1">
                <div className="flex items-start justify-between mb-3">
                    <div>
                        <div className="font-semibold text-slate-800 dark:text-white">
                            {unit.name || f?.name}
                        </div>
                        <div className="text-xs text-slate-400 mt-0.5">{unit.code}</div>
                    </div>
                    <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${available ? 'bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400' : 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400'}`}>
                        {available ? '● Tersedia' : '● Penuh'}
                    </span>
                </div>

                <div className="space-y-1.5 text-xs text-slate-500 dark:text-slate-400 mb-3">
                    {(unit.floor || unit.location || f?.location) && (
                        <div className="flex items-center gap-1.5">
                            <MapPin size={12} />
                            <span>{[unit.floor && `Lantai ${unit.floor}`, unit.location || f?.location].filter(Boolean).join(' · ')}</span>
                        </div>
                    )}
                    {(unit.capacity || f?.capacity) && (
                        <div className="flex items-center gap-1.5">
                            <Users size={12} />
                            <span>Kapasitas {unit.capacity || f?.capacity} orang</span>
                        </div>
                    )}
                    {rating && (
                        <div className="flex items-center gap-1.5">
                            <Star size={12} className="text-amber-400" />
                            <span>{Number(rating.avg_rating).toFixed(1)} ({rating.total} ulasan)</span>
                        </div>
                    )}
                </div>

                {f?.amenities?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mb-3">
                        {f.amenities.map((a) => (
                            <span key={a.id} className="text-xs bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 px-2 py-0.5 rounded-full border border-blue-100 dark:border-blue-800">
                                {a.name}
                            </span>
                        ))}
                    </div>
                )}

                <div className="mt-auto flex gap-2">
                    {onView && (
                        <button
                            onClick={() => onView(unit)}
                            className="flex-1 py-2 rounded-xl border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 text-sm font-medium hover:bg-slate-50 dark:hover:bg-slate-700 transition"
                        >
                            Lihat Lokasi
                        </button>
                    )}
                    {available ? (
                        <Link
                            href={route('bookings.create', { unit: unit.id })}
                            className="flex-1 py-2 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-semibold text-center hover:shadow-md transition"
                        >
                            Pesan →
                        </Link>
                    ) : (
                        <button disabled className="flex-1 py-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-slate-400 text-sm font-medium cursor-not-allowed">
                            Tidak Tersedia
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}
