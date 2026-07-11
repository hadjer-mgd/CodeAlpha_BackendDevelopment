import { Link, NavLink } from 'react-router-dom';
import { ChefHat, ShoppingBag, CalendarDays, Shield } from 'lucide-react';
import { useCart } from '../context/CartContext';

const linkClass = ({ isActive }) =>
  `px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
    isActive ? 'bg-ember-600 text-white' : 'text-charcoal-200 hover:text-white hover:bg-charcoal-800'
  }`;

export default function PublicNavbar() {
  const { count } = useCart();

  return (
    <header className="sticky top-0 z-40 bg-charcoal-950/95 backdrop-blur border-b border-charcoal-800">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2 text-white font-display text-xl tracking-wide">
          <ChefHat className="w-6 h-6 text-ember-500" />
          The Boat
        </Link>

        <nav className="hidden sm:flex items-center gap-1">
          <NavLink to="/" end className={linkClass}>Accueil</NavLink>
          <NavLink to="/menu" className={linkClass}>Menu</NavLink>
          <NavLink to="/reservation" className={linkClass}>Réservation</NavLink>
        </nav>

        <div className="flex items-center gap-2">
          <Link
            to="/panier"
            className="relative flex items-center gap-2 px-3 py-2 rounded-lg bg-charcoal-800 hover:bg-charcoal-700 text-white text-sm font-medium transition-colors"
          >
            <ShoppingBag className="w-4 h-4" />
            <span className="hidden sm:inline">Panier</span>
            {count > 0 && (
              <span className="absolute -top-1.5 -right-1.5 bg-ember-600 text-white text-[10px] font-bold rounded-full w-5 h-5 flex items-center justify-center">
                {count}
              </span>
            )}
          </Link>
          <Link
            to="/admin/login"
            className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-lg text-charcoal-300 hover:text-white hover:bg-charcoal-800 text-sm font-medium transition-colors"
          >
            <Shield className="w-4 h-4" />
            Admin
          </Link>
        </div>
      </div>
      <nav className="sm:hidden flex items-center justify-around border-t border-charcoal-800 py-1.5">
        <NavLink to="/" end className={linkClass}>Accueil</NavLink>
        <NavLink to="/menu" className={linkClass}>Menu</NavLink>
        <NavLink to="/reservation" className={linkClass}><CalendarDays className="w-4 h-4" /></NavLink>
        <NavLink to="/admin/login" className={linkClass}><Shield className="w-4 h-4" /></NavLink>
      </nav>
    </header>
  );
}
