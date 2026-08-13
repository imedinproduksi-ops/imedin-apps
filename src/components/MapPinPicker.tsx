import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Search, Navigation, Compass } from 'lucide-react';
import L from 'leaflet';

interface MapPinPickerProps {
  lat: number;
  lng: number;
  onChangeCoords: (lat: number, lng: number) => void;
  provinsi?: string;
  kabupaten?: string;
  alamat?: string;
}

// Province center coordinate lookup table for fast auto-centering
const PROVINCE_COORDS: Record<string, [number, number]> = {
  'SULAWESI TENGAH': [-0.8917, 119.8707],
  'JAWA TIMUR': [-7.2575, 112.7521],
  'JAWA BARAT': [-6.9175, 107.6191],
  'JAWA TENGAH': [-6.9667, 110.4167],
  'DKI JAKARTA': [-6.2088, 106.8456],
  'BANTEN': [-6.12, 106.15],
  'BALI': [-8.4095, 115.1889],
  'SUMATERA UTARA': [3.5952, 98.6722],
  'SUMATERA BARAT': [-0.9471, 100.4172],
  'SUMATERA SELATAN': [-2.9761, 104.7754],
  'ACEH': [5.5483, 95.3238],
  'KALIMANTAN TIMUR': [-0.5022, 117.1536],
  'KALIMANTAN SELATAN': [-3.3194, 114.5908],
  'KALIMANTAN BARAT': [-0.0263, 109.3425],
  'KALIMANTAN TENGAH': [-2.21, 113.92],
  'SULAWESI SELATAN': [-5.1477, 119.4327],
  'SULAWESI UTARA': [1.4748, 124.8428],
  'SULAWESI TENGGARA': [-3.9985, 122.5126],
  'MALUKU': [-3.6554, 128.1906],
  'PAPUA': [-2.5489, 140.7181],
  'PAPUA BARAT': [-0.8615, 134.0620],
  'NUSA TENGGARA TIMUR': [-10.1772, 123.6070],
  'NUSA TENGGARA BARAT': [-8.5833, 116.1167],
};

export const MapPinPicker: React.FC<MapPinPickerProps> = ({
  lat,
  lng,
  onChangeCoords,
  provinsi = '',
  kabupaten = '',
  alamat = '',
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<L.Map | null>(null);
  const markerRef = useRef<L.Marker | null>(null);

  const [searchLocation, setSearchLocation] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  // Inject Leaflet CSS dynamically if not present
  useEffect(() => {
    if (!document.getElementById('leaflet-css')) {
      const link = document.createElement('link');
      link.id = 'leaflet-css';
      link.rel = 'stylesheet';
      link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
      document.head.appendChild(link);
    }
  }, []);

  // Initialize Leaflet Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapInstanceRef.current) return; // already initialized

    const initialLat = isNaN(lat) ? -0.8917 : lat;
    const initialLng = isNaN(lng) ? 119.8707 : lng;

    const map = L.map(mapContainerRef.current, {
      center: [initialLat, initialLng],
      zoom: 13,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    // Custom Icon
    const pinIcon = L.divIcon({
      className: 'custom-leaflet-marker',
      html: `
        <div class="relative flex items-center justify-center">
          <div class="w-8 h-8 rounded-full bg-rose-600 border-2 border-white shadow-lg flex items-center justify-center text-white animate-bounce">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
          </div>
          <div class="absolute -bottom-1 w-3 h-1.5 bg-black/30 rounded-full blur-xs"></div>
        </div>
      `,
      iconSize: [32, 32],
      iconAnchor: [16, 32],
    });

    const marker = L.marker([initialLat, initialLng], {
      icon: pinIcon,
      draggable: true,
    }).addTo(map);

    markerRef.current = marker;
    mapInstanceRef.current = map;

    // Handle Map Click to set pin
    map.on('click', (e: L.LeafletMouseEvent) => {
      const newLat = parseFloat(e.latlng.lat.toFixed(6));
      const newLng = parseFloat(e.latlng.lng.toFixed(6));
      marker.setLatLng([newLat, newLng]);
      onChangeCoords(newLat, newLng);
    });

    // Handle Marker Drag
    marker.on('dragend', () => {
      const position = marker.getLatLng();
      const newLat = parseFloat(position.lat.toFixed(6));
      const newLng = parseFloat(position.lng.toFixed(6));
      onChangeCoords(newLat, newLng);
    });

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update map marker when lat/lng change externally
  useEffect(() => {
    if (mapInstanceRef.current && markerRef.current) {
      const currentPos = markerRef.current.getLatLng();
      if (currentPos.lat !== lat || currentPos.lng !== lng) {
        if (!isNaN(lat) && !isNaN(lng)) {
          markerRef.current.setLatLng([lat, lng]);
          mapInstanceRef.current.panTo([lat, lng]);
        }
      }
    }
  }, [lat, lng]);

  // Auto-center when province or kabupaten changes
  useEffect(() => {
    if (!mapInstanceRef.current || !markerRef.current) return;
    const cleanProv = provinsi.trim().toUpperCase();
    if (PROVINCE_COORDS[cleanProv]) {
      const [pLat, pLng] = PROVINCE_COORDS[cleanProv];
      mapInstanceRef.current.flyTo([pLat, pLng], 11, { duration: 1 });
      markerRef.current.setLatLng([pLat, pLng]);
      onChangeCoords(pLat, pLng);
    }
  }, [provinsi]);

  const handleSearchNominatim = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchLocation.trim()) return;
    setIsSearching(true);
    try {
      const query = encodeURIComponent(`${searchLocation}, ${kabupaten}, ${provinsi}, Indonesia`);
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${query}&limit=1`);
      const data = await res.json();
      if (data && data.length > 0) {
        const foundLat = parseFloat(data[0].lat);
        const foundLng = parseFloat(data[0].lon);
        if (!isNaN(foundLat) && !isNaN(foundLng)) {
          if (mapInstanceRef.current && markerRef.current) {
            mapInstanceRef.current.flyTo([foundLat, foundLng], 14, { duration: 1.2 });
            markerRef.current.setLatLng([foundLat, foundLng]);
            onChangeCoords(foundLat, foundLng);
          }
        } else {
          alert('Lokasi tidak valid, silakan klik langsung di peta.');
        }
      } else {
        alert('Lokasi tidak ditemukan, silakan klik langsung di peta.');
      }
    } catch (err) {
      console.error('Failed nominatim geocode', err);
    } finally {
      setIsSearching(false);
    }
  };

  const handleCenterCurrentProvince = () => {
    const cleanProv = provinsi.trim().toUpperCase();
    if (PROVINCE_COORDS[cleanProv] && mapInstanceRef.current && markerRef.current) {
      const [pLat, pLng] = PROVINCE_COORDS[cleanProv];
      mapInstanceRef.current.flyTo([pLat, pLng], 11);
      markerRef.current.setLatLng([pLat, pLng]);
      onChangeCoords(pLat, pLng);
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider flex items-center gap-1.5">
          <MapPin className="w-4 h-4 text-rose-500" />
          Titik Geolokasi Peta (Klik Langsung di Map) <span className="text-rose-500">*</span>
        </label>
        <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
          📍 {lat.toFixed(4)}, {lng.toFixed(4)}
        </span>
      </div>

      {/* Map Search Bar */}
      <form onSubmit={handleSearchNominatim} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchLocation}
            onChange={(e) => setSearchLocation(e.target.value)}
            placeholder={`Cari nama desa/jalan/kecamatan (contoh: ${alamat || 'Palu, Mantikulore'})...`}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-white border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500"
          />
        </div>
        <button
          type="submit"
          disabled={isSearching}
          className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-medium rounded-lg transition flex items-center gap-1 disabled:opacity-50"
        >
          {isSearching ? 'Mencari...' : 'Cari di Peta'}
        </button>
        {provinsi && (
          <button
            type="button"
            onClick={handleCenterCurrentProvince}
            className="px-2.5 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium rounded-lg transition flex items-center gap-1"
            title={`Fokus ke ${provinsi}`}
          >
            <Compass className="w-3.5 h-3.5 text-indigo-600" />
            {provinsi.split(' ')[0]}
          </button>
        )}
      </form>

      {/* Leaflet Canvas */}
      <div className="relative border-2 border-slate-300 rounded-xl overflow-hidden shadow-inner">
        <div ref={mapContainerRef} className="w-full h-64 z-10" />
        <div className="absolute bottom-2 left-2 z-20 bg-white/90 backdrop-blur-xs px-2.5 py-1 rounded-md border border-slate-200 text-[11px] text-slate-700 font-medium shadow-xs flex items-center gap-1.5">
          <Navigation className="w-3 h-3 text-rose-600" />
          <span>Klik lokasi di peta untuk menaruh pin fasyankes</span>
        </div>
      </div>
    </div>
  );
};
