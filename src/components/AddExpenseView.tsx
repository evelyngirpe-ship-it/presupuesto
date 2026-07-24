/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, FormEvent } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Save, AlertCircle } from 'lucide-react';
import { Transaction } from '../types';

interface AddExpenseViewProps {
  onSave: (expense: Omit<Transaction, 'id' | 'type'>) => void;
  onBack: () => void;
}

const CATEGORIES = [
  'Alimentación',
  'Transporte',
  'Servicios públicos',
  'Ropa y compras personales',
  'Entretenimiento y ocio'
];

export default function AddExpenseView({ onSave, onBack }: AddExpenseViewProps) {
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    
    if (!amount || isNaN(Number(amount)) || Number(amount) <= 0) {
      setError('Por favor ingresa un monto válido mayor a 0');
      return;
    }
    
    if (!description.trim()) {
      setError('Por favor ingresa una descripción');
      return;
    }

    onSave({
      amount: Number(amount),
      description: description.trim(),
      category,
      date
    });
  };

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
        className="relative w-full max-w-xl flex flex-col gap-6"
      >
        <div className="flex items-center gap-4">
          <button 
            onClick={onBack}
            className="p-3 bg-slate-800/50 hover:bg-slate-700 rounded-2xl text-white transition-colors shadow-lg"
          >
            <ArrowLeft size={20} />
          </button>
          <h2 className="text-2xl font-bold text-white tracking-tight">Registrar Nuevo Gasto</h2>
        </div>

        <div className="bg-[#161b2c] rounded-[2.5rem] border border-slate-800/50 shadow-2xl overflow-hidden p-8 sm:p-10">
          <form onSubmit={handleSubmit} className="space-y-6">
            {error && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                className="bg-rose-500/10 border border-rose-500/20 text-rose-400 p-4 rounded-2xl flex items-center gap-3 text-sm font-bold"
              >
                <AlertCircle size={18} />
                <span>{error}</span>
              </motion.div>
            )}

            <div>
              <label className="text-slate-500 font-bold uppercase tracking-[0.2em] text-[10px] block mb-3 ml-1">Monto (COP)</label>
              <div className="relative group">
                <div className="absolute left-6 top-1/2 -translate-y-1/2 text-2xl font-bold text-slate-500 group-focus-within:text-indigo-400 transition-colors">$</div>
                <input 
                  type="number"
                  value={amount}
                  onChange={(e) => {
                    setAmount(e.target.value);
                    setError(null);
                  }}
                  placeholder="0"
                  className="w-full bg-slate-900/50 border border-slate-800 focus:border-indigo-500/50 outline-none rounded-3xl py-5 pl-14 pr-8 text-3xl font-black text-white transition-all placeholder:text-slate-800"
                  autoFocus
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <div>
                <label className="text-slate-500 font-bold uppercase tracking-[0.2em] text-[10px] block mb-3 ml-1">Categoría</label>
                <select 
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full bg-slate-900/50 border border-slate-800 focus:border-indigo-500/50 outline-none rounded-2xl py-4 px-6 text-white font-bold transition-all appearance-none cursor-pointer"
                >
                  {CATEGORIES.map(cat => (
                    <option key={cat} value={cat} className="bg-[#161b2c]">{cat}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-slate-500 font-bold uppercase tracking-[0.2em] text-[10px] block mb-3 ml-1">Fecha</label>
                <input 
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full bg-slate-900/50 border border-slate-800 focus:border-indigo-500/50 outline-none rounded-2xl py-4 px-6 text-white font-bold transition-all cursor-pointer"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-500 font-bold uppercase tracking-[0.2em] text-[10px] block mb-3 ml-1">Descripción</label>
              <input 
                type="text"
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  setError(null);
                }}
                placeholder="¿En qué gastaste?"
                className="w-full bg-slate-900/50 border border-slate-800 focus:border-indigo-500/50 outline-none rounded-2xl py-4 px-6 text-white font-bold transition-all placeholder:text-slate-800"
              />
            </div>

            <button
              type="submit"
              className="w-full flex items-center justify-center gap-3 bg-indigo-600 hover:bg-indigo-500 text-white py-5 rounded-[2rem] font-black text-lg shadow-xl shadow-indigo-500/20 transition-all active:scale-[0.98]"
            >
              <Save size={24} />
              <span>Guardar Gasto</span>
            </button>
          </form>
        </div>
      </motion.div>
    </motion.div>
  );
}
