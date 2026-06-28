import React from 'react';
import type { Transaction } from './types';
import { formatRupiah } from '../../utils/formatters';

interface TransactionItemProps {
  transaction: Transaction;
  onDelete: (id: string) => void;
}

export const TransactionItem: React.FC<TransactionItemProps> = ({ transaction: t, onDelete }) => {
  const isIncome = t.type === 'income';
  
  const getIcon = () => {
    if (isIncome) return 'payments';
    if (t.category === 'Food & Beverage') return 'local_dining';
    if (t.category === 'Transport') return 'directions_car';
    if (t.category === 'Bills') return 'receipt_long';
    return 'sports_esports';
  };

  const getCategoryColor = () => {
    if (isIncome) return 'text-primary bg-primary/10 border-primary/20';
    if (t.category === 'Food & Beverage') return 'text-[#ffb95f] bg-[#ffb95f]/10 border-[#ffb95f]/20';
    if (t.category === 'Transport') return 'text-primary bg-primary/10 border-primary/20';
    if (t.category === 'Bills') return 'text-error bg-error/10 border-error/20';
    return 'text-secondary bg-secondary/10 border-secondary/20';
  };

  return (
    <div className="group flex items-center justify-between p-4 bg-surface-container/50 hover:bg-surface-container-high/70 rounded-xl transition-all border border-white/5 hover:border-white/10">
      <div className="flex items-center gap-4">
        <div className={`w-12 h-12 rounded-full flex items-center justify-center text-xl border ${getCategoryColor()}`}>
          <span className="material-symbols-outlined">{getIcon()}</span>
        </div>
        <div>
          <div className="font-headline-md text-body-lg text-white capitalize">{t.description}</div>
          <div className="font-body-md text-label-sm text-on-surface-variant flex flex-wrap items-center gap-2 mt-1">
            <span>{new Date(t.date).toLocaleDateString('id-ID', {day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit'})}</span>
            <span className="w-1 h-1 rounded-full bg-on-surface-variant/50"></span>
            <span>{t.category}</span>
            <span className="w-1 h-1 rounded-full bg-on-surface-variant/50"></span>
            <span className="text-secondary italic">{t.vibe_check}</span>
          </div>
        </div>
      </div>
      <div className="flex items-center gap-3">
        <div className={`font-headline-md text-headline-md text-right ${isIncome ? 'text-primary' : 'text-white'}`}>
          {isIncome ? '+' : '-'}{formatRupiah(t.amount)}
        </div>
        <button 
          onClick={() => onDelete(t.id)}
          className="opacity-0 group-hover:opacity-100 p-2 text-on-surface-variant hover:text-error hover:bg-error/10 rounded-full transition-all flex items-center justify-center"
          title="Hapus Transaksi"
        >
          <span className="material-symbols-outlined">delete</span>
        </button>
      </div>
    </div>
  );
};
