import { Routes, Route } from 'react-router-dom';
import { CartProvider } from './context/CartContext';
import PublicNavbar from './components/PublicNavbar';
import ProtectedRoute from './components/ProtectedRoute';

import Home from './pages/Home';
import Menu from './pages/Menu';
import Cart from './pages/Cart';
import OrderConfirmation from './pages/OrderConfirmation';
import Reservations from './pages/Reservations';

import AdminLogin from './pages/admin/AdminLogin';
import AdminLayout from './pages/admin/AdminLayout';
import Dashboard from './pages/admin/Dashboard';
import OrdersManager from './pages/admin/OrdersManager';
import MenuManager from './pages/admin/MenuManager';
import TablesManager from './pages/admin/TablesManager';
import ReservationsManager from './pages/admin/ReservationsManager';
import InventoryManager from './pages/admin/InventoryManager';
import Reports from './pages/admin/Reports';
import UsersManager from './pages/admin/UsersManager';

function PublicLayout({ children }) {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <PublicNavbar />
      <div className="flex-1">{children}</div>
      <footer className="bg-charcoal-950 text-charcoal-400 text-center text-sm py-6">
        © {new Date().getFullYear()} The Boat — Tous droits réservés.
      </footer>
    </div>
  );
}

export default function App() {
  return (
    <CartProvider>
      <Routes>
        {/* Espace public */}
        <Route path="/" element={<PublicLayout><Home /></PublicLayout>} />
        <Route path="/menu" element={<PublicLayout><Menu /></PublicLayout>} />
        <Route path="/panier" element={<PublicLayout><Cart /></PublicLayout>} />
        <Route path="/confirmation" element={<PublicLayout><OrderConfirmation /></PublicLayout>} />
        <Route path="/reservation" element={<PublicLayout><Reservations /></PublicLayout>} />

        {/* Authentification admin */}
        <Route path="/admin/login" element={<AdminLogin />} />

        {/* Espace admin protégé */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="commandes" element={<OrdersManager />} />
          <Route path="menu" element={<MenuManager />} />
          <Route path="tables" element={<TablesManager />} />
          <Route path="reservations" element={<ReservationsManager />} />
          <Route path="inventaire" element={<InventoryManager />} />
          <Route path="rapports" element={<Reports />} />
          <Route path="comptes" element={<UsersManager />} />
        </Route>
      </Routes>
    </CartProvider>
  );
}
