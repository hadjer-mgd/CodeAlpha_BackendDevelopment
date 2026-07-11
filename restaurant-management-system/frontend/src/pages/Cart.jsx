import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import api from '../api/axios';

export default function Cart() {
  const { items, updateQuantity, removeItem, total, clearCart } = useCart();
  const navigate = useNavigate();

  const [customerName, setCustomerName] = useState('');
  const [orderType, setOrderType] = useState('sur_place');
  const [tableNumber, setTableNumber] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (items.length === 0) return;
    setSubmitting(true);
    try {
      let tableId = null;
      if (orderType === 'sur_place' && tableNumber) {
        const tablesRes = await api.get('/tables');
        const table = tablesRes.data.find((t) => String(t.number) === String(tableNumber));
        if (!table) {
          setError(`Table n°${tableNumber} introuvable.`);
          setSubmitting(false);
          return;
        }
        tableId = table.id;
      }

      const payload = {
        customerName: customerName || 'Client',
        orderType,
        tableId,
        notes,
        items: items.map((i) => ({ menuItemId: i.menuItem.id, quantity: i.quantity })),
      };

      const res = await api.post('/orders', payload);
      clearCart();
      navigate('/confirmation', { state: { order: res.data } });
    } catch (err) {
      setError(err.response?.data?.message || "Une erreur est survenue lors de la commande.");
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-24 text-center animate-fade-in">
        <ShoppingBag className="w-14 h-14 text-charcoal-300 mx-auto mb-6" />
        <h2 className="font-display text-2xl font-semibold text-charcoal-900 mb-2">Votre panier est vide</h2>
        <p className="text-charcoal-500 mb-8">Ajoutez des plats depuis notre menu pour passer commande.</p>
        <a href="/menu" className="inline-block px-6 py-3 rounded-full bg-ember-600 hover:bg-ember-700 text-white font-semibold transition-colors">
          Voir le menu
        </a>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-12 animate-fade-in">
      <h1 className="font-display text-3xl font-bold text-charcoal-900 mb-8">Votre commande</h1>

      <div className="grid lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-3">
          {items.map(({ menuItem, quantity }) => (
            <div key={menuItem.id} className="flex items-center gap-4 p-4 rounded-xl border border-charcoal-100 bg-white shadow-soft">
              <div className="flex-1">
                <h3 className="font-semibold text-charcoal-900">{menuItem.name}</h3>
                <p className="text-charcoal-500 text-sm">{menuItem.price} DA / unité</p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateQuantity(menuItem.id, quantity - 1)}
                  className="w-8 h-8 rounded-full border border-charcoal-200 flex items-center justify-center hover:bg-charcoal-50"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-6 text-center font-semibold">{quantity}</span>
                <button
                  onClick={() => updateQuantity(menuItem.id, quantity + 1)}
                  className="w-8 h-8 rounded-full border border-charcoal-200 flex items-center justify-center hover:bg-charcoal-50"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
              <span className="w-20 text-right font-bold text-charcoal-900">{menuItem.price * quantity} DA</span>
              <button onClick={() => removeItem(menuItem.id)} className="text-charcoal-300 hover:text-red-600">
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="p-6 rounded-2xl border border-charcoal-100 bg-white shadow-soft space-y-4 h-fit">
          <h2 className="font-semibold text-charcoal-900 text-lg">Finaliser la commande</h2>

          <div className="flex items-center justify-between text-charcoal-700">
            <span>Total</span>
            <span className="text-xl font-bold text-ember-600">{total} DA</span>
          </div>

          <div>
            <label className="text-sm font-medium text-charcoal-700">Votre nom</label>
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-charcoal-200 focus:outline-none focus:ring-2 focus:ring-ember-500"
              placeholder="Ex : Karim"
            />
          </div>

          <div>
            <label className="text-sm font-medium text-charcoal-700">Type de commande</label>
            <select
              value={orderType}
              onChange={(e) => setOrderType(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-charcoal-200 focus:outline-none focus:ring-2 focus:ring-ember-500"
            >
              <option value="sur_place">Sur place</option>
              <option value="a_emporter">À emporter</option>
              <option value="livraison">Livraison</option>
            </select>
          </div>

          {orderType === 'sur_place' && (
            <div>
              <label className="text-sm font-medium text-charcoal-700">Numéro de table (optionnel)</label>
              <input
                type="number"
                value={tableNumber}
                onChange={(e) => setTableNumber(e.target.value)}
                className="mt-1 w-full px-3 py-2 rounded-lg border border-charcoal-200 focus:outline-none focus:ring-2 focus:ring-ember-500"
                placeholder="Ex : 3"
              />
            </div>
          )}

          <div>
            <label className="text-sm font-medium text-charcoal-700">Notes (optionnel)</label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              rows={2}
              className="mt-1 w-full px-3 py-2 rounded-lg border border-charcoal-200 focus:outline-none focus:ring-2 focus:ring-ember-500"
              placeholder="Allergies, préférences..."
            />
          </div>

          {error && <p className="text-red-600 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-full bg-ember-600 hover:bg-ember-700 disabled:opacity-60 text-white font-semibold transition-colors"
          >
            {submitting ? 'Envoi en cours...' : 'Confirmer la commande'}
          </button>
        </form>
      </div>
    </div>
  );
}
