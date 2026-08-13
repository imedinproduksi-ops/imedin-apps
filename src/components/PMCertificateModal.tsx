import React from 'react';
import { PMRecord } from '../types';
import { ImedinLogo } from './ImedinLogo';
import {
  Award,
  X,
  Printer,
  CheckCircle2,
  Calendar,
  Building2,
  QrCode,
  ShieldCheck,
  UserCheck,
  Check
} from 'lucide-react';

interface PMCertificateModalProps {
  record: PMRecord;
  onClose: () => void;
}

export const PMCertificateModal: React.FC<PMCertificateModalProps> = ({
  record,
  onClose,
}) => {
  const handlePrint = () => {
    window.print();
  };

  const passedCount = record.checklist.filter((c) => c.passed).length;
  const totalCount = record.checklist.length;

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 z-50 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full shadow-2xl overflow-hidden border border-slate-200 my-auto flex flex-col max-h-[92vh]">
        
        {/* Printable Header Controls */}
        <div className="bg-slate-900 text-white p-4 flex items-center justify-between shrink-0 print:hidden">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-amber-400" />
            <h3 className="font-extrabold text-sm sm:text-base">Sertifikat & Kartu Pemeliharaan Alat (PM)</h3>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={handlePrint}
              className="px-3.5 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-sm"
            >
              <Printer className="w-3.5 h-3.5" /> Cetak Sertifikat
            </button>
            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable Certificate Content Body */}
        <div className="p-6 sm:p-8 space-y-6 overflow-y-auto flex-1 font-sans bg-white" id="pm-certificate-print">
          
          {/* Certificate Header Banner */}
          <div className="border-b-2 border-slate-900 pb-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div>
              <ImedinLogo variant="full" lightMode={true} height={36} />
              <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest mt-1">
                PT Inovasi Medik Indonesia • After-Sales Medical Equipment Service
              </p>
            </div>

            <div className="text-right">
              <span className="inline-block px-3 py-1 bg-emerald-100 text-emerald-900 border border-emerald-300 font-extrabold text-xs rounded-full uppercase tracking-wider">
                CERTIFIED PREVENTIVE MAINTENANCE
              </span>
              <p className="text-[11px] text-slate-500 font-mono font-bold mt-1">
                NO: PM/{new Date(record.tanggal_pm).getFullYear()}/{record.id.slice(-6).toUpperCase()}
              </p>
            </div>
          </div>

          {/* Title */}
          <div className="text-center space-y-1">
            <h2 className="text-xl sm:text-2xl font-black text-slate-900 uppercase tracking-tight">
              SERTIFIKAT PEMELIHARAAN TERENCANA
            </h2>
            <p className="text-xs text-slate-600 font-medium">
              Diterbitkan berdasarkan hasil inspeksi protokol teknis standar pabrikan PT Inovasi Medik Indonesia
            </p>
          </div>

          {/* Unit & Fasyankes Meta Grid */}
          <div className="grid grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-2xl p-4 text-xs">
            <div>
              <span className="text-[10px] font-extrabold text-slate-400 uppercase block mb-1">Nama Alat / Produk:</span>
              <p className="font-extrabold text-slate-900 text-sm">{record.unit_nama}</p>
              <p className="text-slate-600 font-mono mt-0.5">SN: {record.unit_sn}</p>
            </div>

            <div>
              <span className="text-[10px] font-extrabold text-slate-400 uppercase block mb-1">Lokasi Fasyankes:</span>
              <p className="font-extrabold text-indigo-900 text-sm">{record.fasyankes_nama || 'Fasyankes Terdaftar'}</p>
              <p className="text-slate-600 mt-0.5">Petugas Teknisi: {record.teknisi_nama}</p>
            </div>

            <div className="border-t border-slate-200 pt-2">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase block">Tanggal Inspeksi:</span>
              <p className="font-bold text-slate-800">{record.tanggal_pm}</p>
            </div>

            <div className="border-t border-slate-200 pt-2">
              <span className="text-[10px] font-extrabold text-slate-400 uppercase block">Masa Berlaku s/d:</span>
              <p className="font-extrabold text-indigo-600">{record.jadwal_pm_berikutnya}</p>
            </div>
          </div>

          {/* Checklist Summary */}
          <div className="space-y-2">
            <div className="flex items-center justify-between border-b border-slate-200 pb-1.5">
              <h4 className="font-extrabold text-slate-900 text-xs uppercase tracking-wider">
                Ringkasan Checklist Parameter Teruji ({passedCount}/{totalCount} Passed)
              </h4>
              <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                Hasil: {record.hasil}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
              {record.checklist.map((item) => (
                <div
                  key={item.id}
                  className="p-2 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-2"
                >
                  <span className="font-medium text-slate-800 line-clamp-1">{item.task}</span>
                  <span className={`px-2 py-0.5 rounded text-[9px] font-bold shrink-0 ${
                    item.passed ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                  }`}>
                    {item.passed ? 'PASSED' : 'FAILED'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {record.catatan && (
            <div className="p-3 bg-amber-50/80 border border-amber-200 text-amber-900 rounded-xl text-xs font-medium">
              <span className="font-bold block mb-0.5">Catatan Khusus Teknisi:</span>
              {record.catatan}
            </div>
          )}

          {/* Validation & Verification Footer */}
          <div className="pt-4 border-t-2 border-slate-200 flex items-end justify-between text-xs gap-4">
            <div className="space-y-1">
              <div className="w-20 h-20 bg-slate-100 border border-slate-300 rounded-xl flex items-center justify-center text-slate-400 p-1">
                <QrCode className="w-12 h-12 text-slate-800" />
              </div>
              <p className="text-[10px] text-slate-500 font-mono font-bold">Verifikasi Digital IMEDIN</p>
            </div>

            <div className="text-center space-y-1">
              <div className="h-12 flex items-center justify-center italic text-slate-400 font-serif text-sm">
                [ Terverifikasi Digital ]
              </div>
              <div className="border-t border-slate-400 pt-1 w-44 font-bold text-slate-900">
                {record.teknisi_nama}
              </div>
              <p className="text-[10px] text-slate-500">Field Service & Quality Control</p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
};
