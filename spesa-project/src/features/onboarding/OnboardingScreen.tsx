import React, { useState } from 'react';
import { formatRupiah } from '../../utils/formatters';

interface OnboardingScreenProps {
  onSave: (amount: number) => void;
  onSkip: () => void;
  isLoading: boolean;
}

export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ onSave, onSkip, isLoading }) => {
  const [inputValue, setInputValue] = useState('');

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Hanya izinkan angka
    const numericValue = e.target.value.replace(/[^0-9]/g, '');
    setInputValue(numericValue);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const amount = parseInt(inputValue, 10);
    if (!isNaN(amount) && amount > 0) {
      onSave(amount);
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-background/90 backdrop-blur-3xl px-6">
      {/* Ambient Glows */}
      <div className="absolute top-1/4 left-1/4 w-[50vw] h-[50vw] bg-primary-container/20 rounded-full blur-[120px] pointer-events-none mix-blend-screen animate-pulse duration-5000"></div>
      <div className="absolute bottom-1/4 right-1/4 w-[40vw] h-[40vw] bg-secondary-container/20 rounded-full blur-[100px] pointer-events-none mix-blend-screen animate-pulse duration-7000"></div>
      
      <div className="w-full max-w-[500px] bg-surface-container/60 backdrop-blur-2xl border border-outline-variant/30 rounded-3xl p-8 shadow-[0_8px_40px_0_rgba(0,0,0,0.4)] relative z-10 animate-fade-in-up">
        <div className="text-center mb-8">
          <div className="w-16 h-16 rounded-full bg-primary/20 border border-primary/30 flex items-center justify-center mx-auto mb-4 text-primary">
            <span className="material-symbols-outlined text-3xl">account_balance_wallet</span>
          </div>
          <h2 className="font-display-md text-display-md text-on-surface mb-2">Setup Modal Awal</h2>
          <p className="font-body-md text-body-md text-on-surface-variant/80">
            Ayo masukkan total saldo gabungan Anda saat ini (Rekening, Dana, Gopay, dll) agar Spesa bisa melacaknya dari angka nyata.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <div className="flex flex-col gap-2 relative">
            <label className="text-label-sm text-on-surface-variant font-medium">Total Saldo Gabungan</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant font-headline-md">Rp</span>
              <input 
                type="text" 
                value={inputValue ? parseInt(inputValue).toLocaleString('id-ID') : ''}
                onChange={handleInputChange}
                placeholder="0"
                disabled={isLoading}
                className="w-full bg-surface-container-highest border border-outline-variant/50 rounded-xl py-4 pl-12 pr-4 text-on-surface font-headline-md text-2xl placeholder:text-on-surface-variant/30 focus:outline-none focus:border-primary/50 focus:ring-1 focus:ring-primary/50 transition-all text-right"
                autoFocus
              />
            </div>
            {inputValue && parseInt(inputValue) > 0 && (
              <p className="text-xs text-primary text-right mt-1 animate-fade-in-up">
                Terbaca: {formatRupiah(parseInt(inputValue))}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-3 mt-4">
            <button 
              type="submit" 
              disabled={isLoading || !inputValue || parseInt(inputValue) <= 0}
              className="w-full bg-primary-container text-on-primary-container font-label-lg rounded-xl py-4 px-6 hover:brightness-110 active:scale-[0.98] transition-all duration-200 shadow-lg disabled:opacity-50 flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-on-primary-container" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Menyimpan...
                </>
              ) : (
                "Simpan & Mulai Petualangan"
              )}
            </button>
            <button 
              type="button"
              onClick={onSkip}
              disabled={isLoading}
              className="w-full bg-transparent text-on-surface-variant/70 hover:text-on-surface font-label-md rounded-xl py-3 px-6 hover:bg-white/5 active:scale-[0.98] transition-all duration-200"
            >
              Lewati (Mulai dari Nol)
            </button>
          </div>
        </form>
      </div>

      <style>{`
        @keyframes fadeInUp {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-up {
          animation: fadeInUp 0.8s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
};
