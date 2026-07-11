const express = require('express');
const router = express.Router();
const tableController = require('../controllers/tableController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', tableController.getTables);
router.get('/availability', tableController.checkAvailability);
router.post('/', protect, authorize('admin', 'manager'), tableController.createTable);
router.put('/:id', protect, authorize('admin', 'manager'), tableController.updateTable);
router.delete('/:id', protect, authorize('admin', 'manager'), tableController.deleteTable);

module.exports = router;
