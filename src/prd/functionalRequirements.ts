import { PRDModule } from './types';

export const prdFunctionalRequirements: PRDModule[] = [
  {
    module: 'Modul Manajemen Populasi & Katalog Alat',
    features: [
      {
        id: 'FR-01',
        title: 'Sinkronisasi Rincian PO/e-Katalog',
        description: 'Mencatat total populasi 130.939+ unit terdaftar yang mencakup Medical Device (4.935), Instrumen/Kit (15.027), Konsumabel (110.822), dan Infrastruktur (155).',
        priority: 'HIGH',
        acceptanceCriteria: [
          'Dashboard Rincian menampilkan persentase dan akumulasi kategori yang akurat.',
          'Daftar alat memuat unit alat terinstall lengkap dengan ID Fasyankes dan SN terpetakan.'
        ]
      },
      {
        id: 'FR-02',
        title: 'Generasi & Pemindaian Kode QR Unik',
        description: 'Setiap unit alkes kategori Device & Kit memiliki Kode QR tersendiri untuk pencarian instan dan verifikasi keaslian.',
        priority: 'HIGH',
        acceptanceCriteria: [
          'Pemindaian QR secara langsung mengarahkan ke halaman rincian unit.',
          'Setiap pemindaian mencatat riwayat log pemindaian (QR Scan Log) untuk audit trail.'
        ]
      }
    ]
  },
  {
    module: 'Modul Distribusi & Pemetaan Fasyankes',
    features: [
      {
        id: 'FR-03',
        title: 'Peta Geografis Sebaran Fasyankes',
        description: 'Pemetaan interaktif lokasi Rumah Sakit, Puskesmas, dan Dinkes penerima alkes di 34 provinsi.',
        priority: 'HIGH',
        acceptanceCriteria: [
          'Filter berdasarkan provinsi, kabupaten/kota, dan jenis fasyankes.',
          'Integrasi data Fasyankes otomatis saat pendaftaran unit baru.'
        ]
      }
    ]
  },
  {
    module: 'Modul Layanan Purna Jual & Tiket Servis',
    features: [
      {
        id: 'FR-04',
        title: 'Sistem Tiket Pemeliharaan & Laporan Teknisi',
        description: 'Pencatatan permintaan perbaikan, kalibrasi berkala, serta status penanganan tiket servis.',
        priority: 'MEDIUM',
        acceptanceCriteria: [
          'Dapat memperbarui status kondisi alat (Baik, Rusak Ringan, Rusak Berat, Dalam Perbaikan).',
          'Ekspor laporan pekerjaan ke format PDF/Print.'
        ]
      }
    ]
  }
];
