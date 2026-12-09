'use client';
import DashboardLayout from '@/components/DashboardLayout';
import { useState, useEffect } from 'react';
import { Save, Mail, ShieldCheck, Server, AlertCircle, RefreshCw, Terminal, Globe } from 'lucide-react';

export default function SMTPSettingsPage() {
  const [config, setConfig] = useState({
    mode: 'production' as 'production' | 'local',
    host: '',
    port: '587',
    user: '',
    pass: '',
    fromName: 'Wellness PHC',
    fromEmail: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });

  useEffect(() => {
    fetch('/api/admin/smtp-settings')
      .then(r => r.json())
      .then(d => {
        if (d.config) {
          setConfig(prev => ({
            ...prev,
            ...d.config,
            mode: d.config.mode === 'local' ? 'local' : 'production',
          }));
        }
      })
      .finally(() => setLoading(false));
  }, []);

  const handleTest = async () => {
    setTesting(true);
    setMessage({ type: '', text: '' });
    try {
      const res = await fetch('/api/admin/smtp-settings/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config })
      });
      const data = await res.json();
      if (res.ok) {
        setMessage({ type: 'success', text: data.message });
      } else {
        setMessage({ type: 'error', text: data.error });
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Gagal terhubung ke server backend.' });
    } finally {
      setTesting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });

    try {
      const res = await fetch('/api/admin/smtp-settings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ config })
      });
      if (res.ok) {
        setMessage({ type: 'success', text: 'Konfigurasi SMTP berhasil disimpan.' });
      } else {
        throw new Error('Gagal menyimpan konfigurasi');
      }
    } catch (err) {
      setMessage({ type: 'error', text: 'Terjadi kesalahan saat menyimpan.' });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <DashboardLayout><div>Loading...</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white mb-2">SMTP Settings</h1>
            <p className="text-slate-400 text-sm">Konfigurasi server email untuk pengiriman kode OTP dan notifikasi.</p>
          </div>
        </div>

        {message.text && (
          <div className={`mb-6 p-4 rounded-2xl flex items-center gap-3 animate-in fade-in slide-in-from-top-2 ${
            message.type === 'success' ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400' : 'bg-red-500/10 border border-red-500/20 text-red-400'
          }`}>
            {message.type === 'success' ? <ShieldCheck className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
            <span className="font-medium text-sm">{message.text}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Environment Mode Selector */}
          <div className="glass overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-white/5 bg-white/5 flex items-center gap-3">
              <Terminal className="w-5 h-5 text-amber-400" />
              <h2 className="font-bold text-white uppercase tracking-wider text-xs">Environment Mode</h2>
            </div>
            <div className="p-8 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setConfig({ ...config, mode: 'production' })}
                  className={`p-5 rounded-2xl border text-left transition-all flex items-start gap-4 ${
                    config.mode === 'production'
                      ? 'bg-indigo-500/15 border-indigo-500 shadow-lg shadow-indigo-500/10'
                      : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    config.mode === 'production' ? 'bg-indigo-500/20 text-indigo-400' : 'bg-slate-800 text-slate-400'
                  }`}>
                    <Globe className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-white text-sm">Production (SMTP Server)</p>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      Kirim kode OTP dan notifikasi ke email pengguna melalui server SMTP.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setConfig({ ...config, mode: 'local' })}
                  className={`p-5 rounded-2xl border text-left transition-all flex items-start gap-4 ${
                    config.mode === 'local'
                      ? 'bg-emerald-500/15 border-emerald-500 shadow-lg shadow-emerald-500/10'
                      : 'bg-slate-900/40 border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${
                    config.mode === 'local' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-slate-800 text-slate-400'
                  }`}>
                    <Terminal className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-white text-sm">Lokal (Log Backend)</p>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">
                      Tidak mengirim email asli. Kode autentikasi / OTP dicetak ke terminal log backend.
                    </p>
                  </div>
                </button>
              </div>

              {config.mode === 'local' && (
                <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs leading-relaxed">
                  <b>Mode Lokal Aktif:</b> Setiap permintaan registrasi/OTP akan menampilkan <code>OTP CODE</code> langsung di terminal log server <code>backend</code>. Pengaturan SMTP Production di bawah tetap tersimpan aman untuk dipakai kembali saat produksi.
                </div>
              )}
            </div>
          </div>

          <div className={`space-y-6 transition-opacity ${config.mode === 'local' ? 'opacity-50' : 'opacity-100'}`}>
          <div className="glass overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-white/5 bg-white/5 flex items-center gap-3">
              <Server className="w-5 h-5 text-indigo-400" />
              <h2 className="font-bold text-white uppercase tracking-wider text-xs">Server Connection (Production)</h2>
            </div>
            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300">SMTP Host</label>
                <input 
                  type="text" placeholder="smtp.gmail.com" className="input-field"
                  value={config.host} onChange={e => setConfig({...config, host: e.target.value})}
                  required={config.mode === 'production'}
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300">Port</label>
                <input 
                  type="text" placeholder="587" className="input-field"
                  value={config.port} onChange={e => setConfig({...config, port: e.target.value})}
                  required={config.mode === 'production'}
                />
              </div>
            </div>
          </div>

          <div className="glass overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-white/5 bg-white/5 flex items-center gap-3">
              <Mail className="w-5 h-5 text-emerald-400" />
              <h2 className="font-bold text-white uppercase tracking-wider text-xs">Authentication & Sender (Production)</h2>
            </div>
            <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300">Username / Email</label>
                <input 
                  type="email" placeholder="user@gmail.com" className="input-field"
                  value={config.user} onChange={e => setConfig({...config, user: e.target.value})}
                  required={config.mode === 'production'}
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300">Password / App Password</label>
                <input 
                  type="password" placeholder="••••••••••••" className="input-field"
                  value={config.pass} onChange={e => setConfig({...config, pass: e.target.value})}
                  required={config.mode === 'production'}
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300">From Name</label>
                <input 
                  type="text" placeholder="Wellness PHC" className="input-field"
                  value={config.fromName} onChange={e => setConfig({...config, fromName: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="block text-sm font-medium text-slate-300">From Email (Opsional)</label>
                <input 
                  type="email" placeholder="no-reply@phc.co.id" className="input-field"
                  value={config.fromEmail} onChange={e => setConfig({...config, fromEmail: e.target.value})}
                />
              </div>
            </div>
          </div>
          </div>

          <div className="flex justify-end gap-4">
            <button 
              type="button"
              onClick={handleTest}
              disabled={testing || saving}
              className="px-6 py-4 bg-slate-800 border border-slate-700 rounded-2xl font-bold text-slate-300 hover:bg-slate-700 hover:text-white transition-all flex items-center gap-3 disabled:opacity-50"
            >
              {testing ? (
                <>
                  <RefreshCw className="w-5 h-5 animate-spin" />
                  Testing...
                </>
              ) : (
                <>
                  <RefreshCw className="w-5 h-5" />
                  Test Koneksi
                </>
              )}
            </button>
            <button 
              type="submit" 
              disabled={saving || testing}
              className="btn-indigo px-10 py-4 flex items-center gap-3 shadow-xl shadow-indigo-500/20"
            >
              {saving ? (
                <>
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Menyimpan...
                </>
              ) : (
                <>
                  <Save className="w-5 h-5" />
                  Simpan Konfigurasi
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-12 p-6 bg-amber-500/5 border border-amber-500/10 rounded-3xl">
          <h3 className="text-amber-400 font-bold mb-2 flex items-center gap-2 text-sm">
            <AlertCircle className="w-4 h-4" /> Tips Konfigurasi
          </h3>
          <ul className="text-xs text-slate-400 space-y-2 list-disc ml-5 leading-relaxed">
            <li>Gunakan <b>Port 587</b> dengan TLS untuk keamanan standar.</li>
            <li>Jika menggunakan Gmail, pastikan Anda menggunakan <b>App Password</b>, bukan password email utama.</li>
            <li>Username biasanya berupa alamat email lengkap Anda.</li>
            <li>Jika konfigurasi kosong, sistem akan otomatis melakukan simulasi kirim email ke terminal console backend.</li>
          </ul>
        </div>
      </div>
    </DashboardLayout>
  );
}
