const { pool } = require('../config/db');
const ss = require('simple-statistics');

exports.getDashboardData = async (req, res) => {
    try {
        // Fetch specific user's personalized budget threshold
        const [userRows] = await pool.execute('SELECT budget FROM users WHERE id = ?', [req.user.id]);
        const budget = (userRows[0] && userRows[0].budget !== null) ? parseFloat(userRows[0].budget) : 50000;

        const [expenses] = await pool.execute('SELECT * FROM expenses WHERE user_id = ?', [req.user.id]);
        
        const totalSpent = expenses.reduce((acc, curr) => acc + parseFloat(curr.amount || 0), 0);
        const variance = budget - totalSpent;

        const byCategory = expenses.reduce((acc, ex) => {
            acc[ex.category] = (acc[ex.category] || 0) + parseFloat(ex.amount || 0);
            return acc;
        }, {});

        res.json({ totalSpent, budget, variance, byCategory });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getForecastData = async (req, res) => {
    try {
        const [expenses] = await pool.execute('SELECT * FROM expenses WHERE user_id = ? ORDER BY date ASC', [req.user.id]);
        
        if (expenses.length < 2) {
            return res.json({ forecasts: [], msg: "Not enough data to forecast" });
        }

        const timeSeriesData = expenses.map(e => [new Date(e.date).getTime(), e.amount]);
        
        const linearRegression = ss.linearRegression(timeSeriesData);
        const linearRegressionLine = ss.linearRegressionLine(linearRegression);
        
        const lastDate = new Date(expenses[expenses.length - 1].date);
        const forecasts = [];
        for(let i=1; i<=3; i++) {
            const nextDate = new Date(lastDate);
            nextDate.setDate(nextDate.getDate() + i);
            let prediction = linearRegressionLine(nextDate.getTime());
            if(isNaN(prediction)) prediction = 0;
            forecasts.push({ date: nextDate.toISOString().split('T')[0], predictedAmount: Math.max(0, prediction).toFixed(2) });
        }

        res.json({ forecasts, trend: linearRegression.m > 0 ? 'increasing' : 'decreasing' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
