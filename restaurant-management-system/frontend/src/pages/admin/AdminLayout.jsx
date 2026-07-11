import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, ClipboardList, UtensilsCrossed, Table2,
  CalendarDays, PackageSearch, BarChart3, LogOut, ChefHat, Users,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const BASE_NAV_ITEMS = [
  { to: '/admin', label: 'Tableau de bord', icon: LayoutDashboard, end: true },
  { to: '/admin/commandes', label: 'Commandes', icon: ClipboardList },
  { to: '/admin/menu', label: 'Menu', icon: UtensilsCrossed },
  { to: '/admin/tables', label: 'Tables', icon: Table2 },
  { to: '/admin/reservations', label: 'Réservations', icon: CalendarDays },
  { to: '/admin/inventaire', label: 'Inventaire', icon: PackageSearch },
  { to: '/admin/rapports', label: 'Rapports', icon: BarChart3 },
];

const ADMIN_ONLY_NAV_ITEMS = [
  { to: '/admin/comptes', label: 'Comptes & accès', icon: Users },
];

export default function AdminLayout() {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();
  const NAV_ITEMS = admin?.role === 'admin' ? [...BASE_NAV_ITEMS, ...ADMIN_ONLY_NAV_ITEMS] : BASE_NAV_ITEMS;

  const handleLogout = () => {
    logout();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-charcoal-50 flex">
      <aside className="w-64 bg-charcoal-950 text-white flex flex-col shrink-0">
        <div className="h-16 flex items-center gap-2 px-6 border-b border-charcoal-800 font-display text-lg">
          <ChefHat className="w-5 h-5 text-ember-500" />
          The Boat
        </div>

        <nav className="flex-1 py-4 px-3 space-y-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  isActive ? 'bg-ember-600 text-white' : 'text-charcoal-300 hover:bg-charcoal-800 hover:text-white'
                }`
              }
            >
              <Icon className="w-4 h-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-charcoal-800">
          <div className="mb-3 px-1">
            <p className="text-sm font-medium text-white">{admin?.name}</p>
            <p className="text-xs text-charcoal-400 capitalize">{admin?.role}</p>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium text-charcoal-300 hover:bg-charcoal-800 hover:text-white transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Déconnexion
          </button>
        </div>
      </aside>

      <main className="flex-1 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  );
}
