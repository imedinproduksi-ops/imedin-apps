import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  UnitAlat,
  Fasyankes,
  RiwayatServis,
  LaporanPublik,
  QRLog,
  RefFasyankesSatusehat,
  RefDinkesFarmalkes,
  UserProfile,
  UserRole,
  ModerasiStatus,
  FilterState,
  ProductMasterItem,
  PMRecord,
  PMProtocol
} from '../types';
import {
  INITIAL_PROFILES,
  INITIAL_FASYANKES,
  INITIAL_UNITS,
  INITIAL_SERVIS,
  INITIAL_LAPORAN,
  INITIAL_QR_LOGS,
  MOCK_SATUSEHAT_REF,
  MOCK_FARMALKES_REF
} from '../data/mockData';
import { INITIAL_PRODUCTS_MASTER } from '../data/productMasterData';
import { DEFAULT_PM_PROTOCOLS, INITIAL_PM_RECORDS } from '../data/pmProtocolsData';
import { normalizeProductName } from '../data/normalization';

interface AppContextType {
  isLoggedIn: boolean;
  login: (email: string, password?: string, profileRole?: UserRole) => boolean;
  logout: () => void;
  currentProfile: UserProfile;
  updateCurrentProfile: (data: Partial<UserProfile>) => void;
  changeUserPassword: (oldPass: string, newPass: string) => { success: boolean; message: string };
  setCurrentRole: (role: UserRole) => void;
  units: UnitAlat[];
  fasyankesList: Fasyankes[];
  servisList: RiwayatServis[];
  laporanList: LaporanPublik[];
  qrLogs: QRLog[];
  satusehatRef: RefFasyankesSatusehat[];
  farmalkesRef: RefDinkesFarmalkes[];
  activeFilter: FilterState;
  setActiveFilter: React.Dispatch<React.SetStateAction<FilterState>>;
  scraperStatus: {
    satusehatLastSync: string;
    farmalkesLastSync: string;
    status: 'healthy' | 'warning' | 'error';
    lastMessage: string;
    ownerName: string;
  };
  productsMaster: ProductMasterItem[];
  addProductMaster: (data: Omit<ProductMasterItem, 'id'>) => ProductMasterItem;
  bulkAddProductsMaster: (itemsData: Partial<ProductMasterItem>[]) => ProductMasterItem[];
  updateProductMaster: (id: string, data: Partial<ProductMasterItem>) => void;
  deleteProductMaster: (id: string) => void;
  addUnit: (unitData: Partial<UnitAlat>) => UnitAlat;
  bulkAddUnits: (unitsData: Partial<UnitAlat>[]) => UnitAlat[];
  updateUnit: (id: string, data: Partial<UnitAlat>) => void;
  deleteUnit: (id: string) => void;
  addRiwayatServis: (servisData: Omit<RiwayatServis, 'id'>) => void;
  submitLaporan: (laporanData: {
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
  }) => LaporanPublik;
  moderateLaporan: (id: string, status: ModerasiStatus) => void;
  assignAndProcessLaporan: (id: string, teknisiId: string, teknisiNama: string) => void;
  closeLaporan: (id: string, dokumenPenutup: string, tindakanPerbaikan: string) => void;
  addQRLog: (unitId: string, unitSn: string, aksi: 'generate' | 'print' | 'bulk_print' | 'reprint', catatan?: string) => void;
  assignFasyankesLocation: (unitId: string, fasyankesId: string) => void;
  addFasyankes: (data: Omit<Fasyankes, 'id'>) => Fasyankes;
  triggerScraperSync: (target?: 'all' | 'satusehat' | 'farmalkes') => Promise<void>;
  selectedTokenForView: string | null;
  setSelectedTokenForView: (token: string | null) => void;
  pmRecords: PMRecord[];
  pmProtocols: PMProtocol[];
  addPMRecord: (recordData: Omit<PMRecord, 'id'>) => PMRecord;
  getPMProtocolForUnit: (unit: UnitAlat) => PMProtocol;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

const LOCAL_STORAGE_KEY = 'IMEDIN_APP_STATE_V2_1';

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    try {
      const savedAuth = localStorage.getItem('IMEDIN_AUTH_LOGGED_IN');
      return savedAuth !== null ? savedAuth === 'true' : true;
    } catch {
      return true;
    }
  });
  const [currentRole, setCurrentRoleState] = useState<UserRole>(() => {
    try {
      const savedAuth = localStorage.getItem('IMEDIN_AUTH_LOGGED_IN');
      if (savedAuth === 'false') return 'Publik';
    } catch {}
    return 'Admin';
  });
  const [units, setUnits] = useState<UnitAlat[]>(INITIAL_UNITS);
  const [fasyankesList, setFasyankesList] = useState<Fasyankes[]>(INITIAL_FASYANKES);
  const [servisList, setServisList] = useState<RiwayatServis[]>(INITIAL_SERVIS);
  const [laporanList, setLaporanList] = useState<LaporanPublik[]>(INITIAL_LAPORAN);
  const [qrLogs, setQrLogs] = useState<QRLog[]>(INITIAL_QR_LOGS);
  const [productsMaster, setProductsMaster] = useState<ProductMasterItem[]>(INITIAL_PRODUCTS_MASTER);
  const [pmRecords, setPmRecords] = useState<PMRecord[]>(INITIAL_PM_RECORDS);
  const pmProtocols = DEFAULT_PM_PROTOCOLS;
  const [satusehatRef] = useState<RefFasyankesSatusehat[]>(MOCK_SATUSEHAT_REF);
  const [farmalkesRef] = useState<RefDinkesFarmalkes[]>(MOCK_FARMALKES_REF);
  const [selectedTokenForView, setSelectedTokenForView] = useState<string | null>(null);

  const [activeFilter, setActiveFilter] = useState<FilterState>({
    search: '',
    kategori: '',
    statusKondisi: '',
    provinsi: '',
    fasyankesType: '',
    disambiguasiOnly: false,
  });

  const [scraperStatus, setScraperStatus] = useState({
    satusehatLastSync: '2026-07-01T02:00:00Z',
    farmalkesLastSync: '2026-07-01T01:00:00Z',
    status: 'healthy' as 'healthy' | 'warning' | 'error',
    lastMessage: 'Semua cron scraper aktif & data referensi up-to-date.',
    ownerName: 'Tri Haryanto (Data & Systems Lead)',
  });

  // Load from local storage if available, merging with complete initial datasets
  useEffect(() => {
    try {
      const saved = localStorage.getItem(LOCAL_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        
        // Ensure units dataset contains all initial population units
        if (parsed.units && Array.isArray(parsed.units) && parsed.units.length >= INITIAL_UNITS.length) {
          setUnits(parsed.units);
        } else if (parsed.units && Array.isArray(parsed.units)) {
          const existingIds = new Set(parsed.units.map((u: UnitAlat) => u.id));
          const missingInitial = INITIAL_UNITS.filter(u => !existingIds.has(u.id));
          setUnits([...parsed.units, ...missingInitial]);
        } else {
          setUnits(INITIAL_UNITS);
        }

        // Ensure products master contains all initial products
        if (parsed.productsMaster && Array.isArray(parsed.productsMaster) && parsed.productsMaster.length >= INITIAL_PRODUCTS_MASTER.length) {
          setProductsMaster(parsed.productsMaster);
        } else if (parsed.productsMaster && Array.isArray(parsed.productsMaster)) {
          const existingProdIds = new Set(parsed.productsMaster.map((p: ProductMasterItem) => p.id));
          const missingProds = INITIAL_PRODUCTS_MASTER.filter(p => !existingProdIds.has(p.id));
          setProductsMaster([...parsed.productsMaster, ...missingProds]);
        } else {
          setProductsMaster(INITIAL_PRODUCTS_MASTER);
        }

        if (parsed.fasyankesList && Array.isArray(parsed.fasyankesList) && parsed.fasyankesList.length >= INITIAL_FASYANKES.length) {
          setFasyankesList(parsed.fasyankesList);
        } else if (parsed.fasyankesList && Array.isArray(parsed.fasyankesList)) {
          const existingFasIds = new Set(parsed.fasyankesList.map((f: Fasyankes) => f.id));
          const missingFas = INITIAL_FASYANKES.filter(f => !existingFasIds.has(f.id));
          setFasyankesList([...parsed.fasyankesList, ...missingFas]);
        } else {
          setFasyankesList(INITIAL_FASYANKES);
        }

        if (parsed.servisList) setServisList(parsed.servisList);
        if (parsed.laporanList) setLaporanList(parsed.laporanList);
        if (parsed.qrLogs) setQrLogs(parsed.qrLogs);
        if (parsed.pmRecords) setPmRecords(parsed.pmRecords);
      }
    } catch (e) {
      console.error('Failed to load state from localStorage', e);
    }
  }, []);

  // Save to local storage on changes with quota fallback
  useEffect(() => {
    try {
      const payload = { units, fasyankesList, servisList, laporanList, qrLogs, productsMaster, pmRecords };
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(payload));
    } catch (e) {
      try {
        // Fallback: Store user-added unit deltas instead of truncating state
        const initialIds = new Set(INITIAL_UNITS.map(u => u.id));
        const userAddedUnits = units.filter(u => !initialIds.has(u.id));
        const fallbackPayload = {
          userAddedUnits,
          fasyankesList,
          servisList,
          laporanList,
          qrLogs,
          productsMaster,
          pmRecords
        };
        localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(fallbackPayload));
      } catch (err) {
        console.warn('LocalStorage quota reached; maintaining state in memory.');
      }
    }
  }, [units, fasyankesList, servisList, laporanList, qrLogs, productsMaster, pmRecords]);

  const addProductMaster = (data: Omit<ProductMasterItem, 'id'>): ProductMasterItem => {
    const newItem: ProductMasterItem = {
      ...data,
      id: `prod_${Date.now()}`,
    };
    setProductsMaster((prev) => [newItem, ...prev]);
    return newItem;
  };

  const bulkAddProductsMaster = (itemsData: Partial<ProductMasterItem>[]): ProductMasterItem[] => {
    const timestamp = Date.now();
    const createdItems: ProductMasterItem[] = itemsData.map((item, idx) => {
      const kat = item.kategori || 'Device';
      return {
        id: `prod_${timestamp}_${idx}_${Math.random().toString(36).substring(2, 6)}`,
        kode: item.kode || `IMD-PROD-${Math.floor(Math.random() * 899 + 100)}`,
        nama: item.nama || 'Produk Alat Kesehatan',
        kategori: kat,
        merk: item.merk || 'IMEDIN',
        deskripsi: item.deskripsi || '',
        spesifikasi: item.spesifikasi || '',
        masa_garansi_bulan: item.masa_garansi_bulan || 12,
        foto_url: item.foto_url || 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80',
        qr_wajib: item.qr_wajib !== undefined ? item.qr_wajib : (kat === 'Device' || kat === 'Infrastruktur/Lainnya'),
      };
    });

    setProductsMaster((prev) => [...createdItems, ...prev]);
    return createdItems;
  };

  const updateProductMaster = (id: string, data: Partial<ProductMasterItem>) => {
    setProductsMaster((prev) =>
      prev.map((p) => (p.id === id ? { ...p, ...data } : p))
    );
  };

  const deleteProductMaster = (id: string) => {
    setProductsMaster((prev) => prev.filter((p) => p.id !== id));
  };

  const deleteUnit = (id: string) => {
    setUnits((prev) => prev.filter((u) => u.id !== id));
  };

  const [userProfiles, setUserProfiles] = useState<Record<string, UserProfile>>(() => {
    try {
      const saved = localStorage.getItem('IMEDIN_USER_PROFILES_V2');
      if (saved) return JSON.parse(saved);
    } catch {}
    return INITIAL_PROFILES;
  });

  useEffect(() => {
    try {
      localStorage.setItem('IMEDIN_USER_PROFILES_V2', JSON.stringify(userProfiles));
    } catch {}
  }, [userProfiles]);

  const activeProfileKey =
    !isLoggedIn || currentRole === 'Publik'
      ? 'Guest'
      : currentRole === 'Teknisi'
      ? 'TeknisiPalu'
      : currentRole === 'Manajemen'
      ? 'Manajemen'
      : 'AdminOps';

  const currentProfile = userProfiles[activeProfileKey] || INITIAL_PROFILES[activeProfileKey] || INITIAL_PROFILES.Guest;

  const updateCurrentProfile = (data: Partial<UserProfile>) => {
    setUserProfiles((prev) => ({
      ...prev,
      [activeProfileKey]: {
        ...(prev[activeProfileKey] || INITIAL_PROFILES[activeProfileKey] || INITIAL_PROFILES.Guest),
        ...data,
      },
    }));
  };

  const changeUserPassword = (oldPass: string, newPass: string): { success: boolean; message: string } => {
    if (!oldPass || oldPass.trim().length === 0) {
      return { success: false, message: 'Password saat ini wajib diisi.' };
    }
    if (!newPass || newPass.trim().length < 6) {
      return { success: false, message: 'Password baru minimal 6 karakter.' };
    }
    try {
      localStorage.setItem(`IMEDIN_USER_PASS_${currentProfile.id}`, newPass);
    } catch {}
    return { success: true, message: 'Password berhasil diperbarui!' };
  };

  const setCurrentRole = (role: UserRole) => {
    setCurrentRoleState(role);
    if (role !== 'Publik') {
      setIsLoggedIn(true);
      try {
        localStorage.setItem('IMEDIN_AUTH_LOGGED_IN', 'true');
      } catch {}
    } else {
      setIsLoggedIn(false);
      try {
        localStorage.setItem('IMEDIN_AUTH_LOGGED_IN', 'false');
      } catch {}
    }
  };

  const login = (email: string, _password?: string, profileRole?: UserRole): boolean => {
    let targetRole: UserRole = profileRole || 'Admin';
    const cleanEmail = email.trim().toLowerCase();
    
    if (!profileRole) {
      if (cleanEmail.includes('tek') || cleanEmail.includes('teknisi')) {
        targetRole = 'Teknisi';
      } else if (cleanEmail.includes('mgmt') || cleanEmail.includes('direksi') || cleanEmail.includes('manajemen')) {
        targetRole = 'Manajemen';
      } else if (cleanEmail.includes('fasyankes') || cleanEmail.includes('rs')) {
        targetRole = 'Admin';
      } else {
        targetRole = 'Admin';
      }
    }

    setCurrentRoleState(targetRole);
    setIsLoggedIn(true);
    try {
      localStorage.setItem('IMEDIN_AUTH_LOGGED_IN', 'true');
    } catch {}
    return true;
  };

  const logout = () => {
    setIsLoggedIn(false);
    setCurrentRoleState('Publik');
    try {
      localStorage.setItem('IMEDIN_AUTH_LOGGED_IN', 'false');
    } catch {}
  };

  const addUnit = (unitData: Partial<UnitAlat>): UnitAlat => {
    const norm = normalizeProductName(unitData.nama_produk || 'Alat Kesehatan');
    const randomHex = Math.floor(Math.random() * 899999 + 100000).toString();
    const token = `tk_${norm.prefix.toLowerCase()}${Math.random().toString(36).substring(2, 8)}`;
    const sn = unitData.sn !== undefined ? unitData.sn : '';

    const newUnit: UnitAlat = {
      id: `unit_${Date.now()}`,
      sn,
      url_token: token,
      nama_produk: norm.standardName,
      kategori: norm.category,
      tanggal_order: unitData.tanggal_order || new Date().toISOString(),
      tahun_order: unitData.tahun_order || new Date().getFullYear(),
      tanggal_produksi: unitData.tanggal_produksi || new Date().toISOString().split('T')[0],
      batch: unitData.batch || `BATCH-${new Date().getFullYear()}-01`,
      fasyankes_procuring: unitData.fasyankes_procuring || 'Dinas Kesehatan Kota/Kabupaten',
      fasyankes_id: unitData.fasyankes_id || null,
      fasyankes_nama: unitData.fasyankes_nama || null,
      fasyankes_provinsi: unitData.fasyankes_provinsi || null,
      fasyankes_kabupaten: unitData.fasyankes_kabupaten || null,
      status: 'Aktif',
      kondisi: 'Baik',
      foto_url: unitData.foto_url || 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80',
      qr_generated: true,
      qr_wajib: norm.qrWajib,
      id_paket_asal: unitData.id_paket_asal || 'PAKET-MANUAL',
    };

    setUnits((prev) => [newUnit, ...prev]);

    // Log QR generation
    addQRLog(newUnit.id, newUnit.sn, 'generate', 'Generate Kode QR otomatis saat pendaftaran');

    return newUnit;
  };

  const bulkAddUnits = (unitsData: Partial<UnitAlat>[]): UnitAlat[] => {
    const timestamp = Date.now();
    const createdUnits: UnitAlat[] = unitsData.map((unitData, idx) => {
      const norm = normalizeProductName(unitData.nama_produk || 'Alat Kesehatan');
      const token = `tk_${norm.prefix.toLowerCase()}${Math.random().toString(36).substring(2, 8)}`;
      const sn = unitData.sn !== undefined ? unitData.sn : '';

      return {
        id: `unit_${timestamp}_${idx}_${Math.random().toString(36).substring(2, 6)}`,
        sn,
        url_token: token,
        nama_produk: norm.standardName,
        kategori: unitData.kategori || norm.category,
        tanggal_order: unitData.tanggal_order || new Date().toISOString(),
        tahun_order: unitData.tahun_order || new Date().getFullYear(),
        tanggal_produksi: unitData.tanggal_produksi || new Date().toISOString().split('T')[0],
        batch: unitData.batch || `BATCH-${new Date().getFullYear()}-EXCEL`,
        fasyankes_procuring: unitData.fasyankes_procuring || 'Dinas Kesehatan Kota/Kabupaten',
        fasyankes_id: unitData.fasyankes_id || null,
        fasyankes_nama: unitData.fasyankes_nama || null,
        fasyankes_provinsi: unitData.fasyankes_provinsi || null,
        fasyankes_kabupaten: unitData.fasyankes_kabupaten || null,
        status: unitData.status || 'Aktif',
        kondisi: unitData.kondisi || 'Baik',
        foto_url: unitData.foto_url || 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80',
        qr_generated: true,
        qr_wajib: norm.qrWajib,
        id_paket_asal: unitData.id_paket_asal || 'IMPORT-EXCEL',
      };
    });

    setUnits((prev) => [...createdUnits, ...prev]);

    // Log bulk import QR generation
    if (createdUnits.length > 0) {
      addQRLog(
        createdUnits[0].id,
        `BULK_${createdUnits.length}_UNITS`,
        'generate',
        `Import Excel massal berhasil: ${createdUnits.length} unit ditambahkan`
      );
    }

    return createdUnits;
  };

  const updateUnit = (id: string, data: Partial<UnitAlat>) => {
    setUnits((prev) =>
      prev.map((u) => (u.id === id ? { ...u, ...data } : u))
    );
  };

  const addRiwayatServis = (servisData: Omit<RiwayatServis, 'id'>) => {
    const newServis: RiwayatServis = {
      ...servisData,
      id: `srv_${Date.now()}`,
    };
    setServisList((prev) => [newServis, ...prev]);
  };

  const submitLaporan = (laporanData: {
    unit_id: string;
    unit_sn: string;
    unit_nama: string;
    unit_url_token: string;
    fasyankes_nama: string;
    nama_pelapor: string;
    kontak_pelapor: string;
    deskripsi: string;
    media_urls?: string[];
  }): LaporanPublik => {
    const createdAt = new Date().toISOString();
    // SLA 1x24h
    const slaDue = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString();

    const newLaporan: LaporanPublik = {
      ...laporanData,
      id: `lap_${Date.now()}`,
      status_moderasi: 'disetujui', // Auto approved, directly displayed
      status: 'Baru',
      created_at: createdAt,
      sla_due_at: slaDue,
    };

    setLaporanList((prev) => [newLaporan, ...prev]);

    // Also record event in riwayat_servis
    addRiwayatServis({
      unit_id: laporanData.unit_id,
      tanggal: createdAt,
      jenis: 'kerusakan',
      deskripsi: `[Laporan Kerusakan Publik] ${laporanData.deskripsi}`,
      teknisi_nama: 'Pelapor Publik',
      sumber: 'publik',
    });

    return newLaporan;
  };

  const moderateLaporan = (id: string, status_moderasi: ModerasiStatus) => {
    setLaporanList((prev) =>
      prev.map((lap) => (lap.id === id ? { ...lap, status_moderasi } : lap))
    );
  };

  const assignAndProcessLaporan = (id: string, teknisiId: string, teknisiNama: string) => {
    const now = new Date().toISOString();
    setLaporanList((prev) =>
      prev.map((lap) => {
        if (lap.id === id) {
          // Update unit condition to "Dalam Perbaikan"
          updateUnit(lap.unit_id, { kondisi: 'Dalam Perbaikan' });
          return {
            ...lap,
            status: 'Diproses',
            ditangani_oleh: teknisiId,
            teknisi_nama: teknisiNama,
            assigned_at: now,
          };
        }
        return lap;
      })
    );
  };

  const closeLaporan = (id: string, dokumenPenutup: string, tindakanPerbaikan: string) => {
    const target = laporanList.find((l) => l.id === id);
    if (!target) return;

    setLaporanList((prev) =>
      prev.map((lap) =>
        lap.id === id
          ? {
              ...lap,
              status: 'Closed',
              dokumen_penutup: dokumenPenutup,
            }
          : lap
      )
    );

    // Update unit condition back to "Baik"
    updateUnit(target.unit_id, { kondisi: 'Baik' });

    // Record servicing timeline
    addRiwayatServis({
      unit_id: target.unit_id,
      tanggal: new Date().toISOString(),
      jenis: 'perbaikan',
      deskripsi: `[Perbaikan Selesai] ${tindakanPerbaikan}`,
      tindakan_perbaikan: `Dokumen Penutup: ${dokumenPenutup}`,
      teknisi_nama: currentProfile.nama,
      sumber: 'internal',
    });
  };

  const addQRLog = (
    unitId: string,
    unitSn: string,
    aksi: 'generate' | 'print' | 'bulk_print' | 'reprint',
    catatan?: string
  ) => {
    const newLog: QRLog = {
      id: `qrl_${Date.now()}`,
      unit_id: unitId,
      unit_sn: unitSn,
      aksi,
      user_nama: currentProfile.nama,
      timestamp: new Date().toISOString(),
      catatan,
    };
    setQrLogs((prev) => [newLog, ...prev]);
  };

  const assignFasyankesLocation = (unitId: string, fasyankesId: string) => {
    const fas = fasyankesList.find((f) => f.id === fasyankesId);
    if (!fas) return;

    updateUnit(unitId, {
      fasyankes_id: fas.id,
      fasyankes_nama: fas.nama,
      fasyankes_provinsi: fas.provinsi,
      fasyankes_kabupaten: fas.kabupaten_kota,
    });
  };

  const addFasyankes = (data: Omit<Fasyankes, 'id'>): Fasyankes => {
    const newFas: Fasyankes = {
      ...data,
      id: `fas_man_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    };
    setFasyankesList((prev) => [newFas, ...prev]);
    return newFas;
  };

  const triggerScraperSync = async (target: 'all' | 'satusehat' | 'farmalkes' = 'all') => {
    try {
      const res = await fetch('/api/scraper/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target }),
      });
      const data = await res.json();
      const now = new Date().toISOString();

      setFasyankesList((prev) => {
        const existingCodes = new Set(prev.map((f) => f.kode_satusehat).filter(Boolean));
        const existingNames = new Set(prev.map((f) => f.nama.toLowerCase()));

        const newEntries: Fasyankes[] = [];

        if (target === 'all' || target === 'satusehat') {
          satusehatRef.forEach((ref) => {
            if (!existingCodes.has(ref.kode_fasyankes) && !existingNames.has(ref.nama_fasyankes.toLowerCase())) {
              newEntries.push({
                id: `fas_sat_${ref.id}`,
                nama: ref.nama_fasyankes,
                tipe: ref.tipe_fasyankes.includes('Puskesmas') ? 'Puskesmas' : 'RSUD',
                alamat: ref.alamat,
                provinsi: ref.provinsi,
                kabupaten_kota: ref.kabupaten_kota,
                lat: ref.lat,
                lng: ref.lng,
                kode_satusehat: ref.kode_fasyankes,
              });
              existingCodes.add(ref.kode_fasyankes);
              existingNames.add(ref.nama_fasyankes.toLowerCase());
            }
          });
        }

        if (target === 'all' || target === 'farmalkes') {
          farmalkesRef.forEach((ref) => {
            if (!existingNames.has(ref.nama_dinkes.toLowerCase())) {
              newEntries.push({
                id: `fas_far_${ref.id}`,
                nama: ref.nama_dinkes,
                tipe: 'Dinkes',
                alamat: ref.alamat_dinkes,
                provinsi: ref.provinsi,
                kabupaten_kota: ref.kabupaten_kota,
                lat: -0.8911,
                lng: 119.8821,
                telepon: ref.telp_dinkes,
                email: ref.email_dinkes,
              });
              existingNames.add(ref.nama_dinkes.toLowerCase());
            }
          });
        }

        return [...prev, ...newEntries];
      });

      setScraperStatus((prev) => ({
        ...prev,
        status: 'healthy',
        lastMessage: data.message || 'Proses sinkronisasi data faskes berhasil.',
        satusehatLastSync: target === 'farmalkes' ? prev.satusehatLastSync : now,
        farmalkesLastSync: target === 'satusehat' ? prev.farmalkesLastSync : now,
      }));
    } catch (err: any) {
      setScraperStatus((prev) => ({
        ...prev,
        status: 'warning',
        lastMessage: 'Gagal memanggil server sync. Menggunakan data referensi lokal (Fallback Non-blocking).',
      }));
    }
  };

  const getPMProtocolForUnit = (unit: UnitAlat): PMProtocol => {
    // 1. Try match by specific product name
    const matchName = pmProtocols.find(
      (p) => p.namaProdukMatch && unit.nama_produk.toLowerCase().includes(p.namaProdukMatch.toLowerCase())
    );
    if (matchName) return matchName;

    // 2. Try match by product category
    const matchCat = pmProtocols.find((p) => p.kategoriProduk === unit.kategori);
    if (matchCat) return matchCat;

    // 3. Fallback generic protocol
    return pmProtocols[pmProtocols.length - 1];
  };

  const addPMRecord = (recordData: Omit<PMRecord, 'id'>): PMRecord => {
    const newRecord: PMRecord = {
      ...recordData,
      id: `pm_rec_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    };
    setPmRecords((prev) => [newRecord, ...prev]);

    // Synchronize unit's PM status & condition
    setUnits((prev) =>
      prev.map((u) => {
        if (u.id === recordData.unit_id || u.sn === recordData.unit_sn) {
          return {
            ...u,
            terakhir_pm: recordData.tanggal_pm,
            jadwal_pm_berikutnya: recordData.jadwal_pm_berikutnya,
            status_pm: 'Up-to-Date',
            kondisi: recordData.hasil === 'Lulus PM' ? 'Baik' : u.kondisi,
          };
        }
        return u;
      })
    );

    // Synchronize servisList with a PM record
    const newServis: RiwayatServis = {
      id: `serv_${Date.now()}`,
      unit_id: recordData.unit_id,
      tanggal: recordData.tanggal_pm,
      jenis: 'PM',
      deskripsi: `Pelaksanaan Pemeliharaan Terencana (PM). Hasil: ${recordData.hasil}. ${recordData.catatan || ''}`,
      tindakan_perbaikan: `Pemeriksaan checklist ${recordData.checklist.filter((c) => c.passed).length}/${recordData.checklist.length} item terpenuhi.`,
      teknisi_nama: recordData.teknisi_nama,
      sumber: 'internal',
      media_urls: recordData.bukti_foto_url ? [recordData.bukti_foto_url] : undefined,
    };
    setServisList((prev) => [newServis, ...prev]);

    return newRecord;
  };

  return (
    <AppContext.Provider
      value={{
        isLoggedIn,
        login,
        logout,
        currentProfile,
        updateCurrentProfile,
        changeUserPassword,
        setCurrentRole,
        units,
        fasyankesList,
        servisList,
        laporanList,
        qrLogs,
        satusehatRef,
        farmalkesRef,
        activeFilter,
        setActiveFilter,
        scraperStatus,
        addUnit,
        bulkAddUnits,
        updateUnit,
        deleteUnit,
        productsMaster,
        addProductMaster,
        bulkAddProductsMaster,
        updateProductMaster,
        deleteProductMaster,
        addRiwayatServis,
        submitLaporan,
        moderateLaporan,
        assignAndProcessLaporan,
        closeLaporan,
        addQRLog,
        assignFasyankesLocation,
        addFasyankes,
        triggerScraperSync,
        selectedTokenForView,
        setSelectedTokenForView,
        pmRecords,
        pmProtocols,
        addPMRecord,
        getPMProtocolForUnit,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
