import { useState } from 'react';
import { ShieldCheck, Lock, Mail, ArrowRight } from 'lucide-react';
import api from '../api/client';

export default function LoginPage({ onLoginSuccess }) {
  const [email, setEmail] = useState('pranjali@kadrova.ai');
  const [password, setPassword] = useState('Password@123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/login', { email, password });
      localStorage.setItem('kadrova_token', data.token);
      localStorage.setItem('kadrova_user', JSON.stringify(data));
      onLoginSuccess(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials or backend offline.');
    } finally {
      setLoading(false);
    }
  };

  const fillDemoUser = (demoEmail) => {
    setEmail(demoEmail);
    setPassword('Password@123');
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-900 px-4">
      <div className="max-w-md w-full bg-white rounded-xl shadow-2xl border border-slate-200 p-8">
        <div className="flex items-center gap-3 mb-6">
          <div className="h-10 w-10 rounded-lg bg-indigo-900 flex items-center justify-center text-white">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">KADROVA</h1>
            <p className="text-xs text-slate-500 uppercase tracking-wider">Enterprise AI People Operations</p>
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Corporate Email</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-900"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase mb-1">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-900"
              />
            </div>
          </div>

          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-xs text-red-700">
              {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 bg-indigo-950 hover:bg-indigo-900 text-white text-sm font-medium rounded-lg flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50"
          >
            {loading ? 'Authenticating...' : 'Sign In to Workspace'}
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-slate-100">
          <p className="text-xs font-medium text-slate-500 mb-2">Quick Role Switcher (RBAC Testing):</p>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => fillDemoUser('pranjali@kadrova.ai')}
              className="text-left p-2.5 rounded-lg border border-slate-200 hover:border-indigo-900 hover:bg-slate-50 transition cursor-pointer"
            >
              <div className="text-xs font-semibold text-slate-900">Pranjali Srivastava</div>
              <div className="text-[11px] text-indigo-700 font-medium">ROLE_HR_MANAGER</div>
            </button>
            <button
              type="button"
              onClick={() => fillDemoUser('aarav@kadrova.ai')}
              className="text-left p-2.5 rounded-lg border border-slate-200 hover:border-indigo-900 hover:bg-slate-50 transition cursor-pointer"
            >
              <div className="text-xs font-semibold text-slate-900">Aarav Sharma</div>
              <div className="text-[11px] text-slate-600 font-medium">ROLE_EMPLOYEE</div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}