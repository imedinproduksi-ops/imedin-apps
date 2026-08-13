import { KategoriProduk } from '../types';

export interface NormalizationRule {
  rawNamePattern: RegExp;
  standardName: string;
  category: KategoriProduk;
  prefix: string;
  qrWajib: boolean;
}

export const NORMALIZATION_RULES: NormalizationRule[] = [
  // Device
  { rawNamePattern: /usg/i, standardName: 'IMEDIN USG', category: 'Device', prefix: 'USG', qrWajib: true },
  { rawNamePattern: /fetal doppler|pocket fetal/i, standardName: 'Pocket Fetal Doppler', category: 'Device', prefix: 'FD', qrWajib: true },
  { rawNamePattern: /examination lamp|p28|p9/i, standardName: 'P28 Examination Lamp', category: 'Device', prefix: 'EL28', qrWajib: true },
  { rawNamePattern: /dws|delivery w/i, standardName: 'Accurate DWS', category: 'Device', prefix: 'DWS', qrWajib: true },
  { rawNamePattern: /bws|baby w/i, standardName: 'Accurate BWS', category: 'Device', prefix: 'BWS', qrWajib: true },
  { rawNamePattern: /pulse oximeter|aeon/i, standardName: 'Aeon A330 Pulse Oximeter', category: 'Device', prefix: 'OX', qrWajib: true },
  { rawNamePattern: /suction unit/i, standardName: 'Suction Unit', category: 'Device', prefix: 'SU', qrWajib: true },
  { rawNamePattern: /bpm renjana/i, standardName: 'BPM Renjana', category: 'Device', prefix: 'BPMR', qrWajib: true },
  { rawNamePattern: /bpm madana/i, standardName: 'BPM Madana', category: 'Device', prefix: 'BPMM', qrWajib: true },
  { rawNamePattern: /bueno ekg|centro ekg|ekg/i, standardName: 'Bueno EKG', category: 'Device', prefix: 'EKG', qrWajib: true },
  { rawNamePattern: /patient monitor/i, standardName: 'Patient Monitor', category: 'Device', prefix: 'PM', qrWajib: true },
  { rawNamePattern: /sphygmomanometer|aneroid|mobile/i, standardName: 'Pro Aneroid Sphygmomanometer', category: 'Device', prefix: 'ST', qrWajib: true },
  { rawNamePattern: /stethoscope|stetoscope/i, standardName: 'Prime Stethoscope', category: 'Device', prefix: 'ST', qrWajib: true },
  { rawNamePattern: /infantometer/i, standardName: 'Accurate Infantometer', category: 'Device', prefix: 'AP1', qrWajib: true },
  { rawNamePattern: /stadiometer/i, standardName: 'Accurate Stadiometer', category: 'Device', prefix: 'AP2', qrWajib: true },
  { rawNamePattern: /biosafety cabinet|protezionic/i, standardName: 'Protezionic Biosafety Cabinet', category: 'Device', prefix: 'BC', qrWajib: true },
  { rawNamePattern: /vaccine storage|frostenic/i, standardName: 'Frostenic Vaccine Storage', category: 'Device', prefix: 'VS', qrWajib: true },
  { rawNamePattern: /ventilator/i, standardName: 'Ventilator Venti 3', category: 'Device', prefix: 'VT', qrWajib: true },
  { rawNamePattern: /infant warmer/i, standardName: 'Infant Warmer', category: 'Device', prefix: 'IW', qrWajib: true },
  { rawNamePattern: /incubator transport/i, standardName: 'Incubator Transport', category: 'Device', prefix: 'ITR', qrWajib: true },

  // Infrastruktur / Lainnya
  { rawNamePattern: /ipal|wtp/i, standardName: 'IPAL/WTP System', category: 'Infrastruktur/Lainnya', prefix: 'IPAL', qrWajib: true },
  { rawNamePattern: /bedside cabinet/i, standardName: 'Bedside Cabinet', category: 'Infrastruktur/Lainnya', prefix: 'BCB', qrWajib: true },
  { rawNamePattern: /instrument trolley|emergency trolley|trolley/i, standardName: 'Instrument Trolley', category: 'Infrastruktur/Lainnya', prefix: 'TRL', qrWajib: true },
  { rawNamePattern: /hospital bed|bed/i, standardName: 'Hospital Bed', category: 'Infrastruktur/Lainnya', prefix: 'BED', qrWajib: true },

  // Instrumen / Kit
  { rawNamePattern: /hecting set/i, standardName: 'Hecting Set', category: 'Instrumen/Kit', prefix: 'HS', qrWajib: false },
  { rawNamePattern: /bidan kit/i, standardName: 'Bidan Kit', category: 'Instrumen/Kit', prefix: 'BK', qrWajib: false },
  { rawNamePattern: /iud kit/i, standardName: 'IUD Kit', category: 'Instrumen/Kit', prefix: 'IK', qrWajib: false },
  { rawNamePattern: /antropometri/i, standardName: 'Accurate Antropometri Kit', category: 'Instrumen/Kit', prefix: 'ANK', qrWajib: false },

  // Konsumabel
  { rawNamePattern: /syringe|assa/i, standardName: 'ASSA Syringe 3ml/5ml', category: 'Konsumabel', prefix: 'SYR', qrWajib: false },
  { rawNamePattern: /safety box/i, standardName: 'Safety Box 5L', category: 'Konsumabel', prefix: 'SB', qrWajib: false },
];

export function normalizeProductName(rawName: string): { standardName: string; category: KategoriProduk; prefix: string; qrWajib: boolean } {
  for (const rule of NORMALIZATION_RULES) {
    if (rule.rawNamePattern.test(rawName)) {
      return {
        standardName: rule.standardName,
        category: rule.category,
        prefix: rule.prefix,
        qrWajib: rule.qrWajib,
      };
    }
  }
  return {
    standardName: rawName,
    category: 'Device',
    prefix: 'IMD',
    qrWajib: true,
  };
}
