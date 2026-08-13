import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { UnitAlat } from '../types';
import QRCode from 'qrcode';
import {
  Printer,
  QrCode,
  X,
  Download,
  Check
} from 'lucide-react';

interface QRGeneratorModalProps {
  initialUnitId?: string;
  onClose: () => void;
}

export const QRGeneratorModal: React.FC<QRGeneratorModalProps> = ({
  initialUnitId,
  onClose,
}) => {
  const { units, addQRLog, qrLogs } = useApp();

  const [selectedUnitId, setSelectedUnitId] = useState<string>(
    initialUnitId || (units[0]?.id || '')
  );

  const [sizePreset, setSizePreset] = useState<string>('70x40');
  const [customWidthMm, setCustomWidthMm] = useState<number>(70);
  const [customHeightMm, setCustomHeightMm] = useState<number>(40);
  const [reprintReason, setReprintReason] = useState('');
  const [isReprinting, setIsReprinting] = useState(false);
  const [qrCanvasUrl, setQrCanvasUrl] = useState<string>('');
  const [previewLabelUrl, setPreviewLabelUrl] = useState<string>('');

  const targetUnit = units.find((u) => u.id === selectedUnitId) || units[0];

  useEffect(() => {
    if (!targetUnit) return;
    const url = `https://monitoring.imedin.id/alat/${targetUnit.url_token}`;
    QRCode.toDataURL(url, {
      margin: 1,
      width: 400,
      color: { dark: '#0f172a', light: '#ffffff' },
    })
      .then((dataUrl) => setQrCanvasUrl(dataUrl))
      .catch((err) => console.error('Gagal generate QR Code:', err));
  }, [targetUnit]);

  // Generate preview label PNG
  useEffect(() => {
    if (!targetUnit || !qrCanvasUrl) return;
    
    const scale = 2; // Lower scale for preview is fine
    const canvas = document.createElement('canvas');
    const pxPerMm = 11.8 * (scale / 2);
    const canvasWidth = Math.round(customWidthMm * pxPerMm);
    const canvasHeight = Math.round(customHeightMm * pxPerMm);

    canvas.width = canvasWidth;
    canvas.height = canvasHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    ctx.strokeStyle = '#0f172a';
    ctx.lineWidth = 3 * scale;
    const pad = 4 * scale;
    ctx.strokeRect(pad, pad, canvasWidth - pad * 2, canvasHeight - pad * 2);

    ctx.fillStyle = '#0f172a';
    ctx.font = `bold ${Math.max(12, Math.round(canvasHeight * 0.12))}px sans-serif`;
    ctx.fillText('PT IMEDIN', pad + 10 * scale, pad + 20 * scale);

    ctx.fillStyle = '#0f172a';
    const badgeX = pad + 10 * scale + ctx.measureText('PT IMEDIN').width + 8 * scale;
    ctx.fillRect(badgeX, pad + 8 * scale, 40 * scale, 14 * scale);
    ctx.fillStyle = '#ffffff';
    ctx.font = `bold ${Math.max(8, Math.round(canvasHeight * 0.07))}px sans-serif`;
    ctx.fillText('OFFICIAL', badgeX + 4 * scale, pad + 18 * scale);

    ctx.fillStyle = '#1e293b';
    ctx.font = `bold ${Math.max(10, Math.round(canvasHeight * 0.09))}px sans-serif`;
    const prodName = targetUnit.nama_produk.length > 35 ? targetUnit.nama_produk.substring(0, 32) + '...' : targetUnit.nama_produk;
    ctx.fillText(prodName, pad + 10 * scale, pad + 38 * scale);

    if (targetUnit.sn) {
      ctx.fillStyle = '#4f46e5';
      ctx.font = `bold ${Math.max(9, Math.round(canvasHeight * 0.085))}px monospace`;
      ctx.fillText(`SN: ${targetUnit.sn}`, pad + 10 * scale, pad + 54 * scale);
    }

    ctx.fillStyle = '#64748b';
    ctx.font = `${Math.max(8, Math.round(canvasHeight * 0.07))}px sans-serif`;
    const locationStr = `Lokasi: ${targetUnit.fasyankes_nama || targetUnit.fasyankes_procuring}`;
    const truncatedLoc = locationStr.length > 38 ? locationStr.substring(0, 35) + '...' : locationStr;
    ctx.fillText(truncatedLoc, pad + 10 * scale, pad + 68 * scale);

    const qrImg = new Image();
    qrImg.crossOrigin = 'anonymous';
    qrImg.onload = () => {
      const qrSize = Math.min(canvasHeight - pad * 3, canvasWidth * 0.38);
      const qrX = canvasWidth - qrSize - pad - 10 * scale;
      const qrY = (canvasHeight - qrSize) / 2;
      ctx.drawImage(qrImg, qrX, qrY, qrSize, qrSize);
      setPreviewLabelUrl(canvas.toDataURL('image/png'));
    };
    qrImg.src = qrCanvasUrl;

  }, [targetUnit, qrCanvasUrl, customWidthMm, customHeightMm]);

  // Handle Download PNG Label Image
  const handleDownloadLabel = () => {
    if (!targetUnit || !previewLabelUrl) return;
    
    const link = document.createElement('a');
    link.download = `Label_QR_${targetUnit.sn || targetUnit.id}_${customWidthMm}x${customHeightMm}mm.png`;
    link.href = previewLabelUrl; // use the preview URL or we can re-generate with higher scale
    link.click();

    addQRLog(
      targetUnit.id,
      targetUnit.sn,
      'download',
      `Unduh label PNG (${customWidthMm}x${customHeightMm}mm)`
    );
  };

  // Handle Printable Pop-up Window
  const handleTriggerPrint = () => {
    if (!targetUnit) return;

    if (isReprinting && !reprintReason.trim()) {
      alert('Harap isi alasan cetak ulang (reprint) untuk dicatat di log audit.');
      return;
    }

    addQRLog(
      targetUnit.id,
      targetUnit.sn,
      isReprinting ? 'reprint' : 'print',
      isReprinting ? `Cetak Ulang: ${reprintReason}` : `Cetak label ukuran ${customWidthMm}x${customHeightMm}mm`
    );

    // Open dedicated print popup
    const printWindow = window.open('', '_blank', 'width=700,height=600');
    if (printWindow) {
      printWindow.document.write(`
        <!DOCTYPE html>
        <html>
          <head>
            <title>Cetak Label - ${targetUnit.nama_produk}</title>
            <style>
              @page {
                size: ${customWidthMm}mm ${customHeightMm}mm;
                margin: 0;
              }
              html, body {
                margin: 0;
                padding: 0;
                width: ${customWidthMm}mm;
                height: ${customHeightMm}mm;
                font-family: system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
                background: #ffffff;
                color: #0f172a;
              }
              .label-box {
                width: 100%;
                height: 100%;
                box-sizing: border-box;
                padding: 3mm 4mm;
                border: 2px solid #000000;
                display: flex;
                align-items: center;
                justify-content: space-between;
                page-break-inside: avoid;
              }
              .info {
                flex: 1;
                display: flex;
                flex-direction: column;
                justify-content: center;
                padding-right: 2mm;
              }
              .header {
                display: flex;
                align-items: center;
                gap: 4px;
                margin-bottom: 2px;
              }
              .brand {
                font-weight: 900;
                font-size: 11pt;
                color: #000;
                letter-spacing: -0.5px;
              }
              .badge {
                font-size: 6.5pt;
                font-weight: 800;
                background: #000000;
                color: #ffffff;
                padding: 1px 4px;
                border-radius: 2px;
              }
              .title {
                font-weight: 700;
                font-size: 8.5pt;
                color: #1e293b;
                margin: 1px 0;
                line-height: 1.2;
              }
              .sn {
                font-family: monospace;
                font-weight: 800;
                font-size: 8pt;
                color: #4f46e5;
                margin: 2px 0;
              }
              .loc {
                font-size: 6.5pt;
                color: #64748b;
                margin-top: 1px;
              }
              .qr-container {
                display: flex;
                align-items: center;
                justify-content: center;
                flex-shrink: 0;
              }
              .qr-img {
                width: ${Math.min(customHeightMm - 6, 35)}mm;
                height: ${Math.min(customHeightMm - 6, 35)}mm;
                object-fit: contain;
              }
            </style>
          </head>
          <body>
            <div class="label-box">
              <div class="info">
                <div class="header">
                  <span class="brand">PT IMEDIN</span>
                  <span class="badge">OFFICIAL</span>
                </div>
                <div class="title">${targetUnit.nama_produk}</div>
                ${targetUnit.sn ? `<div class="sn">SN: ${targetUnit.sn}</div>` : ''}
                <div class="loc">Lokasi: ${targetUnit.fasyankes_nama || targetUnit.fasyankes_procuring}</div>
              </div>
              <div class="qr-container">
                ${qrCanvasUrl ? `<img src="${qrCanvasUrl}" class="qr-img" />` : ''}
              </div>
            </div>
            <script>
              window.onload = function() {
                setTimeout(function() {
                  window.print();
                  window.close();
                }, 300);
              };
            </script>
          </body>
        </html>
      `);
      printWindow.document.close();
    } else {
      // Fallback
      window.print();
    }
  };

  React.useEffect(() => {
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, []);

  const unitLogs = qrLogs.filter((l) => l.unit_id === targetUnit?.id);

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl space-y-6 my-auto border border-slate-200">
        {/* Modal Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl border border-indigo-200/80">
              <QrCode className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base sm:text-lg tracking-tight">
                Studio Cetak Label QR Code
              </h3>
              <p className="text-xs text-slate-500">Standardisasi Cetak Label Stiker Thermal IMEDIN</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-slate-600 p-1.5 rounded-xl transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selected Unit Info Card & Size Preset */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
          <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200/80 flex flex-col justify-center">
            <div className="flex items-center justify-between mb-0.5">
              <span className="text-[10px] uppercase font-bold text-slate-400">Unit Alat Terpilih</span>
              {units.length > 1 && (
                <select
                  value={selectedUnitId}
                  onChange={(e) => setSelectedUnitId(e.target.value)}
                  className="bg-white border border-slate-200 rounded-lg px-2 py-0.5 text-[10px] font-bold text-indigo-600 focus:outline-none"
                >
                  {units.map((u) => (
                    <option key={u.id} value={u.id}>
                      Ganti: {u.nama_produk.substring(0, 20)}...
                    </option>
                  ))}
                </select>
              )}
            </div>
            <p className="font-extrabold text-slate-900 text-sm leading-tight">{targetUnit?.nama_produk}</p>
            {targetUnit?.sn ? (
              <p className="font-mono text-xs text-indigo-600 font-bold mt-0.5">SN: {targetUnit.sn}</p>
            ) : (
              <p className="text-[11px] text-slate-400 mt-0.5">- (Belum ada Serial Number)</p>
            )}
          </div>

          <div>
            <label className="block font-bold text-slate-800 mb-1.5">Ukuran Label Stiker Thermal</label>
            <select
              value={sizePreset}
              onChange={(e) => {
                const val = e.target.value;
                setSizePreset(val);
                if (val === '30x20') { setCustomWidthMm(30); setCustomHeightMm(20); }
                else if (val === '50x25') { setCustomWidthMm(50); setCustomHeightMm(25); }
                else if (val === '70x40') { setCustomWidthMm(70); setCustomHeightMm(40); }
                else if (val === '100x70') { setCustomWidthMm(100); setCustomHeightMm(70); }
              }}
              className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 font-bold text-slate-900 focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500 text-xs"
            >
              <option value="30x20">30 × 20 mm (Kecil - Stethoscope, etc.)</option>
              <option value="50x25">50 × 25 mm (Sedang - Doppler, Oximeter)</option>
              <option value="70x40">70 × 40 mm (Standar - Suction, DWS, Kit)</option>
              <option value="100x70">100 × 70 mm (Besar - USG, Patient Monitor)</option>
              <option value="custom">Custom Ukuran (Sesuai Keinginan mm)</option>
            </select>
          </div>
        </div>

        {/* Custom Print Sizing Controls if Custom selected */}
        {sizePreset === 'custom' && (
          <div className="bg-indigo-50/70 p-3.5 rounded-2xl border border-indigo-100/90 flex flex-wrap items-center justify-between gap-3 text-xs">
            <span className="font-bold text-indigo-950">Set Ukuran Cetak Label Custom:</span>
            <div className="flex items-center gap-2">
              <label className="text-[11px] font-bold text-indigo-800">Lebar:</label>
              <input
                type="number"
                min="10"
                max="300"
                value={customWidthMm}
                onChange={(e) => setCustomWidthMm(Number(e.target.value))}
                className="w-16 bg-white border border-indigo-200 rounded-xl px-2.5 py-1 text-center font-bold text-indigo-950 font-mono text-xs focus:ring-2 focus:ring-indigo-400"
              />
              <span className="font-bold text-indigo-400">×</span>
              <label className="text-[11px] font-bold text-indigo-800">Tinggi:</label>
              <input
                type="number"
                min="10"
                max="300"
                value={customHeightMm}
                onChange={(e) => setCustomHeightMm(Number(e.target.value))}
                className="w-16 bg-white border border-indigo-200 rounded-xl px-2.5 py-1 text-center font-bold text-indigo-950 font-mono text-xs focus:ring-2 focus:ring-indigo-400"
              />
              <span className="text-indigo-700 font-bold">mm</span>
            </div>
          </div>
        )}

        {/* Label Preview Card Bento */}
        <div className="bg-slate-50 p-6 rounded-3xl border border-slate-200/80 flex flex-col items-center justify-center space-y-3">
          <span className="text-[10px] uppercase font-extrabold tracking-wider text-slate-400">
            Preview Hasil Cetak Label Thermal ({customWidthMm}×{customHeightMm} MM)
          </span>
          <div
            className="bg-white rounded-xl shadow-2xs flex items-center justify-center max-w-md w-full overflow-hidden p-2"
            style={{ minHeight: "120px" }}
          >
            {previewLabelUrl ? (
              <img src={previewLabelUrl} alt="Label Preview" className="max-w-full object-contain" style={{ maxHeight: "200px" }} />
            ) : (
              <p className="text-xs text-slate-400">Memuat preview...</p>
            )}
          </div>
        </div>

        {/* Audit Log & Reprint Toggle */}
        <div className="space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <label className="flex items-center gap-2 cursor-pointer font-bold text-slate-800">
              <input
                type="checkbox"
                checked={isReprinting}
                onChange={(e) => setIsReprinting(e.target.checked)}
                className="w-4 h-4 text-indigo-600 rounded-md border-slate-300 focus:ring-indigo-500"
              />
              Ini adalah Cetak Ulang (Reprint) - Wajib Alasan Audit
            </label>
          </div>

          {isReprinting && (
            <div>
              <input
                type="text"
                placeholder="Isi alasan cetak ulang, misal: Stiker lama memudar/rusak saat pembersihan alat..."
                value={reprintReason}
                onChange={(e) => setReprintReason(e.target.value)}
                className="w-full bg-slate-50 border border-indigo-300 rounded-2xl p-3 text-xs focus:ring-2 focus:ring-indigo-100 font-medium"
              />
            </div>
          )}

          {/* Log History */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 max-h-32 overflow-y-auto space-y-1 text-[11px]">
            <span className="font-extrabold text-slate-700 block mb-1">Riwayat Log Cetak (Audit Trail):</span>
            {unitLogs.length === 0 ? (
              <p className="text-slate-400">Belum ada riwayat cetak.</p>
            ) : (
              unitLogs.map((l) => (
                <div key={l.id} className="flex items-center justify-between text-slate-600 font-medium">
                  <span>
                    <strong className="text-slate-900 uppercase font-bold">{l.aksi}</strong> oleh {l.user_nama} ({l.catatan})
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono">
                    {new Date(l.timestamp).toLocaleTimeString('id-ID')}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
          <button
            onClick={onClose}
            className="px-5 py-2.5 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-2xl font-bold text-xs transition-all"
          >
            Tutup
          </button>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadLabel}
              className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl shadow-md shadow-emerald-100 text-xs flex items-center gap-2 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4" />
              Unduh Gambar PNG
            </button>

            <button
              onClick={handleTriggerPrint}
              className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl shadow-md shadow-indigo-100 text-xs flex items-center gap-2 transition-all cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Cetak Label Sekarang
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

