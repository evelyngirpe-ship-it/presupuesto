/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type View = 'dashboard' | 'movements' | 'detail' | 'add' | 'add-income';

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  date: string;
  description: string;
  type: 'income' | 'expense';
  paymentMethod?: string;
  notes?: string;
}

export interface BudgetData {
  monthlyBudget: number;
  totalSpent: number;
  totalIncome: number;
  availableBalance: number;
  expenses: Transaction[];
  dailySpending: { day: number; amount: number }[];
}
