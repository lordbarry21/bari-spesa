import { ExpenseMapCard } from '../dashboard/ExpenseMapCard';
import { VibeMeterCard } from '../dashboard/VibeMeterCard';
import type { Transaction } from '../transactions/types';

interface StatsPageProps {
  categoryExpense: Record<string, number>;
  totalExpense: number;
  totalIncome: number;
  totalBalance: number;
  transactions: Transaction[];
}

export function StatsPage({ categoryExpense, totalExpense, totalIncome, totalBalance, transactions }: StatsPageProps) {
  return (
    <div className="w-full flex flex-col gap-6 animate-in slide-in-from-bottom-8 fade-in duration-500 pb-20">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-gutter">
        <div className="col-span-1 md:col-span-2">
          <ExpenseMapCard 
            categoryExpense={categoryExpense} 
            totalExpense={totalExpense} 
            totalIncome={totalIncome}
          />
        </div>
        <div className="col-span-1 md:col-span-2">
          <VibeMeterCard 
            totalBalance={totalBalance} 
            totalIncome={totalIncome}
            totalExpense={totalExpense}
            transactions={transactions}
          />
        </div>
      </div>
    </div>
  );
}
