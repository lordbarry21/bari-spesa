import React from 'react';
import type { Transaction } from './types';
import { TransactionItem } from './TransactionItem';

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => void;
}

export const TransactionList: React.FC<TransactionListProps> = ({ transactions, onDelete }) => {
  return (
    <div className="col-span-4 md:col-span-8 bento-card p-0 flex flex-col min-h-[300px] overflow-hidden">
      <div className="p-md border-b border-white/5 flex justify-between items-center bg-surface-container/30">
        <h2 className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant">Log Transaksi Terbaru</h2>
        <span className="px-3 py-1 bg-surface-container-high rounded-full font-label-sm text-label-sm text-on-surface-variant">
          {transactions.length} Item
        </span>
      </div>
      <div className="overflow-y-auto flex-grow p-4 space-y-2">
        {transactions.length === 0 && (
          <div className="text-center py-12 text-on-surface-variant/50">
            <span className="material-symbols-outlined text-4xl mb-3 block opacity-50">receipt_long</span>
            <p className="font-body-md text-body-md">Belum ada riwayat transaksi.</p>
          </div>
        )}
        <div className="flex flex-col-reverse gap-2">
          {transactions.map(t => (
            <TransactionItem key={t.id} transaction={t} onDelete={onDelete} />
          ))}
        </div>
      </div>
    </div>
  );
};
