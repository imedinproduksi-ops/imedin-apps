import React, { useState, useEffect, useMemo, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useApp } from '../context/AppContext';
import { UnitAlat, KategoriProduk, KondisiAlat } from '../types';
import QRCode from 'qrcode';
import { ExcelUploadModal } from './ExcelUploadModal';
import {
  Search,
  Filter,
  Plus,
  Printer,
  QrCode,
  MapPin,
  CheckCircle2,
  AlertTriangle,
  X,
  Building2,
  ShieldAlert,
  Edit2,
  Check,
  Trash2,
  Layers,
  Package,
  Calendar,
  UserCheck,
  Download,
  ChevronLeft,
  ChevronRight,
  ChevronsLeft,
  ChevronsRight,
  RotateCcw,
  FileSpreadsheet,
  Upload,
  SearchX,
  Inbox, History, Clock, Activity, ChevronDown, ChevronUp, Wrench, MoreVertical, FileText
} from 'lucide-react';
import { ImageUploadInput } from './ImageUploadInput';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface UnitListProps {
  onSelectUnitToken: (token: string) => void;
  onOpenQRStudio: (unitId?: string) => void;
}

export const UnitList: React.FC<UnitListProps> = ({
  onSelectUnitToken,
  onOpenQRStudio,
}) => {
  const { units, addUnit, updateUnit, deleteUnit, fasyankesList, currentProfile, productsMaster, servisList } = useApp();

  const [expandedUnitId, setExpandedUnitId] = useState<string | null>(null);
  const [activeQuickAction, setActiveQuickAction] = useState<{type: 'warranty' | 'schedule', unitId: string} | null>(null);
  const [openActionMenuId, setOpenActionMenuId] = useState<string | null>(null);
  const [menuPosition, setMenuPosition] = useState<{ top: number, right: number } | null>(null);

  useEffect(() => {
    const handleGlobalClick = () => {
      setOpenActionMenuId(null);
      setMenuPosition(null);
    };
    const handleScroll = () => {
      setOpenActionMenuId(null);
      setMenuPosition(null);
    };
    window.addEventListener('click', handleGlobalClick);
    window.addEventListener('scroll', handleScroll, true); // Use capture phase for scrolling in any container
    return () => {
      window.removeEventListener('click', handleGlobalClick);
      window.removeEventListener('scroll', handleScroll, true);
    };
  }, []);

  const toggleExpandRow = (id: string, e: React.MouseEvent) => {
    // Only toggle if not clicking on action buttons or checkboxes
    if ((e.target as HTMLElement).closest('button, input[type="checkbox"], a')) return;
    setExpandedUnitId(prev => prev === id ? null : id);
  };

  useEffect(() => {
    if (openActionMenuId) {
      const menu = document.getElementById(`action-menu-${openActionMenuId}`);
      if (menu) {
        const firstItem = menu.querySelector('button');
        if (firstItem) {
          (firstItem as HTMLElement).focus();
        }
      }
    }
  }, [openActionMenuId]);

  const handleMenuKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    const menu = e.currentTarget;
    const items = Array.from(menu.querySelectorAll('button')) as HTMLButtonElement[];
    const currentIndex = items.indexOf(document.activeElement as HTMLButtonElement);
    
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIndex = (currentIndex + 1) % items.length;
      items[nextIndex]?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIndex = currentIndex <= 0 ? items.length - 1 : currentIndex - 1;
      items[prevIndex]?.focus();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      setOpenActionMenuId(null);
      // Return focus to the trigger button
      const trigger = document.getElementById(`action-trigger-${openActionMenuId}`);
      if (trigger) trigger.focus();
    }
  };

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedKondisi, setSelectedKondisi] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [selectedProvinsi, setSelectedProvinsi] = useState<string>('');
  const [showUnmappedOnly, setShowUnmappedOnly] = useState<boolean>(false);

  // Infinite Scroll state (default 50 units)
  const [displayLimit, setDisplayLimit] = useState<number>(50);
  const observerTarget = useRef<HTMLDivElement>(null);

  const [showAddModal, setShowAddModal] = useState(false);
  const [showExcelModal, setShowExcelModal] = useState(false);
  const [selectedUnitsForBulk, setSelectedUnitsForBulk] = useState<string[]>([]);
  
  // Search Suggestions State
  const RECENT_SEARCHES_KEY = 'recent_searches_units';
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);
  const searchContainerRef = useRef<HTMLDivElement>(null);

  // Load recent searches
  useEffect(() => {
    const saved = localStorage.getItem(RECENT_SEARCHES_KEY);
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved));
      } catch (e) {
        // ignore
      }
    }
  }, []);

  const addRecentSearch = (term: string) => {
    const trimmed = term.trim();
    if (!trimmed) return;
    const updated = [trimmed, ...recentSearches.filter(s => s.toLowerCase() !== trimmed.toLowerCase())].slice(0, 5);
    setRecentSearches(updated);
    localStorage.setItem(RECENT_SEARCHES_KEY, JSON.stringify(updated));
  };

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchContainerRef.current && !searchContainerRef.current.contains(e.target as Node)) {
        setShowSearchSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const searchSuggestions = useMemo(() => {
    if (!searchTerm.trim()) return [];
    
    const q = searchTerm.toLowerCase().trim();
    const matches = new Set<string>();
    
    units.forEach(u => {
      if (u.sn && u.sn.toLowerCase().includes(q)) matches.add(u.sn);
      if (u.nama_produk && u.nama_produk.toLowerCase().includes(q)) matches.add(u.nama_produk);
      if (u.fasyankes_nama && u.fasyankes_nama.toLowerCase().includes(q)) matches.add(u.fasyankes_nama);
      if (u.id_paket_asal && u.id_paket_asal.toLowerCase().includes(q)) matches.add(u.id_paket_asal);
    });
    
    return Array.from(matches).slice(0, 5);
  }, [searchTerm, units]);

  // QR Modal State & Custom Sizing
  const [qrModalUnit, setQrModalUnit] = useState<UnitAlat | null>(null);
  const [customQrPx, setCustomQrPx] = useState<number>(250);
  const [qrDataUrl, setQrDataUrl] = useState<string>('');

  // Full Unit Edit Modal State
  const [editingUnit, setEditingUnit] = useState<UnitAlat | null>(null);

  // Bulk Action Modal State
  const [showBulkActionModal, setShowBulkActionModal] = useState<'status' | 'location' | null>(null);
  const [bulkStatus, setBulkStatus] = useState<'Aktif' | 'Non-aktif'>('Aktif');
  const [bulkKondisi, setBulkKondisi] = useState<KondisiAlat>('Baik');
  const [bulkFasyankesId, setBulkFasyankesId] = useState<string>('');

  // Lock body scroll when any modal is open
  useEffect(() => {
    if (showAddModal || editingUnit || qrModalUnit || showExcelModal || showBulkActionModal) {
      document.body.style.overflow = 'hidden';
      return () => {
        document.body.style.overflow = '';
      };
    }
  }, [showAddModal, editingUnit, qrModalUnit, showExcelModal]);

  const [editNamaProduk, setEditNamaProduk] = useState('');
  const [editSn, setEditSn] = useState('');
  const [editKategori, setEditKategori] = useState<KategoriProduk>('Device');
  const [editProcuring, setEditProcuring] = useState('');
  const [editMarketing, setEditMarketing] = useState('');
  const [editIdPaket, setEditIdPaket] = useState('');
  const [editKondisi, setEditKondisi] = useState<KondisiAlat>('Baik');
  const [editStatus, setEditStatus] = useState<'Aktif' | 'Non-aktif'>('Aktif');
  const [editTahun, setEditTahun] = useState<number>(2026);
  const [editFotoUrl, setEditFotoUrl] = useState('');
  const [editFasyankesId, setEditFasyankesId] = useState<string>('');

  // Add form state
  const [newProductName, setNewProductName] = useState('Pocket Fetal Doppler');
  const [newProcuring, setNewProcuring] = useState('Dinas Kesehatan Kota Palu');
  const [newFasyankesId, setNewFasyankesId] = useState('');
  const [newFotoUrl, setNewFotoUrl] = useState('');
  const [newPackageId, setNewPackageId] = useState('PAKET-2026-NEW');

  const openFullEditModal = (u: UnitAlat) => {
    setEditingUnit(u);
    setEditNamaProduk(u.nama_produk);
    setEditSn(u.sn);
    setEditKategori(u.kategori);
    setEditProcuring(u.fasyankes_procuring);
    setEditMarketing(u.marketing_pic || '');
    setEditIdPaket(u.id_paket_asal || '');
    setEditKondisi(u.kondisi);
    setEditStatus(u.status);
    setEditTahun(u.tahun_order || 2026);
    setEditFotoUrl(u.foto_url);
    setEditFasyankesId(u.fasyankes_id || '');
  };

  const handleFullEditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUnit) return;

    const targetFas = fasyankesList.find((f) => f.id === editFasyankesId);

    updateUnit(editingUnit.id, {
      nama_produk: editNamaProduk,
      sn: editSn.trim(),
      kategori: editKategori,
      fasyankes_procuring: editProcuring,
      marketing_pic: editMarketing,
      id_paket_asal: editIdPaket,
      kondisi: editKondisi,
      status: editStatus,
      tahun_order: Number(editTahun) || 2026,
      foto_url: editFotoUrl,
      fasyankes_id: targetFas ? targetFas.id : (editFasyankesId === '' ? null : editingUnit.fasyankes_id),
      fasyankes_nama: targetFas ? targetFas.nama : (editFasyankesId === '' ? null : editingUnit.fasyankes_nama),
      fasyankes_provinsi: targetFas ? targetFas.provinsi : (editFasyankesId === '' ? null : editingUnit.fasyankes_provinsi),
      fasyankes_kabupaten: targetFas ? targetFas.kabupaten_kota : (editFasyankesId === '' ? null : editingUnit.fasyankes_kabupaten),
    });

    setEditingUnit(null);
  };

  const handleBulkSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedUnitsForBulk.length === 0) return;

    if (showBulkActionModal === 'status') {
      selectedUnitsForBulk.forEach((id) => {
        updateUnit(id, {
          status: bulkStatus,
          kondisi: bulkKondisi,
        });
      });
    } else if (showBulkActionModal === 'location') {
      const targetFas = fasyankesList.find((f) => f.id === bulkFasyankesId);
      selectedUnitsForBulk.forEach((id) => {
        updateUnit(id, {
          fasyankes_id: targetFas ? targetFas.id : null,
          fasyankes_nama: targetFas ? targetFas.nama : null,
          fasyankes_provinsi: targetFas ? targetFas.provinsi : null,
          fasyankes_kabupaten: targetFas ? targetFas.kabupaten_kota : null,
        });
      });
    }

    setShowBulkActionModal(null);
    setSelectedUnitsForBulk([]);
  };

  const handleBulkDelete = () => {
    if (selectedUnitsForBulk.length === 0) return;
    if (confirm(`Anda yakin ingin menghapus ${selectedUnitsForBulk.length} unit yang dipilih secara permanen?`)) {
      selectedUnitsForBulk.forEach((id) => deleteUnit(id));
      setSelectedUnitsForBulk([]);
    }
  };

  const generateMaintenanceReport = () => {
    if (selectedUnitsForBulk.length === 0) return;
    
    const selectedUnitData = units.filter(u => selectedUnitsForBulk.includes(u.id));
    
    const doc = new jsPDF();
    
    doc.setFontSize(18);
    doc.text('Laporan Pemeliharaan Unit Alat', 14, 22);
    
    doc.setFontSize(11);
    doc.setTextColor(100);
    doc.text(`Dicetak pada: ${new Date().toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}`, 14, 30);
    doc.text(`Total Unit: ${selectedUnitData.length}`, 14, 36);
    
    const tableData = selectedUnitData.map(u => [
      u.sn,
      u.nama_produk,
      u.fasyankes_nama || 'Belum terpasang',
      u.kondisi,
      u.terakhir_pm ? new Date(u.terakhir_pm).toLocaleDateString('id-ID') : '-',
      u.jadwal_pm_berikutnya ? new Date(u.jadwal_pm_berikutnya).toLocaleDateString('id-ID') : '-',
      u.status_pm || '-'
    ]);

    autoTable(doc, {
      startY: 45,
      head: [['Serial Number', 'Nama Produk', 'Lokasi', 'Kondisi', 'Terakhir PM', 'Jadwal PM Berikutnya', 'Status PM']],
      body: tableData,
      theme: 'grid',
      headStyles: { fillColor: [79, 70, 229] }, // Indigo-600
      styles: { fontSize: 8, cellPadding: 3 },
      columnStyles: {
        0: { cellWidth: 30 },
        1: { cellWidth: 35 },
        2: { cellWidth: 35 },
        3: { cellWidth: 20 },
        4: { cellWidth: 20 },
        5: { cellWidth: 25 },
        6: { cellWidth: 25 },
      },
    });

    doc.save(`Laporan_Pemeliharaan_${new Date().toISOString().split('T')[0]}.pdf`);
  };

  // Filter logic - real-time search by Serial Number (SN), Hospital/Fasyankes Name, or Model/Product Name
  const filteredUnits = useMemo(() => {
    return units.filter((u) => {
      if (searchTerm) {
        const q = searchTerm.toLowerCase().trim();
        const matchSn = u.sn ? u.sn.toLowerCase().includes(q) : false;
        const matchToken = u.url_token ? u.url_token.toLowerCase().includes(q) : false;
        const matchName = u.nama_produk ? u.nama_produk.toLowerCase().includes(q) : false;
        const matchFas = u.fasyankes_nama ? u.fasyankes_nama.toLowerCase().includes(q) : false;
        const matchProc = u.fasyankes_procuring ? u.fasyankes_procuring.toLowerCase().includes(q) : false;
        const matchKab = u.fasyankes_kabupaten ? u.fasyankes_kabupaten.toLowerCase().includes(q) : false;
        const matchProv = u.fasyankes_provinsi ? u.fasyankes_provinsi.toLowerCase().includes(q) : false;
        const matchPaket = u.id_paket_asal ? u.id_paket_asal.toLowerCase().includes(q) : false;

        if (!matchSn && !matchToken && !matchName && !matchFas && !matchProc && !matchKab && !matchProv && !matchPaket) {
          return false;
        }
      }

      if (selectedCategory && u.kategori !== selectedCategory) return false;
      if (selectedKondisi && u.kondisi !== selectedKondisi) return false;
      if (selectedStatus && u.status !== selectedStatus) return false;
      if (selectedProvinsi && u.fasyankes_provinsi !== selectedProvinsi) return false;
      if (showUnmappedOnly && u.fasyankes_id) return false;

      return true;
    });
  }, [units, searchTerm, selectedCategory, selectedKondisi, selectedStatus, selectedProvinsi, showUnmappedOnly]);

  // Reset display limit when filters change
  useEffect(() => {
    setDisplayLimit(50);
  }, [searchTerm, selectedCategory, selectedKondisi, selectedStatus, selectedProvinsi, showUnmappedOnly]);

  // Infinite Scroll Observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setDisplayLimit((prev) => Math.min(prev + 50, filteredUnits.length));
        }
      },
      { threshold: 1.0 }
    );

    if (observerTarget.current) {
      observer.observe(observerTarget.current);
    }

    return () => {
      if (observerTarget.current) {
        observer.unobserve(observerTarget.current);
      }
    };
  }, [filteredUnits.length]);

  // Pagination calculation
  const totalUnits = filteredUnits.length;
  const displayedUnits = filteredUnits.slice(0, displayLimit);

  const isAllPageSelected =
    displayedUnits.length > 0 &&
    displayedUnits.every((u) => selectedUnitsForBulk.includes(u.id));

  const handleSelectAllPage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const pageIds = displayedUnits.map((u) => u.id);
    if (e.target.checked) {
      setSelectedUnitsForBulk((prev) => Array.from(new Set([...prev, ...pageIds])));
    } else {
      setSelectedUnitsForBulk((prev) => prev.filter((id) => !pageIds.includes(id)));
    }
  };

  const handleToggleSelectUnit = (id: string) => {
    setSelectedUnitsForBulk((prev) =>
      prev.includes(id) ? prev.filter((i) => i !== id) : [...prev, id]
    );
  };

  const handleResetFilters = () => {
    setSearchTerm('');
    setSelectedCategory('');
    setSelectedKondisi('');
    setSelectedStatus('');
    setSelectedProvinsi('');
    setShowUnmappedOnly(false);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const targetFas = fasyankesList.find((f) => f.id === newFasyankesId);

    const created = addUnit({
      nama_produk: newProductName,
      fasyankes_procuring: newProcuring,
      fasyankes_id: targetFas ? targetFas.id : null,
      fasyankes_nama: targetFas ? targetFas.nama : null,
      fasyankes_provinsi: targetFas ? targetFas.provinsi : null,
      fasyankes_kabupaten: targetFas ? targetFas.kabupaten_kota : null,
      foto_url: newFotoUrl || undefined,
      id_paket_asal: newPackageId,
    });

    setShowAddModal(false);
    onSelectUnitToken(created.url_token);
  };

  const provinces = Array.from(
    new Set(units.map((u) => u.fasyankes_provinsi).filter(Boolean) as string[])
  ).sort();

  const isFilterActive =
    searchTerm !== '' ||
    selectedCategory !== '' ||
    selectedKondisi !== '' ||
    selectedStatus !== '' ||
    selectedProvinsi !== '' ||
    showUnmappedOnly;

  return (
    <div className="space-y-6">
      {/* Header & Main Actions Bento Card */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white p-6 sm:p-8 rounded-3xl border border-slate-200/80 shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900 tracking-tight">
              Inventaris Alat Terinstall
            </h2>
            <span className="text-xs bg-indigo-50 text-indigo-700 border border-indigo-200/80 px-3 py-1 rounded-full font-extrabold shadow-2xs">
              Total {totalUnits.toLocaleString('id-ID')} Unit
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Manajemen unit terdaftar, penugasan lokasi fasyankes, dan cetak label Kode QR.
          </p>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          {['Admin', 'Teknisi'].includes(currentProfile.role) && (
            <>
              <button
                type="button"
                onClick={() => {
                  import('xlsx').then((XLSX) => {
                    const templateData = [
                      {
                        'Nama Produk / Model': 'Centrifuge CS-200 Digital',
                        'Serial Number (SN)': 'SN-2026-901',
                        'Kategori': 'Device',
                        'Nama Fasyankes / Rumah Sakit': 'RSUD Anutapura Palu',
                        'Provinsi': 'SULAWESI TENGAH',
                        'Kabupaten / Kota': 'KOTA PALU',
                        'Kondisi': 'Baik',
                        'Dinas Pengadaan': 'Dinkes Provinsi Sulawesi Tengah',
                        'Tahun Order': 2026,
                        'Batch': 'BATCH-2026-03',
                        'ID Paket Asal': 'PAKET-2026-EXCEL-01'
                      },
                      {
                        'Nama Produk / Model': 'Micropipette Variable 100-1000ul',
                        'Serial Number (SN)': 'SN-2026-902',
                        'Kategori': 'BMHP / Non-Device',
                        'Nama Fasyankes / Rumah Sakit': 'Puskesmas Kamonji',
                        'Provinsi': 'SULAWESI TENGAH',
                        'Kabupaten / Kota': 'KOTA PALU',
                        'Kondisi': 'Baik',
                        'Dinas Pengadaan': 'Dinkes Kota Palu',
                        'Tahun Order': 2026,
                        'Batch': 'BATCH-2026-03',
                        'ID Paket Asal': 'PAKET-2026-EXCEL-01'
                      }
                    ];
                    const worksheet = XLSX.utils.json_to_sheet(templateData);
                    worksheet['!cols'] = [
                      { wch: 32 }, { wch: 20 }, { wch: 18 }, { wch: 28 }, { wch: 20 },
                      { wch: 18 }, { wch: 12 }, { wch: 32 }, { wch: 12 }, { wch: 18 }, { wch: 22 }
                    ];
                    const workbook = XLSX.utils.book_new();
                    XLSX.utils.book_append_sheet(workbook, worksheet, 'Template_Import_Unit');
                    XLSX.writeFile(workbook, 'Template_Import_Unit_IMEDIN.xlsx');
                  });
                }}
                className="flex items-center gap-2 px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 text-xs font-bold rounded-2xl transition-all cursor-pointer"
                title="Download Format Template Excel Resmi"
              >
                <Download className="w-4 h-4 text-emerald-600" />
                Download Template
              </button>

              <button
                onClick={() => setShowExcelModal(true)}
                className="flex items-center gap-2 px-4.5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-2xl shadow-md shadow-emerald-100 transition-all cursor-pointer"
              >
                <FileSpreadsheet className="w-4 h-4" />
                Upload Excel
              </button>

              <button
                onClick={() => setShowAddModal(true)}
                className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-2xl shadow-md shadow-indigo-100 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Registrasi Unit Baru
              </button>
            </>
          )}
        </div>
      </div>

      {/* Filter & Search Toolbar Bento Card */}
      <div className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-6 gap-3">
          {/* Search Input Bar */}
          <div ref={searchContainerRef} className="md:col-span-2 relative flex items-center">
            <Search className="w-4 h-4 text-indigo-500 absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari SN, Nama Rumah Sakit / Fasyankes, atau Model Produk..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onFocus={() => setShowSearchSuggestions(true)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  addRecentSearch(searchTerm);
                  setShowSearchSuggestions(false);
                }
              }}
              className="w-full bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 pl-9 pr-8 py-2.5 rounded-2xl focus:outline-none focus:border-indigo-500 focus:bg-white focus:ring-2 focus:ring-indigo-100 transition-all font-medium"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm('')}
                className="absolute right-3 p-1 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-200/60 transition-colors"
                title="Hapus Pencarian"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
            
            {/* Search Suggestions Dropdown */}
            {showSearchSuggestions && (searchTerm.trim() ? searchSuggestions.length > 0 : recentSearches.length > 0) && (
              <div className="absolute top-full mt-1.5 left-0 w-full bg-white rounded-2xl shadow-xl border border-slate-200 py-2 z-50 overflow-hidden">
                {!searchTerm.trim() && recentSearches.length > 0 && (
                  <div className="px-3 pb-1.5 mb-1.5 border-b border-slate-100">
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Pencarian Terakhir</p>
                  </div>
                )}
                {!searchTerm.trim() ? (
                  recentSearches.map((term, i) => (
                    <button
                      key={i}
                      className="w-full text-left px-4 py-2 hover:bg-indigo-50/50 flex items-center gap-3 transition-colors"
                      onClick={() => {
                        setSearchTerm(term);
                        addRecentSearch(term);
                        setShowSearchSuggestions(false);
                      }}
                    >
                      <History className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="text-xs font-semibold text-slate-700 truncate">{term}</span>
                    </button>
                  ))
                ) : (
                  searchSuggestions.map((suggestion, i) => (
                    <button
                      key={i}
                      className="w-full text-left px-4 py-2.5 hover:bg-indigo-50/50 flex items-center gap-3 transition-colors"
                      onClick={() => {
                        setSearchTerm(suggestion);
                        addRecentSearch(suggestion);
                        setShowSearchSuggestions(false);
                      }}
                    >
                      <Search className="w-3.5 h-3.5 text-indigo-400 shrink-0" />
                      <span className="text-xs font-semibold text-slate-700 truncate">{suggestion}</span>
                    </button>
                  ))
                )}
              </div>
            )}
          </div>

          {/* Category Filter */}
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 rounded-2xl px-3 py-2.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="">Semua Kategori</option>
            <option value="Device">Device (Alat)</option>
            <option value="Infrastruktur/Lainnya">Infrastruktur/Lainnya</option>
            <option value="Instrumen/Kit">Instrumen/Kit</option>
            <option value="Konsumabel">Konsumabel</option>
          </select>

          {/* Status Filter */}
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 rounded-2xl px-3 py-2.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="">Semua Status</option>
            <option value="Aktif">Aktif</option>
            <option value="Non-aktif">Non-aktif</option>
          </select>

          {/* Kondisi Filter */}
          <select
            value={selectedKondisi}
            onChange={(e) => setSelectedKondisi(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 rounded-2xl px-3 py-2.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="">Semua Kondisi</option>
            <option value="Baik">Baik</option>
            <option value="Dalam Perbaikan">Dalam Perbaikan</option>
            <option value="Rusak">Rusak</option>
          </select>

          {/* Provinsi Filter */}
          <select
            value={selectedProvinsi}
            onChange={(e) => setSelectedProvinsi(e.target.value)}
            className="bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-800 rounded-2xl px-3 py-2.5 focus:outline-none focus:border-indigo-500"
          >
            <option value="">Semua Provinsi</option>
            {provinces.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>
        </div>

        {/* Quick Checkbox Toggle & Reset Button */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs pt-3 border-t border-slate-100">
          <label className="flex items-center gap-2 cursor-pointer font-semibold text-slate-700">
            <input
              type="checkbox"
              checked={showUnmappedOnly}
              onChange={(e) => setShowUnmappedOnly(e.target.checked)}
              className="rounded-md border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            Hanya tampilkan unit yang Belum Memiliki Lokasi Fasyankes
          </label>

          {isFilterActive && (
            <button
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-rose-600 bg-rose-50 hover:bg-rose-100 rounded-xl border border-rose-200/80 transition-all self-start sm:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" /> Reset Filter
            </button>
          )}
        </div>
      </div>

      {/* Inventory Data Table Bento Container */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden flex flex-col">
        {/* Table Top Stats Bar */}
        <div className="p-4 sm:px-6 bg-slate-50/80 border-b border-slate-200/80 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-4 text-xs font-medium text-slate-600">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="font-semibold text-slate-800">
              Menampilkan <strong className="text-slate-900 font-extrabold">{displayedUnits.length > 0 ? 1 : 0}</strong> - <strong className="text-slate-900 font-extrabold">{displayedUnits.length}</strong> dari <strong className="text-indigo-600 font-extrabold">{totalUnits}</strong> unit
            </span>
          </div>
        </div>

        {/* Main Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-900 text-white font-bold border-b border-slate-800">
                <th className="p-4 w-12 text-center">
                  <input
                    type="checkbox"
                    onChange={handleSelectAllPage}
                    checked={isAllPageSelected}
                    className="rounded border-slate-700 text-indigo-500 focus:ring-indigo-500 cursor-pointer"
                    title="Pilih Semua di Halaman Ini"
                  />
                </th>
                <th className="p-4">Produk & Kategori</th>
                <th className="p-4">Serial Number (SN)</th>
                <th className="p-4">Lokasi Terpasang / Dinkes</th>
                <th className="p-4 text-center">Kondisi</th>
                <th className="p-4 text-center">QR Code</th>
                <th className="p-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {displayedUnits.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-16 text-center">
                    <div className="flex flex-col items-center justify-center max-w-sm mx-auto">
                      <div className="relative mb-6">
                        <div className="absolute inset-0 bg-indigo-100/50 rounded-full blur-xl scale-150"></div>
                        <div className="relative w-20 h-20 bg-white border border-slate-100 rounded-3xl shadow-sm flex items-center justify-center">
                          {isFilterActive ? (
                            <SearchX className="w-10 h-10 text-indigo-400" />
                          ) : (
                            <Inbox className="w-10 h-10 text-indigo-400" />
                          )}
                        </div>
                      </div>
                      
                      <h3 className="font-extrabold text-slate-900 text-lg mb-2">
                        {isFilterActive ? 'Tidak ada hasil yang cocok' : 'Belum ada data unit alat'}
                      </h3>
                      
                      <p className="text-slate-500 text-sm leading-relaxed mb-8">
                        {isFilterActive 
                          ? 'Kami tidak dapat menemukan alat yang sesuai dengan pencarian atau filter Anda. Coba gunakan kata kunci lain.' 
                          : 'Saat ini belum ada data inventaris alat yang terdaftar dalam sistem. Tambahkan unit baru untuk memulai.'}
                      </p>
                      
                      {isFilterActive ? (
                        <button
                          onClick={handleResetFilters}
                          className="px-6 py-2.5 bg-indigo-50 text-indigo-700 font-bold rounded-2xl text-xs hover:bg-indigo-100 hover:scale-105 active:scale-95 transition-all shadow-sm inline-flex items-center gap-2"
                        >
                          <RotateCcw className="w-4 h-4" /> 
                          Bersihkan Semua Filter
                        </button>
                      ) : (
                        ['Admin', 'Teknisi'].includes(currentProfile.role) && (
                          <button
                            onClick={() => setShowAddModal(true)}
                            className="px-6 py-2.5 bg-indigo-600 text-white font-bold rounded-2xl text-xs hover:bg-indigo-500 hover:scale-105 active:scale-95 transition-all shadow-md shadow-indigo-200 inline-flex items-center gap-2"
                          >
                            <Plus className="w-4 h-4" /> 
                            Registrasi Unit Baru
                          </button>
                        )
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                displayedUnits.map((u) => (
                  <React.Fragment key={u.id}>
                  <tr 
                    className={`hover:bg-indigo-50/30 transition-colors cursor-pointer ${expandedUnitId === u.id ? 'bg-indigo-50/50' : ''}`}
                    onClick={(e) => toggleExpandRow(u.id, e)}
                  >
                    <td className="p-4 text-center">
                      <input
                        type="checkbox"
                        checked={selectedUnitsForBulk.includes(u.id)}
                        onChange={() => handleToggleSelectUnit(u.id)}
                        className="rounded border-slate-300 text-indigo-600 focus:ring-indigo-500 cursor-pointer"
                      />
                    </td>

                    <td className="p-4">
                      <div className="flex items-center gap-3">
                        <img
                          src={u.foto_url}
                          alt={u.nama_produk}
                          className="w-11 h-11 rounded-2xl object-cover border border-slate-200 shrink-0 bg-slate-50 shadow-2xs"
                        />
                        <div>
                          <p className="font-bold text-slate-900 text-sm leading-snug">{u.nama_produk}</p>
                          <div className="flex gap-1.5 mt-1 flex-wrap">
                            <span
                              className={`inline-block text-[10px] px-2 py-0.5 rounded-full font-bold ${
                                u.kategori === 'Device'
                                  ? 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                                  : u.kategori === 'Infrastruktur/Lainnya'
                                  ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                  : 'bg-slate-100 text-slate-700 border border-slate-200'
                              }`}
                            >
                              {u.kategori}
                            </span>
                            <span
                              className={`inline-block text-[10px] px-2 py-0.5 rounded-full font-bold ${
                                u.status === 'Aktif'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : 'bg-rose-50 text-rose-700 border border-rose-200'
                              }`}
                            >
                              {u.status}
                            </span>
                          </div>
                        </div>
                      </div>
                    </td>

                    <td className="p-4 font-mono">
                      {u.sn ? (
                        <span className="inline-block px-2.5 py-1 bg-slate-100 text-slate-800 rounded-lg text-xs font-bold border border-slate-200">
                          {u.sn}
                        </span>
                      ) : (
                        <span className="text-[11px] font-sans font-medium text-slate-400 italic">
                          - (Belum Diisi)
                        </span>
                      )}
                    </td>

                    <td className="p-4">
                      {u.fasyankes_nama ? (
                        <div>
                          <p className="font-bold text-slate-900 flex items-center gap-1.5">
                            <Building2 className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                            <span>{u.fasyankes_nama}</span>
                          </p>
                          <p className="text-[11px] text-slate-500 pl-5">
                            {u.fasyankes_kabupaten}, {u.fasyankes_provinsi}
                          </p>
                        </div>
                      ) : (
                        <div className="flex items-center gap-2 text-amber-800 bg-amber-50 p-2 rounded-xl border border-amber-200/80">
                          <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
                          <div>
                            <p className="font-bold text-[11px] leading-tight">Belum Ada Fasyankes</p>
                            <p className="text-[10px] text-amber-700">{u.fasyankes_procuring}</p>
                          </div>
                        </div>
                      )}
                    </td>

                    <td className="p-4 text-center">
                      <span
                        className={`inline-flex items-center gap-1 text-[11px] font-bold px-3 py-1 rounded-full ${
                          u.kondisi === 'Baik'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                            : u.kondisi === 'Dalam Perbaikan'
                            ? 'bg-amber-50 text-amber-800 border border-amber-200 animate-pulse'
                            : 'bg-rose-50 text-rose-800 border border-rose-200 animate-pulse'
                        }`}
                      >
                        {u.kondisi === 'Baik' && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />}
                        {u.kondisi === 'Dalam Perbaikan' && <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
                        {u.kondisi === 'Rusak' && <ShieldAlert className="w-3.5 h-3.5 text-rose-600" />}
                        {u.kondisi}
                      </span>
                    </td>

                    <td className="p-4 text-center">
                      <button
                        onClick={() => setQrModalUnit(u)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 rounded-xl text-xs font-bold border border-indigo-200/80 shadow-2xs transition-all hover:scale-105"
                        title="Klik untuk lihat QR Code & Atur Ukuran"
                      >
                        <QrCode className="w-3.5 h-3.5 text-indigo-600 shrink-0" />
                        <span>Lihat QR</span>
                      </button>
                    </td>

                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-2 relative unit-item-actions">
                        <button
                          id={`action-trigger-${u.id}`}
                          onClick={(e) => {
                            e.stopPropagation();
                            if (openActionMenuId === u.id) {
                              setOpenActionMenuId(null);
                              setMenuPosition(null);
                            } else {
                              const rect = e.currentTarget.getBoundingClientRect();
                              setMenuPosition({ top: rect.bottom + 4, right: window.innerWidth - rect.right });
                              setOpenActionMenuId(u.id);
                            }
                          }}
                          className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors"
                          title="Aksi Tambahan"
                        >
                          <MoreVertical className={`w-5 h-5 transition-transform duration-300 ${openActionMenuId === u.id ? 'rotate-180' : ''}`} />
                        </button>
                        
                        {openActionMenuId === u.id && menuPosition && createPortal(
                          <div 
                            id={`action-menu-${u.id}`}
                            onKeyDown={handleMenuKeyDown}
                            style={{ top: menuPosition.top, right: menuPosition.right }}
                            className="fixed w-48 bg-white border border-slate-200 shadow-xl rounded-2xl p-1.5 z-[9999] animate-in fade-in zoom-in-95 duration-200"
                          >
                            <button
                              onClick={(e) => { e.stopPropagation(); openFullEditModal(u); setOpenActionMenuId(null); }}
                              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 rounded-xl transition-colors text-left"
                            >
                              <Edit2 className="w-4 h-4 text-slate-400" /> Edit Data
                            </button>
                            <button
                              onClick={(e) => { e.stopPropagation(); onSelectUnitToken(u.url_token); setOpenActionMenuId(null); }}
                              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-indigo-700 hover:bg-indigo-50 rounded-xl transition-colors text-left mt-0.5"
                            >
                              <FileText className="w-4 h-4 text-indigo-400" /> Kartu Alat
                            </button>
                            {u.qr_wajib && (
                              <button
                                onClick={(e) => { e.stopPropagation(); onOpenQRStudio(u.id); setOpenActionMenuId(null); }}
                                className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 rounded-xl transition-colors text-left mt-0.5"
                              >
                                <Printer className="w-4 h-4 text-slate-400" /> Cetak QR
                              </button>
                            )}
                            <div className="h-px bg-slate-100 my-1 mx-2" />
                            <button
                              onClick={(e) => { 
                                e.stopPropagation(); 
                                setExpandedUnitId(u.id);
                                setActiveQuickAction({ type: 'schedule', unitId: u.id });
                                setOpenActionMenuId(null); 
                              }}
                              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 rounded-xl transition-colors text-left mt-0.5"
                            >
                              <Calendar className="w-4 h-4 text-indigo-500" /> Schedule Maintenance
                            </button>
                            <button
                              onClick={(e) => { 
                                e.stopPropagation(); 
                                setExpandedUnitId(u.id);
                                setActiveQuickAction({ type: 'warranty', unitId: u.id });
                                setOpenActionMenuId(null); 
                              }}
                              className="w-full flex items-center gap-2 px-3 py-2 text-xs font-bold text-slate-700 hover:bg-slate-50 rounded-xl transition-colors text-left mt-0.5"
                            >
                              <ShieldAlert className="w-4 h-4 text-amber-500" /> View Warranty Details
                            </button>
                          </div>,
                          document.body
                        )}

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleExpandRow(u.id, e);
                          }}
                          className="p-2 text-slate-500 hover:text-slate-800 hover:bg-slate-100 rounded-xl transition-colors ml-1"
                          title="Detail Cepat"
                        >
                          {expandedUnitId === u.id ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                        </button>
                      </div>
                    </td>
                  </tr>
                  {expandedUnitId === u.id && (
                    <tr className="bg-slate-50 border-b border-slate-200 shadow-inner">
                      <td colSpan={7} className="p-0">
                        <div className="px-6 py-6 border-l-4 border-indigo-500 animate-in fade-in slide-in-from-top-2 duration-200">
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Key Specs */}
                            <div className="space-y-4">
                              <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                <Activity className="w-4 h-4 text-indigo-500" /> Spesifikasi Utama
                              </h4>
                              <div className="grid grid-cols-2 gap-4 text-xs">
                                <div>
                                  <p className="text-slate-500 font-semibold mb-1">Tahun Pemesanan</p>
                                  <p className="font-bold text-slate-900">{u.tahun_order || '-'}</p>
                                </div>
                                <div>
                                  <p className="text-slate-500 font-semibold mb-1">Volume Pemesanan</p>
                                  <p className="font-bold text-slate-900">{u.volume_order || '-'}</p>
                                </div>
                                <div>
                                  <p className="text-slate-500 font-semibold mb-1">Terakhir PM</p>
                                  <p className="font-bold text-slate-900">{u.terakhir_pm ? new Date(u.terakhir_pm).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' }) : '-'}</p>
                                </div>
                                <div>
                                  <p className="text-slate-500 font-semibold mb-1">Jadwal PM Berikutnya</p>
                                  <p className="font-bold text-slate-900">{u.jadwal_pm_berikutnya ? new Date(u.jadwal_pm_berikutnya).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' }) : '-'}</p>
                                </div>
                                <div>
                                  <p className="text-slate-500 font-semibold mb-1">Dinkes/Fasyankes Procuring</p>
                                  <p className="font-bold text-slate-900">{u.fasyankes_procuring || '-'}</p>
                                </div>
                                <div>
                                  <p className="text-slate-500 font-semibold mb-1">Paket Asal</p>
                                  <p className="font-bold text-slate-900">{u.id_paket_asal || '-'}</p>
                                </div>
                              </div>
                            </div>
                            
                            {/* Maintenance Logs */}
                            <div className="space-y-4">
                              <h4 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                <Wrench className="w-4 h-4 text-indigo-500" /> Log Pemeliharaan Terakhir
                              </h4>
                              <div className="space-y-3">
                                {(() => {
                                  const logs = servisList
                                    .filter(s => s.unit_id === u.id)
                                    .sort((a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime())
                                    .slice(0, 2);
                                    
                                  if (logs.length === 0) {
                                    return (
                                      <div className="text-xs text-slate-500 bg-white p-3 rounded-xl border border-slate-200 border-dashed text-center italic">
                                        Belum ada riwayat pemeliharaan untuk unit ini.
                                      </div>
                                    );
                                  }
                                  
                                  return logs.map(log => (
                                    <div key={log.id} className="bg-white p-3 rounded-xl border border-slate-200 shadow-sm text-xs">
                                      <div className="flex items-center justify-between mb-2">
                                        <span className="font-bold text-slate-800">{new Date(log.tanggal).toLocaleDateString('id-ID', { year: 'numeric', month: 'short', day: 'numeric' })}</span>
                                        <span className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-lg font-bold text-[10px] capitalize">{log.jenis.replace('-', ' ')}</span>
                                      </div>
                                      <p className="text-slate-600 mb-2 font-medium">{log.deskripsi}</p>
                                      <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-semibold">
                                        <div className="w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                                          {log.teknisi_nama.charAt(0).toUpperCase()}
                                        </div>
                                        {log.teknisi_nama}
                                      </div>
                                    </div>
                                  ));
                                })()}
                              </div>
                            </div>
                          </div>

                          {/* Inline Action Content */}
                          {activeQuickAction?.unitId === u.id && (
                            <div className="mt-6 pt-6 border-t border-slate-200">
                              {activeQuickAction.type === 'schedule' && (
                                <div className="p-4 bg-white border border-indigo-100 rounded-xl shadow-sm animate-in fade-in zoom-in-95 duration-200">
                                  <h5 className="font-bold text-indigo-900 mb-2">Jadwalkan Pemeliharaan (PM)</h5>
                                  <p className="text-xs text-slate-600 mb-3">Pilih tanggal untuk menjadwalkan Preventive Maintenance berikutnya.</p>
                                  <div className="flex gap-2">
                                    <input type="date" className="border border-slate-300 rounded-lg px-3 py-1.5 text-xs bg-slate-50 focus:ring-1 focus:ring-indigo-500" />
                                    <button 
                                      onClick={() => {
                                        alert('Jadwal pemeliharaan berhasil disimpan (Simulasi)');
                                        setActiveQuickAction(null);
                                      }}
                                      className="bg-indigo-600 text-white px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-indigo-500 transition-colors"
                                    >
                                      Simpan Jadwal
                                    </button>
                                    <button 
                                      onClick={() => setActiveQuickAction(null)}
                                      className="bg-slate-100 text-slate-700 px-4 py-1.5 rounded-lg text-xs font-bold hover:bg-slate-200 transition-colors"
                                    >
                                      Batal
                                    </button>
                                  </div>
                                </div>
                              )}

                              {activeQuickAction.type === 'warranty' && (
                                <div className="p-4 bg-white border border-amber-100 rounded-xl shadow-sm animate-in fade-in zoom-in-95 duration-200">
                                  <h5 className="font-bold text-amber-900 mb-2">Informasi Garansi</h5>
                                  <div className="grid grid-cols-2 gap-4 text-xs">
                                    <div>
                                      <p className="text-slate-500 mb-1">Status Garansi</p>
                                      <span className="bg-emerald-100 text-emerald-800 px-2 py-0.5 rounded font-bold">Aktif</span>
                                    </div>
                                    <div>
                                      <p className="text-slate-500 mb-1">Masa Berlaku Hingga</p>
                                      <p className="font-bold text-slate-900">
                                        {new Date(new Date(u.tanggal_order).getTime() + 1000 * 60 * 60 * 24 * 365 * 2).toLocaleDateString('id-ID', { year: 'numeric', month: 'long', day: 'numeric' })}
                                      </p>
                                    </div>
                                    <div className="col-span-2">
                                      <p className="text-slate-500 mb-1">Cakupan Garansi</p>
                                      <p className="font-medium text-slate-800">Termasuk perbaikan suku cadang utama dan kalibrasi selama 2 tahun sejak tanggal instalasi.</p>
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </td>
                    </tr>
                  )}
                  </React.Fragment>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Bottom Infinite Scroll Target */}
        {displayLimit < totalUnits && (
          <div ref={observerTarget} className="p-8 text-center text-slate-500 text-xs font-semibold flex items-center justify-center gap-2">
            <div className="w-4 h-4 border-2 border-slate-300 border-t-indigo-600 rounded-full animate-spin"></div>
            Memuat data...
          </div>
        )}
      </div>

      {/* Bento Modal Add Unit */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-5 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
                <Plus className="w-5 h-5 text-indigo-600" />
                Registrasi Unit Alat IMEDIN Baru
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddSubmit} className="space-y-4 text-xs">
              <div>
                <label className="block font-bold text-slate-700 mb-1.5">
                  Nama Produk Alat Kesehatan (Katalog Master IMEDIN)
                </label>
                <select
                  value={newProductName}
                  onChange={(e) => {
                    const selectedVal = e.target.value;
                    setNewProductName(selectedVal);
                    const match = productsMaster.find((p) => p.nama === selectedVal);
                    if (match && match.foto_url) {
                      setNewFotoUrl(match.foto_url);
                    }
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs font-bold focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
                >
                  {productsMaster.map((p) => (
                    <option key={p.id} value={p.nama}>
                      {p.nama} — ({p.kategori})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1.5">
                  Procuring Entity / Instansi Pemesan (Dinkes)
                </label>
                <input
                  type="text"
                  required
                  value={newProcuring}
                  onChange={(e) => setNewProcuring(e.target.value)}
                  placeholder="misal: Dinas Kesehatan Kota Palu"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs font-medium focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1.5">
                  Lokasi Fasyankes Terpasang (Opsional - Bisa diisi nanti)
                </label>
                <select
                  value={newFasyankesId}
                  onChange={(e) => setNewFasyankesId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs font-medium focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
                >
                  <option value="">-- Belum Dipetakan (Masuk Antrian Disambiguasi) --</option>
                  {fasyankesList.map((f) => (
                    <option key={f.id} value={f.id}>
                      {f.nama} ({f.kabupaten_kota}, {f.provinsi})
                    </option>
                  ))}
                </select>
              </div>

              {/* Foto Alat using File/Preset Upload */}
              <ImageUploadInput
                label="Foto Alkes / Unit"
                value={newFotoUrl}
                onChange={(url) => setNewFotoUrl(url)}
              />

              <div>
                <label className="block font-bold text-slate-700 mb-1.5">
                  ID Paket Order / Kontrak <span className="text-slate-400 font-normal">(Opsional)</span>
                </label>
                <input
                  type="text"
                  value={newPackageId}
                  onChange={(e) => setNewPackageId(e.target.value)}
                  placeholder="misal: PAKET-2026-001 (Opsional, Boleh Kosong)"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl p-3 text-xs font-medium focus:ring-2 focus:ring-indigo-100 focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-2xl font-bold transition-all"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-2xl font-bold shadow-md shadow-indigo-100 transition-all"
                >
                  Simpan Unit Baru
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal Edit Unit Complete */}
      {editingUnit && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl space-y-5 border border-slate-200 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                  <Edit2 className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base">
                    Edit Detail Unit Alat Kesehatan
                  </h3>
                </div>
              </div>
              <button
                onClick={() => setEditingUnit(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFullEditSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="block font-bold text-slate-700 mb-1">
                    Nama Produk / Tipe Alkes (Katalog Master)
                  </label>
                  <select
                    value={productsMaster.some((p) => p.nama === editNamaProduk) ? editNamaProduk : '__custom__'}
                    onChange={(e) => {
                      const val = e.target.value;
                      if (val !== '__custom__') {
                        setEditNamaProduk(val);
                        const match = productsMaster.find((p) => p.nama === val);
                        if (match) {
                          setEditKategori(match.kategori);
                          if (match.foto_url) {
                            setEditFotoUrl(match.foto_url);
                          }
                        }
                      }
                    }}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-bold text-slate-900 focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="__custom__">-- Kustom / Variasi Nama Paket --</option>
                    {productsMaster.map((p) => (
                      <option key={p.id} value={p.nama}>
                        {p.nama} ({p.kategori})
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    value={editNamaProduk}
                    onChange={(e) => setEditNamaProduk(e.target.value)}
                    placeholder="Sesuai nama katalog atau variasi..."
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2 text-xs font-bold text-indigo-950 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Serial Number (SN)</label>
                  <input
                    type="text"
                    value={editSn}
                    onChange={(e) => setEditSn(e.target.value)}
                    placeholder="misal: IMEDIN-USG-2026-001"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-mono font-bold focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Kategori Produk</label>
                  <select
                    value={editKategori}
                    onChange={(e) => setEditKategori(e.target.value as KategoriProduk)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-medium focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Device">Device (Memiliki SN & Wajib QR)</option>
                    <option value="Instrumen/Kit">Instrumen / Kit Set</option>
                    <option value="Infrastruktur/Lainnya">Infrastruktur (WTP / IPAL / Bed)</option>
                  </select>
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Tahun Order</label>
                  <input
                    type="number"
                    value={editTahun}
                    onChange={(e) => setEditTahun(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-bold focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Instansi Pembeli (Dinkes / RS)</label>
                  <input
                    type="text"
                    required
                    value={editProcuring}
                    onChange={(e) => setEditProcuring(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-medium focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Lokasi Fasyankes Terpasang</label>
                  <select
                    value={editFasyankesId}
                    onChange={(e) => setEditFasyankesId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-medium focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">-- Belum Dipetakan (Pilih Fasyankes) --</option>
                    {fasyankesList.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.nama} ({f.kabupaten_kota}, {f.provinsi})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Marketing / PIC Sales</label>
                  <input
                    type="text"
                    value={editMarketing}
                    onChange={(e) => setEditMarketing(e.target.value)}
                    placeholder="misal: Dani / Tini / Ronal"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-medium focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    No ID Paket / Kontrak <span className="text-slate-400 font-normal">(Opsional)</span>
                  </label>
                  <input
                    type="text"
                    value={editIdPaket}
                    onChange={(e) => setEditIdPaket(e.target.value)}
                    placeholder="misal: FKS-P2301-2467894 (Boleh Kosong)"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-medium focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block font-bold text-slate-700 mb-1">Kondisi Alat</label>
                  <select
                    value={editKondisi}
                    onChange={(e) => setEditKondisi(e.target.value as KondisiAlat)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-bold focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Baik">Baik (Operasional)</option>
                    <option value="Dalam Perbaikan">Dalam Perbaikan</option>
                    <option value="Rusak">Rusak / Trouble</option>
                  </select>
                </div>
              </div>

              {/* Foto Alat using ImageUploadInput */}
              <ImageUploadInput
                label="Foto Unit Alat"
                value={editFotoUrl}
                onChange={(newUrl) => setEditFotoUrl(newUrl)}
              />

              <div className="flex items-center justify-between pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    if (confirm(`Apakah Anda yakin ingin menghapus unit "${editingUnit.nama_produk}"?`)) {
                      deleteUnit(editingUnit.id);
                      setEditingUnit(null);
                    }
                  }}
                  className="px-3.5 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold rounded-xl transition-all flex items-center gap-1 text-xs"
                >
                  <Trash2 className="w-3.5 h-3.5" /> Hapus Unit
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setEditingUnit(null)}
                    className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl transition-all"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-md shadow-indigo-100 transition-all flex items-center gap-1.5"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Simpan Perubahan
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* QR Code Interactive Preview & Custom Sizing Modal */}
      {qrModalUnit && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4 z-50 overflow-y-auto">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 shadow-2xl space-y-6 my-8 border border-slate-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2.5 bg-emerald-50 text-emerald-600 rounded-2xl border border-emerald-200/80">
                  <QrCode className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 text-base sm:text-lg tracking-tight">
                    Kode QR Unit Alat Kesehatan
                  </h3>
                  <p className="text-xs text-slate-500 font-medium">{qrModalUnit.nama_produk}</p>
                </div>
              </div>
              <button
                onClick={() => setQrModalUnit(null)}
                className="text-slate-400 hover:text-slate-600 p-2 rounded-xl hover:bg-slate-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Custom Sizing Controls */}
            <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-3 text-xs">
              <div className="flex items-center justify-between">
                <label className="font-extrabold text-slate-800 flex items-center gap-1.5">
                  <span>Atur Ukuran Gambar QR:</span>
                  <span className="text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md font-mono text-xs border border-indigo-200/80">
                    {customQrPx} × {customQrPx} px
                  </span>
                </label>
              </div>

              {/* Preset Buttons */}
              <div className="grid grid-cols-4 gap-2">
                {[
                  { label: '150px (Kecil)', size: 150 },
                  { label: '250px (Sedang)', size: 250 },
                  { label: '350px (Besar)', size: 350 },
                  { label: '500px (HD)', size: 500 },
                ].map((preset) => (
                  <button
                    key={preset.size}
                    type="button"
                    onClick={() => setCustomQrPx(preset.size)}
                    className={`py-2 px-1 rounded-xl text-[11px] font-bold transition-all border ${
                      customQrPx === preset.size
                        ? 'bg-indigo-600 text-white border-indigo-600 shadow-xs'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              {/* Slider & Number Input */}
              <div className="flex items-center gap-3 pt-1">
                <span className="text-[10px] text-slate-400 font-bold shrink-0">80px</span>
                <input
                  type="range"
                  min="80"
                  max="600"
                  step="10"
                  value={customQrPx}
                  onChange={(e) => setCustomQrPx(Number(e.target.value))}
                  className="w-full accent-indigo-600 cursor-pointer"
                />
                <span className="text-[10px] text-slate-400 font-bold shrink-0">600px</span>
                <input
                  type="number"
                  min="50"
                  max="1200"
                  value={customQrPx}
                  onChange={(e) => setCustomQrPx(Math.max(50, Math.min(1200, Number(e.target.value))))}
                  className="w-20 bg-white border border-slate-300 rounded-xl px-2 py-1 text-center font-mono font-bold text-slate-800 text-xs focus:ring-2 focus:ring-indigo-500"
                />
              </div>
            </div>

            {/* QR Code Card Display */}
            <div className="bg-slate-900 rounded-3xl p-6 text-white flex flex-col items-center justify-center space-y-4 shadow-inner border border-slate-800">
              {qrDataUrl ? (
                <div className="bg-white p-3 rounded-2xl shadow-lg border-2 border-slate-700 flex flex-col items-center max-w-full overflow-hidden">
                  <img
                    src={qrDataUrl}
                    alt={`QR Code ${qrModalUnit.nama_produk}`}
                    style={{ width: `${Math.min(customQrPx, 260)}px`, height: `${Math.min(customQrPx, 260)}px` }}
                    className="object-contain"
                  />
                  <span className="text-[10px] font-mono text-slate-500 mt-1">
                    Resolusi Gambar: {customQrPx} × {customQrPx} px
                  </span>
                </div>
              ) : (
                <div className="w-48 h-48 bg-slate-800 rounded-2xl animate-pulse flex items-center justify-center">
                  <QrCode className="w-10 h-10 text-slate-600" />
                </div>
              )}

              {/* Info Details */}
              <div className="text-center space-y-1 text-xs">
                <p className="font-extrabold text-white text-sm">{qrModalUnit.nama_produk}</p>
                <p className="font-mono text-indigo-300 text-xs">
                  SN: <strong className="text-white">{qrModalUnit.sn || '(Belum Ada Serial Number)'}</strong>
                </p>
                <p className="text-slate-400 text-[11px]">
                  Lokasi: {qrModalUnit.fasyankes_nama || qrModalUnit.fasyankes_procuring}
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2">
              <a
                href={qrDataUrl}
                download={`QR_${qrModalUnit.sn || qrModalUnit.id}_${customQrPx}px.png`}
                className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-emerald-100 transition-all"
              >
                <Download className="w-4 h-4" /> Unduh PNG
              </a>

              <button
                type="button"
                onClick={() => {
                  const id = qrModalUnit.id;
                  setQrModalUnit(null);
                  onOpenQRStudio(id);
                }}
                className="px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-100 font-bold rounded-2xl text-xs flex items-center justify-center gap-1.5 transition-all"
              >
                <Printer className="w-4 h-4 text-indigo-400" /> Cetak Studio
              </button>

              <button
                type="button"
                onClick={() => {
                  const token = qrModalUnit.url_token;
                  setQrModalUnit(null);
                  onSelectUnitToken(token);
                }}
                className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-1.5 shadow-md shadow-indigo-100 transition-all"
              >
                Kartu Alat →
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bulk Action Floating Toolbar */}
      {selectedUnitsForBulk.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 md:left-64 bg-slate-900 border-t border-slate-800 text-white p-4 shadow-2xl z-40 transform transition-transform translate-y-0 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="flex items-center justify-center w-6 h-6 rounded-full bg-indigo-500 text-[10px] font-bold">
              {selectedUnitsForBulk.length}
            </span>
            <span className="text-sm font-bold">Unit Terpilih</span>
          </div>
          
          <div className="flex items-center gap-2 overflow-x-auto">
            <button 
              onClick={() => onOpenQRStudio()}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-xs font-bold rounded-xl whitespace-nowrap transition-colors flex items-center gap-2"
            >
              <Printer className="w-4 h-4 text-indigo-400" /> Cetak Bulk QR
            </button>

            <button 
              onClick={generateMaintenanceReport}
              className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold rounded-xl whitespace-nowrap transition-colors flex items-center gap-2 shadow-md shadow-rose-900/20"
            >
              <FileText className="w-4 h-4 text-white" /> Cetak Laporan PDF
            </button>

            {['Admin', 'Teknisi'].includes(currentProfile.role) && (
              <>
                <button 
                  onClick={() => setShowBulkActionModal('status')}
                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-xs font-bold rounded-xl whitespace-nowrap transition-colors flex items-center gap-2"
                >
                  <Activity className="w-4 h-4 text-white" /> Update Status
                </button>
                
                <button 
                  onClick={() => setShowBulkActionModal('location')}
                  className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-xs font-bold rounded-xl whitespace-nowrap transition-colors flex items-center gap-2"
                >
                  <MapPin className="w-4 h-4 text-white" /> Assign Lokasi
                </button>
              </>
            )}

            {currentProfile.role === 'Admin' && (
              <button 
                onClick={handleBulkDelete}
                className="px-4 py-2 bg-red-600 hover:bg-red-500 text-white text-xs font-bold rounded-xl whitespace-nowrap transition-colors flex items-center gap-2 shadow-md shadow-red-900/20"
              >
                <Trash2 className="w-4 h-4 text-white" /> Hapus Massal
              </button>
            )}
            
            <button 
              onClick={() => setSelectedUnitsForBulk([])}
              className="p-2 ml-2 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800 transition-colors"
              title="Batal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

      {/* Bulk Action Modal */}
      {showBulkActionModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl space-y-5 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <h3 className="font-extrabold text-slate-900 text-lg flex items-center gap-2">
                {showBulkActionModal === 'status' ? (
                  <><Activity className="w-5 h-5 text-indigo-600" /> Bulk Update Status</>
                ) : (
                  <><MapPin className="w-5 h-5 text-emerald-600" /> Bulk Assign Lokasi</>
                )}
              </h3>
              <button
                onClick={() => setShowBulkActionModal(null)}
                className="p-1 text-slate-400 hover:text-rose-500 hover:bg-rose-50 transition-colors rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleBulkSubmit} className="space-y-4">
              {showBulkActionModal === 'status' && (
                <>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">Status Alat</label>
                    <select
                      value={bulkStatus}
                      onChange={(e) => setBulkStatus(e.target.value as 'Aktif' | 'Non-aktif')}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-medium focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Aktif">Aktif</option>
                      <option value="Non-aktif">Non-aktif</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">Kondisi Alat</label>
                    <select
                      value={bulkKondisi}
                      onChange={(e) => setBulkKondisi(e.target.value as KondisiAlat)}
                      className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-medium focus:ring-2 focus:ring-indigo-500"
                    >
                      <option value="Baik">Baik</option>
                      <option value="Rusak Ringan">Rusak Ringan</option>
                      <option value="Dalam Perbaikan">Dalam Perbaikan</option>
                      <option value="Rusak Berat">Rusak Berat</option>
                    </select>
                  </div>
                </>
              )}

              {showBulkActionModal === 'location' && (
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-2">Lokasi Terpasang</label>
                  <select
                    value={bulkFasyankesId}
                    onChange={(e) => setBulkFasyankesId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs font-medium focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="">-- Kosongkan Lokasi --</option>
                    {fasyankesList.map((f) => (
                      <option key={f.id} value={f.id}>
                        {f.nama} ({f.kabupaten_kota}, {f.provinsi})
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowBulkActionModal(null)}
                  className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-2xl text-xs transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-2xl text-xs flex items-center justify-center gap-2 shadow-md shadow-indigo-100 transition-all"
                >
                  <Check className="w-4 h-4" /> Update {selectedUnitsForBulk.length} Unit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Excel Data Upload Modal */}
      <ExcelUploadModal
        isOpen={showExcelModal}
        onClose={() => setShowExcelModal(false)}
      />
    </div>
  );
};
