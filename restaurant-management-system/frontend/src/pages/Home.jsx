import { Link } from 'react-router-dom';
import { UtensilsCrossed, CalendarCheck, Clock, MapPin } from 'lucide-react';

export default function Home() {
  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="relative bg-charcoal-950 text-white overflow-hidden">
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(circle_at_20%_20%,#f97316,transparent_35%),radial-gradient(circle_at_80%_60%,#f97316,transparent_35%)]" />
        <div className="relative max-w-6xl mx-auto px-6 py-24 sm:py-32 text-center">
          <p className="uppercase tracking-[0.3em] text-ember-500 text-xs font-semibold mb-4">
            Restaurant &amp; Traiteur
          </p>
          <h1 className="font-display text-4xl sm:text-6xl font-bold mb-6 leading-tight">
            Une cuisine authentique,<br />servie avec passion
          </h1>
          <p className="text-charcoal-300 max-w-xl mx-auto mb-10 text-lg">
            Découvrez notre menu, réservez votre table ou commandez en ligne en quelques clics.
          </p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link
              to="/menu"
              className="px-6 py-3 rounded-full bg-ember-600 hover:bg-ember-700 font-semibold transition-colors shadow-soft"
            >
              Voir le menu
            </Link>
            <Link
              to="/reservation"
              className="px-6 py-3 rounded-full bg-white/10 hover:bg-white/20 font-semibold transition-colors border border-white/20"
            >
              Réserver une table
            </Link>
          </div>
        </div>
      </section>

      {/* Infos pratiques */}
      <section className="max-w-6xl mx-auto px-6 py-16 grid sm:grid-cols-3 gap-6">
        <InfoCard icon={<Clock className="w-6 h-6 text-ember-600" />} title="Horaires" text="Tous les jours, 11h00 – 23h00" />
        <InfoCard icon={<MapPin className="w-6 h-6 text-ember-600" />} title="Adresse" text="Alger Centre, Algérie" />
        <InfoCard icon={<CalendarCheck className="w-6 h-6 text-ember-600" />} title="Réservation" text="En ligne, confirmation immédiate" />
      </section>

      {/* CTA menu */}
      <section className="bg-charcoal-50 border-t border-charcoal-100">
        <div className="max-w-6xl mx-auto px-6 py-16 flex flex-col sm:flex-row items-center justify-between gap-8">
          <div>
            <h2 className="font-display text-3xl font-bold text-charcoal-900 mb-2">
              Explorez notre carte
            </h2>
            <p className="text-charcoal-500">
              Des plats préparés avec des ingrédients frais, du choix pour tous les goûts.
            </p>
          </div>
          <Link
            to="/menu"
            className="flex items-center gap-2 px-6 py-3 rounded-full bg-charcoal-900 hover:bg-charcoal-800 text-white font-semibold transition-colors shrink-0"
          >
            <UtensilsCrossed className="w-5 h-5" />
            Commander maintenant
          </Link>
        </div>
      </section>
    </div>
  );
}

function InfoCard({ icon, title, text }) {
  return (
    <div className="flex items-start gap-4 p-6 rounded-2xl border border-charcoal-100 bg-white shadow-soft">
      <div className="p-3 rounded-xl bg-ember-50">{icon}</div>
      <div>
        <h3 className="font-semibold text-charcoal-900">{title}</h3>
        <p className="text-charcoal-500 text-sm mt-1">{text}</p>
      </div>
    </div>
  );
}
