import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { KartuAlat } from './KartuAlat';
import { QrCode, Search, Building2, CheckCircle2, ChevronRight, Package, Printer, ExternalLink, ShieldCheck } from 'lucide-react';

interface KartuAlatPageProps {
  onOpenReportForm: (token: string) => void;
  onOpenQRStudio: (unitId?: string) => void;
}

export const KartuAlatPage: React.FC<KartuAlatPageProps> = ({
  onOpenReportForm,
  onOpenQRStudio,
}) => {
  const { units, selectedTokenForView, setSelectedTokenForView } = useApp();

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedKategori, setSelectedKategori] = useState<string>('all');

  // Currently displayed token or default to first unit
  const activeToken = selectedTokenForView || (units.length > 0 ? units[0].url_token : null);
  const activeUnit = units.find((u) => u.url_token === activeToken) || units[0];

  // Filtered unit list for quick selector
  const filteredUnits = units.filter((u) => {
    const matchSearch =
      u.nama_produk.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.sn.toLowerCase().includes(searchTerm.toLowerCase()) ||
      u.url_token.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (u.fasyankes_nama && u.fasyankes_nama.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchKat = selectedKategori === 'all' || u.kategori === selectedKategori;

    return matchSearch && matchKat;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner Header */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 text-[11px] font-extrabold uppercase rounded-full tracking-wider flex items-center gap-1.5">
                <QrCode className="w-3.5 h-3.5" /> Direct Equipment Digital Card
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Kartu Digital & Paspor Alat Kesehatan
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Halaman khusus inspeksi detail unit alat kesehatan, status garansi purna-jual, verifikasi stiker QR code, dan riwayat pemeliharaan teknis.
            </p>
          </div>

          {activeUnit && (
            <div className="flex items-center gap-3 bg-slate-800/90 border border-slate-700 p-3.5 rounded-2xl shrink-0">
              <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div className="text-left">
                <span className="text-[10px] text-indigo-300 uppercase font-bold tracking-wider block">
                  Unit Terpilih
                </span>
                <p className="font-extrabold text-xs text-white truncate max-w-[200px]">
                  {activeUnit.nama_produk}
                </p>
                <p className="text-[10px] text-slate-400 font-mono">
                  SN: {activeUnit.sn}
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Unit Search & Quick Selector Bar */}
      <div className="bg-white rounded-2xl border border-slate-200 p-4 shadow-xs space-y-3">
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
          <div className="relative flex-1 w-full">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari Serial Number (SN), Nama Alat, Token, atau Fasyankes..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl font-medium focus:bg-white focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <select
              value={selectedKategori}
              onChange={(e) => setSelectedKategori(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2.5 font-bold text-slate-700 text-xs w-full md:w-auto"
            >
              <option value="all">Semua Kategori</option>
              <option value="Device">Device (USG, Doppler, Monitor)</option>
              <option value="Instrumen/Kit">Instrumen / Kit</option>
              <option value="Infrastruktur/Lainnya">Infrastruktur / Lainnya</option>
            </select>

            <button
              onClick={() => onOpenQRStudio(activeUnit?.id)}
              className="px-4 py-2.5 bg-indigo-700 hover:bg-indigo-800 text-white rounded-xl font-extrabold flex items-center gap-2 transition shrink-0 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak Stiker QR</span>
            </button>
          </div>
        </div>

        {/* Quick Horizontal Unit Selector Pills */}
        <div className="pt-2 border-t border-slate-100 flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">
            Pilih Alat ({filteredUnits.length}):
          </span>
          {filteredUnits.slice(0, 15).map((u) => {
            const isSelected = u.url_token === activeToken;
            return (
              <button
                key={u.id}
                onClick={() => setSelectedTokenForView(u.url_token)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition flex items-center gap-2 border cursor-pointer ${
                  isSelected
                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                <span>{u.nama_produk}</span>
                <span className={`text-[10px] font-mono ${isSelected ? 'text-indigo-200' : 'text-slate-400'}`}>
                  ({u.sn})
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Embedded KartuAlat Component */}
      {activeToken ? (
        <KartuAlat
          token={activeToken}
          onOpenReportForm={onOpenReportForm}
          onOpenQRStudio={onOpenQRStudio}
          onSelectUnitToken={(tok) => setSelectedTokenForView(tok)}
        />
      ) : (
        <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3">
          <QrCode className="w-12 h-12 text-slate-300 mx-auto" />
          <h4 className="font-bold text-slate-800 text-base">Tidak Ada Unit Ditemukan</h4>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Gunakan kotak pencarian di atas untuk menemukan unit alat kesehatan yang ingin anda tampilkan Kartu Digitalnya.
          </p>
        </div>
      )}
    </div>
  );
};
