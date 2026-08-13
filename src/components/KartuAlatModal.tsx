import React from 'react';
import { KartuAlat } from './KartuAlat';
import { useApp } from '../context/AppContext';
import { getImedinLogoSvgString } from './ImedinLogo';
import QRCode from 'qrcode';
import { QrCode, X, Printer } from 'lucide-react';

interface KartuAlatModalProps {
  token: string | null;
  onClose: () => void;
  onOpenReportForm: (token: string) => void;
  onOpenQRStudio: (unitId?: string) => void;
  onSelectUnitToken: (token: string) => void;
}

export const KartuAlatModal: React.FC<KartuAlatModalProps> = ({
  token,
  onClose,
  onOpenReportForm,
  onOpenQRStudio,
  onSelectUnitToken,
}) => {
  const { units, servisList } = useApp();

  const unit = units.find(
    (u) => u.url_token === token || u.id === token
  ) || units[0];

  const handlePrintKartuModal = async () => {
    if (!unit) return;

    let qrCodeDataUrl = '';
    try {
      const scanUrl = `https://monitoring.imedin.id/alat/${unit.url_token}`;
      qrCodeDataUrl = await QRCode.toDataURL(scanUrl, {
        margin: 1,
        width: 250,
        color: { dark: '#0f172a', light: '#ffffff' },
      });
    } catch (err) {
      console.error('Failed to generate QR for print:', err);
    }

    const printWindow = window.open('', '_blank', 'width=900,height=900');
    if (!printWindow) {
      window.print();
      return;
    }

    const history = servisList.filter((s) => s.unit_id === unit.id);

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
          <title>KARTU DIGITAL ALAT KESEHATAN - ${unit.nama_produk}</title>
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
                <div class="brand-sub">KARTU DIGITAL ALAT KESEHATAN</div>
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
            <strong>Catatan Keaslian Dokumen:</strong> Kartu digital ini dipublikasikan secara otomatis oleh Sistem Monitoring Alat Kesehatan PT IMEDIN. Seluruh riwayat dan status terhubung secara live ke server pusat monitoring IMEDIN.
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

  React.useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xs z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-slate-100 rounded-3xl max-w-4xl w-full p-4 sm:p-6 shadow-2xl relative border border-slate-200/90 my-auto space-y-4">
        {/* Modal Header */}
        <div className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/80 shadow-2xs flex items-center justify-between gap-3 sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-600 text-white rounded-2xl shadow-sm">
              <QrCode className="w-5 h-5 sm:w-6 sm:h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-slate-900 text-base sm:text-lg tracking-tight">
                  Kartu Digital Alat Kesehatan
                </h3>
                <span className="hidden sm:inline-block text-[10px] font-bold bg-indigo-50 text-indigo-700 border border-indigo-200/80 px-2.5 py-0.5 rounded-full uppercase">
                  Pop-up Detail
                </span>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Spesifikasi, Status Garansi, Histori Servis & Pelaporan Kerusakan
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handlePrintKartuModal}
              className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
              title="Cetak Kartu Digital (A4 Layout High Contrast)"
            >
              <Printer className="w-4 h-4" />
              <span className="hidden sm:inline">Cetak Kartu</span>
            </button>

            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-2xl transition-colors cursor-pointer shrink-0"
              title="Tutup Kartu Alat"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
        </div>

        {/* Embedded KartuAlat Component */}
        <KartuAlat
          token={token}
          onOpenReportForm={(reportToken) => {
            onClose();
            onOpenReportForm(reportToken);
          }}
          onOpenQRStudio={(unitId) => {
            onClose();
            onOpenQRStudio(unitId);
          }}
          onSelectUnitToken={onSelectUnitToken}
          onClose={onClose}
        />

        {/* Bottom Actions Bar */}
        <div className="flex items-center justify-between pt-2 border-t border-slate-200/80">
          <button
            onClick={handlePrintKartuModal}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 transition-all shadow-xs cursor-pointer"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Kartu Digital</span>
          </button>

          <button
            onClick={onClose}
            className="px-6 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold rounded-2xl text-xs transition-all shadow-sm cursor-pointer"
          >
            Tutup Pop-up
          </button>
        </div>
      </div>
    </div>
  );
};
