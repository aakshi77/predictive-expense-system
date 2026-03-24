const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

// Load routes
const authRoutes = require('./routes/authRoutes.js');
const expenseRoutes = require('./routes/expenseRoutes.js');
const analyticsRoutes = require('./routes/analyticsRoutes.js');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Base endpoints
app.use('/api/auth', authRoutes);
app.use('/api/expenses', expenseRoutes);
app.use('/api/analytics', analyticsRoutes);

// Serve static frontend
const path = require('path');
app.use(express.static(path.join(__dirname, '../frontend/dist')));
app.use((req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/dist/index.html'));
});

const PORT = process.env.PORT || 5001;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`Backend server running on http://0.0.0.0:${PORT}`);
});
