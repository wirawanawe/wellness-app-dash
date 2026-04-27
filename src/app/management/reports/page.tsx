'use client';
import DashboardLayout from '@/components/DashboardLayout';
import { useEffect, useState } from 'react';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend
} from 'recharts';

export default function ReportsDashboard() {
  const [data, setData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/reports')
      .then(r => r.json())
      .then(d => setData(d))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <DashboardLayout><div className="animate-pulse flex items-center justify-center min-h-[50vh]">Memuat laporan...</div></DashboardLayout>;

  // Format data for charts
  const statusCounts = data.programStats.map((s: any) => ({
    name: s.status === 'active' ? 'Aktif' : s.status === 'completed' ? 'Selesai' : s.status === 'requested' ? 'Menunggu' : 'Lainnya',
    value: s.count
  }));
  const PIE_COLORS = ['#10b981', '#6366f1', '#f59e0b', '#64748b'];

  const trendData = [...data.healthTrends].reverse().map(t => ({
    week: new Date(t.week_start).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' }),
    avg_kalori: t.avg_kalori,
    avg_burned: t.avg_burned,
    participants: t.active_loggers
  }));

  return (
    <DashboardLayout>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-white mb-2">Company Wellness Reports</h1>
        <p className="text-slate-400">Tinjauan tingkat kesehatan dan partisipasi karyawan perusahaan.</p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {[
          { label: 'Total Karyawan', value: data.overview.total_employees, border: 'border-slate-800' },
          { label: 'Program Aktif', value: data.overview.active_programs, border: 'border-indigo-500/50' },
          { label: 'Program Selesai', value: data.overview.completed_programs, border: 'border-emerald-500/50' },
          { label: 'Kondisi Ideal (Lab)', value: data.overview.ideal_count, border: 'border-teal-500/50' },
          { label: 'Perlu Program (Lab)', value: data.overview.needs_program_count, border: 'border-amber-500/50' }
        ].map((s: any, i: number) => (
          <div key={i} className={`glass p-5 border-l-4 ${s.border}`}>
            <p className="text-sm text-slate-400 font-medium mb-1">{s.label}</p>
            <p className="text-2xl font-bold text-white">{s.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Chart Partisipasi */}
        <div className="glass p-5 lg:col-span-2">
          <h3 className="text-sm font-semibold text-white mb-4">Tren Konsumsi vs Bakar Kalori Mingguan</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 5, right: 20, bottom: 5, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="week" stroke="#64748b" fontSize={12} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={12} tickLine={false} axisLine={false} />
                <RechartsTooltip contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px' }} />
                <Legend />
                <Line type="monotone" dataKey="avg_kalori" name="Asupan (kkal)" stroke="#f59e0b" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                <Line type="monotone" dataKey="avg_burned" name="Terbakar (kkal)" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Program Pie */}
        <div className="glass p-5">
          <h3 className="text-sm font-semibold text-white mb-4">Distribusi Program</h3>
          <div className="h-[250px] mt-4">
             <ResponsiveContainer width="100%" height="100%">
               <PieChart>
                 <Pie data={statusCounts} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                   {statusCounts.map((_: any, i: number) => <Cell key={`cell-${i}`} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                 </Pie>
                 <RechartsTooltip contentStyle={{ backgroundColor: '#0f172a', border: 'none', borderRadius: '8px', color: '#fff' }} itemStyle={{ color: '#fff' }} />
                 <Legend verticalAlign="bottom" height={36} />
               </PieChart>
             </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Top Abnormal Parameters */}
      <div className="glass p-5 overflow-hidden">
         <h3 className="text-sm font-semibold text-white mb-4">Temuan Lab Terbanyak (Abnormal)</h3>
         <div className="w-full overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr>
                  <th className="bg-transparent border-slate-800">Parameter</th>
                  <th className="bg-transparent border-slate-800">Kategori Kasus</th>
                  <th className="bg-transparent border-slate-800 text-center">Jumlah Karyawan</th>
                  <th className="bg-transparent border-slate-800 text-center">Rata-rata Nilai Abnormal</th>
                </tr>
              </thead>
              <tbody>
                {data.topAbnormal.map((item: any, idx: number) => (
                  <tr key={idx}>
                    <td className="font-medium text-slate-300">{item.param_label}</td>
                    <td>
                      <span className={`badge ${item.status === 'high' ? 'badge-red' : 'badge-amber'}`}>
                        {item.status.toUpperCase()}
                      </span>
                    </td>
                    <td className="text-center font-bold text-white">{item.count}</td>
                    <td className="text-center text-slate-400">{item.avg_value} {item.unit}</td>
                  </tr>
                ))}
                {data.topAbnormal.length === 0 && (
                  <tr><td colSpan={4} className="text-center py-6 text-slate-500">Tidak ada data kelainan lab</td></tr>
                )}
              </tbody>
            </table>
         </div>
      </div>
    </DashboardLayout>
  );
}
