import { useEffect, useState } from 'react';
import { Plus, Check, Clock } from 'lucide-react';
import api from '../api/axios';
import { useCart } from '../context/CartContext';

const CATEGORIES = [
  { value: '', label: 'Tout' },
  { value: 'entrée', label: 'Entrées' },
  { value: 'plat', label: 'Plats' },
  { value: 'accompagnement', label: 'Accompagnements' },
  { value: 'dessert', label: 'Desserts' },
  { value: 'boisson', label: 'Boissons' },
];

export default function Menu() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [category, setCategory] = useState('');
  const [error, setError] = useState('');
  const { addItem } = useCart();
  const [justAdded, setJustAdded] = useState(null);

  useEffect(() => {
    fetchMenu();
  }, [category]);

  const fetchMenu = async () => {
    setLoading(true);
    setError('');
    try {
      const params = { onlyAvailable: 'true' };
      if (category) params.category = category;
      const res = await api.get('/menu', { params });
      setItems(res.data);
    } catch (err) {
      setError("Impossible de charger le menu. Vérifiez que le serveur backend est démarré.");
    } finally {
      setLoading(false);
    }
  };

  const handleAdd = (item) => {
    addItem(item);
    setJustAdded(item.id);
    setTimeout(() => setJustAdded(null), 1200);
  };

  return (
    <div className="max-w-6xl mx-auto px-6 py-12 animate-fade-in">
      <div className="mb-10 text-center">
        <p className="uppercase tracking-[0.3em] text-ember-600 text-xs font-semibold mb-3">Notre carte</p>
        <h1 className="font-display text-4xl font-bold text-charcoal-900">Le Menu</h1>
      </div>

      <div className="flex flex-wrap gap-2 justify-center mb-10">
        {CATEGORIES.map((c) => (
          <button
            key={c.value}
            onClick={() => setCategory(c.value)}
            className={`px-4 py-2 rounded-full text-sm font-medium border transition-colors ${
              category === c.value
                ? 'bg-charcoal-900 text-white border-charcoal-900'
                : 'bg-white text-charcoal-600 border-charcoal-200 hover:border-charcoal-400'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {error && (
        <div className="max-w-lg mx-auto p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm text-center mb-8">
          {error}
        </div>
      )}

      {loading ? (
        <div className="text-center text-charcoal-400 py-20">Chargement du menu...</div>
      ) : items.length === 0 ? (
        <div className="text-center text-charcoal-400 py-20">Aucun plat disponible dans cette catégorie.</div>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {items.map((item) => (
            <div key={item.id} className="group rounded-2xl border border-charcoal-100 bg-white shadow-soft overflow-hidden flex flex-col">
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex items-start justify-between gap-2 mb-2">
                  <h3 className="font-display text-lg font-semibold text-charcoal-900">{item.name}</h3>
                  <span className="text-ember-600 font-bold whitespace-nowrap">{item.price} DA</span>
                </div>
                <p className="text-charcoal-500 text-sm flex-1">{item.description}</p>
                <div className="flex items-center justify-between mt-4">
                  <span className="flex items-center gap-1 text-xs text-charcoal-400">
                    <Clock className="w-3.5 h-3.5" /> {item.prepTimeMinutes} min
                  </span>
                  <button
                    onClick={() => handleAdd(item)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold transition-colors ${
                      justAdded === item.id
                        ? 'bg-emerald-600 text-white'
                        : 'bg-ember-600 hover:bg-ember-700 text-white'
                    }`}
                  >
                    {justAdded === item.id ? <Check className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    {justAdded === item.id ? 'Ajouté' : 'Ajouter'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
