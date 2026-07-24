/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { ArrowLeft, Utensils, Bus, Zap, ShoppingBag, Clapperboard, Banknote, Calendar } from 'lucide-react';
import { Transaction } from '../types';

interface MovementsViewProps {
  expenses: Transaction[];
  onBack: () => void;
  onSelectExpense: (expense: Transaction) => void;
  onAddExpense: () => void;
}

const categoryIcons: Record<string, any> = {
  'Alimentación': { icon: Utensils, color: 'bg-orange-500/10 text-orange-400 border-orange-500/20' },
  'Transporte': { icon: Bus, color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  'Servicios públicos': { icon: Zap, color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' },
  'Ropa y compras personales': { icon: ShoppingBag, color: 'bg-purple-500/10 text-purple-400 border-purple-500/20' },
  'Entretenimiento y ocio': { icon: Clapperboard, color: 'bg-pink-500/10 text-pink-400 border-pink-500/20' },
};

export default function MovementsView({ expenses, onBack, onSelectExpense, onAddExpense }: MovementsViewProps) {
  const expenseTransactions = expenses.filter(e => e.type === 'expense');
  const hasExpenses = expenseTransactions.length > 0;

  return (
    <motion.div 
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
    >
      {/* Backdrop */}
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onBack}
        className="absolute inset-0 bg-[#0b0d17]/80 backdrop-blur-md"
      />

      {/* Modal Content */}
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.9, y: 20 }}
        className="relative w-full max-w-3xl max-h-[85vh] flex flex-col gap-6"
      >
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-3 bg-slate-800/50 hover:bg-slate-700 rounded-2xl text-white transition-colors shadow-lg"
          >
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-2xl font-bold text-white tracking-tight">Movimientos</h2>
        </div>

        <div className="bg-[#161b2c] rounded-[2.5rem] border border-slate-800/50 shadow-2xl overflow-hidden flex flex-col flex-grow">
          <div className="p-4 sm:p-8 overflow-y-auto">
            {hasExpenses ? (
              <div className="flex flex-col gap-3">
                {expenseTransactions.map((expense, index) => {
                  const cat = categoryIcons[expense.category] || { icon: ShoppingBag, color: 'bg-slate-800/50 text-slate-400 border-white/10' };
                  const Icon = cat.icon;
                  
                  return (
                    <motion.div 
                      key={expense.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.03 }}
                      onClick={() => onSelectExpense(expense)}
                      className="flex items-center justify-between p-4 sm:p-5 rounded-3xl hover:bg-white/5 transition-all group border border-transparent hover:border-white/10 cursor-pointer"
                    >
                      <div className="flex items-center gap-5">
                        <div className={`w-12 h-12 sm:w-14 sm:h-14 rounded-2xl ${cat.color.split(' ')[0]} flex items-center justify-center group-hover:scale-105 transition-transform text-2xl border ${cat.color.split(' ')[2]}`}>
                          <Icon size={24} className={cat.color.split(' ')[1]} />
                        </div>
                        <div>
                          <div className="text-base sm:text-lg font-bold text-white leading-tight mb-1">{expense.description}</div>
                          <div className="text-[10px] sm:text-xs text-slate-500 uppercase font-bold tracking-widest">{expense.date} • {expense.category}</div>
                        </div>
                      </div>
                      <div className="text-lg sm:text-xl font-bold text-slate-200">
                        - $ {expense.amount.toLocaleString('es-CO')}
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 text-center">
                <div className="w-20 h-20 bg-slate-800/50 rounded-3xl flex items-center justify-center text-slate-600 mb-8">
                  <Calendar size={40} />
                </div>
                <h3 className="text-2xl font-black text-white mb-2">Tus gastos van a vivir aquí</h3>
                <p className="text-slate-500 font-medium max-w-xs mb-10">
                  Cada vez que pagues algo, lo registras y aparece en esta lista
                </p>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={onAddExpense}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-10 py-5 rounded-2xl font-black shadow-xl shadow-indigo-500/20 transition-all"
                >
                  Registrar gasto
                </motion.button>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
