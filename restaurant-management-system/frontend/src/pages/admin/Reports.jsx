import { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { AlertTriangle } from 'lucide-react';
import api from '../../api/axios';

export default function Reports() {
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [dailySales, setDailySales] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [rangeData, setRangeData] = useState([]);
  const [loading, setLoading] = useState(true);

  const sevenDaysAgo = () => {
    const d = new Date();
    d.setDate(d.getDate() - 6);
    return d.toISOString().slice(0, 10);
  };

  const fetchData = async () => {
    setLoading(true);
    try {
      const [salesRes, alertsRes, rangeRes] = await Promise.all([
        api.get('/reports/daily-sales', { params: { date } }),
        api.get('/reports/stock-alerts'),
        api.get('/reports/sales-range', { params: { start: sevenDaysAgo(), end: date } }),
      ]);
      setDailySales(salesRes.data);
      setAlerts(alertsRes.data.alerts);
      setRangeData(rangeRes.data.daily);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [date]);

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-charcoal-900">Rapports</h1>
          <p className="text-charcoal-500">Analysez les ventes et surveillez les stocks.</p>
        </div>
        <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="px-3 py-2 rounded-lg border border-charcoal-200 text-sm" />
      </div>

      {loading ? (
        <p className="text-charcoal-400">Chargement...</p>
      ) : (
        <div className="space-y-8">
          <div className="grid sm:grid-cols-3 gap-5">
            <SummaryCard label="Chiffre d'affaires du jour" value={`${dailySales?.totalRevenue ?? 0} DA`} />
            <SummaryCard label="Commandes du jour" value={dailySales?.totalOrders ?? 0} />
            <SummaryCard label="Panier moyen" value={`${dailySales?.averageOrderValue ?? 0} DA`} />
          </div>

          <div className="p-6 rounded-2xl border border-charcoal-100 bg-white shadow-soft">
            <h2 className="font-semibold text-charcoal-900 mb-4">Chiffre d'affaires — 7 derniers jours</h2>
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={rangeData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e5e5e8" />
                <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={(v) => [`${v} DA`, 'Chiffre d\'affaires']} />
                <Bar dataKey="revenue" fill="#ea580c" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="grid lg:grid-cols-2 gap-6">
            <div className="p-6 rounded-2xl border border-charcoal-100 bg-white shadow-soft">
              <h2 className="font-semibold text-charcoal-900 mb-4">Plats les plus vendus (du jour)</h2>
              {dailySales?.topItems?.length ? (
                <div className="space-y-2">
                  {dailySales.topItems.map((item) => (
                    <div key={item.name} className="flex justify-between items-center text-sm border-b border-charcoal-50 pb-2">
                      <span className="text-charcoal-700">{item.name}</span>
                      <span className="text-charcoal-500">{item.quantitySold} vendu(s) · {item.revenue} DA</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-charcoal-400 text-sm">Aucune vente ce jour-là.</p>
              )}
            </div>

            <div className="p-6 rounded-2xl border border-charcoal-100 bg-white shadow-soft">
              <h2 className="font-semibold text-charcoal-900 mb-4 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-red-500" /> Alertes de stock
              </h2>
              {alerts.length ? (
                <div className="space-y-2">
                  {alerts.map((a) => (
                    <div key={a.id} className="flex justify-between items-center text-sm border-b border-charcoal-50 pb-2">
                      <span className="text-charcoal-700">{a.name}</span>
                      <span className={`font-medium ${a.severity === 'rupture' ? 'text-red-600' : 'text-amber-600'}`}>
                        {a.quantityInStock} / {a.alertThreshold} {a.unit}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-charcoal-400 text-sm">Aucune alerte pour le moment.</p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ label, value }) {
  return (
    <div className="p-6 rounded-2xl border border-charcoal-100 bg-white shadow-soft">
      <p className="text-2xl font-bold text-charcoal-900">{value}</p>
      <p className="text-charcoal-500 text-sm mt-1">{label}</p>
    </div>
  );
}
