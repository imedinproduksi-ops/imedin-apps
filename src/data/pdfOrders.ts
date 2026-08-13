import { UnitAlat, KategoriProduk, Fasyankes } from '../types';

export function getKategori(nama: string): KategoriProduk {
  const n = nama.toLowerCase();
  if (
    n.includes('usg') ||
    n.includes('doppler') ||
    n.includes('lamp') ||
    n.includes('monitor') ||
    n.includes('suction') ||
    n.includes('spymamonometer') ||
    n.includes('sphygmomanometer') ||
    n.includes('ekg') ||
    n.includes('stetoscope') ||
    n.includes('stethoscope') ||
    n.includes('oximeter') ||
    n.includes('resusitator') ||
    n.includes('infantometer') ||
    n.includes('stadiometer') ||
    n.includes('dws') ||
    n.includes('bws') ||
    n.includes('ventilator') ||
    n.includes('warmer') ||
    n.includes('bpm') ||
    n.includes('antropometri')
  ) {
    return 'Device';
  }
  if (
    n.includes('wtp') ||
    n.includes('ipal') ||
    n.includes('cabinet') ||
    n.includes('trolley') ||
    n.includes('bed') ||
    n.includes('incubator') ||
    n.includes('biosafety') ||
    n.includes('storage') ||
    n.includes('case')
  ) {
    return 'Infrastruktur/Lainnya';
  }
  if (
    n.includes('syringe') ||
    n.includes('needle') ||
    n.includes('safety box') ||
    n.includes('luer') ||
    n.includes('glove') ||
    n.includes('masker') ||
    n.includes('disposable') ||
    n.includes('alkohol') ||
    n.includes('kassa') ||
    n.includes('pita lila')
  ) {
    return 'Konsumabel';
  }
  return 'Instrumen/Kit';
}

function getFotoUrl(nama: string): string {
  const k = getKategori(nama);
  if (k === 'Device') {
    if (nama.toLowerCase().includes('usg')) {
      return 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=600&q=80';
    }
    if (nama.toLowerCase().includes('doppler') || nama.toLowerCase().includes('oximeter')) {
      return 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80';
    }
    return 'https://images.unsplash.com/photo-1583912267670-657592e313a8?auto=format&fit=crop&w=600&q=80';
  }
  if (k === 'Infrastruktur/Lainnya') {
    return 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80';
  }
  return 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80';
}

interface RawOrderData {
  no: number;
  tgl: string; // DD/MM/YYYY
  idPaket: string;
  customer: string;
  marketing: string;
  produk: string;
  volume: number;
  provinsi?: string;
  kabupaten?: string;
}

// Raw extracted dataset from all 11 pages of PDF
const RAW_PDF_ORDERS: RawOrderData[] = [
  // Page 1
  { no: 1, tgl: '09/01/2023', idPaket: 'FKS-P2301-2467894', customer: 'Dinkes Kab. Sumenep', marketing: 'Dani', produk: 'Accurate antropometri paket 1', volume: 693, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Sumenep' },
  { no: 2, tgl: '30/01/2023', idPaket: 'FKS-P2301-2604482', customer: 'Dinkes Kab. Sumenep', marketing: 'Dani', produk: 'VBM silicone resusitator set ( child,adult )', volume: 3, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Sumenep' },
  { no: 3, tgl: '30/01/2023', idPaket: 'FKS-P2301-2604777', customer: 'Dinkes Kab. Sumenep', marketing: 'Dani', produk: 'VBM silicone resusitator set ( child,adult )', volume: 3, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Sumenep' },
  { no: 4, tgl: '30/01/2023', idPaket: 'FKS-P2301-2610192', customer: 'Dinkes Kab. Sumenep', marketing: 'Dani', produk: 'P28 Examination Lamp', volume: 4, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Sumenep' },
  { no: 4, tgl: '30/01/2023', idPaket: 'FKS-P2301-2610192', customer: 'Dinkes Kab. Sumenep', marketing: 'Dani', produk: 'VBM silicone resusitator set', volume: 4, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Sumenep' },
  { no: 5, tgl: '30/01/2023', idPaket: 'FKS-P2301-2610817', customer: 'Dinkes Kab. Sumenep', marketing: 'Dani', produk: 'VBM silicone resusitator set', volume: 1, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Sumenep' },
  { no: 6, tgl: '30/01/2023', idPaket: 'FKS-P2301-2611180', customer: 'Dinkes Kab. Sumenep', marketing: 'Dani', produk: 'P28 Examination Lamp', volume: 1, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Sumenep' },
  { no: 7, tgl: '30/01/2023', idPaket: 'FKS-P2301-2611525', customer: 'Dinkes Kab. Sumenep', marketing: 'Dani', produk: 'P28 Examination Lamp', volume: 1, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Sumenep' },
  { no: 8, tgl: '30/01/2023', idPaket: 'FKS-P2301-2611580', customer: 'Dinkes Kab. Sumenep', marketing: 'Dani', produk: 'Accurate DWS (Bluetooth)', volume: 1, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Sumenep' },
  { no: 9, tgl: '30/01/2023', idPaket: 'FKS-P2301-2613877', customer: 'Dinkes Kab. Sumenep', marketing: 'Dani', produk: 'P9 Examination lamp', volume: 3, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Sumenep' },
  { no: 10, tgl: '30/01/2023', idPaket: 'FKS-P2301-2622592', customer: 'Dinkes Kab. Sumenep', marketing: 'Dani', produk: 'Accurate DWS (Bluetooth)', volume: 2, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Sumenep' },
  { no: 11, tgl: '31/01/2023', idPaket: 'FKS-P2301-2624697', customer: 'Dinkes Kab. Sumenep', marketing: 'Dani', produk: 'VBM silicone resusitator set', volume: 1, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Sumenep' },
  { no: 12, tgl: '31/01/2023', idPaket: 'FKS-P2301-2625607', customer: 'Dinkes Kab. Sumenep', marketing: 'Dani', produk: 'VBM silicone resusitator set ( child,adult )', volume: 46, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Sumenep' },
  { no: 13, tgl: '31/01/2023', idPaket: 'FKS-P2301-2628645', customer: 'Dinkes Kab. Sumenep', marketing: 'Dani', produk: 'Accurate DWS (Bluetooth)', volume: 23, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Sumenep' },
  { no: 14, tgl: '02/02/2023', idPaket: 'FKS-P2302-2659706', customer: 'Dinkes Kab. Sumenep', marketing: 'Dani', produk: 'P28 Examination Lamp', volume: 1, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Sumenep' },
  { no: 15, tgl: '12/02/2023', idPaket: 'AK1-P2302-2796939', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 10, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 16, tgl: '12/02/2023', idPaket: 'AK1-P2302-2796979', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 1, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 17, tgl: '12/02/2023', idPaket: 'AK1-P2302-2797168', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 2, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 18, tgl: '12/02/2023', idPaket: 'AK1-P2302-2797244', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 3, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 19, tgl: '12/02/2023', idPaket: 'AK1-P2302-2797361', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 2, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 20, tgl: '12/02/2023', idPaket: 'AK1-P2302-2797426', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 3, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 21, tgl: '12/02/2023', idPaket: 'AK1-P2302-2797586', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 6, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 22, tgl: '12/02/2023', idPaket: 'AK1-P2302-2797638', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 2, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 23, tgl: '12/02/2023', idPaket: 'AK1-P2302-2797716', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 4, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 24, tgl: '12/02/2023', idPaket: 'AK1-P2302-2797749', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 2, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 25, tgl: '12/02/2023', idPaket: 'AK1-P2302-2797766', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 2, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 26, tgl: '12/02/2023', idPaket: 'AK1-P2302-2797793', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 2, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 27, tgl: '13/02/2023', idPaket: 'AK1-P2302-2797904', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 1, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 28, tgl: '13/02/2023', idPaket: 'AK1-P2302-2797976', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 1, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 29, tgl: '13/02/2023', idPaket: 'AK1-P2302-2804691', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 2, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 30, tgl: '13/02/2023', idPaket: 'AK1-P2302-2807523', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 2, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 31, tgl: '13/02/2023', idPaket: 'AK1-P2302-2809748', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 1, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 32, tgl: '14/02/2023', idPaket: 'AK1-P2302-2836411', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 10, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 33, tgl: '14/02/2023', idPaket: 'AK1-P2302-2838431', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 6, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 34, tgl: '14/02/2023', idPaket: 'AK1-P2302-2850918', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 4, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 35, tgl: '14/02/2023', idPaket: 'AK1-P2302-2851540', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 2, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 36, tgl: '14/02/2023', idPaket: 'AK1-P2302-2851771', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 3, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 37, tgl: '15/02/2023', idPaket: 'AK1-P2302-2852185', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 3, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 38, tgl: '15/02/2023', idPaket: 'AK1-P2302-2876211', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 2, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 39, tgl: '15/02/2023', idPaket: 'AK1-P2302-2877280', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 4, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 40, tgl: '15/02/2023', idPaket: 'AK1-P2302-2877805', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 2, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 41, tgl: '15/02/2023', idPaket: 'AK1-P2302-2878235', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 2, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 42, tgl: '16/02/2023', idPaket: 'AK1-P2302-2888606', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 1, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 43, tgl: '16/02/2023', idPaket: 'AK1-P2302-2892085', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 2, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 44, tgl: '16/02/2023', idPaket: 'AK1-P2302-2892936', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 2, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 45, tgl: '16/02/2023', idPaket: 'AK1-P2302-2893661', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 1, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 46, tgl: '17/02/2023', idPaket: 'FKS-P2302-2914190', customer: 'PKM Cilincing', marketing: 'Septy', produk: 'VBM silicone resusitator set Adult', volume: 1, provinsi: 'DKI Jakarta', kabupaten: 'Kota Jakarta Utara' },
  { no: 47, tgl: '17/02/2023', idPaket: 'FKS-P2302-2924801', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Accurate antropometri paket 3', volume: 1, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 48, tgl: '27/02/2023', idPaket: 'FKS-P2302-3080982', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Accurate antropometri paket 3', volume: 1, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 49, tgl: '27/02/2023', idPaket: 'FKS-P2302-3099658', customer: 'Dinkes Kab. Barito Timur', marketing: 'Dani', produk: 'Pocket fetal doppler', volume: 11, provinsi: 'Kalimantan Tengah', kabupaten: 'Kabupaten Barito Timur' },
  { no: 49, tgl: '27/02/2023', idPaket: 'FKS-P2302-3099658', customer: 'Dinkes Kab. Barito Timur', marketing: 'Dani', produk: 'Suction unit', volume: 6, provinsi: 'Kalimantan Tengah', kabupaten: 'Kabupaten Barito Timur' },
  { no: 49, tgl: '27/02/2023', idPaket: 'FKS-P2302-3099658', customer: 'Dinkes Kab. Barito Timur', marketing: 'Dani', produk: 'Accurate DWS (Bluetooth)', volume: 9, provinsi: 'Kalimantan Tengah', kabupaten: 'Kabupaten Barito Timur' },
  { no: 50, tgl: '27/02/2023', idPaket: 'FKS-P2302-3105346', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Accurate antropometri paket 3', volume: 1, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 51, tgl: '02/03/2023', idPaket: 'FKS-P2303-3179176', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Accurate antropometri paket 3', volume: 1, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 52, tgl: '03/03/2023', idPaket: 'AK1-P2303-3205529', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 2, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 53, tgl: '04/04/2023', idPaket: 'FKS-P2303-3220562', customer: 'Dinkes Kabupaten Konawe Selatan', marketing: 'Avis', produk: 'Pocket fetal doppler', volume: 335, provinsi: 'Sulawesi Tenggara', kabupaten: 'Kabupaten Konawe Selatan' },

  // Page 2
  { no: 54, tgl: '04/03/2023', idPaket: 'FKS-P2303-3222570', customer: 'Dinkes Kabupaten Konawe Selatan', marketing: 'Avis', produk: 'Lister Bandage 14,5cm', volume: 335, provinsi: 'Sulawesi Tenggara', kabupaten: 'Kabupaten Konawe Selatan' },
  { no: 54, tgl: '04/03/2023', idPaket: 'FKS-P2303-3222570', customer: 'Dinkes Kabupaten Konawe Selatan', marketing: 'Avis', produk: 'P28 examination lamp', volume: 335, provinsi: 'Sulawesi Tenggara', kabupaten: 'Kabupaten Konawe Selatan' },
  { no: 55, tgl: '06/03/2023', idPaket: 'AK1-P2303-3250253', customer: 'Dinkes Kab. Bandung', marketing: 'Nanda', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 20, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Bandung' },
  { no: 56, tgl: '06/03/2023', idPaket: 'FKS-P2303-3251637', customer: 'Dinkes Kabupaten Konawe Selatan', marketing: 'Avis', produk: 'Pean hemostatic forc. 14,5cm', volume: 335, provinsi: 'Sulawesi Tenggara', kabupaten: 'Kabupaten Konawe Selatan' },
  { no: 57, tgl: '07/03/2023', idPaket: 'FKS-P2302-3086793', customer: 'Dinkes Kab. Kolaka Utara', marketing: 'Avis', produk: 'Accurate antropometri paket 1', volume: 124, provinsi: 'Sulawesi Tenggara', kabupaten: 'Kabupaten Kolaka Utara' },
  { no: 58, tgl: '07/03/2023', idPaket: 'FKS-P2303-3262521', customer: 'Dinkes Kab. Bangka', marketing: 'Ronal', produk: 'Prime stetoscope', volume: 17, provinsi: 'Kepulauan Bangka Belitung', kabupaten: 'Kabupaten Bangka' },
  { no: 59, tgl: '08/03/2023', idPaket: 'FKS-P2303-3139826', customer: 'RS Otak Drs Moh. Hatta', marketing: 'Dani', produk: 'Suction unit', volume: 1, provinsi: 'Sumatera Barat', kabupaten: 'Kota Bukittinggi' },
  { no: 60, tgl: '11/03/2023', idPaket: 'FKS-P2303-3380825', customer: 'Dinkes Kab. Sukabumi', marketing: 'Nanda', produk: 'Prime stetoscope', volume: 5, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Sukabumi' },
  { no: 61, tgl: '11/03/2023', idPaket: 'FKS-P2303-3380953', customer: 'Dinkes Kab. Sukabumi', marketing: 'Nanda', produk: 'Prime stetoscope', volume: 5, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Sukabumi' },
  { no: 62, tgl: '12/03/2023', idPaket: 'FKS-P2303-3381117', customer: 'Dinkes Kab. Sukabumi', marketing: 'Nanda', produk: 'Prime stetoscope', volume: 15, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Sukabumi' },
  { no: 63, tgl: '14/03/2023', idPaket: 'FKS-P2303-3432817', customer: 'Dinkes Kab. Malinau', marketing: 'Ronal', produk: 'Hecting set', volume: 14, provinsi: 'Kalimantan Utara', kabupaten: 'Kabupaten Malinau' },
  { no: 64, tgl: '16/03/2023', idPaket: 'FKS-P2303-3482869', customer: 'Dinkes Kab. Malinau', marketing: 'Ronal', produk: 'Accurate BWS', volume: 47, provinsi: 'Kalimantan Utara', kabupaten: 'Kabupaten Malinau' },
  { no: 65, tgl: '20/03/2023', idPaket: 'FKS-P2303-3548397', customer: 'Dinkes Kab. Malinau', marketing: 'Ronal', produk: 'Mini Bidan Kit', volume: 50, provinsi: 'Kalimantan Utara', kabupaten: 'Kabupaten Malinau' },
  { no: 66, tgl: '20/03/2023', idPaket: 'FKS-P2303-3551357', customer: 'Dinkes Kab. Malinau', marketing: 'Ronal', produk: 'Mini Bidan Kit', volume: 21, provinsi: 'Kalimantan Utara', kabupaten: 'Kabupaten Malinau' },
  { no: 67, tgl: '20/02/2023', idPaket: 'FKS-P2303-3564836', customer: 'Dinkes Kota Ambon', marketing: 'Mayke', produk: 'Imedin USG (2probe,troley fiber,stabilizer)', volume: 22, provinsi: 'Maluku', kabupaten: 'Kota Ambon' },
  { no: 68, tgl: '20/02/2023', idPaket: 'FKS-P2303-3567573', customer: 'RSUD Kab. Belu', marketing: 'Tini', produk: 'Pocket fetal doppler', volume: 3, provinsi: 'Nusa Tenggara Timur', kabupaten: 'Kabupaten Belu' },
  { no: 69, tgl: '20/02/2023', idPaket: 'FKS-P2303-3568491', customer: 'RSUD Kab. Belu', marketing: 'Tini', produk: 'Pocket fetal doppler', volume: 2, provinsi: 'Nusa Tenggara Timur', kabupaten: 'Kabupaten Belu' },
  { no: 70, tgl: '21/03/2023', idPaket: 'FKS-P2303-3600233', customer: 'Dinkes Kab. Asmat', marketing: 'Ronal', produk: 'Kidney basin 170x95x35mm', volume: 6, provinsi: 'Papua Selatan', kabupaten: 'Kabupaten Asmat' },
  { no: 71, tgl: '28/03/2023', idPaket: 'FKS-P2303-3687383', customer: 'Dinkes PPKB Kota Madiun', marketing: 'Mayke', produk: 'Mini Hecting set', volume: 6, provinsi: 'Jawa Timur', kabupaten: 'Kota Madiun' },
  { no: 72, tgl: '28/03/2023', idPaket: 'FKS-P2303-3692421', customer: 'Dinkes Kab. Barito Kuala', marketing: 'Ronal', produk: 'Poket fetal doppler', volume: 201, provinsi: 'Kalimantan Selatan', kabupaten: 'Kabupaten Barito Kuala' },
  { no: 73, tgl: '29/03/2023', idPaket: 'FKS-P2303-3740382', customer: 'RSUD Simo', marketing: 'Dani', produk: 'Fetal doppler device', volume: 1, provinsi: 'Jawa Tengah', kabupaten: 'Kabupaten Boyolali' },
  { no: 74, tgl: '29/03/2023', idPaket: 'FKS-P2303-3747317', customer: 'Dinkes Kab. Kepulauan Aru', marketing: 'Tini', produk: 'Accurate DWS (Bluetooth)', volume: 2, provinsi: 'Maluku', kabupaten: 'Kabupaten Kepulauan Aru' },
  { no: 75, tgl: '31/03/2023', idPaket: 'FKS-P2303-3788814', customer: 'RSUD Kilisuci', marketing: 'Dani', produk: 'Accurate DWS (Bluetooth)', volume: 6, provinsi: 'Jawa Timur', kabupaten: 'Kota Kediri' },
  { no: 76, tgl: '31/03/2023', idPaket: 'FKS-P2303-3789514', customer: 'RSUD Pandan Arang', marketing: 'Mayke', produk: 'Accurate antropometri paket 6', volume: 1, provinsi: 'Jawa Tengah', kabupaten: 'Kabupaten Boyolali' },
  { no: 77, tgl: '01/04/2023', idPaket: 'FKS-P2304-3806546', customer: 'Dinkes Kab. Bojonegoro', marketing: 'Dani', produk: 'Instrument Trolley P/C + laci', volume: 3, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Bojonegoro' },
  { no: 78, tgl: '02/04/2023', idPaket: 'FKS-P2304-3813781', customer: 'Dinkes Kota Samarinda', marketing: 'Ronal', produk: 'P28 examination lamp', volume: 15, provinsi: 'Kalimantan Timur', kabupaten: 'Kota Samarinda' },
  { no: 79, tgl: '03/04/2023', idPaket: 'FKS-P2304-3818557', customer: 'RSUD Panembahan Senopati', marketing: 'Tini', produk: 'Metzenbaum scissors STR 14,5cm BL/BL', volume: 44, provinsi: 'DI Yogyakarta', kabupaten: 'Kabupaten Bantul' },
  { no: 80, tgl: '09/04/2023', idPaket: 'AK1-P2304-3948857', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 1, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 81, tgl: '09/04/2023', idPaket: 'AK1-P2304-3948891', customer: 'Dinkes Provinsi Banten', marketing: 'Dani', produk: 'Aeon A330 Fingertip Pulse Oximeter', volume: 1, provinsi: 'Banten', kabupaten: 'Kota Serang' },
  { no: 82, tgl: '10/04/2023', idPaket: 'FKS-P2304-3979463', customer: 'RSUD Pandan Arang', marketing: 'Mayke', produk: 'IUD Kit', volume: 5, provinsi: 'Jawa Tengah', kabupaten: 'Kabupaten Boyolali' },
  { no: 83, tgl: '11/04/2023', idPaket: 'FKS-P2304-3997123', customer: 'RS Otak Drs Moh. Hatta', marketing: 'Dani', produk: 'VBM silicone resusitator set', volume: 1, provinsi: 'Sumatera Barat', kabupaten: 'Kota Bukittinggi' },
  { no: 84, tgl: '18/04/2023', idPaket: 'FKS-P2304-4151437', customer: 'Dinkes Tulang Bawang Barat', marketing: 'Septy', produk: 'Prime stetoscope', volume: 2, provinsi: 'Lampung', kabupaten: 'Kabupaten Tulang Bawang Barat' },
  { no: 85, tgl: '18/04/2023', idPaket: 'FKS-P2304-4152146', customer: 'Dinkes Tulang Bawang Barat', marketing: 'Septy', produk: 'Prime stetoscope', volume: 4, provinsi: 'Lampung', kabupaten: 'Kabupaten Tulang Bawang Barat' },
  { no: 86, tgl: '18/04/2023', idPaket: 'FKS-P2304-4152517', customer: 'Dinkes Tulang Bawang Barat', marketing: 'Septy', produk: 'Prime stetoscope', volume: 4, provinsi: 'Lampung', kabupaten: 'Kabupaten Tulang Bawang Barat' },
  { no: 87, tgl: '18/04/2023', idPaket: 'FKS-P2304-4152816', customer: 'Dinkes Tulang Bawang Barat', marketing: 'Septy', produk: 'Prime stetoscope', volume: 1, provinsi: 'Lampung', kabupaten: 'Kabupaten Tulang Bawang Barat' },
  { no: 88, tgl: '18/04/2023', idPaket: 'FKS-P2304-4153200', customer: 'Dinkes Tulang Bawang Barat', marketing: 'Septy', produk: 'Prime stetoscope', volume: 3, provinsi: 'Lampung', kabupaten: 'Kabupaten Tulang Bawang Barat' },
  { no: 89, tgl: '18/04/2023', idPaket: 'FKS-P2304-4160750', customer: 'Dinkes Kota Kendari', marketing: 'Avis', produk: 'Scalpel handle 12cm', volume: 51, provinsi: 'Sulawesi Tenggara', kabupaten: 'Kota Kendari' },

  // Page 3
  { no: 90, tgl: '19/04/2023', idPaket: 'FKS-P2304-4163212', customer: 'Dinkes Kab. Grobogan', marketing: 'Tini', produk: 'Hecting set', volume: 7, provinsi: 'Jawa Tengah', kabupaten: 'Kabupaten Grobogan' },
  { no: 90, tgl: '19/04/2023', idPaket: 'FKS-P2304-4163212', customer: 'Dinkes Kab. Grobogan', marketing: 'Tini', produk: 'P9 Examination lamp', volume: 7, provinsi: 'Jawa Tengah', kabupaten: 'Kabupaten Grobogan' },
  { no: 91, tgl: '19/04/2023', idPaket: 'FKS-P2304-4163276', customer: 'Dinkes Kab. Grobogan', marketing: 'Tini', produk: 'Bidan Kit', volume: 7, provinsi: 'Jawa Tengah', kabupaten: 'Kabupaten Grobogan' },
  { no: 91, tgl: '19/04/2023', idPaket: 'FKS-P2304-4163276', customer: 'Dinkes Kab. Grobogan', marketing: 'Tini', produk: 'Poket fetal doppler', volume: 7, provinsi: 'Jawa Tengah', kabupaten: 'Kabupaten Grobogan' },
  { no: 92, tgl: '19/04/2023', idPaket: 'FKS-P2304-4163500', customer: 'Dinkes Kab. Natuna', marketing: 'Ronal', produk: 'Suction unit', volume: 10, provinsi: 'Kepulauan Riau', kabupaten: 'Kabupaten Natuna' },
  { no: 93, tgl: '24/04/2023', idPaket: 'FKS-P2304-4169837', customer: 'Dinkes Kab. Kepulauan Aru', marketing: 'Tini', produk: 'Accurate DWS (Bluetooth)', volume: 1, provinsi: 'Maluku', kabupaten: 'Kabupaten Kepulauan Aru' },
  { no: 94, tgl: '25/04/2023', idPaket: 'FKS-P2304-4170393', customer: 'Dinkes Kab. Kepulauan Aru', marketing: 'Tini', produk: 'Accurate DWS (Bluetooth)', volume: 2, provinsi: 'Maluku', kabupaten: 'Kabupaten Kepulauan Aru' },
  { no: 95, tgl: '26/04/2023', idPaket: 'FKS-P2304-4188102', customer: 'Dinkes Kab. Kotawaringin Timur', marketing: 'Ronal', produk: 'Fetal doppler device', volume: 7, provinsi: 'Kalimantan Tengah', kabupaten: 'Kabupaten Kotawaringin Timur' },
  { no: 96, tgl: '27/04/2023', idPaket: 'FKS-P2304-4206413', customer: 'RSUD Dr Moewardi', marketing: 'Dani', produk: 'Suction unit', volume: 15, provinsi: 'Jawa Tengah', kabupaten: 'Kota Surakarta' },
  { no: 97, tgl: '02/05/2023', idPaket: 'FKS-P2305-4268062', customer: 'Dinkes Kab. Kotawaringin Barat', marketing: 'Dani', produk: 'Accurate DWS (Bluetooth)', volume: 6, provinsi: 'Kalimantan Tengah', kabupaten: 'Kabupaten Kotawaringin Barat' },
  { no: 98, tgl: '03/05/2023', idPaket: 'FKS-P2305-4286607', customer: 'Dinkes Kab. Kotawaringin Barat', marketing: 'Dani', produk: 'Schroeder uterine tenaculum forc. 25,5cm', volume: 6, provinsi: 'Kalimantan Tengah', kabupaten: 'Kabupaten Kotawaringin Barat' },
  { no: 99, tgl: '07/05/2023', idPaket: 'FKS-P2305-4365030', customer: 'Dinkes Kab. Bengkulu Tengah', marketing: 'Ronal', produk: 'P28 examination lamp', volume: 5, provinsi: 'Bengkulu', kabupaten: 'Kabupaten Bengkulu Tengah' },
  { no: 99, tgl: '07/05/2023', idPaket: 'FKS-P2305-4365030', customer: 'Dinkes Kab. Bengkulu Tengah', marketing: 'Ronal', produk: 'Prime stetoscope', volume: 15, provinsi: 'Bengkulu', kabupaten: 'Kabupaten Bengkulu Tengah' },
  { no: 100, tgl: '09/05/2023', idPaket: 'FKS-P2305-4410639', customer: 'RSUD Larantuka Dr Hendrikus Fernandez', marketing: 'Tini', produk: 'Sectio Caesarean', volume: 2, provinsi: 'Nusa Tenggara Timur', kabupaten: 'Kabupaten Flores Timur' },
  { no: 101, tgl: '09/05/2023', idPaket: 'FKS-P2305-4417199', customer: 'Dinkes Kab. Aceh Tenggara', marketing: 'Tini', produk: 'Suction unit', volume: 9, provinsi: 'Aceh', kabupaten: 'Kabupaten Aceh Tenggara' },
  { no: 102, tgl: '09/05/2023', idPaket: 'AK1-P2305-4424502', customer: 'Dinkes Kota Banjarmasin', marketing: 'Ronal', produk: 'Safety Box 5L', volume: 3500, provinsi: 'Kalimantan Selatan', kabupaten: 'Kota Banjarmasin' },
  { no: 103, tgl: '10/05/2023', idPaket: 'FKS-P2305-4447479', customer: 'Dinkes Kota Mataram', marketing: 'Ronal', produk: 'Suction unit', volume: 1, provinsi: 'Nusa Tenggara Barat', kabupaten: 'Kota Mataram' },
  { no: 104, tgl: '10/05/2023', idPaket: 'FKS-P2305-4463114', customer: 'Dinkes Kab. Grobogan', marketing: 'Tini', produk: 'Hecting set', volume: 12, provinsi: 'Jawa Tengah', kabupaten: 'Kabupaten Grobogan' },
  { no: 105, tgl: '10/05/2023', idPaket: 'FKS-P2305-4467503', customer: 'RSJD Dr Amino Gondohutomo', marketing: 'Dani', produk: 'P28 examination lamp', volume: 2, provinsi: 'Jawa Tengah', kabupaten: 'Kota Semarang' },
  { no: 106, tgl: '10/05/2023', idPaket: 'FKS-P2305-4476599', customer: 'Dinkes Kab. Cianjur', marketing: 'Nanda', produk: 'Prime stetoscope', volume: 8, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Cianjur' },
  { no: 107, tgl: '10/05/2023', idPaket: 'FKS-P2305-4476778', customer: 'Dinkes Kab. Cianjur', marketing: 'Nanda', produk: 'Prime stetoscope', volume: 5, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Cianjur' },
  { no: 108, tgl: '15/05/2023', idPaket: 'FKS-P2305-4563557', customer: 'Dinkes Kab. Seram Bagian Barat', marketing: 'Mayke', produk: 'Norplant Kit', volume: 2, provinsi: 'Maluku', kabupaten: 'Kabupaten Seram Bagian Barat' },
  { no: 109, tgl: '15/05/2023', idPaket: 'KLK-P2305-4581597', customer: 'Dinkes Kota Bima', marketing: 'Ronal', produk: 'Accurate Antropometri new paket 1', volume: 472, provinsi: 'Nusa Tenggara Barat', kabupaten: 'Kota Bima' },
  { no: 110, tgl: '15/05/2023', idPaket: 'FKS-P2305-4589968', customer: 'Dinkes Kab. Seram Bagian Barat', marketing: 'Mayke', produk: 'Scalpel handle 12cm', volume: 2, provinsi: 'Maluku', kabupaten: 'Kabupaten Seram Bagian Barat' },
  { no: 111, tgl: '16/05/2023', idPaket: 'FKS-P2305-4602360', customer: 'Dinkes Kab. Sukabumi', marketing: 'Nanda', produk: 'IUD Kit', volume: 5, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Sukabumi' },
  { no: 112, tgl: '16/05/2023', idPaket: 'FKS-P2305-4602426', customer: 'Dinkes Kab. Sukabumi', marketing: 'Nanda', produk: 'Prime stetoscope', volume: 10, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Sukabumi' },
  { no: 113, tgl: '17/05/2023', idPaket: 'FKS-P2305-4656873', customer: 'RSUD Prof Dr WZ johannes', marketing: 'Dani', produk: 'Metzenbaum scissors STR 14,5cm BL/BL', volume: 10, provinsi: 'Nusa Tenggara Timur', kabupaten: 'Kota Kupang' },
  { no: 114, tgl: '19/05/2023', idPaket: 'FKS-P2305-4680540', customer: 'Dinkes Kota Bontang', marketing: 'Ronal', produk: 'IUD Kit', volume: 1, provinsi: 'Kalimantan Timur', kabupaten: 'Kota Bontang' },
  { no: 115, tgl: '22/05/2023', idPaket: 'FKS-P2305-4719510', customer: 'RSUD Kab. Banggai', marketing: 'Tini', produk: 'Patient Monitor', volume: 5, provinsi: 'Sulawesi Tengah', kabupaten: 'Kabupaten Banggai' },
  { no: 116, tgl: '22/05/2023', idPaket: 'FKS-P2305-4723524', customer: 'RSUD Simo', marketing: 'Dani', produk: 'P9 Examination lamp', volume: 1, provinsi: 'Jawa Tengah', kabupaten: 'Kabupaten Boyolali' },
  { no: 117, tgl: '22/05/2023', idPaket: 'KLK-P2305-4736250', customer: 'Dinkes Kab. Cirebon', marketing: 'Mayke', produk: 'Accurate Antropometri new paket 1', volume: 2217, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Cirebon' },
  { no: 118, tgl: '22/05/2023', idPaket: 'FKS-P2305-4753290', customer: 'Dinkes Kab. Grobogan', marketing: 'Tini', produk: 'Scalpel handle 12cm', volume: 1, provinsi: 'Jawa Tengah', kabupaten: 'Kabupaten Grobogan' },
  { no: 119, tgl: '23/05/2023', idPaket: 'FKS-P2305-4781910', customer: 'RSUD Panembahan Senopati', marketing: 'Tini', produk: 'Sims vaginal specula 70x30cm', volume: 8, provinsi: 'DI Yogyakarta', kabupaten: 'Kabupaten Bantul' },
  { no: 120, tgl: '23/05/2023', idPaket: 'FKS-P2305-4794461', customer: 'Pemda Kab. Timor Tengah Utara', marketing: 'Avis', produk: 'P28 examination lamp', volume: 18, provinsi: 'Nusa Tenggara Timur', kabupaten: 'Kabupaten Timor Tengah Utara' },

  // Page 4
  { no: 121, tgl: '24/05/2023', idPaket: 'FKS-P2305-4804170', customer: 'Dinkes Kab. Kotawaringin Barat', marketing: 'Dani', produk: 'Accurate Bws (lama)', volume: 8, provinsi: 'Kalimantan Tengah', kabupaten: 'Kabupaten Kotawaringin Barat' },
  { no: 122, tgl: '24/05/2023', idPaket: 'KLK-P2305-4830220', customer: 'Pemda Kab. Timor Tengah Selatan', marketing: 'Tini', produk: 'Accurate Antropometri new paket 1', volume: 240, provinsi: 'Nusa Tenggara Timur', kabupaten: 'Kabupaten Timor Tengah Selatan' },
  { no: 123, tgl: '25/05/2023', idPaket: 'FKS-P2305-4867535', customer: 'Dinkes Kabupaten Wajo', marketing: 'Avis', produk: 'Poket fetal doppler', volume: 23, provinsi: 'Sulawesi Selatan', kabupaten: 'Kabupaten Wajo' },
  { no: 124, tgl: '26/05/2023', idPaket: 'FKS-P2305-4890065', customer: 'PKM Kec. Gambir', marketing: 'Dani', produk: 'Hecting set', volume: 1, provinsi: 'DKI Jakarta', kabupaten: 'Kota Jakarta Pusat' },
  { no: 125, tgl: '26/05/2023', idPaket: 'FKS-P2305-4897707', customer: 'Dinkes Kab. Karo', marketing: 'Ronal', produk: 'Poket fetal doppler', volume: 19, provinsi: 'Sumatera Utara', kabupaten: 'Kabupaten Karo' },
  { no: 126, tgl: '30/05/2023', idPaket: 'FKS-P2305-4962844', customer: 'Dinkes Kab. Mamuju', marketing: 'Ronal', produk: 'Suction unit', volume: 2, provinsi: 'Sulawesi Barat', kabupaten: 'Kabupaten Mamuju' },
  { no: 127, tgl: '30/05/2023', idPaket: 'AK1-P2305-4970437', customer: 'RS Paru Manguharjo', marketing: 'Dani', produk: 'Healthcare Nasal Oxygen Canula', volume: 25, provinsi: 'Jawa Timur', kabupaten: 'Kota Madiun' },
  { no: 128, tgl: '30/05/2023', idPaket: 'FKS-P2305-4979995', customer: 'Dinkes PPKB Kab. Nunukan', marketing: 'Ronal', produk: 'Poket fetal doppler', volume: 7, provinsi: 'Kalimantan Utara', kabupaten: 'Kabupaten Nunukan' },
  { no: 129, tgl: '31/05/2023', idPaket: 'FKS-P2305-5004171', customer: 'Dinkes Kab. Karo', marketing: 'Ronal', produk: 'VBM silicone resusitator set (infant)', volume: 19, provinsi: 'Sumatera Utara', kabupaten: 'Kabupaten Karo' },
  { no: 130, tgl: '31/05/2023', idPaket: 'FKS-P2305-5013315', customer: 'Dinkes Kota Tangsel', marketing: 'Ronal', produk: 'Grave vagina specula 75x20mm', volume: 3, provinsi: 'Banten', kabupaten: 'Kota Tangerang Selatan' },
  { no: 131, tgl: '31/05/2023', idPaket: 'FKS-P2305-5013588', customer: 'Dinkes Kab. Mamuju', marketing: 'Avis', produk: 'Poket fetal doppler', volume: 3, provinsi: 'Sulawesi Barat', kabupaten: 'Kabupaten Mamuju' },
  { no: 132, tgl: '02/06/2023', idPaket: 'FKS-P2306-5018063', customer: 'Dinkes PPKB Kab. Nunukan', marketing: 'Ronal', produk: 'Poket fetal doppler', volume: 6, provinsi: 'Kalimantan Utara', kabupaten: 'Kabupaten Nunukan' },
  { no: 133, tgl: '06/06/2023', idPaket: 'FKS-P2306-5066989', customer: 'Dinkes Kota Tangsel', marketing: 'Ronal', produk: 'Kocher Haemostatic Forc.STR 16cm', volume: 3, provinsi: 'Banten', kabupaten: 'Kota Tangerang Selatan' },
  { no: 134, tgl: '06/06/2023', idPaket: 'FKS-P2306-5067028', customer: 'Dinkes Kota Tangsel', marketing: 'Ronal', produk: 'Accurate Pita lila', volume: 6, provinsi: 'Banten', kabupaten: 'Kota Tangerang Selatan' },
  { no: 135, tgl: '06/06/2023', idPaket: 'FKS-P2306-5067059', customer: 'Dinkes Kota Tangsel', marketing: 'Ronal', produk: 'Spencers stich scissors 9cm', volume: 3, provinsi: 'Banten', kabupaten: 'Kota Tangerang Selatan' },
  { no: 136, tgl: '06/06/2023', idPaket: 'FKS-P2306-5072657', customer: 'Dinkes Kab. Maluku Daya Barat', marketing: 'Tini', produk: 'Prime stetoscope', volume: 1, provinsi: 'Maluku', kabupaten: 'Kabupaten Maluku Daya Barat' },
  { no: 137, tgl: '06/06/2023', idPaket: 'FKS-P2306-5072850', customer: 'Dinkes Kab. Maluku Daya Barat', marketing: 'Tini', produk: 'Prime stetoscope', volume: 4, provinsi: 'Maluku', kabupaten: 'Kabupaten Maluku Daya Barat' },
  { no: 138, tgl: '06/06/2023', idPaket: 'FKS-P2306-5073809', customer: 'Dinkes Kab. Maluku Daya Barat', marketing: 'Tini', produk: 'Prime stetoscope', volume: 1, provinsi: 'Maluku', kabupaten: 'Kabupaten Maluku Daya Barat' },
  { no: 139, tgl: '06/06/2023', idPaket: 'FKS-P2306-5075485', customer: 'Dinkes Kab. Gorontalo', marketing: 'Mayke', produk: 'Prime stetoscope', volume: 10, provinsi: 'Gorontalo', kabupaten: 'Kabupaten Gorontalo' },
  { no: 140, tgl: '06/06/2023', idPaket: 'FKS-P2306-5099702', customer: 'Dinkes Kota Batam', marketing: 'Dani', produk: 'P28 examination lamp', volume: 1, provinsi: 'Kepulauan Riau', kabupaten: 'Kota Batam' },
  { no: 141, tgl: '06/06/2023', idPaket: 'KLK-P2306-5102757', customer: 'Dinkes Kab. Tabalong', marketing: 'Ronal', produk: 'Accurate Antropometri new paket 1', volume: 21, provinsi: 'Kalimantan Selatan', kabupaten: 'Kabupaten Tabalong' },
  { no: 142, tgl: '06/06/2023', idPaket: 'FKS-P2306-5103982', customer: 'Dinkes Kab. Kerinci', marketing: 'Dani', produk: 'Prime Stetoscope', volume: 14, provinsi: 'Jambi', kabupaten: 'Kabupaten Kerinci' },
  { no: 143, tgl: '06/06/2023', idPaket: 'FKS-P2306-5104322', customer: 'Dinkes Kab. Kerinci', marketing: 'Dani', produk: 'VBM silicone resusitator set (infant)', volume: 8, provinsi: 'Jambi', kabupaten: 'Kabupaten Kerinci' },
  { no: 144, tgl: '06/06/2023', idPaket: 'FKS-P2306-5105252', customer: 'Dinkes Kab. Kerinci', marketing: 'Dani', produk: 'Poket fetal doppler', volume: 4, provinsi: 'Jambi', kabupaten: 'Kabupaten Kerinci' },
  { no: 145, tgl: '07/06/2023', idPaket: 'KLK-P2306-5162320', customer: 'Dinkes Kota Banjarmasin', marketing: 'Avis', produk: 'Accurate Antropometri new paket 1', volume: 285, provinsi: 'Kalimantan Selatan', kabupaten: 'Kota Banjarmasin' },
  { no: 146, tgl: '09/06/2023', idPaket: 'FKS-P2306-5228625', customer: 'Dinkes Kab. Sijunjung', marketing: 'Dani', produk: 'P28 examination lamp', volume: 1, provinsi: 'Sumatera Barat', kabupaten: 'Kabupaten Sijunjung' },
  { no: 147, tgl: '09/06/2023', idPaket: 'FKS-P2306-5231065', customer: 'Dinkes Kab. Sijunjung', marketing: 'Dani', produk: 'P28 examination lamp', volume: 1, provinsi: 'Sumatera Barat', kabupaten: 'Kabupaten Sijunjung' },
  { no: 148, tgl: '09/06/2023', idPaket: 'FKS-P2306-5235700', customer: 'RS Fatimah', marketing: 'Mayke', produk: 'Metal case 310x205x50', volume: 15, provinsi: 'Sulawesi Selatan', kabupaten: 'Kota Parepare' },
  { no: 149, tgl: '09/06/2023', idPaket: 'FKS-P2306-5258835', customer: 'Dinkes Kab. Sijunjung', marketing: 'Dani', produk: 'P28 examination lamp', volume: 1, provinsi: 'Sumatera Barat', kabupaten: 'Kabupaten Sijunjung' },
  { no: 150, tgl: '10/06/2023', idPaket: 'FKS-P2306-5262285', customer: "RSUD Umar Mas'ud Bawean", marketing: 'Dani', produk: 'Poket fetal doppler', volume: 3, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Gresik' },
  { no: 151, tgl: '10/06/2023', idPaket: 'FKS-P2306-5262345', customer: "RSUD Umar Mas'ud Bawean", marketing: 'Dani', produk: 'Sectio Caesarean', volume: 1, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Gresik' },
  { no: 152, tgl: '12/06/2023', idPaket: 'FKS-P2306-5327344', customer: 'Dinkes Kab. Sijunjung', marketing: 'Dani', produk: 'P28 examination lamp', volume: 1, provinsi: 'Sumatera Barat', kabupaten: 'Kabupaten Sijunjung' },
  { no: 153, tgl: '13/06/2023', idPaket: 'FKS-P2306-5341139', customer: 'RSUD Kab. Ogan ilir', marketing: 'Mayke', produk: 'Bidan Kit', volume: 2, provinsi: 'Sumatera Selatan', kabupaten: 'Kabupaten Ogan Ilir' },
  { no: 154, tgl: '13/06/2023', idPaket: 'FKS-P2306-5346849', customer: 'Dinkes Kab. Sijunjung', marketing: 'Dani', produk: 'P28 examination lamp', volume: 1, provinsi: 'Sumatera Barat', kabupaten: 'Kabupaten Sijunjung' },
  { no: 155, tgl: '13/06/2023', idPaket: 'FKS-P2306-5350909', customer: 'Dinkes Kab. Sijunjung', marketing: 'Dani', produk: 'P28 examination lamp', volume: 1, provinsi: 'Sumatera Barat', kabupaten: 'Kabupaten Sijunjung' },
  { no: 156, tgl: '13/06/2023', idPaket: 'FKS-P2306-5361204', customer: 'Dinkes Kab. Sijunjung', marketing: 'Dani', produk: 'P28 examination lamp', volume: 1, provinsi: 'Sumatera Barat', kabupaten: 'Kabupaten Sijunjung' },
  { no: 157, tgl: '13/06/2023', idPaket: 'KLK-P2306-5367314', customer: 'Dinkes Kota Pematang Siantar', marketing: 'Ronal', produk: 'Accurate Antropometri new paket 1', volume: 221, provinsi: 'Sumatera Utara', kabupaten: 'Kota Pematang Siantar' },
  { no: 158, tgl: '13/06/2023', idPaket: 'FKS-P2306-5397220', customer: 'Dinkes Kota Bima', marketing: 'Dani', produk: 'Prime stetoscope', volume: 2, provinsi: 'Nusa Tenggara Barat', kabupaten: 'Kota Bima' },
  { no: 159, tgl: '14/06/2023', idPaket: 'FKS-P2306-5406300', customer: 'Dinkes Kota Batam', marketing: 'Mayke', produk: 'Hecting set', volume: 3, provinsi: 'Kepulauan Riau', kabupaten: 'Kota Batam' },

  // Page 5
  { no: 160, tgl: '14/06/2023', idPaket: 'FKS-P2306-5421335', customer: 'PKM Cempaka Putih', marketing: 'Avis', produk: 'Pro Aneroid Spymamonometer', volume: 4, provinsi: 'DKI Jakarta', kabupaten: 'Kota Jakarta Pusat' },
  { no: 161, tgl: '14/06/2023', idPaket: 'FKS-P2306-5437755', customer: 'Dinkes kab. Sukabumi', marketing: 'Nanda', produk: 'Prime Stetoscope', volume: 2, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Sukabumi' },
  { no: 162, tgl: '14/06/2023', idPaket: 'FKS-P2306-5441200', customer: 'Dinkes Kab. Mandailing natal', marketing: 'Ronal', produk: 'Accurate Antropometri new paket 1', volume: 225, provinsi: 'Sumatera Utara', kabupaten: 'Kabupaten Mandailing Natal' },
  { no: 163, tgl: '14/06/2023', idPaket: 'FKS-P2306-5450550', customer: 'Dinkes Kab. Sidoarjo', marketing: 'Dani', produk: 'Hecting set', volume: 6, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Sidoarjo' },
  { no: 164, tgl: '15/06/2023', idPaket: 'FKS-P2306-5462417', customer: 'Dinkes Kab. Sukamara', marketing: 'Dani', produk: 'Suction unit', volume: 1, provinsi: 'Kalimantan Tengah', kabupaten: 'Kabupaten Sukamara' },
  { no: 165, tgl: '15/06/2023', idPaket: 'FKS-P2306-5465654', customer: 'Dinkes Kab. Sragen', marketing: 'Tini', produk: 'Poket fetal doppler', volume: 1, provinsi: 'Jawa Tengah', kabupaten: 'Kabupaten Sragen' },
  { no: 166, tgl: '15/06/2023', idPaket: 'FKS-P2306-5481554', customer: 'RSUD Kab. Ogan ilir', marketing: 'Mayke', produk: 'Bidan Kit', volume: 2, provinsi: 'Sumatera Selatan', kabupaten: 'Kabupaten Ogan Ilir' },
  { no: 167, tgl: '15/06/2023', idPaket: 'FKS-P2306-5486633', customer: 'Dinsos & KB Kab. Kudus', marketing: 'Tini', produk: 'IUD Kit', volume: 6, provinsi: 'Jawa Tengah', kabupaten: 'Kabupaten Kudus' },
  { no: 168, tgl: '16/06/2023', idPaket: 'FKS-P2306-5490300', customer: 'Dinkes Kab. Padang Pariaman', marketing: 'Dani', produk: 'Poket fetal doppler', volume: 5, provinsi: 'Sumatera Barat', kabupaten: 'Kabupaten Padang Pariaman' },
  { no: 169, tgl: '16/06/2023', idPaket: 'FKS-P2306-5496546', customer: 'Dinkes Kab. Sukamara', marketing: 'Dani', produk: 'Accurate DWS (new)', volume: 4, provinsi: 'Kalimantan Tengah', kabupaten: 'Kabupaten Sukamara' },
  { no: 170, tgl: '16/06/2023', idPaket: 'FKS-P2306-5505522', customer: 'Dinkes Kab. Sukamara', marketing: 'Dani', produk: 'Poket fetal doppler', volume: 3, provinsi: 'Kalimantan Tengah', kabupaten: 'Kabupaten Sukamara' },
  { no: 171, tgl: '16/06/2023', idPaket: 'FKS-P2306-5505774', customer: 'Dinkes Kab. Sukamara', marketing: 'Dani', produk: 'Poket fetal doppler', volume: 3, provinsi: 'Kalimantan Tengah', kabupaten: 'Kabupaten Sukamara' },
  { no: 172, tgl: '19/06/2023', idPaket: 'FKS-P2306-5525211', customer: 'Kemenhan', marketing: 'Tini', produk: 'VBM silicone resusitator set (infant)', volume: 4, provinsi: 'DKI Jakarta', kabupaten: 'Kota Jakarta Pusat' },
  { no: 173, tgl: '20/06/2023', idPaket: 'FKS-P2306-5571600', customer: 'RSU Anutapura Palu', marketing: 'Fandi', produk: 'Minor set', volume: 1, provinsi: 'Sulawesi Tengah', kabupaten: 'Kota Palu' },
  { no: 174, tgl: '20/06/2023', idPaket: 'FKS-P2306-5591286', customer: 'Dinkes Kota Pekalongan', marketing: 'Nanda', produk: 'Suction unit', volume: 4, provinsi: 'Jawa Tengah', kabupaten: 'Kota Pekalongan' },
  { no: 175, tgl: '20/06/2023', idPaket: 'FKS-P2306-5593746', customer: 'Dinkes Kab. Sijunjung', marketing: 'Dani', produk: 'Fetal doppler device', volume: 1, provinsi: 'Sumatera Barat', kabupaten: 'Kabupaten Sijunjung' },
  { no: 176, tgl: '21/06/2023', idPaket: 'FKS-P2306-5610258', customer: 'Dinkes Kab. Bangkalan', marketing: 'Dani', produk: 'Suction unit', volume: 8, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Bangkalan' },
  { no: 177, tgl: '22/06/2023', idPaket: 'FKS-P2306-5650545', customer: 'Dinkes Kota Semarang', marketing: 'Dani', produk: 'Poket fetal doppler', volume: 1, provinsi: 'Jawa Tengah', kabupaten: 'Kota Semarang' },
  { no: 178, tgl: '23/06/2023', idPaket: 'FKS-P2306-5668955', customer: 'Dinkes Kota Banjarmasin', marketing: 'Dani', produk: 'Operating Scissor Str 14,5cm BL/SH', volume: 26, provinsi: 'Kalimantan Selatan', kabupaten: 'Kota Banjarmasin' },
  { no: 179, tgl: '23/06/2023', idPaket: 'FKS-P2306-5679626', customer: 'Dinkes Kota Pontianak', marketing: 'Ronal', produk: 'Hecting set', volume: 3, provinsi: 'Kalimantan Barat', kabupaten: 'Kota Pontianak' },
  { no: 180, tgl: '26/03/2023', idPaket: 'FKS-P2306-5711852', customer: 'Dinkes Kota Tasikmalaya', marketing: 'Ronal', produk: 'Foester sponge Forceps 20,5cm', volume: 5, provinsi: 'Jawa Barat', kabupaten: 'Kota Tasikmalaya' },
  { no: 181, tgl: '26/03/2023', idPaket: 'FKS-P2306-5721413', customer: 'Dinkes Kab. Sidoarjo', marketing: 'Dani', produk: 'IUD Kit', volume: 40, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Sidoarjo' },
  { no: 182, tgl: '26/03/2023', idPaket: 'FKS-P2306-5721878', customer: 'Dinkes Kab. Sidoarjo', marketing: 'Dani', produk: 'Partus set', volume: 33, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Sidoarjo' },
  { no: 183, tgl: '26/03/2023', idPaket: 'FKS-P2306-5722163', customer: 'Dinkes Kab. Sidoarjo', marketing: 'Dani', produk: 'Mini Bidan Kit', volume: 25, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Sidoarjo' },
  { no: 184, tgl: '01/07/2023', idPaket: 'FKS-P2307-5778023', customer: 'RSUD dr PP Magreti', marketing: 'Tini', produk: 'Pro Mobile Aneroid Spymamonometer', volume: 11, provinsi: 'Maluku', kabupaten: 'Kabupaten Maluku Barat Daya' },
  { no: 185, tgl: '01/07/2023', idPaket: 'FKS-P2306-5606907', customer: "RSUD Umar Mas'ud Bawean", marketing: 'Dani', produk: 'Hecting set', volume: 4, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Gresik' },
  { no: 186, tgl: '03/07/2023', idPaket: 'KLK-P2307-5821263', customer: 'Dinkes Kab. Kupang', marketing: 'Mayke', produk: 'Accurate Antropometri new paket 1', volume: 14, provinsi: 'Nusa Tenggara Timur', kabupaten: 'Kabupaten Kupang' },
  { no: 187, tgl: '04/07/2023', idPaket: 'FKS-P2307-5859878', customer: 'Dinkes Kota Bandung', marketing: 'Tini', produk: 'IUD Kit', volume: 19, provinsi: 'Jawa Barat', kabupaten: 'Kota Bandung' },
  { no: 188, tgl: '04/07/2023', idPaket: 'FKS-P2307-5903418', customer: 'Dinkes PPKB Kepulauan Anambas', marketing: 'Dani', produk: 'Minor set', volume: 1, provinsi: 'Kepulauan Riau', kabupaten: 'Kabupaten Kepulauan Anambas' },
  { no: 189, tgl: '04/07/2023', idPaket: 'FKS-P2307-5907478', customer: 'Dinkes Kab. Kerinci', marketing: 'Dani', produk: 'Prime stetoscope', volume: 7, provinsi: 'Jambi', kabupaten: 'Kabupaten Kerinci' },
  { no: 190, tgl: '04/07/2023', idPaket: 'FKS-P2307-5909408', customer: 'Dinkes Kab. Bantaeng', marketing: 'Ronal', produk: 'Suction unit', volume: 11, provinsi: 'Sulawesi Selatan', kabupaten: 'Kabupaten Bantaeng' },
  { no: 191, tgl: '05/07/2023', idPaket: 'FKS-P2307-5927228', customer: 'Dinkes Kota Kendari', marketing: 'Avis', produk: 'Iris scissors CVD 10cm', volume: 5, provinsi: 'Sulawesi Tenggara', kabupaten: 'Kota Kendari' },

  // Page 6 - Full Entries
  { no: 199, tgl: '08/07/2023', idPaket: 'FKS-P2307-6064624', customer: 'Dinkes Kota Tangsel', marketing: 'Ronal', produk: 'Dressing forcep 18cm', volume: 6, provinsi: 'Banten', kabupaten: 'Kota Tangerang Selatan' },
  { no: 200, tgl: '08/07/2023', idPaket: 'FKS-P2307-6063814', customer: 'Dinkes Kota Tangsel', marketing: 'Ronal', produk: 'Metzenbaum scissors CVD 14,5cm', volume: 6, provinsi: 'Banten', kabupaten: 'Kota Tangerang Selatan' },
  { no: 201, tgl: '08/07/2023', idPaket: 'FKS-P2307-6075279', customer: 'Dinkes Kab. Sumbawa', marketing: 'Dani', produk: 'Metal case 200x100x30mm', volume: 165, provinsi: 'Nusa Tenggara Barat', kabupaten: 'Kabupaten Sumbawa' },
  { no: 202, tgl: '09/07/2023', idPaket: 'FKS-P2307-6079953', customer: 'RSUD Dr Hendrikus Fernandez', marketing: 'Tini', produk: 'Partus set', volume: 4, provinsi: 'Nusa Tenggara Timur', kabupaten: 'Kabupaten Flores Timur' },
  { no: 203, tgl: '09/07/2023', idPaket: 'FKS-P2307-6080019', customer: 'RSUD Dr Hendrikus Fernandez', marketing: 'Tini', produk: 'P28 examination lamp', volume: 4, provinsi: 'Nusa Tenggara Timur', kabupaten: 'Kabupaten Flores Timur' },
  { no: 204, tgl: '09/07/2023', idPaket: 'FKS-P2307-6080082', customer: 'RSUD Dr Hendrikus Fernandez', marketing: 'Tini', produk: 'Hecting set', volume: 4, provinsi: 'Nusa Tenggara Timur', kabupaten: 'Kabupaten Flores Timur' },
  { no: 205, tgl: '09/07/2023', idPaket: 'FKS-P2307-6080811', customer: 'Dinkes Kota Kupang', marketing: 'Mayke', produk: 'Pro Aneroid Spymamonometer', volume: 2, provinsi: 'Nusa Tenggara Timur', kabupaten: 'Kota Kupang' },
  { no: 206, tgl: '10/07/2023', idPaket: 'FKS-P2307-6083250', customer: 'Dinkes Kab. Kerinci', marketing: 'Dani', produk: 'P28 examination lamp', volume: 2, provinsi: 'Jambi', kabupaten: 'Kabupaten Kerinci' },
  { no: 207, tgl: '10/07/2023', idPaket: 'FKS-P2307-6086193', customer: 'Dinkes Kab. Padang Pariaman', marketing: 'Dani', produk: 'Poket fetal doppler', volume: 5, provinsi: 'Sumatera Barat', kabupaten: 'Kabupaten Padang Pariaman' },
  { no: 208, tgl: '10/07/2023', idPaket: 'FKS-P2307-6089253', customer: 'Dinkes Kab. Batanghari', marketing: 'Dani', produk: 'Accurate DWS (Lama)', volume: 5, provinsi: 'Jambi', kabupaten: 'Kabupaten Batanghari' },
  { no: 209, tgl: '10/07/2023', idPaket: 'FKS-P2307-6091035', customer: 'Dinkes Kota Banjarmasin', marketing: 'Mayke', produk: 'VBM Resusitator Set', volume: 2, provinsi: 'Kalimantan Selatan', kabupaten: 'Kota Banjarmasin' },
  { no: 210, tgl: '10/07/2023', idPaket: 'FKS-P2307-6093270', customer: 'Dinkes Kota Banjarmasin', marketing: 'Mayke', produk: 'VBM Resusitator Set', volume: 2, provinsi: 'Kalimantan Selatan', kabupaten: 'Kota Banjarmasin' },
  { no: 211, tgl: '11/07/2023', idPaket: 'FKS-P2307-6135848', customer: 'RSUD Dr M Yunus', marketing: 'Avis', produk: 'Prime stetoscope', volume: 20, provinsi: 'Bengkulu', kabupaten: 'Kota Bengkulu' },
  { no: 212, tgl: '12/11/2023', idPaket: 'FKS-P2307-6167192', customer: 'Dinkes Kab. Gunung Kidul', marketing: 'Avis', produk: 'Pro Aneroid Spymamonometer', volume: 3, provinsi: 'DI Yogyakarta', kabupaten: 'Kabupaten Gunungkidul' },
  { no: 213, tgl: '12/07/2023', idPaket: 'FKS-P2307-6188202', customer: 'Dinkes Kab. Gunung Kidul', marketing: 'Avis', produk: 'Pro Aneroid Spymamonometer', volume: 6, provinsi: 'DI Yogyakarta', kabupaten: 'Kabupaten Gunungkidul' },
  { no: 214, tgl: '12/07/2023', idPaket: 'FKS-P2307-6215138', customer: 'Dinkes Kab. Kerinci', marketing: 'Dani', produk: 'Poket fetal doppler', volume: 2, provinsi: 'Jambi', kabupaten: 'Kabupaten Kerinci' },
  { no: 215, tgl: '12/07/2023', idPaket: 'FKS-P2307-6215408', customer: 'Dinkes PPKB Papua Selatan', marketing: 'Mayke', produk: 'Bidan Kit', volume: 20, provinsi: 'Papua Selatan', kabupaten: 'Kabupaten Merauke' },
  { no: 216, tgl: '13/07/2023', idPaket: 'FKS-P2307-6241258', customer: 'Dinkes Provinsi Sumatera Utara', marketing: 'Ronal', produk: 'P9 Examination lamp', volume: 1, provinsi: 'Sumatera Utara', kabupaten: 'Kota Medan' },
  { no: 217, tgl: '13/07/2023', idPaket: 'FKS-P2307-6260578', customer: 'Dinkes PPKB Kab. Nunukan', marketing: 'Ronal', produk: 'Poket fetal doppler', volume: 30, provinsi: 'Kalimantan Utara', kabupaten: 'Kabupaten Nunukan' },
  { no: 218, tgl: '13/07/2023', idPaket: 'FKS-P2307-6261346', customer: 'Dinkes PPKB Kab. Nunukan', marketing: 'Ronal', produk: 'Poket fetal doppler', volume: 18, provinsi: 'Kalimantan Utara', kabupaten: 'Kabupaten Nunukan' },
  { no: 219, tgl: '14/07/2023', idPaket: 'FKS-P2307-6269393', customer: 'Dinkes Kab. Gunung Kidul', marketing: 'Avis', produk: 'P28 examination lamp', volume: 12, provinsi: 'DI Yogyakarta', kabupaten: 'Kabupaten Gunungkidul' },
  { no: 220, tgl: '15/07/2023', idPaket: 'FKS-P2307-6297834', customer: 'Dinkes Kab. Gunung Kidul', marketing: 'Avis', produk: 'P28 examination lamp', volume: 3, provinsi: 'DI Yogyakarta', kabupaten: 'Kabupaten Gunungkidul' },
  { no: 221, tgl: '15/07/2023', idPaket: 'FKS-P2307-6303049', customer: 'Dinkes Kab. Nagan Raya', marketing: 'Avis', produk: 'Poket fetal doppler', volume: 86, provinsi: 'Aceh', kabupaten: 'Kabupaten Nagan Raya' },
  { no: 222, tgl: '15/07/2023', idPaket: 'FKS-P2307-6303459', customer: 'Dinkes Kab. Nagan Raya', marketing: 'Avis', produk: 'Poket fetal doppler', volume: 8, provinsi: 'Aceh', kabupaten: 'Kabupaten Nagan Raya' },
  { no: 223, tgl: '15/07/2023', idPaket: 'FKS-P2307-6303484', customer: 'Dinkes Kab. Nagan Raya', marketing: 'Avis', produk: 'Poket fetal doppler', volume: 3, provinsi: 'Aceh', kabupaten: 'Kabupaten Nagan Raya' },
  { no: 224, tgl: '15/07/2023', idPaket: 'FKS-P2307-6303789', customer: 'Dinkes Kab. Nagan Raya', marketing: 'Avis', produk: 'Grave vagina specula 115x35mm', volume: 16, provinsi: 'Aceh', kabupaten: 'Kabupaten Nagan Raya' },
  { no: 225, tgl: '17/07/2023', idPaket: 'FKS-P2307-6311373', customer: 'Dinkes Kota Binjai', marketing: 'Mayke', produk: 'Pro Mobile Aneroid Spymamonometer', volume: 30, provinsi: 'Sumatera Utara', kabupaten: 'Kota Binjai' },
  { no: 226, tgl: '17/07/2023', idPaket: 'FKS-P2307-6316138', customer: 'Dinkes Kota Pontianak', marketing: 'Ronal', produk: 'Grave vagina specula 75x20mm', volume: 1, provinsi: 'Kalimantan Barat', kabupaten: 'Kota Pontianak' },
  { no: 227, tgl: '17/07/2023', idPaket: 'FKS-P2307-6344248', customer: 'Dinkes Kab. Labuan Batu', marketing: 'Fandi', produk: 'Pro Mobile Aneroid Spymamonometer', volume: 15, provinsi: 'Sumatera Utara', kabupaten: 'Kabupaten Labuhanbatu' },
  { no: 228, tgl: '17/07/2023', idPaket: 'FKS-P2307-6353183', customer: 'Dinkes Kab. Sijunjung', marketing: 'Dani', produk: 'P28 examination lamp', volume: 1, provinsi: 'Sumatera Barat', kabupaten: 'Kabupaten Sijunjung' },
  { no: 229, tgl: '18/07/2023', idPaket: 'FKS-P2307-6381119', customer: 'Dinkes Kab. Sumba Barat Daya', marketing: 'Tini', produk: 'VBM Resusitator Set', volume: 18, provinsi: 'Nusa Tenggara Timur', kabupaten: 'Kabupaten Sumba Barat Daya' },
  { no: 230, tgl: '18/07/2023', idPaket: 'FKS-P2307-6382749', customer: 'Dinkes Kab. Sumba Barat Daya', marketing: 'Tini', produk: 'VBM Resusitator Set', volume: 14, provinsi: 'Nusa Tenggara Timur', kabupaten: 'Kabupaten Sumba Barat Daya' },
  { no: 231, tgl: '18/07/2023', idPaket: 'FKS-P2307-6386032', customer: 'Dinkes Kota Bekasi', marketing: 'Tini', produk: 'Baju Operasi', volume: 20, provinsi: 'Jawa Barat', kabupaten: 'Kota Bekasi' },
  { no: 232, tgl: '18/07/2023', idPaket: 'FKS-P2307-6406460', customer: 'Dinkes Kab. Sidoarjo', marketing: 'Dani', produk: 'Partus set', volume: 3, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Sidoarjo' },
  { no: 233, tgl: '18/07/2023', idPaket: 'FKS-P2307-6416344', customer: 'Dinkes PPKB Kepulauan Anambas', marketing: 'Dani', produk: 'Fetal doppler device', volume: 1, provinsi: 'Kepulauan Riau', kabupaten: 'Kabupaten Kepulauan Anambas' },

  // Page 7 - 2023 & 2024
  { no: 234, tgl: '20/07/2023', idPaket: 'FKS-P2307-6464596', customer: 'Dinkes Kab. Sijunjung', marketing: 'Dani', produk: 'Pro Aneroid Spymamonometer', volume: 1, provinsi: 'Sumatera Barat', kabupaten: 'Kabupaten Sijunjung' },
  { no: 235, tgl: '21/07/2023', idPaket: 'FKS-P2307-6511296', customer: 'Dinkes PPKB Kab. Bengkayang', marketing: 'Avis', produk: 'Prime stetoscope', volume: 2, provinsi: 'Kalimantan Barat', kabupaten: 'Kabupaten Bengkayang' },
  { no: 236, tgl: '21/07/2023', idPaket: 'FKS-P2307-6511976', customer: 'Dinkes PPKB Kab. Bengkayang', marketing: 'Avis', produk: 'Pro Mobile Aneroid Spymamonometer', volume: 3, provinsi: 'Kalimantan Barat', kabupaten: 'Kabupaten Bengkayang' },
  { no: 237, tgl: '24/07/2023', idPaket: 'FKS-P2307-6534707', customer: 'Dinkes Kota Tangsel', marketing: 'Ronal', produk: 'Lister Bandage 14,5cm', volume: 24, provinsi: 'Banten', kabupaten: 'Kota Tangerang Selatan' },
  { no: 238, tgl: '24/07/2023', idPaket: 'FKS-P2307-6540804', customer: 'Dinkes PPKB Kab. Benkayang', marketing: 'Avis', produk: 'Pro Mobile Aneroid Spymamonometer', volume: 1, provinsi: 'Kalimantan Barat', kabupaten: 'Kabupaten Bengkayang' },
  { no: 239, tgl: '24/07/2023', idPaket: 'FKS-P2307-6571139', customer: 'Dinkes Kota Tangsel', marketing: 'Ronal', produk: 'Lister Bandage 14,5cm', volume: 3, provinsi: 'Banten', kabupaten: 'Kota Tangerang Selatan' },
  { no: 240, tgl: '28/07/2023', idPaket: 'FKS-P2307-6736905', customer: 'RSUD Dr Hendrikus Fernandez', marketing: 'Tini', produk: 'IUD Kit', volume: 1, provinsi: 'Nusa Tenggara Timur', kabupaten: 'Kabupaten Flores Timur' },
  { no: 241, tgl: '31/07/2023', idPaket: 'FKS-P2307-6783836', customer: 'RSUD Dr Hendrikus Fernandez', marketing: 'Tini', produk: 'Fetal doppler device', volume: 1, provinsi: 'Nusa Tenggara Timur', kabupaten: 'Kabupaten Flores Timur' },
  { no: 242, tgl: '07/08/2023', idPaket: 'FKS-P2308-7015143', customer: 'Dinkes Kab. Sidoarjo', marketing: 'Dani', produk: 'IUD Kit', volume: 1, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Sidoarjo' },
  { no: 243, tgl: '16/08/2023', idPaket: 'FKS-P2308-7226394', customer: 'RSUD Dr Haryoto', marketing: 'Dani', produk: 'Accurate Bws (lama)', volume: 1, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Lumajang' },
  { no: 244, tgl: '24/08/2023', idPaket: 'FKS-P2308-7315643', customer: 'Dinkes Kota Batu', marketing: 'Dani', produk: 'Poket fetal doppler', volume: 1, provinsi: 'Jawa Timur', kabupaten: 'Kota Batu' },
  { no: 245, tgl: '28/08/2023', idPaket: 'FKS-P2308-7332287', customer: 'Dinkes Kab. Bintan', marketing: 'Dani', produk: 'Prime stetoscope', volume: 4, provinsi: 'Kepulauan Riau', kabupaten: 'Kabupaten Bintan' },
  { no: 246, tgl: '28/08/2023', idPaket: 'FKS-P2308-7333026', customer: 'Dinkes Kab. Bintan', marketing: 'Dani', produk: 'Lister Bandage 14,5cm', volume: 1, provinsi: 'Kepulauan Riau', kabupaten: 'Kabupaten Bintan' },
  { no: 247, tgl: '31/08/2023', idPaket: 'FKS-P2308-7363526', customer: 'Dinkes Kab. Bintan', marketing: 'Dani', produk: 'Lister Bandage 14,5cm', volume: 1, provinsi: 'Kepulauan Riau', kabupaten: 'Kabupaten Bintan' },
  { no: 248, tgl: '01/09/2023', idPaket: 'FKS-P2309-7371896', customer: 'RSUD Kab. Serdang Bedagai', marketing: 'Mayke', produk: 'Prime Stetoscope', volume: 7, provinsi: 'Sumatera Utara', kabupaten: 'Kabupaten Serdang Bedagai' },
  { no: 249, tgl: '04/09/2023', idPaket: 'FKS-P2309-7379575', customer: 'PKM Pegantenan', marketing: 'Dani', produk: 'Accurate DWS (lama)', volume: 3, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Pamekasan' },
  { no: 250, tgl: '07/09/2023', idPaket: 'FKS-P2309-7409429', customer: 'RSUD Slamet Martodirjo', marketing: 'Dani', produk: 'P28 examination lamp', volume: 1, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Pamekasan' },
  { no: 251, tgl: '08/09/2023', idPaket: 'FKS-P2309-7419703', customer: 'Rumkit Bhayangkara Bandung', marketing: 'Tini', produk: 'Grave vagina specula 75x20mm', volume: 1, provinsi: 'Jawa Barat', kabupaten: 'Kota Bandung' },
  { no: 252, tgl: '14/09/2023', idPaket: 'AK1-P2309-7460804', customer: 'Dinkes Kota Tangsel', marketing: 'Ronal', produk: 'Safety Box 5L', volume: 102, provinsi: 'Banten', kabupaten: 'Kota Tangerang Selatan' },
  { no: 253, tgl: '09/10/2023', idPaket: 'FKS-P2310-7604381', customer: 'RSUD Kudungga', marketing: 'Tini', produk: 'Prime Stetoscope', volume: 15, provinsi: 'Kalimantan Timur', kabupaten: 'Kabupaten Kutai Timur' },
  { no: 254, tgl: '11/10/2023', idPaket: 'FKS-P2310-7628315', customer: 'PKM Pasean', marketing: 'Dani', produk: 'Accurate DWS (lama)', volume: 4, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Pamekasan' },
  { no: 255, tgl: '16/10/2023', idPaket: 'FKS-P2310-7666785', customer: 'Dinkes PPKB Kota Madiun', marketing: 'Dani', produk: 'Pita lila', volume: 150, provinsi: 'Jawa Timur', kabupaten: 'Kota Madiun' },
  { no: 256, tgl: '17/10/2023', idPaket: 'FKS-P2310-7676141', customer: 'PKM Gesi', marketing: 'Tini', produk: 'Instrument Trolley P/C + laci', volume: 1, provinsi: 'Jawa Tengah', kabupaten: 'Kabupaten Sragen' },
  { no: 257, tgl: '17/10/2023', idPaket: 'FKS-P2310-7677541', customer: 'Dinkes Kota Tegal', marketing: 'Nanda', produk: 'Accurate DWS ( new )', volume: 5, provinsi: 'Jawa Tengah', kabupaten: 'Kota Tegal' },
  { no: 258, tgl: '18/10/2023', idPaket: 'FKS-P2310-7684415', customer: 'RSUD Kab. Sukamara', marketing: 'Dani', produk: 'Accurate BWS (new)', volume: 2, provinsi: 'Kalimantan Tengah', kabupaten: 'Kabupaten Sukamara' },
  { no: 259, tgl: '23/10/2023', idPaket: 'FKS-P2310-7770954', customer: 'Dinkes Kab. Magelang', marketing: 'Tini', produk: 'Prime Stetoscope', volume: 6, provinsi: 'Jawa Tengah', kabupaten: 'Kabupaten Magelang' },
  { no: 260, tgl: '01/11/2023', idPaket: 'FKS-P2311-7803539', customer: 'PKM Wedi', marketing: 'Tini', produk: 'IUD Kit', volume: 2, provinsi: 'Jawa Tengah', kabupaten: 'Kabupaten Klaten' },
  { no: 261, tgl: '01/11/2023', idPaket: 'FKS-P2311-7809062', customer: 'Dinkes Kota Palembang', marketing: 'Avis', produk: 'Poket fetal doppler', volume: 42, provinsi: 'Sumatera Selatan', kabupaten: 'Kota Palembang' },
  { no: 262, tgl: '01/11/2023', idPaket: 'FKS-P2311-7815167', customer: 'Dinkes Kab. Bandung', marketing: 'Tini', produk: 'P28 examination lamp', volume: 12, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Bandung' },
  { no: 263, tgl: '03/11/2023', idPaket: 'FKS-P2311-7832684', customer: 'RS Otak Drs Moh. Hatta', marketing: 'Dani', produk: 'VBM Resusitator Set', volume: 1, provinsi: 'Sumatera Barat', kabupaten: 'Kota Bukittinggi' },
  { no: 264, tgl: '03/11/2023', idPaket: 'FKS-P2311-7838736', customer: 'Dinkes Kota Palembang', marketing: 'Avis', produk: 'Poket fetal doppler', volume: 105, provinsi: 'Sumatera Selatan', kabupaten: 'Kota Palembang' },
  { no: 265, tgl: '03/11/2023', idPaket: 'AK1-P2311-7840185', customer: 'Dinkes Kab. Lombok Tengah', marketing: 'Dani', produk: 'Safety Box 5L', volume: 150, provinsi: 'Nusa Tenggara Barat', kabupaten: 'Kabupaten Lombok Tengah' },
  { no: 266, tgl: '09/11/2023', idPaket: 'FKS-P2311-7910239', customer: 'RSUD Ahmad Ripin', marketing: 'Dani', produk: 'Accurate Bws (lama)', volume: 2, provinsi: 'Jambi', kabupaten: 'Kabupaten Muaro Jambi' },
  { no: 267, tgl: '09/11/2023', idPaket: 'FKS-P2311-7916195', customer: 'RSUD Ahmad Ripin', marketing: 'Dani', produk: 'Fetal doppler device', volume: 2, provinsi: 'Jambi', kabupaten: 'Kabupaten Muaro Jambi' },
  { no: 268, tgl: '13/11/2023', idPaket: 'FKS-P2311-7945966', customer: 'Dinkes Kab. Magelang', marketing: 'Tini', produk: 'Prime Stetoscope', volume: 1, provinsi: 'Jawa Tengah', kabupaten: 'Kabupaten Magelang' },
  { no: 269, tgl: '13/11/2023', idPaket: 'FKS-P2311-7954530', customer: 'Dinkes Kota Jambi', marketing: 'Dani', produk: 'Prime Stetoscope', volume: 2, provinsi: 'Jambi', kabupaten: 'Kota Jambi' },
  { no: 270, tgl: '16/11/2023', idPaket: 'FKS-P2311-7989970', customer: 'PKM Kec. Kep seribu Utara', marketing: 'Septy', produk: 'Pita lila', volume: 13, provinsi: 'DKI Jakarta', kabupaten: 'Kabupaten Kepulauan Seribu' },
  { no: 271, tgl: '16/11/2023', idPaket: 'FKS-P2311-7998633', customer: 'PKM Dungkek', marketing: 'Dani', produk: 'Accurate DWS (new)', volume: 5, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Sumenep' },
  { no: 272, tgl: '19/11/2023', idPaket: 'FKS-P2311-8016694', customer: 'Dinkes Kota Jambi', marketing: 'Dani', produk: 'Accurate BWS (new)', volume: 13, provinsi: 'Jambi', kabupaten: 'Kota Jambi' },
  { no: 273, tgl: '20/11/2023', idPaket: 'FKS-P2311-8018402', customer: 'Dinkes Kota Jambi', marketing: 'Dani', produk: 'Accurate DWS (lama)', volume: 13, provinsi: 'Jambi', kabupaten: 'Kota Jambi' },
  { no: 274, tgl: '20/11/2023', idPaket: 'FKS-P2311-8023949', customer: 'Dinkes Kota Bekasi', marketing: 'Tini', produk: 'Pro Aneroid Spymamonometer', volume: 1, provinsi: 'Jawa Barat', kabupaten: 'Kota Bekasi' },
  { no: 275, tgl: '21/11/2023', idPaket: 'FKS-P2311-8032005', customer: 'Dinkes Kab. Tebo', marketing: 'Dani', produk: 'Accurate DWS (new)', volume: 320, provinsi: 'Jambi', kabupaten: 'Kabupaten Tebo' },
  { no: 276, tgl: '22/11/2023', idPaket: 'FKS-P2311-8064797', customer: 'RS Otak Drs Moh. Hatta', marketing: 'Dani', produk: 'Patient Monitor Healforce Apollo N5', volume: 1, provinsi: 'Sumatera Barat', kabupaten: 'Kota Bukittinggi' },
  { no: 277, tgl: '23/11/2023', idPaket: 'FKS-P2311-8068220', customer: 'Dinkes PPKB Papua Tengah', marketing: 'Dani', produk: 'Pro Mobile Aneroid Spymamonometer', volume: 2, provinsi: 'Papua Tengah', kabupaten: 'Kabupaten Nabire' },
  { no: 278, tgl: '27/11/2023', idPaket: 'FKS-P2311-8111449', customer: 'Universitas Nusa Cendana', marketing: 'Mayke', produk: 'Accurate Antropometri new paket 1', volume: 2, provinsi: 'Nusa Tenggara Timur', kabupaten: 'Kota Kupang' },

  // Page 7-8: 2024 Orders
  { no: 1, tgl: '23/01/2024', idPaket: 'FKS-P2401-8415528', customer: 'Dinkes PPKB Kab. Sumenep', marketing: 'Dani', produk: 'Minor Surgery', volume: 1, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Sumenep' },
  { no: 2, tgl: '21/02/2024', idPaket: 'FKS-P2402-8616095', customer: 'Univ. Nusa Cendana', marketing: 'Mayke', produk: 'Pro Aneroid Sphygmomanometer', volume: 5, provinsi: 'Nusa Tenggara Timur', kabupaten: 'Kota Kupang' },
  { no: 3, tgl: '27/02/2024', idPaket: 'FKS-P2402-8663010', customer: 'RS Dunda Limboto', marketing: 'Dani', produk: 'Pro Mobile Sphygmomanometer', volume: 9, provinsi: 'Gorontalo', kabupaten: 'Kabupaten Gorontalo' },
  { no: 4, tgl: '01/03/2024', idPaket: 'FKS-P2403-8702016', customer: 'Dinkes Kab. Banggai', marketing: 'Tini', produk: 'USG Ibu ( 1probe+Troley PC+stabilizer)', volume: 1, provinsi: 'Sulawesi Tengah', kabupaten: 'Kabupaten Banggai' },
  { no: 5, tgl: '04/03/2024', idPaket: 'FKS-P2403-8717357', customer: 'RSUD dr Soetomo', marketing: 'Tini', produk: 'Prime Stetoscope', volume: 86, provinsi: 'Jawa Timur', kabupaten: 'Kota Surabaya' },
  { no: 6, tgl: '07/03/2024', idPaket: 'FKS-P2403-8761867', customer: 'RSUD Adjidarmo', marketing: 'Tini', produk: 'Suction Unit', volume: 2, provinsi: 'Banten', kabupaten: 'Kabupaten Lebak' },
  { no: 7, tgl: '07/03/2024', idPaket: 'FKS-P2403-8764512', customer: 'RSUD dr La Palaloi', marketing: 'Dani', produk: 'Suction Unit', volume: 1, provinsi: 'Sulawesi Selatan', kabupaten: 'Kabupaten Maros' },
  { no: 8, tgl: '19/03/2024', idPaket: 'FKS-P2403-8852612', customer: 'RSUD Atambua', marketing: 'Tini', produk: 'Sectio Caesarean 2', volume: 2, provinsi: 'Nusa Tenggara Timur', kabupaten: 'Kabupaten Belu' },
  { no: 9, tgl: '21/03/2024', idPaket: 'FKS-P2403-8876149', customer: 'Dinkes Kota Solok', marketing: 'Dani', produk: 'Fetal doppler device', volume: 1, provinsi: 'Sumatera Barat', kabupaten: 'Kota Solok' },
  { no: 10, tgl: '22/03/2024', idPaket: 'FKS-P2403-8889475', customer: 'Dinkes Kota Solok', marketing: 'Dani', produk: 'Prime Stetoscope', volume: 1, provinsi: 'Sumatera Barat', kabupaten: 'Kota Solok' },
  { no: 11, tgl: '22/03/2024', idPaket: 'FKS-P2403-8889909', customer: 'Dinkes Kota Solok', marketing: 'Dani', produk: 'Prime Stetoscope', volume: 1, provinsi: 'Sumatera Barat', kabupaten: 'Kota Solok' },
  { no: 12, tgl: '22/03/2024', idPaket: 'FKS-P2403-8891016', customer: 'Dinkes Kota Solok', marketing: 'Dani', produk: 'Prime Stetoscope', volume: 1, provinsi: 'Sumatera Barat', kabupaten: 'Kota Solok' },
  { no: 13, tgl: '22/03/2024', idPaket: 'FKS-P2403-8891670', customer: 'Dinkes Kota Solok', marketing: 'Dani', produk: 'Prime Stetoscope', volume: 2, provinsi: 'Sumatera Barat', kabupaten: 'Kota Solok' },
  { no: 14, tgl: '22/03/2024', idPaket: 'FKS-P2403-8897338', customer: 'Dinkes Kota Solok', marketing: 'Dani', produk: 'Prime Stetoscope', volume: 2, provinsi: 'Sumatera Barat', kabupaten: 'Kota Solok' },
  { no: 15, tgl: '27/03/2024', idPaket: 'FKS-P2403-8946808', customer: 'Dinkes Kota Solok', marketing: 'Dani', produk: 'Fetal doppler device', volume: 1, provinsi: 'Sumatera Barat', kabupaten: 'Kota Solok' },
  { no: 16, tgl: '28/03/2024', idPaket: 'FKS-P2403-8958435', customer: 'RSUD Nene Mallomo', marketing: 'Tini', produk: 'Sectio Caesarean', volume: 3, provinsi: 'Sulawesi Selatan', kabupaten: 'Kabupaten Sidenreng Rappang' },
  { no: 17, tgl: '28/03/2024', idPaket: 'FKS-P2403-8958952', customer: 'Dinkes Kota Bontang', marketing: 'Ronal', produk: 'Grave Vagina 115x35mm', volume: 4, provinsi: 'Kalimantan Timur', kabupaten: 'Kota Bontang' },
  { no: 18, tgl: '28/03/2024', idPaket: 'FKS-P2403-8959190', customer: 'Dinkes Kota Bontang', marketing: 'Ronal', produk: 'Implant Set BKKBN', volume: 4, provinsi: 'Kalimantan Timur', kabupaten: 'Kota Bontang' },
  { no: 19, tgl: '01/04/2024', idPaket: 'FKS-P2404-8972944', customer: 'Dinkes Kab. Berau', marketing: 'Ronal', produk: 'Sectio Caesarean', volume: 1, provinsi: 'Kalimantan Timur', kabupaten: 'Kabupaten Berau' },
  { no: 20, tgl: '21/04/2024', idPaket: 'FKS-P2404-9071185', customer: 'Dinkes Kota Solok', marketing: 'Dani', produk: 'Prime Stetoscope', volume: 1, provinsi: 'Sumatera Barat', kabupaten: 'Kota Solok' },
  { no: 21, tgl: '21/04/2024', idPaket: 'FKS-P2404-9071212', customer: 'Dinkes Kota Solok', marketing: 'Dani', produk: 'Prime Stetoscope', volume: 1, provinsi: 'Sumatera Barat', kabupaten: 'Kota Solok' },
  { no: 22, tgl: '21/04/2024', idPaket: 'FKS-P2404-9071246', customer: 'Dinkes Kota Solok', marketing: 'Dani', produk: 'Fetal doppler device', volume: 1, provinsi: 'Sumatera Barat', kabupaten: 'Kota Solok' },
  { no: 23, tgl: '26/04/2024', idPaket: 'FKS-P2404-9133889', customer: 'Dinkes Kota Solok', marketing: 'Dani', produk: 'Sims Uterine malleable', volume: 2, provinsi: 'Sumatera Barat', kabupaten: 'Kota Solok' },
  { no: 24, tgl: '26/04/2024', idPaket: 'FKS-P2404-9133990', customer: 'Dinkes Kota Solok', marketing: 'Dani', produk: 'Beachman Amniotome', volume: 1, provinsi: 'Sumatera Barat', kabupaten: 'Kota Solok' },
  { no: 25, tgl: '26/04/2024', idPaket: 'FKS-P2404-9134201', customer: 'Dinkes Kota Solok', marketing: 'Dani', produk: 'Obgyn Set (versi 2)', volume: 1, provinsi: 'Sumatera Barat', kabupaten: 'Kota Solok' },
  { no: 26, tgl: '30/04/2024', idPaket: 'FKS-P2404-9159525', customer: 'RSUD Kepohbaru', marketing: 'Tini', produk: 'Partus ( Versi 2 )', volume: 1, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Bojonegoro' },
  { no: 27, tgl: '06/05/2024', idPaket: 'FKS-P2405-9206313', customer: 'Dinkes Kab. Cianjur', marketing: 'Tini', produk: 'Implant Set BKKBN', volume: 18, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Cianjur' },
  { no: 28, tgl: '06/05/2024', idPaket: 'FKS-P2405-9214575', customer: 'Dinkes Kab. Sidoarjo', marketing: 'Dani', produk: 'P28 Exam lamp', volume: 8, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Sidoarjo' },
  { no: 29, tgl: '13/05/2024', idPaket: 'FKS-P2405-9259252', customer: 'Dinkes Kab. Deli Serdang', marketing: 'Ronal', produk: 'Ipal 2,5 - 5 M3', volume: 1, provinsi: 'Sumatera Utara', kabupaten: 'Kabupaten Deli Serdang' },
  { no: 30, tgl: '16/05/2024', idPaket: 'FKS-P2405-9316092', customer: 'Dinkes Kab. Grobogan', marketing: 'Tini', produk: 'Pita lila', volume: 4, provinsi: 'Jawa Tengah', kabupaten: 'Kabupaten Grobogan' },
  { no: 31, tgl: '18/05/2024', idPaket: 'FKS-P2405-9336276', customer: 'Dinkes Kab. Barito Kuala', marketing: 'Ronal', produk: 'Poket Doppler', volume: 1, provinsi: 'Kalimantan Selatan', kabupaten: 'Kabupaten Barito Kuala' },
  { no: 32, tgl: '18/05/2024', idPaket: 'FKS-P2405-9336709', customer: 'RSUD Sagaranten', marketing: 'Tini', produk: 'IUD Juknis BKKBN', volume: 1, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Sukabumi' },
  { no: 33, tgl: '23/05/2024', idPaket: 'BHP-P2405-9386022', customer: '3 Putra Sukses Alkesindo', marketing: 'Ronal', produk: 'USG Ibu ( 2probe + Trolley Fiber + Stabilizer + UPS )', volume: 1, provinsi: 'Jawa Timur', kabupaten: 'Kota Surabaya' },
  { no: 34, tgl: '27/05/2024', idPaket: 'FKS-P2405-9405598', customer: 'RS Otak DRS. M Hatta', marketing: 'Dani', produk: 'Hecting Set', volume: 4, provinsi: 'Sumatera Barat', kabupaten: 'Kota Bukittinggi' },
  { no: 35, tgl: '28/05/2024', idPaket: 'FKS-P2405-9419364', customer: 'Dinkes Kab. Pasuran', marketing: 'Dani', produk: 'Protezionic Biosafety Cabinet (IBC 02)', volume: 6, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Pasuran' },
  { no: 36, tgl: '28/05/2024', idPaket: 'FKS-P2405-9422442', customer: 'Dinkes Kab. Boven Digoel', marketing: 'Dani', produk: 'Poket Fetal Doppler', volume: 2, provinsi: 'Papua Selatan', kabupaten: 'Kabupaten Boven Digoel' },
  { no: 37, tgl: '28/05/2024', idPaket: 'FKS-P2405-9422609', customer: 'Dinkes Kab. Boven Digoel', marketing: 'Dani', produk: 'Suction Unit', volume: 3, provinsi: 'Papua Selatan', kabupaten: 'Kabupaten Boven Digoel' },
  { no: 38, tgl: '29/05/2024', idPaket: 'FKS-P2405-9434468', customer: 'Dinkes Kab. Timor Tengah Selatan', marketing: 'Ronal', produk: 'WTP 5M3', volume: 26, provinsi: 'Nusa Tenggara Timur', kabupaten: 'Kabupaten Timor Tengah Selatan' },
  { no: 39, tgl: '29/05/2024', idPaket: 'FKS-P2405-9436905', customer: 'Dinkes Kab. Boven Digoel', marketing: 'Dani', produk: 'BWS', volume: 2, provinsi: 'Papua Selatan', kabupaten: 'Kabupaten Boven Digoel' },
  { no: 40, tgl: '31/05/2024', idPaket: 'FKS-P2405-9463220', customer: 'Dinkes Kab. Deli Serdang', marketing: 'Ronal', produk: 'WTP 3M3', volume: 1, provinsi: 'Sumatera Utara', kabupaten: 'Kabupaten Deli Serdang' },
  { no: 41, tgl: '06/06/2024', idPaket: 'FKS-P2406-9507480', customer: 'Dinkes PPKB Kab. Malinau', marketing: 'Ronal', produk: 'Mini Minor', volume: 3, provinsi: 'Kalimantan Utara', kabupaten: 'Kabupaten Malinau' },

  // Page 9: 2024 & 2025
  { no: 42, tgl: '11/06/2024', idPaket: 'FKS-P2406-9553611', customer: 'Dinkes Kab. Sidoarjo', marketing: 'Dani', produk: 'New Infantometer', volume: 6, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Sidoarjo' },
  { no: 43, tgl: '14/06/2024', idPaket: 'FKS-P2406-9590899', customer: 'Dinkes Kota Banjarmasin', marketing: 'Ronal', produk: 'WTP 5M3', volume: 9, provinsi: 'Kalimantan Selatan', kabupaten: 'Kota Banjarmasin' },
  { no: 44, tgl: '20/06/2024', idPaket: 'FKS-P2406-9627414', customer: 'Dinkes PPKB Kab. Malinau', marketing: 'Ronal', produk: 'Mini Minor', volume: 1, provinsi: 'Kalimantan Utara', kabupaten: 'Kabupaten Malinau' },
  { no: 45, tgl: '22/06/2024', idPaket: 'FKS-P2406-9647750', customer: 'Dinkes Kab. Sragen', marketing: 'Dani', produk: 'Set Imunisasi', volume: 1, provinsi: 'Jawa Tengah', kabupaten: 'Kabupaten Sragen' },
  { no: 46, tgl: '25/06/2024', idPaket: 'FKS-P2406-9667929', customer: 'Dinkes Kab. Gunung Kidul', marketing: 'Dani', produk: 'WTP 3M3 (system + Sumber Air)', volume: 1, provinsi: 'DI Yogyakarta', kabupaten: 'Kabupaten Gunungkidul' },
  { no: 47, tgl: '06/07/2024', idPaket: 'FKS-P2407-9786280', customer: 'RSUD Saras Adyatma', marketing: 'Tini', produk: 'IUD kit', volume: 1, provinsi: 'Jawa Tengah', kabupaten: 'Kabupaten Boyolali' },
  { no: 48, tgl: '09/07/2024', idPaket: 'FKS-P2407-9807421', customer: 'Dinkes Kab. Sragen', marketing: 'Dani', produk: 'Set Kia & KB 3', volume: 1, provinsi: 'Jawa Tengah', kabupaten: 'Kabupaten Sragen' },
  { no: 49, tgl: '09/07/2024', idPaket: 'FKS-P2407-9808980', customer: 'Dinkes Kab. Sragen', marketing: 'Dani', produk: 'Set Imunisasi 2', volume: 1, provinsi: 'Jawa Tengah', kabupaten: 'Kabupaten Sragen' },
  { no: 50, tgl: '10/07/2024', idPaket: 'FKS-P2407-9816402', customer: 'Dinkes Kab. Pasuran', marketing: 'Dani', produk: 'Pro Aneroid Sphygmomanometer', volume: 2, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Pasuran' },
  { no: 51, tgl: '11/07/2024', idPaket: 'FKS-P2407-9834991', customer: 'Dinkes Kab. Nunukan', marketing: 'Ronal', produk: 'Poket Fetal Doppler', volume: 1, provinsi: 'Kalimantan Utara', kabupaten: 'Kabupaten Nunukan' },
  { no: 52, tgl: '12/07/2024', idPaket: 'FKS-P2407-9852811', customer: 'Dinkes Kab. Nunukan', marketing: 'Ronal', produk: 'Poket Fetal Doppler', volume: 1, provinsi: 'Kalimantan Utara', kabupaten: 'Kabupaten Nunukan' },
  { no: 53, tgl: '12/07/2024', idPaket: 'FKS-P2407-9853498', customer: 'RSUD Banggai', marketing: 'Tini', produk: 'IUD Kit 4', volume: 1, provinsi: 'Sulawesi Tengah', kabupaten: 'Kabupaten Banggai' },
  { no: 54, tgl: '13/07/2024', idPaket: 'FKS-P2407-9855557', customer: 'Dinkes Kab. Nunukan', marketing: 'Ronal', produk: 'Poket Fetal Doppler', volume: 6, provinsi: 'Kalimantan Utara', kabupaten: 'Kabupaten Nunukan' },
  { no: 55, tgl: '16/07/2024', idPaket: 'FKS-P2407-9878121', customer: 'Dinkes Kab. Indragiri Hilir', marketing: 'Avis', produk: 'Norplant Set 2', volume: 3, provinsi: 'Riau', kabupaten: 'Kabupaten Indragiri Hilir' },
  { no: 56, tgl: '26/07/2024', idPaket: 'FKS-P2407-9976868', customer: 'RSUD Aji Dharma Parikesit', marketing: 'Ronal', produk: 'Pro Mobile Sphygmomanometer', volume: 6, provinsi: 'Kalimantan Timur', kabupaten: 'Kabupaten Kutai Kartanegara' },
  { no: 57, tgl: '30/07/2024', idPaket: 'FKS-P2407-10010379', customer: 'RSUD Cililin', marketing: 'Tini', produk: 'Poket Fetal Doppler', volume: 3, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Bandung Barat' },
  { no: 58, tgl: '02/08/2024', idPaket: 'FKS-P2408-10045594', customer: 'RS Kanker Dharmais', marketing: 'Tini', produk: 'Hecting Set', volume: 2, provinsi: 'DKI Jakarta', kabupaten: 'Kota Jakarta Barat' },
  { no: 59, tgl: '06/08/2024', idPaket: 'FKS-P2408-10064918', customer: 'RSUD Kilisuci', marketing: 'Dani', produk: 'Poket Fetal Doppler', volume: 3, provinsi: 'Jawa Timur', kabupaten: 'Kota Kediri' },
  { no: 60, tgl: '06/08/2024', idPaket: 'FKS-P2408-10072268', customer: 'RSUD Muhammad Zein', marketing: 'Dani', produk: 'Pro Mobile Sphygmomanometer', volume: 2, provinsi: 'Sumatera Barat', kabupaten: 'Kabupaten Pesisir Selatan' },
  { no: 61, tgl: '09/08/2024', idPaket: 'FKS-P2408-10104320', customer: 'RS Pratama Elvrida Sara', marketing: 'Mayke', produk: 'Patient Monitor', volume: 1, provinsi: 'Nusa Tenggara Timur', kabupaten: 'Kabupaten Nagekeo' },
  { no: 62, tgl: '09/08/2024', idPaket: 'FKS-P2408-10104423', customer: 'RS Pratama Elvrida Sara', marketing: 'Mayke', produk: 'P9', volume: 1, provinsi: 'Nusa Tenggara Timur', kabupaten: 'Kabupaten Nagekeo' },
  { no: 63, tgl: '20/08/2024', idPaket: 'FKS-P2408-10184027', customer: 'Dinkes Kota Salatiga', marketing: 'Dani', produk: 'BWS', volume: 6, provinsi: 'Jawa Tengah', kabupaten: 'Kota Salatiga' },
  { no: 64, tgl: '09/09/2024', idPaket: 'FKS-P2409-10337173', customer: 'Dinkes Kab. Kuantan Singingi', marketing: 'Dani', produk: 'Suction Unit', volume: 10, provinsi: 'Riau', kabupaten: 'Kabupaten Kuantan Singingi' },
  { no: 65, tgl: '17/09/2024', idPaket: 'FKS-P2409-10403753', customer: 'Dinkes Kota Surabaya', marketing: 'Dani', produk: 'Poket Fetal Doppler', volume: 1, provinsi: 'Jawa Timur', kabupaten: 'Kota Surabaya' },
  { no: 66, tgl: '25/09/2024', idPaket: 'FKS-P2409-10463291', customer: 'Puskesmas Tambora', marketing: 'Dani', produk: 'Poket Fetal Doppler', volume: 3, provinsi: 'DKI Jakarta', kabupaten: 'Kota Jakarta Barat' },
  { no: 67, tgl: '02/10/2024', idPaket: 'FKS-P2410-10524746', customer: 'Dinkes Kab. Morowali Utara', marketing: 'Avis', produk: 'Pustu Set ( Bundling 2 )', volume: 24, provinsi: 'Sulawesi Tengah', kabupaten: 'Kabupaten Morowali Utara' },
  { no: 68, tgl: '07/10/2024', idPaket: 'FKS-P2410-10562046', customer: 'Dinkes Kab. Kutai Timur', marketing: 'Ronal', produk: 'Pusling Kit', volume: 21, provinsi: 'Kalimantan Timur', kabupaten: 'Kabupaten Kutai Timur' },
  { no: 69, tgl: '08/10/2024', idPaket: 'FKS-P2410-10566691', customer: 'Dinkes Kab. Pasuran', marketing: 'Dani', produk: 'Protezionic Biosafety cabinet ( IBC 02 bundling )', volume: 5, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Pasuran' },
  { no: 70, tgl: '09/10/2024', idPaket: 'FKS-P2410-10590223', customer: 'Dinkes Kab. Solok Selatan', marketing: 'Tini', produk: 'Ventilator Venti 3', volume: 3, provinsi: 'Sumatera Barat', kabupaten: 'Kabupaten Solok Selatan' },
  { no: 71, tgl: '10/10/2024', idPaket: 'FKS-P2410-10598560', customer: 'RSUD Husada Prima', marketing: 'Tini', produk: 'Poket Fetal Doppler', volume: 2, provinsi: 'Jawa Timur', kabupaten: 'Kota Surabaya' },
  { no: 72, tgl: '15/10/2024', idPaket: 'FKS-P2410-10638667', customer: 'Puskesmas Besuk', marketing: 'Dani', produk: 'P9', volume: 1, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Probolinggo' },
  { no: 73, tgl: '16/10/2024', idPaket: 'FKS-P2410-10654690', customer: 'Dinkes Kab. Berau', marketing: 'Ronal', produk: 'DWS', volume: 2, provinsi: 'Kalimantan Timur', kabupaten: 'Kabupaten Berau' },
  { no: 74, tgl: '18/10/2024', idPaket: 'FKS-P2410-10685712', customer: 'Dinkes Kab. Murung Raya', marketing: 'Ronal', produk: 'Prime Stetoscope', volume: 11, provinsi: 'Kalimantan Tengah', kabupaten: 'Kabupaten Murung Raya' },
  { no: 75, tgl: '05/11/2024', idPaket: 'FKS-P2411-10888772', customer: 'PKM bagan Asahan', marketing: 'Mayke', produk: 'Prime Stetoscope', volume: 2, provinsi: 'Sumatera Utara', kabupaten: 'Kabupaten Asahan' },
  { no: 76, tgl: '07/11/2024', idPaket: 'FKS-P2411-10916637', customer: 'PKM Tinggi Raja', marketing: 'Mayke', produk: 'Prime Stetoscope', volume: 1, provinsi: 'Sumatera Utara', kabupaten: 'Kabupaten Asahan' },
  { no: 77, tgl: '08/11/2024', idPaket: 'FKS-P2411-10924442', customer: 'PKM Hesa Air Genting', marketing: 'Mayke', produk: 'Prime Stetoscope', volume: 1, provinsi: 'Sumatera Utara', kabupaten: 'Kabupaten Asahan' },
  { no: 78, tgl: '08/11/2024', idPaket: 'FKS-P2411-10934898', customer: 'PKM Gonting Malaha', marketing: 'Mayke', produk: 'Prime Stetoscope', volume: 1, provinsi: 'Sumatera Utara', kabupaten: 'Kabupaten Asahan' },
  { no: 79, tgl: '20/11/2024', idPaket: 'FKS-P2411-11064158', customer: 'RSUD Dr T Mansyur', marketing: 'Avis', produk: 'Suction Unit', volume: 2, provinsi: 'Sumatera Utara', kabupaten: 'Kota Tanjungbalai' },
  { no: 80, tgl: '22/11/2024', idPaket: 'FKS-P2411-11106674', customer: 'Kemenkes ( UPT RS Vertikal Papua )', marketing: 'Ilham', produk: 'Poket Fetal Doppler', volume: 1, provinsi: 'Papua', kabupaten: 'Kota Jayapura' },
  { no: 81, tgl: '04/12/2024', idPaket: 'FKS-P2412-11216918', customer: 'Dinkes Kab. Bojonegoro', marketing: 'Dani', produk: 'VBM', volume: 10, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Bojonegoro' },

  // Page 9 cont & 10: 2025 Orders
  { no: 1, tgl: '13/02/2025', idPaket: 'FKS-P2502-11489532', customer: 'RSUD Kamang Baru', marketing: 'Anto', produk: 'Prime Stethoscope', volume: 1, provinsi: 'Sumatera Barat', kabupaten: 'Kabupaten Sijunjung' },
  { no: 2, tgl: '06/03/2025', idPaket: 'FKS-P2503-11611391', customer: 'Dinkes Kab. Kepahiang', marketing: 'Ronal', produk: 'Frostenic Vaccine Storage (IVS 330A)', volume: 4, provinsi: 'Bengkulu', kabupaten: 'Kabupaten Kepahiang' },
  { no: 3, tgl: '19/03/2025', idPaket: 'FKS-P2503-11696806', customer: 'Dinkes Kab. Pulang Pisau', marketing: 'Dani', produk: 'Frostenic Vaccine Storage (IVS 330B)', volume: 2, provinsi: 'Kalimantan Tengah', kabupaten: 'Kabupaten Pulang Pisau' },
  { no: 4, tgl: '21/03/2025', idPaket: 'FKS-P2503-11711625', customer: 'RSUD Kota Bima', marketing: 'Tini', produk: 'Bedside Cabinet P/C', volume: 10, provinsi: 'Nusa Tenggara Barat', kabupaten: 'Kota Bima' },
  { no: 5, tgl: '26/03/2025', idPaket: 'FKS-P2503-11722664', customer: 'Dinkes Kota Bontang', marketing: 'Ilham', produk: 'Norplant Set 2', volume: 7, provinsi: 'Kalimantan Timur', kabupaten: 'Kota Bontang' },
  { no: 6, tgl: '27/03/2025', idPaket: 'FKS-P2503-11723863', customer: 'Dinkes Kab. Bekasi', marketing: 'Dani', produk: 'Resusitator Set', volume: 20, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Bekasi' },
  { no: 7, tgl: '28/04/2025', idPaket: 'FKS-P2504-11768526', customer: 'Dinkes Kab. Bekasi', marketing: 'Dani', produk: 'Poket Doppler', volume: 10, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Bekasi' },
  { no: 8, tgl: '06/05/2025', idPaket: 'FKS-P2505-11785914', customer: 'Sekjen DPR', marketing: 'Anto', produk: 'Poket Doppler', volume: 1, provinsi: 'DKI Jakarta', kabupaten: 'Kota Jakarta Pusat' },
  { no: 9, tgl: '07/05/2025', idPaket: 'FKS-P2505-11790101', customer: 'RSUD Jatisari', marketing: 'Anto', produk: 'Sectio Caesarean', volume: 1, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Karawang' },
  { no: 10, tgl: '14/05/2025', idPaket: 'FKS-P2505-11803619', customer: 'Dinkes Kab. Sarolangun', marketing: 'Avis', produk: 'WTP 2 M3', volume: 5, provinsi: 'Jambi', kabupaten: 'Kabupaten Sarolangun' },
  { no: 11, tgl: '14/05/2025', idPaket: 'FKS-P2505-11803711', customer: 'Dinkes Kab. Sarolangun', marketing: 'Avis', produk: 'New Econic Ipal 5 M3 Sipil Low', volume: 1, provinsi: 'Jambi', kabupaten: 'Kabupaten Sarolangun' },
  { no: 12, tgl: '20/05/2025', idPaket: 'FKS-P2505-11821862', customer: 'Dinkes Kab. Jayapura ( Labkesmas )', marketing: 'Mayke', produk: 'New Econic Ipal 10 M3 Sipil High 1', volume: 1, provinsi: 'Papua', kabupaten: 'Kabupaten Jayapura' },
  { no: 13, tgl: '20/05/2025', idPaket: 'FKS-P2505-11822070', customer: 'Dinkes Kab. Jayapura ( PKM Ebungfauw )', marketing: 'Mayke', produk: 'New Econic Ipal 7 M3 Sipil High 1', volume: 1, provinsi: 'Papua', kabupaten: 'Kabupaten Jayapura' },
  { no: 14, tgl: '20/05/2025', idPaket: 'FKS-P2505-11822228', customer: 'Dinkes Kab. Jayapura ( PKM Namblong )', marketing: 'Mayke', produk: 'New Econic Ipal 7 M3 Sipil High 1', volume: 1, provinsi: 'Papua', kabupaten: 'Kabupaten Jayapura' },
  { no: 15, tgl: '21/05/2025', idPaket: 'FKS-P2505-11825652', customer: 'PKM Makasar', marketing: 'Anto', produk: 'Poket Doppler', volume: 3, provinsi: 'DKI Jakarta', kabupaten: 'Kota Jakarta Timur' },
  { no: 16, tgl: '21/05/2025', idPaket: 'FKS-P2505-11825770', customer: 'Dinkes Kab. Jayapura ( PKM Kemtuk )', marketing: 'Mayke', produk: 'New Econic Ipal 7 M3 Sipil High 1', volume: 1, provinsi: 'Papua', kabupaten: 'Kabupaten Jayapura' },
  { no: 17, tgl: '21/05/2025', idPaket: 'FKS-P2505-11825979', customer: 'Dinkes Kab. Jayapura ( PKM Sawoy )', marketing: 'Mayke', produk: 'New Econic Ipal 7 M3 Sipil High 1', volume: 1, provinsi: 'Papua', kabupaten: 'Kabupaten Jayapura' },
  { no: 18, tgl: '21/05/2025', idPaket: 'FKS-P2505-11826380', customer: 'Dinkes Kab. Jayapura ( PKM Yokari )', marketing: 'Mayke', produk: 'New Econic Ipal 7 M3 Sipil High 1', volume: 1, provinsi: 'Papua', kabupaten: 'Kabupaten Jayapura' },
  { no: 19, tgl: '21/05/2025', idPaket: 'FKS-P2505-11826859', customer: 'Dinkes Kab. Jayapura ( PKM Saduyap )', marketing: 'Mayke', produk: 'New Econic Ipal 7 M3 Sipil High 1', volume: 1, provinsi: 'Papua', kabupaten: 'Kabupaten Jayapura' },
  { no: 20, tgl: '21/05/2025', idPaket: 'FKS-P2505-11826874', customer: 'Dinkes Kab. Jayapura ( PKM Lereh )', marketing: 'Mayke', produk: 'New Econic Ipal 7 M3 Sipil High 1', volume: 1, provinsi: 'Papua', kabupaten: 'Kabupaten Jayapura' },
  { no: 21, tgl: '21/05/2025', idPaket: 'FKS-P2505-11826880', customer: 'Dinkes Kab. Jayapura ( PKM Ravenirara )', marketing: 'Mayke', produk: 'New Econic Ipal 7 M3 Sipil High 1', volume: 1, provinsi: 'Papua', kabupaten: 'Kabupaten Jayapura' },
  { no: 22, tgl: '23/05/2025', idPaket: 'FKS-P2505-11831907', customer: 'Dinas PPKB Kab. Parigi Moutong', marketing: 'Anto', produk: 'Norplant Complete Set ( Implan Removal BKKBN Set )', volume: 3, provinsi: 'Sulawesi Tengah', kabupaten: 'Kabupaten Parigi Moutong' },
  { no: 23, tgl: '30/05/2025', idPaket: 'FKS-P2505-11848085', customer: 'Dinkes Kab. Nias Utara', marketing: 'Anto', produk: 'Frostenic Vaccine Storage (IVS 330B)', volume: 1, provinsi: 'Sumatera Utara', kabupaten: 'Kabupaten Nias Utara' },
  { no: 24, tgl: '04/06/2025', idPaket: 'FKS-P2506-11858673', customer: 'RSUD Tanjung Jabung Timur', marketing: 'Avis', produk: 'Patient Monitor ( General Parameter )', volume: 5, provinsi: 'Jambi', kabupaten: 'Kabupaten Tanjung Jabung Timur' },
  { no: 25, tgl: '04/06/2025', idPaket: 'FKS-P2506-11860453', customer: 'RSUD Khidmat Sehat Afiat', marketing: 'Tini', produk: 'WTP 4000 GPD ( Sipil Medium )', volume: 1, provinsi: 'Jawa Barat', kabupaten: 'Kota Depok' },
  { no: 26, tgl: '04/06/2025', idPaket: 'FKS-P2506-11860612', customer: 'RSUD Kab. Pulang Pisau', marketing: 'Dani', produk: 'P28', volume: 1, provinsi: 'Kalimantan Tengah', kabupaten: 'Kabupaten Pulang Pisau' },
  { no: 27, tgl: '05/06/2025', idPaket: 'FKS-P2506-11862500', customer: 'Dinkes PPKB Kab. Tuban', marketing: 'Dani', produk: 'WTP 2 M3', volume: 2, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Tuban' },
  { no: 28, tgl: '12/06/2025', idPaket: 'FKS-P2506-11873807', customer: 'RSUD Kab. Pulang Pisau', marketing: 'Dani', produk: 'Instrument Trolley P/C + 1 laci', volume: 3, provinsi: 'Kalimantan Tengah', kabupaten: 'Kabupaten Pulang Pisau' },
  { no: 29, tgl: '19/06/2025', idPaket: 'FKS-P2506-11894239', customer: 'Dinkes Kab. Gunung Kidul', marketing: 'Tini', produk: 'New Econic Ipal 5 M3', volume: 4, provinsi: 'DI Yogyakarta', kabupaten: 'Kabupaten Gunungkidul' },
  { no: 30, tgl: '19/06/2025', idPaket: 'FKS-P2506-11893880', customer: 'Dinkes Kab. Gunung Kidul', marketing: 'Tini', produk: 'WTP 3 M3 System', volume: 8, provinsi: 'DI Yogyakarta', kabupaten: 'Kabupaten Gunungkidul' },
  { no: 31, tgl: '20/06/2025', idPaket: 'FKS-P2506-11895932', customer: 'Dinkes PPKB Kab. Karawang', marketing: 'Avis', produk: 'IUD Juknis BKKBN 2024', volume: 15, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Karawang' },
  { no: 32, tgl: '20/06/2025', idPaket: 'FKS-P2506-11897617', customer: 'RSUD Tiom', marketing: 'Mayke', produk: 'Infant Warmer', volume: 1, provinsi: 'Papua Pegunungan', kabupaten: 'Kabupaten Lanny Jaya' },
  { no: 33, tgl: '14/07/2025', idPaket: 'FKS-P2507-11953038', customer: 'Dinkes Kab. Tapin', marketing: 'Ilham', produk: 'WTP 3M3', volume: 1, provinsi: 'Kalimantan Selatan', kabupaten: 'Kabupaten Tapin' },
  { no: 34, tgl: '23/07/2025', idPaket: 'FKS-P2507-11976678', customer: 'Dinas Lingkungan Hidup Kab. Aceh Tenggara', marketing: 'Mayke', produk: 'Imedin Bionic Ipal 30 M3', volume: 1, provinsi: 'Aceh', kabupaten: 'Kabupaten Aceh Tenggara' },
  { no: 35, tgl: '29/07/2025', idPaket: 'FKS-P2507-11989294', customer: 'Dinkes Kab. Berau', marketing: 'Ronal', produk: 'IUD Set 2', volume: 22, provinsi: 'Kalimantan Timur', kabupaten: 'Kabupaten Berau' },
  { no: 36, tgl: '29/07/2025', idPaket: 'FKS-P2507-11989325', customer: 'Dinkes Kab. Berau', marketing: 'Ronal', produk: 'IUD Set 2', volume: 2, provinsi: 'Kalimantan Timur', kabupaten: 'Kabupaten Berau' },
  { no: 37, tgl: '07/08/2025', idPaket: 'FKS-P2508-12014355', customer: 'RSUD Kab. Jembrana', marketing: 'Tini', produk: 'Metal Case 200x100x30 mm', volume: 5, provinsi: 'Bali', kabupaten: 'Kabupaten Jembrana' },
  { no: 38, tgl: '15/08/2025', idPaket: 'FKS-P2508-12032607', customer: 'Dinkes Kab. Lahat', marketing: 'Anto', produk: 'Minor Set Versi 4', volume: 1, provinsi: 'Sumatera Selatan', kabupaten: 'Kabupaten Lahat' },
  { no: 39, tgl: '20/08/2025', idPaket: 'FKS-P2508-12038491', customer: 'Puskesmas Raas', marketing: 'Anto', produk: 'Norplan kit ( Juknis BKKBN 2024 versi 2 )', volume: 1, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Sumenep' },
  { no: 40, tgl: '29/08/2025', idPaket: 'FKS-P2508-12059279', customer: 'RSUD Cileungsi', marketing: 'Tini', produk: 'New Econic Ipal 250 M3 Sipil High', volume: 1, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Bogor' },
  { no: 41, tgl: '30/09/2025', idPaket: 'FKS-P2509-12136408', customer: 'RS HM Rabain', marketing: 'Dani', produk: 'Prime Stethoscope Infant', volume: 10, provinsi: 'Sumatera Selatan', kabupaten: 'Kabupaten Muara Enim' },
  { no: 42, tgl: '09/11/2025', idPaket: 'EP 01K8QACRKAC83MQJKW2XQSP1W6', customer: 'Dinkes Kab. Berau', marketing: 'Ronal', produk: 'IMEDIN Norplant Instrument Kit 2', volume: 23, provinsi: 'Kalimantan Timur', kabupaten: 'Kabupaten Berau' },
  { no: 43, tgl: '12/11/2025', idPaket: 'EP 01K8QCJSKW4EHJRNKKJ3YWAPPJ', customer: 'Dinkes Kab. Berau', marketing: 'Ronal', produk: 'IMEDIN IUD Kit Instrument 2', volume: 2, provinsi: 'Kalimantan Timur', kabupaten: 'Kabupaten Berau' },
  { no: 44, tgl: '12/11/2025', idPaket: 'EP 01K9RVKPCZTWXVDDP0529AYW15', customer: 'RSUD R.A Basoeni', marketing: 'Nanda', produk: 'BPM Madana', volume: 6, provinsi: 'Jawa Timur', kabupaten: 'Kabupaten Mojokerto' },
  { no: 45, tgl: '24/11/2025', idPaket: '01KAQBSXWYQ4ZBAPHE6VKME1N9', customer: 'Dinkes Kab. Penukal Abab Lematang Ilir', marketing: 'Avis', produk: 'Stethoscope Adult', volume: 1, provinsi: 'Sumatera Selatan', kabupaten: 'Kabupaten Penukal Abab Lematang Ilir' },
  { no: 46, tgl: '24/11/2025', idPaket: 'EP 01KAQBWE2GNG0GV94XZ8XZ5Q2E', customer: 'Dinkes Kab. Penukal Abab Lematang Ilir', marketing: 'Avis', produk: 'Stadiometer', volume: 1, provinsi: 'Sumatera Selatan', kabupaten: 'Kabupaten Penukal Abab Lematang Ilir' },
  { no: 47, tgl: '04/12/2025', idPaket: 'EP 01KBFC54ANEEDE796N1PDE841R', customer: 'Dinkes Kota Palembang', marketing: 'Avis', produk: 'Antropometri kit', volume: 2, provinsi: 'Sumatera Selatan', kabupaten: 'Kota Palembang' },

  // Page 10-11: 2026 Orders
  { no: 1, tgl: '11/03/2026', idPaket: 'EP-01KKDB0KWKFJ798HSTCVW3RZ2K', customer: 'RSUD KH Mansyur', marketing: 'Anto', produk: 'Incubator Transport', volume: 2, provinsi: 'Kalimantan Selatan', kabupaten: 'Kabupaten Tanah Laut' },
  { no: 2, tgl: '14/04/2026', idPaket: 'EP-01KNH5W82TCWF27N1J803P7428', customer: 'PKM Jasinga', marketing: 'Anto', produk: 'ASSA Disposable Syringe With Needle Luer Lock 3 mL', volume: 2500, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Bogor' },
  { no: 2, tgl: '14/04/2026', idPaket: 'EP-01KNH5W82TCWF27N1J803P7428', customer: 'PKM Jasinga', marketing: 'Anto', produk: 'ASSA Disposable Syringe With Needle Luer Slip 1 mL', volume: 5000, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Bogor' },
  { no: 3, tgl: '16/04/2026', idPaket: 'EP-01KP86WD3C7T0FN6ZNK0EQPQA1', customer: 'PKM Ciseeng', marketing: 'Anto', produk: 'ASSA Disposable Syringe With Needle Luer Slip 1 mL', volume: 7000, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Bogor' },
  { no: 3, tgl: '16/04/2026', idPaket: 'EP-01KP86WD3C7T0FN6ZNK0EQPQA1', customer: 'PKM Ciseeng', marketing: 'Anto', produk: 'ASSA Disposable Syringe With Needle Luer Lock 3 mL', volume: 9000, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Bogor' },
  { no: 3, tgl: '16/04/2026', idPaket: 'EP-01KP86WD3C7T0FN6ZNK0EQPQA1', customer: 'PKM Ciseeng', marketing: 'Anto', produk: 'ASSA Disposable Syringe With Needle Luer Lock 5 mL', volume: 500, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Bogor' },
  { no: 4, tgl: '17/04/2026', idPaket: 'EP-01KP4XDVNV61R392WNHMDTX19M', customer: 'UPTD PKM Pekutaan 2', marketing: 'Tini', produk: 'IMEDIN Pro Aneroid Sphygmomanometer Adult', volume: 2, provinsi: 'Bali', kabupaten: 'Kabupaten Jembrana' },
  { no: 5, tgl: '22/04/2026', idPaket: 'EP-01KPQA62PG34G0P031MRK003K0', customer: 'PKM Parung Panjang', marketing: 'Anto', produk: 'ASSA Disposable Syringe With Needle Luer Lock 3 mL', volume: 40000, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Bogor' },
  { no: 6, tgl: '22/04/2026', idPaket: 'EP-01KPFJSAXNPF9CN9KMP3SCKPBQ', customer: 'PKM Cigudeg', marketing: 'Anto', produk: 'ASSA Disposable Syringe With Needle Luer Lock 3 mL', volume: 10000, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Bogor' },
  { no: 6, tgl: '22/04/2026', idPaket: 'EP-01KPFJSAXNPF9CN9KMP3SCKPBQ', customer: 'PKM Cigudeg', marketing: 'Anto', produk: 'Gonemed Medical Safety box 5 L', volume: 300, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Bogor' },
  { no: 7, tgl: '27/04/2026', idPaket: 'EP-01KPW8N86W0GGDFNT6FVQFBEF1', customer: 'Dinkes Kab. Tangerang', marketing: 'Tini', produk: 'BPM Renjana ( Varian Unit & 2 Manset Dewasa )', volume: 100, provinsi: 'Banten', kabupaten: 'Kabupaten Tangerang' },
  { no: 8, tgl: '28/04/2026', idPaket: 'EP-01KPZGBJHDTYS19FWZSG2WNRX8', customer: 'PKM Parung', marketing: 'Anto', produk: 'ASSA Disposable Syringe With Needle Luer Lock 3 mL', volume: 4000, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Bogor' },
  { no: 9, tgl: '29/04/2026', idPaket: 'EP-01KQ92MM6AVPM67G3G6PKJJ8V2', customer: 'PKM Leuwisadeng', marketing: 'Anto', produk: 'ASSA Disposable Syringe With Needle Luer Lock 3 mL', volume: 2500, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Bogor' },
  { no: 10, tgl: '17/06/2026', idPaket: 'EP-01KTTGARF8XN93WCNTVVS2DKEV', customer: 'Dinkes Kab. Barito Kuala', marketing: 'Avis', produk: 'Infant Warmer Standar', volume: 1, provinsi: 'Kalimantan Selatan', kabupaten: 'Kabupaten Barito Kuala' },
  { no: 11, tgl: '18/06/2026', idPaket: 'EP-01KV8NCFQMPZK72DGH0SRE7HHG', customer: 'PKM Geureudong Pase', marketing: 'Mayke', produk: 'BPM Madana', volume: 2, provinsi: 'Aceh', kabupaten: 'Kabupaten Aceh Utara' },
  { no: 12, tgl: '22/06/2026', idPaket: '01KVB255FP6SH6CN3D2Q7PGSRA', customer: 'PKM Blang Jruen', marketing: 'Mayke', produk: 'Sphygmomanometer Aneroid Adult', volume: 9, provinsi: 'Aceh', kabupaten: 'Kabupaten Aceh Utara' },
  { no: 13, tgl: '25/06/2026', idPaket: 'EP-01KVVTVT0N2VE2934WG054WPM0', customer: 'PKM Sukamakmur', marketing: 'Mayke', produk: 'ASSA Disposable Syringe With Needle Luer Lock 3 mL', volume: 6000, provinsi: 'Jawa Barat', kabupaten: 'Kabupaten Bogor' },
  { no: 14, tgl: '26/06/2026', idPaket: '01KVYGJNXCT9XC17YZ9842FKK6', customer: 'PKM Samudera', marketing: 'Mayke', produk: 'Pocket Fetal Doppler', volume: 1, provinsi: 'Aceh', kabupaten: 'Kabupaten Aceh Utara' },
  { no: 15, tgl: '01/07/2026', idPaket: 'EP-01KW8PJ6MP23KXSYX1BPH72X02', customer: 'RSUD Aek Kanopan', marketing: 'Mayke', produk: 'Stethoscope Adult', volume: 10, provinsi: 'Sumatera Utara', kabupaten: 'Kabupaten Labuhanbatu Utara' },
  { no: 16, tgl: '06/07/2026', idPaket: 'EP-01KWGADSP041ABGMXMYXKXE3TN', customer: 'RS HL Manambai Abdulkadir', marketing: 'Tini', produk: 'Primera Bedside Cabinet', volume: 20, provinsi: 'Nusa Tenggara Barat', kabupaten: 'Kabupaten Sumbawa' },
  { no: 17, tgl: '13/07/2026', idPaket: 'EP-01KX520KXS1HSX7K8SGDC7GJR1', customer: 'RS Mata Prov. NTB', marketing: 'Tini', produk: 'Imedin Primera Bed Elektrik 3 Motor', volume: 2, provinsi: 'Nusa Tenggara Barat', kabupaten: 'Kota Mataram' },
  { no: 18, tgl: '13/07/2026', idPaket: 'PKM Makasar', customer: 'PKM Makasar', marketing: 'Mayke', produk: 'Pocket Fetal Doppler', volume: 6, provinsi: 'DKI Jakarta', kabupaten: 'Kota Jakarta Timur' },
];

export const PDF_FASYANKES_LIST: Fasyankes[] = [];
const seenFasNames = new Map<string, string>();

RAW_PDF_ORDERS.forEach((ord, idx) => {
  const name = ord.customer.trim();
  if (name && !seenFasNames.has(name.toLowerCase())) {
    const fasId = `fas_pdf_${idx + 1}`;
    seenFasNames.set(name.toLowerCase(), fasId);

    const n = name.toLowerCase();
    const isPkm = n.startsWith('pkm') || n.includes('puskesmas') || n.includes('uptd');
    const isDinkes = n.includes('dinkes') || n.includes('dinas') || n.includes('sekjen') || n.includes('labkes');
    const isRs = n.includes('rs') || n.includes('rumah sakit');
    const tipe: 'RSUD' | 'RS Swasta' | 'Puskesmas' | 'Klinik' | 'Dinkes' | 'Lainnya' =
      isPkm ? 'Puskesmas' : (isDinkes ? 'Dinkes' : (isRs ? 'RSUD' : 'Klinik'));

    // Accurate Indonesian Provincial/Kabupaten Center Coordinates Lookup
    const getCoordinates = (prov?: string, kab?: string, customer?: string, i: number = 0) => {
      const p = (prov || '').toLowerCase();
      const k = (kab || '').toLowerCase();
      const c = (customer || '').toLowerCase();
      
      // Slight offset so multiple hospitals in the same district don't stack directly on top of each other
      const offsetLat = (((i * 7) % 11) - 5) * 0.015;
      const offsetLng = (((i * 13) % 11) - 5) * 0.015;

      // Regency / City / Customer specific matches
      if (k.includes('anambas') || c.includes('anambas')) return { lat: 3.216 + offsetLat, lng: 106.218 + offsetLng };
      if (k.includes('berau') || c.includes('berau')) return { lat: 2.152 + offsetLat, lng: 117.428 + offsetLng };
      if (k.includes('tapin') || c.includes('tapin')) return { lat: -2.912 + offsetLat, lng: 115.228 + offsetLng };
      if (k.includes('barito kuala') || c.includes('barito kuala')) return { lat: -3.085 + offsetLat, lng: 114.612 + offsetLng };
      if (k.includes('tanah laut') || c.includes('tanah laut')) return { lat: -3.811 + offsetLat, lng: 114.762 + offsetLng };
      if (k.includes('lahat') || c.includes('lahat')) return { lat: -3.791 + offsetLat, lng: 103.542 + offsetLng };
      if (k.includes('muara enim') || c.includes('rabain')) return { lat: -3.654 + offsetLat, lng: 103.778 + offsetLng };
      if (k.includes('penukal') || k.includes('pali') || c.includes('penukal')) return { lat: -3.228 + offsetLat, lng: 103.852 + offsetLng };
      if (k.includes('palembang') || c.includes('palembang')) return { lat: -2.976 + offsetLat, lng: 104.775 + offsetLng };
      if (k.includes('aceh tenggara') || c.includes('aceh tenggara')) return { lat: 3.366 + offsetLat, lng: 97.802 + offsetLng };
      if (k.includes('aceh utara') || k.includes('lhokseumawe') || c.includes('geureudong') || c.includes('blang jruen') || c.includes('samudera')) return { lat: 5.032 + offsetLat, lng: 97.128 + offsetLng };
      if (k.includes('labuhanbatu') || c.includes('aek kanopan')) return { lat: 2.332 + offsetLat, lng: 99.631 + offsetLng };
      if (k.includes('sumbawa') || c.includes('manambai')) return { lat: -8.502 + offsetLat, lng: 117.421 + offsetLng };
      if (k.includes('mataram') || c.includes('mata prov. ntb')) return { lat: -8.583 + offsetLat, lng: 116.098 + offsetLng };
      if (k.includes('jembrana') || c.includes('pekutaan')) return { lat: -8.358 + offsetLat, lng: 114.628 + offsetLng };
      if (k.includes('sumenep') || c.includes('raas')) return { lat: -7.016 + offsetLat, lng: 113.868 + offsetLng };
      if (k.includes('mojokerto') || c.includes('basoeni')) return { lat: -7.472 + offsetLat, lng: 112.433 + offsetLng };
      if (k.includes('bogor') || c.includes('cileungsi') || c.includes('jasinga') || c.includes('ciseeng') || c.includes('parung') || c.includes('cigudeg') || c.includes('leuwisadeng') || c.includes('sukamakmur')) return { lat: -6.595 + offsetLat, lng: 106.792 + offsetLng };
      if (k.includes('tangerang') || c.includes('tangerang')) return { lat: -6.178 + offsetLat, lng: 106.630 + offsetLng };
      if (k.includes('sintang') || c.includes('sintang')) return { lat: 0.078 + offsetLat, lng: 111.498 + offsetLng };
      if (k.includes('jakarta') || p.includes('jakarta') || c.includes('makasar') || c.includes('tambora')) return { lat: -6.225 + offsetLat, lng: 106.845 + offsetLng };
      if (k.includes('morowali utara') || c.includes('morowali utara')) return { lat: -1.981 + offsetLat, lng: 121.341 + offsetLng };
      if (k.includes('kutai timur') || c.includes('kutai timur')) return { lat: 0.831 + offsetLat, lng: 117.231 + offsetLng };
      if (k.includes('pasuran') || c.includes('pasuran')) return { lat: -7.641 + offsetLat, lng: 112.901 + offsetLng };
      if (k.includes('solok selatan') || c.includes('solok selatan')) return { lat: -1.551 + offsetLat, lng: 101.251 + offsetLng };
      if (k.includes('probolinggo') || c.includes('besuk')) return { lat: -7.751 + offsetLat, lng: 113.211 + offsetLng };
      if (k.includes('murung raya') || c.includes('murung raya')) return { lat: -0.611 + offsetLat, lng: 114.571 + offsetLng };
      if (k.includes('asahan') || c.includes('asahan')) return { lat: 2.981 + offsetLat, lng: 99.621 + offsetLng };
      if (k.includes('tanjungbalai') || c.includes('mansyur')) return { lat: 2.961 + offsetLat, lng: 99.801 + offsetLng };
      if (k.includes('bojonegoro') || c.includes('bojonegoro')) return { lat: -7.151 + offsetLat, lng: 111.881 + offsetLng };
      if (k.includes('sijunjung') || c.includes('kamang baru')) return { lat: -0.681 + offsetLat, lng: 100.981 + offsetLng };
      if (k.includes('kepahiang') || c.includes('kepahiang')) return { lat: -3.641 + offsetLat, lng: 102.581 + offsetLng };
      if (k.includes('pulang pisau') || c.includes('pulang pisau')) return { lat: -2.741 + offsetLat, lng: 114.251 + offsetLng };
      if (k.includes('bima') || c.includes('bima')) return { lat: -8.461 + offsetLat, lng: 118.721 + offsetLng };
      if (k.includes('bontang') || c.includes('bontang')) return { lat: 0.131 + offsetLat, lng: 117.501 + offsetLng };
      if (k.includes('bekasi') || c.includes('bekasi')) return { lat: -6.231 + offsetLat, lng: 107.001 + offsetLng };
      if (k.includes('karawang') || c.includes('karawang') || c.includes('jatisari')) return { lat: -6.301 + offsetLat, lng: 107.301 + offsetLng };
      if (k.includes('sarolangun') || c.includes('sarolangun')) return { lat: -2.301 + offsetLat, lng: 102.651 + offsetLng };
      if (k.includes('parigi moutong') || c.includes('parigi')) return { lat: -0.811 + offsetLat, lng: 120.181 + offsetLng };
      if (k.includes('nias utara') || c.includes('nias utara')) return { lat: 1.331 + offsetLat, lng: 97.451 + offsetLng };
      if (k.includes('tanjung jabung timur') || c.includes('tanjung jabung')) return { lat: -1.121 + offsetLat, lng: 103.621 + offsetLng };
      if (k.includes('depok') || c.includes('depok')) return { lat: -6.401 + offsetLat, lng: 106.821 + offsetLng };
      if (k.includes('tuban') || c.includes('tuban')) return { lat: -6.891 + offsetLat, lng: 112.051 + offsetLng };
      if (k.includes('gunungkidul') || k.includes('gunung kidul') || c.includes('gunung kidul')) return { lat: -7.961 + offsetLat, lng: 110.601 + offsetLng };
      if (k.includes('lanny jaya') || c.includes('tiom')) return { lat: -3.881 + offsetLat, lng: 138.351 + offsetLng };
      if (k.includes('palu') || k.includes('sigi') || k.includes('donggala') || c.includes('undata') || c.includes('anutapura') || c.includes('sangurara') || c.includes('kawatuna') || c.includes('kamonji') || c.includes('kabelota') || c.includes('biromaru')) return { lat: -0.891 + offsetLat, lng: 119.871 + offsetLng };

      // Province-level fallbacks
      if (p.includes('aceh')) return { lat: 5.558 + offsetLat, lng: 95.321 + offsetLng };
      if (p.includes('sumatera utara')) return { lat: 3.589 + offsetLat, lng: 98.673 + offsetLng };
      if (p.includes('sumatera barat')) return { lat: -0.941 + offsetLat, lng: 100.368 + offsetLng };
      if (p.includes('riau')) return { lat: 0.507 + offsetLat, lng: 101.447 + offsetLng };
      if (p.includes('jambi')) return { lat: -1.610 + offsetLat, lng: 103.613 + offsetLng };
      if (p.includes('sumatera selatan')) return { lat: -3.126 + offsetLat, lng: 104.093 + offsetLng };
      if (p.includes('bengkulu')) return { lat: -3.792 + offsetLat, lng: 102.260 + offsetLng };
      if (p.includes('lampung')) return { lat: -5.450 + offsetLat, lng: 105.266 + offsetLng };
      if (p.includes('bangka')) return { lat: -2.533 + offsetLat, lng: 106.000 + offsetLng };
      if (p.includes('banten')) return { lat: -6.120 + offsetLat, lng: 106.150 + offsetLng };
      if (p.includes('jawa barat')) return { lat: -6.917 + offsetLat, lng: 107.619 + offsetLng };
      if (p.includes('jawa tengah')) return { lat: -6.994 + offsetLat, lng: 110.408 + offsetLng };
      if (p.includes('yogyakarta')) return { lat: -7.801 + offsetLat, lng: 110.362 + offsetLng };
      if (p.includes('jawa timur')) return { lat: -7.268 + offsetLat, lng: 112.758 + offsetLng };
      if (p.includes('bali')) return { lat: -8.675 + offsetLat, lng: 115.212 + offsetLng };
      if (p.includes('nusa tenggara barat') || p.includes('ntb')) return { lat: -8.583 + offsetLat, lng: 116.098 + offsetLng };
      if (p.includes('nusa tenggara timur') || p.includes('ntt')) return { lat: -10.177 + offsetLat, lng: 123.607 + offsetLng };
      if (p.includes('kalimantan barat')) return { lat: -0.021 + offsetLat, lng: 109.342 + offsetLng };
      if (p.includes('kalimantan tengah')) return { lat: -2.210 + offsetLat, lng: 113.921 + offsetLng };
      if (p.includes('kalimantan selatan')) return { lat: -3.319 + offsetLat, lng: 114.590 + offsetLng };
      if (p.includes('kalimantan timur')) return { lat: -0.502 + offsetLat, lng: 117.153 + offsetLng };
      if (p.includes('kalimantan utara')) return { lat: 3.327 + offsetLat, lng: 117.592 + offsetLng };
      if (p.includes('sulawesi utara')) return { lat: 1.472 + offsetLat, lng: 124.842 + offsetLng };
      if (p.includes('sulawesi selatan')) return { lat: -5.147 + offsetLat, lng: 119.432 + offsetLng };
      if (p.includes('sulawesi tenggara')) return { lat: -3.998 + offsetLat, lng: 122.512 + offsetLng };
      if (p.includes('gorontalo')) return { lat: 0.540 + offsetLat, lng: 123.060 + offsetLng };
      if (p.includes('sulawesi barat')) return { lat: -2.677 + offsetLat, lng: 118.889 + offsetLng };
      if (p.includes('maluku')) return { lat: -3.655 + offsetLat, lng: 128.191 + offsetLng };
      if (p.includes('papua')) return { lat: -2.533 + offsetLat, lng: 140.718 + offsetLng };

      return {
        lat: -6.2 + ((i * 3) % 10) * 0.2,
        lng: 106.8 + ((i * 7) % 20) * 0.4,
      };
    };

    const coords = getCoordinates(ord.provinsi, ord.kabupaten, ord.customer, idx);

    PDF_FASYANKES_LIST.push({
      id: fasId,
      nama: name,
      tipe: tipe,
      alamat: `${ord.kabupaten}, ${ord.provinsi}`,
      provinsi: ord.provinsi || 'Indonesia',
      kabupaten_kota: ord.kabupaten || name,
      lat: coords.lat,
      lng: coords.lng,
    });
  }
});

export const ALL_PDF_UNITS: UnitAlat[] = [];

RAW_PDF_ORDERS.forEach((ord, idx) => {
  const parts = ord.tgl.split('/');
  const dateObj = new Date(`${parts[2]}-${parts[1]}-${parts[0]}T00:00:00Z`);
  const tahun = dateObj.getFullYear();
  const kat = getKategori(ord.produk);
  const matchedFasId = seenFasNames.get(ord.customer.trim().toLowerCase()) || `fas_pdf_${idx + 1}`;

  // Create representative unit records with QR and Serial Number tracking.
  // For large bulk quantities (>15), create 10 sample unit records while volume_order retains the full batch size.
  const countToCreate = ord.volume <= 15 ? ord.volume : 10;

  for (let i = 1; i <= countToCreate; i++) {
    const randomSeed = Math.random().toString(36).substring(2, 7);
    const token = `tk_pdf_${idx + 1}_${i}_${randomSeed}`;

    ALL_PDF_UNITS.push({
      id: `unit_pdf_${idx + 1}_${i}`,
      sn: '', // Empty initially for user editing
      url_token: token,
      nama_produk: ord.produk,
      kategori: kat,
      tanggal_order: dateObj.toISOString(),
      tahun_order: tahun,
      tanggal_produksi: `${tahun}-01-15`,
      batch: `BATCH-${tahun}-${ord.marketing.toUpperCase()}`,
      fasyankes_procuring: ord.customer,
      fasyankes_id: matchedFasId,
      fasyankes_nama: ord.customer,
      fasyankes_provinsi: ord.provinsi || 'Indonesia',
      fasyankes_kabupaten: ord.kabupaten || ord.customer,
      status: 'Aktif',
      kondisi: 'Baik',
      foto_url: getFotoUrl(ord.produk),
      qr_generated: true,
      qr_wajib: kat === 'Device' || kat === 'Infrastruktur/Lainnya',
      id_paket_asal: ord.idPaket,
      marketing_pic: ord.marketing,
      volume_order: ord.volume,
    });
  }
});

export const PDF_SUMMARY_TOTALS = {
  totalMedicalDevice: 4935,
  totalInstrumenKit: 15027,
  totalKonsumabel: 110822,
  totalInfrastrukturLainnya: 155,
  totalPopulasi: 130939,
};

export { RAW_PDF_ORDERS };
