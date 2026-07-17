const express = require('express');
const router = express.Router();
const orderController = require('../controllers/orderController');
const protect = require('../middleware/auth'); // Import auth middleware

// 1. Protected routes (User must be logged in)
router.post('/', protect, orderController.createOrder);
router.get('/', protect, orderController.getAllOrders);
router.patch('/:id/status', protect, orderController.updateOrderStatus);

// 2. Public route (Anyone can track an order using its reference code)
router.get('/track/:ref', orderController.trackOrder);

module.exports = router;