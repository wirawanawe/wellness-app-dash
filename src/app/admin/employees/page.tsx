'use client';
import DashboardLayout from '@/components/DashboardLayout';
import { useEffect, useState } from 'react';
import { Users, Plus, Search, MoreVertical, Building2 } from 'lucide-react';

interface Employee {
  id: number;
  name: string;
  email: string;
  company_name: string;
}

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [companies, setCompanies] = useState<any[]>([]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    company_id: '',
    employee_id: '',
    password: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetch('/api/admin/employees')
      .then(r => r.json())
      .then(d => setEmployees(d.employees || []))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));

    fetch('/api/admin/companies')
      .then(r => r.json())
      .then(d => setCompanies(d.companies || []))
      .catch(err => console.error(err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const res = await fetch('/api/admin/employees', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      });
      if (res.ok) {
        setIsModalOpen(false);
        // Refresh list
        const d = await fetch('/api/admin/employees').then(r => r.json());
        setEmployees(d.employees || []);
        setFormData({ name: '', email: '', company_id: '', employee_id: '', password: '' });
      } else {
        const err = await res.json();
        alert(err.error || 'Gagal menambahkan karyawan');
      }
    } catch (err) {
      alert('Terjadi kesalahan');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white mb-2">Data Karyawan</h1>
          <p className="text-slate-400">Kelola informasi karyawan dari berbagai perusahaan.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="btn-indigo flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Tambah Karyawan
        </button>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="glass w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-200">
            <div className="p-6 border-b border-white/10 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">Tambah Karyawan Baru</h2>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-white">✕</button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-300 mb-1">Nama Lengkap</label>
                  <input 
                    type="text" required className="input-field" 
                    value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
                  <input 
                    type="email" required className="input-field" 
                    value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">ID Karyawan</label>
                  <input 
                    type="text" required className="input-field" 
                    value={formData.employee_id} onChange={e => setFormData({...formData, employee_id: e.target.value})}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Perusahaan</label>
                  <select 
                    required className="input-field"
                    value={formData.company_id} onChange={e => setFormData({...formData, company_id: e.target.value})}
                  >
                    <option value="">Pilih Perusahaan</option>
                    {companies.map(c => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Password (Opsional)</label>
                  <input 
                    type="password" placeholder="wellness123" className="input-field" 
                    value={formData.password} onChange={e => setFormData({...formData, password: e.target.value})}
                  />
                </div>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button 
                  type="button" onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-slate-400 hover:text-white"
                >
                  Batal
                </button>
                <button 
                  type="submit" disabled={isSubmitting}
                  className="btn-indigo px-6"
                >
                  {isSubmitting ? 'Menyimpan...' : 'Simpan Karyawan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="glass overflow-hidden shadow-xl shadow-black/20">
        <div className="p-4 border-b border-slate-800/80 bg-slate-800/30 flex flex-col md:flex-row gap-4 justify-between">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Cari karyawan..." 
              className="input-field pl-10 bg-slate-900/50" 
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th>Karyawan</th>
                <th>Perusahaan</th>
                <th>Kontak</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={4} className="py-4">
                      <div className="h-8 bg-slate-800 animate-pulse rounded mx-2"></div>
                    </td>
                  </tr>
                ))
              ) : employees.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center py-12 text-slate-500">
                    Belum ada data karyawan.
                  </td>
                </tr>
              ) : (
                employees.map((employee) => (
                  <tr key={employee.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-emerald-500/10 flex items-center justify-center border border-emerald-500/20">
                          <span className="text-sm font-bold text-emerald-400">{employee.name[0]}</span>
                        </div>
                        <span className="font-medium text-white">{employee.name}</span>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        <Building2 className="w-3.5 h-3.5 text-slate-500" />
                        <span>{employee.company_name || '-'}</span>
                      </div>
                    </td>
                    <td className="text-sm text-slate-400">{employee.email}</td>
                    <td className="text-right">
                      <button className="p-2 text-slate-400 hover:text-white transition-colors">
                        <MoreVertical className="w-4 h-4" />
                      </button>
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
