const express = require('express');
const router = express.Router();
const menuController = require('../controllers/menuController');
const { protect, authorize } = require('../middleware/auth');

router.get('/', menuController.getMenu);
router.get('/:id', menuController.getMenuItem);
router.post('/', protect, authorize('admin', 'manager'), menuController.createMenuItem);
router.put('/:id', protect, authorize('admin', 'manager'), menuController.updateMenuItem);
router.delete('/:id', protect, authorize('admin', 'manager'), menuController.deleteMenuItem);

module.exports = router;
