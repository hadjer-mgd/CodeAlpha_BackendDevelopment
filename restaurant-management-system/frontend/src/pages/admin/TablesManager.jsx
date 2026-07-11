import { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';

const LOCATIONS = ['intérieur', 'terrasse', 'étage', 'salon privé'];
const STATUSES = ['libre', 'occupée', 'réservée', 'hors_service'];

export default function TablesManager() {
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ number: '', capacity: 2, location: 'intérieur' });
  const [error, setError] = useState('');

  const fetchTables = async () => {
    setLoading(true);
    try {
      const res = await api.get('/tables');
      setTables(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTables();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/tables', { ...form, number: Number(form.number), capacity: Number(form.capacity) });
      setShowForm(false);
      setForm({ number: '', capacity: 2, location: 'intérieur' });
      fetchTables();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la création.');
    }
  };

  const updateStatus = async (table, status) => {
    await api.put(`/tables/${table.id}`, { ...table, status });
    fetchTables();
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cette table ?')) return;
    await api.delete(`/tables/${id}`);
    fetchTables();
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-charcoal-900">Gestion des tables</h1>
          <p className="text-charcoal-500">Suivez la disponibilité de chaque table en temps réel.</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-ember-600 hover:bg-ember-700 text-white text-sm font-semibold">
          <Plus className="w-4 h-4" /> Nouvelle table
        </button>
      </div>

      {loading ? (
        <p className="text-charcoal-400">Chargement...</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {tables.map((table) => (
            <div key={table.id} className="p-5 rounded-2xl border border-charcoal-100 bg-white shadow-soft">
              <div className="flex items-center justify-between mb-2">
                <h3 className="font-display text-lg font-semibold text-charcoal-900">Table {table.number}</h3>
                <button onClick={() => handleDelete(table.id)} className="text-charcoal-300 hover:text-red-600">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <p className="text-charcoal-500 text-sm mb-3 capitalize">{table.location} · {table.capacity} places</p>
              <div className="mb-3"><StatusBadge status={table.status} /></div>
              <select
                value={table.status}
                onChange={(e) => updateStatus(table, e.target.value)}
                className="w-full px-2 py-1.5 rounded-lg border border-charcoal-200 text-sm capitalize"
              >
                {STATUSES.map((s) => <option key={s} value={s}>{s.replace('_', ' ')}</option>)}
              </select>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-sm">
            <div className="flex items-center justify-between p-6 border-b border-charcoal-100">
              <h2 className="font-semibold text-lg text-charcoal-900">Nouvelle table</h2>
              <button onClick={() => setShowForm(false)} className="text-charcoal-400 hover:text-charcoal-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="text-sm font-medium text-charcoal-700">Numéro *</label>
                <input required type="number" value={form.number} onChange={(e) => setForm({ ...form, number: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-lg border border-charcoal-200" />
              </div>
              <div>
                <label className="text-sm font-medium text-charcoal-700">Capacité *</label>
                <input required type="number" value={form.capacity} onChange={(e) => setForm({ ...form, capacity: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-lg border border-charcoal-200" />
              </div>
              <div>
                <label className="text-sm font-medium text-charcoal-700">Emplacement</label>
                <select value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-lg border border-charcoal-200 capitalize">
                  {LOCATIONS.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              {error && <p className="text-red-600 text-sm">{error}</p>}
              <button type="submit" className="w-full py-2.5 rounded-lg bg-ember-600 hover:bg-ember-700 text-white font-semibold">
                Créer la table
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
