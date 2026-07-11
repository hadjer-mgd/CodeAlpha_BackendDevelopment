const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect, authorize('admin', 'manager'));

router.get('/', inventoryController.getInventory);
router.get('/alerts', inventoryController.getStockAlerts);
router.post('/', inventoryController.createInventoryItem);
router.put('/:id', inventoryController.updateInventoryItem);
router.patch('/:id/restock', inventoryController.restockItem);
router.delete('/:id', inventoryController.deleteInventoryItem);

module.exports = router;
