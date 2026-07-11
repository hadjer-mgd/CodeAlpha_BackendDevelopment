const STYLES = {
  // commandes
  en_attente: 'bg-amber-100 text-amber-800 border-amber-200',
  confirmée: 'bg-blue-100 text-blue-800 border-blue-200',
  'en_préparation': 'bg-orange-100 text-orange-800 border-orange-200',
  prête: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  servie: 'bg-charcoal-100 text-charcoal-700 border-charcoal-200',
  annulée: 'bg-red-100 text-red-800 border-red-200',
  // tables
  libre: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  occupée: 'bg-red-100 text-red-800 border-red-200',
  réservée: 'bg-amber-100 text-amber-800 border-amber-200',
  hors_service: 'bg-charcoal-200 text-charcoal-600 border-charcoal-300',
  // réservations
  terminée: 'bg-charcoal-100 text-charcoal-700 border-charcoal-200',
  // paiement
  payé: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  non_payé: 'bg-red-100 text-red-800 border-red-200',
  // stock
  rupture: 'bg-red-100 text-red-800 border-red-200',
  faible: 'bg-amber-100 text-amber-800 border-amber-200',
};

export default function StatusBadge({ status }) {
  const style = STYLES[status] || 'bg-charcoal-100 text-charcoal-700 border-charcoal-200';
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold border capitalize ${style}`}>
      {status?.replace(/_/g, ' ')}
    </span>
  );
}
