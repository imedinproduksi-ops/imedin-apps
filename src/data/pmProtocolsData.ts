import { PMProtocol, PMRecord } from '../types';

export const DEFAULT_PM_PROTOCOLS: PMProtocol[] = [
  {
    id: 'pm_proto_usg',
    kategoriProduk: 'Device',
    namaProdukMatch: 'USG',
    namaProtokol: 'Protokol Pemeliharaan Terencana (PM) IMEDIN USG',
    periodeBulan: 6,
    items: [
      { id: 'usg_1', category: 'Fisik & Kelengkapan', task: 'Inspeksi bodi main unit, kebersihan keyboard/trackball, & pengunci roda' },
      { id: 'usg_2', category: 'Fungsi & Operasional', task: 'Pengujian integritas probe Convex & kejernihan citra abdominal' },
      { id: 'usg_3', category: 'Fungsi & Operasional', task: 'Pengujian probe Transvaginal/Linear & kabel penghubung' },
      { id: 'usg_4', category: 'Kalibrasi & Akurasi', task: 'Uji akurasi caliper pengukuran jarak & estimasi usia kehamilan (BPD/FL)' },
      { id: 'usg_5', category: 'Kelistrikan & Keamanan', task: 'Tes kebocoran arus listrik, pembumian (grounding) & ketahanan baterai backup' },
    ],
  },
  {
    id: 'pm_proto_doppler',
    kategoriProduk: 'Device',
    namaProdukMatch: 'Fetal Doppler',
    namaProtokol: 'Protokol Pemeliharaan Terencana (PM) Pocket Fetal Doppler',
    periodeBulan: 6,
    items: [
      { id: 'dop_1', category: 'Fisik & Kelengkapan', task: 'Pemeriksaan kelengkapan casing, kenop power/volume, & waterproof seal probe' },
      { id: 'dop_2', category: 'Fungsi & Operasional', task: 'Uji sensitivitas penerimaan gelombang probe 2.5 MHz & kejelasan loudspeaker' },
      { id: 'dop_3', category: 'Kalibrasi & Akurasi', task: 'Verifikasi ketepatan pembacaan Detak Jantung Janin (FHR / BPM)' },
      { id: 'dop_4', category: 'Kelistrikan & Keamanan', task: 'Pengujian baterai isi ulang (rechargeable battery) & siklus pengisian daya' },
    ],
  },
  {
    id: 'pm_proto_monitor',
    kategoriProduk: 'Device',
    namaProdukMatch: 'Patient Monitor',
    namaProtokol: 'Protokol Pemeliharaan Terencana (PM) Patient Monitor',
    periodeBulan: 6,
    items: [
      { id: 'mon_1', category: 'Fisik & Kelengkapan', task: 'Inspeksi fisik layar sentuh 12.1 inch, casing luar, & kebersihan kipas pendingin' },
      { id: 'mon_2', category: 'Fungsi & Operasional', task: 'Pengujian sensor SpO2, sensor temperatur, & lead kabel ECG 5-channel' },
      { id: 'mon_3', category: 'Kalibrasi & Akurasi', task: 'Kalibrasi pemompaan manset NIBP & verifikasi batas alarm sistolik/diastolik' },
      { id: 'mon_4', category: 'Kelistrikan & Keamanan', task: 'Tes impedansi pembumian (grounding safety) & sakelar daya darurat' },
    ],
  },
  {
    id: 'pm_proto_suction',
    kategoriProduk: 'Device',
    namaProdukMatch: 'Suction Unit',
    namaProtokol: 'Protokol Pemeliharaan Terencana (PM) Suction Pump Unit',
    periodeBulan: 3,
    items: [
      { id: 'suc_1', category: 'Fisik & Kelengkapan', task: 'Pemeriksaan botol penampung polycarbonate & katup anti-overflow' },
      { id: 'suc_2', category: 'Fungsi & Operasional', task: 'Uji daya hisap vakum maksimum (≥ 0.08 MPa) & kestabilan kenop regulator' },
      { id: 'suc_3', category: 'Fungsi & Operasional', task: 'Penggantian filter hidrofobik bakteri & sterilisasi selang silikon' },
      { id: 'suc_4', category: 'Kelistrikan & Keamanan', task: 'Pemeriksaan kebisingan motor vakum & kebocoran listrik grounding' },
    ],
  },
  {
    id: 'pm_proto_antropometri',
    kategoriProduk: 'Instrumen/Kit',
    namaProdukMatch: 'Antropometri',
    namaProtokol: 'Protokol Pemeliharaan Terencana (PM) Paket Antropometri Kit',
    periodeBulan: 6,
    items: [
      { id: 'ant_1', category: 'Fisik & Kelengkapan', task: 'Kelengkapan stadiometer, infantometer, pita LiLA, & timbangan digital' },
      { id: 'ant_2', category: 'Kalibrasi & Akurasi', task: 'Uji tera nol (zero calibration) timbangan bayi/dewasa dengan beban presisi' },
      { id: 'ant_3', category: 'Fungsi & Operasional', task: 'Pemeriksaan mekanisme pengunci stadiometer & kejelasan mistar ukur' },
      { id: 'ant_4', category: 'Kelistrikan & Keamanan', task: 'Pemeriksaan kompartemen baterai & tampilan indikator LCD' },
    ],
  },
  {
    id: 'pm_proto_resusitator',
    kategoriProduk: 'Instrumen/Kit',
    namaProdukMatch: 'Resusitator',
    namaProtokol: 'Protokol Pemeliharaan Terencana (PM) Silicone Resuscitator Set',
    periodeBulan: 6,
    items: [
      { id: 'res_1', category: 'Fisik & Kelengkapan', task: 'Inspeksi elastisitas silikon medis, kelenturan bag, & kondisi katup' },
      { id: 'res_2', category: 'Fungsi & Operasional', task: 'Uji kekedapan udara masker resusitasi & katup pelepas tekanan (pop-off valve)' },
      { id: 'res_3', category: 'Fungsi & Operasional', task: 'Uji pengisian ulang reservoir bag oksigen & kelancaran aliran' },
    ],
  },
  {
    id: 'pm_proto_generic',
    kategoriProduk: 'Device',
    namaProtokol: 'Protokol Pemeliharaan Terencana (PM) Standar Alkes',
    periodeBulan: 6,
    items: [
      { id: 'gen_1', category: 'Fisik & Kelengkapan', task: 'Pemeriksaan kelengkapan fisik, kabel listrik, & aksesoris pendukung' },
      { id: 'gen_2', category: 'Fungsi & Operasional', task: 'Uji fungsi operasional utama & kelancaran indikator kontrol' },
      { id: 'gen_3', category: 'Kalibrasi & Akurasi', task: 'Verifikasi akurasi pembacaan instrumen sesuai spesifikasi pabrik' },
      { id: 'gen_4', category: 'Kelistrikan & Keamanan', task: 'Inspeksi keamanan kelistrikan & masa berlaku stiker pemeliharaan' },
    ],
  }
];

export const INITIAL_PM_RECORDS: PMRecord[] = [
  {
    id: 'pm_rec_001',
    unit_id: 'unit_001',
    unit_sn: 'IMEDIN-USG-000124',
    unit_nama: 'IMEDIN USG 4D High-End',
    fasyankes_nama: 'RSUD Undata Palu',
    tanggal_pm: '2026-03-15',
    jadwal_pm_berikutnya: '2026-09-15',
    teknisi_nama: 'Ahmad Faisal (Teknisi)',
    hasil: 'Lulus PM',
    catatan: 'Seluruh sistem USG, probe convex & transvaginal dalam kondisi prima.',
    checklist: [
      { id: 'usg_1', task: 'Inspeksi bodi main unit, kebersihan keyboard/trackball, & pengunci roda', category: 'Fisik & Kelengkapan', passed: true },
      { id: 'usg_2', task: 'Pengujian integritas probe Convex & kejernihan citra abdominal', category: 'Fungsi & Operasional', passed: true },
      { id: 'usg_3', task: 'Pengujian probe Transvaginal/Linear & kabel penghubung', category: 'Fungsi & Operasional', passed: true },
      { id: 'usg_4', task: 'Uji akurasi caliper pengukuran jarak & estimasi usia kehamilan', category: 'Kalibrasi & Akurasi', passed: true },
      { id: 'usg_5', task: 'Tes kebocoran arus listrik, pembumian & ketahanan baterai backup', category: 'Kelistrikan & Keamanan', passed: true },
    ]
  },
  {
    id: 'pm_rec_002',
    unit_id: 'unit_002',
    unit_sn: 'IMEDIN-FD-000215',
    unit_nama: 'Pocket Fetal Doppler',
    fasyankes_nama: 'Puskesmas Kamonji',
    tanggal_pm: '2026-02-10',
    jadwal_pm_berikutnya: '2026-08-10',
    teknisi_nama: 'Ahmad Faisal (Teknisi)',
    hasil: 'Lulus PM',
    catatan: 'Pengujian sensitivitas probe 2.5MHz normal, baterai diisi ulang.',
    checklist: [
      { id: 'dop_1', task: 'Pemeriksaan kelengkapan casing, kenop power/volume', category: 'Fisik & Kelengkapan', passed: true },
      { id: 'dop_2', task: 'Uji sensitivitas penerimaan gelombang probe 2.5 MHz & loudspeaker', category: 'Fungsi & Operasional', passed: true },
      { id: 'dop_3', task: 'Verifikasi ketepatan pembacaan Detak Jantung Janin', category: 'Kalibrasi & Akurasi', passed: true },
      { id: 'dop_4', task: 'Pengujian baterai isi ulang & siklus pengisian daya', category: 'Kelistrikan & Keamanan', passed: true },
    ]
  }
];
