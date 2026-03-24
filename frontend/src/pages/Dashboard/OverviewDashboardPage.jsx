import React, { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';
import { Wallet, TrendingUp, AlertCircle, ArrowUpRight, ArrowDownRight, Zap } from 'lucide-react';

import api from '../../api';

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#8B5CF6'];

const StatCard = ({ title, value, icon: Icon, trend, colorClass }) => (
    <div className="glass-panel p-6 hover:-translate-y-1 transition-transform duration-300">
        <div className="flex justify-between items-start mb-4">
            <div className={`p-3 rounded-2xl ${colorClass} bg-opacity-10 backdrop-blur-sm border border-white/5 shadow-inner`}>
                <Icon size={24} className={colorClass.replace('bg-', 'text-')} />
            </div>
            {trend && (
                <div className={`flex items-center gap-1 text-sm font-bold px-2.5 py-1 rounded-full bg-dark-bg ${trend > 0 ? 'text-accent' : 'text-accent-danger'}`}>
                    {trend > 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                    {Math.abs(trend)}%
                </div>
            )}
        </div>
        <div>
            <h3 className="text-dark-muted font-medium mb-1.5">{title}</h3>
            <h2 className="text-3xl font-extrabold text-white tracking-tight">₹{value.toLocaleString()}</h2>
        </div>
    </div>
);

const OverviewDashboardPage = () => {
    const [data, setData] = React.useState(null);

    React.useEffect(() => {
        const fetchDashboard = async () => {
            try {
                const [overviewRes, forecastRes] = await Promise.all([
                    api.get('/analytics/dashboard'),
                    api.get('/analytics/forecast')
                ]);

                const overview = overviewRes.data;
                const forecastData = forecastRes.data;

                const categoryBreakdown = Object.entries(overview.byCategory || {}).map(([key, val], index) => ({
                    name: key,
                    value: val,
                    color: COLORS[index % COLORS.length]
                }));

                const recentForecasts = forecastData.forecasts?.map(f => ({
                    date: f.date.substring(5),
                    amount: parseFloat(f.predictedAmount)
                })) || [];

                setData({
                    totalSpent: overview.totalSpent || 0,
                    budget: overview.budget || 50000,
                    variance: overview.variance || 50000,
                    recentForecasts,
                    categoryBreakdown
                });
            } catch (err) {
                console.error('Failed to load dashboard', err);
            }
        };
        fetchDashboard();
    }, []);

    if (!data) return <div className="p-12 text-center text-dark-muted font-bold animate-pulse">Loading dashboard intelligence...</div>;

    const budgetUsagePercent = (data.totalSpent / data.budget) * 100;

    return (
        <div className="space-y-8 animate-fade-in pb-12 opacity-0 [animation-fill-mode:forwards]">
            <header className="flex justify-between items-end">
                <div>
                    <h1 className="text-3xl font-extrabold text-white tracking-tight mb-2">Financial Overview</h1>
                    <p className="text-dark-muted text-lg">Welcome back! Here's your realtime spending intelligence.</p>
                </div>
                <button className="btn-primary flex items-center gap-2 group">
                    <Zap size={18} className="group-hover:text-yellow-300 transition-colors" /> Generate Full Report
                </button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <StatCard title="Total Spent (This Month)" value={data.totalSpent} icon={Wallet} trend={12.5} colorClass="bg-primary" />
                <StatCard title="Budget Variance" value={data.variance} icon={TrendingUp} trend={-4.2} colorClass="bg-accent" />
                <div className="glass-panel p-6 flex flex-col justify-center relative overflow-hidden group hover:-translate-y-1 transition-transform duration-300">
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"></div>
                    <div className="relative z-10 flex items-center gap-3 mb-5">
                        <AlertCircle className="text-primary-light" size={24} />
                        <h3 className="text-lg font-bold text-white">Budget Health</h3>
                    </div>
                    <div className="w-full h-4 bg-dark-bg rounded-full overflow-hidden mb-3 border border-dark-border/50 shadow-inner">
                        <div className={`h-full ${budgetUsagePercent > 85 ? 'bg-accent-danger' : budgetUsagePercent > 60 ? 'bg-yellow-500' : 'bg-accent'} transition-all duration-1000 ease-out`} style={{ width: `${budgetUsagePercent}%` }}></div>
                    </div>
                    <div className="flex justify-between text-sm font-medium">
                        <span className="text-white bg-dark-bg px-2 py-0.5 rounded-md">{budgetUsagePercent.toFixed(1)}% Used</span>
                        <span className="text-dark-muted">₹{data.budget} Limit</span>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="glass-panel p-6 lg:col-span-2 hover:border-primary/30 transition-colors duration-500">
                    <div className="flex justify-between items-center mb-8 mt-2">
                        <h3 className="text-xl font-bold text-white tracking-tight">7-Day Spending Forecast</h3>
                        <span className="text-xs font-bold px-3 py-1.5 bg-primary/10 text-primary-light rounded-full border border-primary/20 flex items-center gap-1.5"><div className="w-1.5 h-1.5 rounded-full bg-primary-light animate-pulse-slow"></div>AI Predicted</span>
                    </div>
                    <div className="h-72 w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={data.recentForecasts} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                                <defs>
                                    <linearGradient id="colorAmount" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4}/>
                                    <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="date" stroke="#6B7280" fontSize={12} tickLine={false} axisLine={false} dy={10} />
                                <YAxis stroke="#6B7280" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} dx={-10} />
                                <CartesianGrid strokeDasharray="4 4" stroke="#1F2937" vertical={false} />
                                <RechartsTooltip 
                                    contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '12px', color: '#F3F4F6', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)' }}
                                    itemStyle={{ color: '#60A5FA', fontWeight: 700 }}
                                    cursor={{ stroke: '#374151', strokeWidth: 1, strokeDasharray: '4 4' }}
                                />
                                <Area type="monotone" dataKey="amount" stroke="#3B82F6" strokeWidth={4} fillOpacity={1} fill="url(#colorAmount)" activeDot={{ r: 6, fill: '#60A5FA', stroke: '#111827', strokeWidth: 3 }} />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="glass-panel p-6 hover:border-dark-border/80 transition-colors duration-500">
                    <h3 className="text-xl font-bold text-white mb-8 mt-2 tracking-tight">Categorical Analysis</h3>
                    <div className="h-64">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={data.categoryBreakdown} layout="vertical" margin={{ top: 0, right: 0, left: -10, bottom: 0 }}>
                                <XAxis type="number" hide />
                                <YAxis dataKey="name" type="category" stroke="#9CA3AF" fontSize={13} fontWeight={500} tickLine={false} axisLine={false} width={85} />
                                <RechartsTooltip 
                                    cursor={{fill: '#1F2937', opacity: 0.4}}
                                    contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '12px', color: '#F3F4F6', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)' }}
                                    formatter={(value) => [`₹${value}`, 'Amount']}
                                    itemStyle={{ fontWeight: 700 }}
                                />
                                <Bar dataKey="value" radius={[0, 6, 6, 0]} barSize={20}>
                                    {data.categoryBreakdown.map((entry, index) => (
                                        <Cell key={`cell-${index}`} fill={entry.color} className="hover:opacity-80 transition-opacity cursor-pointer" />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default OverviewDashboardPage;
