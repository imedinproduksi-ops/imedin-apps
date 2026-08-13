import React, { useEffect, useRef } from 'react';
import { useApp } from '../context/AppContext';
import L from "leaflet";
import { UnitAlat, Fasyankes, FilterState } from "../types";

interface IndonesiaMapWrapperProps {
  onSelectUnitToken: (token: string) => void;
}

interface IndonesiaMapInnerProps extends IndonesiaMapWrapperProps {
  fasyankesList: Fasyankes[];
  units: UnitAlat[];
  activeFilter: FilterState;
  setActiveFilter: (filter: FilterState) => void;
}

const PROVINCE_CENTERS: Record<string, [number, number, number]> = {
  'Aceh': [4.695, 96.749, 7],
  'Sumatera Utara': [2.115, 99.545, 8],
  'Sumatera Barat': [-0.739, 100.800, 8],
  'Riau': [0.293, 101.706, 8],
  'Kepulauan Riau': [3.916, 108.142, 7],
  'Jambi': [-1.485, 102.438, 8],
  'Sumatera Selatan': [-3.126, 104.093, 8],
  'Bengkulu': [-3.577, 102.346, 8],
  'Lampung': [-4.558, 105.406, 8],
  'Kepulauan Bangka Belitung': [-2.741, 106.440, 8],
  'DKI Jakarta': [-6.208, 106.845, 10],
  'Jawa Barat': [-6.917, 107.619, 8],
  'Banten': [-6.405, 106.064, 9],
  'Jawa Tengah': [-7.150, 110.140, 8],
  'DI Yogyakarta': [-7.795, 110.369, 10],
  'Jawa Timur': [-7.536, 112.238, 8],
  'Bali': [-8.409, 115.188, 9],
  'Nusa Tenggara Barat': [-8.652, 117.361, 8],
  'Nusa Tenggara Timur': [-8.657, 121.079, 8],
  'Kalimantan Barat': [-0.278, 111.475, 7],
  'Kalimantan Tengah': [-1.681, 113.382, 7],
  'Kalimantan Selatan': [-3.092, 115.283, 8],
  'Kalimantan Timur': [0.538, 116.419, 7],
  'Kalimantan Utara': [3.073, 116.041, 7],
  'Sulawesi Utara': [0.624, 123.975, 8],
  'Sulawesi Tengah': [-1.430, 121.445, 7],
  'Sulawesi Selatan': [-3.668, 119.974, 8],
  'Sulawesi Tenggara': [-4.144, 122.174, 8],
  'Gorontalo': [0.699, 122.446, 9],
  'Sulawesi Barat': [-2.844, 119.232, 8],
  'Maluku': [-3.238, 130.145, 7],
  'Maluku Utara': [0.630, 127.972, 7],
  'Papua': [-4.269, 138.080, 7],
  'Papua Barat': [-1.336, 133.174, 7],
  'Papua Selatan': [-7.420, 139.000, 7],
  'Papua Tengah': [-3.600, 136.500, 7],
  'Papua Pegunungan': [-4.200, 139.000, 7],
  'Papua Barat Daya': [-1.200, 132.000, 7],
};

const IndonesiaMapInner: React.FC<IndonesiaMapInnerProps> = React.memo(({ 
  onSelectUnitToken,
  fasyankesList,
  units,
  activeFilter,
  setActiveFilter
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  const onSelectUnitTokenRef = useRef(onSelectUnitToken);
  useEffect(() => {
    onSelectUnitTokenRef.current = onSelectUnitToken;
  }, [onSelectUnitToken]);

  // Initialize Map ONCE
  useEffect(() => {
    if (!mapContainerRef.current || mapInstanceRef.current) return;

    const map = L.map(mapContainerRef.current, {
      center: [-2.5, 118.0],
      zoom: 5,
      zoomControl: true,
    });

    mapInstanceRef.current = map;

    L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
      subdomains: 'abcd',
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    layerGroupRef.current = layerGroup;

    // Observe container size changes
    const resizeObserver = new ResizeObserver(() => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.invalidateSize();
      }
    });
    if (mapContainerRef.current) {
      resizeObserver.observe(mapContainerRef.current);
    }

    (window as any).selectUnitTokenFromMap = (token: string, e?: Event) => {
      if (e) {
        e.preventDefault();
        e.stopPropagation();
      }
      onSelectUnitTokenRef.current(token);
    };

    return () => {
      console.log('[IndonesiaMap] Unmounting and removing map instance');
      resizeObserver.disconnect();
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
      delete (window as any).selectUnitTokenFromMap;
    };
  }, []);

  // Update Markers without tearing down Map
  useEffect(() => {
    if (!mapInstanceRef.current || !layerGroupRef.current) return;

    const layerGroup = layerGroupRef.current;
    layerGroup.clearLayers();

    // Pre-index fasyankes by lowercase name for fast fallback lookup
    const fasNameIdMap = new Map<string, string>();
    fasyankesList.forEach((f) => {
      fasNameIdMap.set(f.nama.toLowerCase().trim(), f.id);
    });

    // Group units by fasyankes_id with fallback to fasyankes_nama
    const fasyankesUnitsMap: Record<string, typeof units> = {};
    const terinstallUnits = units.filter(u => u.status === 'Aktif');
    
    terinstallUnits.forEach((u) => {
      let targetId = u.fasyankes_id;
      if (!targetId || !fasyankesList.some((f) => f.id === targetId)) {
        if (u.fasyankes_nama && fasNameIdMap.has(u.fasyankes_nama.toLowerCase().trim())) {
          targetId = fasNameIdMap.get(u.fasyankes_nama.toLowerCase().trim());
        } else if (u.fasyankes_procuring && fasNameIdMap.has(u.fasyankes_procuring.toLowerCase().trim())) {
          targetId = fasNameIdMap.get(u.fasyankes_procuring.toLowerCase().trim());
        }
      }

      if (targetId) {
        if (!fasyankesUnitsMap[targetId]) {
          fasyankesUnitsMap[targetId] = [];
        }
        fasyankesUnitsMap[targetId].push(u);
      }
    });

    const createCustomIcon = (kondisiCounts: { baik: number; perbaikan: number; rusak: number }) => {
      const total = kondisiCounts.baik + kondisiCounts.perbaikan + kondisiCounts.rusak;
      if (total === 0) {
        return L.divIcon({
          className: 'custom-leaflet-marker',
          html: `
            <div class="relative group">
              <div class="w-6 h-6 rounded-full bg-slate-400 border-2 border-white text-white font-bold flex items-center justify-center text-[10px] shadow-md hover:scale-110 cursor-pointer">
                0
              </div>
            </div>
          `,
          iconSize: [24, 24],
          iconAnchor: [12, 12],
          popupAnchor: [0, -12],
        });
      }

      let colorClass = 'bg-emerald-600 border-emerald-300';
      if (kondisiCounts.rusak > 0) {
        colorClass = 'bg-rose-600 border-rose-300 animate-pulse';
      } else if (kondisiCounts.perbaikan > 0) {
        colorClass = 'bg-amber-500 border-amber-200';
      }

      const formattedTotal = total >= 1000 ? `${(total / 1000).toFixed(1)}k` : `${total}`;
      const sizeClass = total >= 1000 ? 'px-2 py-1 rounded-full text-[11px]' : 'w-8 h-8 rounded-full text-xs';
      const iconSize: [number, number] = total >= 1000 ? [44, 28] : [32, 32];
      const iconAnchor: [number, number] = total >= 1000 ? [22, 14] : [16, 16];
      const popupAnchor: [number, number] = total >= 1000 ? [0, -14] : [0, -16];

      return L.divIcon({
        className: 'custom-leaflet-marker',
        html: `
          <div class="relative group">
            <div class="${sizeClass} ${colorClass} border-2 text-white font-black flex items-center justify-center shadow-lg transform transition-transform hover:scale-125 cursor-pointer whitespace-nowrap">
              ${formattedTotal}
            </div>
          </div>
        `,
        iconSize: iconSize,
        iconAnchor: iconAnchor,
        popupAnchor: popupAnchor,
      });
    };

    const filteredFasyankes = fasyankesList.filter((fas) => {
      if (activeFilter.provinsi && fas.provinsi !== activeFilter.provinsi) return false;
      if (activeFilter.fasyankesType && fas.tipe !== activeFilter.fasyankesType) return false;
      return true;
    });

    // Auto-fly map to selected province or default center
    if (activeFilter.provinsi && PROVINCE_CENTERS[activeFilter.provinsi]) {
      const [lat, lng, zoom] = PROVINCE_CENTERS[activeFilter.provinsi];
      mapInstanceRef.current.flyTo([lat, lng], zoom, { duration: 1.2 });
    } else if (!activeFilter.provinsi) {
      mapInstanceRef.current.flyTo([-2.5, 118.0], 5, { duration: 1 });
    }

    let markersAdded = 0;
    filteredFasyankes.forEach((fas) => {
      const fasUnits = fasyankesUnitsMap[fas.id] || [];
      const kondisiCounts = {
        baik: fasUnits.filter((u) => u.kondisi === 'Baik').length,
        perbaikan: fasUnits.filter((u) => u.kondisi === 'Dalam Perbaikan').length,
        rusak: fasUnits.filter((u) => u.kondisi === 'Rusak').length,
      };

      const lat = Number(fas.lat);
      const lng = Number(fas.lng);

      if (isNaN(lat) || isNaN(lng)) return;

      const marker = L.marker([lat, lng], {
        icon: createCustomIcon(kondisiCounts),
      }).addTo(layerGroup);
      markersAdded++;

      const unitsListHtml = fasUnits
        .slice(0, 4)
        .map(
          (u) => `
          <div class="p-2 border-b border-slate-100 flex items-center justify-between gap-3 text-xs">
            <div class="flex-1 min-w-0">
              <span class="font-semibold text-slate-800 block truncate">${u.nama_produk}</span>
              <div class="flex items-center gap-1.5 mt-0.5">
                <span class="text-[10px] text-slate-500 font-mono">${u.sn}</span>
                <span class="text-[9px] px-1.5 py-0.5 rounded-md font-bold ${
                  u.kondisi === 'Baik' 
                    ? 'bg-emerald-100 text-emerald-700' 
                    : u.kondisi === 'Rusak' 
                      ? 'bg-rose-100 text-rose-700' 
                      : 'bg-amber-100 text-amber-700'
                }">${u.kondisi}</span>
              </div>
            </div>
            <button 
              type="button"
              onclick="window.selectUnitTokenFromMap('${u.url_token}', event)"
              class="px-2.5 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-[10px] rounded-lg font-bold shadow-sm transition-colors cursor-pointer shrink-0"
            >
              Kartu Alat
            </button>
          </div>
        `
        )
        .join('');

      const popupHtml = `
        <div class="p-1 max-w-xs font-sans">
          <div class="border-b border-slate-200 pb-2 mb-2">
            <span class="text-[10px] uppercase font-bold text-rose-600 tracking-wider">${fas.tipe}</span>
            <h4 class="font-bold text-sm text-slate-900 leading-tight">${fas.nama}</h4>
            <p class="text-xs text-slate-500 mt-0.5">${fas.kabupaten_kota}, ${fas.provinsi}</p>
          </div>
          <div class="text-xs mb-2">
            <span class="font-semibold text-slate-700">Unit IMEDIN Terpasang (${fasUnits.length} total):</span>
            <div class="mt-1 bg-slate-50 rounded border border-slate-200 divide-y divide-slate-100">
              ${unitsListHtml || '<p class="p-2 text-slate-400 text-center">Belum ada unit terdaftar</p>'}
            </div>
            ${
              fasUnits.length > 4
                ? `<p class="text-[10px] text-slate-500 text-center mt-1">+ ${fasUnits.length - 4} unit lainnya</p>`
                : ''
            }
          </div>
        </div>
      `;

      marker.bindPopup(popupHtml);
    });
    console.log(`[IndonesiaMap] Rendered ${markersAdded} markers for ${filteredFasyankes.length} fasyankes out of ${fasyankesList.length} total. units=${units.length}`);
  }, [fasyankesList, units, activeFilter]);

  const provinces = Array.from(new Set(fasyankesList.map((f) => f.provinsi))).sort();

  return (
    <div className="bg-white rounded-3xl shadow-xs border border-slate-200/80 overflow-hidden">
      {/* Map Header & Filter Controls */}
      <div className="p-6 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-4 border-b border-slate-800">
        <div>
          <h3 className="font-extrabold text-base sm:text-lg flex items-center gap-2 text-white tracking-tight">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span>
            Peta Sebaran Fasyankes & Populasi Terinstall
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Sebaran geografis lokasi terpasang di 38 Provinsi Indonesia
          </p>
        </div>

        <div className="flex items-center gap-2 flex-wrap text-xs">
          {/* Province Filter */}
          <select
            value={activeFilter.provinsi}
            onChange={(e) => setActiveFilter({ ...activeFilter, provinsi: e.target.value })}
            className="bg-slate-800 border border-slate-700 text-slate-200 rounded-2xl px-3.5 py-2 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            <option value="">Semua Provinsi</option>
            {provinces.map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </select>

          {/* Fasyankes Type Filter */}
          <select
            value={activeFilter.fasyankesType}
            onChange={(e) => setActiveFilter({ ...activeFilter, fasyankesType: e.target.value })}
            className="bg-slate-800 border border-slate-700 text-slate-200 rounded-2xl px-3.5 py-2 font-bold focus:outline-none focus:ring-2 focus:ring-indigo-400"
          >
            <option value="">Semua Tipe Fasyankes</option>
            <option value="RSUD">RSUD</option>
            <option value="Puskesmas">Puskesmas</option>
            <option value="RS Swasta">RS Swasta</option>
            <option value="Klinik">Klinik</option>
          </select>

          {/* Legend */}
          <div className="flex items-center gap-3 bg-slate-800/80 px-4 py-2 rounded-2xl border border-slate-700 text-[11px] font-bold">
            <span className="flex items-center gap-1.5 text-emerald-400">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500"></span> Baik
            </span>
            <span className="flex items-center gap-1.5 text-amber-400">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500"></span> Perbaikan
            </span>
            <span className="flex items-center gap-1.5 text-rose-400">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span> Rusak
            </span>
          </div>
        </div>
      </div>

      {/* Map Display Container */}
      <div ref={mapContainerRef} className="w-full h-[520px] bg-slate-100 z-0" />
    </div>
  );
});

export const IndonesiaMap: React.FC<IndonesiaMapWrapperProps> = (props) => {
  const { fasyankesList, units, activeFilter, setActiveFilter } = useApp();
  
  return (
    <IndonesiaMapInner 
      {...props} 
      fasyankesList={fasyankesList}
      units={units}
      activeFilter={activeFilter}
      setActiveFilter={setActiveFilter}
    />
  );
};
