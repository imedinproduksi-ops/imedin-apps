import React, { useState } from 'react';
import { useApp } from '../context/AppContext';
import { UserRole } from '../types';
import { LogIn, X, Lock, Mail, CheckCircle2 } from 'lucide-react';
import { ImedinLogo } from './ImedinLogo';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const LoginModal: React.FC<LoginModalProps> = ({ isOpen, onClose }) => {
  const { login } = useApp();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');

  React.useEffect(() => {
    if (!isOpen) return;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = '';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) {
      setErrorMessage('Silakan masukkan alamat email akun Anda.');
      return;
    }
    setErrorMessage('');
    
    let role: UserRole = 'Publik';
    if (email.trim().toLowerCase() === 'fandiimedin@gmail.com' && password === '123456') {
      role = 'Admin';
    } else if (email.trim().toLowerCase().includes('teknisi')) {
      role = 'Teknisi';
    } else if (email.trim().toLowerCase().includes('manajemen')) {
      role = 'Manajemen';
    } else {
      role = 'Admin';
    }

    const success = login(email, password, role);
    if (success) {
      setSuccessMessage('Berhasil masuk! Mengalihkan ke sistem...');
      setTimeout(() => {
        onClose();
        setSuccessMessage('');
      }, 500);
    } else {
      setErrorMessage('Terjadi kesalahan saat masuk.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-900/80 backdrop-blur-sm p-0 sm:p-5 overflow-y-auto">
      <div className="bg-white text-slate-900 rounded-t-3xl sm:rounded-3xl max-w-md w-full shadow-2xl overflow-hidden border-t sm:border border-slate-200 flex flex-col mt-auto sm:my-auto max-h-[92vh] sm:max-h-[90vh] animate-in slide-in-from-bottom-10 sm:slide-in-from-bottom-0 sm:zoom-in-95 duration-200">
        
        <div className="bg-slate-900 text-white p-5 sm:p-6 relative shrink-0">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="flex flex-col items-center text-center space-y-3 mt-2">
            <ImedinLogo variant="full" lightMode={false} height={36} />
            <div>
              <h3 className="text-lg sm:text-xl font-extrabold tracking-tight text-white mt-2">
                Masuk Ke Sistem Staff IMEDIN
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-1 font-medium">
                Portal Manajemen Inventaris & After-Sales Alkes
              </p>
            </div>
          </div>
        </div>

        <div className="p-5 sm:p-7 space-y-5 sm:space-y-6 overflow-y-auto flex-1">
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl text-xs sm:text-sm font-semibold flex items-start gap-2">
              <span className="shrink-0 mt-0.5">⚠️</span>
              <span>{errorMessage}</span>
            </div>
          )}
          {successMessage && (
            <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>{successMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                Alamat Email Staff
              </label>
              <div className="relative">
                <Mail className="w-5 h-5 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="nama@imedin.co.id"
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm font-medium text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-colors"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-bold text-slate-700 mb-2">
                Kata Sandi (Password)
              </label>
              <div className="relative">
                <Lock className="w-5 h-5 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-11 pr-4 py-3 bg-slate-50 border border-slate-300 rounded-xl text-sm font-medium text-slate-900 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 focus:bg-white transition-colors"
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-3.5 sm:py-3 bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-700 text-white font-bold rounded-xl shadow-md shadow-indigo-600/20 text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              <LogIn className="w-5 h-5" />
              <span>Masuk Ke Akun</span>
            </button>
          </form>
          
          <div className="text-center pt-2 pb-4 sm:pb-0">
             <p className="text-xs text-slate-500 font-medium">Bukan staff IMEDIN? <button type="button" onClick={onClose} className="text-indigo-600 font-bold hover:underline">Kembali ke Beranda Publik</button></p>
          </div>
        </div>
      </div>
    </div>
  );
};
