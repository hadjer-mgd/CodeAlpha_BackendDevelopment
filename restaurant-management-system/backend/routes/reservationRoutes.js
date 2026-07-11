const express = require('express');
const router = express.Router();
const reservationController = require('../controllers/reservationController');
const { protect, authorize } = require('../middleware/auth');

router.post('/', reservationController.createReservation);
router.get('/', protect, authorize('admin', 'manager'), reservationController.getReservations);
router.put('/:id', protect, authorize('admin', 'manager'), reservationController.updateReservation);
router.delete('/:id', reservationController.cancelReservation);

module.exports = router;
