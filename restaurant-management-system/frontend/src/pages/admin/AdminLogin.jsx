import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ChefHat, Lock } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export default function AdminLogin() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await login(email, password);
      navigate('/admin');
    } catch (err) {
      setError(err.response?.data?.message || 'Identifiants incorrects.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-charcoal-950 flex items-center justify-center px-6">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 text-white font-display text-2xl">
            <ChefHat className="w-7 h-7 text-ember-500" />
            The Boat
          </Link>
          <p className="text-charcoal-400 text-sm mt-2">Espace d'administration</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-charcoal-900 border border-charcoal-800 rounded-2xl p-8 space-y-5">
          <div>
            <label className="text-sm font-medium text-charcoal-300">Email</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-lg bg-charcoal-800 border border-charcoal-700 text-white focus:outline-none focus:ring-2 focus:ring-ember-500"
              placeholder="admin@restaurant.com"
            />
          </div>
          <div>
            <label className="text-sm font-medium text-charcoal-300">Mot de passe</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="mt-1 w-full px-3 py-2 rounded-lg bg-charcoal-800 border border-charcoal-700 text-white focus:outline-none focus:ring-2 focus:ring-ember-500"
              placeholder="••••••••"
            />
          </div>

          {error && <p className="text-red-400 text-sm">{error}</p>}

          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3 rounded-lg bg-ember-600 hover:bg-ember-700 disabled:opacity-60 text-white font-semibold transition-colors"
          >
            <Lock className="w-4 h-4" />
            {loading ? 'Connexion...' : 'Se connecter'}
          </button>

          <p className="text-xs text-charcoal-500 text-center pt-2">
            
          </p>
        </form>
      </div>
    </div>
  );
}
