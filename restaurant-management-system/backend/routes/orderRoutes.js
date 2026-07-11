const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', orderController.createOrder);
router.get('/', protect, authorize('admin', 'manager'), orderController.getOrders);
router.get('/:id', orderController.getOrder);
router.patch('/:id/status', protect, authorize('admin', 'manager'), orderController.updateOrderStatus);
router.patch('/:id/payment', protect, authorize('admin', 'manager'), orderController.updatePaymentStatus);

module.exports = router;
