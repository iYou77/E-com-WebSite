const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');
const { authLimiter } = require('../middleware/rateLimiter'); // Import the rate limiter

// Apply the authLimiter to protect your authentication endpoints
router.post('/register', authLimiter, authController.register); 
router.post('/login', authLimiter, authController.login);
router.post('/recover', authLimiter, authController.recoverAccount);

module.exports = router;