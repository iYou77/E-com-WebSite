const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');

router.post('/', chatController.chat);
router.post('/clear', chatController.clearSession);

module.exports = router;
