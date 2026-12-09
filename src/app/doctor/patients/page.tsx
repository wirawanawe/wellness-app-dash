'use client';
import DashboardLayout from '@/components/DashboardLayout';
import { useEffect, useState } from 'react';
import Link from 'next/link';

interface Patient { id: number; name: string; email: string; company_name: string;
  latest_lab_status: string; program_status: string; }

export default function DoctorPatientsPage() {
  const [programs, setPrograms] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/programs')
      .then(r => r.json())
      .then(d => setPrograms(d.programs || []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <DashboardLayout>
      <div className="flex justify-between items-end mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white mb-2">Daftar Pasien Anda</h1>
          <p className="text-slate-400">Kelola program wellness pasien dan tinjau hasil lab mereka.</p>
        </div>
      </div>

      <div className="glass overflow-hidden shadow-xl shadow-black/20">
        <div className="p-4 border-b border-slate-800/80 bg-slate-800/30">
          <input type="text" placeholder="Cari nama pasien..." className="input-field max-w-sm bg-slate-900/50" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th>Pasien</th>
                <th>Perusahaan</th>
                <th>Status Program</th>
                <th>Status Lab Terakhir</th>
                <th>Update Terakhir</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}><td colSpan={6} className="py-4"><div className="h-8 bg-slate-800 animate-pulse rounded mx-2"></div></td></tr>
                ))
              ) : programs.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-slate-500">Belum ada pasien yang ditugaskan kepada Anda.</td></tr>
              ) : (
                programs.map((p) => (
                  <tr key={p.id}>
                    <td>
                      <div className="font-medium text-white">{p.patient_name}</div>
                      <div className="text-xs text-slate-500">{p.patient_email}</div>
                    </td>
                    <td>{p.company_name}</td>
                    <td>
                      <span className={`badge ${
                        p.status === 'requested' ? 'badge-amber' :
                        p.status === 'active' ? 'badge-green' : 'badge-slate'
                      }`}>
                        {p.status === 'requested' ? 'Menunggu Program' :
                         p.status === 'active' ? 'Program Aktif' : 'Selesai'}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${
                        p.lab_status === 'ideal' ? 'badge-green' :
                        p.lab_status === 'needs_program' ? 'badge-amber' : 'badge-slate'
                      }`}>{p.lab_status || 'Belum Ada'}</span>
                    </td>
                    <td className="text-xs">{new Date(p.updated_at).toLocaleDateString('id-ID')}</td>
                    <td className="text-right pr-4 space-x-3">
                      <Link href={`/doctor/chat?patientId=${p.user_id}`} className="text-emerald-400 hover:text-emerald-300 font-medium text-sm">
                        Chat
                      </Link>
                      <Link href={`/doctor/programs/${p.user_id}`} className="text-indigo-400 hover:text-indigo-300 font-medium text-sm">
                        {p.status === 'requested' ? 'Buat Program →' : 'Lihat Detail →'}
                      </Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </DashboardLayout>
  );
}
