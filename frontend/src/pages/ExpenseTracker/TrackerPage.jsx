import React, { useState, useEffect } from 'react';
import { Plus, Tag, Calendar, DollarSign, FileText, Search, Target, TrendingDown, Edit2, X } from 'lucide-react';
import api from '../../api';

const TrackerPage = () => {
    const [transactions, setTransactions] = useState([]);
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    
    const [budget, setBudget] = useState(0);
    const [budgetInput, setBudgetInput] = useState('');
    const [isEditingBudget, setIsEditingBudget] = useState(false);

    useEffect(() => {
        const fetchExpenses = async () => {
            try {
                const [txRes, dashRes] = await Promise.all([
                    api.get('/expenses'),
                    api.get('/analytics/dashboard')
                ]);
                setTransactions(txRes.data);
                setBudget(dashRes.data.budget || 50000); // Initialize fallback if unset
            } catch (err) {
                console.error('Failed to fetch ledger logic', err);
            }
        };
        fetchExpenses();
    }, []);

    const totalSpent = transactions.reduce((sum, tx) => sum + parseFloat(tx.amount || 0), 0);
    const moneyLeft = budget - totalSpent;
    const isOverBudget = moneyLeft < 0;

    const handleUpdateBudget = async (e) => {
        e.preventDefault();
        try {
            await api.put('/auth/budget', { budget: parseFloat(budgetInput) });
            setBudget(parseFloat(budgetInput));
            setIsEditingBudget(false);
            setBudgetInput('');
        } catch (err) {
            console.error('Failed to update budget', err);
            alert(err.response?.data?.error || "Failed to update budget");
        }
    };

    const handleAddExpense = async (e) => {
        e.preventDefault();
        if (parseFloat(amount) <= 0) {
            alert("Expense check fail: amount must be strictly greater than 0");
            return;
        }
        try {
            const { data } = await api.post('/expenses', {
                amount: parseFloat(amount),
                description,
                date
            });
            setTransactions([data, ...transactions]);
            setAmount('');
            setDescription('');
        } catch (err) {
            console.error('Failed to add expense', err);
            alert(err.response?.data?.error || "Failed to add expense");
        }
    };

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            <header className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h1 className="text-3xl font-extrabold text-white tracking-tight mb-2">Expense Tracker</h1>
                    <p className="text-dark-muted text-lg">Log new transactions and track your real-time cashflow safety.</p>
                </div>

                {/* The Dynamic Budget Tracking Widget */}
                <div className="glass-panel p-4 px-6 flex items-center justify-between gap-8 h-fit min-w-[320px] shadow-lg border-accent/20">
                    <div>
                        <p className="text-xs uppercase tracking-widest text-dark-muted font-bold mb-1">Money Left <Target size={12} className="inline ml-1 text-accent" /></p>
                        <h2 className={`text-2xl font-black ${isOverBudget ? 'text-accent-danger' : 'text-accent'}`}>
                            {isOverBudget ? '-' : ''}₹{Math.abs(moneyLeft).toLocaleString('en-IN', {minimumFractionDigits: 2})}
                        </h2>
                        {isEditingBudget ? (
                            <form onSubmit={handleUpdateBudget} className="flex gap-2 mt-2">
                                <input type="number" step="any" autoFocus required value={budgetInput} onChange={e => setBudgetInput(e.target.value)} placeholder="New total budget" className="w-24 bg-dark-bg border border-dark-border text-xs text-white rounded px-2 outline-none focus:border-primary" />
                                <button type="submit" className="text-xs font-bold text-accent hover:text-white px-2 rounded bg-accent/10 border border-accent/30 transition-colors">Save</button>
                                <button type="button" onClick={() => setIsEditingBudget(false)} className="text-xs text-dark-muted hover:text-white transition-colors"><X size={14} /></button>
                            </form>
                        ) : (
                            <p className="text-xs text-dark-muted mt-1 cursor-pointer hover:text-white transition-colors flex items-center gap-1 group" onClick={() => { setIsEditingBudget(true); setBudgetInput(budget); }}>
                                Total Budget: <span className="font-bold text-white group-hover:text-primary-light">₹{budget.toLocaleString('en-IN')}</span> <Edit2 size={14} className="ml-1 opacity-0 group-hover:opacity-100 transition-opacity text-primary" />
                            </p>
                        )}
                    </div>
                    {isOverBudget && (
                        <div className="bg-accent-danger/10 border border-accent-danger/20 text-accent-danger rounded-full px-3 py-1 flex items-center text-xs font-bold shadow-inner">
                            <TrendingDown size={14} className="mr-1" /> OVERSHOT
                        </div>
                    )}
                </div>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Form Section */}
                <div className="glass-panel p-6 h-fit sticky top-8 border-primary/20 bg-dark-card/90">
                    <h3 className="text-xl font-bold text-white mb-6 flex items-center gap-2">
                        <div className="p-1.5 bg-primary/20 rounded-lg text-primary-light shadow-inner"><Plus size={16} strokeWidth={3} /></div>
                        Log New Expense
                    </h3>
                    <form onSubmit={handleAddExpense} className="space-y-4">
                        <div>
                            <label className="text-xs font-bold uppercase tracking-wider text-dark-muted flex items-center gap-2 mb-2"><DollarSign size={14}/> Impact Amount (₹)</label>
                            <input type="number" step="any" required value={amount} onChange={(e)=>setAmount(e.target.value)}
                                className="input-field bg-dark-bg/80 border-dark-border/80 focus:bg-dark-bg focus:border-primary/50 text-xl font-bold shadow-inner" placeholder="0.00" />
                        </div>
                        <div>
                            <label className="text-xs font-bold uppercase tracking-wider text-dark-muted flex items-center gap-2 mb-2"><FileText size={14}/> Transaction Details</label>
                            <input type="text" required value={description} onChange={(e)=>setDescription(e.target.value)}
                                className="input-field bg-dark-bg/80 border-dark-border/80 focus:bg-dark-bg focus:border-primary/50 shadow-inner" placeholder="e.g. Swiggy Lunch" />
                        </div>
                        <div>
                            <label className="text-xs font-bold uppercase tracking-wider text-dark-muted flex items-center gap-2 mb-2"><Calendar size={14}/> Date of Purchase</label>
                            <input type="date" required value={date} onChange={(e)=>setDate(e.target.value)}
                                className="input-field bg-dark-bg/80 border-dark-border/80 focus:bg-dark-bg focus:border-primary/50 text-white font-medium pl-4 shadow-inner" />
                        </div>
                        <button type="submit" className="btn-primary w-full mt-6 flex items-center justify-center gap-2 text-base font-bold py-3.5 shadow-lg group">
                            <Plus size={18} className="group-hover:rotate-90 transition-transform" /> Commit to Ledger
                        </button>
                    </form>
                </div>

                {/* History Section */}
                <div className="glass-panel p-6 lg:col-span-2">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold text-white tracking-tight">Recent Transactions</h3>
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-dark-muted" size={16} />
                            <input type="text" placeholder="Search..." className="input-field pl-9 py-2 bg-dark-bg/40 border-dark-border/40 focus:border-primary/30 text-sm w-48 transition-all focus:w-64" />
                        </div>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse">
                            <thead>
                                <tr className="border-b border-dark-border text-dark-muted text-xs uppercase tracking-wider">
                                    <th className="pb-3 px-4 font-bold">Date</th>
                                    <th className="pb-3 px-4 font-bold">Description</th>
                                    <th className="pb-3 px-4 font-bold">Category</th>
                                    <th className="pb-3 px-4 text-right font-bold">Amount</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-dark-border/40">
                                {transactions.map((tx) => (
                                    <tr key={tx.id} className="hover:bg-dark-bg/40 transition-colors group cursor-default">
                                        <td className="py-4 px-4 text-dark-muted text-sm whitespace-nowrap font-medium">{String(tx.date).substring(0, 10)}</td>
                                        <td className="py-4 px-4 text-white font-semibold">{tx.description}</td>
                                        <td className="py-4 px-4">
                                            <span className="px-3 py-1 rounded-full text-xs font-bold border border-dark-border bg-dark-bg text-dark-muted group-hover:border-primary/40 group-hover:text-white transition-colors shadow-sm tracking-wide">
                                                {tx.category}
                                            </span>
                                        </td>
                                        <td className="py-4 px-4 text-right text-rupee font-bold whitespace-nowrap text-[#F59E0B]">₹{parseFloat(tx.amount).toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                                    </tr>
                                ))}
                                {transactions.length === 0 && (
                                    <tr>
                                        <td colSpan="4" className="py-12 text-center text-dark-muted">No transactions found. Log a new expense to see it here!</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default TrackerPage;
