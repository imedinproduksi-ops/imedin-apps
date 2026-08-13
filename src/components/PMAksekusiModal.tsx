import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UnitAlat, PMChecklistItem, PMRecord } from '../types';
import { ImageUploadInput } from './ImageUploadInput';
import {
  Wrench,
  X,
  CheckCircle2,
  AlertTriangle,
  Calendar,
  Building2,
  User,
  FileCheck,
  ShieldCheck,
  Check,
  Camera,
  Award
} from 'lucide-react';

interface PMAksekusiModalProps {
  unit: UnitAlat;
  onClose: () => void;
  onSuccess: (record: PMRecord) => void;
}

export const PMAksekusiModal: React.FC<PMAksekusiModalProps> = ({
  unit,
  onClose,
  onSuccess,
}) => {
  const { currentProfile, getPMProtocolForUnit, addPMRecord } = useApp();

  const protocol = getPMProtocolForUnit(unit);

  // Initialize checklist state with protocol items
  const [items, setItems] = useState<PMChecklistItem[]>(() =>
    protocol.items.map((i) => ({ ...i, passed: true, notes: '' }))
  );

  const [hasil, setHasil] = useState<'Lulus PM' | 'Perlu Kalibrasi' | 'Butuh Replacement'>('Lulus PM');
  const [teknisiNama, setTeknisiNama] = useState(currentProfile.nama || 'Ahmad Faisal (Teknisi Field Service)');
  const [catatan, setCatatan] = useState('');
  const [buktiFoto, setBuktiFoto] = useState('');

  // Default next PM date: +protocol.periodeBulan months
  const defaultNextDate = () => {
    const d = new Date();
    d.setMonth(d.getMonth() + (protocol.periodeBulan || 6));
    return d.toISOString().split('T')[0];
  };

  const [tanggalPM, setTanggalPM] = useState(new Date().toISOString().split('T')[0]);
  const [jadwalBerikutnya, setJadwalBerikutnya] = useState(defaultNextDate());

  const handleToggleItem = (id: string) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, passed: !it.passed } : it))
    );
  };

  const handleItemNoteChange = (id: string, note: string) => {
    setItems((prev) =>
      prev.map((it) => (it.id === id ? { ...it, notes: note } : it))
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const record = addPMRecord({
      unit_id: unit.id,
      unit_sn: unit.sn,
      unit_nama: unit.nama_produk,
      fasyankes_nama: unit.fasyankes_nama || 'Fasyankes Terdaftar',
      tanggal_pm: tanggalPM,
      jadwal_pm_berikutnya: jadwalBerikutnya,
      teknisi_nama: teknisiNama,
      hasil,
      checklist: items,
      catatan,
      bukti_foto_url: buktiFoto || undefined,
    });

    onSuccess(record);
  };

  const categories = Array.from(new Set(items.map((i) => i.category)));

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 z-50 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-5 sm:p-6 shadow-2xl space-y-5 my-auto max-h-[92vh] flex flex-col border border-slate-200">
        
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-100 text-indigo-700 rounded-2xl">
              <Wrench className="w-6 h-6" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg leading-tight">
                Pelaksanaan Pemeliharaan Terencana (PM)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                {protocol.namaProtokol} ({protocol.periodeBulan} Bulan Cycle)
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-2 rounded-xl hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Unit Info Card Header */}
        <div className="bg-slate-900 text-white rounded-2xl p-4 shrink-0 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 text-[10px] font-bold rounded-md uppercase">
                {unit.kategori}
              </span>
              <span className="text-xs text-slate-400 font-mono font-bold">SN: {unit.sn}</span>
            </div>
            <h4 className="font-black text-white text-base mt-1">{unit.nama_produk}</h4>
            <p className="text-xs text-slate-300 flex items-center gap-1 mt-0.5">
              <Building2 className="w-3.5 h-3.5 text-indigo-400" />
              <span>{unit.fasyankes_nama || 'Fasyankes Terdaftar'}</span>
            </p>
          </div>

          <div className="text-right text-xs bg-slate-800/80 p-2.5 rounded-xl border border-slate-700/60 shrink-0">
            <span className="text-[10px] text-slate-400 block font-semibold uppercase">Siklus Kalibrasi/PM</span>
            <span className="font-bold text-indigo-300">Setiap {protocol.periodeBulan} Bulan</span>
          </div>
        </div>

        {/* Form Body - Scrollable */}
        <form onSubmit={handleSubmit} className="space-y-5 overflow-y-auto pr-1 flex-1 text-xs">
          
          {/* Inspection Dates & Technician */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-slate-50 border border-slate-200 rounded-2xl">
            <div>
              <label className="block font-bold text-slate-700 mb-1">Tanggal Pelaksanaan PM:</label>
              <input
                type="date"
                required
                value={tanggalPM}
                onChange={(e) => setTanggalPM(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl p-2 font-medium text-xs focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Jadwal PM Berikutnya:</label>
              <input
                type="date"
                required
                value={jadwalBerikutnya}
                onChange={(e) => setJadwalBerikutnya(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl p-2 font-medium text-xs focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">Nama Teknisi / Verifikator:</label>
              <input
                type="text"
                required
                value={teknisiNama}
                onChange={(e) => setTeknisiNama(e.target.value)}
                className="w-full bg-white border border-slate-300 rounded-xl p-2 font-medium text-xs focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* Categorized PM Inspection Checklists */}
          <div className="space-y-4">
            <h5 className="font-extrabold text-slate-900 text-sm flex items-center gap-1.5 border-b border-slate-200 pb-2">
              <ShieldCheck className="w-4 h-4 text-indigo-600" />
              <span>Checklist Inspeksi Produk ({items.length} Parameter Sesuai Jenis Alat)</span>
            </h5>

            {categories.map((cat) => {
              const catItems = items.filter((i) => i.category === cat);
              return (
                <div key={cat} className="space-y-2 border border-slate-200/80 rounded-2xl p-3.5 bg-slate-50/50">
                  <span className="font-extrabold text-indigo-900 uppercase text-[11px] tracking-wider block">
                    {cat}
                  </span>

                  <div className="space-y-2">
                    {catItems.map((item) => (
                      <div
                        key={item.id}
                        className={`p-3 rounded-xl border transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 ${
                          item.passed
                            ? 'bg-white border-slate-200 hover:border-indigo-300'
                            : 'bg-rose-50/60 border-rose-200'
                        }`}
                      >
                        <div className="flex items-start gap-2.5 flex-1">
                          <button
                            type="button"
                            onClick={() => handleToggleItem(item.id)}
                            className={`mt-0.5 w-5 h-5 rounded-lg flex items-center justify-center shrink-0 transition cursor-pointer ${
                              item.passed
                                ? 'bg-emerald-600 text-white shadow-xs'
                                : 'bg-slate-200 text-slate-400 border border-slate-300'
                            }`}
                          >
                            <Check className="w-3.5 h-3.5 stroke-[3]" />
                          </button>
                          <span className={`font-semibold ${item.passed ? 'text-slate-800' : 'text-rose-900'}`}>
                            {item.task}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 w-full sm:w-auto shrink-0">
                          <input
                            type="text"
                            placeholder="Catatan parameter..."
                            value={item.notes || ''}
                            onChange={(e) => handleItemNoteChange(item.id, e.target.value)}
                            className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[11px] text-slate-700 w-full sm:w-48 focus:bg-white"
                          />
                          <span
                            onClick={() => handleToggleItem(item.id)}
                            className={`px-2 py-1 rounded-md text-[10px] font-bold cursor-pointer shrink-0 ${
                              item.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                            }`}
                          >
                            {item.passed ? 'PASSED' : 'FAILED'}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Outcome & Photo Attachment */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div>
              <label className="block font-bold text-slate-800 mb-1.5">Hasil Akhir Inspeksi PM:</label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: 'Lulus PM', value: 'Lulus PM', color: 'bg-emerald-600 text-white' },
                  { label: 'Perlu Kalibrasi', value: 'Perlu Kalibrasi', color: 'bg-amber-600 text-white' },
                  { label: 'Replacement', value: 'Butuh Replacement', color: 'bg-rose-600 text-white' },
                ].map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => setHasil(opt.value as any)}
                    className={`py-2 px-1.5 rounded-xl text-[11px] font-bold transition cursor-pointer text-center border ${
                      hasil === opt.value
                        ? `${opt.color} border-transparent shadow-md`
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <div className="mt-3">
                <label className="block font-bold text-slate-700 mb-1">Catatan Ringkasan Teknisi:</label>
                <textarea
                  rows={3}
                  placeholder="Instruksi penggunaan, penggantian filter/kabel, atau kondisi fisik tambahan..."
                  value={catatan}
                  onChange={(e) => setCatatan(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 font-medium text-xs focus:ring-2 focus:ring-indigo-500 focus:bg-white"
                />
              </div>
            </div>

            <div>
              <ImageUploadInput
                label="Foto Bukti Pemeliharaan (Kamera / File)"
                value={buktiFoto}
                onChange={setBuktiFoto}
              />
            </div>
          </div>

          {/* Submit Action */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold rounded-xl shadow-lg transition cursor-pointer flex items-center gap-2"
            >
              <Award className="w-4 h-4" />
              <span>Simpan & Terbitkan Sertifikat PM</span>
            </button>
          </div>
        </form>

      </div>
    </div>
  );
};
