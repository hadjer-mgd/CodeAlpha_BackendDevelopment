const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { protect, authorize } = require('../middleware/auth');

router.post('/login', authController.login);
router.post('/register', protect, authorize('admin'), authController.register);
router.get('/me', protect, authController.me);
router.get('/users', protect, authorize('admin'), authController.listAdmins);
router.delete('/users/:id', protect, authorize('admin'), authController.deleteAdmin);

module.exports = router;
