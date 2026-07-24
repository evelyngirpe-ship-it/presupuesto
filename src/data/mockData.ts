/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BudgetData } from '../types';

export const MOCK_DATA: BudgetData = {
  monthlyBudget: 3500000,
  totalSpent: 2150000,
  totalIncome: 0,
  availableBalance: 1350000,
  expenses: [
    {
      id: '1',
      amount: 125000,
      category: 'Alimentación',
      date: '2026-07-23',
      description: 'Mercado semanal',
      type: 'expense'
    },
    {
      id: '2',
      amount: 45000,
      category: 'Transporte',
      date: '2026-07-22',
      description: 'Recarga Transmilenio',
      type: 'expense'
    },
    {
      id: '3',
      amount: 380000,
      category: 'Servicios públicos',
      date: '2026-07-20',
      description: 'Pago luz y agua',
      type: 'expense'
    },
    {
      id: '4',
      amount: 85000,
      category: 'Entretenimiento y ocio',
      date: '2026-07-19',
      description: 'Cine y cena',
      type: 'expense'
    },
    {
      id: '5',
      amount: 120000,
      category: 'Ropa y compras personales',
      date: '2026-07-18',
      description: 'Camiseta nueva',
      type: 'expense'
    }
  ],
  dailySpending: [
    { day: 1, amount: 50000 },
    { day: 2, amount: 15000 },
    { day: 3, amount: 80000 },
    { day: 4, amount: 20000 },
    { day: 5, amount: 45000 },
    { day: 6, amount: 120000 },
    { day: 7, amount: 30000 },
    { day: 8, amount: 55000 },
    { day: 9, amount: 10000 },
    { day: 10, amount: 250000 },
    { day: 11, amount: 40000 },
    { day: 12, amount: 15000 },
    { day: 13, amount: 90000 },
    { day: 14, amount: 20000 },
    { day: 15, amount: 60000 },
    { day: 16, amount: 110000 },
    { day: 17, amount: 35000 },
    { day: 18, amount: 120000 },
    { day: 19, amount: 85000 },
    { day: 20, amount: 380000 },
    { day: 21, amount: 25000 },
    { day: 22, amount: 45000 },
    { day: 23, amount: 125000 }
  ]
};

export const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('es-CO', {
    style: 'currency',
    currency: 'COP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(value);
};
