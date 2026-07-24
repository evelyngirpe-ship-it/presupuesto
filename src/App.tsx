/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { PieChart, Bot } from 'lucide-react';
import { MOCK_DATA } from './data/mockData';
import { Transaction, View } from './types';
import DashboardView from './components/DashboardView';
import MovementsView from './components/MovementsView';
import ExpenseDetailView from './components/ExpenseDetailView';
import AddExpenseView from './components/AddExpenseView';
import AddIncomeView from './components/AddIncomeView';
import AssistantDrawer from './components/AssistantDrawer';

export default function App() {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const [expenses, setExpenses] = useState<Transaction[]>(MOCK_DATA.expenses);
  const [selectedExpense, setSelectedExpense] = useState<Transaction | null>(null);
  const [monthlyBudget, setMonthlyBudget] = useState(3500000);
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);

  // Derived metrics
  const totalSpent = useMemo(() => 
    expenses
      .filter(e => e.type === 'expense')
      .reduce((acc, curr) => acc + curr.amount, 0), 
  [expenses]);

  const totalIncome = useMemo(() => 
    expenses
      .filter(e => e.type === 'income')
      .reduce((acc, curr) => acc + curr.amount, 0), 
  [expenses]);

  const availableBalance = monthlyBudget + totalIncome - totalSpent;
  const isPositive = availableBalance >= 0;

  const dailySpending = useMemo(() => {
    // Basic aggregation for the chart
    const aggregated: Record<number, number> = {};
    expenses.forEach(exp => {
      const day = new Date(exp.date).getDate();
      aggregated[day] = (aggregated[day] || 0) + exp.amount;
    });
    
    // Fill in days with data from mock or just use what we have
    // For simplicity, we'll just show days that have expenses
    return Object.entries(aggregated)
      .map(([day, amount]) => ({ day: Number(day), amount }))
      .sort((a, b) => a.day - b.day);
  }, [expenses]);

  const handleAddExpense = (newExpense: Omit<Transaction, 'id' | 'type'>) => {
    const expense: Transaction = {
      ...newExpense,
      type: 'expense',
      id: Math.random().toString(36).substring(2, 9)
    };
    setExpenses([expense, ...expenses]);
    setCurrentView('dashboard');
  };

  const handleAddIncome = (newIncome: Omit<Transaction, 'id' | 'type'>) => {
    const income: Transaction = {
      ...newIncome,
      type: 'income',
      id: Math.random().toString(36).substring(2, 9)
    };
    setExpenses([income, ...expenses]);
    setCurrentView('dashboard');
  };

  const renderModals = () => {
    return (
      <AnimatePresence>
        {currentView === 'movements' && (
          <MovementsView 
            expenses={expenses}
            onBack={() => setCurrentView('dashboard')}
            onSelectExpense={(expense) => {
              setSelectedExpense(expense);
              setCurrentView('detail');
            }}
            onAddExpense={() => setCurrentView('add')}
          />
        )}
        {currentView === 'detail' && (
          <ExpenseDetailView 
            expense={selectedExpense}
            onBack={() => setCurrentView('movements')}
          />
        )}
        {currentView === 'add' && (
          <AddExpenseView 
            onSave={handleAddExpense}
            onBack={() => setCurrentView('dashboard')}
          />
        )}
        {currentView === 'add-income' && (
          <AddIncomeView 
            onSave={handleAddIncome}
            onBack={() => setCurrentView('dashboard')}
          />
        )}
      </AnimatePresence>
    );
  };

  return (
    <div className="min-h-screen bg-[#0b0d17] text-white font-sans selection:bg-indigo-500/30 selection:text-white p-8 flex flex-col relative overflow-x-hidden">
      {/* Header */}
      <header className="flex justify-between items-start mb-10">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-white">Mi Presupuesto Mensual</h1>
        </div>
        <div>
          <div className={`flex items-center gap-2 px-4 py-2 ${isPositive ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-rose-500/10 border-rose-500/20'} border rounded-full transition-colors`}>
            <div className={`w-2 h-2 rounded-full ${isPositive ? 'bg-emerald-400' : 'bg-rose-400'} animate-pulse`} />
            <span className={`text-[10px] font-bold ${isPositive ? 'text-emerald-400' : 'text-rose-400'} uppercase tracking-widest`}>
              Estado: {isPositive ? 'Balance positivo' : 'Balance negativo'}
            </span>
          </div>
        </div>
      </header>

      {/* Main Content - Always Dashboard as base */}
      <main className="flex-grow flex flex-col">
        <DashboardView 
          monthlyBudget={monthlyBudget}
          totalSpent={totalSpent}
          availableBalance={availableBalance}
          expenses={expenses}
          dailySpending={dailySpending}
          onAddExpense={() => setCurrentView('add')}
          onAddIncome={() => setCurrentView('add-income')}
          onUpdateBudget={setMonthlyBudget}
          onViewMovements={() => setCurrentView('movements')}
          onViewDetail={(expense) => {
            setSelectedExpense(expense);
            setCurrentView('detail');
          }}
        />
      </main>

      {/* Overlays / Modals */}
      {renderModals()}

      {/* Assistant Toggle Button */}
      <motion.button
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        whileHover={{ scale: 1.05, y: -2 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsAssistantOpen(true)}
        className="fixed bottom-8 right-8 w-16 h-16 bg-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-2xl shadow-indigo-500/40 z-50 border border-indigo-400/20 group transition-all"
      >
        <Bot size={28} className="group-hover:rotate-12 transition-transform" />
      </motion.button>

      {/* Assistant Drawer */}
      <AssistantDrawer 
        isOpen={isAssistantOpen}
        onClose={() => setIsAssistantOpen(false)}
        onRegisterExpense={handleAddExpense}
        userName="Evelyn"
        availableBalance={availableBalance}
      />
    </div>
  );
}

