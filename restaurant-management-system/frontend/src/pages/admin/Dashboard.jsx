import { useEffect, useState } from 'react';
import { DollarSign, ClipboardList, Clock, AlertTriangle } from 'lucide-react';
import api from '../../api/axios';

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/reports/dashboard').then((res) => setSummary(res.data)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="p-8">
      <h1 className="font-display text-2xl font-bold text-charcoal-900 mb-1">Tableau de bord</h1>
      <p className="text-charcoal-500 mb-8">Vue d'ensemble de l'activité du jour.</p>

      {loading ? (
        <p className="text-charcoal-400">Chargement...</p>
      ) : (
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <Card
            icon={<DollarSign className="w-5 h-5" />}
            label="Chiffre d'affaires (aujourd'hui)"
            value={`${summary?.todayRevenue ?? 0} DA`}
            color="bg-emerald-50 text-emerald-700"
          />
          <Card
            icon={<ClipboardList className="w-5 h-5" />}
            label="Commandes (aujourd'hui)"
            value={summary?.todayOrdersCount ?? 0}
            color="bg-blue-50 text-blue-700"
          />
          <Card
            icon={<Clock className="w-5 h-5" />}
            label="Commandes en cours"
            value={summary?.pendingOrders ?? 0}
            color="bg-amber-50 text-amber-700"
          />
          <Card
            icon={<AlertTriangle className="w-5 h-5" />}
            label="Alertes de stock"
            value={summary?.lowStockCount ?? 0}
            color="bg-red-50 text-red-700"
          />
        </div>
      )}
    </div>
  );
}

function Card({ icon, label, value, color }) {
  return (
    <div className="p-6 rounded-2xl border border-charcoal-100 bg-white shadow-soft">
      <div className={`inline-flex p-2.5 rounded-xl mb-4 ${color}`}>{icon}</div>
      <p className="text-2xl font-bold text-charcoal-900">{value}</p>
      <p className="text-charcoal-500 text-sm mt-1">{label}</p>
    </div>
  );
}
