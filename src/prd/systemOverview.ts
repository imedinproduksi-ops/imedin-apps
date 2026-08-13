import { PRDMeta, PRDOverview, PRDUserRole } from './types';

export const prdMeta: PRDMeta = {
  systemName: 'IMEDIN - Sistem Informasi Manajemen Inventaris & Pemeliharaan Alat Kesehatan',
  codeName: 'IMEDIN_APP_CORE',
  version: '2.1.0',
  lastUpdated: '2026-07-24',
  environment: 'Cloud Run / Vite React TypeScript',
  status: 'ACTIVE',
};

export const prdOverview: PRDOverview = {
  title: 'Sistem Integrasi Manajemen Unit & Pemeliharaan Alat Kesehatan Terdistribusi',
  summary: 'Platform terpadu untuk pencatatan, pemantauan populasi alkes (130.000+ unit), pemetaan Fasyankes di 34 provinsi, pelacak garansi/servis, dan otentikasi label Kode QR resmi.',
  problemStatement: 'Kurangnya transparansi sebaran alat kesehatan dari pengadaan e-Katalog/PO ke fasilitas pelayanan kesehatan (RS, Puskesmas, Klinik) serta minimnya pencatatan riwayat pemeliharaan dan validasi fisik unit terinstall secara real-time.',
  targetObjectives: [
    'Menyediakan single source of truth untuk seluruh produk dan unit alkes terdaftar hasil pengadaan.',
    'Memetakan distribusi 224+ Fasyankes penerima manfaat di seluruh Indonesia secara geografis.',
    'Memfasilitasi pelabelan Kode QR dan penomoran Seri (SN) unik untuk pemantauan masa garansi dan jadwal pemeliharaan.',
    'Menjamin ketersediaan data secara offline/resilient dengan fallback penyimpanan lokal yang efisien.'
  ]
};

export const prdUserRoles: PRDUserRole[] = [
  {
    role: 'Super Admin / Produsen Alkes',
    permissions: ['Manage Master Product', 'Upload PO/e-Katalog', 'Register Serial Numbers', 'Assign Fasyankes', 'Full Audit Log Access'],
    description: 'Pengelola utama data pabrikan, pendaftaran nomor seri alkes, dan alokasi unit pengiriman.'
  },
  {
    role: 'Teknisi / Field Engineer',
    permissions: ['Scan QR Code', 'Update Status Alat', 'Create Service Ticket', 'Upload Laporan Servis', 'Generate BAST Certificate'],
    description: 'Petugas lapangan yang melakukan instalasi, uji fungsi, kalibrasi, serta perbaikan alat di lokasi fasyankes.'
  },
  {
    role: 'Pengelola Fasyankes (RS / Puskesmas)',
    permissions: ['View Internal Assets', 'Scan QR Code Verification', 'Report Breakdown', 'Confirm Service Completion'],
    description: 'Pengguna di lokasi fasyankes untuk memantau keberadaan dan masa berlaku garansi alkes yang dimiliki.'
  },
  {
    role: 'Dinas Kesehatan / Pengawas',
    permissions: ['View Regional Distribution', 'Export Population Reports', 'Monitor Service Performance'],
    description: 'Pihak regulator yang mengawasi kecukupan dan kelayakan fasilitas alkes di wilayah kerja.'
  }
];
