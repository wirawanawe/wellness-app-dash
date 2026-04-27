'use client';
import DashboardLayout from '@/components/DashboardLayout';
import Modal from '@/components/Modal';
import { useEffect, useState } from 'react';
import { Building2, Plus, Search, MoreVertical } from 'lucide-react';

interface Company {
  id: number;
  name: string;
  code: string;
  address: string;
  created_at: string;
}

export default function CompaniesPage() {
  const [companies, setCompanies] = useState<Company[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCompany, setNewCompany] = useState({ name: '', code: '', address: '' });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    fetch('/api/admin/companies')
      .then(r => r.json())
      .then(d => setCompanies(d.companies || []))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleAddCompany = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/admin/companies', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newCompany)
      });
      const data = await res.json();
      
      if (res.ok) {
        const company: Company = {
          id: data.companyId,
          name: newCompany.name,
          code: newCompany.code,
          address: newCompany.address,
          created_at: new Date().toISOString()
        };
        setCompanies([company, ...companies]);
        setIsModalOpen(false);
        setNewCompany({ name: '', code: '', address: '' });
      } else {
        alert(data.error || 'Gagal menyimpan perusahaan');
      }
    } catch (e) {
      alert('Terjadi kesalahan koneksi');
    } finally {
      setSaving(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white mb-2">Daftar Perusahaan</h1>
          <p className="text-slate-400">Kelola data perusahaan yang terdaftar dalam program wellness.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="btn-indigo flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Tambah Perusahaan
        </button>
      </div>

      <div className="glass overflow-hidden shadow-xl shadow-black/20">
        <div className="p-4 border-b border-slate-800/80 bg-slate-800/30 flex flex-col md:flex-row gap-4 justify-between">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Cari nama perusahaan..." 
              className="input-field pl-10 bg-slate-900/50" 
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th>Nama Perusahaan</th>
                <th>Kode</th>
                <th>Alamat</th>
                <th>Terdaftar Pada</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={5} className="py-4">
                      <div className="h-8 bg-slate-800 animate-pulse rounded mx-2"></div>
                    </td>
                  </tr>
                ))
              ) : companies.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-slate-500">
                    Belum ada data perusahaan.
                  </td>
                </tr>
              ) : (
                companies.map((company) => (
                  <tr key={company.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg bg-indigo-500/10 flex items-center justify-center border border-indigo-500/20">
                          <Building2 className="w-5 h-5 text-indigo-400" />
                        </div>
                        <span className="font-medium text-white">{company.name}</span>
                      </div>
                    </td>
                    <td><span className="badge badge-indigo">{company.code}</span></td>
                    <td className="max-w-xs truncate">{company.address || '-'}</td>
                    <td className="text-sm">{new Date(company.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</td>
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

      <Modal 
        isOpen={isModalOpen} 
        onClose={() => setIsModalOpen(false)} 
        title="Tambah Perusahaan Baru"
      >
        <form onSubmit={handleAddCompany} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Nama Perusahaan</label>
            <input 
              type="text" 
              required
              className="input-field" 
              placeholder="Contoh: PT. Maju Jaya"
              value={newCompany.name}
              onChange={e => setNewCompany({...newCompany, name: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Kode Perusahaan</label>
            <input 
              type="text" 
              required
              className="input-field" 
              placeholder="Contoh: MAJU123 (Digunakan saat registrasi)"
              value={newCompany.code}
              onChange={e => setNewCompany({...newCompany, code: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Alamat</label>
            <textarea 
              required
              className="input-field min-h-[100px]" 
              placeholder="Alamat lengkap perusahaan..."
              value={newCompany.address}
              onChange={e => setNewCompany({...newCompany, address: e.target.value})}
            />
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button 
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-4 py-2 text-sm font-medium text-slate-400 hover:text-white transition-colors"
            >
              Batal
            </button>
            <button type="submit" disabled={saving} className="btn-indigo">
              {saving ? 'Menyimpan...' : 'Simpan Perusahaan'}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
