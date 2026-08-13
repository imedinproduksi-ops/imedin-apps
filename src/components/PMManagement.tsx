import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { UnitAlat, PMRecord } from '../types';
import { PMAksekusiModal } from './PMAksekusiModal';
import { PMCertificateModal } from './PMCertificateModal';
import { DEFAULT_PM_PROTOCOLS } from '../data/pmProtocolsData';
import {
  Wrench,
  Calendar,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Clock,
  ShieldCheck,
  Building2,
  Award,
  ChevronRight,
  Plus,
  QrCode,
  FileText
} from 'lucide-react';

export const PMManagement: React.FC = () => {
  const { units, pmRecords, getPMProtocolForUnit } = useApp();

  const [activeTab, setActiveTab] = useState<'jadwal' | 'riwayat' | 'protokol'>('jadwal');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all'); // 'all', 'overdue', 'due_soon', 'uptodate'
  const [selectedKategori, setSelectedKategori] = useState<string>('all');

  const [currentPage, setCurrentPage] = useState<number>(1);
  const itemsPerPage = 10;

  const [executingUnit, setExecutingUnit] = useState<UnitAlat | null>(null);
  const [viewingCertificate, setViewingCertificate] = useState<PMRecord | null>(null);

  // Compute status for every unit dynamically
  const today = new Date().toISOString().split('T')[0];

  const processedUnits = useMemo(() => {
    return units.map((unit) => {
      const protocol = getPMProtocolForUnit(unit);
      let nextDue = unit.jadwal_pm_berikutnya;

      if (!nextDue && unit.tanggal_order) {
        const d = new Date(unit.tanggal_order);
        d.setMonth(d.getMonth() + (protocol.periodeBulan || 6));
        nextDue = d.toISOString().split('T')[0];
      } else if (!nextDue) {
        nextDue = '2026-08-30';
      }

      let statusPM: 'overdue' | 'due_soon' | 'uptodate' = 'uptodate';
      const diffDays = Math.ceil(
        (new Date(nextDue).getTime() - new Date(today).getTime()) / (1000 * 3600 * 24)
      );

      if (diffDays < 0) {
        statusPM = 'overdue';
      } else if (diffDays <= 30) {
        statusPM = 'due_soon';
      } else {
        statusPM = 'uptodate';
      }

      return {
        ...unit,
        computedNextDue: nextDue,
        computedStatusPM: statusPM,
        protocol,
      };
    });
  }, [units, today, getPMProtocolForUnit]);

  // Reset pagination to page 1 on search or filter change
  React.useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, filterStatus, selectedKategori]);

  // Counts
  const overdueCount = useMemo(() => processedUnits.filter((u) => u.computedStatusPM === 'overdue').length, [processedUnits]);
  const dueSoonCount = useMemo(() => processedUnits.filter((u) => u.computedStatusPM === 'due_soon').length, [processedUnits]);
  const uptodateCount = useMemo(() => processedUnits.filter((u) => u.computedStatusPM === 'uptodate').length, [processedUnits]);

  // Filtered List
  const filteredUnits = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return processedUnits.filter((u) => {
      const matchSearch =
        !q ||
        u.nama_produk.toLowerCase().includes(q) ||
        u.sn.toLowerCase().includes(q) ||
        (u.fasyankes_nama && u.fasyankes_nama.toLowerCase().includes(q));

      const matchStatus =
        filterStatus === 'all' || u.computedStatusPM === filterStatus;

      const matchKategori =
        selectedKategori === 'all' || u.kategori === selectedKategori;

      return matchSearch && matchStatus && matchKategori;
    });
  }, [processedUnits, searchQuery, filterStatus, selectedKategori]);

  // Paginated Slice
  const totalPages = Math.ceil(filteredUnits.length / itemsPerPage) || 1;
  const paginatedUnits = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredUnits.slice(start, start + itemsPerPage);
  }, [filteredUnits, currentPage, itemsPerPage]);

  return (
    <div className="space-y-6">
      
      {/* Header Banner */}
      <div className="bg-slate-900 text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-slate-800 relative overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="px-3 py-1 bg-indigo-500/20 text-indigo-300 border border-indigo-400/30 text-[11px] font-extrabold uppercase rounded-full tracking-wider">
                Manajemen Servis & Kalibrasi IMEDIN
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
              Pemeliharaan Terencana (Preventive Maintenance - PM)
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
              Jadwal pemeliharaan berkala otomatis disesuaikan dengan protokol teknis jenis produk (USG, Doppler, Patient Monitor, Suction, Antropometri).
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0 flex-wrap">
            <button
              onClick={() => setActiveTab('jadwal')}
              className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold transition cursor-pointer ${
                activeTab === 'jadwal'
                  ? 'bg-indigo-600 text-white shadow-lg'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Jadwal Inspeksi PM ({processedUnits.length})
            </button>
            <button
              onClick={() => setActiveTab('riwayat')}
              className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold transition cursor-pointer ${
                activeTab === 'riwayat'
                  ? 'bg-indigo-600 text-white shadow-lg'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Riwayat & Sertifikat ({pmRecords.length})
            </button>
            <button
              onClick={() => setActiveTab('protokol')}
              className={`px-4 py-2.5 rounded-2xl text-xs font-extrabold transition cursor-pointer ${
                activeTab === 'protokol'
                  ? 'bg-indigo-600 text-white shadow-lg'
                  : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
              }`}
            >
              Protokol Standar Kemenkes
            </button>
          </div>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div
          onClick={() => {
            setActiveTab('jadwal');
            setFilterStatus('overdue');
          }}
          className="bg-white p-5 rounded-2xl border border-rose-200/80 shadow-xs hover:shadow-md transition cursor-pointer flex items-center justify-between"
        >
          <div>
            <span className="text-xs font-bold text-rose-600 uppercase tracking-wider block">
              Terlambat PM (Overdue)
            </span>
            <span className="text-3xl font-black text-slate-900 mt-1 block">{overdueCount}</span>
            <span className="text-[11px] text-slate-500 font-medium">Perlu tindakan inspeksi segera</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center font-bold">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        <div
          onClick={() => {
            setActiveTab('jadwal');
            setFilterStatus('due_soon');
          }}
          className="bg-white p-5 rounded-2xl border border-amber-200/80 shadow-xs hover:shadow-md transition cursor-pointer flex items-center justify-between"
        >
          <div>
            <span className="text-xs font-bold text-amber-600 uppercase tracking-wider block">
              Jatuh Tempo Bulan Ini
            </span>
            <span className="text-3xl font-black text-slate-900 mt-1 block">{dueSoonCount}</span>
            <span className="text-[11px] text-slate-500 font-medium">Dalam kurun waktu 30 hari</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-600 flex items-center justify-center font-bold">
            <Clock className="w-6 h-6" />
          </div>
        </div>

        <div
          onClick={() => {
            setActiveTab('jadwal');
            setFilterStatus('uptodate');
          }}
          className="bg-white p-5 rounded-2xl border border-emerald-200/80 shadow-xs hover:shadow-md transition cursor-pointer flex items-center justify-between"
        >
          <div>
            <span className="text-xs font-bold text-emerald-600 uppercase tracking-wider block">
              PM Up-to-Date
            </span>
            <span className="text-3xl font-black text-slate-900 mt-1 block">{uptodateCount}</span>
            <span className="text-[11px] text-slate-500 font-medium">Status pemeliharaan terjaga</span>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center font-bold">
            <ShieldCheck className="w-6 h-6" />
          </div>
        </div>
      </div>

      {activeTab === 'jadwal' ? (
        <div className="space-y-4">
          
          {/* Controls Bar */}
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Cari alat, SN, atau Fasyankes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:ring-2 focus:ring-indigo-500 font-medium"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto flex-wrap">
              <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
                {[
                  { label: 'Semua Status', value: 'all' },
                  { label: '🔴 Overdue', value: 'overdue' },
                  { label: '🟡 Jatuh Tempo', value: 'due_soon' },
                  { label: '🟢 Up to Date', value: 'uptodate' },
                ].map((st) => (
                  <button
                    key={st.value}
                    onClick={() => setFilterStatus(st.value)}
                    className={`px-3 py-1.5 rounded-lg font-extrabold transition cursor-pointer ${
                      filterStatus === st.value
                        ? 'bg-white text-indigo-700 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>

              <select
                value={selectedKategori}
                onChange={(e) => setSelectedKategori(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 font-semibold text-slate-700"
              >
                <option value="all">Semua Kategori</option>
                <option value="Device">Device (USG, Doppler, Monitor)</option>
                <option value="Instrumen/Kit">Instrumen / Kit (Antropometri)</option>
                <option value="Infrastruktur/Lainnya">Infrastruktur / Lainnya</option>
              </select>
            </div>
          </div>

          {/* Unit List Cards */}
          <div className="flex items-center justify-between bg-slate-50 p-3 rounded-2xl border border-slate-200 text-xs text-slate-600 font-medium">
            <div>
              Menampilkan <strong className="text-slate-900">{filteredUnits.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0} - {Math.min(currentPage * itemsPerPage, filteredUnits.length)}</strong> dari <strong className="text-slate-900">{filteredUnits.length}</strong> unit alat
            </div>
            {totalPages > 1 && (
              <div className="flex items-center gap-1.5">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  &larr; Prev
                </button>
                <span className="px-3 py-1 font-extrabold text-slate-800 bg-white border border-slate-200 rounded-xl">
                  {currentPage} / {totalPages}
                </span>
                <button
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="px-3 py-1.5 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  Next &rarr;
                </button>
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {paginatedUnits.length === 0 ? (
              <div className="col-span-full bg-white p-12 rounded-3xl border border-slate-200 text-center space-y-3">
                <Wrench className="w-12 h-12 text-slate-300 mx-auto" />
                <h4 className="font-bold text-slate-800 text-base">Tidak Ada Unit Ditemukan</h4>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Coba atur ulang kata kunci pencarian atau filter status untuk menampilkan daftar unit alat.
                </p>
              </div>
            ) : (
              paginatedUnits.map((unit) => {
                const latestRecord = pmRecords.find((r) => r.unit_id === unit.id || r.unit_sn === unit.sn);

                return (
                  <div
                    key={unit.id}
                    className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs hover:shadow-lg hover:border-indigo-300 transition space-y-4 flex flex-col justify-between"
                  >
                    <div>
                      {/* Badge Header */}
                      <div className="flex items-center justify-between gap-2 mb-2">
                        <span className="px-2.5 py-0.5 rounded-md bg-slate-100 text-slate-700 font-mono font-bold text-[10px]">
                          SN: {unit.sn}
                        </span>

                        {unit.computedStatusPM === 'overdue' && (
                          <span className="px-2.5 py-0.5 bg-rose-100 text-rose-800 border border-rose-200 text-[10px] font-extrabold rounded-full flex items-center gap-1">
                            <AlertTriangle className="w-3 h-3" /> TERLAMBAT PM
                          </span>
                        )}
                        {unit.computedStatusPM === 'due_soon' && (
                          <span className="px-2.5 py-0.5 bg-amber-100 text-amber-800 border border-amber-200 text-[10px] font-extrabold rounded-full flex items-center gap-1">
                            <Clock className="w-3 h-3" /> JATUH TEMPO (30 HARI)
                          </span>
                        )}
                        {unit.computedStatusPM === 'uptodate' && (
                          <span className="px-2.5 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-200 text-[10px] font-extrabold rounded-full flex items-center gap-1">
                            <CheckCircle2 className="w-3 h-3" /> PM UP-TO-DATE
                          </span>
                        )}
                      </div>

                      {/* Product Content */}
                      <div className="flex gap-3">
                        <img
                          src={unit.foto_url || 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=300&q=80'}
                          alt={unit.nama_produk}
                          className="w-16 h-16 rounded-xl object-cover border border-slate-200 shrink-0 bg-slate-100"
                        />
                        <div>
                          <h4 className="font-extrabold text-slate-900 text-sm">{unit.nama_produk}</h4>
                          <p className="text-xs text-indigo-900 font-semibold flex items-center gap-1 mt-0.5">
                            <Building2 className="w-3.5 h-3.5 text-indigo-600" />
                            <span>{unit.fasyankes_nama || 'Fasyankes Terdaftar'}</span>
                          </p>
                          <p className="text-[11px] text-slate-500 mt-1">
                            Protokol PM: <span className="font-bold text-slate-700">{unit.protocol.namaProtokol}</span>
                          </p>
                        </div>
                      </div>

                      {/* PM Dates Grid */}
                      <div className="mt-4 grid grid-cols-2 gap-2 p-2.5 bg-slate-50 rounded-xl text-xs border border-slate-100">
                        <div>
                          <span className="text-[10px] text-slate-400 font-extrabold block uppercase">Terakhir PM:</span>
                          <span className="font-bold text-slate-800">
                            {unit.terakhir_pm || 'Belum Ada Record'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-400 font-extrabold block uppercase">PM Berikutnya:</span>
                          <span className="font-black text-indigo-700">{unit.computedNextDue}</span>
                        </div>
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="pt-3 border-t border-slate-100 flex items-center gap-2">
                      <button
                        onClick={() => setExecutingUnit(unit)}
                        className="flex-1 py-2 px-3 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-extrabold transition shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Wrench className="w-3.5 h-3.5" />
                        <span>Jalankan PM Ulang</span>
                      </button>

                      {latestRecord && (
                        <button
                          onClick={() => setViewingCertificate(latestRecord)}
                          className="py-2 px-3 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-bold transition flex items-center gap-1 cursor-pointer"
                          title="Lihat Sertifikat PM"
                        >
                          <Award className="w-3.5 h-3.5 text-amber-600" />
                          <span>Sertifikat</span>
                        </button>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs">
              <span className="text-slate-500 font-medium">Halaman <strong className="text-slate-800">{currentPage}</strong> dari <strong className="text-slate-800">{totalPages}</strong></span>
              <div className="flex items-center gap-2">
                <button
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  className="px-4 py-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  &larr; Sebelumnya
                </button>
                <button
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  className="px-4 py-2 bg-white border border-slate-200 rounded-xl font-bold text-slate-700 hover:bg-slate-100 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                >
                  Selanjutnya &rarr;
                </button>
              </div>
            </div>
          )}
        </div>
      ) : activeTab === 'riwayat' ? (
        /* History & Certificate Records Tab */
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex items-center justify-between">
            <h3 className="font-extrabold text-slate-900 text-sm">
              Riwayat Sertifikat Inspeksi PM Terbit ({pmRecords.length} Record)
            </h3>
          </div>

          <div className="space-y-3">
            {pmRecords.length === 0 ? (
              <div className="bg-white p-12 rounded-3xl border border-slate-200 text-center text-slate-500">
                Belum ada sertifikat PM yang diterbitkan.
              </div>
            ) : (
              pmRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200 shadow-xs hover:border-indigo-300 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div className="flex items-start gap-3">
                    <div className="p-3 bg-amber-100 text-amber-800 rounded-2xl shrink-0">
                      <Award className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold text-slate-900 text-sm">{rec.unit_nama}</span>
                        <span className="text-xs text-slate-400 font-mono font-bold">SN: {rec.unit_sn}</span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        {rec.fasyankes_nama} • Teknisi: <span className="font-bold">{rec.teknisi_nama}</span>
                      </p>
                      <p className="text-[11px] text-slate-400 mt-1">
                        Tanggal PM: <span className="font-semibold text-slate-700">{rec.tanggal_pm}</span> | Berlaku s/d:{' '}
                        <span className="font-bold text-indigo-600">{rec.jadwal_pm_berikutnya}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 w-full sm:w-auto shrink-0 justify-end">
                    <span className="px-3 py-1 bg-emerald-100 text-emerald-800 font-bold text-xs rounded-full border border-emerald-200">
                      {rec.hasil}
                    </span>

                    <button
                      onClick={() => setViewingCertificate(rec)}
                      className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>Cetak Sertifikat</span>
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        /* Standar & Protokol PM Kemenkes Tab */
        <div className="space-y-6">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs">
            <h3 className="font-extrabold text-slate-900 text-sm flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-indigo-600" />
              <span>Standar acuan Protokol Pemeliharaan Terencana (PM) IMEDIN Kemenkes RI</span>
            </h3>
            <p className="text-xs text-slate-500 mt-1 leading-relaxed">
              Setiap jenis alat kesehatan memiliki siklus inspeksi fisik, pengujian fungsi, kalibrasi, dan keamanan kelistrikan sesuai spesifikasi manufaktur & Permenkes RI No. 54 Tahun 2015.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {DEFAULT_PM_PROTOCOLS.map((proto) => (
              <div
                key={proto.id}
                className="bg-white p-5 rounded-2xl border border-slate-200 shadow-xs space-y-3"
              >
                <div className="flex items-start justify-between gap-2 border-b border-slate-100 pb-3">
                  <div>
                    <span className="px-2.5 py-0.5 bg-indigo-100 text-indigo-800 text-[10px] font-extrabold rounded-full uppercase tracking-wider">
                      Siklus {proto.periodeBulan} Bulan Sekali
                    </span>
                    <h4 className="font-extrabold text-slate-900 text-sm mt-1">{proto.namaProtokol}</h4>
                    <span className="text-xs text-slate-500">Kategori: {proto.kategoriProduk}</span>
                  </div>
                  <Wrench className="w-5 h-5 text-indigo-600 shrink-0 mt-1" />
                </div>

                <div className="space-y-2">
                  <span className="text-[11px] font-extrabold text-slate-400 uppercase tracking-wider block">
                    Checklist Poin Pengujian ({proto.items.length} Parameter):
                  </span>
                  <div className="space-y-1.5">
                    {proto.items.map((item) => (
                      <div
                        key={item.id}
                        className="p-2 bg-slate-50 rounded-xl border border-slate-100 flex items-start gap-2 text-xs"
                      >
                        <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold text-slate-800">{item.category}: </span>
                          <span className="text-slate-600">{item.task}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Execution Modal */}
      {executingUnit && (
        <PMAksekusiModal
          unit={executingUnit}
          onClose={() => setExecutingUnit(null)}
          onSuccess={(record) => {
            setExecutingUnit(null);
            setViewingCertificate(record);
          }}
        />
      )}

      {/* Certificate Modal */}
      {viewingCertificate && (
        <PMCertificateModal
          record={viewingCertificate}
          onClose={() => setViewingCertificate(null)}
        />
      )}

    </div>
  );
};
