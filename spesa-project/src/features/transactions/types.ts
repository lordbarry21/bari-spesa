export type TransactionType = 'income' | 'expense';
export type TransactionCategory = 'Income' | 'Food & Beverage' | 'Transport' | 'Bills' | 'Leisure';

export interface Transaction {
  id: string; // Updated to UUID string
  user_id: string; // Added Firebase UID
  type: TransactionType;
  description: string;
  amount: number;
  category: TransactionCategory;
  vibe_check: string;
  ai_comment: string;
  date: string;
}

export interface TransactionTotals {
  totalBalance: number;
  totalIncome: number;
  totalExpense: number;
  categoryExpense: Record<string, number>;
}
