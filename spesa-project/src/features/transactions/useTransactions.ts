import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../../lib/supabase';
import type { Transaction, TransactionTotals } from './types';

const INITIAL_TRANSACTIONS: Transaction[] = [
  { 
    id: '1', user_id: 'dummy', type: 'income', description: 'Gaji Bulanan', amount: 5000000, 
    category: 'Income', vibe_check: 'Sultan Mode', 
    ai_comment: 'Wihh gajian turun! Jangan langsung abis buat checkout Shopee ya bos.', 
    date: new Date(Date.now() - 5 * 86400000).toISOString() 
  },
  { 
    id: '2', user_id: 'dummy', type: 'expense', description: 'Starbucks Caramel Macchiato', amount: 55000, 
    category: 'Food & Beverage', vibe_check: 'Impulsif', 
    ai_comment: 'Kopi elit nabung sulit. Inget cicilan woy!', 
    date: new Date(Date.now() - 3 * 86400000).toISOString() 
  },
  { 
    id: '3', user_id: 'dummy', type: 'expense', description: 'Langganan Netflix', amount: 186000, 
    category: 'Leisure', vibe_check: 'Santai', 
    ai_comment: 'Boleh lah self-reward dikit buat maraton drakor.', 
    date: new Date(Date.now() - 2 * 86400000).toISOString() 
  },
  { 
    id: '4', user_id: 'dummy', type: 'expense', description: 'Tagihan Listrik PLN', amount: 350000, 
    category: 'Bills', vibe_check: 'Tagihan Wajib', 
    ai_comment: 'Ikhlasin aja, namanya juga hidup butuh listrik.', 
    date: new Date(Date.now() - 1 * 86400000).toISOString() 
  },
  { 
    id: '5', user_id: 'dummy', type: 'expense', description: 'GoRide ke Kantor', amount: 25000, 
    category: 'Transport', vibe_check: 'Kebutuhan Pokok', 
    ai_comment: 'Bagus, setidaknya kamu gak naik ojek online VIP.', 
    date: new Date().toISOString() 
  }
];

export function useTransactions(userId: string | null) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // 1. Fetch transactions from Supabase on mount
  useEffect(() => {
    async function fetchTransactions() {
      if (!userId) {
        setTransactions([]);
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const { data, error } = await supabase
          .from('transactions')
          .select('*')
          .eq('user_id', userId)
          .order('date', { ascending: true });

        if (error) {
          // If table doesn't exist, we fall back to initial mock transactions so the app remains interactive
          if (error.code === 'PGRST116' || error.code === '42P01') {
            console.warn('[SPESA_WARN] Transactions table not found in Supabase. Using mock data.', error.message);
            setTransactions(INITIAL_TRANSACTIONS);
          } else {
            console.error('[SUPABASE_ERROR] Error fetching transactions:', error.code, error.message);
            setTransactions(INITIAL_TRANSACTIONS);
          }
        } else if (data) {
          setTransactions(data as Transaction[]);
        }
      } catch (err) {
        console.error('[SUPABASE_ERROR] Unexpected error fetching transactions:', err);
        setTransactions(INITIAL_TRANSACTIONS);
      } finally {
        setIsLoading(false);
      }
    }

    fetchTransactions();
  }, [userId]);

  // 2. Add transaction to Supabase
  const addTransaction = async (newTx: Omit<Transaction, 'id' | 'user_id' | 'date'>) => {
    if (!userId) return null;

    try {
      const { data, error } = await supabase
        .from('transactions')
        .insert([{
          user_id: userId,
          type: newTx.type,
          description: newTx.description,
          amount: newTx.amount,
          category: newTx.category,
          vibe_check: newTx.vibe_check,
          ai_comment: newTx.ai_comment
        }])
        .select()
        .single();

      if (error) {
        console.error('[SUPABASE_ERROR] Error inserting transaction:', error.code, error.message);
        // Optimistic UI/local fallback if table doesn't exist
        const fallbackTx: Transaction = {
          ...newTx,
          id: Date.now().toString(),
          user_id: userId,
          date: new Date().toISOString()
        };
        setTransactions(prev => [...prev, fallbackTx]);
        return fallbackTx;
      }

      if (data) {
        const addedTx = data as Transaction;
        setTransactions(prev => [...prev, addedTx]);
        return addedTx;
      }
    } catch (err) {
      console.error('[SUPABASE_ERROR] Unexpected error inserting transaction:', err);
      const fallbackTx: Transaction = {
        ...newTx,
        id: Date.now().toString(),
        user_id: userId,
        date: new Date().toISOString()
      };
      setTransactions(prev => [...prev, fallbackTx]);
      return fallbackTx;
    }
  };

  // 3. Delete transaction from Supabase
  const deleteTransaction = async (id: string) => {
    if (!userId) return;

    try {
      // Optimistic state update
      setTransactions(prev => prev.filter(t => t.id !== id));

      const { error } = await supabase
        .from('transactions')
        .delete()
        .eq('id', id)
        .eq('user_id', userId);

      if (error) {
        console.error('[SUPABASE_ERROR] Error deleting transaction:', error.code, error.message);
      }
    } catch (err) {
      console.error('[SUPABASE_ERROR] Unexpected error deleting transaction:', err);
    }
  };

  const totals: TransactionTotals = useMemo(() => {
    return transactions.reduce(
      (acc, curr) => {
        if (curr.type === 'income') {
          acc.totalBalance += curr.amount;
          acc.totalIncome += curr.amount;
        } else {
          acc.totalBalance -= curr.amount;
          acc.totalExpense += curr.amount;
          acc.categoryExpense[curr.category] = (acc.categoryExpense[curr.category] || 0) + curr.amount;
        }
        return acc;
      },
      {
        totalBalance: 0,
        totalIncome: 0,
        totalExpense: 0,
        categoryExpense: {} as Record<string, number>
      }
    );
  }, [transactions]);

  const clearAllTransactions = async () => {
    if (!userId) return;
    
    try {
      setTransactions([]);
      
      const { error } = await supabase
        .from('transactions')
        .delete()
        .eq('user_id', userId);
        
      if (error) {
        console.error('[SUPABASE_ERROR] Error clearing all transactions:', error.code, error.message);
      }
    } catch (err) {
      console.error('[SUPABASE_ERROR] Unexpected error clearing all transactions:', err);
    }
  };

  return {
    transactions,
    addTransaction,
    deleteTransaction,
    clearAllTransactions,
    totals,
    isLoading
  };
}
