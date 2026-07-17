const express = require('express');
const router = express.Router();
const multer = require('multer');
const prodController = require('../controllers/prodController');

// Configure multer for memory storage
const upload = multer({ storage: multer.memoryStorage() });

// ── Standard CRUD Routes (Supports form-data with text fields) ──
router.get('/items', prodController.getAllProducts);
router.get('/items/:id', prodController.getProductById);
router.post('/items', upload.none(), prodController.createProduct);      
router.put('/items/:id', upload.none(), prodController.updateProduct);   
router.delete('/items/:id', prodController.deleteProduct); 

// ── AI PDF Parsing Route ──
router.post('/items/ai-upload', upload.single('inventoryPdf'), prodController.uploadWithAI);

module.exports = router;