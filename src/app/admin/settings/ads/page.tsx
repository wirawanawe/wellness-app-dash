'use client';
import DashboardLayout from '@/components/DashboardLayout';
import Modal from '@/components/Modal';
import { useEffect, useState, useRef } from 'react';
import { Plus, Search, MoreVertical, Trash2, ExternalLink, Image as ImageIcon, Upload } from 'lucide-react';

interface Ad {
  id: number;
  title: string;
  image_url: string;
  link_url: string;
  is_active: number;
  created_at: string;
}

export default function AdsManagementPage() {
  const [ads, setAds] = useState<Ad[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newAd, setNewAd] = useState({ title: '', link_url: '' });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchAds();
  }, []);

  const fetchAds = () => {
    setLoading(true);
    fetch('/api/ads')
      .then(r => r.json())
      .then(d => setAds(d.ads || []))
      .catch(err => console.error(err))
      .finally(() => setLoading(false));
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setSelectedFile(file);
      const url = URL.createObjectURL(file);
      setPreviewUrl(url);
    }
  };

  const handleAddAd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile) return;

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append('title', newAd.title);
      formData.append('link_url', newAd.link_url);
      formData.append('image', selectedFile);

      const res = await fetch('/api/admin/ads', {
        method: 'POST',
        body: formData,
      });
      if (res.ok) {
        setIsModalOpen(false);
        setNewAd({ title: '', link_url: '' });
        setSelectedFile(null);
        setPreviewUrl(null);
        fetchAds();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteAd = async (id: number) => {
    if (!confirm('Hapus iklan ini?')) return;
    try {
      await fetch(`/api/admin/ads/${id}`, { method: 'DELETE' });
      fetchAds();
    } catch (err) {
      console.error(err);
    }
  };

  const toggleStatus = async (id: number, currentStatus: number) => {
    try {
      await fetch(`/api/admin/ads/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_active: currentStatus === 1 ? 0 : 1 })
      });
      fetchAds();
    } catch (err) {
      console.error(err);
    }
  };

  // The proxy now handles /uploads path
  const getImageUrl = (url: string) => url;

  return (
    <DashboardLayout>
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-2xl font-bold text-white mb-2">Manajemen Iklan</h1>
          <p className="text-slate-400">Kelola banner promosi dan iklan yang tampil di aplikasi mobile.</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="btn-indigo flex items-center gap-2"
        >
          <Plus className="w-4 h-4" />
          Tambah Iklan
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="glass p-4 h-64 animate-pulse bg-slate-800/50" />
          ))
        ) : ads.length === 0 ? (
          <div className="col-span-full glass p-12 text-center text-slate-500">
            <ImageIcon className="w-12 h-12 mx-auto mb-4 opacity-20" />
            <p>Belum ada iklan yang ditambahkan.</p>
          </div>
        ) : (
          ads.map((ad) => (
            <div key={ad.id} className="glass overflow-hidden flex flex-col group">
              <div className="aspect-video relative overflow-hidden bg-slate-900">
                <img 
                  src={getImageUrl(ad.image_url)} 
                  alt={ad.title} 
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110" 
                  onError={(e) => { (e.target as any).src = 'https://placehold.co/600x400/1e293b/white?text=No+Image'; }}
                />
                <div className="absolute top-2 right-2 flex gap-2">
                  <button 
                    onClick={() => toggleStatus(ad.id, ad.is_active)}
                    className={`p-1.5 rounded-lg backdrop-blur-md transition-colors ${
                      ad.is_active ? 'bg-emerald-500/80 text-white' : 'bg-slate-800/80 text-slate-400'
                    }`}
                    title={ad.is_active ? 'Aktif' : 'Nonaktif'}
                  >
                    {ad.is_active ? 'Aktif' : 'Off'}
                  </button>
                  <button 
                    onClick={() => handleDeleteAd(ad.id)}
                    className="p-1.5 bg-red-500/80 text-white rounded-lg backdrop-blur-md hover:bg-red-600 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <div className="p-4 flex-1 flex flex-col">
                <h3 className="font-bold text-white mb-1 line-clamp-1">{ad.title}</h3>
                {ad.link_url && (
                  <a 
                    href={ad.link_url} 
                    target="_blank" 
                    rel="noreferrer"
                    className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 mt-auto"
                  >
                    <ExternalLink className="w-3 h-3" />
                    {ad.link_url}
                  </a>
                )}
                <div className="mt-4 pt-4 border-t border-white/5 text-[10px] text-slate-500 flex justify-between items-center">
                  <span>Dibuat: {new Date(ad.created_at).toLocaleDateString('id-ID')}</span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <Modal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} title="Tambah Iklan Baru">
        <form onSubmit={handleAddAd} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Judul Iklan</label>
            <input 
              type="text" required className="input-field" placeholder="Promo Wellness Ramadan"
              value={newAd.title} onChange={e => setNewAd({...newAd, title: e.target.value})}
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Banner Gambar</label>
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-white/10 rounded-xl p-8 text-center hover:border-indigo-500/50 hover:bg-white/5 transition-all cursor-pointer group relative overflow-hidden"
            >
              {previewUrl ? (
                <img src={previewUrl} className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:opacity-60 transition-opacity" alt="Preview" />
              ) : null}
              
              <div className="relative z-10 flex flex-col items-center gap-2">
                <Upload className={`w-8 h-8 ${previewUrl ? 'text-white' : 'text-slate-500'} group-hover:text-indigo-400 transition-colors`} />
                <p className={`text-sm ${previewUrl ? 'text-white font-bold' : 'text-slate-400'}`}>
                  {selectedFile ? selectedFile.name : 'Klik untuk upload gambar'}
                </p>
                <p className="text-[10px] text-slate-500">PNG, JPG up to 5MB (Rekomendasi 16:9)</p>
              </div>
              
              <input 
                type="file" 
                ref={fileInputRef}
                className="hidden" 
                accept="image/*"
                onChange={handleFileChange}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">URL Link Tujuan (Opsional)</label>
            <input 
              type="url" className="input-field" placeholder="https://example.com/promo"
              value={newAd.link_url} onChange={e => setNewAd({...newAd, link_url: e.target.value})}
            />
          </div>
          
          <div className="flex justify-end gap-3 mt-6">
            <button type="button" onClick={() => setIsModalOpen(false)} className="px-4 py-2 text-sm text-slate-400 hover:text-white transition-colors">Batal</button>
            <button type="submit" disabled={submitting || !selectedFile} className="btn-indigo">
              {submitting ? 'Mengupload...' : 'Simpan Iklan'}
            </button>
          </div>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
