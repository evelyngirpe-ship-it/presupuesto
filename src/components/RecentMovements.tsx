/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Utensils, Bus, Zap, ShoppingBag, Clapperboard, Banknote } from 'lucide-react';
import { Transaction } from '../types';

interface RecentMovementsProps {
  expenses: Transaction[];
  onViewAll: () => void;
  onSelectExpense: (expense: Transaction) => void;
}

const categoryIcons: Record<string, any> = {
  'Alimentación': { icon: Utensils, color: 'bg-orange-500/10 text-orange-400 border-orange-500/20' },
  'Transporte': { icon: Bus, color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  'Servicios públicos': { icon: Zap, color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' },
  'Ropa y compras personales': { icon: ShoppingBag, color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  'Entretenimiento y ocio': { icon: Clapperboard, color: 'bg-pink-500/10 text-pink-400 border-pink-500/20' },
  'Income': { icon: Banknote, color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' }
};

export default function RecentMovements({ expenses, onViewAll, onSelectExpense }: RecentMovementsProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.4 }}
      className="bg-[#161b2c] p-8 rounded-[2rem] border border-slate-800/50 shadow-2xl h-full flex flex-col"
    >
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-xl font-bold text-white tracking-tight">Últimos Movimientos</h3>
        <button 
          onClick={onViewAll}
          className="text-indigo-400 hover:text-indigo-300 text-xs font-bold uppercase tracking-widest transition-colors"
        >
          Ver todos
        </button>
      </div>

      <div className="flex flex-col gap-2 flex-grow">
        {expenses.map((expense, index) => {
          const isIncome = expense.type === 'income';
          const cat = isIncome 
            ? categoryIcons['Income']
            : categoryIcons[expense.category] || { icon: ShoppingBag, color: 'bg-slate-800/50 text-slate-400 border-white/10' };
          
          const Icon = cat.icon;
          const bgClass = cat.color.split(' ')[0];
          const textClass = cat.color.split(' ')[1];
          const borderClass = cat.color.split(' ')[2];
          
          return (
            <motion.div 
              key={expense.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 + (index * 0.1) }}
              onClick={() => onSelectExpense(expense)}
              className="flex items-center justify-between p-3.5 rounded-2xl hover:bg-white/5 transition-colors group border border-transparent hover:border-white/10 cursor-pointer"
            >
              <div className="flex items-center gap-4">
                <div className={`w-12 h-12 rounded-2xl ${bgClass} flex items-center justify-center group-hover:scale-105 transition-transform text-xl border ${borderClass}`}>
                  <Icon size={20} className={textClass} />
                </div>
                <div>
                  <div className="text-[15px] font-bold text-white leading-tight mb-1">{expense.description}</div>
                  <div className="text-[11px] text-slate-500 uppercase font-bold tracking-widest">{expense.date} • {isIncome ? 'Ingreso' : expense.category}</div>
                </div>
              </div>
              <div className={`text-[15px] font-bold ${isIncome ? 'text-emerald-400' : 'text-slate-200'}`}>
                {isIncome ? '+' : '-'} $ {expense.amount.toLocaleString('es-CO')}
              </div>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
}
