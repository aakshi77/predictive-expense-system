const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { pool } = require('../config/db');

const JWT_SECRET = process.env.JWT_SECRET || 'secretcode123456';

exports.register = async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email and password are required" });
    
    try {
        const hashedPassword = await bcrypt.hash(password, 10);
        
        const [result] = await pool.execute('INSERT INTO users (email, password) VALUES (?, ?)', [email, hashedPassword]);
        const insertId = result.insertId;
        
        const token = jwt.sign({ id: insertId }, JWT_SECRET, { expiresIn: '1h' });
        res.json({ token, user: { id: insertId, email } });
    } catch (err) {
        if (err.message.includes('UNIQUE constraint failed')) {
            return res.status(400).json({ error: "This email is already securely registered!" });
        }
        res.status(500).json({ error: err.message });
    }
};

exports.login = async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: "Email and password are required" });

    try {
        const [rows] = await pool.execute('SELECT * FROM users WHERE email = ?', [email]);
        const user = rows[0];

        if (!user) return res.status(400).json({ error: "Invalid database credentials" });

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) return res.status(400).json({ error: "Invalid database credentials" });

        const token = jwt.sign({ id: user.id }, JWT_SECRET, { expiresIn: '1h' });
        res.json({ token, user: { id: user.id, email: user.email } });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};

exports.getMe = async (req, res) => {
    res.json({ message: "Authenticated user inside", id: req.user.id });
};

exports.updateBudget = async (req, res) => {
    const { budget } = req.body;
    if (budget === undefined) return res.status(400).json({ error: "Budget parameter required" });
    
    try {
        await pool.execute('UPDATE users SET budget = ? WHERE id = ?', [parseFloat(budget), req.user.id]);
        res.json({ message: "Budget saved securely to disk", budget: parseFloat(budget) });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
};
