import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import { IndonesiaMap } from './IndonesiaMap';
import { DashboardCharts } from './DashboardCharts';
import {
  QrCode,
  ShieldAlert,
  MapPin,
  Clock,
  TrendingUp,
  Activity,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  ChevronRight,
  Database,
  Printer,
  Sparkles,
  Info,
  X,
  Boxes,
  Stethoscope,
  Syringe,
  Building2,
  ExternalLink,
  Wrench
} from 'lucide-react';

interface DashboardProps {
  setActiveTab: (tab: string) => void;
  onSelectUnitToken: (token: string) => void;
  onOpenQRStudio: (unitId?: string) => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  setActiveTab,
  onSelectUnitToken,
  onOpenQRStudio,
}) => {
  const { units, laporanList, currentProfile, getPMProtocolForUnit } = useApp();

  // Modals state for KPI interactivity
  const [isPopulasiModalOpen, setIsPopulasiModalOpen] = useState(false);
  const [isKondisiModalOpen, setIsKondisiModalOpen] = useState(false);
  useEffect(() => { console.log("[Dashboard] Mounted"); return () => console.log("[Dashboard] Unmounted"); }, []);

  // Compute PM Summary for Rincian PM
  const pmSummary = React.useMemo(() => {
    const today = new Date();
    let overdue = 0;
    let dueSoon = 0;
    let uptodate = 0;
    const urgentUnits: Array<{
      id: string;
      nama: string;
      sn: string;
      fasyankes: string;
      daysRemaining: number;
      status: 'overdue' | 'due_soon';
      token: string;
    }> = [];

    units.forEach((u) => {
      const protocol = getPMProtocolForUnit ? getPMProtocolForUnit(u) : { periodeBulan: 6 };
      let nextDue = u.jadwal_pm_berikutnya;

      if (!nextDue && u.tanggal_order) {
        const d = new Date(u.tanggal_order);
        d.setMonth(d.getMonth() + (protocol.periodeBulan || 6));
        nextDue = d.toISOString().split('T')[0];
      }

      if (nextDue) {
        const dueDate = new Date(nextDue);
        const diffTime = dueDate.getTime() - today.getTime();
        const daysRemaining = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (daysRemaining < 0) {
          overdue++;
          if (urgentUnits.length < 3) {
            urgentUnits.push({
              id: u.id,
              nama: u.nama_produk,
              sn: u.sn || u.url_token.substring(0, 10),
              fasyankes: u.fasyankes_nama || u.fasyankes_procuring || 'Fasyankes Terdaftar',
              daysRemaining: Math.abs(daysRemaining),
              status: 'overdue',
              token: u.url_token,
            });
          }
        } else if (daysRemaining <= 30) {
          dueSoon++;
          if (urgentUnits.length < 3) {
            urgentUnits.push({
              id: u.id,
              nama: u.nama_produk,
              sn: u.sn || u.url_token.substring(0, 10),
              fasyankes: u.fasyankes_nama || u.fasyankes_procuring || 'Fasyankes Terdaftar',
              daysRemaining,
              status: 'due_soon',
              token: u.url_token,
            });
          }
        } else {
          uptodate++;
        }
      } else {
        uptodate++;
      }
    });

    return { overdue, dueSoon, uptodate, urgentUnits };
  }, [units, getPMProtocolForUnit]);

  // Metrics calculations from database
  const totalWajibQR = units.filter((u) => u.qr_wajib).length;
  const totalProvinsi = React.useMemo(() => {
    const provs = new Set(units.map((u) => u.fasyankes_provinsi).filter(Boolean));
    return provs.size;
  }, [units]);

  const totalFasyankes = React.useMemo(() => {
    const fas = new Set(units.map((u) => u.fasyankes_nama).filter(Boolean));
    return fas.size;
  }, [units]);

  const kondisiBaik = units.filter((u) => u.kondisi === 'Baik').length;
  const kondisiPerbaikan = units.filter((u) => u.kondisi === 'Dalam Perbaikan').length;
  const kondisiRusak = units.filter((u) => u.kondisi === 'Rusak').length;

  const laporanBaru = laporanList.filter((l) => l.status === 'Baru');
  const laporanDiproses = laporanList.filter((l) => l.status === 'Diproses');

  const scrollToMap = () => {
    const el = document.getElementById('map-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    } else {
      setActiveTab('map');
    }
  };

  return (
    <div className="space-y-6">
      {/* Bento Hero / Welcome Card */}
      <div className="bg-indigo-600 text-white rounded-3xl p-6 sm:p-8 shadow-xl shadow-indigo-100 border border-indigo-500 relative overflow-hidden">
        <div className="absolute -right-12 -bottom-12 w-72 h-72 bg-indigo-400/30 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute left-1/2 -top-12 w-64 h-64 bg-indigo-300/20 rounded-full blur-2xl pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-2xl">
            <div className="flex items-center gap-2 mb-3">
              <span className="px-3 py-1 rounded-full bg-white/20 text-white backdrop-blur-md text-[11px] font-bold uppercase tracking-wider border border-white/20">
                {currentProfile.role} Portal
              </span>
              <span className="text-xs text-indigo-100 font-medium">| {currentProfile.wilayah}</span>
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Sistem Monitoring After-Sales IMEDIN
            </h2>
            <p className="text-sm text-indigo-100 mt-2 leading-relaxed">
              Pusat kendali populasi alat terinstall (130.939 unit terdaftar), penanganan laporan kerusakan, dan pelacakan status servis fasyankes.
            </p>
          </div>

          <div className="flex items-center gap-3 flex-wrap shrink-0">
            <button
              onClick={() => onOpenQRStudio()}
              className="flex items-center gap-2 px-5 py-3 bg-white text-indigo-700 hover:bg-slate-50 text-xs font-extrabold rounded-2xl shadow-lg transition-all hover:scale-[1.02] cursor-pointer"
            >
              <Printer className="w-4 h-4 text-indigo-600" />
              Cetak QR Label Studio
            </button>
            <button
              onClick={() => setActiveTab('pm')}
              className="flex items-center gap-2 px-5 py-3 bg-indigo-700/80 hover:bg-indigo-700 text-white text-xs font-bold rounded-2xl border border-indigo-400/40 shadow-md transition-all hover:scale-[1.02] cursor-pointer"
            >
              <FileCheck className="w-4 h-4 text-indigo-200" />
              Jadwal Pemeliharaan (PM)
            </button>
          </div>
        </div>
      </div>

      {/* Primary Bento KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Total Unit Terinstall Bento Card (Clickable to show info modal) */}
        <div
          onClick={() => setIsPopulasiModalOpen(true)}
          className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-xl hover:border-indigo-300:border-indigo-600 transition-all cursor-pointer group flex flex-col justify-between relative overflow-hidden"
        >
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-indigo-50 text-indigo-700 text-[10px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1">
            <Info className="w-3 h-3" /> Klik Info Rincian
          </div>
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-400 uppercase tracking-widest group-hover:text-indigo-600:text-indigo-400 transition-colors">
                Populasi Unit Terinstall
              </span>
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all flex items-center justify-center font-bold">
                <QrCode className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-4xl font-black text-slate-900 tracking-tight group-hover:text-indigo-700:text-indigo-400 transition-colors">
                130.939
              </span>
              <span className="text-xs font-bold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200/50">
                Terdaftar
              </span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500 font-medium">
            <span>4.935 Device</span>
            <span className="font-bold text-indigo-600 flex items-center gap-1 group-hover:translate-x-0.5 transition-transform">
              155 Infrastruktur <ChevronRight className="w-3.5 h-3.5 text-indigo-500" />
            </span>
          </div>
        </div>

        {/* Kondisi Operasional Bento Card */}
        <div
          onClick={() => setIsKondisiModalOpen(true)}
          className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-xl hover:border-emerald-300:border-emerald-600 transition-all cursor-pointer group flex flex-col justify-between relative overflow-hidden"
        >
          <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity bg-emerald-50 text-emerald-700 text-[10px] font-extrabold px-2 py-0.5 rounded-full flex items-center gap-1">
            <Info className="w-3 h-3" /> Status Real
          </div>
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-400 uppercase tracking-widest group-hover:text-emerald-600:text-emerald-400 transition-colors">
                Kondisi Operasional
              </span>
              <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-600 group-hover:text-white transition-all flex items-center justify-center font-bold">
                <CheckCircle2 className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-4xl font-black text-emerald-600 tracking-tight">
                {kondisiBaik.toLocaleString('id-ID')}
              </span>
              <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200/60 flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Baik / Operasional
              </span>
            </div>
          </div>
          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-semibold">
            <span className="text-amber-600 flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-200/50">
              <Activity className="w-3 h-3" /> {kondisiPerbaikan} Dalam Perbaikan
            </span>
            <span className="text-rose-600 flex items-center gap-1 bg-rose-50 px-2 py-0.5 rounded-full border border-rose-200/50">
              <AlertTriangle className="w-3 h-3" /> {kondisiRusak} Rusak
            </span>
          </div>
        </div>

        {/* Peta Sebaran Bento Card */}
        <div
          onClick={scrollToMap}
          className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-xl hover:border-indigo-300:border-indigo-600 transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-400 uppercase tracking-widest group-hover:text-indigo-600:text-indigo-400 transition-colors">
                Sebaran Fasyankes
              </span>
              <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white transition-all flex items-center justify-center font-bold">
                <MapPin className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-4xl font-black text-indigo-600 tracking-tight">{totalFasyankes.toLocaleString('id-ID')}</span>
              <span className="text-xs font-bold text-slate-600 bg-slate-100 px-2.5 py-0.5 rounded-full border border-slate-200">
                {totalProvinsi} Provinsi
              </span>
            </div>
          </div>
          <div className="w-full mt-4 pt-3 border-t border-slate-100 text-xs font-bold text-indigo-600 group-hover:text-indigo-700:text-indigo-300 flex items-center justify-between">
            <span>Buka Peta Sebaran</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-indigo-600" />
          </div>
        </div>

        {/* Laporan Kerusakan Bento Card */}
        <div
          onClick={() => setActiveTab('laporan')}
          className="bg-white p-6 rounded-3xl border border-slate-200/80 shadow-xs hover:shadow-xl hover:border-rose-300:border-rose-600 transition-all cursor-pointer group flex flex-col justify-between"
        >
          <div>
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold text-slate-400 uppercase tracking-widest group-hover:text-rose-600:text-rose-400 transition-colors">
                Laporan & Servis
              </span>
              <div className="w-10 h-10 rounded-2xl bg-rose-50 text-rose-600 group-hover:bg-rose-600 group-hover:text-white transition-all flex items-center justify-center font-bold">
                <ShieldAlert className="w-5 h-5" />
              </div>
            </div>
            <div className="mt-4 flex items-baseline gap-2">
              <span className="text-4xl font-black text-slate-900 tracking-tight">{laporanBaru.length + laporanDiproses.length}</span>
              <span className="text-xs font-bold text-rose-700 bg-rose-50 px-2.5 py-0.5 rounded-full border border-rose-200">
                {laporanBaru.length} Laporan Baru
              </span>
            </div>
          </div>
          <div className="w-full mt-4 pt-3 border-t border-slate-100 text-xs font-bold text-indigo-600 group-hover:text-indigo-700:text-indigo-300 flex items-center justify-between">
            <span>Kelola Laporan Servis</span>
            <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform text-indigo-600" />
          </div>
        </div>
      </div>

      {/* Historical Order Breakdown Dark Bento Card */}
      <div className="bg-slate-900 text-white p-6 sm:p-8 rounded-3xl border border-slate-800 shadow-xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 text-indigo-400 text-xs font-extrabold uppercase tracking-widest mb-1">
              <Database className="w-4 h-4" />
              Statistik Populasi Produk
            </div>
            <h3 className="text-lg font-extrabold text-white">
              Ringkasan Populasi Katalogo Database IMEDIN
            </h3>
            <p className="text-xs text-slate-400 mt-1 max-w-xl">
              Distribusi terintegrasi 130.939 total unit terdaftar (Device, Instrumen/Kit, Konsumabel, dan Infrastruktur) di seluruh fasyankes Indonesia.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="bg-slate-800/90 p-3.5 rounded-2xl border border-slate-700/80 hover:border-indigo-500/50 transition-colors">
              <span className="block text-base font-black text-indigo-400">4.935</span>
              <span className="text-[11px] text-slate-300 font-medium">Medical Device</span>
            </div>
            <div className="bg-slate-800/90 p-3.5 rounded-2xl border border-slate-700/80 hover:border-amber-500/50 transition-colors">
              <span className="block text-base font-black text-amber-400">15.027</span>
              <span className="text-[11px] text-slate-300 font-medium">Instrumen / Kit</span>
            </div>
            <div className="bg-slate-800/90 p-3.5 rounded-2xl border border-slate-700/80 hover:border-emerald-500/50 transition-colors">
              <span className="block text-base font-black text-emerald-400">110.822</span>
              <span className="text-[11px] text-slate-300 font-medium">Konsumabel</span>
            </div>
            <div className="bg-slate-800/90 p-3.5 rounded-2xl border border-slate-700/80 hover:border-purple-500/50 transition-colors">
              <span className="block text-base font-black text-purple-400">155</span>
              <span className="text-[11px] text-slate-300 font-medium">Infrastruktur / Lainnya</span>
            </div>
          </div>
        </div>
      </div>

      {/* Recharts Interactive Visualizations */}
      <DashboardCharts units={units} laporanList={laporanList} />

      {/* Peta Sebaran Fasyankes & Populasi Terinstall */}
      <div id="map-section">
        <IndonesiaMap onSelectUnitToken={onSelectUnitToken} />
      </div>

      {/* Actionable Sections Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Rincian PM Column (Now Main Column - Left) */}
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-slate-100 gap-3">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-indigo-50 text-indigo-600 rounded-2xl shrink-0">
                <Wrench className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-extrabold text-slate-900 text-lg">
                    Rincian PM (Pemeliharaan Terencana)
                  </h3>
                  <span className="text-[10px] font-extrabold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-full border border-indigo-200/60">
                    Kemenkes RI
                  </span>
                </div>
                <p className="text-xs text-slate-500 font-medium mt-0.5">
                  Status Kesiapan & Jadwal Kalibrasi/Maintenance Berkala
                </p>
              </div>
            </div>
            <button
              onClick={() => setActiveTab('pm')}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-xl transition-all shadow-xs flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <FileCheck className="w-4 h-4 text-indigo-200" />
              Kelola Form PM →
            </button>
          </div>

          {/* PM Status Summary Grid */}
          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-4 bg-rose-50/80 border border-rose-200/70 rounded-2xl">
              <div className="text-3xl font-black text-rose-600">{pmSummary.overdue}</div>
              <div className="text-xs font-bold text-rose-900 mt-1">Jatuh Tempo</div>
              <span className="inline-block mt-1 text-[10px] font-extrabold text-rose-700 bg-rose-100 px-2 py-0.5 rounded-full">
                Perlu Inspeksi
              </span>
            </div>

            <div className="p-4 bg-amber-50/80 border border-amber-200/70 rounded-2xl">
              <div className="text-3xl font-black text-amber-600">{pmSummary.dueSoon}</div>
              <div className="text-xs font-bold text-amber-900 mt-1">Mendekati PM</div>
              <span className="inline-block mt-1 text-[10px] font-extrabold text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                &le; 30 Hari
              </span>
            </div>

            <div className="p-4 bg-emerald-50/80 border border-emerald-200/70 rounded-2xl">
              <div className="text-3xl font-black text-emerald-600">{pmSummary.uptodate}</div>
              <div className="text-xs font-bold text-emerald-900 mt-1">Terjadwal Baik</div>
              <span className="inline-block mt-1 text-[10px] font-extrabold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                Up to Date
              </span>
            </div>
          </div>

          {/* Urgent PM Units List */}
          {pmSummary.urgentUnits.length > 0 && (
            <div className="space-y-2.5 pt-2 border-t border-slate-100">
              <div className="text-xs font-bold text-slate-700 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <ShieldAlert className="w-4 h-4 text-rose-500" />
                  Unit Memerlukan Tindakan Segera:
                </span>
                <span className="text-[11px] text-indigo-600 font-semibold">{pmSummary.urgentUnits.length} Unit Urgent</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {pmSummary.urgentUnits.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => {
                      onSelectUnitToken(item.token);
                    }}
                    className="p-3 bg-slate-50 hover:bg-slate-100/90 rounded-2xl border border-slate-200/80 flex items-center justify-between text-xs cursor-pointer transition-all"
                  >
                    <div className="truncate pr-2 space-y-0.5">
                      <div className="font-bold text-slate-800 truncate">{item.nama}</div>
                      <div className="text-[10px] text-slate-500 truncate">{item.fasyankes}</div>
                    </div>
                    <span
                      className={`shrink-0 text-[10px] font-extrabold px-2.5 py-1 rounded-full ${
                        item.status === 'overdue'
                          ? 'bg-rose-100 text-rose-700 border border-rose-200'
                          : 'bg-amber-100 text-amber-800 border border-amber-200'
                      }`}
                    >
                      {item.status === 'overdue' ? `Lewat ${item.daysRemaining} hr` : `${item.daysRemaining} hr lagi`}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Active Damage Reports & Tools Column (Right Column) */}
        <div className="space-y-6">
          {/* Active Damage Reports Box */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
                  <ShieldAlert className="w-4 h-4 text-indigo-600" />
                  Antrian Laporan Kerusakan
                </h3>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Monitoring laporan masuk & penugasan teknisi
                </p>
              </div>
              <button
                onClick={() => setActiveTab('laporan')}
                className="text-[11px] font-bold text-indigo-600 hover:text-indigo-700 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-100"
              >
                Lihat Semua →
              </button>
            </div>

            <div className="space-y-3">
              {laporanList.length === 0 ? (
                <p className="text-xs text-slate-400 text-center py-6">Tidak ada laporan kerusakan aktif.</p>
              ) : (
                laporanList.map((lap) => {
                  return (
                    <div
                      key={lap.id}
                      className="p-3.5 rounded-2xl border border-slate-200/80 hover:border-indigo-300 transition-all bg-slate-50/50 space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className="font-bold text-slate-900 text-xs leading-snug">{lap.unit_nama}</span>
                        <span
                          className={`shrink-0 text-[9px] font-bold px-2 py-0.5 rounded-full ${
                            lap.status === 'Baru'
                              ? 'bg-rose-100 text-rose-700 border border-rose-200'
                              : lap.status === 'Diproses'
                              ? 'bg-amber-100 text-amber-800 border border-amber-200'
                              : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                          }`}
                        >
                          {lap.status}
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-600 line-clamp-2">{lap.deskripsi}</p>

                      <div className="text-[10px] text-slate-500 space-y-0.5">
                        <div>Pelapor: <strong className="text-slate-800 font-semibold">{lap.nama_pelapor}</strong></div>
                        <div className="truncate">{lap.fasyankes_nama}</div>
                        <div>Teknisi: <strong className="text-slate-800 font-semibold">{lap.teknisi_nama || 'Belum Ditugaskan'}</strong></div>
                      </div>

                      <div className="flex items-center justify-between pt-2 border-t border-slate-200/60">
                        <span className="text-[10px] font-mono text-slate-400">
                          {new Date(lap.created_at).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                          })}
                        </span>
                        <button
                          onClick={() => {
                            onSelectUnitToken(lap.unit_url_token);
                          }}
                          className="px-3 py-1 bg-slate-900 hover:bg-slate-800 text-white text-[11px] font-bold rounded-lg transition-all shadow-xs cursor-pointer"
                        >
                          Lihat Unit
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Quick Print QR Label Box */}
          <div className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-xs space-y-3">
            <h4 className="font-extrabold text-slate-900 text-base flex items-center gap-2">
              <QrCode className="w-5 h-5 text-indigo-600" />
              Cetak Ulang Label QR (Audit Log)
            </h4>
            <p className="text-xs text-slate-500 leading-relaxed">
              Setiap kali cetak ulang label QR (reprint), sistem mewajibkan pengisian alasan yang dicatat di audit log.
            </p>
            <button
              onClick={() => onOpenQRStudio()}
              className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-2xl transition-all shadow-md shadow-indigo-100 flex items-center justify-center gap-2 mt-2 cursor-pointer"
            >
              <Printer className="w-4 h-4" />
              Buka Studio Cetak QR
            </button>
          </div>
        </div>
      </div>

      {/* POPULASI UNIT POPUP MODAL */}
      {isPopulasiModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative overflow-hidden space-y-6">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2 text-indigo-600 text-xs font-extrabold uppercase tracking-widest mb-1">
                  <Database className="w-4 h-4" /> Rincian Terverifikasi Database
                </div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  Rincian Populasi Unit IMEDIN
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Distribusi total unit terdaftar hasil sinkronisasi e-Katalog dan Purchase Order
                </p>
              </div>
              <button
                onClick={() => setIsPopulasiModalOpen(false)}
                className="p-2 rounded-2xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Total Highlight Pill */}
            <div className="bg-indigo-50/80 border border-indigo-100 p-4 rounded-2xl flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-indigo-700 uppercase tracking-wide">
                  Total Populasi Terdaftar
                </span>
                <p className="text-3xl font-black text-indigo-950 mt-0.5">
                  130.939 <span className="text-sm font-semibold text-indigo-700">Unit</span>
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-slate-700 bg-slate-100 px-3 py-1 rounded-full border border-slate-200">
                  224 Fasyankes
                </span>
                <p className="text-[11px] text-slate-500 mt-1">34 Provinsi di Indonesia</p>
              </div>
            </div>

            {/* Category Breakdown Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="p-4 rounded-2xl bg-indigo-50/50 border border-indigo-100 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-indigo-900 flex items-center gap-1.5">
                    <Stethoscope className="w-4 h-4 text-indigo-600" /> Total Medical Device
                  </span>
                </div>
                <p className="text-2xl font-black text-slate-900">4.935 <span className="text-xs font-medium text-slate-500">unit</span></p>
                <p className="text-[11px] text-slate-500">USG, Doppler, Patient Monitor, Suction Unit, Infant Warmer, DWS, BWS, Ventilator, dll.</p>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-100 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-900 flex items-center gap-1.5">
                    <Boxes className="w-4 h-4 text-amber-600" /> Total Instrumen / Kit
                  </span>
                </div>
                <p className="text-2xl font-black text-slate-900">15.027 <span className="text-xs font-medium text-slate-500">unit</span></p>
                <p className="text-[11px] text-slate-500">Bidan Kit, Partus Kit, Hecting Set, Implan Kit, IUD Kit, Posyandu Kit, SDIDTK Kit, dll.</p>
              </div>

              <div className="p-4 rounded-2xl bg-emerald-50/50 border border-emerald-100 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-emerald-900 flex items-center gap-1.5">
                    <Syringe className="w-4 h-4 text-emerald-600" /> Total Konsumabel
                  </span>
                </div>
                <p className="text-2xl font-black text-slate-900">110.822 <span className="text-xs font-medium text-slate-500">unit</span></p>
                <p className="text-[11px] text-slate-500">Syringe Luer Lock, Safety Box, Speculum, Needle, Kassa, Reagen, Rapid Strip, Pita LILA, dll.</p>
              </div>

              <div className="p-4 rounded-2xl bg-purple-50/50 border border-purple-100 space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-purple-900 flex items-center gap-1.5">
                    <Building2 className="w-4 h-4 text-purple-600" /> Infrastruktur / Lainnya
                  </span>
                </div>
                <p className="text-2xl font-black text-slate-900">155 <span className="text-xs font-medium text-slate-500">unit</span></p>
                <p className="text-[11px] text-slate-500">IPAL/WTP System, Biosafety Cabinet, Cold Chain, Storage, Bed Elektrik 3 Motor, dll.</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                onClick={() => setIsPopulasiModalOpen(false)}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-2xl transition-colors"
              >
                Tutup
              </button>
              <button
                onClick={() => {
                  setIsPopulasiModalOpen(false);
                  setActiveTab('inventory');
                }}
                className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold rounded-2xl transition-all shadow-md shadow-indigo-100 flex items-center gap-1.5"
              >
                Buka Katalog Alat Lengkap <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* KONDISI OPERASIONAL MODAL */}
      {isKondisiModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 sm:p-8 shadow-2xl border border-slate-200 relative overflow-hidden space-y-6">
            <div className="flex items-start justify-between border-b border-slate-100 pb-4">
              <div>
                <div className="flex items-center gap-2 text-emerald-600 text-xs font-extrabold uppercase tracking-widest mb-1">
                  <Activity className="w-4 h-4" /> Kesiapan Alat & Real-Time Monitoring
                </div>
                <h3 className="text-xl font-extrabold text-slate-900">
                  Status Kondisi Operasional
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Sinkronisasi langsung dari laporan penanganan teknisi & status servis
                </p>
              </div>
              <button
                onClick={() => setIsKondisiModalOpen(false)}
                className="p-2 rounded-2xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200/80 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                    <CheckCircle2 className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-emerald-950 text-sm">Operasional / Kondisi Baik</h4>
                    <p className="text-xs text-emerald-700 font-medium">Alat siap digunakan di Fasyankes</p>
                  </div>
                </div>
                <span className="text-2xl font-black text-emerald-700">{kondisiBaik}</span>
              </div>

              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200/80 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold">
                    <Activity className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-amber-950 text-sm">Dalam Perbaikan</h4>
                    <p className="text-xs text-amber-700 font-medium">Laporan kerusakan sedang ditangani teknisi</p>
                  </div>
                </div>
                <span className="text-2xl font-black text-amber-700">{kondisiPerbaikan}</span>
              </div>

              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200/80 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold">
                    <AlertTriangle className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-rose-950 text-sm">Rusak / Tidak Operasional</h4>
                    <p className="text-xs text-rose-700 font-medium">Memerlukan penggantian sparepart atau rekomendasi afkir</p>
                  </div>
                </div>
                <span className="text-2xl font-black text-rose-700">{kondisiRusak}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
              <button
                onClick={() => setIsKondisiModalOpen(false)}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-2xl transition-colors"
              >
                Tutup
              </button>
              <button
                onClick={() => {
                  setIsKondisiModalOpen(false);
                  setActiveTab('laporan');
                }}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold rounded-2xl transition-all shadow-md shadow-emerald-100 flex items-center gap-1.5"
              >
                Lihat Laporan Servis Aktif →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

