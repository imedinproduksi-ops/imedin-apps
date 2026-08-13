import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import {
  Building2,
  RefreshCw,
  Plus,
  Search,
  CheckCircle2,
  MapPin,
  X,
  Phone,
  Mail,
  Check,
  AlertCircle,
  Globe2,
  Hospital
} from 'lucide-react';
import { MapPinPicker } from './MapPinPicker';

export const ScraperMasterData: React.FC = () => {
  const {
    fasyankesList,
    units,
    triggerScraperSync,
    addFasyankes,
  } = useApp();

  const [isSyncing, setIsSyncing] = useState(false);
  const [syncSuccessMsg, setSyncSuccessMsg] = useState<string | null>(null);

  // Search & Filter state
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTipe, setSelectedTipe] = useState<string>('');
  const [selectedProvinsi, setSelectedProvinsi] = useState<string>('');

  // Add Manual Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [nama, setNama] = useState('');
  const [tipe, setTipe] = useState<'Puskesmas' | 'RSUD' | 'RS Swasta' | 'Klinik' | 'Dinkes' | 'Lainnya'>('Puskesmas');
  const [provinsi, setProvinsi] = useState('SULAWESI TENGAH');
  const [kabupatenKota, setKabupatenKota] = useState('KOTA PALU');
  const [alamat, setAlamat] = useState('');
  const [lat, setLat] = useState<string>('-0.8917');
  const [lng, setLng] = useState<string>('119.8707');
  const [telepon, setTelepon] = useState('');
  const [email, setEmail] = useState('');
  const [formError, setFormError] = useState('');

  const handleSyncAll = async () => {
    setIsSyncing(true);
    setSyncSuccessMsg(null);
    await triggerScraperSync('all');
    setIsSyncing(false);
    setSyncSuccessMsg('Data faskes nasional berhasil diperbarui dan disinkronkan!');
    setTimeout(() => setSyncSuccessMsg(null), 4000);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim()) {
      setFormError('Nama Fasyankes wajib diisi.');
      return;
    }
    if (!alamat.trim()) {
      setFormError('Alamat fasyankes wajib diisi.');
      return;
    }
    if (!provinsi.trim() || !kabupatenKota.trim()) {
      setFormError('Provinsi dan Kabupaten/Kota wajib diisi.');
      return;
    }

    addFasyankes({
      nama: nama.trim(),
      tipe,
      provinsi: provinsi.trim().toUpperCase(),
      kabupaten_kota: kabupatenKota.trim().toUpperCase(),
      alamat: alamat.trim(),
      lat: isNaN(parseFloat(lat)) ? -0.8917 : parseFloat(lat),
      lng: isNaN(parseFloat(lng)) ? 119.8707 : parseFloat(lng),
      telepon: telepon.trim() || undefined,
      email: email.trim() || undefined,
    });

    setShowAddModal(false);
    resetForm();
  };

  const resetForm = () => {
    setNama('');
    setTipe('Puskesmas');
    setProvinsi('SULAWESI TENGAH');
    setKabupatenKota('KOTA PALU');
    setAlamat('');
    setLat('-0.8917');
    setLng('119.8707');
    setTelepon('');
    setEmail('');
    setFormError('');
  };

  // List of all provinces in fasyankesList
  const provinces = Array.from(
    new Set(fasyankesList.map((f) => f.provinsi).filter(Boolean))
  ).sort();

  // Filtered Faskes List
  const filteredFaskes = fasyankesList.filter((f) => {
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchName = f.nama.toLowerCase().includes(q);
      const matchAddr = f.alamat.toLowerCase().includes(q);
      const matchCity = f.kabupaten_kota.toLowerCase().includes(q);
      const matchProv = f.provinsi.toLowerCase().includes(q);
      if (!matchName && !matchAddr && !matchCity && !matchProv) return false;
    }
    if (selectedTipe && f.tipe !== selectedTipe) return false;
    if (selectedProvinsi && f.provinsi.toLowerCase() !== selectedProvinsi.toLowerCase()) return false;
    return true;
  });

  const countPuskesmas = fasyankesList.filter(f => f.tipe === 'Puskesmas' || f.tipe === 'Klinik').length;
  const countRumahSakit = fasyankesList.filter(f => f.tipe === 'RSUD' || f.tipe === 'RS Swasta').length;

  return (
    <div className="space-y-6">
      {/* Header Bento Card */}
      <div className="bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 bg-indigo-100 text-indigo-700 rounded-2xl">
              <Building2 className="w-5 h-5" />
            </span>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Daftar Faskes Seluruh Indonesia
            </h2>
          </div>
          <p className="text-xs text-slate-500 font-medium">
            Database lengkap fasilitas kesehatan terdaftar di 38 Provinsi Indonesia (RSUD, Puskesmas, Klinik, Dinkes).
          </p>
        </div>

        {/* Top Action Buttons */}
        <div className="flex items-center gap-3 flex-wrap">
          <button
            onClick={handleSyncAll}
            disabled={isSyncing}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs rounded-2xl shadow-md shadow-indigo-100 flex items-center gap-2 transition-all disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${isSyncing ? 'animate-spin' : ''}`} />
            <span>{isSyncing ? 'Menyinkronkan...' : 'Sinkronkan Data Faskes'}</span>
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-2xl shadow-md flex items-center gap-2 transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Tambah Faskes Manual</span>
          </button>
        </div>
      </div>

      {/* Sync Success Banner */}
      {syncSuccessMsg && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs flex items-center gap-2 font-bold animate-fade-in">
          <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          <span>{syncSuccessMsg}</span>
        </div>
      )}

      {/* Stats Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
              Total Faskes Terdaftar
            </span>
            <span className="text-2xl font-black text-slate-900 mt-1 block">
              {fasyankesList.length} Faskes
            </span>
          </div>
          <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl">
            <Building2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
              Provinsi Terjangkau
            </span>
            <span className="text-2xl font-black text-slate-900 mt-1 block">
              {provinces.length} Provinsi
            </span>
          </div>
          <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl">
            <Globe2 className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs flex items-center justify-between">
          <div>
            <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">
              Rumah Sakit & Puskesmas
            </span>
            <span className="text-2xl font-black text-slate-900 mt-1 block">
              {countRumahSakit} RS / {countPuskesmas} Puskesmas
            </span>
          </div>
          <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl">
            <Hospital className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
          <input
            type="text"
            placeholder="Cari fasyankes, kabupaten/kota, atau provinsi..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 font-medium"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <select
            value={selectedTipe}
            onChange={(e) => setSelectedTipe(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-100 w-full sm:w-auto"
          >
            <option value="">Semua Tipe Faskes</option>
            <option value="Puskesmas">Puskesmas</option>
            <option value="RSUD">RSUD</option>
            <option value="RS Swasta">RS Swasta</option>
            <option value="Klinik">Klinik</option>
            <option value="Dinkes">Dinas Kesehatan</option>
            <option value="Lainnya">Lainnya</option>
          </select>

          <select
            value={selectedProvinsi}
            onChange={(e) => setSelectedProvinsi(e.target.value)}
            className="bg-slate-50 border border-slate-200 rounded-2xl px-3 py-2.5 text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-100 w-full sm:w-auto"
          >
            <option value="">Semua Provinsi ({provinces.length})</option>
            {provinces.map((prov) => (
              <option key={prov} value={prov}>
                {prov}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Faskes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredFaskes.length === 0 ? (
          <div className="col-span-full bg-white p-12 text-center rounded-3xl border border-slate-200/80 text-slate-400 font-medium text-xs">
            Tidak ada data fasyankes yang sesuai dengan kriteria pencarian.
          </div>
        ) : (
          filteredFaskes.map((fas) => {
            const installedCount = units.filter((u) => u.fasyankes_id === fas.id).length;

            return (
              <div
                key={fas.id}
                className="bg-white p-5 rounded-3xl border border-slate-200/80 shadow-xs hover:border-indigo-300 transition-all space-y-3 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-extrabold text-slate-900 text-sm">{fas.nama}</span>
                      <span
                        className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                          fas.tipe === 'Puskesmas'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : fas.tipe === 'Dinkes'
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-indigo-50 text-indigo-800 border border-indigo-200'
                        }`}
                      >
                        {fas.tipe}
                      </span>
                    </div>

                    <span className="text-[10px] font-bold bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full shrink-0">
                      {fas.provinsi}
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 flex items-start gap-1.5 leading-relaxed">
                    <MapPin className="w-3.5 h-3.5 text-indigo-500 shrink-0 mt-0.5" />
                    <span>
                      {fas.alamat}, {fas.kabupaten_kota}, {fas.provinsi}
                    </span>
                  </p>

                  {(fas.telepon || fas.email) && (
                    <div className="flex items-center gap-3 text-[11px] text-slate-500 mt-2 font-medium">
                      {fas.telepon && (
                        <span className="flex items-center gap-1">
                          <Phone className="w-3 h-3 text-slate-400" /> {fas.telepon}
                        </span>
                      )}
                      {fas.email && (
                        <span className="flex items-center gap-1">
                          <Mail className="w-3 h-3 text-slate-400" /> {fas.email}
                        </span>
                      )}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs">
                  <span className="text-slate-500 font-medium">
                    Alat Terinstall: <strong className="text-indigo-600 font-extrabold">{installedCount} Unit</strong>
                  </span>

                  <span className="text-[10px] text-slate-400 font-mono">
                    Lat: {fas.lat.toFixed(4)}, Lng: {fas.lng.toFixed(4)}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Modal Tambah Faskes Manual */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                <Plus className="w-5 h-5 text-indigo-600" />
                Tambah Fasyankes / Dinkes Manual
              </h3>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 p-1 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-xs flex items-center gap-2 font-medium">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            <form onSubmit={handleAddSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Nama Fasyankes / Dinkes <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="misal: Puskesmas Kampus Palu"
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-3 text-xs text-slate-900 font-bold focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Tipe Fasyankes <span className="text-rose-600">*</span>
                </label>
                <select
                  value={tipe}
                  onChange={(e) => setTipe(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-3 text-xs text-slate-900 font-bold focus:ring-2 focus:ring-indigo-500"
                >
                  <option value="Puskesmas">Puskesmas</option>
                  <option value="RSUD">RSUD</option>
                  <option value="RS Swasta">RS Swasta</option>
                  <option value="Klinik">Klinik</option>
                  <option value="Dinkes">Dinas Kesehatan</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    Provinsi <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="misal: SULAWESI TENGAH"
                    value={provinsi}
                    onChange={(e) => setProvinsi(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-3 text-xs text-slate-900 font-bold focus:ring-2 focus:ring-indigo-500 uppercase"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">
                    Kabupaten / Kota <span className="text-rose-600">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="misal: KOTA PALU"
                    value={kabupatenKota}
                    onChange={(e) => setKabupatenKota(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-3 text-xs text-slate-900 font-bold focus:ring-2 focus:ring-indigo-500 uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-800 mb-1">
                  Alamat Lengkap <span className="text-rose-600">*</span>
                </label>
                <textarea
                  required
                  rows={2}
                  placeholder="Jl. Soekarno Hatta No. 12, Besusu..."
                  value={alamat}
                  onChange={(e) => setAlamat(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-3 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Map Geolokasi Interactive Pinning */}
              <MapPinPicker
                lat={isNaN(parseFloat(lat)) ? -0.8917 : parseFloat(lat)}
                lng={isNaN(parseFloat(lng)) ? 119.8707 : parseFloat(lng)}
                provinsi={provinsi}
                kabupaten={kabupatenKota}
                alamat={alamat}
                onChangeCoords={(newLat, newLng) => {
                  setLat(newLat.toString());
                  setLng(newLng.toString());
                }}
              />

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-800 mb-1">No. Telepon (Opsional)</label>
                  <input
                    type="tel"
                    placeholder="0451-421234"
                    value={telepon}
                    onChange={(e) => setTelepon(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-2.5 text-xs"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-800 mb-1">Email (Opsional)</label>
                  <input
                    type="email"
                    placeholder="puskesmas@palukota.go.id"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-2xl p-2.5 text-xs"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-2xl font-bold transition-all"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl shadow-md transition-all flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  Simpan Faskes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
