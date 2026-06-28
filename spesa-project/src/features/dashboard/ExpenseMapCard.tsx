import React from 'react';
import { formatRupiah } from '../../utils/formatters';

interface ExpenseMapCardProps {
  categoryExpense: Record<string, number>;
  totalExpense: number;
  totalIncome?: number;
}

const CATEGORIES = [
  { name: 'Income', icon: 'account_balance_wallet', color: 'bg-[#4edea3]', colorText: 'text-[#4edea3]' },
  { name: 'Food & Beverage', icon: 'local_dining', color: 'bg-[#ffb95f]', colorText: 'text-[#ffb95f]' },
  { name: 'Transport', icon: 'directions_car', color: 'bg-[#ff7b72]', colorText: 'text-[#ff7b72]' },
  { name: 'Bills', icon: 'receipt_long', color: 'bg-error', colorText: 'text-error' },
  { name: 'Leisure', icon: 'sports_esports', color: 'bg-secondary', colorText: 'text-secondary' }
];

export const ExpenseMapCard: React.FC<ExpenseMapCardProps> = ({ categoryExpense, totalExpense, totalIncome = 0 }) => {
  const maxAmount = Math.max(totalExpense, totalIncome);

  const calculatePercentage = (amount: number) => {
    if (maxAmount === 0) return 0;
    return ((amount / maxAmount) * 100).toFixed(1);
  };

  return (
    <div className="col-span-4 md:col-span-4 bento-card p-md flex flex-col h-full min-h-[250px] md:min-h-auto row-span-2">
      <div className="flex justify-between items-center mb-6">
        <h2 className="font-label-sm text-label-sm uppercase tracking-widest text-on-surface-variant">Peta Arus Kas</h2>
        <span className="material-symbols-outlined text-on-surface-variant">pie_chart</span>
      </div>
      
      <div className="flex flex-col gap-4 flex-grow justify-center">
        {CATEGORIES.map(cat => {
          const amount = cat.name === 'Income' ? totalIncome : (categoryExpense[cat.name] || 0);
          
          if (amount === 0 && cat.name === 'Income' && totalExpense === 0) return null;

          const percentage = calculatePercentage(amount);
          return (
            <div key={cat.name} className="flex flex-col gap-2 group">
              <div className="flex justify-between font-label-md text-label-md">
                <span className="text-on-surface flex items-center gap-2">
                  <span className={`material-symbols-outlined text-[18px] ${cat.colorText}`}>{cat.icon}</span> 
                  {cat.name}
                </span>
                <span className="font-semibold text-white">{cat.name === 'Income' ? '+' : '-'}{formatRupiah(amount)}</span>
              </div>
              <div className="w-full bg-surface-container-high rounded-full h-1.5 overflow-hidden">
                <div 
                  className={`${cat.color} h-full rounded-full transition-all duration-1000 ease-out`} 
                  style={{ width: `${percentage}%` }}
                ></div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
