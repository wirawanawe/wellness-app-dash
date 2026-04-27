'use client';
import DashboardLayout from '@/components/DashboardLayout';
import { use, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

export default function PrescribeProgramPage({ params }: { params: Promise<{ patientId: string }> }) {
  const resolvedParams = use(params);
  const patientId = resolvedParams.patientId;
  const router = useRouter();

  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    target_kalori_makan: '', target_air_liter: '', target_bakar_kalori: '',
    target_jam_istirahat: '', target_durasi_program: '30', doctor_notes: ''
  });

  useEffect(() => {
    fetch(`/api/patients/${patientId}`)
      .then(r => r.json())
      .then(d => {
        setData(d);
        if (d.activeProgram) {
          setForm({
            target_kalori_makan: String(d.activeProgram.target_kalori_makan || ''),
            target_air_liter: String(d.activeProgram.target_air_liter || ''),
            target_bakar_kalori: String(d.activeProgram.target_bakar_kalori || ''),
            target_jam_istirahat: String(d.activeProgram.target_jam_istirahat || ''),
            target_durasi_program: String(d.activeProgram.target_durasi_program || '30'),
            doctor_notes: d.activeProgram.doctor_notes || '',
          });
        }
      })
      .finally(() => setLoading(false));
  }, [patientId]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    const isUpdate = !!data.activeProgram && (data.activeProgram.status === 'active' || data.activeProgram.status === 'requested');
    const endpoint = '/api/programs';
    const method = isUpdate ? 'PUT' : 'POST';

    const payload = isUpdate ? {
      program_id: data.activeProgram.id,
      ...Object.fromEntries(Object.entries(form).map(([k, v]) => [k, k === 'doctor_notes' ? v : Number(v)])),
      reason: 'Penyesuaian target berdasarkan progres',
    } : {
      patient_id: patientId,
      lab_result_id: data.latestLab?.id || null,
      ...Object.fromEntries(Object.entries(form).map(([k, v]) => [k, k === 'doctor_notes' ? v : Number(v)])),
    };

    try {
      const res = await fetch(endpoint, {
        method, headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) router.push('/doctor/patients');
      else alert('Gagal menyimpan program. Periksa data kembali.');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <DashboardLayout><div className="animate-pulse">Loading data pasien...</div></DashboardLayout>;

  return (
    <DashboardLayout>
      <div className="mb-6">
        <button onClick={() => router.back()} className="text-slate-400 hover:text-white mb-4 text-sm font-medium">← Kembali</button>
        <h1 className="text-2xl font-bold text-white mb-2">Program Wellness Pasien</h1>
        <p className="text-slate-400">Analisis lab dan rumuskan program untuk <strong className="text-white">{data?.patient?.name}</strong></p>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        {/* Kolom Kiri: Data Pasien & Lab */}
        <div className="xl:col-span-1 space-y-6">
           {/* Profil Singkat */}
           <div className="glass p-5">
             <div className="flex items-center gap-4 mb-4">
                <div className="w-12 h-12 rounded-full bg-indigo-500/20 text-indigo-400 flex justify-center items-center font-bold text-lg">
                  {data?.patient?.name?.[0]}
                </div>
                <div>
                  <h3 className="text-white font-bold">{data?.patient?.name}</h3>
                  <p className="text-slate-400 text-sm">{data?.patient?.company_name}</p>
                </div>
             </div>
             <div className="grid grid-cols-2 gap-3 text-sm border-t border-white/5 pt-4">
               <div><p className="text-slate-500 text-xs">Email</p><p className="text-slate-300">{data?.patient?.email}</p></div>
               <div><p className="text-slate-500 text-xs">Gender</p><p className="text-slate-300">{data?.patient?.gender === 'L' ? 'Laki-laki' : 'Perempuan'}</p></div>
             </div>
           </div>

           {/* Hasil Lab Terakhir */}
           <div className="glass p-5">
              <div className="flex justify-between items-center mb-4 border-b border-white/5 pb-3">
                <h3 className="text-white font-semibold">Hasil Lab (AI)</h3>
                <span className={`badge ${data?.latestLab?.status === 'ideal' ? 'badge-green' : 'badge-amber'}`}>
                  {data?.latestLab?.status || 'Belum Ada'}
                </span>
              </div>
              {data?.labParameters?.length > 0 ? (
                <div className="space-y-3">
                  {data.labParameters.map((p: any) => (
                    <div key={p.id} className="flex justify-between items-baseline">
                      <span className="text-slate-300 text-sm">{p.param_label}</span>
                      <div className="text-right">
                        <span className={`text-sm font-medium ${p.status === 'normal' ? 'text-emerald-400' : 'text-red-400'}`}>
                          {p.value} {p.unit}
                        </span>
                        {p.status !== 'normal' && (
                           <span className="block text-xs text-slate-500">Normal: {p.normal_min}-{p.normal_max}</span>
                        )}
                      </div>
                    </div>
                  ))}
                  <div className="pt-3 mt-3 border-t border-white/5">
                    <a href={data.latestLab.file_url} target="_blank" rel="noreferrer" className="text-indigo-400 text-xs hover:underline">
                      Lihat Dokumen Asli ↗
                    </a>
                  </div>
                </div>
              ) : (
                <p className="text-slate-500 text-sm">Belum ada data lab terekstrak.</p>
              )}
           </div>
        </div>

        {/* Kolom Kanan: Form Preskripsi Target */}
        <div className="xl:col-span-2">
           <form onSubmit={handleSubmit} className="glass p-6">
             <div className="mb-6 flex justify-between items-start border-b border-white/5 pb-4">
                <div>
                  <h2 className="text-xl font-bold text-white mb-1">Preskripsi Target Harian</h2>
                  <p className="text-slate-400 text-sm">Rumuskan target harian berdasarkan kondisi pasien.</p>
                </div>
                {data?.activeProgram && (
                  <span className="badge badge-green">Program Sedang Berjalan</span>
                )}
             </div>

             <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-6">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Target Kalori Makanan</label>
                  <div className="flex bg-slate-900/50 rounded-lg border border-slate-700 focus-within:border-indigo-500 overflow-hidden">
                    <input type="number" required className="flex-1 bg-transparent px-4 py-2 text-white text-sm outline-none" placeholder="1800" value={form.target_kalori_makan} onChange={e=>setForm({...form, target_kalori_makan:e.target.value})} />
                    <span className="px-3 py-2 text-slate-500 text-sm border-l border-slate-700 bg-slate-800/50">kkal/hari</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Target Air Minum</label>
                  <div className="flex bg-slate-900/50 rounded-lg border border-slate-700 focus-within:border-indigo-500 overflow-hidden">
                    <input type="number" step="0.1" required className="flex-1 bg-transparent px-4 py-2 text-white text-sm outline-none" placeholder="2.5" value={form.target_air_liter} onChange={e=>setForm({...form, target_air_liter:e.target.value})} />
                    <span className="px-3 py-2 text-slate-500 text-sm border-l border-slate-700 bg-slate-800/50">liter/hari</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Target Bakar Kalori (Olahraga)</label>
                  <div className="flex bg-slate-900/50 rounded-lg border border-slate-700 focus-within:border-indigo-500 overflow-hidden">
                    <input type="number" required className="flex-1 bg-transparent px-4 py-2 text-white text-sm outline-none" placeholder="300" value={form.target_bakar_kalori} onChange={e=>setForm({...form, target_bakar_kalori:e.target.value})} />
                    <span className="px-3 py-2 text-slate-500 text-sm border-l border-slate-700 bg-slate-800/50">kkal/hari</span>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Target Jam Istirahat</label>
                  <div className="flex bg-slate-900/50 rounded-lg border border-slate-700 focus-within:border-indigo-500 overflow-hidden">
                    <input type="number" step="0.1" required className="flex-1 bg-transparent px-4 py-2 text-white text-sm outline-none" placeholder="7.5" value={form.target_jam_istirahat} onChange={e=>setForm({...form, target_jam_istirahat:e.target.value})} />
                    <span className="px-3 py-2 text-slate-500 text-sm border-l border-slate-700 bg-slate-800/50">jam/hari</span>
                  </div>
                </div>
             </div>

             <div className="mb-6">
                <label className="block text-sm font-medium text-slate-300 mb-2">Durasi Program &amp; Evaluasi</label>
                <div className="flex bg-slate-900/50 rounded-lg border border-slate-700 focus-within:border-indigo-500 overflow-hidden w-1/2">
                   <select className="flex-1 bg-transparent px-3 py-2 text-white text-sm outline-none border-none" value={form.target_durasi_program} onChange={e=>setForm({...form, target_durasi_program:e.target.value})}>
                     <option value="14" className="bg-slate-800">14 Hari (Cepat)</option>
                     <option value="30" className="bg-slate-800">30 Hari (Standar)</option>
                     <option value="60" className="bg-slate-800">60 Hari (Lanjutan)</option>
                   </select>
                </div>
             </div>

             <div className="mb-8">
                <label className="block text-sm font-medium text-slate-300 mb-2">Catatan Medis untuk Pasien</label>
                <textarea rows={3} className="input-field bg-slate-900/50" placeholder="Berikan tips atau pantangan makan..." value={form.doctor_notes} onChange={e=>setForm({...form, doctor_notes:e.target.value})}></textarea>
             </div>

             <div className="flex justify-end pt-5 border-t border-white/10 gap-3">
                {data?.activeProgram && (
                   <button type="button" className="px-5 py-2 text-sm text-amber-400 border border-amber-400/30 rounded-lg hover:bg-amber-400/10">
                     Hentikan Program
                   </button>
                )}
                <button type="submit" disabled={saving} className="btn-indigo">
                  {saving ? 'Menyimpan...' : (data?.activeProgram ? (data.activeProgram.status === 'requested' ? 'Konfirmasi Program' : 'Simpan Penyesuaian Program') : 'Tetapkan Program Baru')}
                </button>
             </div>
           </form>
        </div>
      </div>
    </DashboardLayout>
  );
}
