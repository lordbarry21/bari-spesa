import React from 'react';
import { formatRupiah } from '../../utils/formatters';

interface BalanceCardProps {
  totalBalance: number;
}

export const BalanceCard: React.FC<BalanceCardProps> = ({ totalBalance }) => {
  const isHealthy = totalBalance >= 0;

  return (
    <div className={`col-span-4 md:col-span-8 bento-card ${isHealthy ? 'bento-glow-primary' : 'bg-error-container/20 border-error/30'} p-md flex flex-col justify-between min-h-[200px]`}>
      <div className="flex justify-between items-start">
        <h2 className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant">Sisa Saldo Hari ini</h2>
        <span className={`px-3 py-1 font-label-md text-label-md rounded-full flex items-center gap-1 border ${
          isHealthy 
            ? 'bg-primary/20 text-primary border-primary/30' 
            : 'bg-error/20 text-error border-error/30'
        }`}>
          <span className="material-symbols-outlined text-[16px]">
            {isHealthy ? 'check_circle' : 'warning'}
          </span> 
          {isHealthy ? 'Aman' : 'Defisit'}
        </span>
      </div>
      <div className="mt-auto">
        <div className="font-display-lg text-display-lg text-white">
          {formatRupiah(totalBalance)}
        </div>
        <p className="font-body-md text-body-md text-on-surface-variant mt-2">
          {isHealthy ? "Looking good! You're under budget today." : "Whoops! Saldo menipis, puasa dulu ya."}
        </p>
      </div>
    </div>
  );
};
