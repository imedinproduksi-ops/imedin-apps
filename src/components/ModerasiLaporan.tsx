import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  ShieldAlert,
  UserCheck,
  CheckCircle2,
  FileCheck,
  Plus,
  List,
  Upload,
  Send,
  Lock,
  X,
  AlertCircle,
  QrCode
} from 'lucide-react';

interface ModerasiLaporanProps {
  initialSubTab?: 'list' | 'form';
  initialToken?: string;
  onSelectUnitToken?: (token: string) => void;
  onCancelForm?: () => void;
}

export const ModerasiLaporan: React.FC<ModerasiLaporanProps> = ({
  initialSubTab = 'list',
  initialToken,
  onSelectUnitToken,
  onCancelForm,
}) => {
  const {
    laporanList,
    units,
    assignAndProcessLaporan,
    closeLaporan,
    submitLaporan,
    currentProfile,
  } = useApp();

  const [activeSubTab, setActiveSubTab] = useState<'list' | 'form'>(initialSubTab);
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [showCloseModal, setShowCloseModal] = useState<string | null>(null);
  const [dokumenPenutup, setDokumenPenutup] = useState('');
  const [tindakanPerbaikan, setTindakanPerbaikan] = useState('');
  const [selectedTechMap, setSelectedTechMap] = useState<Record<string, { id: string; nama: string }>>({});

  // Form State
  const defaultUnitToken = initialToken || units[0]?.url_token || '';
  const [selectedUnitToken, setSelectedUnitToken] = useState(defaultUnitToken);
  const selectedUnit = units.find((u) => u.url_token === selectedUnitToken) || units[0];

  const [namaPelapor, setNamaPelapor] = useState('');
  const [jabatanPelapor, setJabatanPelapor] = useState('');
  const [kontakPelapor, setKontakPelapor] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [mediaInput, setMediaInput] = useState('');
  const [turnstileVerified, setTurnstileVerified] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const filtered = laporanList.filter((l) => {
    if (initialToken && l.unit_token !== initialToken) return false;
    if (filterStatus && l.status !== filterStatus) return false;
    return true;
  });

  const handleCloseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showCloseModal || !dokumenPenutup || !tindakanPerbaikan) return;

    closeLaporan(showCloseModal, dokumenPenutup, tindakanPerbaikan);
    setShowCloseModal(null);
    setDokumenPenutup('');
    setTindakanPerbaikan('');
  };

  const handleAddPhotoUrl = () => {
    if (!mediaInput.trim()) return;
    if (mediaUrls.length >= 5) {
      setErrorMsg('Maksimal 5 foto lampiran per laporan.');
      return;
    }
    setMediaUrls([...mediaUrls, mediaInput.trim()]);
    setMediaInput('');
    setErrorMsg('');
  };

  const handleRemovePhotoUrl = (index: number) => {
    setMediaUrls(mediaUrls.filter((_, i) => i !== index));
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedUnit) {
      setErrorMsg('Pilih unit alat kesehatan.');
      return;
    }
    if (!namaPelapor.trim()) {
      setErrorMsg('Nama pelapor wajib diisi.');
      return;
    }
    if (!kontakPelapor.trim()) {
      setErrorMsg('Kontak WhatsApp/HP wajib diisi.');
      return;
    }
    if (deskripsi.trim().length < 15) {
      setErrorMsg('Deskripsi kerusakan minimal 15 karakter.');
      return;
    }
    if (!turnstileVerified) {
      setErrorMsg('Harap verifikasi keamanan Anti-Spam Turnstile.');
      return;
    }

    submitLaporan({
      unit_id: selectedUnit.id,
      unit_sn: selectedUnit.sn,
      unit_nama: selectedUnit.nama_produk,
      unit_url_token: selectedUnit.url_token,
      fasyankes_nama: selectedUnit.fasyankes_nama || selectedUnit.fasyankes_procuring,
      nama_pelapor: namaPelapor,
      jabatan_pelapor: jabatanPelapor.trim() || undefined,
      kontak_pelapor: kontakPelapor,
      deskripsi,
      media_urls: mediaUrls.length > 0 ? mediaUrls : undefined,
    });

    setIsSubmitted(true);
  };

  const resetForm = () => {
    setNamaPelapor('');
    setJabatanPelapor('');
    setKontakPelapor('');
    setDeskripsi('');
    setMediaUrls([]);
    setMediaInput('');
    setTurnstileVerified(false);
    setIsSubmitted(false);
    setErrorMsg('');
  };

  return (
    <div className="space-y-6">
      {/* Module Header & Sub-Tab Navigation */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 bg-rose-100 text-rose-700 rounded-2xl">
              <ShieldAlert className="w-5 h-5" />
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Modul Laporan Kerusakan Alat
            </h2>
          </div>
          <p className="text-xs text-slate-500 font-medium">
            Satu modul terintegrasi untuk pelaporan kendala publik & manajemen penanganan teknisi.
          </p>
        </div>

        {/* Sub-Tab Navigation Switcher */}
        <div className="flex items-center gap-2 bg-slate-100 p-1.5 rounded-2xl border border-slate-200/80 self-start md:self-auto">
          <button
            onClick={() => {
              setActiveSubTab('list');
              setIsSubmitted(false);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeSubTab === 'list'
                ? 'bg-white text-slate-900 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <List className="w-4 h-4 text-indigo-600" />
            <span>📋 Daftar Laporan ({laporanList.length})</span>
          </button>

          <button
            onClick={() => {
              setActiveSubTab('form');
              setIsSubmitted(false);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              activeSubTab === 'form'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>➕ Buat Laporan Baru</span>
          </button>
        </div>
      </div>

      {/* SUB-TAB 1: DAFTAR LAPORAN KERUSAKAN */}
      {activeSubTab === 'list' && (
        <div className="space-y-4">
          {/* Status Filter Bar */}
          <div className="flex items-center justify-between bg-white p-4 rounded-2xl border border-slate-200/80 text-xs">
            <span className="font-bold text-slate-700">Filter Status Penanganan:</span>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3.5 py-2 font-bold text-slate-800 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
            >
              <option value="">Semua Status Laporan</option>
              <option value="Baru">Baru (Belum Ditugaskan)</option>
              <option value="Diproses">Diproses Teknisi</option>
              <option value="Closed">Closed (Selesai)</option>
            </select>
          </div>

          {filtered.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-3xl border border-slate-200/80 text-slate-400 font-medium">
              Tidak ada laporan kerusakan ditemukan.
            </div>
          ) : (
            filtered.map((lap) => (
              <div
                key={lap.id}
                className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-8 shadow-xs space-y-4 hover:border-indigo-300 transition-all"
              >
                {/* Top Info Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-4">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-extrabold text-slate-900 text-base">{lap.unit_nama}</span>
                    <span className="font-mono text-xs bg-slate-100 text-slate-700 font-bold px-2.5 py-1 rounded-full">
                      {lap.unit_sn}
                    </span>
                    <span
                      className={`text-xs font-extrabold px-3 py-1 rounded-full ${
                        lap.status === 'Baru'
                          ? 'bg-rose-50 text-rose-700 border border-rose-200'
                          : lap.status === 'Diproses'
                          ? 'bg-amber-50 text-amber-800 border border-amber-200'
                          : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                      }`}
                    >
                      {lap.status}
                    </span>
                  </div>

                  <span className="text-xs text-slate-400 font-mono">
                    Dibuat: {new Date(lap.created_at).toLocaleString('id-ID')}
                  </span>
                </div>

                {/* Reporter & Location Info */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-200/80">
                  <div>
                    <span className="text-slate-400 font-extrabold uppercase text-[10px] tracking-wider block">Pelapor</span>
                    <p className="font-bold text-slate-900 mt-1">{lap.nama_pelapor}</p>
                    {lap.jabatan_pelapor && (
                      <p className="text-[11px] text-indigo-700 font-semibold">{lap.jabatan_pelapor}</p>
                    )}
                    <p className="text-[11px] text-slate-500 font-medium">{lap.kontak_pelapor}</p>
                  </div>

                  <div>
                    <span className="text-slate-400 font-extrabold uppercase text-[10px] tracking-wider block">Lokasi Fasyankes</span>
                    <p className="font-bold text-slate-900 mt-1">{lap.fasyankes_nama}</p>
                  </div>

                  <div>
                    <span className="text-slate-400 font-extrabold uppercase text-[10px] tracking-wider block">Teknisi Penanggung Jawab</span>
                    <p className="font-bold text-slate-900 mt-1">{lap.teknisi_nama || 'Belum Ditugaskan'}</p>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <h4 className="text-xs font-extrabold text-slate-800 mb-1.5">Deskripsi Kendala:</h4>
                  <p className="text-xs text-slate-800 bg-slate-50 p-4 rounded-2xl border border-slate-200/80 leading-relaxed font-medium">
                    {lap.deskripsi}
                  </p>
                </div>

                {/* Media Lampiran */}
                {lap.media_urls && lap.media_urls.length > 0 && (
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2">
                    <span className="font-bold text-xs text-slate-700 block">
                      Lampiran Foto / Media ({lap.media_urls.length}):
                    </span>
                    <div className="flex gap-3 flex-wrap">
                      {lap.media_urls.map((url, i) => (
                        <a key={i} href={url} target="_blank" rel="noreferrer" className="relative block group">
                          <img
                            src={url}
                            alt={`Lampiran ${i + 1}`}
                            className="w-20 h-20 rounded-2xl object-cover border border-slate-200 shadow-xs hover:opacity-90 transition-opacity"
                          />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Workflow Actions */}
                <div className="flex flex-wrap items-center justify-between pt-3 border-t border-slate-100 text-xs gap-3">
                  {lap.status === 'Baru' && currentProfile.role !== 'Publik' ? (
                    <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto justify-end ml-auto">
                      <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1">
                        <span className="text-[11px] font-bold text-slate-500">Tugaskan Ke:</span>
                        <select
                          value={selectedTechMap[lap.id]?.id || currentProfile.id}
                          onChange={(e) => {
                            const val = e.target.value;
                            let name = currentProfile.nama;
                            if (val === 'u_tek_palu') name = 'Ahmad Faisal (Teknisi Palu)';
                            else if (val === 'u_tek_jkt') name = 'Budi Santoso (Teknisi Jakarta)';
                            else if (val === 'u_admin') name = 'Fandi (Admin Ops)';

                            setSelectedTechMap({
                              ...selectedTechMap,
                              [lap.id]: { id: val, nama: name },
                            });
                          }}
                          className="bg-transparent font-extrabold text-slate-900 border-none outline-none cursor-pointer"
                        >
                          <option value={currentProfile.id}>Saya Sendiri ({currentProfile.nama})</option>
                          <option value="u_tek_palu">Ahmad Faisal (Teknisi Palu)</option>
                          <option value="u_tek_jkt">Budi Santoso (Teknisi Jakarta)</option>
                          <option value="u_admin">Fandi (Admin Ops)</option>
                        </select>
                      </div>

                      <button
                        onClick={() => {
                          const tech = selectedTechMap[lap.id] || { id: currentProfile.id, nama: currentProfile.nama };
                          assignAndProcessLaporan(lap.id, tech.id, tech.nama);
                        }}
                        className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold rounded-xl shadow-xs flex items-center gap-1.5 transition-all cursor-pointer"
                      >
                        <UserCheck className="w-4 h-4" />
                        Proses & Tugaskan
                      </button>
                    </div>
                  ) : null}

                  {lap.status === 'Diproses' && currentProfile.role !== 'Publik' && (
                    <button
                      onClick={() => setShowCloseModal(lap.id)}
                      className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl shadow-md shadow-emerald-100 flex items-center gap-1.5 transition-all cursor-pointer ml-auto"
                    >
                      <FileCheck className="w-4 h-4" />
                      Tutup Laporan (Upload Berita Acara)
                    </button>
                  )}

                  {lap.status === 'Closed' && lap.dokumen_penutup && (
                    <span className="text-xs text-emerald-800 font-bold bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-2xl ml-auto">
                      Dokumen Penutup: {lap.dokumen_penutup}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* SUB-TAB 2: BUAT LAPORAN KERUSAKAN BARU */}
      {activeSubTab === 'form' && (
        <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
          {isSubmitted ? (
            <div className="p-8 sm:p-10 text-center space-y-5">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">
                Laporan Kerusakan Diterima!
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed max-w-md mx-auto">
                Terima kasih. Laporan Anda telah tersimpan dan akan segera ditangani oleh tim teknisi lapangan IMEDIN.
              </p>

              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 text-left text-xs space-y-1.5 text-slate-700 font-medium">
                <p>Unit Alat: <strong className="text-slate-900">{selectedUnit.nama_produk}</strong> ({selectedUnit.sn})</p>
                <p>
                  Pelapor: <strong>{namaPelapor}</strong>
                  {jabatanPelapor && <span className="text-slate-500"> ({jabatanPelapor})</span>}
                  <span> - Kontak: {kontakPelapor}</span>
                </p>
                <p>Lokasi: <strong>{selectedUnit.fasyankes_nama || selectedUnit.fasyankes_procuring}</strong></p>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={resetForm}
                  className="px-5 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-2xl transition-all"
                >
                  Buat Laporan Baru Lainnya
                </button>
                <button
                  onClick={() => {
                    if (onCancelForm) {
                      onCancelForm();
                    } else {
                      setActiveSubTab('list');
                      resetForm();
                    }
                  }}
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-2xl shadow-md transition-all"
                >
                  {onCancelForm ? 'Selesai & Kembali' : 'Lihat Daftar Laporan'}
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleFormSubmit} className="p-6 sm:p-8 space-y-5 text-xs">
              <div className="border-b border-slate-100 pb-4">
                <h3 className="text-lg font-extrabold text-slate-900 flex items-center gap-2">
                  <ShieldAlert className="w-5 h-5 text-rose-600" />
                  Formulir Lapor Kerusakan Unit
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Isi informasi kerusakan dengan akurat agar teknisi dapat membawa komponen cadangan yang sesuai.
                </p>
              </div>

              {errorMsg && (
                <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-xs flex items-center gap-2 font-medium">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              {/* Unit Selector */}
              <div>
                <label className="block font-bold text-slate-800 mb-1.5 flex items-center gap-1.5">
                  <QrCode className="w-4 h-4 text-indigo-600" />
                  Pilih Alat / Serial Number <span className="text-rose-600">*</span>
                </label>
                <select
                  value={selectedUnitToken}
                  onChange={(e) => setSelectedUnitToken(e.target.value)}
                  disabled={!!initialToken}
                  className={`w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs text-slate-900 font-bold focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 ${!!initialToken ? 'opacity-75 cursor-not-allowed' : ''}`}
                >
                  {units.map((u) => (
                    <option key={u.id} value={u.url_token}>
                      {u.nama_produk} {u.sn ? `(SN: ${u.sn})` : ''} - {u.fasyankes_nama || u.fasyankes_procuring}
                    </option>
                  ))}
                </select>
              </div>

              {/* Nama, Jabatan & WA Contact */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block font-bold text-slate-800 mb-1.5">
                    Nama Pelapor <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="misal: Bidan Siti Rahmawati"
                    value={namaPelapor}
                    onChange={(e) => setNamaPelapor(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-100 font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1.5">
                    Jabatan / Divisi
                  </label>
                  <input
                    type="text"
                    placeholder="misal: Bidan Koordinator / IPSRS"
                    value={jabatanPelapor}
                    onChange={(e) => setJabatanPelapor(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-100 font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1.5">
                    No. WhatsApp / HP <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    placeholder="misal: 081234567890"
                    value={kontakPelapor}
                    onChange={(e) => setKontakPelapor(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-100 font-medium"
                  />
                </div>
              </div>

              {/* Deskripsi Kerusakan */}
              <div>
                <label className="block font-bold text-slate-800 mb-1.5">
                  Deskripsi Kerusakan & Gejala <span className="text-rose-600">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  placeholder="Jelaskan secara rinci kendala yang terjadi pada unit..."
                  value={deskripsi}
                  onChange={(e) => setDeskripsi(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-100 font-medium"
                />
              </div>

              {/* Media Attachments URL */}
              <div>
                <label className="block font-bold text-slate-800 mb-1.5">
                  Lampiran Foto Bukti Kerusakan (Opsional, Maks 5)
                </label>
                <div className="flex gap-2">
                  <input
                    type="url"
                    placeholder="Masukkan URL foto (https://...)"
                    value={mediaInput}
                    onChange={(e) => setMediaInput(e.target.value)}
                    className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs focus:ring-2 focus:ring-indigo-100 font-medium"
                  />
                  <button
                    type="button"
                    onClick={handleAddPhotoUrl}
                    className="px-5 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-bold flex items-center gap-1.5 transition-all"
                  >
                    <Upload className="w-4 h-4" /> Tambah
                  </button>
                </div>

                {mediaUrls.length > 0 && (
                  <div className="flex gap-2 mt-3 flex-wrap">
                    {mediaUrls.map((url, i) => (
                      <div key={i} className="relative group">
                        <img
                          src={url}
                          alt={`Preview ${i}`}
                          className="w-16 h-16 rounded-2xl object-cover border border-slate-200 shadow-xs"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemovePhotoUrl(i)}
                          className="absolute -top-1.5 -right-1.5 w-5 h-5 bg-rose-600 text-white rounded-full flex items-center justify-center text-[10px] shadow-sm"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Turnstile Check */}
              <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 flex items-center gap-2">
                    <Lock className="w-4 h-4 text-emerald-600" />
                    Verifikasi Anti-Spam (Turnstile)
                  </span>
                  <input
                    type="checkbox"
                    id="turnstileCheck"
                    checked={turnstileVerified}
                    onChange={(e) => setTurnstileVerified(e.target.checked)}
                    className="w-4 h-4 text-indigo-600 rounded-md border-slate-300 focus:ring-indigo-500 cursor-pointer"
                  />
                </div>
                <label htmlFor="turnstileCheck" className="text-[11px] text-slate-600 cursor-pointer block font-medium">
                  Centang untuk mengonfirmasi Anda bukan robot.
                </label>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    if (onCancelForm) {
                      onCancelForm();
                    } else {
                      setActiveSubTab('list');
                    }
                  }}
                  className="px-5 py-2.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-2xl font-bold transition-all"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl shadow-md shadow-indigo-100 flex items-center gap-2 transition-all"
                >
                  <Send className="w-4 h-4" />
                  Kirim Laporan Kerusakan
                </button>
              </div>
            </form>
          )}
        </div>
      )}

      {/* Close Report Modal */}
      {showCloseModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-base flex items-center gap-2">
                <FileCheck className="w-5 h-5 text-emerald-600" />
                Tutup Laporan Servis (Berita Acara)
              </h3>
              <button onClick={() => setShowCloseModal(null)} className="text-slate-400 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCloseSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Nomor Berita Acara / Service Report <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="misal: BA-IMEDIN-2026/07/SRV-012"
                  value={dokumenPenutup}
                  onChange={(e) => setDokumenPenutup(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500 font-mono"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Rincian Tindakan Perbaikan Yang Dilakukan <span className="text-rose-600">*</span>
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="Jelaskan komponen yang diganti, kalibrasi yang dilakukan, dan hasil pengujian..."
                  value={tindakanPerbaikan}
                  onChange={(e) => setTindakanPerbaikan(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCloseModal(null)}
                  className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-semibold"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-xl shadow-md"
                >
                  Selesaikan & Closed Laporan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
