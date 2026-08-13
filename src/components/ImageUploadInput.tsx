import React, { useRef, useState } from 'react';
import { Upload, X, Image as ImageIcon, Check, Camera, RefreshCw } from 'lucide-react';

interface ImageUploadInputProps {
  label?: string;
  value: string;
  onChange: (dataUrl: string) => void;
  categoryHint?: string;
  required?: boolean;
}

const PRESET_STOCK_IMAGES = [
  { name: 'Device (USG / Monitor)', url: 'https://images.unsplash.com/photo-1516549655169-df83a0774514?auto=format&fit=crop&w=600&q=80' },
  { name: 'Device (Doppler / Oximeter)', url: 'https://images.unsplash.com/photo-1584515979956-d9f6e5d09982?auto=format&fit=crop&w=600&q=80' },
  { name: 'Device (Lampu / Pump)', url: 'https://images.unsplash.com/photo-1583912267670-657592e313a8?auto=format&fit=crop&w=600&q=80' },
  { name: 'Infrastruktur (IPAL / Bed)', url: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=600&q=80' },
];

export const ImageUploadInput: React.FC<ImageUploadInputProps> = ({
  label = 'Foto Alat / Produk',
  value,
  onChange,
  categoryHint,
  required = false,
}) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [showPresets, setShowPresets] = useState(false);

  // Live Camera Modal State
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file: File) => {
    if (!file.type.startsWith('image/')) {
      alert('File harus berupa gambar (JPG, PNG, WEBP).');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        onChange(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      processFile(file);
    }
  };

  const startLiveCamera = async () => {
    setIsCameraOpen(true);
    setCameraError(null);
    setCameraLoading(true);

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('API Kamera tidak didukung pada browser ini.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
    } catch (err: any) {
      console.warn('Camera error:', err);
      setCameraError('Gagal membuka kamera. Pastikan Anda mengizinkan akses kamera di browser.');
    } finally {
      setCameraLoading(false);
    }
  };

  const stopLiveCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
  };

  const takeCameraSnapshot = () => {
    if (!videoRef.current) return;
    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth || 640;
    canvas.height = videoRef.current.videoHeight || 480;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      onChange(dataUrl);
      stopLiveCamera();
    }
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
          {label} {required && <span className="text-rose-500">*</span>}
        </label>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={startLiveCamera}
            className="text-xs text-indigo-600 hover:text-indigo-800 font-bold flex items-center gap-1 cursor-pointer bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-200"
          >
            <Camera className="w-3.5 h-3.5" /> Ambil Foto Kamera
          </button>
          <button
            type="button"
            onClick={() => setShowPresets(!showPresets)}
            className="text-xs text-slate-600 hover:text-slate-800 font-medium underline flex items-center gap-1 cursor-pointer"
          >
            <ImageIcon className="w-3 h-3" />
            {showPresets ? 'Sembunyikan' : 'Sample Foto'}
          </button>
        </div>
      </div>

      {/* Preset Selector */}
      {showPresets && (
        <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-2 text-xs">
          <p className="font-semibold text-slate-700">Pilih dari Foto Sample Standar IMEDIN:</p>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            {PRESET_STOCK_IMAGES.map((img, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  onChange(img.url);
                  setShowPresets(false);
                }}
                className={`p-1.5 border rounded-lg text-left transition hover:border-indigo-500 bg-white flex flex-col items-center gap-1.5 cursor-pointer ${
                  value === img.url ? 'border-indigo-600 ring-2 ring-indigo-500/20' : 'border-slate-200'
                }`}
              >
                <img src={img.url} alt={img.name} className="w-full h-12 object-cover rounded-md" />
                <span className="text-[10px] text-slate-600 line-clamp-1 font-medium text-center">{img.name}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Main Upload Box / Preview */}
      {value ? (
        <div className="relative group border border-slate-200 rounded-xl overflow-hidden bg-slate-900 flex items-center justify-center min-h-[160px]">
          <img src={value} alt="Preview Foto Alat" className="w-full h-44 object-contain" />
          <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="px-3 py-1.5 bg-white text-slate-800 text-xs font-semibold rounded-lg shadow hover:bg-slate-100 flex items-center gap-1 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" /> Ganti File
            </button>
            <button
              type="button"
              onClick={startLiveCamera}
              className="px-3 py-1.5 bg-indigo-600 text-white text-xs font-semibold rounded-lg shadow hover:bg-indigo-500 flex items-center gap-1 cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" /> Ambil Ulang Foto
            </button>
            <button
              type="button"
              onClick={() => onChange('')}
              className="px-3 py-1.5 bg-rose-600 text-white text-xs font-semibold rounded-lg shadow hover:bg-rose-700 flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" /> Hapus
            </button>
          </div>
          <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/60 text-white text-[10px] rounded-md backdrop-blur-xs flex items-center gap-1">
            <Check className="w-3 h-3 text-emerald-400" /> Foto Terpasang
          </div>
        </div>
      ) : (
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`border-2 border-dashed rounded-xl p-4 text-center transition flex flex-col items-center justify-center gap-2.5 ${
            isDragging
              ? 'border-indigo-500 bg-indigo-50/50 text-indigo-700'
              : 'border-slate-300 hover:border-indigo-400 bg-slate-50/50 text-slate-600'
          }`}
        >
          <div className="flex items-center gap-2">
            <div
              onClick={() => fileInputRef.current?.click()}
              className="w-10 h-10 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center shadow-xs cursor-pointer hover:bg-indigo-200 transition"
              title="Unggah File Foto"
            >
              <Upload className="w-5 h-5" />
            </div>
            <div
              onClick={startLiveCamera}
              className="w-10 h-10 rounded-xl bg-slate-900 text-white flex items-center justify-center shadow-xs cursor-pointer hover:bg-slate-800 transition"
              title="Kamera Langsung HP/Laptop"
            >
              <Camera className="w-5 h-5" />
            </div>
          </div>
          
          <div>
            <p className="text-xs font-semibold text-slate-800">
              Klik ikon di atas untuk <span className="text-indigo-600 underline cursor-pointer" onClick={() => fileInputRef.current?.click()}>Unggah File</span> atau <span className="text-indigo-600 underline cursor-pointer" onClick={startLiveCamera}>Foto Kamera Langsung</span>
            </p>
            <p className="text-[11px] text-slate-500 mt-0.5">
              Format: PNG, JPG, WEBP (Otomatis diproses secara lokal)
            </p>
          </div>
        </div>
      )}

      {/* Hidden inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />
      
      {/* Fallback Camera Input for Mobile standard capture attribute */}
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFileChange}
        className="hidden"
      />

      {/* Live Camera Modal */}
      {isCameraOpen && (
        <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl max-w-md w-full p-5 shadow-2xl space-y-4 border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <div className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-indigo-600" />
                <h4 className="font-extrabold text-slate-900 text-sm">Ambil Foto Alat Menggunakan Kamera</h4>
              </div>
              <button onClick={stopLiveCamera} className="p-1 text-slate-400 hover:text-slate-700 cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="relative bg-slate-950 rounded-2xl overflow-hidden min-h-[220px] flex items-center justify-center">
              <video ref={videoRef} playsInline autoPlay muted className="w-full h-56 object-cover" />

              {cameraLoading && (
                <div className="p-6 text-center text-slate-300">
                  <RefreshCw className="w-6 h-6 animate-spin mx-auto text-indigo-400 mb-2" />
                  <p className="text-xs">Memulai Kamera Perangkat...</p>
                </div>
              )}

              {cameraError && (
                <div className="p-5 text-center text-rose-300 text-xs space-y-2">
                  <p>{cameraError}</p>
                  <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="px-3 py-1.5 bg-indigo-600 text-white font-bold rounded-lg cursor-pointer"
                  >
                    Gunakan Modul Kamera Bawaan HP
                  </button>
                </div>
              )}
            </div>

            <div className="flex items-center justify-between gap-2 pt-1">
              <button
                type="button"
                onClick={stopLiveCamera}
                className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={takeCameraSnapshot}
                disabled={!!cameraError}
                className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer shadow-md disabled:opacity-50"
              >
                <Camera className="w-4 h-4" />
                <span>Jepret Foto Sekarang</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
