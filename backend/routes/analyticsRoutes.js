const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');
const auth = require('../middleware/authMiddleware');

router.use(auth);
router.get('/dashboard', analyticsController.getDashboardData);
router.get('/forecast', analyticsController.getForecastData);

module.exports = router;
