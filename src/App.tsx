import React, { useState, useEffect, useCallback } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Navbar, isTabAllowedForRole } from './components/Navbar';
import { Dashboard } from './components/Dashboard';
import { UnitList } from './components/UnitList';
import { PMManagement } from './components/PMManagement';
import { ModerasiLaporan } from './components/ModerasiLaporan';
import { ScraperMasterData } from './components/ScraperMasterData';
import { ProductMaster } from './components/ProductMaster';
import { QRGeneratorModal } from './components/QRGeneratorModal';
import { QRScannerModal } from './components/QRScannerModal';
import { KartuAlatModal } from './components/KartuAlatModal';
import { KartuAlat } from './components/KartuAlat';
import { KartuAlatPage } from './components/KartuAlatPage';
import { LoginModal } from './components/LoginModal';
import { ScanLine, Search, ShieldCheck, QrCode, ArrowLeft, LogIn, ExternalLink } from 'lucide-react';

function AppContent() {
  const { selectedTokenForView, setSelectedTokenForView, units, currentProfile } = useApp();

  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [showScannerModal, setShowScannerModal] = useState(false);
  const [showQRStudioModal, setShowQRStudioModal] = useState(false);
  const [showKartuAlatModal, setShowKartuAlatModal] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [kartuAlatModalToken, setKartuAlatModalToken] = useState<string | null>(null);
  const [qrStudioUnitId, setQrStudioUnitId] = useState<string | undefined>(undefined);
  const [reportFormToken, setReportFormToken] = useState<string | null>(null);
  const [searchInput, setSearchInput] = useState('');

  // Role restriction enforcement
  useEffect(() => {
    if (!isTabAllowedForRole(activeTab, currentProfile.role)) {
      if (currentProfile.role === 'Publik') {
        setActiveTab('inventory');
      } else {
        setActiveTab('dashboard');
      }
    }
  }, [currentProfile.role, activeTab]);

  const handleSelectUnitToken = useCallback((token: string) => {
    setSelectedTokenForView(token);
    setKartuAlatModalToken(token);
    setShowKartuAlatModal(true);
  }, [setSelectedTokenForView]);

  const handleOpenReportForm = (token: string) => {
    setReportFormToken(token);
    setActiveTab('form-lapor');
  };

  const handleOpenQRStudio = (unitId?: string) => {
    setQrStudioUnitId(unitId);
    setShowQRStudioModal(true);
  };

  // Automatically clear selected token when navigating away from the unit display in Publik view
  useEffect(() => {
    if (currentProfile.role === 'Publik' && activeTab !== 'inventory') {
      setSelectedTokenForView(null);
    }
  }, [activeTab, currentProfile.role, setSelectedTokenForView]);

  // IF PUBLIC ROLE: Only show Kartu Alat directly when scanned/selected, or clean QR Verification Page
  if (currentProfile.role === 'Publik') {
    return (
      <div className="min-h-screen bg-slate-900 text-slate-100 font-sans selection:bg-indigo-500 selection:text-white flex flex-col">
        {/* Public Clean Header */}
        <Navbar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          onOpenScanner={() => setShowScannerModal(true)}
          onOpenLogin={() => setShowLoginModal(true)}
        />

        {/* Main Content Area */}
        <main className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-6 pb-20">
          {activeTab === 'form-lapor' ? (
            <ModerasiLaporan
              initialSubTab="form"
              initialToken={reportFormToken || selectedTokenForView || undefined}
              onSelectUnitToken={handleSelectUnitToken}
              onCancelForm={() => {
                setActiveTab('inventory');
                setSelectedTokenForView(null);
              }}
            />
          ) : selectedTokenForView ? (
            /* Direct Kartu Alat View for Scanned Barcode */
            <div className="space-y-4 animate-in fade-in zoom-in-95 duration-200">
              <div className="flex items-center justify-between bg-slate-800/90 border border-slate-700 p-4 rounded-2xl shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-400 block">
                      Status Terverifikasi Stiker Official IMEDIN
                    </span>
                    <p className="text-xs font-bold text-slate-200">
                      Menampilkan Kartu Alat Resmi Unit Alat Kesehatan
                    </p>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedTokenForView(null)}
                  className="px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-xl text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Pindai Alat Lain</span>
                </button>
              </div>

              {/* Render KartuAlat Component Directly */}
              <KartuAlat
                token={selectedTokenForView}
                onOpenReportForm={handleOpenReportForm}
                onOpenQRStudio={handleOpenQRStudio}
                onSelectUnitToken={(tok) => setSelectedTokenForView(tok)}
              />
            </div>
          ) : (
            /* Default Public QR Scanner & Search Landing */
            <div className="max-w-2xl mx-auto space-y-8 py-8 text-center">
              {/* Hero Header */}
              <div className="space-y-3">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-300 text-xs font-bold">
                  <QrCode className="w-4 h-4 text-indigo-400" />
                  <span>Official Verifikasi Barcode & QR Stiker IMEDIN</span>
                </div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Sistem Informasi Inventaris & Kartu Alat Kesehatan
                </h1>
                <p className="text-xs sm:text-sm text-slate-400 leading-relaxed max-w-lg mx-auto">
                  Silakan pindai kode QR pada stiker thermal alat kesehatan atau masukkan nomor serial / token barcode untuk melihat status garansi, spesifikasi, dan riwayat pemeliharaan resmi.
                </p>
              </div>

              {/* Scanner Trigger Card */}
              <div className="bg-slate-800/80 border border-slate-700 rounded-3xl p-6 sm:p-8 space-y-6 shadow-2xl backdrop-blur-xs">
                <div className="flex flex-col items-center justify-center space-y-4">
                  <button
                    onClick={() => setShowScannerModal(true)}
                    className="w-full sm:w-auto px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white font-extrabold rounded-2xl shadow-xl hover:shadow-indigo-500/20 text-sm flex items-center justify-center gap-3 transition-all transform hover:-translate-y-0.5 active:translate-y-0 cursor-pointer"
                  >
                    <ScanLine className="w-6 h-6 text-indigo-200" />
                    <span>Buka Pemindai Kamera QR</span>
                  </button>
                  <p className="text-[11px] text-slate-400">
                    Gunakan kamera ponsel/laptop untuk pemindaian langsung
                  </p>
                </div>

                <div className="relative flex items-center my-4">
                  <div className="flex-grow border-t border-slate-700"></div>
                  <span className="flex-shrink mx-4 text-slate-500 text-xs font-bold uppercase tracking-wider">Atau Masukkan Manual</span>
                  <div className="flex-grow border-t border-slate-700"></div>
                </div>

                {/* Manual Token Search */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    if (!searchInput.trim()) return;
                    const match = units.find(
                      (u) =>
                        u.url_token.toLowerCase() === searchInput.trim().toLowerCase() ||
                        u.sn.toLowerCase() === searchInput.trim().toLowerCase() ||
                        u.nama_produk.toLowerCase().includes(searchInput.trim().toLowerCase())
                    );
                    if (match) {
                      setSelectedTokenForView(match.url_token);
                    } else {
                      alert('Token atau Serial Number alat tidak ditemukan.');
                    }
                  }}
                  className="flex gap-2"
                >
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-3.5 pointer-events-none" />
                    <input
                      type="text"
                      placeholder="Masukkan Kode Token (misal: tk_usg9f82a1e3) / Serial Number"
                      value={searchInput}
                      onChange={(e) => setSearchInput(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-slate-900/90 border border-slate-600 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-5 py-3 bg-slate-700 hover:bg-slate-600 text-white font-bold rounded-xl text-xs transition cursor-pointer"
                  >
                    Cari Alat
                  </button>
                </form>
              </div>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="bg-slate-950 border-t border-slate-800 text-slate-500 py-6 text-xs mt-auto">
          <div className="max-w-5xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="font-bold text-slate-300">PT Inovasi Medik Indonesia</span>
              <span>• Quality & After-Sales Medical Equipment</span>
            </div>
            <p className="text-[11px]">
              Barcode & QR Code Official Verification Portal
            </p>
          </div>
        </footer>

        {/* Modals */}
        {showScannerModal && (
          <QRScannerModal
            onSelectToken={(tok) => setSelectedTokenForView(tok)}
            onClose={() => setShowScannerModal(false)}
          />
        )}

        {showLoginModal && (
          <LoginModal
            isOpen={showLoginModal}
            onClose={() => setShowLoginModal(false)}
          />
        )}
      </div>
    );
  }

  // FOR LOGGED-IN STAFF ROLES (Admin, Teknisi, Manajemen)
  return (
    <div className="min-h-screen bg-slate-100 font-sans selection:bg-indigo-500 selection:text-white">
      {/* Sidebar Navigation (Desktop) & Top Header / Bottom Nav (Mobile) */}
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onOpenScanner={() => setShowScannerModal(true)}
        onOpenLogin={() => setShowLoginModal(true)}
      />

      {/* Main Workspace Wrapper (padded for Desktop Sidebar in Internal Roles) */}
      <div className="md:pl-64 lg:pl-72 flex flex-col min-h-screen">
        {/* Main Content Area */}
        <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 pb-24 md:pb-6">
          {activeTab === 'dashboard' && (
            <Dashboard
              setActiveTab={setActiveTab}
              onSelectUnitToken={handleSelectUnitToken}
              onOpenQRStudio={handleOpenQRStudio}
            />
          )}

          {activeTab === 'kartu-alat' && (
            <KartuAlatPage
              onOpenReportForm={handleOpenReportForm}
              onOpenQRStudio={handleOpenQRStudio}
            />
          )}

          {activeTab === 'inventory' && (
            <UnitList
              onSelectUnitToken={handleSelectUnitToken}
              onOpenQRStudio={handleOpenQRStudio}
            />
          )}

          {activeTab === 'pm' && <PMManagement />}

          {activeTab === 'form-lapor' && (
            <ModerasiLaporan
              initialSubTab="form"
              initialToken={reportFormToken || selectedTokenForView || undefined}
              onSelectUnitToken={handleSelectUnitToken}
              onCancelForm={() => setActiveTab('laporan')}
            />
          )}

          {activeTab === 'laporan' && (
            <ModerasiLaporan
              initialSubTab="list"
              onSelectUnitToken={handleSelectUnitToken}
            />
          )}

          {activeTab === 'scraper' && <ScraperMasterData />}

          {activeTab === 'produk-master' && <ProductMaster />}
        </main>

        {/* Footer */}
        <footer className="bg-slate-900 border-t border-slate-800 text-slate-400 py-6 text-xs mt-auto">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span className="font-bold text-slate-200">PT Inovasi Medik Indonesia (IMEDIN)</span>
              <span>• After-Sales Equipment Monitoring System</span>
            </div>
            <p className="text-[11px] text-slate-500">
              System v2.1 • Official Healthcare Asset Management
            </p>
          </div>
        </footer>
      </div>

      {/* Modals */}
      {showKartuAlatModal && (
        <KartuAlatModal
          token={kartuAlatModalToken || selectedTokenForView || units[0]?.url_token || ''}
          onClose={() => setShowKartuAlatModal(false)}
          onOpenReportForm={handleOpenReportForm}
          onOpenQRStudio={handleOpenQRStudio}
          onSelectUnitToken={(tok) => {
            setSelectedTokenForView(tok);
            setKartuAlatModalToken(tok);
          }}
        />
      )}

      {showQRStudioModal && (
        <QRGeneratorModal
          initialUnitId={qrStudioUnitId}
          onClose={() => setShowQRStudioModal(false)}
        />
      )}

      {showScannerModal && (
        <QRScannerModal
          onSelectToken={handleSelectUnitToken}
          onClose={() => setShowScannerModal(false)}
        />
      )}

      {showLoginModal && (
        <LoginModal
          isOpen={showLoginModal}
          onClose={() => setShowLoginModal(false)}
        />
      )}
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}
