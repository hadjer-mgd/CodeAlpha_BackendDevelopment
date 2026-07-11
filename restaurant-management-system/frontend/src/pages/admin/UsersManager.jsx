import { useEffect, useState } from 'react';
import { Plus, X, UserRound, Shield, ShieldAlert } from 'lucide-react';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';

const ROLES = ['admin', 'manager', 'staff'];

const ROLE_LABELS = {
  admin: 'Administrateur',
  manager: 'Manager',
  staff: 'Personnel',
};

const emptyForm = { name: '', email: '', password: '', role: 'staff' };

export default function UsersManager() {
  const { admin: currentAdmin } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/auth/users');
      setUsers(res.data);
    } catch (err) {
      setError("Impossible de charger les comptes.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    try {
      await api.post('/auth/register', form);
      setSuccess(`Compte créé : ${form.email} / mot de passe : ${form.password}`);
      setForm(emptyForm);
      setShowForm(false);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la création du compte.');
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Supprimer ce compte ?')) return;
    try {
      await api.delete(`/auth/users/${id}`);
      fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || 'Erreur lors de la suppression.');
    }
  };

  const isSelfAdmin = currentAdmin?.role === 'admin';

  return (
    <div className="p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-2xl font-bold text-charcoal-900">Comptes &amp; accès</h1>
          <p className="text-charcoal-500">Gérez les comptes qui ont accès au panneau d'administration.</p>
        </div>
        {isSelfAdmin && (
          <button
            onClick={() => { setShowForm(true); setError(''); setSuccess(''); }}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg bg-ember-600 hover:bg-ember-700 text-white text-sm font-semibold"
          >
            <Plus className="w-4 h-4" /> Nouveau compte
          </button>
        )}
      </div>

      {!isSelfAdmin && (
        <div className="mb-6 p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-800 text-sm flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 shrink-0" />
          Seul un compte « Administrateur » peut créer ou supprimer des comptes.
        </div>
      )}

      {success && (
        <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm">
          {success}
        </div>
      )}
      {error && (
        <div className="mb-6 p-4 rounded-xl bg-red-50 border border-red-200 text-red-700 text-sm">
          {error}
        </div>
      )}

      {loading ? (
        <p className="text-charcoal-400">Chargement...</p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-charcoal-100 bg-white shadow-soft">
          <table className="w-full text-sm">
            <thead className="bg-charcoal-50 text-charcoal-500 text-left">
              <tr>
                <th className="px-5 py-3 font-medium">Nom</th>
                <th className="px-5 py-3 font-medium">Email</th>
                <th className="px-5 py-3 font-medium">Rôle</th>
                <th className="px-5 py-3 font-medium"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-charcoal-100">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="px-5 py-3 font-medium text-charcoal-900 flex items-center gap-2">
                    <UserRound className="w-4 h-4 text-charcoal-400" />
                    {u.name}
                    {u.id === currentAdmin?.id && (
                      <span className="text-xs text-charcoal-400">(vous)</span>
                    )}
                  </td>
                  <td className="px-5 py-3 text-charcoal-700">{u.email}</td>
                  <td className="px-5 py-3">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border bg-charcoal-100 text-charcoal-700 border-charcoal-200 capitalize">
                      <Shield className="w-3 h-3" /> {ROLE_LABELS[u.role] || u.role}
                    </span>
                  </td>
                  <td className="px-5 py-3 text-right">
                    {isSelfAdmin && u.id !== currentAdmin?.id && (
                      <button onClick={() => handleDelete(u.id)} className="text-charcoal-300 hover:text-red-600">
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showForm && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl w-full max-w-sm">
            <div className="flex items-center justify-between p-6 border-b border-charcoal-100">
              <h2 className="font-semibold text-lg text-charcoal-900">Nouveau compte</h2>
              <button onClick={() => setShowForm(false)} className="text-charcoal-400 hover:text-charcoal-600">
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div>
                <label className="text-sm font-medium text-charcoal-700">Nom complet *</label>
                <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-lg border border-charcoal-200 focus:outline-none focus:ring-2 focus:ring-ember-500" />
              </div>
              <div>
                <label className="text-sm font-medium text-charcoal-700">Email *</label>
                <input required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-lg border border-charcoal-200 focus:outline-none focus:ring-2 focus:ring-ember-500" />
              </div>
              <div>
                <label className="text-sm font-medium text-charcoal-700">Mot de passe *</label>
                <input required type="text" minLength={6} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-lg border border-charcoal-200 focus:outline-none focus:ring-2 focus:ring-ember-500" placeholder="Min. 6 caractères" />
                <p className="text-xs text-charcoal-400 mt-1">Communiquez-le à la personne concernée, il ne sera plus affiché ensuite.</p>
              </div>
              <div>
                <label className="text-sm font-medium text-charcoal-700">Rôle</label>
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })} className="mt-1 w-full px-3 py-2 rounded-lg border border-charcoal-200 focus:outline-none focus:ring-2 focus:ring-ember-500">
                  {ROLES.map((r) => <option key={r} value={r}>{ROLE_LABELS[r]}</option>)}
                </select>
              </div>
              {error && <p className="text-red-600 text-sm">{error}</p>}
              <button type="submit" className="w-full py-2.5 rounded-lg bg-ember-600 hover:bg-ember-700 text-white font-semibold">
                Créer le compte
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
