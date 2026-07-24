/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { ArrowLeft, Edit2, Calendar, Tag, CreditCard, AlignLeft, Info } from 'lucide-react';
import { Transaction } from '../types';

interface ExpenseDetailViewProps {
  expense: Transaction | null;
  onBack: () => void;
}

export default function ExpenseDetailView({ expense, onBack }: ExpenseDetailViewProps) {
  if (!expense) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-8"
      >
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onBack}
          className="absolute inset-0 bg-[#0b0d17]/80 backdrop-blur-md"
        />
        <motion.div 
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative bg-[#161b2c] p-12 rounded-[3rem] border border-slate-800/50 shadow-2xl text-center max-w-md w-full"
        >
          <p className="text-slate-500 font-medium text-lg italic">
            Selecciona un gasto en Movimientos para ver el detalle
          </p>
        </motion.div>
      </motion.div>
    );
  }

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
        className="relative w-full max-w-2xl flex flex-col gap-6"
      >
        <div className="flex items-center justify-between">
          <button 
            onClick={onBack}
            className="p-3 bg-slate-800/50 hover:bg-slate-700 rounded-2xl text-white transition-colors shadow-lg"
          >
            <ArrowLeft size={20} />
          </button>
          <button 
            className="flex items-center gap-2 bg-slate-800/50 hover:bg-slate-700 text-slate-400 px-5 py-3 rounded-2xl font-bold transition-colors cursor-not-allowed shadow-lg"
            disabled
          >
            <Edit2 size={18} />
            <span>Editar</span>
          </button>
        </div>

        <div className="bg-[#161b2c] rounded-[3rem] border border-slate-800/50 shadow-2xl overflow-hidden p-8 sm:p-10">
          <div className="text-center mb-10">
            <p className="text-slate-500 font-bold uppercase tracking-[0.2em] text-[10px] mb-4">Monto del Gasto</p>
            <h2 className="text-5xl sm:text-6xl font-black text-white tracking-tight">
              $ {expense.amount.toLocaleString('es-CO')}
            </h2>
            <p className="text-slate-500 font-medium mt-2">Pesos Colombianos (COP)</p>
          </div>

          <div className="space-y-6">
            <div className="flex items-start gap-6">
              <div className="p-4 bg-indigo-500/10 rounded-2xl text-indigo-400 border border-indigo-500/20">
                <AlignLeft size={24} />
              </div>
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mb-1">Descripción</p>
                <p className="text-xl font-bold text-white">{expense.description}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="flex items-start gap-6">
                <div className="p-4 bg-emerald-500/10 rounded-2xl text-emerald-400 border border-emerald-500/20">
                  <Tag size={24} />
                </div>
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mb-1">Categoría</p>
                  <p className="text-lg font-bold text-white">{expense.category}</p>
                </div>
              </div>

              <div className="flex items-start gap-6">
                <div className="p-4 bg-amber-500/10 rounded-2xl text-amber-400 border border-amber-500/20">
                  <Calendar size={24} />
                </div>
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mb-1">Fecha</p>
                  <p className="text-lg font-bold text-white">{expense.date}</p>
                </div>
              </div>
            </div>

            <div className="flex items-start gap-6 pt-6 border-t border-slate-800/50">
              <div className="p-4 bg-indigo-500/10 rounded-2xl text-indigo-400 border border-indigo-500/20">
                <CreditCard size={24} />
              </div>
              <div>
                <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mb-1">Medio de {expense.type === 'income' ? 'pago' : 'pago'}</p>
                <p className="text-lg font-bold text-white italic text-slate-300">{expense.paymentMethod || 'Manual'}</p>
              </div>
            </div>

            {expense.notes && (
              <div className="flex items-start gap-6 pt-6 border-t border-slate-800/50">
                <div className="p-4 bg-amber-500/10 rounded-2xl text-amber-400 border border-amber-500/20">
                  <Info size={24} />
                </div>
                <div>
                  <p className="text-slate-500 font-bold uppercase tracking-widest text-[10px] mb-1">Observaciones</p>
                  <p className="text-lg font-bold text-white italic text-slate-300">{expense.notes}</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}
