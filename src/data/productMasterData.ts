import { ProductMasterItem } from '../types';
import { RAW_PDF_ORDERS, getKategori } from './pdfOrders';

const BASE_PRODUCTS_MASTER: ProductMasterItem[] = [
  {
    id: 'prod_01',
    kode: 'IMD-USG-01',
    nama: 'IMEDIN USG',
    kategori: 'Device',
    merk: 'IMEDIN',
    deskripsi: 'Sistem USG Portabel/Stasioner Kebidanan & Kandungan dengan Resolusi Tinggi',
    spesifikasi: 'Dual Probe (Convex & Transvaginal), HD LCD Display, Color Doppler, Battery Backup 4 Jam, Fiber Trolley',
    masa_garansi_bulan: 24,
    foto_url: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=600&q=80',
    qr_wajib: true,
  },
  {
    id: 'prod_02',
    kode: 'IMD-FD-02',
    nama: 'Pocket Fetal Doppler',
    kategori: 'Device',
    merk: 'IMEDIN / Aeon',
    deskripsi: 'Alat Deteksi Detak Jantung Janin Ringkas dengan Layar OLED Backlight',
    spesifikasi: 'Frekuensi Probe 2.5 MHz, Loudspeaker Built-in, Water-proof Probe, Baterai Rechargeable',
    masa_garansi_bulan: 12,
    foto_url: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80',
    qr_wajib: true,
  },
  {
    id: 'prod_03',
    kode: 'IMD-PM-03',
    nama: 'Patient Monitor',
    kategori: 'Device',
    merk: 'IMEDIN',
    deskripsi: 'Monitor Tanda Vital Pasien multi-parameter untuk ICU dan Kamar Bersalin',
    spesifikasi: 'ECG, SpO2, NIBP, Resp, Temp, Touchscreen 12.1 inch, Alarms & Trend Log',
    masa_garansi_bulan: 24,
    foto_url: 'https://images.unsplash.com/photo-1583912267670-657592e313a8?auto=format&fit=crop&w=600&q=80',
    qr_wajib: true,
  },
  {
    id: 'prod_04',
    kode: 'IMD-SU-04',
    nama: 'Suction Unit',
    kategori: 'Device',
    merk: 'IMEDIN',
    deskripsi: 'Pompa Sedot Cairan Medis High Vacuum High Flow untuk Tindakan Operasi & Bersalin',
    spesifikasi: 'Kapasitas Tabung 2x2.5L Glass/Polycarbonate, Vacuum Range 0-0.09 MPa, Noise <60dB',
    masa_garansi_bulan: 12,
    foto_url: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80',
    qr_wajib: true,
  },
  {
    id: 'prod_05',
    kode: 'IMD-ANT-05',
    nama: 'Accurate Antropometri Paket 1',
    kategori: 'Instrumen/Kit',
    merk: 'Accurate / IMEDIN',
    deskripsi: 'Paket Standar Kemenkes untuk Pemantauan Tumbuh Tumbuh Balita & Pencegahan Stunting',
    spesifikasi: 'Timbangan Bayi Digital Bluetooth, Infantometer Board, Stadiometer Presisi, Pita LILA',
    masa_garansi_bulan: 12,
    foto_url: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80',
    qr_wajib: false,
  },
];

// Automatically generate Master Product items for all products in PDF orders
const generatedPDFMasterProducts: ProductMasterItem[] = [];
const seenProductNames = new Set<string>(BASE_PRODUCTS_MASTER.map(p => p.nama.toLowerCase().trim()));

RAW_PDF_ORDERS.forEach((ord, idx) => {
  const normName = ord.produk.trim();
  const lower = normName.toLowerCase();
  if (!seenProductNames.has(lower)) {
    seenProductNames.add(lower);
    const kat = getKategori(normName);
    const isDevice = kat === 'Device' || kat === 'Infrastruktur/Lainnya';
    generatedPDFMasterProducts.push({
      id: `prod_pdf_${idx + 1}`,
      kode: `IMD-${kat.substring(0, 3).toUpperCase()}-${100 + idx}`,
      nama: normName,
      kategori: kat,
      merk: 'IMEDIN',
      deskripsi: `Produk Alat Kesehatan Resmi IMEDIN: ${normName}`,
      spesifikasi: `Standar Mutu & Alkes Kemenkes RI - Batch Populasi 2023-2026`,
      masa_garansi_bulan: isDevice ? 24 : 12,
      foto_url: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80',
      qr_wajib: isDevice,
    });
  }
});

export const INITIAL_PRODUCTS_MASTER: ProductMasterItem[] = [
  ...BASE_PRODUCTS_MASTER,
  ...generatedPDFMasterProducts,
];
