import { useEffect, useState } from 'react';
import { RefreshCw } from 'lucide-react';
import api from '../../api/axios';
import StatusBadge from '../../components/StatusBadge';

const STATUS_FLOW = ['en_attente', 'confirmée', 'en_préparation', 'prête', 'servie'];
const ALL_STATUSES = [...STATUS_FLOW, 'annulée'];

export default function OrdersManager() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('');

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const params = {};
      if (filterStatus) params.status = filterStatus;
      const res = await api.get('/orders', { params });
      setOrders(res.data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, [filterStatus]);

  const nextStatus = (current) => {
    const idx = STATUS_FLOW.indexOf(current);
    if (idx === -1 || idx === STATUS_FLOW.length - 1) return null;
    return STATUS_FLOW[idx + 1];
  };

  const updateStatus = async (orderId, status) => {
    await api.patch(`/orders/${orderId}/status`, { status });
    fetchOrders();
  };

  const togglePayment = async (order) => {
    await api.patch(`/orders/${order.id}/payment`, {
      paymentStatus: order.paymentStatus === 'payé' ? 'non_payé' : 'payé',
    });
    fetchOrders();
  };

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-charcoal-900">Commandes</h1>
          <p className="text-charcoal-500">Gérez le flux des commandes en temps réel.</p>
        </div>
        <button onClick={fetchOrders} className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-charcoal-200 hover:border-charcoal-400 text-sm font-medium">
          <RefreshCw className="w-4 h-4" /> Actualiser
        </button>
      </div>

      <div className="flex flex-wrap gap-2 mb-6">
        <FilterChip active={filterStatus === ''} onClick={() => setFilterStatus('')} label="Toutes" />
        {ALL_STATUSES.map((s) => (
          <FilterChip key={s} active={filterStatus === s} onClick={() => setFilterStatus(s)} label={s.replace('_', ' ')} />
        ))}
      </div>

      {loading ? (
        <p className="text-charcoal-400">Chargement...</p>
      ) : orders.length === 0 ? (
        <p className="text-charcoal-400">Aucune commande trouvée.</p>
      ) : (
        <div className="space-y-3">
          {orders.map((order) => {
            const next = nextStatus(order.status);
            return (
              <div key={order.id} className="p-5 rounded-2xl border border-charcoal-100 bg-white shadow-soft">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div>
                    <p className="font-semibold text-charcoal-900">
                      {order.orderNumber} — {order.customerName || 'Client'}
                    </p>
                    <p className="text-xs text-charcoal-500">
                      {order.orderType.replace('_', ' ')}
                      {order.table ? ` · Table n°${order.table.number}` : ''} · {new Date(order.createdAt).toLocaleString('fr-FR')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <StatusBadge status={order.status} />
                    <button
                      onClick={() => togglePayment(order)}
                      className="focus:outline-none"
                      title="Basculer le statut de paiement"
                    >
                      <StatusBadge status={order.paymentStatus} />
                    </button>
                  </div>
                </div>

                <div className="border-t border-charcoal-100 pt-3 space-y-1">
                  {order.items?.map((item) => (
                    <div key={item.id} className="flex justify-between text-sm text-charcoal-600">
                      <span>{item.quantity} × {item.MenuItem?.name}</span>
                      <span>{item.subtotal} DA</span>
                    </div>
                  ))}
                </div>

                <div className="flex items-center justify-between mt-4">
                  <span className="font-bold text-charcoal-900">Total : {order.totalAmount} DA</span>
                  <div className="flex gap-2">
                    {order.status !== 'annulée' && order.status !== 'servie' && (
                      <button
                        onClick={() => updateStatus(order.id, 'annulée')}
                        className="px-3 py-1.5 rounded-full text-xs font-semibold border border-red-200 text-red-700 hover:bg-red-50"
                      >
                        Annuler
                      </button>
                    )}
                    {next && (
                      <button
                        onClick={() => updateStatus(order.id, next)}
                        className="px-3 py-1.5 rounded-full text-xs font-semibold bg-charcoal-900 hover:bg-charcoal-800 text-white"
                      >
                        Passer à « {next.replace('_', ' ')} »
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function FilterChip({ active, onClick, label }) {
  return (
    <button
      onClick={onClick}
      className={`px-3 py-1.5 rounded-full text-xs font-semibold capitalize border transition-colors ${
        active ? 'bg-charcoal-900 text-white border-charcoal-900' : 'bg-white text-charcoal-600 border-charcoal-200 hover:border-charcoal-400'
      }`}
    >
      {label}
    </button>
  );
}
