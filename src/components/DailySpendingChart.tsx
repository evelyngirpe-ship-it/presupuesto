/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion } from 'motion/react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Label } from 'recharts';
import { formatCurrency } from '../data/mockData';

interface DailySpendingChartProps {
  data: { day: number; amount: number }[];
}

const CustomTooltip = ({ active, payload }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0b0d17] text-white p-4 rounded-2xl shadow-2xl border border-slate-800 backdrop-blur-md">
        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-2">
          {payload[0].payload.day} de Julio, 2026
        </p>
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-indigo-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]" />
          <p className="text-xl font-black text-white">{formatCurrency(payload[0].value)}</p>
        </div>
      </div>
    );
  }
  return null;
};

export default function DailySpendingChart({ data }: DailySpendingChartProps) {
  return (
    <motion.div 
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.3 }}
      className="bg-[#161b2c] p-8 rounded-[2rem] border border-slate-800/50 shadow-2xl h-[450px] flex flex-col relative overflow-hidden"
    >
      <div className="flex items-center justify-between mb-8">
        <h3 className="text-xl font-bold text-white tracking-tight">Comportamiento de Gastos Diarios</h3>
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <div className="w-2.5 h-2.5 rounded-full bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.5)]" />
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Gastos Diarios</span>
          </div>
        </div>
      </div>
      
      <div className="flex-1 w-full mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 10, right: 10, left: -10, bottom: 25 }}>
            <defs>
              <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#6366f1" stopOpacity={1} />
                <stop offset="100%" stopColor="#4f46e5" stopOpacity={0.4} />
              </linearGradient>
              <linearGradient id="peakGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#818cf8" stopOpacity={1} />
                <stop offset="100%" stopColor="#4f46e5" stopOpacity={0.6} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" opacity={0.5} />
            <XAxis 
              dataKey="day" 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#64748b', fontSize: 11, fontWeight: 600 }}
              dy={15}
            >
              <Label 
                value="Día del mes (Julio)" 
                position="insideBottom" 
                offset={-20} 
                fill="#475569" 
                style={{ fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '0.15em' }} 
              />
            </XAxis>
            <YAxis 
              axisLine={false} 
              tickLine={false} 
              tick={{ fill: '#64748b', fontSize: 10, fontWeight: 600 }}
              tickFormatter={(value) => `$${value/1000}k`}
              dx={-5}
            />
            <Tooltip 
              content={<CustomTooltip />} 
              cursor={{ fill: 'rgba(255,255,255,0.03)' }} 
              isAnimationActive={false}
            />
            <Bar dataKey="amount" radius={[8, 8, 0, 0]}>
              {data.map((entry, index) => (
                <Cell 
                  key={`cell-${index}`} 
                  fill={entry.amount > 200000 ? "url(#peakGradient)" : "url(#barGradient)"}
                  className={entry.amount > 200000 ? "filter drop-shadow-[0_0_12px_rgba(129,140,248,0.3)]" : ""}
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
