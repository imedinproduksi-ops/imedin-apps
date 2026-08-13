import { PRDNonFunctionalRequirement } from './types';

export const prdNonFunctionalRequirements: PRDNonFunctionalRequirement[] = [
  {
    category: 'Performa & Storage Resilience',
    specification: 'Aplikasi menggunakan mekanisme penyimpanan data delta pada LocalStorage dengan fallback in-memory untuk mencegah QuotaExceededError pada dataset skala besar.'
  },
  {
    category: 'Keamanan Data & Role Based Access',
    specification: 'Pembatasan hak akses berbasis peran (RBAC) pada setiap aksi kritis seperti mutasi data fasyankes dan pembuatan tiket servis.'
  },
  {
    category: 'Aksesibilitas & UI/UX',
    specification: 'Menggunakan standar antarmuka responsif Tailwind CSS dengan kontras warna tinggi, visual badge kondisi alkes, dan transisi mulus.'
  },
  {
    category: 'Interoperabilitas & Kode QR',
    specification: 'Kode QR memuat tautan terenkripsi/token acak yang dapat diverifikasi secara publik tanpa membutuhkan kredensial login.'
  }
];
