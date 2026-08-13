import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { getImedinLogoSvgString } from './ImedinLogo';
import QRCode from 'qrcode';
import { PMAksekusiModal } from './PMAksekusiModal';
import { PMCertificateModal } from './PMCertificateModal';
import { PMRecord } from '../types';
import {
  QrCode,
  ShieldAlert,
  MapPin,
  Calendar,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Printer,
  Plus,
  Building2,
  X,
  FileCheck2,
  FileText,
  Maximize2,
  Wrench,
  Award
} from 'lucide-react';

interface KartuAlatProps {
  token: string | null;
  onOpenReportForm: (token: string) => void;
  onOpenQRStudio: (unitId?: string) => void;
  onSelectUnitToken: (token: string) => void;
  onClose?: () => void;
}

export const KartuAlat: React.FC<KartuAlatProps> = ({
  token,
  onOpenReportForm,
  onOpenQRStudio,
  onSelectUnitToken,
  onClose,
}) => {
  const { units, servisList, currentProfile, addRiwayatServis, updateUnit, fasyankesList } = useApp();

  // Find unit by token or default to first unit
  const unit = units.find((u) => u.url_token === token) || units[0];

  const [showAddServisModal, setShowAddServisModal] = useState(false);
  const [showLocationModal, setShowLocationModal] = useState(false);
  const [showPMModal, setShowPMModal] = useState(false);
  const [viewingCertRecord, setViewingCertRecord] = useState<PMRecord | null>(null);
  const [qrCodeDataUrl, setQrCodeDataUrl] = useState<string>('');

  // Form states
  const [jenisServis, setJenisServis] = useState<'PM' | 'kerusakan' | 'perbaikan'>('PM');
  const [deskripsiServis, setDeskripsiServis] = useState('');
  const [tindakanServis, setTindakanServis] = useState('');
  const [selectedFasyankesId, setSelectedFasyankesId] = useState('');

  useEffect(() => {
    if (unit?.url_token) {
      const scanUrl = `https://monitoring.imedin.id/alat/${unit.url_token}`;
      QRCode.toDataURL(scanUrl, {
        margin: 1,
        width: 250,
        color: { dark: '#0f172a', light: '#ffffff' },
      })
        .then((url) => setQrCodeDataUrl(url))
        .catch((err) => console.error('Failed to generate QR code:', err));
    }
  }, [unit?.url_token]);

  if (!unit) {
    return (
      <div className="p-8 text-center bg-white rounded-3xl border border-slate-200 shadow-xs">
        <p className="text-slate-500 font-bold">Alat tidak ditemukan atau ID unit tidak valid.</p>
      </div>
    );
  }

  // Unit servicing history
  const history = servisList.filter((s) => s.unit_id === unit.id);

  const handlePrintKartu = () => {
    if (!unit) return;

    const printWindow = window.open('', '_blank', 'width=900,height=900');
    if (!printWindow) {
      window.print();
      return;
    }

    const formattedDate = new Date(unit.tanggal_order).toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });

    const printDate = new Date().toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });

    const historyRows = [
      {
        tanggal: formattedDate,
        jenis: 'INSTALASI AWAL',
        deskripsi: `Unit terpasang dan beroperasi di ${unit.fasyankes_nama || unit.fasyankes_procuring} (${unit.fasyankes_kabupaten || 'Wilayah Pengadaan'}). Garansi resmi purna-jual PT IMEDIN aktif.`,
        tindakan: '-',
        teknisi: 'Tim Teknisi PT IMEDIN',
      },
      ...history.map((h) => ({
        tanggal: new Date(h.tanggal).toLocaleDateString('id-ID', {
          year: 'numeric',
          month: 'short',
          day: 'numeric',
        }),
        jenis: h.jenis.toUpperCase(),
        deskripsi: h.deskripsi,
        tindakan: h.tindakan_perbaikan || '-',
        teknisi: h.teknisi_nama,
      })),
    ];

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>ASSET CERTIFICATE - ${unit.nama_produk}</title>
          <style>
            @page {
              size: A4 portrait;
              margin: 12mm 15mm 15mm 15mm;
            }
            * {
              box-sizing: border-box;
            }
            body {
              font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
              color: #0f172a;
              background: #ffffff;
              margin: 0;
              padding: 0;
              font-size: 11pt;
              line-height: 1.4;
            }
            .header-bar {
              display: flex;
              align-items: center;
              justify-content: space-between;
              border-bottom: 3px solid #0f172a;
              padding-bottom: 12px;
              margin-bottom: 18px;
            }
            .brand-title {
              font-size: 18pt;
              font-weight: 900;
              color: #0f172a;
              letter-spacing: -0.5px;
            }
            .brand-sub {
              font-size: 9.5pt;
              font-weight: 800;
              color: #475569;
              text-transform: uppercase;
              letter-spacing: 0.5px;
              margin-top: 2px;
            }
            .doc-info {
              text-align: right;
              font-size: 8.5pt;
              color: #64748b;
            }
            .badge-verified {
              display: inline-block;
              background: #0f172a;
              color: #ffffff;
              font-size: 8pt;
              font-weight: 800;
              padding: 3px 8px;
              border-radius: 4px;
              margin-bottom: 4px;
            }
            .section-grid {
              display: grid;
              grid-template-columns: 1fr 170px;
              gap: 16px;
              margin-bottom: 18px;
            }
            .info-table {
              width: 100%;
              border-collapse: collapse;
              border: 1px solid #cbd5e1;
            }
            .info-table th, .info-table td {
              padding: 6px 10px;
              text-align: left;
              border-bottom: 1px solid #e2e8f0;
              font-size: 9.5pt;
            }
            .info-table th {
              width: 32%;
              color: #334155;
              font-weight: 700;
              background-color: #f8fafc;
              border-right: 1px solid #e2e8f0;
            }
            .info-table td {
              font-weight: 600;
              color: #0f172a;
            }
            .sn-box {
              font-family: monospace;
              font-weight: 800;
              background: #f1f5f9;
              padding: 2px 6px;
              border-radius: 4px;
              border: 1px solid #cbd5e1;
              color: #0f172a;
            }
            .qr-side-card {
              border: 2px solid #0f172a;
              border-radius: 10px;
              padding: 10px;
              text-align: center;
              background: #ffffff;
              display: flex;
              flex-direction: column;
              align-items: center;
              justify-content: center;
            }
            .qr-side-card img {
              width: 125px;
              height: 125px;
              object-fit: contain;
            }
            .qr-label {
              font-size: 8pt;
              font-weight: 900;
              text-transform: uppercase;
              color: #0f172a;
              margin-top: 6px;
            }
            .qr-sub {
              font-size: 7.5pt;
              color: #64748b;
              margin-top: 2px;
            }
            .section-title {
              font-size: 11pt;
              font-weight: 900;
              color: #0f172a;
              margin-top: 20px;
              margin-bottom: 8px;
              padding-bottom: 4px;
              border-bottom: 2px solid #0f172a;
              display: flex;
              align-items: center;
              justify-content: space-between;
            }
            .history-table {
              width: 100%;
              border-collapse: collapse;
              margin-top: 6px;
              border: 1px solid #cbd5e1;
            }
            .history-table th {
              background: #0f172a;
              color: #ffffff;
              font-size: 8.5pt;
              font-weight: 800;
              padding: 7px 9px;
              text-align: left;
              text-transform: uppercase;
              letter-spacing: 0.5px;
            }
            .history-table td {
              padding: 7px 9px;
              border-bottom: 1px solid #cbd5e1;
              border-right: 1px solid #f1f5f9;
              font-size: 9pt;
              vertical-align: top;
            }
            .history-table tr:nth-child(even) {
              background-color: #f8fafc;
            }
            .status-badge {
              display: inline-block;
              padding: 2px 8px;
              border-radius: 6px;
              font-weight: 800;
              font-size: 8.5pt;
            }
            .status-baik { background: #dcfce7; color: #166534; border: 1px solid #86efac; }
            .status-perbaikan { background: #fef3c7; color: #92400e; border: 1px solid #fde68a; }
            .status-rusak { background: #ffe4e6; color: #991b1b; border: 1px solid #fecdd3; }
            .footer-sign {
              margin-top: 30px;
              display: flex;
              justify-content: space-between;
              align-items: flex-end;
              font-size: 9pt;
              color: #334155;
              page-break-inside: avoid;
            }
            .sign-box {
              text-align: center;
              width: 220px;
            }
            .sign-space {
              height: 50px;
            }
            .notice-box {
              background: #f8fafc;
              border: 1px solid #cbd5e1;
              border-radius: 6px;
              padding: 8px 12px;
              font-size: 8pt;
              color: #475569;
              margin-top: 16px;
            }
            @media print {
              body { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
          </style>
        </head>
        <body>
          <div class="header-bar">
            <div style="display: flex; align-items: center; gap: 14px;">
              ${getImedinLogoSvgString(true, 44)}
              <div style="border-left: 2px solid #cbd5e1; padding-left: 12px;">
                <div class="brand-title" style="font-size: 13pt;">PT IMEDIN</div>
                <div class="brand-sub">ASSET & MAINTENANCE CERTIFICATE</div>
              </div>
            </div>
            <div class="doc-info">
              <div class="badge-verified">OFFICIAL TECHNICAL CARD</div>
              <div>Tanggal Cetak: ${printDate}</div>
              <div>Ref Token: <strong style="font-family: monospace;">${unit.url_token}</strong></div>
            </div>
          </div>

          <div class="section-grid">
            <table class="info-table">
              <tr>
                <th>Nama Produk / Alat</th>
                <td><strong>${unit.nama_produk}</strong></td>
              </tr>
              <tr>
                <th>Serial Number (SN)</th>
                <td><span class="sn-box">${unit.sn ? unit.sn : '[belum update]'}</span></td>
              </tr>
              <tr>
                <th>Kategori Alkes</th>
                <td>${unit.kategori}</td>
              </tr>
              <tr>
                <th>Lokasi Terpasang</th>
                <td>${unit.fasyankes_nama ? `${unit.fasyankes_nama} (${unit.fasyankes_kabupaten})` : unit.fasyankes_procuring}</td>
              </tr>
              <tr>
                <th>Pengadaan / Entity</th>
                <td>${unit.fasyankes_procuring}</td>
              </tr>
              <tr>
                <th>Tanggal Terinstall</th>
                <td>${formattedDate}</td>
              </tr>
              <tr>
                <th>Batch Produksi</th>
                <td>${unit.batch || 'BATCH-2024-01'}</td>
              </tr>
              <tr>
                <th>Status Kondisi Alat</th>
                <td>
                  <span class="status-badge ${unit.kondisi === 'Baik' ? 'status-baik' : unit.kondisi === 'Dalam Perbaikan' ? 'status-perbaikan' : 'status-rusak'}">
                    ${unit.kondisi.toUpperCase()}
                  </span>
                </td>
              </tr>
            </table>

            <div class="qr-side-card">
              ${qrCodeDataUrl ? `<img src="${qrCodeDataUrl}" alt="QR Code Digital" />` : ''}
              <div class="qr-label">QR DIGITAL ALAT</div>
              <div class="qr-sub">Scan untuk Akses Live</div>
            </div>
          </div>

          <div class="section-title">
            <span>RIWAYAT INSTALASI, SERVIS & PEMELIHARAAN</span>
            <span style="font-size: 8.5pt; font-weight: normal; color: #475569;">Total ${historyRows.length} Catatan</span>
          </div>

          <table class="history-table">
            <thead>
              <tr>
                <th style="width: 14%;">Tanggal</th>
                <th style="width: 15%;">Jenis</th>
                <th style="width: 38%;">Deskripsi / Masalah</th>
                <th style="width: 20%;">Tindakan Perbaikan</th>
                <th style="width: 13%;">Teknisi</th>
              </tr>
            </thead>
            <tbody>
              ${historyRows.map(row => `
                <tr>
                  <td><strong>${row.tanggal}</strong></td>
                  <td><strong>${row.jenis}</strong></td>
                  <td>${row.deskripsi}</td>
                  <td>${row.tindakan}</td>
                  <td>${row.teknisi}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>

          <div class="notice-box">
            <strong>Catatan Keaslian Dokumen:</strong> Sertifikat kepemilikan dan pemeliharaan ini dipublikasikan secara otomatis oleh Sistem Monitoring Alat Kesehatan PT IMEDIN. Seluruh riwayat dan status terhubung secara live ke server pusat monitoring IMEDIN.
          </div>

          <div class="footer-sign">
            <div>
              Diterbitkan Oleh:<br />
              <strong>PT IMEDIN Technical Service Center</strong>
            </div>
            <div class="sign-box">
              Penanggung Jawab Teknis
              <div class="sign-space"></div>
              ( _______________________ )
            </div>
          </div>

          <script>
            window.onload = function() {
              setTimeout(function() {
                window.print();
                window.close();
              }, 400);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const handleAddServisSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!deskripsiServis) return;

    addRiwayatServis({
      unit_id: unit.id,
      tanggal: new Date().toISOString(),
      jenis: jenisServis,
      deskripsi: deskripsiServis,
      tindakan_perbaikan: tindakanServis || undefined,
      teknisi_nama: currentProfile.nama,
      sumber: 'internal',
    });

    if (jenisServis === 'perbaikan') {
      updateUnit(unit.id, { kondisi: 'Baik' });
    } else if (jenisServis === 'kerusakan') {
      updateUnit(unit.id, { kondisi: 'Dalam Perbaikan' });
    }

    setDeskripsiServis('');
    setTindakanServis('');
    setShowAddServisModal(false);
  };

  const handleAssignLocationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const fas = fasyankesList.find((f) => f.id === selectedFasyankesId);
    if (!fas) return;

    updateUnit(unit.id, {
      fasyankes_id: fas.id,
      fasyankes_nama: fas.nama,
      fasyankes_provinsi: fas.provinsi,
      fasyankes_kabupaten: fas.kabupaten_kota,
    });
    setShowLocationModal(false);
  };

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      {/* Main Unit Card Bento Container */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
        {/* Card Header & Photo & Embedded QR */}
        <div className="relative bg-gradient-to-r from-indigo-600 via-indigo-700 to-blue-700 p-6 sm:p-8 text-white">
          <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
            
            {/* Left Column: Image & Details */}
            <div className="flex items-start gap-4 sm:gap-5">
              <img
                src={unit.foto_url}
                alt={unit.nama_produk}
                className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border-2 border-white/30 shadow-xl shrink-0 bg-slate-800"
              />
              <div className="space-y-1">
                <span className="inline-block text-[10px] uppercase tracking-wider font-extrabold bg-white/20 text-white backdrop-blur-md px-3 py-0.5 rounded-full mb-1">
                  {unit.kategori}
                </span>
                <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight leading-tight">{unit.nama_produk}</h1>
                
                {/* Serial Number Display */}
                <p className="text-xs font-mono text-indigo-100 pt-0.5">
                  <span className="font-semibold">Serial Number : </span>
                  <strong className="text-white bg-indigo-950/70 border border-indigo-400/30 px-2.5 py-0.5 rounded-lg font-mono text-xs inline-block">
                    {unit.sn ? unit.sn : '[belum update]'}
                  </strong>
                </p>

                <p className="text-xs text-indigo-100 pt-1 flex items-center gap-1.5 font-medium">
                  <Building2 className="w-4 h-4 text-indigo-200 shrink-0" />
                  {unit.fasyankes_nama ? (
                    <strong className="text-white font-bold">{unit.fasyankes_nama} ({unit.fasyankes_kabupaten})</strong>
                  ) : (
                    <span className="text-amber-200 font-bold bg-amber-900/40 px-2 py-0.5 rounded-md">
                      Belum Dipetakan ({unit.fasyankes_procuring})
                    </span>
                  )}
                </p>
              </div>
            </div>

            {/* Right Column: QR Code & Status & Report Button */}
            <div className="flex flex-wrap sm:flex-nowrap lg:flex-col items-center lg:items-end justify-between gap-4 shrink-0 w-full lg:w-auto pt-4 lg:pt-0 border-t lg:border-t-0 border-indigo-500/30">
              
              {/* Embedded Official QR Code Display (Full Barcode / QR Focus) */}
              {currentProfile.role !== 'Publik' ? (
                <button
                  type="button"
                  onClick={() => onOpenQRStudio(unit.id)}
                  title="Klik untuk Cetak / Studio Label QR"
                  className="bg-white p-2.5 rounded-2xl shadow-xl border border-white/80 text-slate-900 flex flex-col items-center justify-center shrink-0 hover:scale-105 transition-all group cursor-pointer"
                >
                  {qrCodeDataUrl ? (
                    <img
                      src={qrCodeDataUrl}
                      alt="Official QR Code"
                      className="w-28 h-28 sm:w-32 sm:h-32 rounded-xl border border-slate-100 object-contain p-1"
                    />
                  ) : (
                    <div className="w-28 h-28 bg-slate-100 rounded-xl flex items-center justify-center text-xs text-slate-400 font-bold">
                      QR
                    </div>
                  )}
                  <span className="text-[10px] font-extrabold text-indigo-700 group-hover:text-indigo-900 flex items-center gap-1 mt-1.5 bg-indigo-50 px-2.5 py-0.5 rounded-lg">
                    <Printer className="w-3 h-3" />
                    Cetak Label Barcode
                  </span>
                </button>
              ) : (
                <div className="bg-white p-2.5 rounded-2xl shadow-xl border border-white/80 text-slate-900 flex flex-col items-center justify-center shrink-0">
                  {qrCodeDataUrl ? (
                    <img
                      src={qrCodeDataUrl}
                      alt="Official QR Code"
                      className="w-28 h-28 sm:w-32 sm:h-32 rounded-xl border border-slate-100 object-contain p-1"
                    />
                  ) : (
                    <div className="w-28 h-28 bg-slate-100 rounded-xl flex items-center justify-center text-xs text-slate-400 font-bold">
                      QR
                    </div>
                  )}
                </div>
              )}

              {/* Condition Badge & Report Button */}
              <div className="flex items-center gap-3 w-full lg:w-auto justify-between lg:justify-end">
                <span
                  className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-black shadow-xs ${
                    unit.kondisi === 'Baik'
                      ? 'bg-emerald-500 text-white'
                      : unit.kondisi === 'Dalam Perbaikan'
                      ? 'bg-amber-400 text-slate-900 animate-pulse'
                      : 'bg-rose-600 text-white animate-pulse'
                  }`}
                >
                  {unit.kondisi === 'Baik' ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <AlertTriangle className="w-4 h-4" />
                  )}
                  {unit.kondisi}
                </span>

                <button
                  onClick={() => onOpenReportForm(unit.url_token)}
                  className="px-5 py-2.5 bg-white hover:bg-slate-50 text-indigo-700 font-extrabold text-xs rounded-full shadow-md flex items-center gap-1.5 transition-all hover:scale-105 active:scale-95 border border-white/50 cursor-pointer"
                >
                  <ShieldAlert className="w-4 h-4 text-indigo-600" />
                  Lapor Kerusakan
                </button>
              </div>

            </div>
          </div>
        </div>

        {/* Specs & Information Subgrid (3 Columns) */}
        <div className="p-6 grid grid-cols-1 sm:grid-cols-3 gap-4 bg-slate-50/90 border-b border-slate-200 text-xs">
          <div>
            <span className="text-slate-400 font-extrabold block uppercase text-[10px] tracking-wider">Tanggal Terinstall / Order</span>
            <p className="font-bold text-slate-900 mt-1">
              {new Date(unit.tanggal_order).toLocaleDateString('id-ID', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>

          <div>
            <span className="text-slate-400 font-extrabold block uppercase text-[10px] tracking-wider">Batch Produksi</span>
            <p className="font-mono font-bold text-slate-800 mt-1">{unit.batch || 'BATCH-2024-01'}</p>
          </div>

          <div>
            <span className="text-slate-400 font-extrabold block uppercase text-[10px] tracking-wider">Procuring Entity / Pengadaan</span>
            <p className="font-bold text-slate-800 mt-1">{unit.fasyankes_procuring}</p>
          </div>
        </div>

        {/* Internal Action Bar for Technicians / Admin */}
        {currentProfile.role !== 'Publik' && (
          <div className="p-4 sm:p-5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-indigo-500"></span>
              <span className="font-bold text-slate-200">Aksi Internal ({currentProfile.role}):</span>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={() => setShowPMModal(true)}
                className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl font-extrabold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer"
              >
                <Wrench className="w-4 h-4" />
                Jalankan Form PM (Inspeksi)
              </button>

              <button
                onClick={() => setShowAddServisModal(true)}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Input Catatan Servis
              </button>

              {!unit.fasyankes_id && (
                <button
                  onClick={() => setShowLocationModal(true)}
                  className="px-4 py-2 bg-amber-600 hover:bg-amber-500 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
                >
                  <MapPin className="w-4 h-4" />
                  Petakan Fasyankes
                </button>
              )}

              <button
                onClick={handlePrintKartu}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Print
              </button>

              <button
                onClick={() => onOpenQRStudio(unit.id)}
                className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl border border-slate-700 font-bold flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Cetak Studio Label
              </button>
            </div>
          </div>
        )}

        {/* Servicing & After-Sales Timeline Section - Accessible to Public & All */}
        <div className="p-6 sm:p-8 space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-4">
            <div>
              <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
                <Clock className="w-5 h-5 text-indigo-600" />
                Riwayat Instalasi, Layanan Purna-Jual & Servis
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Dokumentasi publik sejak tanggal alat terinstall dan seluruh pemeliharaan berkala
              </p>
            </div>
            <span className="text-xs text-indigo-600 bg-indigo-50 border border-indigo-200 px-3.5 py-1 rounded-full font-bold">
              {history.length + 1} Catatan
            </span>
          </div>

          <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
            {/* Initial Installation Event */}
            <div className="relative group">
              <div className="absolute -left-[23px] top-1 w-4 h-4 rounded-full border-2 border-white shadow-xs bg-blue-600" />
              <div className="bg-slate-50/80 rounded-2xl p-4 sm:p-5 border border-slate-200/80 space-y-1.5">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-xs uppercase tracking-wider text-blue-700 flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-blue-500" />
                    INSTALASI AWAL & PENYERAHAN ALAT
                  </span>
                  <span className="text-[11px] text-slate-500 font-mono font-semibold">
                    {new Date(unit.tanggal_order).toLocaleDateString('id-ID', {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed font-medium">
                  Unit terpasang dan beroperasi di {unit.fasyankes_nama || unit.fasyankes_procuring} ({unit.fasyankes_kabupaten || 'Wilayah Pengadaan'}). Garansi resmi purna-jual PT IMEDIN aktif.
                </p>
                <div className="pt-1.5 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-200/60">
                  <span>Oleh: <strong className="text-slate-700 font-bold">Tim Teknisi PT IMEDIN</strong></span>
                  <span className="uppercase tracking-wider font-extrabold text-[10px] text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">Sistem</span>
                </div>
              </div>
            </div>

            {/* Service & Maintenance History */}
            {history.map((h) => (
              <div key={h.id} className="relative group">
                {/* Circle Marker */}
                <div
                  className={`absolute -left-[23px] top-1 w-4 h-4 rounded-full border-2 border-white shadow-xs ${
                    h.jenis === 'instalasi'
                      ? 'bg-blue-600'
                      : h.jenis === 'kerusakan'
                      ? 'bg-rose-600 animate-pulse'
                      : 'bg-emerald-600'
                  }`}
                />

                <div className="bg-slate-50/80 rounded-2xl p-4 sm:p-5 border border-slate-200/80 space-y-2 hover:border-indigo-300 transition-all">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs uppercase tracking-wider text-slate-800 flex items-center gap-2">
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          h.jenis === 'instalasi'
                            ? 'bg-blue-500'
                            : h.jenis === 'kerusakan'
                            ? 'bg-rose-500'
                            : 'bg-emerald-500'
                        }`}
                      />
                      {h.jenis}
                    </span>
                    <span className="text-[11px] text-slate-500 font-mono font-semibold">
                      {new Date(h.tanggal).toLocaleDateString('id-ID', {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>

                  <p className="text-xs text-slate-700 leading-relaxed font-medium">{h.deskripsi}</p>

                  {h.tindakan_perbaikan && (
                    <div className="p-3.5 bg-emerald-50/90 rounded-2xl border border-emerald-200/80 text-emerald-900 text-xs mt-2 font-medium">
                      <strong className="block text-[10px] uppercase font-bold text-emerald-700 tracking-wider mb-0.5">Tindakan Perbaikan:</strong>
                      {h.tindakan_perbaikan}
                    </div>
                  )}

                  <div className="pt-2 flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-200/60">
                    <span>Oleh: <strong className="text-slate-700 font-bold">{h.teknisi_nama}</strong></span>
                    <span className="uppercase tracking-wider font-extrabold text-[10px] text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-full">{h.sumber}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Modal Add Service Log */}
      {showAddServisModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-sm">Input Service Log Baru</h3>
              <button onClick={() => setShowAddServisModal(false)} className="text-slate-400 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddServisSubmit} className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 mb-1">Jenis Tindakan</label>
                <select
                  value={jenisServis}
                  onChange={(e) => setJenisServis(e.target.value as any)}
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 font-semibold"
                >
                  <option value="PM">Preventive Maintenance (PM)</option>
                  <option value="kerusakan">Lapor Kerusakan Baru</option>
                  <option value="perbaikan">Perbaikan Selesai</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 mb-1">Deskripsi Catatan</label>
                <textarea
                  required
                  rows={3}
                  value={deskripsiServis}
                  onChange={(e) => setDeskripsiServis(e.target.value)}
                  placeholder="Deskripsikan kondisi alat, pergantian sparepart, atau hasil pengujian..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-rose-500"
                />
              </div>

              {jenisServis === 'perbaikan' && (
                <div>
                  <label className="block font-semibold text-slate-700 mb-1">
                    Tindakan Perbaikan & Solusi
                  </label>
                  <textarea
                    rows={2}
                    value={tindakanServis}
                    onChange={(e) => setTindakanServis(e.target.value)}
                    placeholder="misal: Penggantian kabel probe & kalibrasi ulang..."
                    className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 focus:ring-1 focus:ring-rose-500"
                  />
                </div>
              )}

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddServisModal(false)}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-rose-600 text-white font-semibold rounded-lg shadow-sm"
                >
                  Simpan Catatan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Assign Fasyankes Location */}
      {showLocationModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-slate-900 text-sm">Disambiguasi Lokasi Fasyankes</h3>
              <button onClick={() => setShowLocationModal(false)} className="text-slate-400 p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAssignLocationSubmit} className="space-y-3 text-xs">
              <p className="text-slate-600">
                Unit ini sebelumnya tercatat atas order <strong className="text-slate-900">{unit.fasyankes_procuring}</strong>. Pilih lokasi RSUD / Puskesmas instalasi aktual:
              </p>

              <select
                required
                value={selectedFasyankesId}
                onChange={(e) => setSelectedFasyankesId(e.target.value)}
                className="w-full bg-slate-50 border border-slate-300 rounded-lg p-2 text-xs font-semibold"
              >
                <option value="">-- Pilih Fasyankes --</option>
                {fasyankesList.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.nama} ({f.kabupaten_kota}, {f.provinsi})
                  </option>
                ))}
              </select>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowLocationModal(false)}
                  className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-lg"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-1.5 bg-amber-600 text-white font-semibold rounded-lg shadow-sm"
                >
                  Simpan Lokasi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* PM Execution Modal */}
      {showPMModal && (
        <PMAksekusiModal
          unit={unit}
          onClose={() => setShowPMModal(false)}
          onSuccess={(record) => {
            setShowPMModal(false);
            setViewingCertRecord(record);
          }}
        />
      )}

      {/* Certificate Modal */}
      {viewingCertRecord && (
        <PMCertificateModal
          record={viewingCertRecord}
          onClose={() => setViewingCertRecord(null)}
        />
      )}
    </div>
  );
};
