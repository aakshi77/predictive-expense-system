import React from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, ResponsiveContainer } from 'recharts';
import { Target, TrendingUp, Cpu } from 'lucide-react';

import api from '../../api';

const AnalyticsPage = () => {
    const [stats, setStats] = React.useState(null);

    React.useEffect(() => {
        const fetchAnalytics = async () => {
            try {
                const [expenseRes, forecastRes] = await Promise.all([
                    api.get('/expenses'),
                    api.get('/analytics/forecast')
                ]);
                
                const expenses = expenseRes.data;
                const forecastData = forecastRes.data;
                const forecasts = forecastData.forecasts || [];

                // Combine actuals & predicts for chart
                const combinedMap = {};
                expenses.forEach(e => {
                    const dateStr = String(e.date).substring(0, 10);
                    if (!combinedMap[dateStr]) combinedMap[dateStr] = { date: dateStr };
                    combinedMap[dateStr].actual = (combinedMap[dateStr].actual || 0) + e.amount;
                });
                
                forecasts.forEach(f => {
                    const dateStr = f.date;
                    if (!combinedMap[dateStr]) combinedMap[dateStr] = { date: dateStr };
                    combinedMap[dateStr].predicted = parseFloat(f.predictedAmount);
                });

                const chartData = Object.values(combinedMap).sort((a,b) => a.date.localeCompare(b.date));
                const eomAvg = forecasts.length ? forecasts[forecasts.length-1].predictedAmount : 0;
                
                setStats({
                    chartData,
                    trendDirection: forecastData.trend || 'stable',
                    eomForecast: eomAvg,
                    dataPoints: expenses.length
                });
            } catch(e) { console.error('Error fetching analytics', e); }
        };
        fetchAnalytics();
    }, []);

    if (!stats) return <div className="p-12 text-center text-dark-muted font-bold animate-pulse">Running advanced statistical models...</div>;

    return (
        <div className="space-y-8 animate-fade-in pb-12">
            <header className="flex justify-between items-end mb-10">
                <div>
                    <h1 className="text-3xl font-extrabold text-white tracking-tight mb-2">Predictive Analytics</h1>
                    <p className="text-dark-muted text-lg">Statistical forecasting and deep spending metrics fueled by simple-statistics.</p>
                </div>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="glass-panel p-6 border-t-4 border-t-primary hover:-translate-y-1 transition-transform">
                    <h3 className="text-dark-muted text-sm font-bold uppercase tracking-wider mb-3 flex items-center gap-2"><TrendingUp size={16} className="text-primary"/> Expenditure Trend</h3>
                    <p className="text-3xl font-black text-white mb-1 capitalize">{stats.trendDirection}</p>
                    <p className="text-sm flex items-center gap-1.5 text-accent font-bold mt-2"><div className="w-1.5 h-1.5 rounded-full bg-accent"></div> Predicted trajectory</p>
                </div>
                <div className="glass-panel p-6 border-t-4 border-t-accent hover:-translate-y-1 transition-transform">
                    <h3 className="text-dark-muted text-sm font-bold uppercase tracking-wider mb-3 flex items-center gap-2"><Target size={16} className="text-accent"/> Forecasted EOM</h3>
                    <p className="text-3xl font-black text-white mb-1">₹{stats.eomForecast}</p>
                    <p className="text-sm flex items-center gap-1.5 text-accent font-bold mt-2"><div className="w-1.5 h-1.5 rounded-full bg-accent"></div> Based on regression</p>
                </div>
                <div className="glass-panel p-6 border-t-4 border-t-primary-light hover:-translate-y-1 transition-transform">
                    <h3 className="text-dark-muted text-sm font-bold uppercase tracking-wider mb-3 flex items-center gap-2"><Cpu size={16} className="text-primary-light"/> Model Confidence</h3>
                    <p className="text-3xl font-black text-white mb-1">{stats.dataPoints > 5 ? 'High' : 'Low'}</p>
                    <p className="text-sm flex items-center gap-1.5 text-primary-light font-bold mt-2"><div className="w-1.5 h-1.5 rounded-full bg-primary-light animate-pulse-slow"></div> Based on {stats.dataPoints} records</p>
                </div>
            </div>

            <div className="glass-panel p-8 group">
                <div className="flex justify-between items-start mb-8">
                    <div>
                        <h3 className="text-xl font-bold text-white tracking-tight">Actual vs Predicted Spending</h3>
                        <p className="text-dark-muted text-sm mt-1.5 font-medium">Comparing historical constraints with linear regression forecasting.</p>
                    </div>
                    <div className="flex items-center gap-5 text-sm font-bold bg-dark-bg px-4 py-2 rounded-xl border border-dark-border/50">
                        <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-accent shadow-[0_0_10px_rgba(16,185,129,0.5)]"></div>Actual</div>
                        <div className="flex items-center gap-2"><div className="w-3 h-3 rounded-full bg-primary-light shadow-[0_0_10px_rgba(96,165,250,0.5)]"></div>Predicted</div>
                    </div>
                </div>
                
                <div className="h-[400px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <LineChart data={stats.chartData} margin={{ top: 20, right: 30, left: -10, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="4 4" stroke="#1F2937" vertical={false} />
                            <XAxis dataKey="date" stroke="#6B7280" tickLine={false} axisLine={false} dy={15} fontSize={12} fontWeight={500} />
                            <YAxis stroke="#6B7280" tickLine={false} axisLine={false} dx={-10} fontSize={12} fontWeight={500} tickFormatter={(val) => `₹${val}`} />
                            <RechartsTooltip 
                                contentStyle={{ backgroundColor: '#111827', borderColor: '#374151', borderRadius: '12px', color: '#F3F4F6', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.5)' }}
                                itemStyle={{ fontWeight: 700 }}
                                cursor={{ stroke: '#374151', strokeWidth: 1, strokeDasharray: '4 4' }}
                            />
                            <Line type="monotone" dataKey="actual" stroke="#10B981" strokeWidth={4} dot={{ r: 5, fill: '#10B981', strokeWidth: 2, stroke: '#111827' }} activeDot={{ r: 8 }} />
                            <Line type="monotone" dataKey="predicted" stroke="#60A5FA" strokeWidth={4} strokeDasharray="6 6" dot={{ r: 5, fill: '#60A5FA', strokeWidth: 2, stroke: '#111827' }} activeDot={{ r: 8 }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default AnalyticsPage;
