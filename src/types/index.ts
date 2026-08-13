export type KategoriProduk = 'Device' | 'Infrastruktur/Lainnya' | 'Instrumen/Kit' | 'Konsumabel' | 'BMHP / Non-Device' | 'Reagen';

export type KondisiAlat = 'Baik' | 'Dalam Perbaikan' | 'Rusak';

export type StatusAlat = 'Aktif' | 'Non-aktif';

export type UserRole = 'Publik' | 'Teknisi' | 'Admin' | 'Manajemen';

export type StatusLaporan = 'Baru' | 'Diproses' | 'Closed';

export type ModerasiStatus = 'baru' | 'disetujui' | 'ditolak';

export interface UserProfile {
  id: string;
  nama: string;
  role: UserRole;
  wilayah: string;
  email: string;
  telepon?: string;
  avatar_url?: string;
  last_login?: string;
  jabatan?: string;
}

export interface UnitAlat {
  id: string;
  sn: string; // e.g. IMEDIN-USG-000124
  url_token: string; // Non-sequential token e.g. tk_7f9a2b1c4e8d
  nama_produk: string;
  kategori: KategoriProduk;
  tanggal_order: string;
  tahun_order: number;
  tanggal_produksi?: string;
  batch?: string;
  fasyankes_procuring: string; // Dinkes/RS Procuring Entity from historical order
  fasyankes_id?: string | null; // Actual installation location ID
  fasyankes_nama?: string | null;
  fasyankes_provinsi?: string | null;
  fasyankes_kabupaten?: string | null;
  status: StatusAlat;
  kondisi: KondisiAlat;
  foto_url: string;
  qr_generated: boolean;
  catatan_migrasi?: string;
  id_paket_asal?: string;
  qr_wajib: boolean; // Device & Infrastruktur/Lainnya = true
  marketing_pic?: string;
  volume_order?: number;
  terakhir_pm?: string; // YYYY-MM-DD
  jadwal_pm_berikutnya?: string; // YYYY-MM-DD
  status_pm?: 'Up-to-Date' | 'Mendekati Jatuh Tempo' | 'Terlambat PM';
}

export interface PMChecklistItem {
  id: string;
  task: string;
  category: 'Fisik & Kelengkapan' | 'Fungsi & Operasional' | 'Kelistrikan & Keamanan' | 'Kalibrasi & Akurasi';
  passed?: boolean;
  notes?: string;
}

export interface PMProtocol {
  id: string;
  kategoriProduk: KategoriProduk;
  namaProdukMatch?: string; // Optional specific product name filter
  namaProtokol: string;
  periodeBulan: number;
  items: PMChecklistItem[];
}

export interface PMRecord {
  id: string;
  unit_id: string;
  unit_sn: string;
  unit_nama: string;
  fasyankes_nama?: string;
  tanggal_pm: string;
  jadwal_pm_berikutnya: string;
  teknisi_nama: string;
  hasil: 'Lulus PM' | 'Perlu Kalibrasi' | 'Butuh Replacement';
  checklist: PMChecklistItem[];
  catatan?: string;
  bukti_foto_url?: string;
}

export interface ProductMasterItem {
  id: string;
  kode: string;
  nama: string;
  kategori: KategoriProduk;
  merk: string;
  deskripsi: string;
  spesifikasi: string;
  masa_garansi_bulan: number;
  foto_url: string;
  qr_wajib: boolean;
}

export interface Fasyankes {
  id: string;
  nama: string;
  tipe: 'Puskesmas' | 'RSUD' | 'RS Swasta' | 'Klinik' | 'Dinkes' | 'Lainnya';
  alamat: string;
  provinsi: string;
  kabupaten_kota: string;
  kecamatan?: string;
  lat: number;
  lng: number;
  kode_satusehat?: string;
  telepon?: string;
  email?: string;
}

export interface RiwayatServis {
  id: string;
  unit_id: string;
  tanggal: string;
  jenis: 'instalasi' | 'PM' | 'kerusakan' | 'perbaikan';
  deskripsi: string;
  tindakan_perbaikan?: string;
  media_urls?: string[];
  teknisi_nama: string;
  sumber: 'internal' | 'publik';
}

export interface LaporanPublik {
  id: string;
  unit_id: string;
  unit_sn: string;
  unit_nama: string;
  unit_url_token: string;
  fasyankes_nama: string;
  nama_pelapor: string;
  jabatan_pelapor?: string;
  kontak_pelapor: string;
  deskripsi: string;
  media_urls?: string[];
  status_moderasi: ModerasiStatus;
  status: StatusLaporan;
  ditangani_oleh?: string;
  teknisi_nama?: string;
  created_at: string;
  assigned_at?: string;
  sla_due_at: string; // 1x24h from created_at
  dokumen_penutup?: string;
  ip_address?: string;
}

export interface QRLog {
  id: string;
  unit_id: string;
  unit_sn: string;
  aksi: 'generate' | 'print' | 'bulk_print' | 'reprint';
  user_nama: string;
  timestamp: string;
  catatan?: string;
}

export interface RefFasyankesSatusehat {
  id: string;
  kode_fasyankes: string;
  nama_fasyankes: string;
  tipe_fasyankes: string;
  provinsi: string;
  kabupaten_kota: string;
  kecamatan: string;
  alamat: string;
  lat: number;
  lng: number;
  scraped_at: string;
}

export interface RefDinkesFarmalkes {
  id: string;
  provinsi: string;
  kabupaten_kota: string;
  nama_dinkes: string;
  alamat_dinkes: string;
  telp_dinkes: string;
  email_dinkes: string;
  alamat_instalasi_farmasi: string;
  scraped_at: string;
}

export interface FilterState {
  search: string;
  kategori: string;
  statusKondisi: string;
  provinsi: string;
  fasyankesType: string;
  disambiguasiOnly: boolean;
}

export type QRSizePreset = '30x20' | '50x25' | '70x40' | '100x70' | 'custom';
