const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin', 'manager'));

router.get('/dashboard', reportController.getDashboardSummary);
router.get('/daily-sales', reportController.getDailySales);
router.get('/sales-range', reportController.getSalesRange);
router.get('/stock-alerts', reportController.getStockAlerts);

module.exports = router;
