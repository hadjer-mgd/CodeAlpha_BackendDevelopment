import { useState } from 'react';
import { CalendarCheck, Search, CheckCircle2 } from 'lucide-react';
import api from '../api/axios';

export default function Reservations() {
  const [form, setForm] = useState({
    customerName: '', customerPhone: '', customerEmail: '',
    partySize: 2, reservationDate: '', reservationTime: '19:00', notes: '',
  });
  const [availability, setAvailability] = useState(null);
  const [checking, setChecking] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  const update = (field, value) => setForm((f) => ({ ...f, [field]: value }));

  const checkAvailability = async () => {
    if (!form.reservationDate || !form.reservationTime) {
      setError('Veuillez choisir une date et une heure.');
      return;
    }
    setError('');
    setChecking(true);
    setAvailability(null);
    try {
      const res = await api.get('/tables/availability', {
        params: { date: form.reservationDate, time: form.reservationTime, partySize: form.partySize },
      });
      setAvailability(res.data);
    } catch (err) {
      setError("Impossible de vérifier la disponibilité.");
    } finally {
      setChecking(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!form.customerName || !form.customerPhone || !form.reservationDate || !form.reservationTime) {
      setError('Merci de remplir tous les champs obligatoires.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post('/reservations', form);
      setResult(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Une erreur est survenue lors de la réservation.");
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <div className="max-w-xl mx-auto px-6 py-20 text-center animate-fade-in">
        <CheckCircle2 className="w-16 h-16 text-emerald-500 mx-auto mb-6" />
        <h1 className="font-display text-3xl font-bold text-charcoal-900 mb-2">Réservation confirmée !</h1>
        <p className="text-charcoal-500 mb-1">
          Table n°{result.table?.number} — {result.reservationDate} à {result.reservationTime}
        </p>
        <p className="text-charcoal-500">Pour {result.partySize} personne(s)</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-12 animate-fade-in">
      <div className="mb-10 text-center">
        <p className="uppercase tracking-[0.3em] text-ember-600 text-xs font-semibold mb-3">Réservation</p>
        <h1 className="font-display text-4xl font-bold text-charcoal-900">Réservez votre table</h1>
      </div>

      <form onSubmit={handleSubmit} className="p-8 rounded-2xl border border-charcoal-100 bg-white shadow-soft space-y-5">
        <div className="grid sm:grid-cols-2 gap-4">
          <Field label="Nom complet *">
            <input required value={form.customerName} onChange={(e) => update('customerName', e.target.value)} className="input" />
          </Field>
          <Field label="Téléphone *">
            <input required value={form.customerPhone} onChange={(e) => update('customerPhone', e.target.value)} className="input" />
          </Field>
        </div>

        <Field label="Email (optionnel)">
          <input type="email" value={form.customerEmail} onChange={(e) => update('customerEmail', e.target.value)} className="input" />
        </Field>

        <div className="grid sm:grid-cols-3 gap-4">
          <Field label="Date *">
            <input type="date" required value={form.reservationDate} onChange={(e) => update('reservationDate', e.target.value)} className="input" />
          </Field>
          <Field label="Heure *">
            <input type="time" required value={form.reservationTime} onChange={(e) => update('reservationTime', e.target.value)} className="input" />
          </Field>
          <Field label="Personnes *">
            <input type="number" min={1} required value={form.partySize} onChange={(e) => update('partySize', Number(e.target.value))} className="input" />
          </Field>
        </div>

        <button
          type="button"
          onClick={checkAvailability}
          disabled={checking}
          className="flex items-center gap-2 text-sm font-semibold text-ember-700 hover:text-ember-800"
        >
          <Search className="w-4 h-4" />
          {checking ? 'Vérification...' : 'Vérifier la disponibilité'}
        </button>

        {availability && (
          <div className={`p-3 rounded-lg text-sm border ${availability.totalAvailable > 0 ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-red-50 border-red-200 text-red-800'}`}>
            {availability.totalAvailable > 0
              ? `${availability.totalAvailable} table(s) disponible(s) pour ce créneau.`
              : 'Aucune table disponible pour ce créneau. Essayez un autre horaire.'}
          </div>
        )}

        <Field label="Notes (optionnel)">
          <textarea rows={2} value={form.notes} onChange={(e) => update('notes', e.target.value)} className="input" placeholder="Anniversaire, chaise bébé, allergies..." />
        </Field>

        {error && <p className="text-red-600 text-sm">{error}</p>}

        <button
          type="submit"
          disabled={submitting}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-full bg-ember-600 hover:bg-ember-700 disabled:opacity-60 text-white font-semibold transition-colors"
        >
          <CalendarCheck className="w-5 h-5" />
          {submitting ? 'Envoi en cours...' : 'Confirmer la réservation'}
        </button>
      </form>

      <style>{`.input { margin-top: 0.25rem; width: 100%; padding: 0.5rem 0.75rem; border-radius: 0.5rem; border: 1px solid #e5e5e8; }
      .input:focus { outline: none; box-shadow: 0 0 0 2px #f97316; }`}</style>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <label className="block">
      <span className="text-sm font-medium text-charcoal-700">{label}</span>
      {children}
    </label>
  );
}
