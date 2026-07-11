import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, X } from 'lucide-react';
import api from '../../api/axios';

const CATEGORIES = ['entrée', 'plat', 'dessert', 'boisson', 'accompagnement'];

const emptyForm = {
  name: '', description: '', category: 'plat', price: '', prepTimeMinutes: 15,
  isAvailable: true, ingredients: [],
};

export default function MenuManager() {
  const [items, setItems] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const fetchAll = async () => {
    setLoading(true);
    try {
      const [menuRes, invRes] = await Promise.all([api.get('/menu'), api.get('/inventory')]);
      setItems(menuRes.data);
      setInventory(invRes.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAll();
  }, []);

  const openCreate = () => {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
    setError('');
  };

  const openEdit = (item) => {
    setForm({
      name: item.name,
      description: item.description || '',
      category: item.category,
      price: item.price,
      prepTimeMinutes: item.prepTimeMinutes,
      isAvailable: item.isAvailable,
      ingredients: (item.ingredients || []).map((ing) => ({
        inventoryItemId: ing.id,
        quantityUsed: ing.RecipeIngredient?.quantityUsed || 1,
      })),
    });
    setEditingId(item.id);
    setShowForm(true);
    setError('');
  };

  const addIngredientRow = () => {
    setForm((f) => ({
      ...f,
      ingredients: [...f.ingredients, { inventoryItemId: inventory[0]?.id || '', quantityUsed: 0.1 }],
    }));
  };

  const updateIngredientRow = (idx, field, value) => {
    setForm((f) => {
      const next = [...f.ingredients];
      next[idx] = { ...next[idx], [field]: value };
      return { ...f, ingredients: next };
    });
  };

  const removeIngredientRow = (idx) => {
    setForm((f) => ({ ...f, ingredients: f.ingredients.filter((_, i) => i !== idx) }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = {
        ...form,
        price: Number(form.price),
        prepTimeMinutes: Number(form.prepTimeMinutes),
        ingredients: form.ingredients
          .filter((i) => i.inventoryItemId)
          .map((i) => ({ inventoryItemId: Number(i.inventoryItemId), quantityUsed: Number(i.quantityUsed) })),
      };
      if (editingId) {
        await api.put(`/menu/${editingId}`, payload);
      } else {
        await api.post('/menu', payload);
      }
      setShowForm(false);
      fetchAll();
    } catch (err) {
      setError(err.response?.data?.message || "Erreur lors de l'enregistrement.");
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce plat du menu ?')) return;
    await api.delete(`/menu/${id}`);
    fetchAll();
  };

  const toggleAvailability = async (item) => {
    await api.put(`/menu/${item.id}`, { ...item, isAvailable: !item.isAvailable });
    fetchAll();
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-charcoal-900">Gestion du menu</h1>
          <p className="text-charcoal-500">Ajoutez, modifiez ou retirez des plats de la carte.</p>
        </div>
        <button onClick={openCreate} className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-ember-600 hover:bg-ember-700 text-white text-sm font-semibold">
          <Plus className="w-4 h-4" /> Nouveau plat
        </button>
      </div>

      {loading ? (
        <p className="text-charcoal-400">Chargement...</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item) => (
            <div key={item.id} className="p-5 rounded-2xl border border-charcoal-100 bg-white shadow-soft">
              <div className="flex items-start justify-between mb-2">
                <h3 className="font-semibold text-charcoal-900">{item.name}</h3>
                <span className="text-ember-600 font-bold whitespace-nowrap">{item.price} DA</span>
              </div>
              <p className="text-charcoal-500 text-sm mb-3 line-clamp-2">{item.description}</p>
              <p className="text-xs text-charcoal-400 capitalize mb-4">{item.category} · {item.prepTimeMinutes} min</p>

              <div className="flex items-center justify-between">
                <button
                  onClick={() => toggleAvailability(item)}
                  className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                    item.isAvailable ? 'bg-emerald-100 text-emerald-800 border-emerald-200' : 'bg-charcoal-100 text-charcoal-600 border-charcoal-200'
                  }`}
                >
                  {item.isAvailable ? 'Disponible' : 'Indisponible'}
                </button>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(item)} className="p-2 rounded-lg hover:bg-charcoal-50 text-charcoal-500">
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button onClick={() => handleDelete(item.id)} className="p-2 rounded-lg hover:bg-red-50 text-charcoal-500 hover:text-red-600">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-charcoal-100">
              <h2 className="font-semibold text-lg text-charcoal-900">{editingId ? 'Modifier le plat' : 'Nouveau plat'}</h2>
              <button onClick={() => setShowForm(false)} className="text-charcoal-400 hover:text-charcoal-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="text-sm font-medium text-charcoal-700">Nom *</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-lg border border-charcoal-200 focus:outline-none focus:ring-2 focus:ring-ember-500" />
              </div>
              <div>
                <label className="text-sm font-medium text-charcoal-700">Description</label>
                <textarea rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-lg border border-charcoal-200 focus:outline-none focus:ring-2 focus:ring-ember-500" />
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-sm font-medium text-charcoal-700">Catégorie</label>
                  <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-lg border border-charcoal-200 focus:outline-none focus:ring-2 focus:ring-ember-500">
                    {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium text-charcoal-700">Prix (DA) *</label>
                  <input required type="number" step="0.01" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-lg border border-charcoal-200 focus:outline-none focus:ring-2 focus:ring-ember-500" />
                </div>
                <div>
                  <label className="text-sm font-medium text-charcoal-700">Préparation (min)</label>
                  <input type="number" value={form.prepTimeMinutes} onChange={(e) => setForm({ ...form, prepTimeMinutes: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-lg border border-charcoal-200 focus:outline-none focus:ring-2 focus:ring-ember-500" />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-sm font-medium text-charcoal-700">Ingrédients (déduction stock automatique)</label>
                  <button type="button" onClick={addIngredientRow} className="text-xs font-semibold text-ember-700 hover:text-ember-800">
                    + Ajouter
                  </button>
                </div>
                <div className="space-y-2">
                  {form.ingredients.map((ing, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <select
                        value={ing.inventoryItemId}
                        onChange={(e) => updateIngredientRow(idx, 'inventoryItemId', e.target.value)}
                        className="flex-1 px-2 py-1.5 rounded-lg border border-charcoal-200 text-sm"
                      >
                        {inventory.map((inv) => (
                          <option key={inv.id} value={inv.id}>{inv.name} ({inv.unit})</option>
                        ))}
                      </select>
                      <input
                        type="number"
                        step="0.01"
                        value={ing.quantityUsed}
                        onChange={(e) => updateIngredientRow(idx, 'quantityUsed', e.target.value)}
                        className="w-24 px-2 py-1.5 rounded-lg border border-charcoal-200 text-sm"
                        placeholder="Qté"
                      />
                      <button type="button" onClick={() => removeIngredientRow(idx)} className="text-charcoal-400 hover:text-red-600">
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                  {form.ingredients.length === 0 && <p className="text-xs text-charcoal-400">Aucun ingrédient lié (pas de déduction de stock).</p>}
                </div>
              </div>

              {error && <p className="text-red-600 text-sm">{error}</p>}

              <div className="flex gap-3 pt-2">
                <button type="button" onClick={() => setShowForm(false)} className="flex-1 py-2.5 rounded-lg border border-charcoal-200 font-semibold text-charcoal-700 hover:bg-charcoal-50">
                  Annuler
                </button>
                <button type="submit" className="flex-1 py-2.5 rounded-lg bg-ember-600 hover:bg-ember-700 text-white font-semibold">
                  {editingId ? 'Enregistrer' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
