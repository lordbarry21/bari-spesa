import type { TransactionCategory, TransactionType } from '../transactions/types';

export interface ParseResult {
  type: TransactionType;
  description: string;
  amount: number;
  category: TransactionCategory;
  vibe_check: string;
  ai_comment: string;
}

export interface UseGeminiParserReturn {
  parseText: (text: string) => Promise<ParseResult>;
  isOnline: boolean;
  toggleOnline: () => void;
  isLoadingKey: boolean;
}
