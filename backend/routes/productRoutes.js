const express = require('express');
const router = express.Router();
const multer = require('multer');
const { PDFParse } = require('pdf-parse');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const db = require('../config/db'); // Path to your XAMPP MySQL connection config

// Configure temporary storage for uploaded PDFs
const upload = multer({ storage: multer.memoryStorage() });

// Initialize Gemini API
const ai = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post('/ai-upload', upload.single('inventoryPdf'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Aucun fichier téléchargé.' });
    }

    // 1. Extract text from PDF buffer using pdf-parse v2
    const parser = new PDFParse({ data: req.file.buffer });
    const pdfData = await parser.getText();
    const rawText = pdfData.text;

    // 2. Initialize Gemini 2.5 Flash (Optimized for speed and structured data)
    const model = ai.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
      generationConfig: { responseMimeType: "application/json" } // Force strict JSON output
    });

    // 3. Build the prompt instructing the AI to organize the mess seen in image_d4921b.jpg
    const prompt = `
      Tu es un expert en gestion d'inventaire informatique et électronique. 
      Analyse le texte brut suivant extrait d'un catalogue PDF et transforme-le en un tableau JSON propre.
      
      Chaque objet du tableau doit obligatoirement avoir ces clés exactes :
      - prod_code (string ou génère un code unique basé sur le nom si manquant)
      - prod_name (string, nom complet du produit)
      - cat_code (string court comme ACC, COMP, PC, etc.)
      - cat_name (string, nom de la catégorie correspondante)
      - price (float / nombre décimal)
      - stock_qty (int, par défaut 10 si non spécifié)
      - spec_1 (string, optionnel)
      - spec_2 (string, optionnel)

      Texte brut du catalogue :
      ${rawText}
    `;

    const aiResult = await model.generateContent(prompt);
    const cleanJsonProducts = JSON.parse(aiResult.response.text());

    // 4. Batch insert parsed products into XAMPP MySQL table
    let insertCount = 0;
    const query = `INSERT INTO products (prod_code, prod_name, cat_code, cat_name, price, stock_qty, spec_1, spec_2) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`;

    for (const product of cleanJsonProducts) {
      await db.query(query, [
        product.prod_code,
        product.prod_name,
        product.cat_code,
        product.cat_name,
        product.price || 0.00,
        product.stock_qty || 0,
        product.spec_1 || null,
        product.spec_2 || null
      ]);
      insertCount++;
    }

    res.status(200).json({ success: true, count: insertCount });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Erreur lors du traitement de l'importation par l'IA." });
  }
});

module.exports = router;