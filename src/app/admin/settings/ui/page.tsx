'use client';
import DashboardLayout from '@/components/DashboardLayout';
import { useState, useEffect } from 'react';

export default function UIConfigPage() {
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [configs, setConfigs] = useState({
    hero_title: 'Program Wellness Karyawan',
    hero_subtitle: 'Bersama kami, raih hidup sehat & produktif',
    primary_color: '#10B981'
  });

  useEffect(() => {
    fetch('/api/ui-configs/mobile')
      .then(r => r.json())
      .then(data => {
        if (data.configs) {
          setConfigs({
            hero_title: data.configs.hero_title || configs.hero_title,
            hero_subtitle: data.configs.hero_subtitle || configs.hero_subtitle,
            primary_color: data.configs.primary_color || configs.primary_color,
          });
        }
      });
  }, []);

  const handleSave = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/ui-configs', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          app: 'mobile',
          configs: configs
        })
      });
      if (res.ok) {
        setSuccess('Konfigurasi UI berhasil disimpan!');
        setTimeout(() => setSuccess(''), 3000);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-2">Konfigurasi Tampilan</h1>
        <p className="text-slate-400">Atur banner dan tema warna PWA Karyawan.</p>
      </div>

      {success && <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 rounded-lg">{success}</div>}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="glass p-6">
          <h2 className="text-lg font-bold text-white mb-4 border-b border-white/5 pb-3">Konten Banner Mobile PWA</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1">Judul Utama (Hero)</label>
              <input 
                type="text" 
                className="input-field" 
                value={configs.hero_title}
                onChange={e => setConfigs({...configs, hero_title: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Subjudul</label>
              <textarea 
                className="input-field max-h-24" 
                value={configs.hero_subtitle}
                onChange={e => setConfigs({...configs, hero_subtitle: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">Warna Utama (Hex)</label>
              <div className="flex gap-2 items-center">
                <input 
                  type="color" 
                  className="w-10 h-10 rounded border-none bg-transparent cursor-pointer" 
                  value={configs.primary_color}
                  onChange={e => setConfigs({...configs, primary_color: e.target.value})}
                />
                <input 
                  type="text" 
                  className="input-field flex-1" 
                  value={configs.primary_color}
                  onChange={e => setConfigs({...configs, primary_color: e.target.value})}
                />
              </div>
            </div>
            <button 
              onClick={handleSave} 
              disabled={loading}
              className="btn-indigo mt-4 disabled:opacity-50"
            >
              {loading ? 'Menyimpan...' : 'Simpan Konfigurasi'}
            </button>
          </div>
        </div>

        <div className="glass p-6">
           <h2 className="text-lg font-bold text-white mb-4 border-b border-white/5 pb-3">Preview Banner</h2>
           <div className="rounded-2xl p-6 border border-white/10 max-w-sm mt-4 overflow-hidden relative" style={{ backgroundColor: `${configs.primary_color}15` }}>
             <div className="absolute top-0 right-0 w-32 h-32 blur-[40px] opacity-20 rounded-full" style={{ backgroundColor: configs.primary_color }} />
             <h3 className="text-2xl font-bold text-white leading-tight relative z-10">{configs.hero_title}</h3>
             <p className="text-slate-300 text-sm mt-2 relative z-10">{configs.hero_subtitle}</p>
             <div className="mt-6 flex justify-between items-end relative z-10">
                <button 
                  className="text-white text-xs font-bold px-4 py-2 rounded-lg"
                  style={{ backgroundColor: configs.primary_color }}
                >
                  Mulai Sekarang
                </button>
             </div>
           </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
