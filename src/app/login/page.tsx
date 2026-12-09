'use client';
import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { Sun, Moon } from 'lucide-react';
import { useTheme } from '@/components/ThemeProvider';

export default function LoginPage() {
  const { theme, toggleTheme } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true); setError('');
    const res = await signIn('credentials', { email, password, redirect: false });
    setLoading(false);
    if (res?.error) setError('Login gagal. Pastikan Anda memiliki akses dashboard.');
    else window.location.href = '/dashboard';
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 relative overflow-hidden bg-[#0A0F1E]">
      <button
        type="button"
        onClick={toggleTheme}
        className="theme-toggle-btn fixed top-6 right-6 z-20 flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border border-slate-800 bg-slate-900/70 text-slate-300 hover:text-white transition-all cursor-pointer"
      >
        {theme === 'dark' ? (
          <>
            <Sun className="w-4 h-4 text-amber-400" />
            <span>Mode Terang</span>
          </>
        ) : (
          <>
            <Moon className="w-4 h-4 text-indigo-500" />
            <span>Mode Gelap</span>
          </>
        )}
      </button>
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[100px]" />
        <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-emerald-500/10 rounded-full blur-[100px]" />
      </div>

      <div className="w-full max-w-md relative z-10 fade-in">
        <div className="text-center mb-8">
          <div className="inline-flex bg-white rounded-2xl px-4 py-3 items-center justify-center mb-4 shadow-lg shadow-black/10">
            <img src="/logo-phc.png" alt="Doctor PHC Indonesia" className="h-12 w-auto object-contain" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-1">Wellness App Dashboard</h1>
          <p className="text-slate-400 text-sm">Portal Admin &amp; Dokter</p>
        </div>

        <form onSubmit={handleLogin} className="glass p-8 space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
            <input
              type="email" required
              className="input-field" placeholder="admin@wellness.com"
              value={email} onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
            <input
              type="password" required
              className="input-field" placeholder="••••••••"
              value={password} onChange={(e) => setPassword(e.target.value)}
            />
          </div>

          {error && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-sm">{error}</div>}

          <button type="submit" disabled={loading} className="btn-indigo w-full py-2.5">
            {loading ? 'Entering portal...' : 'Login to Dashboard'}
          </button>
        </form>
      </div>
    </div>
  );
}
