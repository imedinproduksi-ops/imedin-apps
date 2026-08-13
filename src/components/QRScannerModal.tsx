import React, { useState, useRef, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import jsQR from 'jsqr';
import {
  ScanLine,
  X,
  Camera,
  CameraOff,
  Upload,
  RefreshCw,
  Search,
  CheckCircle2,
  AlertCircle,
  QrCode
} from 'lucide-react';

interface QRScannerModalProps {
  onSelectToken: (token: string) => void;
  onClose: () => void;
}

export const QRScannerModal: React.FC<QRScannerModalProps> = ({
  onSelectToken,
  onClose,
}) => {
  const { units } = useApp();
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [cameraLoading, setCameraLoading] = useState(false);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const requestRef = useRef<number>();

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    startCamera();
    return () => {
      document.body.style.overflow = '';
      stopCamera();
    };
  }, []);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (requestRef.current) {
      cancelAnimationFrame(requestRef.current);
    }
    setIsCameraActive(false);
  };

  const scanQRCode = () => {
    if (videoRef.current && canvasRef.current && videoRef.current.readyState === videoRef.current.HAVE_ENOUGH_DATA) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const code = jsQR(imageData.data, imageData.width, imageData.height, {
          inversionAttempts: 'dontInvert',
        });

        if (code && code.data) {
          handleTokenFound(code.data);
          return; // Stop scanning once found
        }
      }
    }
    requestRef.current = requestAnimationFrame(scanQRCode);
  };

  const startCamera = async () => {
    stopCamera();
    setCameraError(null);
    setCameraLoading(true);

    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error('Browser / perangkat tidak mendukung API Kamera.');
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
        // Start scanning loop once video plays
        videoRef.current.onplay = () => {
          requestRef.current = requestAnimationFrame(scanQRCode);
        };
      }
      setIsCameraActive(true);
    } catch (err: any) {
      console.warn('Camera access error:', err);
      let msg = 'Kamera tidak dapat diakses.';
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        msg = 'Izin kamera ditolak di browser Anda. Harap aktifkan izin kamera pada browser untuk memindai langsung.';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        msg = 'Kamera tidak ditemukan pada perangkat Anda.';
      }
      setCameraError(msg);
      setIsCameraActive(false);
    } finally {
      setCameraLoading(false);
    }
  };

  const handleTokenFound = (tokenStr: string) => {
    // Basic clean up of string just in case it's a URL
    let parsedToken = tokenStr;
    try {
      if (tokenStr.startsWith('http')) {
        const url = new URL(tokenStr);
        // Assuming token might be in a query param or part of the path
        const pathSegments = url.pathname.split('/');
        const possibleToken = pathSegments[pathSegments.length - 1];
        if (possibleToken) {
          parsedToken = possibleToken;
        }
      }
    } catch(e) {}

    const query = parsedToken.trim().toLowerCase();
    const found = units.find(
      (u) =>
        u.url_token.toLowerCase() === query ||
        u.sn.toLowerCase() === query
    );

    if (found) {
      onSelectToken(found.url_token);
      onClose();
    } else {
      // Don't alert aggressively on every frame scan, but we can stop scanning if we want to show alert
      // or we just keep trying. If it's a valid QR but wrong, maybe we alert.
      alert(`QR Code terdeteksi: ${parsedToken}, namun tidak ditemukan dalam database IMEDIN.`);
    }
  }

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = img.width;
          canvas.height = img.height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0);
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height);
            if (code && code.data) {
              handleTokenFound(code.data);
            } else {
              alert('Tidak ada QR code yang terdeteksi pada gambar ini.');
            }
          }
        };
        img.src = event.target?.result as string;
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="fixed inset-0 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 z-50 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-lg w-full p-5 sm:p-6 shadow-2xl space-y-4 sm:space-y-5 my-auto max-h-[92vh] flex flex-col border border-slate-200">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-indigo-100 text-indigo-700 rounded-xl">
              <ScanLine className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">Pemindai QR Code & Barcode Alkes</h3>
              <p className="text-[11px] text-slate-500">Scan stiker fisik atau pilih dari galeri</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-700 p-2 rounded-xl hover:bg-slate-100 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Camera Feed Viewport */}
        <div className="relative bg-slate-950 rounded-2xl overflow-hidden border-2 border-indigo-500 shadow-inner flex flex-col items-center justify-center min-h-[220px]">
          
          {/* Live Video Feed */}
          <video
            ref={videoRef}
            playsInline
            muted
            className={`w-full h-56 object-cover ${isCameraActive ? 'block' : 'hidden'}`}
          />

          {/* Scanning Reticle Overlay */}
          {isCameraActive && (
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none p-6">
              <div className="w-48 h-48 border-2 border-indigo-400 rounded-2xl relative flex items-center justify-center animate-pulse shadow-[0_0_20px_rgba(99,102,241,0.4)]">
                <ScanLine className="w-12 h-12 text-indigo-300 animate-bounce" />
                <div className="absolute inset-0 bg-indigo-500/10 rounded-2xl" />
                <div className="absolute -top-1 -left-1 w-4 h-4 border-t-4 border-l-4 border-indigo-400 rounded-tl-md" />
                <div className="absolute -top-1 -right-1 w-4 h-4 border-t-4 border-r-4 border-indigo-400 rounded-tr-md" />
                <div className="absolute -bottom-1 -left-1 w-4 h-4 border-b-4 border-l-4 border-indigo-400 rounded-bl-md" />
                <div className="absolute -bottom-1 -right-1 w-4 h-4 border-b-4 border-r-4 border-indigo-400 rounded-br-md" />
              </div>
              <span className="absolute bottom-3 bg-black/70 text-white text-[11px] font-bold px-3 py-1 rounded-full backdrop-blur-md">
                Arahkan Kamera ke Stiker QR IMEDIN
              </span>
            </div>
          )}

          {/* Camera Loading State */}
          {cameraLoading && (
            <div className="p-8 text-center text-slate-300 space-y-2">
              <RefreshCw className="w-8 h-8 text-indigo-400 animate-spin mx-auto" />
              <p className="text-xs font-semibold">Mengaktifkan Modul Kamera Perangkat...</p>
            </div>
          )}

          {/* Camera Error / Fallback State */}
          {!isCameraActive && !cameraLoading && (
            <div className="p-6 text-center text-white space-y-3 max-w-sm">
              <div className="w-12 h-12 rounded-2xl bg-slate-800 text-indigo-400 flex items-center justify-center mx-auto">
                <CameraOff className="w-6 h-6" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-200">
                  {cameraError || 'Kamera Tidak Aktif'}
                </p>
                <p className="text-[11px] text-slate-400 mt-1">
                  Anda dapat menggunakan input Serial Number manual atau pilih foto QR dari galeri.
                </p>
              </div>

              <div className="flex items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={startCamera}
                  className="px-3.5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-md"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Coba Ulang Kamera
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" /> Pilih File Foto QR
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Hidden Canvas for QR Processing */}
        <canvas ref={canvasRef} className="hidden" />

        {/* Camera Quick Actions Bar */}
        {isCameraActive && (
          <div className="flex items-center justify-between gap-2 text-xs">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="w-full py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" /> Pilih dari Galeri
            </button>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileUpload}
          className="hidden"
        />

      </div>
    </div>
  );
};
