import { useEffect, useState } from 'react';
import { Plus, X, PackagePlus, AlertTriangle } from 'lucide-react';
import api from '../../api/axios';

export default function InventoryManager() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [restockTarget, setRestockTarget] = useState(null);
  const [restockAmount, setRestockAmount] = useState('');
  const [form, setForm] = useState({ name: '', unit: 'kg', quantityInStock: 0, alertThreshold: 5, costPerUnit: 0 });
  const [error, setError] = useState('');

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const res = await api.get('/inventory');
      setItems(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInventory();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await api.post('/inventory', {
        ...form,
        quantityInStock: Number(form.quantityInStock),
        alertThreshold: Number(form.alertThreshold),
        costPerUnit: Number(form.costPerUnit),
      });
      setShowForm(false);
      setForm({ name: '', unit: 'kg', quantityInStock: 0, alertThreshold: 5, costPerUnit: 0 });
      fetchInventory();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la création.');
    }
  };

  const handleRestock = async (e) => {
    e.preventDefault();
    if (!restockAmount || Number(restockAmount) <= 0) return;
    await api.patch(`/inventory/${restockTarget.id}/restock`, { quantity: Number(restockAmount) });
    setRestockTarget(null);
    setRestockAmount('');
    fetchInventory();
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer cet article de l\'inventaire ?')) return;
    await api.delete(`/inventory/${id}`);
    fetchInventory();
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-charcoal-900">Inventaire</h1>
          <p className="text-charcoal-500">Suivez les stocks et réapprovisionnez au besoin.</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-ember-600 hover:bg-ember-700 text-white text-sm font-semibold">
          <Plus className="w-4 h-4" /> Nouvel article
        </button>
      </div>

      {loading ? (
        <p className="text-charcoal-400">Chargement...</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-charcoal-100 bg-white shadow-soft">
          <table className="w-full text-sm">
            <thead className="bg-charcoal-50 text-charcoal-500 text-left">
              <tr>
                <th className="px-5 py-3 font-medium">Article</th>
                <th className="px-5 py-3 font-medium">Stock</th>
                <th className="px-5 py-3 font-medium">Seuil d'alerte</th>
                <th className="px-5 py-3 font-medium">Coût / unité</th>
                <th className="px-5 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal-100">
              {items.map((item) => {
                const low = item.quantityInStock <= item.alertThreshold;
                return (
                  <tr key={item.id} className={low ? 'bg-red-50/40' : ''}>
                    <td className="px-5 py-3 font-medium text-charcoal-900 flex items-center gap-2">
                      {low && <AlertTriangle className="w-4 h-4 text-red-500" />}
                      {item.name}
                    </td>
                    <td className="px-5 py-3 text-charcoal-700">{item.quantityInStock} {item.unit}</td>
                    <td className="px-5 py-3 text-charcoal-500">{item.alertThreshold} {item.unit}</td>
                    <td className="px-5 py-3 text-charcoal-700">{item.costPerUnit} DA</td>
                    <td className="px-5 py-3 text-right flex justify-end gap-2">
                      <button onClick={() => setRestockTarget(item)} className="p-2 rounded-lg hover:bg-emerald-50 text-charcoal-500 hover:text-emerald-600" title="Réapprovisionner">
                        <PackagePlus className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(item.id)} className="p-2 rounded-lg hover:bg-red-50 text-charcoal-500 hover:text-red-600">
                        <X className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-sm">
            <div className="flex items-center justify-between p-6 border-b border-charcoal-100">
              <h2 className="font-semibold text-lg text-charcoal-900">Nouvel article</h2>
              <button onClick={() => setShowForm(false)} className="text-charcoal-400 hover:text-charcoal-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="text-sm font-medium text-charcoal-700">Nom *</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-lg border border-charcoal-200" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-charcoal-700">Unité</label>
                  <select value={form.unit} onChange={(e) => setForm({ ...form, unit: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-lg border border-charcoal-200">
                    {['kg', 'L', 'unité'].map((u) => <option key={u} value={u}>{u}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-charcoal-700">Stock initial</label>
                  <input type="number" step="0.01" value={form.quantityInStock} onChange={(e) => setForm({ ...form, quantityInStock: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-lg border border-charcoal-200" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-sm font-medium text-charcoal-700">Seuil d'alerte</label>
                  <input type="number" step="0.01" value={form.alertThreshold} onChange={(e) => setForm({ ...form, alertThreshold: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-lg border border-charcoal-200" />
                </div>
                <div>
                  <label className="text-sm font-medium text-charcoal-700">Coût / unité (DA)</label>
                  <input type="number" step="0.01" value={form.costPerUnit} onChange={(e) => setForm({ ...form, costPerUnit: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-lg border border-charcoal-200" />
                </div>
              </div>
              {error && <p className="text-red-600 text-sm">{error}</p>}
              <button type="submit" className="w-full py-2.5 rounded-lg bg-ember-600 hover:bg-ember-700 text-white font-semibold">Créer</button>
            </form>
          </div>
        </div>
      )}

      {restockTarget && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-xs">
            <div className="flex items-center justify-between p-6 border-b border-charcoal-100">
              <h2 className="font-semibold text-lg text-charcoal-900">Réapprovisionner</h2>
              <button onClick={() => setRestockTarget(null)} className="text-charcoal-400 hover:text-charcoal-600"><X className="w-5 h-5" /></button>
            </div>
            <form onSubmit={handleRestock} className="p-6 space-y-4">
              <p className="text-sm text-charcoal-600">{restockTarget.name} — stock actuel : {restockTarget.quantityInStock} {restockTarget.unit}</p>
              <div>
                <label className="text-sm font-medium text-charcoal-700">Quantité à ajouter *</label>
                <input required type="number" step="0.01" value={restockAmount} onChange={(e) => setRestockAmount(e.target.value)} className="mt-1 w-full px-3 py-2 rounded-lg border border-charcoal-200" />
              </div>
              <button type="submit" className="w-full py-2.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-semibold">Confirmer</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
