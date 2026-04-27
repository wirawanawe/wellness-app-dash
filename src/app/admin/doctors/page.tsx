'use client';
import DashboardLayout from '@/components/DashboardLayout';
import Modal from '@/components/Modal';
import { useEffect, useState } from 'react';
import { UserCog, Plus, Search, MoreVertical, Star, Settings } from 'lucide-react';

interface Doctor {
  id: number;
  name: string;
  email: string;
  specialization: string;
  hospital_affiliation: string;
  rating: number;
  total_patients: number;
  quota: number;
  profile_photo_url: string;
}

export default function DoctorsPage() {
  const [doctors, setDoctors] = useState<Doctor[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedDoctorId, setSelectedDoctorId] = useState<number | null>(null);
  const [newDoctor, setNewDoctor] = useState({ 
    name: '', email: '', specialization: '', hospital: '', quota: 10 
  });

  const fetchDoctors = () => {
    setLoading(true);
    fetch('/api/doctors')
      .then(r => r.json())
      .then(d => setDoctors(d.doctors || []))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    fetchDoctors();
  }, []);

  const handleOpenEdit = (doctor: Doctor) => {
    setNewDoctor({
      name: doctor.name,
      email: doctor.email,
      specialization: doctor.specialization,
      hospital: doctor.hospital_affiliation,
      quota: doctor.quota || 10
    });
    setSelectedDoctorId(doctor.id);
    setIsEditMode(true);
    setIsModalOpen(true);
  };

  const handleAddDoctor = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const url = isEditMode ? `/api/admin/doctors/${selectedDoctorId}` : '/api/admin/doctors';
      const method = isEditMode ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newDoctor.name,
          email: newDoctor.email,
          specialization: newDoctor.specialization,
          hospital_affiliation: newDoctor.hospital,
          quota: newDoctor.quota
        })
      });

      if (res.ok) {
        fetchDoctors();
        setIsModalOpen(false);
        setIsEditMode(false);
        setNewDoctor({ name: '', email: '', specialization: '', hospital: '', quota: 10 });
      } else {
        const err = await res.json();
        alert(err.error || 'Gagal menyimpan data dokter');
      }
    } catch (err) {
      console.error(err);
      alert('Terjadi kesalahan koneksi');
    } finally {
      setLoading(false);
    }
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white mb-2">Data Dokter</h1>
          <p className="text-slate-400">Kelola informasi dokter, spesialisasi, dan kuota pasien mereka.</p>
        </div>
        <button 
          onClick={() => {
            setIsEditMode(false);
            setNewDoctor({ name: '', email: '', specialization: '', hospital: '', quota: 10 });
            setIsModalOpen(true);
          }}
          className="btn-indigo flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Tambah Dokter
        </button>
      </div>

      <div className="glass overflow-hidden shadow-xl shadow-black/20">
        <div className="p-4 border-b border-slate-800/80 bg-slate-800/30 flex flex-col md:flex-row gap-4 justify-between">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Cari dokter..." 
              className="input-field pl-10 bg-slate-900/50" 
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th>Dokter</th>
                <th>Spesialisasi</th>
                <th>RS Affiliasi</th>
                <th>Rating</th>
                <th>Quota Pasien</th>
                <th>Total Pasien</th>
                <th className="text-right">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <tr key={i}>
                    <td colSpan={7} className="py-4">
                      <div className="h-8 bg-slate-800 animate-pulse rounded mx-2"></div>
                    </td>
                  </tr>
                ))
              ) : doctors.length === 0 ? (
                <tr>
                  <td colSpan={7} className="text-center py-12 text-slate-500">
                    Belum ada data dokter.
                  </td>
                </tr>
              ) : (
                doctors.map((doctor) => (
                  <tr key={doctor.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-slate-800 overflow-hidden border border-white/10 flex items-center justify-center">
                          {doctor.profile_photo_url ? (
                            <img src={doctor.profile_photo_url} alt={doctor.name} className="w-full h-full object-cover" />
                          ) : (
                            <span className="text-xs font-bold text-indigo-400">{doctor.name[0]}</span>
                          )}
                        </div>
                        <div>
                          <div className="font-medium text-white">{doctor.name}</div>
                          <div className="text-xs text-slate-500">{doctor.email}</div>
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="badge badge-indigo">{doctor.specialization || 'Umum'}</span>
                    </td>
                    <td>{doctor.hospital_affiliation || '-'}</td>
                    <td>
                      <div className="flex items-center gap-1 text-amber-400">
                        <Star className="w-3 h-3 fill-current" />
                        <span className="text-sm font-medium">{Number(doctor.rating || 0).toFixed(1)}</span>
                      </div>
                    </td>
                    <td>
                      <span className="text-sm font-bold text-white">{doctor.quota || 0}</span>
                    </td>
                    <td>
                      <span className={`text-sm font-bold ${doctor.total_patients > 0 ? 'text-emerald-400' : 'text-slate-500'}`}>
                        {doctor.total_patients || 0}
                      </span>
                    </td>
                    <td className="text-right">
                      <button 
                        onClick={() => handleOpenEdit(doctor)}
                        className="p-2 text-slate-400 hover:text-indigo-400 transition-colors bg-slate-800/50 hover:bg-indigo-500/10 rounded-lg border border-slate-700/50"
                        title="Edit Quota & Data"
                      >
                        <Settings className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title={isEditMode ? "Edit Data Dokter" : "Tambah Dokter Baru"}>
        <form onSubmit={handleAddDoctor} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="block text-sm font-medium text-slate-300 mb-2">Nama Lengkap</label>
              <input 
                type="text" required className="input-field" placeholder="dr. John Doe"
                value={newDoctor.name} onChange={e => setNewDoctor({...newDoctor, name: e.target.value})}
              />
            </div>
            {!isEditMode && (
              <div className="col-span-2">
                <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
                <input 
                  type="email" required className="input-field" placeholder="john.doe@wellness.id"
                  value={newDoctor.email} onChange={e => setNewDoctor({...newDoctor, email: e.target.value})}
                />
              </div>
            )}
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Spesialisasi</label>
              <input 
                type="text" required className="input-field" placeholder="Gizi Klinik"
                value={newDoctor.specialization} onChange={e => setNewDoctor({...newDoctor, specialization: e.target.value})}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">RS Affiliasi</label>
              <input 
                type="text" required className="input-field" placeholder="RS Pertamina"
                value={newDoctor.hospital} onChange={e => setNewDoctor({...newDoctor, hospital: e.target.value})}
              />
            </div>
            <div className="col-span-2">
              <label className="block text-sm font-medium text-slate-300 mb-2">Quota Pasien (Max)</label>
              <div className="flex items-center gap-4">
                <input 
                  type="range" min="1" max="100" className="flex-1 accent-indigo-500"
                  value={newDoctor.quota} onChange={e => setNewDoctor({...newDoctor, quota: parseInt(e.target.value)})}
                />
                <span className="w-12 text-center py-2 bg-slate-800 rounded-lg text-indigo-400 font-bold border border-indigo-500/20">
                  {newDoctor.quota}
                </span>
              </div>
            </div>
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors">Batal</button>
            <button type="submit" className="btn-indigo px-8">{isEditMode ? 'Simpan Perubahan' : 'Daftar Dokter'}</button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
