import { useEffect, useState } from 'react';
import { CalendarDays, X } from 'lucide-react';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';

export default function ReservationsManager() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dateFilter, setDateFilter] = useState('');

  const fetchReservations = async () => {
    setLoading(true);
    try {
      const params = {};
      if (dateFilter) params.date = dateFilter;
      const res = await api.get('/reservations', { params });
      setReservations(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReservations();
  }, [dateFilter]);

  const updateStatus = async (reservation, status) => {
    await api.put(`/reservations/${reservation.id}`, { status });
    fetchReservations();
  };

  const cancelReservation = async (id) => {
    if (!confirm('Annuler cette réservation ?')) return;
    await api.delete(`/reservations/${id}`);
    fetchReservations();
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-charcoal-900">Réservations</h1>
          <p className="text-charcoal-500">Consultez et gérez les réservations de tables.</p>
        </div>
        <div className="flex items-center gap-2">
          <CalendarDays className="w-4 h-4 text-charcoal-400" />
          <input
            type="date"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
            className="px-3 py-2 rounded-lg border border-charcoal-200 text-sm"
          />
          {dateFilter && (
            <button onClick={() => setDateFilter('')} className="text-xs text-charcoal-500 hover:text-charcoal-700">
              Réinitialiser
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <p className="text-charcoal-400">Chargement...</p>
      ) : reservations.length === 0 ? (
        <p className="text-charcoal-400">Aucune réservation trouvée.</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-charcoal-100 bg-white shadow-soft">
          <table className="w-full text-sm">
            <thead className="bg-charcoal-50 text-charcoal-500 text-left">
              <tr>
                <th className="px-5 py-3 font-medium">Client</th>
                <th className="px-5 py-3 font-medium">Date / Heure</th>
                <th className="px-5 py-3 font-medium">Table</th>
                <th className="px-5 py-3 font-medium">Personnes</th>
                <th className="px-5 py-3 font-medium">Statut</th>
                <th className="px-5 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal-100">
              {reservations.map((r) => (
                <tr key={r.id}>
                  <td className="px-5 py-3">
                    <p className="font-medium text-charcoal-900">{r.customerName}</p>
                    <p className="text-xs text-charcoal-500">{r.customerPhone}</p>
                  </td>
                  <td className="px-5 py-3 text-charcoal-700">{r.reservationDate} à {r.reservationTime}</td>
                  <td className="px-5 py-3 text-charcoal-700">N°{r.table?.number}</td>
                  <td className="px-5 py-3 text-charcoal-700">{r.partySize}</td>
                  <td className="px-5 py-3">
                    <select
                      value={r.status}
                      onChange={(e) => updateStatus(r, e.target.value)}
                      className="px-2 py-1 rounded-lg border border-charcoal-200 text-xs capitalize"
                    >
                      {['confirmée', 'en_attente', 'annulée', 'terminée'].map((s) => (
                        <option key={s} value={s}>{s.replace('_', ' ')}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <button onClick={() => cancelReservation(r.id)} className="text-charcoal-300 hover:text-red-600">
                      <X className="w-4 h-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
