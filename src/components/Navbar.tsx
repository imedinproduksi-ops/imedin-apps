import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import { ImedinLogo } from './ImedinLogo';
import { UserProfileModal } from './UserProfileModal';
import {
  ShieldAlert,
  Activity,
  QrCode,
  User,
  Bell,
  Search,
  MapPin,
  FileText,
  ScanLine,
  Database,
  Building2,
  Lock,
  ChevronRight,
  Package,
  LogIn,
  LogOut,
  UserCheck,
  Wrench,
  Menu,
  X
} from 'lucide-react';

interface NavbarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onOpenScanner: () => void;
  onOpenLogin: () => void;
}

export const isTabAllowedForRole = (_tab: string, _role: UserRole): boolean => {
  return true;
};

export const Navbar: React.FC<NavbarProps> = ({
  activeTab,
  setActiveTab,
  onOpenScanner,
  onOpenLogin,
}) => {
  const { currentProfile, setCurrentRole, logout, isLoggedIn, laporanList, units, setSelectedTokenForView } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [showNotifMenu, setShowNotifMenu] = useState(false);
  const [showMobileMenu, setShowMobileMenu] = useState(false);

  const pendingReportsCount = laporanList.filter((l) => l.status !== 'Closed').length;

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    const found = units.find(
      (u) =>
        u.url_token.toLowerCase() === searchQuery.toLowerCase() ||
        u.sn.toLowerCase() === searchQuery.toLowerCase()
    );
    if (found) {
      setSelectedTokenForView(found.url_token);
    } else {
      setActiveTab('inventory');
    }
  };

  const roles: { role: UserRole; label: string; desc: string; badge: string }[] = [
    {
      role: 'Publik',
      label: 'Publik (Guest / Fasyankes)',
      desc: 'Hanya Daftar Alat & Lapor Kerusakan (Tanpa Login)',
      badge: 'bg-slate-100 text-slate-700',
    },
    {
      role: 'Teknisi',
      label: 'Teknisi Lapangan (Palu / Sulteng)',
      desc: 'Akses Penanganan Laporan & Input Servis',
      badge: 'bg-blue-100 text-blue-700',
    },
    {
      role: 'Admin',
      label: 'Admin Operations (HQ Jakarta)',
      desc: 'Akses Penuh: Kelola Laporan, Inventaris & Cetak QR',
      badge: 'bg-indigo-100 text-indigo-700 font-semibold',
    },
    {
      role: 'Manajemen',
      label: 'Direksi / Manajemen IMEDIN',
      desc: 'Dashboard Analitik, Sebaran & Laporan',
      badge: 'bg-amber-100 text-amber-800',
    },
  ];

  // Role menu modal helper
  const renderRoleMenuModal = () => (
    <div className="fixed inset-0 bg-slate-900/70 backdrop-blur-xs z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4 border border-slate-200">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <p className="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
            Pilih Role Akses Pengguna Staff
          </p>
          <button
            onClick={() => setShowRoleMenu(false)}
            className="text-slate-400 hover:text-slate-600 p-1 font-bold text-xs"
          >
            Tutup
          </button>
        </div>

        <div className="space-y-2">
          {roles.map((r) => (
            <button
              key={r.role}
              onClick={() => {
                setCurrentRole(r.role);
                setShowRoleMenu(false);
                if (r.role === 'Publik') {
                  setActiveTab('inventory');
                } else if (!isTabAllowedForRole(activeTab, r.role)) {
                  setActiveTab('dashboard');
                }
              }}
              className={`w-full text-left p-3 rounded-2xl transition-all flex items-start justify-between border ${
                currentProfile.role === r.role
                  ? 'bg-indigo-50 border-indigo-300 text-indigo-900 font-bold shadow-xs'
                  : 'border-slate-200 hover:bg-slate-50 text-slate-700 font-medium'
              }`}
            >
              <div>
                <p className="font-bold text-xs">{r.label}</p>
                <p className="text-[11px] text-slate-500 mt-0.5">{r.desc}</p>
              </div>
              <span className={`text-[10px] px-2.5 py-0.5 rounded-full font-bold ${r.badge}`}>
                {r.role}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );

  // IF PUBLIC ROLE: Only show clean Public Header bar (No Dashboard, No Portal Tabs)
  if (currentProfile.role === 'Publik') {
    return (
      <>
        <header className="sticky top-0 z-30 bg-slate-900 border-b border-slate-800 text-white px-4 sm:px-8 py-3.5 shadow-md">
          <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
            {/* Brand Logo & Verification Badge */}
            <button 
              onClick={() => {
                setSelectedTokenForView(null);
                setActiveTab('inventory');
              }}
              className="flex items-center gap-3 text-left group hover:opacity-80 transition-opacity"
            >
              <ImedinLogo variant="full" lightMode={false} height={48} />
              <div className="hidden sm:block border-l border-slate-700/80 pl-3">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold tracking-tight text-xs text-slate-300 uppercase group-hover:text-white transition-colors">
                    Verifikasi Stiker QR Alat
                  </span>
                  <span className="text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 px-2 py-0.5 rounded-full uppercase tracking-wider">
                    Official Kartu Alat
                  </span>
                </div>
                <p className="text-[10px] text-slate-400">
                  PT Inovasi Medik Indonesia (IMEDIN)
                </p>
              </div>
            </button>

            {/* Public Quick Action (Login Staff) */}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onOpenLogin}
                className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow-sm cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>Masuk Staff</span>
              </button>
            </div>
          </div>
        </header>

        {showRoleMenu && renderRoleMenuModal()}
      </>
    );
  }

  // FOR INTERNAL ROLES (Teknisi, Admin, Manajemen): Full Sidebar Navigation
  const allMenuItems = [
    {
      id: 'dashboard',
      label: 'Dashboard Monitoring',
      icon: Activity,
      roles: ['Publik', 'Teknisi', 'Admin', 'Manajemen'] as UserRole[],
    },
    {
      id: 'inventory',
      label: 'Daftar Alat',
      icon: FileText,
      roles: ['Publik', 'Teknisi', 'Admin', 'Manajemen'] as UserRole[],
    },
    {
      id: 'pm',
      label: 'Pemeliharaan (PM)',
      icon: Wrench,
      roles: ['Publik', 'Teknisi', 'Admin', 'Manajemen'] as UserRole[],
    },
    {
      id: 'scraper',
      label: 'Daftar Faskes',
      icon: Building2,
      roles: ['Publik', 'Teknisi', 'Admin', 'Manajemen'] as UserRole[],
    },
    {
      id: 'produk-master',
      label: 'Daftar Produk (Master)',
      icon: Package,
      roles: ['Publik', 'Teknisi', 'Admin', 'Manajemen'] as UserRole[],
    },
    {
      id: 'laporan',
      label: 'Laporan Kerusakan',
      icon: ShieldAlert,
      badge: pendingReportsCount > 0 ? pendingReportsCount : null,
      roles: ['Publik', 'Teknisi', 'Admin', 'Manajemen'] as UserRole[],
    },
  ];

  const allowedMenuItems = allMenuItems.filter((item) =>
    item.roles.includes(currentProfile.role)
  );

  return (
    <>
      {/* DESKTOP SIDEBAR NAVIGATION (hidden md:flex) */}
      <aside className="hidden md:flex flex-col w-64 lg:w-72 fixed inset-y-0 left-0 bg-slate-900 text-slate-100 border-r border-slate-800 z-30 shadow-xl overflow-y-auto">
        {/* Brand Header */}
        <div className="p-5 border-b border-slate-800">
          <button
            onClick={() => setActiveTab('dashboard')}
            className="flex flex-col gap-1 text-left group w-full"
          >
            <div className="flex items-center justify-between w-full">
              <ImedinLogo variant="full" lightMode={false} height={50} />
              <span className="text-[9px] uppercase tracking-wider font-bold bg-indigo-950 text-indigo-300 border border-indigo-800/80 px-2 py-0.5 rounded-full shrink-0">
                v1.9
              </span>
            </div>
          </button>
        </div>

        {/* Sidebar Search */}
        <div className="p-4 border-b border-slate-800/80">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari SN / Kode QR..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-800/90 text-xs text-slate-200 placeholder-slate-400 pl-9 pr-3 py-2 rounded-xl border border-slate-700 focus:outline-none focus:border-indigo-500 font-medium"
            />
          </form>
        </div>

        {/* Quick Tools */}
        <div className="p-4 border-b border-slate-800/80">
          <button
            onClick={onOpenScanner}
            className="w-full flex items-center justify-center gap-2 py-2.5 px-3 bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-extrabold rounded-xl shadow-sm transition-all cursor-pointer"
          >
            <ScanLine className="w-4 h-4" />
            <span>Pindai QR / Barcode Alat</span>
          </button>
        </div>

        {/* Menu Navigation Items */}
        <div className="p-4 space-y-1.5 flex-1">
          <p className="text-[10px] uppercase font-extrabold text-slate-400 tracking-wider px-3 mb-2">
            NAVIGASI UTAMA ({currentProfile.role})
          </p>

          {allowedMenuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;

            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between px-3.5 py-3 rounded-2xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-indigo-600 text-white shadow-md shadow-indigo-950/50'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`}
              >
                <div className="flex items-center gap-3">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge ? (
                  <span className="bg-rose-500 text-white font-black text-[10px] px-2 py-0.5 rounded-full">
                    {item.badge}
                  </span>
                ) : null}
              </button>
            );
          })}
        </div>

        {/* Sidebar Footer & Profile Switcher Button */}
        <div className="p-4 border-t border-slate-800 space-y-3">
          {/* Notifications Button */}
          <div className="relative">
            <button
              onClick={() => setShowNotifMenu(!showNotifMenu)}
              className="w-full flex items-center justify-between p-3 rounded-2xl bg-slate-800/80 hover:bg-slate-800 border border-slate-700/80 text-slate-200 text-xs font-bold transition-colors"
            >
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-indigo-400" />
                <span>Notifikasi System</span>
              </div>
              {pendingReportsCount > 0 && (
                <span className="bg-rose-500 text-white text-[10px] px-2 py-0.5 rounded-full font-bold">
                  {pendingReportsCount} Laporan
                </span>
              )}
            </button>

            {showNotifMenu && (
              <div className="absolute bottom-14 left-0 w-full bg-slate-800 border border-slate-700 rounded-2xl shadow-2xl p-4 z-50 text-xs">
                <div className="flex items-center justify-between pb-2 border-b border-slate-700 font-bold text-slate-100">
                  <span>Notifikasi Laporan Active</span>
                  <span className="text-[10px] font-bold text-indigo-400 bg-indigo-950 px-2 py-0.5 rounded-full border border-indigo-800">
                    Real-time
                  </span>
                </div>
                <div className="space-y-2 mt-3 max-h-56 overflow-y-auto">
                  {pendingReportsCount > 0 ? (
                    <button
                      onClick={() => {
                        setActiveTab('laporan');
                        setShowNotifMenu(false);
                      }}
                      className="w-full text-left p-3 rounded-xl bg-rose-950/60 border border-rose-800/80 hover:bg-rose-900/60 transition-colors flex items-start gap-2.5"
                    >
                      <ShieldAlert className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold text-rose-200">
                          {pendingReportsCount} Laporan Kerusakan
                        </p>
                        <p className="text-[11px] text-rose-300/80 mt-0.5">
                          SLA Penanganan 1x24 jam.
                        </p>
                      </div>
                    </button>
                  ) : (
                    <p className="text-slate-400 text-center py-2">Tidak ada laporan aktif</p>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile Card & Logout Button */}
          <div className="space-y-2">
            <button
              onClick={() => setShowProfileModal(true)}
              className="w-full flex items-center justify-between p-3 rounded-2xl bg-slate-800 hover:bg-slate-700/80 border border-slate-700 text-left transition-all cursor-pointer group"
            >
              <div className="flex items-center gap-2.5">
                {currentProfile.avatar_url ? (
                  <img
                    src={currentProfile.avatar_url}
                    alt={currentProfile.nama}
                    className="w-8 h-8 rounded-xl object-cover border border-indigo-400/80 shrink-0"
                  />
                ) : (
                  <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center font-bold text-xs shrink-0">
                    {currentProfile.nama ? currentProfile.nama.charAt(0) : 'U'}
                  </div>
                )}
                <div className="overflow-hidden">
                  <p className="font-bold text-slate-100 text-xs truncate group-hover:text-indigo-300 transition-colors">
                    {currentProfile.nama}
                  </p>
                  <p className="text-[10px] text-indigo-300 font-medium truncate">
                    {currentProfile.role} • {currentProfile.wilayah}
                  </p>
                </div>
              </div>
              <User className="w-4 h-4 text-slate-400 group-hover:text-indigo-300 shrink-0 transition-colors" />
            </button>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={onOpenLogin}
                className="flex items-center justify-center gap-1.5 py-2 px-2 bg-indigo-950/80 hover:bg-indigo-900/90 text-indigo-300 border border-indigo-700/60 rounded-xl text-[11px] font-bold transition-all cursor-pointer"
                title="Buka Halaman Login / Switch Akun"
              >
                <LogIn className="w-3.5 h-3.5 text-indigo-400" />
                <span>Ganti Akun</span>
              </button>

              <button
                onClick={logout}
                className="flex items-center justify-center gap-1.5 py-2 px-2 bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border border-rose-800/80 rounded-xl text-[11px] font-bold transition-all cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5 text-rose-400" />
                <span>Keluar</span>
              </button>
            </div>
          </div>
        </div>
      </aside>

      {/* MOBILE TOP HEADER (md:hidden) */}
      <header className="md:hidden sticky top-0 z-30 bg-slate-900 border-b border-slate-800 px-4 py-3 text-white flex items-center justify-between shadow-md">
        <button
          onClick={() => setActiveTab('dashboard')}
          className="flex items-center gap-2 font-extrabold text-base"
        >
          <div className="w-8 h-8 rounded-xl bg-indigo-600 flex items-center justify-center text-white font-black text-sm">
            IM
          </div>
          <span className="tracking-tight">
            IMEDIN <span className="text-indigo-400 font-light">OS</span>
          </span>
        </button>

        <div className="flex items-center gap-2">
          <button
            onClick={onOpenScanner}
            className="p-2 bg-indigo-600 text-white rounded-xl font-bold text-xs flex items-center gap-1 cursor-pointer"
          >
            <ScanLine className="w-4 h-4" />
          </button>

          <button
            onClick={() => setShowProfileModal(true)}
            className="px-2.5 py-1.5 bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-slate-200 flex items-center gap-1.5 cursor-pointer hover:bg-slate-700"
          >
            {currentProfile.avatar_url ? (
              <img
                src={currentProfile.avatar_url}
                alt={currentProfile.nama}
                className="w-4 h-4 rounded-full object-cover"
              />
            ) : (
              <span className="w-2 h-2 rounded-full bg-emerald-400" />
            )}
            <span>{currentProfile.role}</span>
          </button>
        </div>
      </header>

      {/* MOBILE BOTTOM NAVBAR (md:hidden fixed bottom-0 left-0 right-0 z-40) */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-slate-900 border-t border-slate-800 px-2 py-2 flex justify-around items-center text-slate-400 shadow-[0_-10px_40px_-10px_rgba(0,0,0,0.5)]">
        {allowedMenuItems.slice(0, 3).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id && !showMobileMenu;

          return (
            <button
              key={item.id}
              onClick={() => { setActiveTab(item.id); setShowMobileMenu(false); }}
              className={`flex flex-col items-center justify-center py-1 px-2 rounded-2xl transition-all relative ${
                isActive
                  ? 'text-white bg-indigo-600 font-bold px-3 shadow-md shadow-indigo-950'
                  : 'hover:text-slate-200'
              }`}
            >
              <Icon className="w-5 h-5 mb-0.5" />
              <span className="text-[10px] tracking-tight">{item.label.split(' ')[0]}</span>
              {item.badge ? (
                <span className="absolute -top-1 -right-1 bg-rose-500 text-white font-bold text-[9px] w-4 h-4 rounded-full flex items-center justify-center border border-slate-900">
                  {item.badge}
                </span>
              ) : null}
            </button>
          );
        })}

        {allowedMenuItems.length > 3 && (
          <button
            onClick={() => setShowMobileMenu(!showMobileMenu)}
            className={`flex flex-col items-center justify-center py-1 px-2 rounded-2xl transition-all relative ${
              showMobileMenu
                ? 'text-white bg-indigo-600 font-bold px-3 shadow-md shadow-indigo-950'
                : 'hover:text-slate-200'
            }`}
          >
            <Menu className="w-5 h-5 mb-0.5" />
            <span className="text-[10px] tracking-tight">Lainnya</span>
            {allowedMenuItems.slice(3).some(item => item.badge) ? (
              <span className="absolute -top-1 -right-1 bg-rose-500 text-white font-bold text-[9px] w-3 h-3 rounded-full flex items-center justify-center border border-slate-900" />
            ) : null}
          </button>
        )}
      </nav>

      {/* MOBILE FULL MENU MODAL */}
      {showMobileMenu && (
        <div 
          className="md:hidden fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm flex items-end"
          onClick={() => setShowMobileMenu(false)}
        >
          <div 
            className="w-full bg-slate-900 border-t border-slate-800 rounded-t-3xl pt-6 pb-24 px-6 animate-in slide-in-from-bottom-full duration-200 shadow-[0_-10px_40px_-10px_rgba(0,0,0,0.5)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-bold text-white text-lg">Menu Utama</h3>
              <button onClick={() => setShowMobileMenu(false)} className="text-slate-400 p-2 hover:bg-slate-800 rounded-full">
                <X className="w-6 h-6" />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-y-6 gap-x-2">
              {allowedMenuItems.map((item) => {
                const Icon = item.icon;
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => { setActiveTab(item.id); setShowMobileMenu(false); }}
                    className={`flex flex-col items-center gap-2 group relative`}
                  >
                    <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${
                      isActive 
                        ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' 
                        : 'bg-slate-800 text-slate-400 group-hover:bg-slate-700 group-hover:text-white'
                    }`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <span className={`text-[10px] text-center leading-tight px-1 ${isActive ? 'text-indigo-400 font-bold' : 'text-slate-400'}`}>
                      {item.label}
                    </span>
                    {item.badge ? (
                      <span className="absolute top-0 right-1 bg-rose-500 text-white font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-slate-900 shadow-md">
                        {item.badge}
                      </span>
                    ) : null}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {showRoleMenu && renderRoleMenuModal()}
      <UserProfileModal
        isOpen={showProfileModal}
        onClose={() => setShowProfileModal(false)}
        onOpenLogin={onOpenLogin}
      />
    </>
  );
};
