import React, { useState, useRef } from 'react';
import * as XLSX from 'xlsx';
import { useApp } from '../context/AppContext';
import { UnitAlat, ProductMasterItem } from '../types';
import {
  FileSpreadsheet,
  Upload,
  Download,
  X,
  CheckCircle2,
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  FileText,
  Check,
  RefreshCw,
  Sparkles,
  Package
} from 'lucide-react';

interface ExcelUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  mode?: 'unit' | 'product_master';
  onSuccessImport?: (importedCount: number) => void;
}

interface ParsedUnitRow {
  index: number;
  raw: Record<string, any>;
  nama_produk: string;
  sn: string;
  kategori: string;
  fasyankes_nama: string;
  fasyankes_provinsi: string;
  fasyankes_kabupaten: string;
  kondisi: string;
  fasyankes_procuring: string;
  tahun_order: number;
  batch: string;
  id_paket_asal: string;
  isValid: boolean;
  isDuplicateSn: boolean;
  validationError?: string;
}

interface ParsedProductMasterRow {
  index: number;
  raw: Record<string, any>;
  kode: string;
  nama: string;
  kategori: string;
  merk: string;
  masa_garansi_bulan: number;
  deskripsi: string;
  spesifikasi: string;
  isValid: boolean;
  isDuplicateKode: boolean;
  validationError?: string;
}

export const ExcelUploadModal: React.FC<ExcelUploadModalProps> = ({
  isOpen,
  onClose,
  mode = 'unit',
  onSuccessImport,
}) => {
  const { bulkAddUnits, units, fasyankesList, productsMaster, bulkAddProductsMaster } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [dragActive, setDragActive] = useState(false);
  const [fileName, setFileName] = useState<string>('');
  const [fileSize, setFileSize] = useState<string>('');
  const [parsedUnitRows, setParsedUnitRows] = useState<ParsedUnitRow[]>([]);
  const [parsedProductRows, setParsedProductRows] = useState<ParsedProductMasterRow[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [importSuccess, setImportSuccess] = useState<number | null>(null);

  React.useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const existingSNs = new Set(units.map((u) => u.sn?.toLowerCase().trim()).filter(Boolean));
  const existingKodes = new Set(productsMaster.map((p) => p.kode?.toLowerCase().trim()).filter(Boolean));

  // Template Downloader
  const handleDownloadTemplate = () => {
    if (mode === 'product_master') {
      const templateData = [
        {
          'Kode Produk': 'IMD-CENT-200',
          'Nama Produk / Model': 'Centrifuge CS-200 Digital',
          'Kategori': 'Device',
          'Merk / Brand': 'IMEDIN',
          'Masa Garansi (Bulan)': 12,
          'Deskripsi': 'Alat pemisah spesimen laboratorium digital berkecepatan tinggi.',
          'Spesifikasi': 'Maksimal 4000 RPM, Rotor 24 tabung x 1.5ml, Power 220V/50Hz'
        },
        {
          'Kode Produk': 'IMD-MICRO-1000',
          'Nama Produk / Model': 'Micropipette Variable 100-1000ul',
          'Kategori': 'BMHP / Non-Device',
          'Merk / Brand': 'IMEDIN',
          'Masa Garansi (Bulan)': 12,
          'Deskripsi': 'Mikropipet presisi tinggi untuk laboratorium diagnostik.',
          'Spesifikasi': 'Volume range 100-1000 µl, Autoclavable tip cone'
        },
        {
          'Kode Produk': 'IMD-REAG-POC',
          'Nama Produk / Model': 'Reagent Photometer Point-of-Care',
          'Kategori': 'Reagen',
          'Merk / Brand': 'IMEDIN',
          'Masa Garansi (Bulan)': 6,
          'Deskripsi': 'Reagen siap pakai untuk pengujian sampel darah cepat.',
          'Spesifikasi': 'Kemasan 100 test/kit, Simpan suhu 2-8°C'
        }
      ];

      const worksheet = XLSX.utils.json_to_sheet(templateData);
      worksheet['!cols'] = [
        { wch: 18 }, // Kode
        { wch: 32 }, // Nama
        { wch: 18 }, // Kategori
        { wch: 15 }, // Merk
        { wch: 22 }, // Masa Garansi
        { wch: 40 }, // Deskripsi
        { wch: 45 }  // Spesifikasi
      ];

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Template_Master_Produk');
      XLSX.writeFile(workbook, 'Template_Import_Master_Produk_IMEDIN.xlsx');
    } else {
      const templateData = [
        {
          'Nama Produk / Model': 'Centrifuge CS-200 Digital',
          'Serial Number (SN)': 'SN-2026-901',
          'Kategori': 'Device',
          'Nama Fasyankes / Rumah Sakit': 'RSUD Anutapura Palu',
          'Provinsi': 'SULAWESI TENGAH',
          'Kabupaten / Kota': 'KOTA PALU',
          'Kondisi': 'Baik',
          'Dinas Pengadaan': 'Dinkes Provinsi Sulawesi Tengah',
          'Tahun Order': 2026,
          'Batch': 'BATCH-2026-03',
          'ID Paket Asal': 'PAKET-2026-EXCEL-01'
        },
        {
          'Nama Produk / Model': 'Micropipette Variable 100-1000ul',
          'Serial Number (SN)': 'SN-2026-902',
          'Kategori': 'BMHP / Non-Device',
          'Nama Fasyankes / Rumah Sakit': 'Puskesmas Kamonji',
          'Provinsi': 'SULAWESI TENGAH',
          'Kabupaten / Kota': 'KOTA PALU',
          'Kondisi': 'Baik',
          'Dinas Pengadaan': 'Dinkes Kota Palu',
          'Tahun Order': 2026,
          'Batch': 'BATCH-2026-03',
          'ID Paket Asal': 'PAKET-2026-EXCEL-01'
        },
        {
          'Nama Produk / Model': 'Reagent Photometer Point-of-Care',
          'Serial Number (SN)': 'SN-2026-903',
          'Kategori': 'Reagen',
          'Nama Fasyankes / Rumah Sakit': 'RSUD Undata Palu',
          'Provinsi': 'SULAWESI TENGAH',
          'Kabupaten / Kota': 'KOTA PALU',
          'Kondisi': 'Baik',
          'Dinas Pengadaan': 'Dinkes Provinsi Sulawesi Tengah',
          'Tahun Order': 2026,
          'Batch': 'BATCH-2026-03',
          'ID Paket Asal': 'PAKET-2026-EXCEL-01'
        }
      ];

      const worksheet = XLSX.utils.json_to_sheet(templateData);
      worksheet['!cols'] = [
        { wch: 32 },
        { wch: 20 },
        { wch: 18 },
        { wch: 28 },
        { wch: 20 },
        { wch: 18 },
        { wch: 12 },
        { wch: 32 },
        { wch: 12 },
        { wch: 18 },
        { wch: 22 }
      ];

      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, 'Template_Import_Unit');
      XLSX.writeFile(workbook, 'Template_Import_Unit_IMEDIN.xlsx');
    }
  };

  const processExcelFile = (file: File) => {
    setIsLoading(true);
    setFileName(file.name);
    setFileSize((file.size / 1024).toFixed(1) + ' KB');
    setImportSuccess(null);

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array', cellDates: true });

        // Find sheet that contains actual data
        let bestSheetName = workbook.SheetNames[0];
        for (const name of workbook.SheetNames) {
          const sheet = workbook.Sheets[name];
          const rows = XLSX.utils.sheet_to_json<any[]>(sheet, { header: 1, defval: '' });
          if (rows.length > 1) {
            bestSheetName = name;
            break;
          }
        }

        const worksheet = workbook.Sheets[bestSheetName];
        const rows2D = XLSX.utils.sheet_to_json<any[]>(worksheet, { header: 1, defval: '' });

        if (!rows2D || rows2D.length === 0) {
          alert('File Excel kosong atau tidak terdeteksi data.');
          setIsLoading(false);
          return;
        }

        // Dynamically find header row in top 15 rows
        const knownKeywords = [
          'nama', 'produk', 'model', 'item', 'alat', 'barang', 'equipment', 'product', 'uraian',
          'sn', 'serial', 'seri', 'fasyankes', 'rumah sakit', 'rs', 'puskesmas', 'kategori',
          'provinsi', 'kabupaten', 'kota', 'dinas', 'tahun', 'batch', 'paket', 'kode', 'merk',
          'garansi', 'deskripsi', 'spesifikasi', 'customer', 'pelanggan', 'instansi'
        ];

        let headerIdx = 0;
        let maxMatches = 0;

        const maxScan = Math.min(15, rows2D.length);
        for (let r = 0; r < maxScan; r++) {
          const rowArr = rows2D[r];
          if (!Array.isArray(rowArr)) continue;
          let matches = 0;
          for (const cell of rowArr) {
            const str = String(cell || '').toLowerCase().trim();
            if (knownKeywords.some((k) => str.includes(k))) {
              matches++;
            }
          }
          if (matches > maxMatches) {
            maxMatches = matches;
            headerIdx = r;
          }
        }

        const headers = (rows2D[headerIdx] || []).map((h: any) => String(h || '').trim());
        const dataRows = rows2D.slice(headerIdx + 1);

        const getColIdx = (keywords: string[]): number => {
          return headers.findIndex((h: string) => {
            const cleanH = h.toLowerCase();
            return keywords.some((k) => cleanH.includes(k));
          });
        };

        if (mode === 'product_master') {
          const idxKode = getColIdx(['kode', 'code', 'sku', 'id produk', 'part number', 'part no', 'kode_produk']);
          const idxNama = getColIdx(['nama', 'produk', 'model', 'item', 'alat', 'barang', 'product', 'uraian', 'tipe']);
          const idxKat = getColIdx(['kategori', 'category', 'tipe', 'jenis']);
          const idxMerk = getColIdx(['merk', 'brand', 'manufacture', 'produsen', 'pabrikan']);
          const idxGaransi = getColIdx(['garansi', 'warranty', 'masa garansi', 'bulan']);
          const idxDesk = getColIdx(['deskripsi', 'desc', 'keterangan', 'detail']);
          const idxSpek = getColIdx(['spesifikasi', 'spec', 'fitur', 'spek']);

          const processed: ParsedProductMasterRow[] = [];

          dataRows.forEach((row) => {
            if (!Array.isArray(row) || row.every((cell) => String(cell || '').trim() === '')) return;

            let rawNama = idxNama !== -1 ? String(row[idxNama] || '').trim() : '';
            if (!rawNama) {
              for (let c = 0; c < row.length; c++) {
                const val = String(row[c] || '').trim();
                if (val.length > 2 && !val.toUpperCase().startsWith('IMD') && !val.toUpperCase().startsWith('SKU')) {
                  rawNama = val;
                  break;
                }
              }
            }

            let rawKode = idxKode !== -1 ? String(row[idxKode] || '').trim() : '';
            if (!rawKode) {
              rawKode = `IMD-PROD-${Math.floor(100 + Math.random() * 899)}`;
            }

            let rawKat = idxKat !== -1 ? String(row[idxKat] || '').trim() : '';
            let kategori = 'Device';
            if (rawKat) {
              const kLower = rawKat.toLowerCase();
              if (kLower.includes('bmhp') || kLower.includes('non-device') || kLower.includes('consumable')) kategori = 'BMHP / Non-Device';
              else if (kLower.includes('reagen') || kLower.includes('reagent')) kategori = 'Reagen';
              else if (kLower.includes('infra') || kLower.includes('lain')) kategori = 'Infrastruktur/Lainnya';
            }

            let rawMerk = idxMerk !== -1 ? String(row[idxMerk] || '').trim() : 'IMEDIN';
            if (!rawMerk) rawMerk = 'IMEDIN';

            let rawGaransi = idxGaransi !== -1 ? String(row[idxGaransi] || '').trim() : '12';
            let garansiBulan = parseInt(rawGaransi, 10) || 12;

            let rawDesk = idxDesk !== -1 ? String(row[idxDesk] || '').trim() : '';
            let rawSpek = idxSpek !== -1 ? String(row[idxSpek] || '').trim() : '';

            const isDuplicateKode = Boolean(rawKode && existingKodes.has(rawKode.toLowerCase()));
            const isValid = Boolean(rawNama && rawNama.length >= 2);

            processed.push({
              index: processed.length + 1,
              raw: row,
              kode: rawKode,
              nama: rawNama || 'Produk Master IMEDIN',
              kategori,
              merk: rawMerk,
              masa_garansi_bulan: garansiBulan,
              deskripsi: rawDesk,
              spesifikasi: rawSpek,
              isValid,
              isDuplicateKode,
              validationError: !rawNama ? 'Nama Produk Tidak Ditemukan' : undefined,
            });
          });

          setParsedProductRows(processed);
        } else {
          // Unit Import Mode
          const idxNama = getColIdx(['nama', 'produk', 'model', 'item', 'alat', 'barang', 'equipment', 'product', 'uraian', 'deskripsi barang']);
          const idxSn = getColIdx(['sn', 'serial', 'seri', 'no seri', 'nomor seri', 's/n', 'serial_number', 'no. seri']);
          const idxKat = getColIdx(['kategori', 'category', 'tipe', 'jenis', 'golongan']);
          const idxFas = getColIdx(['fasyankes', 'rumah sakit', 'rs', 'puskesmas', 'lokasi', 'instansi', 'tujuan', 'penerima', 'customer', 'pelanggan', 'klinik']);
          const idxProv = getColIdx(['provinsi', 'prov', 'province', 'propinsi']);
          const idxKab = getColIdx(['kabupaten', 'kota', 'kab', 'city', 'regency', 'kab/kota']);
          const idxKond = getColIdx(['kondisi', 'condition', 'status', 'keadaan', 'kelayakan']);
          const idxProc = getColIdx(['dinas', 'pengadaan', 'procuring', 'instansi pengadaan', 'penyedia', 'sumber dana', 'anggaran']);
          const idxTahun = getColIdx(['tahun', 'year', 'tahun order', 'tgl', 'tanggal', 'date', 'tahun pengadaan']);
          const idxBatch = getColIdx(['batch', 'lot', 'kelompok', 'po', 'so']);
          const idxPaket = getColIdx(['paket', 'id paket', 'no paket', 'kontrak', 'no kontrak', 'nomor order', 'order id', 'no so', 'so']);

          const processed: ParsedUnitRow[] = [];

          dataRows.forEach((row) => {
            if (!Array.isArray(row) || row.every((cell) => String(cell || '').trim() === '')) return;

            let rawNama = idxNama !== -1 ? String(row[idxNama] || '').trim() : '';
            if (!rawNama) {
              for (let c = 0; c < row.length; c++) {
                const val = String(row[c] || '').trim();
                if (
                  val.length > 2 &&
                  !val.toUpperCase().startsWith('SN') &&
                  !val.toUpperCase().startsWith('RS') &&
                  !val.match(/^\d+$/)
                ) {
                  rawNama = val;
                  break;
                }
              }
            }

            let rawSn = idxSn !== -1 ? String(row[idxSn] || '').trim() : '';
            if (!rawSn) {
              rawSn = `SN-AUTO-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
            }

            let rawKat = idxKat !== -1 ? String(row[idxKat] || '').trim() : '';
            let kategori = 'Device';
            if (rawKat) {
              const kLower = rawKat.toLowerCase();
              if (kLower.includes('bmhp') || kLower.includes('non-device') || kLower.includes('consumable')) kategori = 'BMHP / Non-Device';
              else if (kLower.includes('reagen') || kLower.includes('reagent')) kategori = 'Reagen';
              else if (kLower.includes('infra') || kLower.includes('lain')) kategori = 'Infrastruktur/Lainnya';
            } else if (rawNama) {
              const nLower = rawNama.toLowerCase();
              if (nLower.includes('reagen') || nLower.includes('reagent') || nLower.includes('test kit')) kategori = 'Reagen';
              else if (nLower.includes('bmhp') || nLower.includes('masker') || nLower.includes('pipette tip') || nLower.includes('spuit')) kategori = 'BMHP / Non-Device';
            }

            let rawFas = idxFas !== -1 ? String(row[idxFas] || '').trim() : '';
            let rawProv = idxProv !== -1 ? String(row[idxProv] || '').trim() : 'SULAWESI TENGAH';
            if (!rawProv) rawProv = 'SULAWESI TENGAH';

            let rawKab = idxKab !== -1 ? String(row[idxKab] || '').trim() : 'KOTA PALU';
            if (!rawKab) rawKab = 'KOTA PALU';

            let rawKond = idxKond !== -1 ? String(row[idxKond] || '').trim() : 'Baik';
            let kondisi = 'Baik';
            if (rawKond) {
              const kLower = rawKond.toLowerCase();
              if (kLower.includes('rusak')) kondisi = 'Rusak';
              else if (kLower.includes('perbaikan') || kLower.includes('servis')) kondisi = 'Dalam Perbaikan';
            }

            let rawProc = idxProc !== -1 ? String(row[idxProc] || '').trim() : 'Dinas Kesehatan';
            if (!rawProc) rawProc = 'Dinas Kesehatan';

            let rawTahun = idxTahun !== -1 ? row[idxTahun] : new Date().getFullYear();
            let tahunOrder = new Date().getFullYear();
            if (typeof rawTahun === 'number') {
              if (rawTahun > 1900 && rawTahun < 2100) {
                tahunOrder = rawTahun;
              } else if (rawTahun > 30000) {
                tahunOrder = new Date((rawTahun - 25569) * 86400 * 1000).getFullYear();
              }
            } else if (typeof rawTahun === 'string') {
              const parsed = parseInt(rawTahun, 10);
              if (parsed > 1900 && parsed < 2100) tahunOrder = parsed;
            }

            let rawBatch = idxBatch !== -1 ? String(row[idxBatch] || '').trim() : `BATCH-${tahunOrder}-EXCEL`;
            if (!rawBatch) rawBatch = `BATCH-${tahunOrder}-EXCEL`;

            let rawPaket = idxPaket !== -1 ? String(row[idxPaket] || '').trim() : 'IMPORT-EXCEL';
            if (!rawPaket) rawPaket = 'IMPORT-EXCEL';

            const isDuplicateSn = Boolean(rawSn && existingSNs.has(rawSn.toLowerCase()));
            const isValid = Boolean(rawNama && rawNama.length >= 2);

            processed.push({
              index: processed.length + 1,
              raw: row,
              nama_produk: rawNama || 'Alat Kesehatan (Import)',
              sn: rawSn,
              kategori,
              fasyankes_nama: rawFas,
              fasyankes_provinsi: rawProv,
              fasyankes_kabupaten: rawKab,
              kondisi,
              fasyankes_procuring: rawProc,
              tahun_order: tahunOrder,
              batch: rawBatch,
              id_paket_asal: rawPaket,
              isValid,
              isDuplicateSn,
              validationError: !rawNama ? 'Nama Produk Wajib' : undefined,
            });
          });

          setParsedUnitRows(processed);
        }

        setIsLoading(false);
      } catch (err) {
        console.error('Error reading excel:', err);
        alert('Gagal membaca file Excel. Pastikan format file .xlsx, .xls, atau .csv valid.');
        setIsLoading(false);
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processExcelFile(e.target.files[0]);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processExcelFile(e.dataTransfer.files[0]);
    }
  };

  const handleExecuteImport = () => {
    if (mode === 'product_master') {
      const validRows = parsedProductRows.filter((r) => r.isValid);
      if (validRows.length === 0) {
        alert('Tidak ada data valid yang dapat di-import.');
        return;
      }

      const productsToInsert: Partial<ProductMasterItem>[] = validRows.map((r) => ({
        kode: r.kode,
        nama: r.nama,
        kategori: r.kategori as any,
        merk: r.merk,
        masa_garansi_bulan: r.masa_garansi_bulan,
        deskripsi: r.deskripsi,
        spesifikasi: r.spesifikasi,
        qr_wajib: r.kategori === 'Device' || r.kategori === 'Infrastruktur/Lainnya',
      }));

      const inserted = bulkAddProductsMaster(productsToInsert);
      setImportSuccess(inserted.length);
      if (onSuccessImport) onSuccessImport(inserted.length);
    } else {
      const validRows = parsedUnitRows.filter((r) => r.isValid);
      if (validRows.length === 0) {
        alert('Tidak ada data valid yang dapat di-import.');
        return;
      }

      const unitsToInsert: Partial<UnitAlat>[] = validRows.map((r) => {
        const matchingFas = fasyankesList.find(
          (f) => f.nama.toLowerCase() === r.fasyankes_nama.toLowerCase()
        );

        return {
          nama_produk: r.nama_produk,
          sn: r.sn,
          kategori: r.kategori as any,
          fasyankes_nama: r.fasyankes_nama || null,
          fasyankes_id: matchingFas ? matchingFas.id : null,
          fasyankes_provinsi: r.fasyankes_provinsi,
          fasyankes_kabupaten: r.fasyankes_kabupaten,
          kondisi: r.kondisi as any,
          fasyankes_procuring: r.fasyankes_procuring,
          tahun_order: r.tahun_order,
          batch: r.batch,
          id_paket_asal: r.id_paket_asal,
        };
      });

      const inserted = bulkAddUnits(unitsToInsert);
      setImportSuccess(inserted.length);
      if (onSuccessImport) onSuccessImport(inserted.length);
    }
  };

  const resetModal = () => {
    setFileName('');
    setFileSize('');
    setParsedUnitRows([]);
    setParsedProductRows([]);
    setImportSuccess(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const isProductMode = mode === 'product_master';

  const parsedRowsCount = isProductMode ? parsedProductRows.length : parsedUnitRows.length;
  const validCount = isProductMode
    ? parsedProductRows.filter((r) => r.isValid).length
    : parsedUnitRows.filter((r) => r.isValid).length;

  const duplicateCount = isProductMode
    ? parsedProductRows.filter((r) => r.isDuplicateKode).length
    : parsedUnitRows.filter((r) => r.isDuplicateSn).length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-2xl w-full max-w-4xl overflow-hidden my-auto flex flex-col max-h-[90vh] transition-all">
        {/* Modal Header */}
        <div className="p-5 sm:p-6 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0">
              {isProductMode ? <Package className="w-5 h-5" /> : <FileSpreadsheet className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="font-extrabold text-lg tracking-tight flex items-center gap-2">
                <span>
                  {isProductMode ? 'Upload Katalog Master Produk (Excel / CSV)' : 'Upload Data Unit Alat (Excel / CSV)'}
                </span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2.5 py-0.5 rounded-full uppercase tracking-wider font-bold">
                  Import Massal
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                {isProductMode
                  ? 'Impor otomatis katalog produk master lengkap dengan spesifikasi, merk, dan garansi'
                  : 'Impor otomatis puluhan hingga ratusan unit alat dari file .XLSX, .XLS, atau .CSV'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 space-y-5 overflow-y-auto grow">
          {importSuccess !== null ? (
            /* Success View */
            <div className="text-center py-8 px-4 space-y-4">
              <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full mx-auto flex items-center justify-center shadow-md animate-bounce">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <div>
                <h4 className="text-xl font-extrabold text-slate-900">
                  Import Excel Berhasil!
                </h4>
                <p className="text-sm text-slate-600 mt-1 max-w-md mx-auto">
                  Sebanyak{' '}
                  <strong className="text-emerald-700 font-extrabold">
                    {importSuccess} {isProductMode ? 'item master produk' : 'unit alat kesehatan'}
                  </strong>{' '}
                  telah berhasil didaftarkan ke dalam sistem IMEDIN.
                </p>
              </div>

              <div className="bg-slate-50 border border-slate-200/80 rounded-2xl p-4 max-w-lg mx-auto text-xs text-slate-600 text-left space-y-2">
                <p className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Sparkles className="w-4 h-4 text-indigo-600" />
                  Informasi Tambahan:
                </p>
                <ul className="list-disc list-inside space-y-1 text-slate-600 pl-1">
                  {isProductMode ? (
                    <>
                      <li>Katalog produk kini dapat langsung dipilih saat meregistrasi unit baru.</li>
                      <li>Pengaturan kewajiban QR Code disesuaikan otomatis dengan kategori produk.</li>
                    </>
                  ) : (
                    <>
                      <li>Kode QR & token verifikasi publik telah digenerate otomatis.</li>
                      <li>Anda dapat langsung memfilter, mencetak QR massal, atau mengedit data unit.</li>
                    </>
                  )}
                </ul>
              </div>

              <div className="flex items-center justify-center gap-3 pt-2">
                <button
                  onClick={resetModal}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold text-xs transition-colors inline-flex items-center gap-2"
                >
                  <RefreshCw className="w-4 h-4" /> Import File Lain
                </button>
                <button
                  onClick={onClose}
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs shadow-md shadow-indigo-100 transition-colors inline-flex items-center gap-2"
                >
                  Tutup & Lihat Data <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          ) : parsedRowsCount === 0 ? (
            /* Dropzone & Template Download */
            <div className="space-y-4">
              {/* Template Download Banner */}
              <div className="bg-indigo-50/80 border border-indigo-100 rounded-2xl p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                    <FileText className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="font-bold text-indigo-950">
                      Belum punya format Excel yang sesuai?
                    </h5>
                    <p className="text-indigo-700 mt-0.5">
                      Unduh contoh template Excel resmi IMEDIN lengkap dengan kolom header dan data sampel.
                    </p>
                  </div>
                </div>

                <button
                  onClick={handleDownloadTemplate}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-xs shadow-xs transition-all inline-flex items-center gap-2 shrink-0 self-stretch sm:self-auto justify-center"
                >
                  <Download className="w-4 h-4" /> Download Template .XLSX
                </button>
              </div>

              {/* Upload Dropzone */}
              <div
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-3xl p-8 text-center cursor-pointer transition-all ${
                  dragActive
                    ? 'border-indigo-500 bg-indigo-50/50 scale-[0.99]'
                    : 'border-slate-300 hover:border-indigo-400 bg-slate-50/50 hover:bg-slate-50'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".xlsx, .xls, .csv"
                  onChange={handleFileChange}
                  className="hidden"
                />

                <div className="w-14 h-14 bg-emerald-100 text-emerald-700 rounded-2xl mx-auto flex items-center justify-center shadow-xs mb-3">
                  <Upload className="w-7 h-7" />
                </div>

                <h4 className="font-extrabold text-slate-800 text-base">
                  Klik untuk Memilih File atau Tarik (Drag & Drop) File Excel
                </h4>
                <p className="text-xs text-slate-500 mt-1">
                  Mendukung format file <strong>.XLSX</strong>, <strong>.XLS</strong>, atau <strong>.CSV</strong>
                </p>

                <div className="inline-flex items-center gap-2 mt-4 px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-slate-600 text-xs font-semibold shadow-2xs">
                  <FileSpreadsheet className="w-4 h-4 text-emerald-600" /> Max ukuran 10 MB per file
                </div>
              </div>
            </div>
          ) : (
            /* Parsed Data Preview & Validation Table */
            <div className="space-y-4">
              {/* File Info Bar & Summary Badges */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-slate-50 border border-slate-200/80 p-3.5 rounded-2xl text-xs">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 bg-emerald-100 text-emerald-700 rounded-xl flex items-center justify-center font-bold shrink-0">
                    <FileSpreadsheet className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 truncate max-w-xs">{fileName}</p>
                    <p className="text-[11px] text-slate-500">{fileSize} • {parsedRowsCount} total baris terdeteksi</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-full font-bold">
                    ✓ {validCount} Siap Import
                  </span>
                  {duplicateCount > 0 && (
                    <span className="px-3 py-1 bg-amber-50 text-amber-700 border border-amber-200 rounded-full font-bold flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" /> {duplicateCount}{' '}
                      {isProductMode ? 'Kode Duplikat' : 'SN Duplikat'}
                    </span>
                  )}
                  <button
                    onClick={resetModal}
                    className="px-3 py-1 text-slate-500 hover:text-slate-800 hover:bg-slate-200/60 rounded-lg transition-all font-semibold"
                  >
                    Ganti File
                  </button>
                </div>
              </div>

              {/* Data Table Preview */}
              <div className="border border-slate-200 rounded-2xl overflow-hidden max-h-72 overflow-y-auto text-xs">
                {isProductMode ? (
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-900 text-white sticky top-0 z-10 font-bold">
                      <tr>
                        <th className="p-3 w-10 text-center">#</th>
                        <th className="p-3">Kode Produk</th>
                        <th className="p-3">Nama Produk / Model</th>
                        <th className="p-3">Kategori</th>
                        <th className="p-3">Merk</th>
                        <th className="p-3">Garansi</th>
                        <th className="p-3 text-center">Status Data</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {parsedProductRows.map((row) => (
                        <tr key={row.index} className={row.isValid ? 'hover:bg-slate-50' : 'bg-rose-50/40 hover:bg-rose-50/80'}>
                          <td className="p-3 text-center font-bold text-slate-400">{row.index}</td>
                          <td className="p-3 font-mono font-bold text-indigo-700">{row.kode}</td>
                          <td className="p-3 font-bold text-slate-900">{row.nama}</td>
                          <td className="p-3">
                            <span className="px-2 py-0.5 rounded-full font-bold text-[10px] bg-indigo-50 text-indigo-700">
                              {row.kategori}
                            </span>
                          </td>
                          <td className="p-3 font-semibold text-slate-700">{row.merk}</td>
                          <td className="p-3 text-slate-700">{row.masa_garansi_bulan} Bln</td>
                          <td className="p-3 text-center">
                            {row.isValid ? (
                              row.isDuplicateKode ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                  <AlertTriangle className="w-3 h-3" /> Kode Duplikat
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                  <Check className="w-3 h-3" /> Valid
                                </span>
                              )
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                                <AlertCircle className="w-3 h-3" /> {row.validationError || 'Invalid'}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : (
                  <table className="w-full text-left border-collapse">
                    <thead className="bg-slate-900 text-white sticky top-0 z-10 font-bold">
                      <tr>
                        <th className="p-3 w-10 text-center">#</th>
                        <th className="p-3">Nama Produk / Model</th>
                        <th className="p-3">SN</th>
                        <th className="p-3">Kategori</th>
                        <th className="p-3">Fasyankes Tujuan</th>
                        <th className="p-3">Kondisi</th>
                        <th className="p-3 text-center">Status Data</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 bg-white">
                      {parsedUnitRows.map((row) => (
                        <tr key={row.index} className={row.isValid ? 'hover:bg-slate-50' : 'bg-rose-50/40 hover:bg-rose-50/80'}>
                          <td className="p-3 text-center font-bold text-slate-400">{row.index}</td>
                          <td className="p-3 font-bold text-slate-900">{row.nama_produk}</td>
                          <td className="p-3 font-mono font-bold text-slate-700">
                            {row.sn || <span className="text-slate-400 italic">(Kosong)</span>}
                          </td>
                          <td className="p-3">
                            <span
                              className={`px-2 py-0.5 rounded-full font-bold text-[10px] ${
                                row.kategori === 'Device'
                                  ? 'bg-indigo-50 text-indigo-700'
                                  : row.kategori === 'BMHP / Non-Device'
                                  ? 'bg-emerald-50 text-emerald-700'
                                  : 'bg-amber-50 text-amber-700'
                              }`}
                            >
                              {row.kategori}
                            </span>
                          </td>
                          <td className="p-3 text-slate-700">
                            {row.fasyankes_nama ? (
                              <div>
                                <p className="font-semibold text-slate-900">{row.fasyankes_nama}</p>
                                <p className="text-[10px] text-slate-400">{row.fasyankes_kabupaten}, {row.fasyankes_provinsi}</p>
                              </div>
                            ) : (
                              <span className="text-slate-400 italic">(Belum Ditentukan)</span>
                            )}
                          </td>
                          <td className="p-3 font-semibold text-slate-700">{row.kondisi}</td>
                          <td className="p-3 text-center">
                            {row.isValid ? (
                              row.isDuplicateSn ? (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200">
                                  <AlertTriangle className="w-3 h-3" /> SN Duplikat
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
                                  <Check className="w-3 h-3" /> Valid
                                </span>
                              )
                            ) : (
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-800 border border-rose-200">
                                <AlertCircle className="w-3 h-3" /> {row.validationError || 'Invalid'}
                              </span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        {importSuccess === null && parsedRowsCount > 0 && (
          <div className="p-4 sm:px-6 bg-slate-50 border-t border-slate-200/80 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
            <div className="text-xs text-slate-500">
              Menampilkan <strong className="text-slate-800">{parsedRowsCount}</strong> baris dari file Excel.
            </div>

            <div className="flex items-center gap-3 w-full sm:w-auto">
              <button
                onClick={resetModal}
                className="px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-xl font-bold text-xs transition-colors w-full sm:w-auto"
              >
                Batal
              </button>
              <button
                onClick={handleExecuteImport}
                disabled={validCount === 0 || isLoading}
                className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl font-bold text-xs shadow-md shadow-indigo-100 transition-colors inline-flex items-center justify-center gap-2 w-full sm:w-auto"
              >
                <Upload className="w-4 h-4" /> Execute Import {validCount} Item
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
