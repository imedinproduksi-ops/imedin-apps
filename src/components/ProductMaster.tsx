import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { ProductMasterItem, KategoriProduk } from '../types';
import { ImageUploadInput } from './ImageUploadInput';
import { ExcelUploadModal } from './ExcelUploadModal';
import {
  Package,
  Plus,
  Search,
  Edit2,
  Trash2,
  ShieldCheck,
  CheckCircle2,
  X,
  Sparkles,
  Layers,
  Tag,
  FileText,
  FileSpreadsheet,
  Download,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

export const ProductMaster: React.FC = () => {
  const { productsMaster, addProductMaster, updateProductMaster, deleteProductMaster, units } = useApp();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedKat, setSelectedKat] = useState<string>('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(20);

  // Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [showExcelModal, setShowExcelModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<ProductMasterItem | null>(null);

  // Form State
  const [kode, setKode] = useState('');
  const [nama, setNama] = useState('');
  const [kategori, setKategori] = useState<KategoriProduk>('Device');
  const [merk, setMerk] = useState('IMEDIN');
  const [deskripsi, setDeskripsi] = useState('');
  const [spesifikasi, setSpesifikasi] = useState('');
  const [masaGaransi, setMasaGaransi] = useState(12);
  const [fotoUrl, setFotoUrl] = useState('');
  const [formError, setFormError] = useState('');

  const openAddModal = () => {
    setEditingProduct(null);
    setKode(`IMD-PROD-${Math.floor(Math.random() * 89 + 10)}`);
    setNama('');
    setKategori('Device');
    setMerk('IMEDIN');
    setDeskripsi('');
    setSpesifikasi('');
    setMasaGaransi(12);
    setFotoUrl('https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80');
    setFormError('');
    setShowAddModal(true);
  };

  const openEditModal = (prod: ProductMasterItem) => {
    setEditingProduct(prod);
    setKode(prod.kode);
    setNama(prod.nama);
    setKategori(prod.kategori);
    setMerk(prod.merk || 'IMEDIN');
    setDeskripsi(prod.deskripsi || '');
    setSpesifikasi(prod.spesifikasi || '');
    setMasaGaransi(prod.masa_garansi_bulan || 12);
    setFotoUrl(prod.foto_url || '');
    setFormError('');
    setShowAddModal(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nama.trim()) {
      setFormError('Nama Produk wajib diisi.');
      return;
    }
    if (!kode.trim()) {
      setFormError('Kode Produk wajib diisi.');
      return;
    }

    const payload = {
      kode: kode.trim().toUpperCase(),
      nama: nama.trim(),
      kategori,
      merk: merk.trim() || 'IMEDIN',
      deskripsi: deskripsi.trim(),
      spesifikasi: spesifikasi.trim(),
      masa_garansi_bulan: Number(masaGaransi) || 12,
      foto_url: fotoUrl || 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80',
      qr_wajib: kategori === 'Device' || kategori === 'Infrastruktur/Lainnya',
    };

    if (editingProduct) {
      updateProductMaster(editingProduct.id, payload);
    } else {
      addProductMaster(payload);
    }

    setShowAddModal(false);
  };

  const handleDelete = (id: string, name: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus produk "${name}" dari Master Produk?`)) {
      deleteProductMaster(id);
    }
  };

  // Filtering & Pagination
  const filteredProducts = productsMaster.filter((p) => {
    const matchQuery =
      p.nama.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.kode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (p.merk && p.merk.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchKat = !selectedKat || p.kategori === selectedKat;
    return matchQuery && matchKat;
  });

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / itemsPerPage));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = (safeCurrentPage - 1) * itemsPerPage;
  const endIndex = Math.min(startIndex + itemsPerPage, filteredProducts.length);
  const paginatedProducts = filteredProducts.slice(startIndex, endIndex);

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchQuery(e.target.value);
    setCurrentPage(1);
  };

  const handleKatChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setSelectedKat(e.target.value);
    setCurrentPage(1);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Action */}
      <div className="bg-white rounded-2xl p-6 border border-slate-200 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight">Master Katalog Produk</h1>
              <p className="text-xs text-slate-500">
                Kelola tipe alkes, model spesifikasi, masa garansi standar & referensi foto katalog IMEDIN.
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              import('xlsx').then((XLSX) => {
                const templateData = [
                  {
                    'Kode Produk': 'IMD-CENT-200',
                    'Nama Produk / Model': 'Centrifuge CS-200 Digital',
                    'Kategori': 'Device',
                    'Merk / Brand': 'IMEDIN',
                    'Masa Garansi (Bulan)': 12,
                    'Deskripsi': 'Alat pemisah spesimen laboratorium digital berkecepatan tinggi.',
                    'Spesifikasi': 'Maksimal 4000 RPM, Rotor 24 tabung x 1.5ml, Power 220V/50Hz'
                  },
                  {
                    'Kode Produk': 'IMD-MICRO-1000',
                    'Nama Produk / Model': 'Micropipette Variable 100-1000ul',
                    'Kategori': 'BMHP / Non-Device',
                    'Merk / Brand': 'IMEDIN',
                    'Masa Garansi (Bulan)': 12,
                    'Deskripsi': 'Mikropipet presisi tinggi untuk laboratorium diagnostik.',
                    'Spesifikasi': 'Volume range 100-1000 µl, Autoclavable tip cone'
                  }
                ];
                const worksheet = XLSX.utils.json_to_sheet(templateData);
                worksheet['!cols'] = [
                  { wch: 18 }, { wch: 32 }, { wch: 18 }, { wch: 15 }, { wch: 22 }, { wch: 40 }, { wch: 45 }
                ];
                const workbook = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(workbook, worksheet, 'Template_Master_Produk');
                XLSX.writeFile(workbook, 'Template_Import_Master_Produk_IMEDIN.xlsx');
              });
            }}
            className="px-3.5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-300 text-xs font-semibold rounded-xl transition flex items-center justify-center gap-2 cursor-pointer"
            title="Download Format Template Excel Master Produk"
          >
            <Download className="w-4 h-4 text-emerald-600" /> Download Template
          </button>

          <button
            onClick={() => setShowExcelModal(true)}
            className="px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <FileSpreadsheet className="w-4 h-4" /> Upload Excel
          </button>

          <button
            onClick={openAddModal}
            className="px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-xs transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Plus className="w-4 h-4" /> Tambah Produk Baru
          </button>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-col sm:flex-row gap-3 items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Cari kode, nama produk, atau merk..."
            value={searchQuery}
            onChange={handleSearchChange}
            className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-300 rounded-xl focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <select
            value={selectedKat}
            onChange={handleKatChange}
            className="w-full sm:w-48 text-xs bg-slate-50 border border-slate-300 rounded-xl p-2 font-medium text-slate-700 focus:ring-2 focus:ring-indigo-500 cursor-pointer"
          >
            <option value="">Semua Kategori ({productsMaster.length})</option>
            <option value="Device">Device (Memiliki SN & QR)</option>
            <option value="Instrumen/Kit">Instrumen / Kit Set</option>
            <option value="Infrastruktur/Lainnya">Infrastruktur / WTP / IPAL</option>
          </select>
        </div>
      </div>

      {/* Catalog Grid */}
      {paginatedProducts.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {paginatedProducts.map((prod) => {
            const registeredUnitsCount = units.filter(
              (u) => u.nama_produk.toLowerCase().includes(prod.nama.toLowerCase()) || prod.nama.toLowerCase().includes(u.nama_produk.toLowerCase())
            ).length;

            return (
              <div
                key={prod.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-xs hover:shadow-md transition overflow-hidden flex flex-col"
              >
                <div className="relative h-44 bg-slate-900 overflow-hidden group">
                  <img
                    src={prod.foto_url}
                    alt={prod.nama}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                  <div className="absolute top-2 left-2 px-2.5 py-1 bg-black/60 backdrop-blur-md rounded-lg text-white text-[10px] font-bold flex items-center gap-1">
                    <Tag className="w-3 h-3 text-indigo-400" /> {prod.kode}
                  </div>

                  <div className="absolute top-2 right-2 px-2.5 py-1 bg-indigo-600/90 text-white text-[10px] font-semibold rounded-lg shadow-xs">
                    {prod.kategori}
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-bold text-slate-900 text-sm leading-snug">{prod.nama}</h3>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-700 whitespace-nowrap">
                        {prod.merk || 'IMEDIN'}
                      </span>
                    </div>

                    {prod.spesifikasi && (
                      <p className="text-xs text-slate-600 mt-2 line-clamp-2 bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <span className="font-semibold text-slate-800">Spesifikasi:</span> {prod.spesifikasi}
                      </p>
                    )}
                  </div>

                  <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
                    <div className="flex items-center justify-between text-slate-600">
                      <span className="flex items-center gap-1 text-slate-500">
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> Garansi Standar:
                      </span>
                      <span className="font-bold text-slate-800">{prod.masa_garansi_bulan} Bulan</span>
                    </div>

                    <div className="flex items-center justify-between text-slate-600">
                      <span className="flex items-center gap-1 text-slate-500">
                        <Layers className="w-3.5 h-3.5 text-indigo-600" /> Unit Terdaftar:
                      </span>
                      <span className="font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded-full text-[11px]">
                        {registeredUnitsCount} Unit di Lapangan
                      </span>
                    </div>

                    <div className="flex items-center justify-end gap-2 pt-2">
                      <button
                        onClick={() => openEditModal(prod)}
                        className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-semibold rounded-lg transition flex items-center gap-1 cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-slate-600" /> Edit
                      </button>
                      <button
                        onClick={() => handleDelete(prod.id, prod.nama)}
                        className="px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold rounded-lg transition flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" /> Hapus
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="bg-white rounded-2xl p-12 text-center border border-slate-200 space-y-3">
          <div className="w-12 h-12 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Package className="w-6 h-6" />
          </div>
          <p className="font-bold text-slate-800 text-sm">Tidak Ada Produk Ditemukan</p>
          <p className="text-xs text-slate-500">Coba ubah kata kunci pencarian atau kategori produk Anda.</p>
        </div>
      )}

      {/* PAGINATION CONTROLS BAR */}
      {filteredProducts.length > 0 && (
        <div className="bg-white rounded-2xl p-4 border border-slate-200 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3 text-xs text-slate-600 font-medium">
            <span>
              Menampilkan <span className="font-bold text-slate-900">{startIndex + 1}</span> - <span className="font-bold text-slate-900">{endIndex}</span> dari <span className="font-bold text-indigo-600">{filteredProducts.length}</span> produk
            </span>
            <span className="hidden sm:inline text-slate-300">•</span>
            <div className="flex items-center gap-1.5">
              <span className="hidden sm:inline">Per Halaman:</span>
              <select
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="px-2 py-1 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold text-slate-800 focus:ring-2 focus:ring-indigo-500 cursor-pointer"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
            </div>
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto max-w-full">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={safeCurrentPage === 1}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent flex items-center gap-1 transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              <span className="hidden sm:inline">Sebelumnya</span>
            </button>

            <div className="flex items-center gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter((page) => page === 1 || page === totalPages || Math.abs(page - safeCurrentPage) <= 1)
                .map((page, idx, array) => {
                  const prevPage = array[idx - 1];
                  const showEllipsis = prevPage && page - prevPage > 1;

                  return (
                    <React.Fragment key={page}>
                      {showEllipsis && <span className="px-1 text-xs text-slate-400">...</span>}
                      <button
                        onClick={() => setCurrentPage(page)}
                        className={`w-8 h-8 rounded-xl text-xs font-bold transition flex items-center justify-center cursor-pointer ${
                          safeCurrentPage === page
                            ? 'bg-indigo-600 text-white shadow-xs'
                            : 'bg-slate-50 text-slate-700 hover:bg-slate-100 border border-slate-200'
                        }`}
                      >
                        {page}
                      </button>
                    </React.Fragment>
                  );
                })}
            </div>

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={safeCurrentPage === totalPages}
              className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 disabled:opacity-40 disabled:hover:bg-transparent flex items-center gap-1 transition cursor-pointer"
            >
              <span className="hidden sm:inline">Berikutnya</span>
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Modal Add / Edit Master Product */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold">
                  <Package className="w-4 h-4" />
                </div>
                <h2 className="font-bold text-slate-900 text-base">
                  {editingProduct ? 'Edit Katalog Master Produk' : 'Tambah Produk Baru ke Master Catalog'}
                </h2>
              </div>
              <button
                onClick={() => setShowAddModal(false)}
                className="p-1.5 hover:bg-slate-100 text-slate-500 rounded-lg transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {formError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl font-medium">
                {formError}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Kode Produk <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={kode}
                    onChange={(e) => setKode(e.target.value)}
                    placeholder="misal: IMD-USG-01"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 font-bold focus:ring-2 focus:ring-indigo-500 uppercase"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Kategori <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={kategori}
                    onChange={(e) => setKategori(e.target.value as KategoriProduk)}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 font-medium focus:ring-2 focus:ring-indigo-500"
                  >
                    <option value="Device">Device (Perangkat Elektronik/Medis - Wajib QR)</option>
                    <option value="Instrumen/Kit">Instrumen / Kit Set Kebidanan/Tindakan</option>
                    <option value="Infrastruktur/Lainnya">Infrastruktur (WTP / IPAL / Bed / Cabinet)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Nama Produk Lengkap <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={nama}
                  onChange={(e) => setNama(e.target.value)}
                  placeholder="misal: Accurate Antropometri Set Paket 1"
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 font-semibold focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Merk / Brand
                  </label>
                  <input
                    type="text"
                    value={merk}
                    onChange={(e) => setMerk(e.target.value)}
                    placeholder="misal: IMEDIN"
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                    Garansi Standar (Bulan)
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={60}
                    value={masaGaransi}
                    onChange={(e) => setMasaGaransi(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 font-bold focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                  Spesifikasi Ringkas (Fitur Utama)
                </label>
                <textarea
                  rows={2}
                  value={spesifikasi}
                  onChange={(e) => setSpesifikasi(e.target.value)}
                  placeholder="misal: Dual Probe, HD Display, Touchscreen, Battery backup..."
                  className="w-full bg-slate-50 border border-slate-300 rounded-xl p-2.5 text-xs text-slate-900 focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Foto Produk with File Upload Input */}
              <ImageUploadInput
                label="Foto Katalog Produk"
                value={fotoUrl}
                onChange={(newUrl) => setFotoUrl(newUrl)}
              />

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold rounded-xl shadow-sm transition flex items-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  {editingProduct ? 'Simpan Perubahan' : 'Tambahkan ke Master Produk'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Excel Modal for Product Master */}
      <ExcelUploadModal
        isOpen={showExcelModal}
        onClose={() => setShowExcelModal(false)}
        mode="product_master"
      />
    </div>
  );
};
