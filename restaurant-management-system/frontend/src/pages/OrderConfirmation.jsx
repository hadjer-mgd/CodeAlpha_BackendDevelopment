import { useLocation, Link, Navigate } from 'react-router-dom';
import { CheckCircle2 } from 'lucide-react';
import StatusBadge from '../components/StatusBadge';

export default function OrderConfirmation() {
  const { state } = useLocation();
  const order = state?.order;

  if (!order) return <Navigate to="/menu" replace />;

  return (
    <div className="max-w-xl mx-auto px-6 py-16 animate-fade-in text-center">
      <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-6" />
      <h1 className="font-display text-3xl font-bold text-charcoal-900 mb-2">Commande confirmée !</h1>
      <p className="text-charcoal-500 mb-8">
        Numéro de commande : <span className="font-semibold text-charcoal-900">{order.orderNumber}</span>
      </p>

      <div className="text-left p-6 rounded-2xl border border-charcoal-100 bg-white shadow-soft mb-8">
        <div className="flex items-center justify-between mb-4">
          <span className="text-charcoal-500 text-sm">Statut</span>
          <StatusBadge status={order.status} />
        </div>
        <div className="space-y-2">
          {order.items?.map((item) => (
            <div key={item.id} className="flex justify-between text-sm">
              <span className="text-charcoal-700">{item.quantity} × {item.MenuItem?.name}</span>
              <span className="font-medium text-charcoal-900">{item.subtotal} DA</span>
            </div>
          ))}
        </div>
        <div className="border-t border-charcoal-100 mt-4 pt-4 flex justify-between font-bold text-charcoal-900">
          <span>Total</span>
          <span>{order.totalAmount} DA</span>
        </div>
      </div>

      <Link to="/menu" className="inline-block px-6 py-3 rounded-full bg-charcoal-900 hover:bg-charcoal-800 text-white font-semibold transition-colors">
        Retour au menu
      </Link>
    </div>
  );
}
