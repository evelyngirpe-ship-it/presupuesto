/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Plus, ShoppingBag } from 'lucide-react';
import BudgetSummary from './BudgetSummary';
import DailySpendingChart from './DailySpendingChart';
import RecentMovements from './RecentMovements';
import { Transaction } from '../types';

interface DashboardViewProps {
  monthlyBudget: number;
  totalSpent: number;
  availableBalance: number;
  expenses: Transaction[];
  dailySpending: { day: number; amount: number }[];
  onAddExpense: () => void;
  onAddIncome: () => void;
  onUpdateBudget: (budget: number) => void;
  onViewMovements: () => void;
  onViewDetail: (expense: Transaction) => void;
}

export default function DashboardView({
  monthlyBudget,
  totalSpent,
  availableBalance,
  expenses,
  dailySpending,
  onAddExpense,
  onAddIncome,
  onUpdateBudget,
  onViewMovements,
  onViewDetail
}: DashboardViewProps) {
  return (
    <div className="flex flex-col gap-8">
      <BudgetSummary 
        monthlyBudget={monthlyBudget}
        totalSpent={totalSpent}
        availableBalance={availableBalance}
        onUpdateBudget={onUpdateBudget}
      />

      {/* Quick Actions Section */}
      <div className="flex flex-col items-center justify-center gap-6">
        <div className="text-center">
          <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-[10px] mb-4">Acciones rápidas</p>
        </div>
        <div className="flex flex-col sm:flex-row items-center gap-4 w-full max-w-2xl px-4">
          <motion.button
            whileHover={{ scale: 1.01, y: -1 }}
            whileTap={{ scale: 0.99 }}
            onClick={onAddIncome}
            className="w-full sm:flex-1 flex items-center justify-center gap-3 bg-emerald-600 hover:bg-emerald-500 text-white px-8 py-4 rounded-2xl font-black shadow-lg shadow-emerald-500/10 transition-all border border-emerald-400/20"
          >
            <Plus size={20} strokeWidth={3} />
            <span>Registrar Ingreso</span>
          </motion.button>
          <motion.button
            whileHover={{ scale: 1.01, y: -1 }}
            whileTap={{ scale: 0.99 }}
            onClick={onAddExpense}
            className="w-full sm:flex-1 flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-500 text-white px-8 py-4 rounded-2xl font-black shadow-lg shadow-indigo-500/10 transition-all border border-indigo-400/20"
          >
            <Plus size={20} strokeWidth={3} />
            <span>Registrar Gasto</span>
          </motion.button>
        </div>
      </div>

      {expenses.filter(e => e.type === 'expense').length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
          <div className="lg:col-span-3">
            <DailySpendingChart data={dailySpending} />
          </div>
          <div className="lg:col-span-2">
            <RecentMovements 
              expenses={expenses.filter(e => e.type === 'expense').slice(0, 5)} 
              onViewAll={onViewMovements}
              onSelectExpense={onViewDetail}
            />
          </div>
        </div>
      ) : (
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex-grow flex flex-col items-center justify-center py-20 px-4 text-center bg-[#161b2c]/20 rounded-[3rem] border border-slate-800/50 border-dashed"
        >
          <div className="w-20 h-20 bg-slate-800/50 rounded-3xl flex items-center justify-center text-slate-600 mb-8">
            <ShoppingBag size={40} />
          </div>
          <h3 className="text-3xl font-black text-white mb-4">Aún no hay gastos este mes</h3>
          <p className="text-slate-500 text-lg font-medium max-w-md mb-10">
            Registra el primero y empieza a ver en qué se va la plata
          </p>
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={onAddExpense}
            className="bg-indigo-600 hover:bg-indigo-500 text-white px-10 py-5 rounded-2xl font-black shadow-xl shadow-indigo-500/20 transition-all"
          >
            Registrar tu primer gasto
          </motion.button>
        </motion.div>
      )}
    </div>
  );
}
