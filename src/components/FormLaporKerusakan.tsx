import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  ShieldAlert,
  Send,
  Upload,
  CheckCircle2,
  Lock,
  ArrowLeft,
  X,
  AlertCircle
} from 'lucide-react';

interface FormLaporKerusakanProps {
  token: string;
  onBackToCard: () => void;
}

export const FormLaporKerusakan: React.FC<FormLaporKerusakanProps> = ({
  token,
  onBackToCard,
}) => {
  const { units, submitLaporan } = useApp();

  const unit = units.find((u) => u.url_token === token) || units[0];

  const [namaPelapor, setNamaPelapor] = useState('');
  const [jabatanPelapor, setJabatanPelapor] = useState('');
  const [kontakPelapor, setKontakPelapor] = useState('');
  const [deskripsi, setDeskripsi] = useState('');
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [mediaInput, setMediaInput] = useState('');
  const [turnstileVerified, setTurnstileVerified] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!namaPelapor.trim()) {
      setErrorMsg('Nama pelapor wajib diisi.');
      return;
    }
    if (!kontakPelapor.trim()) {
      setErrorMsg('Kontak WhatsApp/HP wajib diisi.');
      return;
    }
    if (deskripsi.trim().length < 20) {
      setErrorMsg('Deskripsi kerusakan minimal 20 karakter.');
      return;
    }
    if (!turnstileVerified) {
      setErrorMsg('Harap verifikasi keamanan Turnstile (CAPTCHA) terlebih dahulu.');
      return;
    }

    submitLaporan({
      unit_id: unit.id,
      unit_sn: unit.sn,
      unit_nama: unit.nama_produk,
      unit_url_token: unit.url_token,
      fasyankes_nama: unit.fasyankes_nama || unit.fasyankes_procuring,
      nama_pelapor: namaPelapor,
      jabatan_pelapor: jabatanPelapor.trim() || undefined,
      kontak_pelapor: kontakPelapor,
      deskripsi,
      media_urls: mediaUrls.length > 0 ? mediaUrls : undefined,
    });

    setIsSubmitted(true);
  };

  if (isSubmitted) {
    return (
      <div className="max-w-xl mx-auto bg-white rounded-3xl p-8 sm:p-10 border border-slate-200/80 shadow-xs text-center space-y-5">
        <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-10 h-10" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 tracking-tight">Laporan Kerusakan Diterima!</h2>
        <p className="text-xs text-slate-600 leading-relaxed max-w-md mx-auto">
          Terima kasih. Laporan Anda telah tercatat dengan SLA penanganan awal <strong className="text-indigo-600">maksimal 1x24 jam</strong>.
        </p>

        <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200/80 text-left text-xs space-y-1.5 text-slate-700 font-medium">
          <p>Unit Alat: <strong className="text-slate-900">{unit.nama_produk}</strong> ({unit.sn})</p>
          <p>
            Pelapor: <strong>{namaPelapor}</strong>
            {jabatanPelapor && <span className="text-slate-500"> ({jabatanPelapor})</span>}
            <span> - Kontak: {kontakPelapor}</span>
          </p>
          <p>Lokasi: <strong>{unit.fasyankes_nama || unit.fasyankes_procuring}</strong></p>
          <p className="text-emerald-700 font-bold pt-2 border-t border-slate-200/60 mt-2 flex items-center gap-1.5">
            <span>✅ Laporan Anda langsung diteruskan ke tim teknisi lapangan untuk penanganan SLA.</span>
          </p>
        </div>

        <button
          onClick={onBackToCard}
          className="px-6 py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold text-xs rounded-2xl shadow-md shadow-indigo-100 transition-all"
        >
          Kembali ke Kartu Alat
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
      {/* Header */}
      <div className="bg-slate-900 text-white p-6 sm:p-8 border-b border-slate-800 flex items-center justify-between">
        <div>
          <button
            onClick={onBackToCard}
            className="text-xs text-indigo-300 hover:text-white flex items-center gap-1 mb-2 font-bold"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Kartu Alat
          </button>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2 tracking-tight">
            <ShieldAlert className="w-5 h-5 text-indigo-400" />
            Form Lapor Kerusakan (Pelapor Publik)
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Unit: <strong className="text-white">{unit.nama_produk}</strong> ({unit.sn})
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5 text-xs">
        {errorMsg && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-xs flex items-center gap-2 font-medium">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {/* Nama, Jabatan & WA Contact */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block font-bold text-slate-800 mb-1.5">
              Nama Lengkap Pelapor <span className="text-rose-600">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="misal: Siti Rahmawati, Amd.Keb"
              value={namaPelapor}
              onChange={(e) => setNamaPelapor(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 font-medium"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-800 mb-1.5">
              Jabatan / Divisi Pelapor
            </label>
            <input
              type="text"
              placeholder="misal: Bidan Koordinator / Ka. Ruangan / IPSRS"
              value={jabatanPelapor}
              onChange={(e) => setJabatanPelapor(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 font-medium"
            />
          </div>

          <div>
            <label className="block font-bold text-slate-800 mb-1.5">
              Nomor WhatsApp / HP Aktif <span className="text-rose-600">*</span>
            </label>
            <input
              type="tel"
              required
              placeholder="misal: 081234567890"
              value={kontakPelapor}
              onChange={(e) => setKontakPelapor(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 font-medium"
            />
          </div>
        </div>

        {/* Deskripsi Kerusakan */}
        <div>
          <label className="block font-bold text-slate-800 mb-1.5">
            Deskripsi Detail Kerusakan & Gejala <span className="text-rose-600">*</span> (Min 20 Karakter)
          </label>
          <textarea
            required
            rows={4}
            placeholder="Jelaskan secara rinci kendala yang dialami, misalnya: suara audio doppler noise tinggi saat probe diletakkan di perut pasien, indikator baterai berkedip cepat..."
            value={deskripsi}
            onChange={(e) => setDeskripsi(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 font-medium"
          />
          <span className="text-[10px] text-slate-400 block text-right mt-1 font-mono">
            {deskripsi.length} / 20 karakter minimum
          </span>
        </div>

        {/* Media Attachments URL */}
        <div>
          <label className="block font-bold text-slate-800 mb-1.5">
            Lampiran Foto / Video Bukti Kerusakan (Opsional, Maks 5)
          </label>
          <div className="flex gap-2">
            <input
              type="url"
              placeholder="Masukkan URL foto (https://...)"
              value={mediaInput}
              onChange={(e) => setMediaInput(e.target.value)}
              className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 font-medium"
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

        {/* Turnstile Verification Widget */}
        <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200/80 space-y-2">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-800 flex items-center gap-2">
              <Lock className="w-4 h-4 text-emerald-600" />
              Verifikasi Anti-Spam (Cloudflare Turnstile)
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
            Centang kotak di atas untuk memverifikasi Anda bukan bot. (Rate limit: Maks 5 laporan / IP / jam).
          </label>
        </div>

        {/* UU PDP Notice Box */}
        <div className="p-4 bg-indigo-50/70 border border-indigo-200/80 rounded-2xl text-[11px] text-indigo-900 leading-relaxed">
          <strong className="block font-bold text-indigo-950 mb-1">
            🔒 Pemberitahuan Privasi & Kepatuhan UU PDP (UU No. 27/2022)
          </strong>
          Sesuai ketentuan perlindungan data pribadi, foto/video yang Anda lampirkan akan dimoderasi oleh Admin internal terlebih dahulu sebelum dipublikasikan untuk memastikan tidak ada informasi rekam medis pasien atau privasi fasyankes yang terekspos.
        </div>

        <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
          <button
            type="button"
            onClick={onBackToCard}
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
    </div>
  );
};
