import React from 'react';
import type { Transaction } from '../transactions/types';

interface VibeMeterCardProps {
  totalBalance: number;
  totalIncome: number;
  totalExpense: number;
  transactions: Transaction[];
}

export const VibeMeterCard: React.FC<VibeMeterCardProps> = ({
  totalBalance,
  totalIncome,
  totalExpense,
  transactions,
}) => {
  // 1. Calculate Persentase Sisa
  let persentaseSisa = 100;
  if (totalIncome > 0) {
    persentaseSisa = Math.max(0, Math.min(100, (totalBalance / totalIncome) * 100));
  } else if (totalExpense > 0) {
    persentaseSisa = 0; // Negative balance / no income
  }

  // 2. Kualitatif: check for consecutive or excessive Leisure / Impulsive spends
  const recentExpenses = transactions
    .filter(t => t.type === 'expense')
    .slice(-3); // Get last 3 expenses

  const leisureCount = recentExpenses.filter(t => t.category === 'Leisure').length;
  const hasImpulsiveRecent = recentExpenses.some(t => t.vibe_check === 'Impulsif');

  // 3. Determine the vibe level based on user's exact criteria
  let statusText = "Sultan Mode 😎";
  let description = "Kesehatan keuanganmu berada di puncak. Bebas stres finansial!";
  let badgeText = "Sangat Aman";
  let icon = "diamond";
  let colorClass = "text-primary border-primary/20 bg-primary/10";
  let progressColor = "bg-primary shadow-[0_0_12px_rgba(78,222,163,0.5)]";
  let bgGradient = "from-primary/15 to-transparent";

  // Check Level 3: Sangat Kritis / Dompet Menangis 🥺
  // Kapan muncul? Saat sisa uang sudah di bawah 20% akibat terlalu banyak pengeluaran impulsif atau minus.
  if (persentaseSisa < 20 || totalBalance < 0 || (persentaseSisa < 30 && hasImpulsiveRecent)) {
    statusText = "Dompet Menangis 🥺";
    description = "Sisa uang sangat kritis! Hentikan segala pengeluaran tersier/impulsif.";
    badgeText = "Kondisi Bahaya";
    icon = "heart_broken";
    colorClass = "text-error border-error/20 bg-error/10";
    progressColor = "bg-error shadow-[0_0_12px_rgba(255,180,171,0.5)]";
    bgGradient = "from-error/15 to-transparent";
  }
  // Check Level 2: Bertahan Hidup / Rem Dulu 😐
  // Kapan muncul? Saat pengeluaran mulai menyentuh 40%-60% dari total pemasukan (sisa saldo 40%-60%),
  // atau AI mendeteksi terlalu banyak transaksi di kategori Leisure (hiburan).
  else if (
    (persentaseSisa >= 20 && persentaseSisa < 70) || 
    leisureCount >= 2
  ) {
    statusText = "Rem Dulu 😐";
    description = "Mulai siaga. Kontrol pengeluaran tidak penting sebelum dompet jebol!";
    badgeText = "Kondisi Siaga";
    icon = "warning";
    colorClass = "text-tertiary border-tertiary/20 bg-tertiary/10";
    progressColor = "bg-tertiary shadow-[0_0_12px_rgba(255,185,95,0.5)]";
    bgGradient = "from-tertiary/15 to-transparent";
  }

  // Handle blank slate
  if (transactions.length === 0) {
    statusText = "Fresh Start 🌱";
    description = "Mulai catat transaksi pertamamu untuk melihat Financial Vibe-mu!";
    badgeText = "Siap Mulai";
    icon = "menu_book";
    colorClass = "text-secondary border-secondary/20 bg-secondary/10";
    progressColor = "bg-secondary";
    bgGradient = "from-secondary/10 to-transparent";
  }

  return (
    <div className="col-span-2 md:col-span-4 bento-card p-md flex flex-col justify-between min-h-[190px] relative overflow-hidden group">
      {/* Background Glow */}
      <div className={`absolute top-0 right-0 bottom-0 left-0 bg-gradient-to-br ${bgGradient} opacity-30 pointer-events-none transition-all duration-500 group-hover:opacity-45`}></div>
      
      {/* Header */}
      <div className="flex justify-between items-start mb-2 z-10">
        <div>
          <h2 className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant">Financial Vibe</h2>
          <span className={`inline-block text-[10px] font-bold px-2 py-0.5 mt-1 rounded-full border ${colorClass}`}>
            {badgeText}
          </span>
        </div>
        <span className={`material-symbols-outlined text-3xl ${colorClass.split(' ')[0]} transition-transform duration-300 group-hover:scale-110`} style={{ fontVariationSettings: "'FILL' 1" }}>
          {icon}
        </span>
      </div>

      {/* Vibe Status and Rationale */}
      <div className="mt-4 z-10">
        <div className={`font-headline-md text-headline-md ${colorClass.split(' ')[0]} flex items-center gap-1.5`}>
          {statusText}
        </div>
        <p className="font-body-md text-xs text-on-surface-variant mt-1 leading-relaxed">
          {description}
        </p>
      </div>

      {/* Progress & Stat */}
      <div className="mt-4 z-10 w-full">
        <div className="flex justify-between items-center text-[11px] font-medium text-on-surface-variant mb-1">
          <span>Rasio Sisa Saldo</span>
          <span className="font-bold">{Math.round(persentaseSisa)}%</span>
        </div>
        <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
          <div 
            className={`h-full ${progressColor} transition-all duration-700 ease-out`} 
            style={{ width: `${persentaseSisa}%` }}
          ></div>
        </div>
      </div>
    </div>
  );
};
