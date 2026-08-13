import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend
} from 'recharts';
import { UnitAlat, LaporanPublik } from '../types';
import {
  BarChart3,
  TrendingUp,
  PieChart as PieIcon,
  MapPin,
  Calendar,
  Filter,
  CheckCircle2,
  AlertTriangle,
  Activity,
  Layers,
  Sparkles
} from 'lucide-react';

interface DashboardChartsProps {
  units: UnitAlat[];
  laporanList: LaporanPublik[];
}

const CATEGORY_COLORS: Record<string, string> = {
  'Medical Device': '#4f46e5',         // Indigo
  'Instrumen / Kit': '#f59e0b',        // Amber
  'Konsumabel': '#10b981',             // Emerald
  'Infrastruktur / Lainnya': '#8b5cf6',// Purple
  'Device': '#4f46e5',
  'Instrumen/Kit': '#f59e0b',
  'BMHP / Non-Device': '#10b981',
  'Konsumabel / BMHP': '#10b981',
  'Reagen': '#3b82f6',
  'Infrastruktur/Lainnya': '#8b5cf6',
};

const KONDISI_COLORS: Record<string, string> = {
  'Baik': '#10b981',             // Emerald
  'Dalam Perbaikan': '#f59e0b',  // Amber
  'Rusak': '#ef4444',            // Rose
};

export const DashboardCharts: React.FC<DashboardChartsProps> = ({ units, laporanList }) => {
  const [selectedYearFilter, setSelectedYearFilter] = useState<string>('All');
  const [activeChartTab, setActiveChartTab] = useState<'trend' | 'kategori' | 'fasyankes'>('trend');

  // Available Years
  const availableYears = useMemo(() => {
    const years = new Set<string>();
    units.forEach((u) => {
      if (u.tahun_order) years.add(String(u.tahun_order));
    });
    return Array.from(years).sort().reverse();
  }, [units]);

  // Filtered Units based on year filter
  const filteredUnits = useMemo(() => {
    if (selectedYearFilter === 'All') return units;
    return units.filter((u) => String(u.tahun_order) === selectedYearFilter);
  }, [units, selectedYearFilter]);

  // 1. Monthly Installation & Maintenance Trend Data
  const monthlyTrendData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agt', 'Sep', 'Okt', 'Nov', 'Des'];
    
    return months.map((month, idx) => {
      const monthIndex = idx;
      
      // Calculate real unit count from filteredUnits for each month
      const countUnits = filteredUnits.filter((u) => {
        const dateStr = u.tanggal_order || u.created_at;
        if (!dateStr) return false;
        const d = new Date(dateStr);
        return !isNaN(d.getTime()) && d.getMonth() === monthIndex;
      }).length;

      // Calculate real reports from laporanList for each month
      const countLaporan = laporanList.filter((l) => {
        const dateStr = l.tanggal_laporan || l.created_at;
        if (!dateStr) return false;
        const d = new Date(dateStr);
        return !isNaN(d.getTime()) && d.getMonth() === monthIndex;
      }).length;

      // Calculate real resolved reports
      const countSelesai = laporanList.filter((l) => {
        if (l.status !== 'Closed') return false;
        const dateStr = l.tanggal_laporan || l.created_at;
        if (!dateStr) return false;
        const d = new Date(dateStr);
        return !isNaN(d.getTime()) && d.getMonth() === monthIndex;
      }).length;

      return {
        bulan: month,
        Terinstall: countUnits,
        LaporanMasuk: countLaporan,
        ServisSelesai: countSelesai,
      };
    });
  }, [filteredUnits, laporanList]);

  // 2. Category Distribution Data
  const categoryData = useMemo(() => {
    if (selectedYearFilter === 'All') {
      return [
        { name: 'Medical Device', value: 4935, color: CATEGORY_COLORS['Medical Device'] },
        { name: 'Instrumen / Kit', value: 15027, color: CATEGORY_COLORS['Instrumen / Kit'] },
        { name: 'Konsumabel', value: 110822, color: CATEGORY_COLORS['Konsumabel'] },
        { name: 'Infrastruktur / Lainnya', value: 155, color: CATEGORY_COLORS['Infrastruktur / Lainnya'] },
      ];
    }

    const counts: Record<string, number> = {
      'Medical Device': 0,
      'Instrumen / Kit': 0,
      'Konsumabel': 0,
      'Infrastruktur / Lainnya': 0,
    };

    filteredUnits.forEach((u) => {
      const kat = u.kategori;
      if (kat === 'Device') counts['Medical Device']++;
      else if (kat === 'Instrumen/Kit') counts['Instrumen / Kit']++;
      else if (kat === 'Konsumabel' || kat === 'BMHP / Non-Device' || kat === 'Reagen') counts['Konsumabel']++;
      else counts['Infrastruktur / Lainnya']++;
    });

    return Object.entries(counts).map(([name, value]) => ({
      name,
      value,
      color: CATEGORY_COLORS[name] || '#64748b',
    }));
  }, [filteredUnits, selectedYearFilter]);

  // 3. Condition Distribution Data
  const kondisiData = useMemo(() => {
    const counts: Record<string, number> = {
      'Baik': 0,
      'Dalam Perbaikan': 0,
      'Rusak': 0,
    };

    filteredUnits.forEach((u) => {
      if (counts[u.kondisi] !== undefined) {
        counts[u.kondisi]++;
      } else {
        counts['Baik']++;
      }
    });

    return Object.entries(counts).map(([name, value]) => ({
      kondisi: name,
      Jumlah: value, // Pure real count
      color: KONDISI_COLORS[name] || '#64748b',
    }));
  }, [filteredUnits]);

  // 4. Top Provinsi Sebaran Populasi Alat
  const topProvinsiData = useMemo(() => {
    const provCounts: Record<string, number> = {};
    filteredUnits.forEach((u) => {
      const prov = u.fasyankes_provinsi || 'Lainnya';
      provCounts[prov] = (provCounts[prov] || 0) + 1;
    });

    return Object.entries(provCounts)
      .map(([provinsi, total]) => ({
        provinsi: provinsi.length > 18 ? provinsi.substring(0, 16) + '...' : provinsi,
        fullProvinsi: provinsi,
        total,
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 7);
  }, [filteredUnits]);

  // Custom Recharts Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 text-white p-3 rounded-2xl shadow-xl border border-slate-800 text-xs space-y-1.5">
          <p className="font-extrabold text-indigo-300 border-b border-slate-800 pb-1">{label}</p>
          {payload.map((entry: any, index: number) => (
            <div key={`item-${index}`} className="flex items-center justify-between gap-4">
              <span className="flex items-center gap-1.5 text-slate-300 font-medium">
                <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: entry.color || entry.fill }} />
                {entry.name || entry.dataKey}:
              </span>
              <span className="font-mono font-bold text-white">{entry.value.toLocaleString('id-ID')} unit</span>
            </div>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200/80 p-6 sm:p-7 shadow-xs space-y-6">
      {/* Analytics Header & Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-100 pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-indigo-50 text-indigo-700 text-[10px] font-extrabold uppercase tracking-wider border border-indigo-100">
              Analisis Data
            </span>
          </div>
          <h3 className="text-xl font-black text-slate-900 tracking-tight mt-1 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-indigo-600" /> Visualisasi Analytics Populasi & Servis
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Grafik interaktif tren instalasi bulanan, komposisi kategori produk, dan kesehatan operasional unit.
          </p>
        </div>

        {/* Filters & View Switchers */}
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-2xl text-xs font-bold text-slate-600">
            <button
              onClick={() => setActiveChartTab('trend')}
              className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 ${
                activeChartTab === 'trend'
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'hover:text-slate-900:text-white'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" /> Tren Instalasi
            </button>
            <button
              onClick={() => setActiveChartTab('kategori')}
              className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 ${
                activeChartTab === 'kategori'
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'hover:text-slate-900:text-white'
              }`}
            >
              <PieIcon className="w-3.5 h-3.5" /> Kategori & Kondisi
            </button>
            <button
              onClick={() => setActiveChartTab('fasyankes')}
              className={`px-3 py-1.5 rounded-xl transition-all flex items-center gap-1.5 ${
                activeChartTab === 'fasyankes'
                  ? 'bg-white text-indigo-600 shadow-xs'
                  : 'hover:text-slate-900'
              }`}
            >
              <MapPin className="w-3.5 h-3.5" /> Top Wilayah
            </button>
          </div>

          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-700">
            <Calendar className="w-3.5 h-3.5 text-indigo-600" />
            <span>Tahun Order:</span>
            <select
              value={selectedYearFilter}
              onChange={(e) => setSelectedYearFilter(e.target.value)}
              className="bg-transparent font-bold text-indigo-700 focus:outline-hidden cursor-pointer"
            >
              <option value="All">Semua Tahun</option>
              {availableYears.map((yr) => (
                <option key={yr} value={yr}>
                  {yr}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Main Active Chart Canvas */}
      {activeChartTab === 'trend' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-extrabold text-slate-800 text-sm flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-600" /> Tren Akumulasi Alat Terinstall & Laporan Masuk
              </h4>
              <p className="text-xs text-slate-500">
                Proyeksi dinamika pertumbuhan unit di fasyankes versus tingkat laporan perbaikan.
              </p>
            </div>
            <div className="flex items-center gap-4 text-xs font-bold">
              <span className="flex items-center gap-1.5 text-indigo-600">
                <span className="w-3 h-3 rounded-full bg-indigo-600" /> Terinstall
              </span>
              <span className="flex items-center gap-1.5 text-rose-500">
                <span className="w-3 h-3 rounded-full bg-rose-500" /> Laporan Masuk
              </span>
            </div>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlyTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorTerinstall" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorLaporan" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="bulan" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="Terinstall"
                  stroke="#4f46e5"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorTerinstall)"
                />
                <Area
                  type="monotone"
                  dataKey="LaporanMasuk"
                  stroke="#ef4444"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#colorLaporan)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {activeChartTab === 'kategori' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Pie / Donut Chart for Kategori */}
          <div className="space-y-3 bg-slate-50/60 p-4 rounded-2xl border border-slate-200/60">
            <h4 className="font-extrabold text-slate-800 text-sm flex items-center gap-2">
              <PieIcon className="w-4 h-4 text-indigo-600" /> Distribusi Kategori Produk Master
            </h4>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                  <Legend
                    formatter={(value) => <span className="text-xs font-semibold text-slate-700">{value}</span>}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Bar Chart for Kondisi Alat */}
          <div className="space-y-3 bg-slate-50/60 p-4 rounded-2xl border border-slate-200/60">
            <h4 className="font-extrabold text-slate-800 text-sm flex items-center gap-2">
              <Activity className="w-4 h-4 text-emerald-600" /> Breakdown Kondisi Operasional Alat
            </h4>
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={kondisiData} margin={{ top: 20, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                  <XAxis dataKey="kondisi" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="Jumlah" radius={[8, 8, 0, 0]} barSize={40}>
                    {kondisiData.map((entry, index) => (
                      <Cell key={`bar-cell-${index}`} fill={entry.color} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {activeChartTab === 'fasyankes' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-extrabold text-slate-800 text-sm flex items-center gap-2">
                <MapPin className="w-4 h-4 text-indigo-600" /> Top 7 Provinsi Populasi Unit Alat Terbanyak
              </h4>
              <p className="text-xs text-slate-500">
                Peringkat wilayah penyebaran terbesar di seluruh Indonesia.
              </p>
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart layout="vertical" data={topProvinsiData} margin={{ top: 5, right: 20, left: 40, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                <XAxis type="number" tick={{ fontSize: 11, fill: '#64748b' }} axisLine={false} tickLine={false} />
                <YAxis
                  type="category"
                  dataKey="provinsi"
                  tick={{ fontSize: 11, fill: '#334155', fontWeight: 600 }}
                  axisLine={false}
                  tickLine={false}
                  width={110}
                />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="total" fill="#4f46e5" radius={[0, 8, 8, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Footnote KPI Badges */}
      <div className="pt-4 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="flex items-center gap-2.5 bg-slate-50 p-2.5 rounded-2xl border border-slate-200/60">
          <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold shrink-0">
            <Layers className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">Total Unit Terdata</p>
            <p className="font-extrabold text-slate-900">{units.length.toLocaleString('id-ID')} Unit</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 bg-slate-50 p-2.5 rounded-2xl border border-slate-200/60">
          <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">Kondisi Baik</p>
            <p className="font-extrabold text-emerald-700">
              {units.filter((u) => u.kondisi === 'Baik').length.toLocaleString('id-ID')} Unit
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 bg-slate-50 p-2.5 rounded-2xl border border-slate-200/60">
          <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center font-bold shrink-0">
            <AlertTriangle className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">Perbaikan / Servis</p>
            <p className="font-extrabold text-amber-700">
              {units.filter((u) => u.kondisi === 'Dalam Perbaikan').length.toLocaleString('id-ID')} Unit
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 bg-slate-50 p-2.5 rounded-2xl border border-slate-200/60">
          <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] text-slate-400 font-bold uppercase">Unit Wajib QR</p>
            <p className="font-extrabold text-indigo-700">{units.filter((u) => u.qr_wajib).length.toLocaleString('id-ID')} Unit</p>
          </div>
        </div>
      </div>
    </div>
  );
};
