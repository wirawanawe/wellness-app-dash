'use client';
import DashboardLayout from '@/components/DashboardLayout';
import Modal from '@/components/Modal';
import { useEffect, useState } from 'react';
import { Beaker, Plus, Search, MoreVertical, Clock, CheckCircle2, AlertCircle } from 'lucide-react';

interface LabRequest {
  id: number;
  patient_name: string;
  patient_email: string;
  request_date: string;
  status: 'pending' | 'completed' | 'cancelled';
  notes: string;
}

export default function LabRequestsPage() {
  const [requests, setRequests] = useState<LabRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newRequest, setNewRequest] = useState({ patient: '', notes: '' });

  useEffect(() => {
    fetch('/api/lab-requests')
      .then(r => r.json())
      .then(d => setRequests(d.requests || []))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  }, []);

  const handleCreateRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const mockId = Math.max(0, ...requests.map(r => r.id)) + 1;
    const req: LabRequest = {
      id: mockId,
      patient_name: newRequest.patient,
      patient_email: `${newRequest.patient.toLowerCase().replace(' ', '.')}@example.com`,
      request_date: new Date().toISOString(),
      status: 'pending',
      notes: newRequest.notes
    };
    setRequests([req, ...requests]);
    setIsModalOpen(false);
    setNewRequest({ patient: '', notes: '' });
  };

  return (
    <DashboardLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white mb-2">Permintaan Lab</h1>
          <p className="text-slate-400">Kelola dan pantau status permintaan pemeriksaan laboratorium pasien.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="btn-indigo flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Buat Permintaan Baru
        </button>
      </div>

      <div className="glass overflow-hidden shadow-xl shadow-black/20">
        <div className="p-4 border-b border-slate-800/80 bg-slate-800/30 flex flex-col md:flex-row gap-4 justify-between">
          <div className="relative max-w-sm w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Cari pasien..." 
              className="input-field pl-10 bg-slate-900/50" 
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr>
                <th>Pasien</th>
                <th>Tanggal Permintaan</th>
                <th>Status</th>
                <th>Catatan</th>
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
              ) : requests.length === 0 ? (
                <tr>
                  <td colSpan={5} className="text-center py-12 text-slate-500">
                    <div className="flex flex-col items-center gap-2">
                      <Beaker className="w-8 h-8 text-slate-700" />
                      <p>Belum ada permintaan lab.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                requests.map((request) => (
                  <tr key={request.id}>
                    <td>
                      <div>
                        <div className="font-medium text-white">{request.patient_name}</div>
                        <div className="text-xs text-slate-500">{request.patient_email}</div>
                      </div>
                    </td>
                    <td className="text-sm">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-slate-500" />
                        {new Date(request.request_date).toLocaleDateString('id-ID')}
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${
                        request.status === 'completed' ? 'badge-green' :
                        request.status === 'pending' ? 'badge-amber' : 'badge-red'
                      }`}>
                        {request.status === 'completed' ? (
                          <CheckCircle2 className="w-3 h-3 mr-1" />
                        ) : request.status === 'pending' ? (
                          <Clock className="w-3 h-3 mr-1" />
                        ) : (
                          <AlertCircle className="w-3 h-3 mr-1" />
                        )}
                        {request.status === 'completed' ? 'Selesai' :
                         request.status === 'pending' ? 'Menunggu' : 'Dibatalkan'}
                      </span>
                    </td>
                    <td className="max-w-xs truncate text-xs text-slate-400">
                      {request.notes || '-'}
                    </td>
                    <td className="text-right">
                      <button className="text-indigo-400 hover:text-indigo-300 font-medium text-sm">
                        Lihat Detail
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Buat Permintaan Lab">
        <form onSubmit={handleCreateRequest} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Pilih Pasien</label>
            <input 
              type="text" required className="input-field" placeholder="Nama pasien..."
              value={newRequest.patient} onChange={e => setNewRequest({...newRequest, patient: e.target.value})}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Catatan Pemeriksaan</label>
            <textarea 
              required className="input-field min-h-[100px]" placeholder="Misal: Cek Gula Darah, Kolesterol..."
              value={newRequest.notes} onChange={e => setNewRequest({...newRequest, notes: e.target.value})}
            />
          </div>
          <div className="flex justify-end gap-3 mt-6">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors">Batal</button>
            <button type="submit" className="btn-indigo">Kirim Permintaan</button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
