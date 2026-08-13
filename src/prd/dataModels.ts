import { PRDDataModel } from './types';

export const prdDataModels: PRDDataModel[] = [
  {
    entity: 'UnitAlat',
    description: 'Entitas fisik unit alat kesehatan dengan nomor seri dan status operasional.',
    keyFields: ['id', 'serial_number', 'nama_produk', 'kategori', 'kondisi', 'fasyankes_id', 'status_garansi', 'url_token']
  },
  {
    entity: 'Fasyankes',
    description: 'Fasilitas pelayanan kesehatan penerima alat.',
    keyFields: ['id', 'nama', 'tipe', 'provinsi', 'kabupaten_kota', 'lat', 'lng', 'alamat']
  },
  {
    entity: 'ServisTicket',
    description: 'Tiket purna jual untuk perbaikan atau kalibrasi.',
    keyFields: ['id', 'unit_id', 'kategori_layanan', 'status', 'teknisi_id', 'tanggal_masuk', 'keluhan']
  },
  {
    entity: 'ProductMaster',
    description: 'Master katalog produk dan spesifikasi standar pabrikan.',
    keyFields: ['id', 'nama_produk', 'kategori', 'tipe_model', 'merk', 'ijin_edar']
  }
];
