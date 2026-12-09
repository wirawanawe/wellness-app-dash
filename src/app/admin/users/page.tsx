'use client';
import React, { useEffect, useState, useCallback } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import {
  Users,
  Plus,
  Search,
  KeyRound,
  Power,
  Building2,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';

interface AppUser {
  id: number;
  name: string;
  email: string;
  role: 'admin' | 'management' | 'dokter' | 'karyawan' | 'umum';
  is_active: number;
  pin_enabled?: number;
  phone?: string;
  employee_id?: string;
  company_name?: string;
  created_at: string;
}

const ROLE_TABS = [
  { value: 'all', label: 'Semua' },
  { value: 'umum', label: 'Umum' },
  { value: 'karyawan', label: 'Karyawan' },
  { value: 'dokter', label: 'Dokter' },
  { value: 'management', label: 'Management' },
  { value: 'admin', label: 'Admin' },
];

const ROLE_STYLES: Record<string, string> = {
  admin: 'bg-rose-500/15 text-rose-400 border border-rose-500/30',
  management: 'bg-purple-500/15 text-purple-400 border border-purple-500/30',
  dokter: 'bg-indigo-500/15 text-indigo-400 border border-indigo-500/30',
  karyawan: 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30',
  umum: 'bg-sky-500/15 text-sky-400 border border-sky-500/30',
};

export default function AppUsersPage() {
  const [users, setUsers] = useState<AppUser[]>([]);
  const [companies, setCompanies] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [toast, setToast] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [isAddOpen, setIsAddOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'umum',
    phone: '',
    company_id: '',
    employee_id: '',
  });

  const [resetTarget, setResetTarget] = useState<AppUser | null>(null);
  const [newPassword, setNewPassword] = useState('');

  const showToast = (type: 'success' | 'error', text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3500);
  };

  const loadData = useCallback(async () => {
    try {
      const [uRes, cRes] = await Promise.all([
        fetch('/api/admin/users'),
        fetch('/api/admin/companies'),
      ]);
      if (uRes.ok) {
        const d = await uRes.json();
        setUsers(d.users || []);
      }
      if (cRes.ok) {
        const d = await cRes.json();
        setCompanies(d.companies || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch('/api/admin/users', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setIsAddOpen(false);
        setFormData({
          name: '',
          email: '',
          password: '',
          role: 'umum',
          phone: '',
          company_id: '',
          employee_id: '',
        });
        showToast('success', 'User aplikasi berhasil ditambahkan.');
        loadData();
      } else {
        showToast('error', data.error || 'Gagal menambahkan user');
      }
    } catch {
      showToast('error', 'Terjadi kesalahan koneksi.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggleStatus(user: AppUser) {
    const nextStatus = user.is_active ? 0 : 1;
    try {
      const res = await fetch(`/api/admin/users/${user.id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: nextStatus }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        setUsers((prev) =>
          prev.map((u) => (u.id === user.id ? { ...u, is_active: nextStatus } : u))
        );
        showToast(
          'success',
          `Akun ${user.name} berhasil ${nextStatus ? 'diaktifkan' : 'dinonaktifkan'}.`
        );
      } else {
        showToast('error', data.error || 'Gagal mengubah status user');
      }
    } catch {
      showToast('error', 'Terjadi kesalahan koneksi.');
    }
  }

  async function handleResetPassword(e: React.FormEvent) {
    e.preventDefault();
    if (!resetTarget) return;
    setSubmitting(true);
    try {
      const res = await fetch(`/api/admin/users/${resetTarget.id}/reset-password`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password: newPassword }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok) {
        showToast('success', `Password untuk ${resetTarget.name} berhasil direset.`);
        setResetTarget(null);
        setNewPassword('');
      } else {
        showToast('error', data.error || 'Gagal mereset password');
      }
    } catch {
      showToast('error', 'Terjadi kesalahan koneksi.');
    } finally {
      setSubmitting(false);
    }
  }

  const filteredUsers = users.filter((u) => {
    if (roleFilter !== 'all' && u.role !== roleFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      (u.phone && u.phone.toLowerCase().includes(q)) ||
      (u.company_name && u.company_name.toLowerCase().includes(q))
    );
  });

  const activeCount = users.filter((u) => u.is_active === 1).length;
  const mobileUserCount = users.filter((u) => u.role === 'karyawan' || u.role === 'umum').length;
  const staffCount = users.filter((u) => u.role === 'dokter' || u.role === 'admin' || u.role === 'management').length;

  return (
    <DashboardLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white mb-1">User Aplikasi</h1>
          <p className="text-slate-400 text-sm">
            Kelola seluruh akun pengguna (Umum, Karyawan, Dokter, Management, dan Admin).
          </p>
        </div>
        <button onClick={() => setIsAddOpen(true)} className="btn-indigo flex items-center gap-2">
          <Plus className="w-4 h-4" />
          Tambah User
        </button>
      </div>

      {toast && (
        <div
          className={`mb-6 p-4 rounded-2xl flex items-center gap-3 text-sm font-medium ${
            toast.type === 'success'
              ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-400'
              : 'bg-red-500/10 border border-red-500/20 text-red-400'
          }`}
        >
          {toast.type === 'success' ? (
            <ShieldCheck className="w-5 h-5" />
          ) : (
            <AlertCircle className="w-5 h-5" />
          )}
          {toast.text}
        </div>
      )}

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="glass p-5 border-l-4 border-indigo-500">
          <p className="text-xs text-slate-400 uppercase font-semibold">Total User</p>
          <p className="text-2xl font-bold text-white mt-1">{users.length}</p>
        </div>
        <div className="glass p-5 border-l-4 border-emerald-500">
          <p className="text-xs text-slate-400 uppercase font-semibold">User Aktif</p>
          <p className="text-2xl font-bold text-white mt-1">{activeCount}</p>
        </div>
        <div className="glass p-5 border-l-4 border-sky-500">
          <p className="text-xs text-slate-400 uppercase font-semibold">Pasien (Umum & Karyawan)</p>
          <p className="text-2xl font-bold text-white mt-1">{mobileUserCount}</p>
        </div>
        <div className="glass p-5 border-l-4 border-purple-500">
          <p className="text-xs text-slate-400 uppercase font-semibold">Dokter & Admin</p>
          <p className="text-2xl font-bold text-white mt-1">{staffCount}</p>
        </div>
      </div>

      {/* Table Card */}
      <div className="glass overflow-hidden shadow-xl shadow-black/20">
        <div className="p-4 border-b border-slate-800/80 bg-slate-800/30 flex flex-col lg:flex-row gap-4 justify-between items-stretch lg:items-center">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari nama, email, HP, perusahaan..."
              className="input-field pl-10 bg-slate-900/50"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {ROLE_TABS.map((tab) => (
              <button
                key={tab.value}
                onClick={() => setRoleFilter(tab.value)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                  roleFilter === tab.value
                    ? 'bg-indigo-600 text-white shadow-sm'
                    : 'bg-slate-900/60 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th>Pengguna</th>
                <th>Role</th>
                <th>Perusahaan / Kontak</th>
                <th>Status</th>
                <th>Terdaftar</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={6} className="py-4">
                      <div className="h-8 bg-slate-800 animate-pulse rounded mx-2" />
                    </td>
                  </tr>
                ))
              ) : filteredUsers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-12 text-slate-500">
                    <Users className="w-10 h-10 mx-auto mb-2 opacity-30" />
                    Tidak ada user yang cocok.
                  </td>
                </tr>
              ) : (
                filteredUsers.map((u) => (
                  <tr key={u.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-500/15 border border-indigo-500/20 flex items-center justify-center text-sm font-bold text-indigo-300 flex-shrink-0">
                          {u.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="font-semibold text-white truncate">{u.name}</p>
                          <p className="text-xs text-slate-400 truncate">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider ${
                          ROLE_STYLES[u.role] || 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {u.role}
                      </span>
                    </td>
                    <td>
                      <div className="space-y-0.5 text-xs">
                        {u.company_name ? (
                          <div className="flex items-center gap-1.5 text-slate-300">
                            <Building2 className="w-3.5 h-3.5 text-slate-500" />
                            <span>{u.company_name}</span>
                          </div>
                        ) : null}
                        <p className="text-slate-400">{u.phone || (u.company_name ? '' : '-')}</p>
                      </div>
                    </td>
                    <td>
                      <span
                        className={`badge ${
                          u.is_active ? 'badge-green' : 'badge-slate'
                        }`}
                      >
                        {u.is_active ? 'Aktif' : 'Nonaktif'}
                      </span>
                    </td>
                    <td className="text-xs text-slate-400">
                      {u.created_at
                        ? new Date(u.created_at).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })
                        : '-'}
                    </td>
                    <td className="text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          title="Reset Password"
                          onClick={() => {
                            setResetTarget(u);
                            setNewPassword('');
                          }}
                          className="p-2 rounded-lg bg-slate-800/80 hover:bg-indigo-500/20 text-slate-300 hover:text-indigo-300 transition-colors"
                        >
                          <KeyRound className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          title={u.is_active ? 'Nonaktifkan Akun' : 'Aktifkan Akun'}
                          onClick={() => handleToggleStatus(u)}
                          className={`p-2 rounded-lg transition-colors ${
                            u.is_active
                              ? 'bg-slate-800/80 hover:bg-red-500/20 text-slate-300 hover:text-red-400'
                              : 'bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-400'
                          }`}
                        >
                          <Power className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add User Modal */}
      {isAddOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="glass w-full max-w-lg overflow-hidden">
            <div className="p-6 border-b border-white/10 flex justify-between items-center">
              <h2 className="text-xl font-bold text-white">Tambah User Aplikasi</h2>
              <button onClick={() => setIsAddOpen(false)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>
            <form onSubmit={handleCreate} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-slate-300 mb-1">Nama Lengkap</label>
                  <input
                    type="text"
                    required
                    className="input-field"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Email</label>
                  <input
                    type="email"
                    required
                    className="input-field"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Role</label>
                  <select
                    className="input-field"
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  >
                    <option value="umum">Umum</option>
                    <option value="karyawan">Karyawan</option>
                    <option value="dokter">Dokter</option>
                    <option value="management">Management</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">No. HP (Opsional)</label>
                  <input
                    type="text"
                    className="input-field"
                    placeholder="0812xxxxxx"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-1">Password</label>
                  <input
                    type="password"
                    className="input-field"
                    placeholder="Default: password123"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                  />
                </div>
                {formData.role === 'karyawan' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1">Perusahaan</label>
                      <select
                        className="input-field"
                        value={formData.company_id}
                        onChange={(e) => setFormData({ ...formData, company_id: e.target.value })}
                      >
                        <option value="">Pilih Perusahaan</option>
                        {companies.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-slate-300 mb-1">ID Karyawan</label>
                      <input
                        type="text"
                        className="input-field"
                        value={formData.employee_id}
                        onChange={(e) => setFormData({ ...formData, employee_id: e.target.value })}
                      />
                    </div>
                  </>
                )}
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setIsAddOpen(false)}
                  className="px-4 py-2 text-slate-400 hover:text-white"
                >
                  Batal
                </button>
                <button type="submit" disabled={submitting} className="btn-indigo px-6">
                  {submitting ? 'Menyimpan...' : 'Simpan User'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reset Password Modal */}
      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
          <div className="glass w-full max-w-md overflow-hidden">
            <div className="p-6 border-b border-white/10 flex justify-between items-center">
              <h2 className="text-lg font-bold text-white">Reset Password</h2>
              <button onClick={() => setResetTarget(null)} className="text-slate-400 hover:text-white">
                ✕
              </button>
            </div>
            <form onSubmit={handleResetPassword} className="p-6 space-y-4">
              <p className="text-sm text-slate-400">
                Masukkan password baru untuk <span className="text-white font-semibold">{resetTarget.name}</span> ({resetTarget.email}).
              </p>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">Password Baru</label>
                <input
                  type="password"
                  required
                  minLength={6}
                  placeholder="Minimal 6 karakter"
                  className="input-field"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                />
              </div>
              <div className="flex justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="px-4 py-2 text-slate-400 hover:text-white"
                >
                  Batal
                </button>
                <button type="submit" disabled={submitting} className="btn-indigo px-6">
                  {submitting ? 'Memproses...' : 'Simpan Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
