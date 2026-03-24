const { pool } = require('../config/db');

const autoCategorize = (description) => {
    if (!description) return 'Other';
    const desc = description.toLowerCase();
    if (desc.includes('uber') || desc.includes('gas') || desc.includes('transit')) return 'Transport';
    if (desc.includes('mcdonald') || desc.includes('grocery') || desc.includes('food') || desc.includes('swiggy')) return 'Food';
    if (desc.includes('electric') || desc.includes('bill') || desc.includes('water')) return 'Utilities';
    if (desc.includes('movie') || desc.includes('netflix')) return 'Entertainment';
    if (desc.includes('shop') || desc.includes('mall') || desc.includes('amazon')) return 'Shopping';
    return 'Other';
};

exports.getExpenses = async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT * FROM expenses WHERE user_id = ? ORDER BY date DESC', [req.user.id]);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.addExpense = async (req, res) => {
    const { amount, description, date, category: manualCategory } = req.body;
    if (parseFloat(amount) <= 0) return res.status(400).json({ error: "Amount must be strictly greater than 0" });
    const category = manualCategory || autoCategorize(description);
    
    try {
        const [result] = await pool.execute('INSERT INTO expenses (user_id, amount, category, description, date) VALUES (?, ?, ?, ?, ?)', [req.user.id, amount, category, description, date]);
        res.json({ id: result.insertId, user_id: req.user.id, amount, category, description, date });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.deleteExpense = async (req, res) => {
    try {
        await pool.execute('DELETE FROM expenses WHERE id = ? AND user_id = ?', [req.params.id, req.user.id]);
        res.json({ msg: "Deleted" });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
