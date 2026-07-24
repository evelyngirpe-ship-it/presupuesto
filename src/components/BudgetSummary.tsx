/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { Wallet, TrendingUp, CreditCard, Edit2 } from 'lucide-react';
import { useState, useEffect } from 'react';

interface BudgetSummaryProps {
  monthlyBudget: number;
  totalSpent: number;
  availableBalance: number;
  onUpdateBudget: (budget: number) => void;
}

export default function BudgetSummary({ monthlyBudget, totalSpent, availableBalance, onUpdateBudget }: BudgetSummaryProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [editValue, setEditValue] = useState(monthlyBudget.toString());
  const spentPercentage = (totalSpent / monthlyBudget) * 100;
  const isPositive = availableBalance >= 0;

  useEffect(() => {
    setEditValue(monthlyBudget.toString());
  }, [monthlyBudget]);

  const handleBudgetSubmit = () => {
    const val = Number(editValue);
    if (!isNaN(val) && val > 0) {
      onUpdateBudget(val);
    }
    setIsEditing(false);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
      {/* Monthly Budget Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-[#161b2c] p-7 rounded-[2rem] border border-slate-800/50 shadow-2xl flex flex-col relative overflow-hidden group"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-5">
            <div className="p-3.5 bg-indigo-500/10 rounded-2xl text-indigo-400 border border-indigo-500/20">
              <Wallet size={22} />
            </div>
            <span className="text-slate-400 text-xs font-bold uppercase tracking-widest">Presupuesto mensual</span>
          </div>
          <button 
            onClick={() => setIsEditing(!isEditing)}
            className="p-2 hover:bg-white/5 rounded-lg text-slate-500 hover:text-white transition-colors"
          >
            <Edit2 size={16} />
          </button>
        </div>

        <div className="flex items-baseline gap-2 mb-6">
          {isEditing ? (
            <div className="flex items-center gap-2 w-full">
              <span className="text-3xl font-bold text-white">$</span>
              <input 
                type="number"
                value={editValue}
                onChange={(e) => setEditValue(e.target.value)}
                onBlur={handleBudgetSubmit}
                onKeyDown={(e) => e.key === 'Enter' && handleBudgetSubmit()}
                autoFocus
                className="bg-slate-900 border border-indigo-500/30 rounded-xl px-3 py-1 text-3xl font-bold text-white w-full outline-none focus:ring-2 focus:ring-indigo-500/20 transition-all"
              />
            </div>
          ) : (
            <>
              <span className="text-3xl font-bold text-white">$ {monthlyBudget.toLocaleString('es-CO')}</span>
              <span className="text-slate-500 text-sm font-medium">COP</span>
            </>
          )}
        </div>
        <div className="mt-auto">
          <div className="h-1.5 w-full bg-slate-800/50 rounded-full overflow-hidden">
            <div className="h-full bg-gradient-to-r from-indigo-600 to-indigo-400 w-full" />
          </div>
          <p className="mt-3 text-[11px] text-slate-500 font-bold uppercase tracking-wider">100% del presupuesto</p>
        </div>
      </motion.div>

      {/* Total Spent Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-[#161b2c] p-7 rounded-[2rem] border border-slate-800/50 shadow-2xl flex flex-col relative overflow-hidden"
      >
        <div className="flex items-center gap-5 mb-6">
          <div className="p-3.5 bg-rose-500/10 rounded-2xl text-rose-400 border border-rose-500/20">
            <TrendingUp size={22} className="rotate-180" />
          </div>
          <span className="text-slate-400 text-xs font-bold uppercase tracking-widest">Total gastado</span>
        </div>
        <div className="flex items-baseline gap-2 mb-6">
          <span className="text-3xl font-bold text-white">$ {totalSpent.toLocaleString('es-CO')}</span>
          <span className="text-slate-500 text-sm font-medium">COP</span>
        </div>
        <div className="mt-auto">
          <div className="h-1.5 w-full bg-slate-800/50 rounded-full overflow-hidden">
            <motion.div 
              initial={{ width: 0 }}
              animate={{ width: `${spentPercentage}%` }}
              transition={{ duration: 1.5, ease: "easeOut" }}
              className="h-full bg-gradient-to-r from-rose-600 to-rose-400"
            />
          </div>
          <p className="mt-3 text-[11px] text-slate-500 font-bold uppercase tracking-wider">{Math.round(spentPercentage)}% del presupuesto</p>
        </div>
      </motion.div>

      {/* Available Balance Card */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className={`bg-gradient-to-br ${isPositive ? 'from-[#1c243d] to-[#12182b] border-indigo-500/30 shadow-[0_0_40px_rgba(79,70,229,0.15)]' : 'from-rose-900/20 to-rose-950/40 border-rose-500/30 shadow-[0_0_40px_rgba(244,63,94,0.1)]'} p-7 rounded-[2rem] border flex flex-col relative overflow-hidden transition-colors duration-500`}
      >
        <div className="flex items-center gap-5 mb-6">
          <div className={`p-3.5 ${isPositive ? 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30' : 'bg-rose-500/20 text-rose-300 border-rose-500/30'} rounded-2xl border`}>
            <CreditCard size={22} />
          </div>
          <span className={`${isPositive ? 'text-slate-300' : 'text-rose-300'} text-xs font-bold uppercase tracking-widest`}>Saldo disponible</span>
        </div>
        <div className="flex items-baseline gap-2 mb-6">
          <span className={`text-3xl font-bold ${isPositive ? 'text-emerald-400' : 'text-rose-400'}`}>$ {availableBalance.toLocaleString('es-CO')}</span>
          <span className="text-slate-500 text-sm font-medium">COP</span>
        </div>
        <div className="mt-auto">
          <p className={`text-[11px] ${isPositive ? 'text-slate-400' : 'text-rose-400'} font-bold uppercase tracking-wider`}>
            {isPositive ? `${Math.round(100 - spentPercentage)}% del presupuesto restante` : 'Presupuesto excedido'}
          </p>
        </div>
        {/* Subtle background glow */}
        <div className={`absolute -top-24 -right-24 w-48 h-48 ${isPositive ? 'bg-indigo-600/10' : 'bg-rose-600/10'} blur-[80px] rounded-full transition-colors duration-500`} />
      </motion.div>
    </div>
  );
}
