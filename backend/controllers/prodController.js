const pdf = require('pdf-parse'); 
const { GoogleGenerativeAI } = require('@google/generative-ai');
const db = require('../config/db');

const ai = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// ── 1. GET ALL PRODUCTS ──
exports.getAllProducts = async (req, res) => {
  try {
    const [rows] = await db.query(`
      SELECT p.*, c.cat_code, c.cat_name 
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      ORDER BY p.id DESC
    `);
    res.status(200).json(rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── 1b. GET SINGLE PRODUCT BY ID ──
exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const [rows] = await db.query(`
      SELECT p.*, c.cat_code, c.cat_name 
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.id = ?
    `, [id]);
    if (!rows.length) return res.status(404).json({ message: 'Produit introuvable.' });
    // Also fetch related products from same category
    const product = rows[0];
    const [related] = await db.query(`
      SELECT p.*, c.cat_code, c.cat_name 
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE p.category_id = ? AND p.id != ?
      LIMIT 4
    `, [product.category_id, id]);
    res.status(200).json({ ...product, related });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── 2. CREATE PRODUCT ──
exports.createProduct = async (req, res) => {
  try {
    const { prod_code, prod_name, cat_code, cat_name, price, stock_qty, spec_1, spec_2, img_src, description } = req.body;
    
    await db.query('INSERT IGNORE INTO categories (cat_code, cat_name) VALUES (?, ?)', [cat_code, cat_name]);
    const [catRows] = await db.query('SELECT id FROM categories WHERE cat_code = ?', [cat_code]);
    const category_id = catRows[0].id;

    await db.query(
      'INSERT INTO products (prod_code, prod_name, category_id, price, stock_qty, spec_1, spec_2, img_src, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
      [prod_code, prod_name, category_id, price, stock_qty, spec_1, spec_2, img_src || '', description || '']
    );
    res.status(201).json({ success: true, message: 'Produit créé !' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── 3. UPDATE PRODUCT ──
exports.updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const { prod_code, prod_name, cat_code, cat_name, price, stock_qty, spec_1, spec_2, img_src, description } = req.body;

    await db.query('INSERT IGNORE INTO categories (cat_code, cat_name) VALUES (?, ?)', [cat_code, cat_name]);
    const [catRows] = await db.query('SELECT id FROM categories WHERE cat_code = ?', [cat_code]);
    const category_id = catRows[0].id;

    await db.query(
      'UPDATE products SET prod_code=?, prod_name=?, category_id=?, price=?, stock_qty=?, spec_1=?, spec_2=?, img_src=?, description=? WHERE id=?',
      [prod_code, prod_name, category_id, price, stock_qty, spec_1, spec_2, img_src || '', description || '', id]
    );
    res.status(200).json({ success: true, message: 'Produit mis à jour !' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── 4. DELETE PRODUCT ──
exports.deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    await db.query('DELETE FROM products WHERE id = ?', [id]);
    res.status(200).json({ success: true, message: 'Produit supprimé !' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── 5. AI PARSE FILE UPLOAD ──
exports.uploadWithAI = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Aucun fichier téléchargé.' });
    }

    const pdfData = await pdf(req.file.buffer);
    const rawText = pdfData.text;

    const model = ai.getGenerativeModel({ 
      model: 'gemini-2.5-flash',
      generationConfig: { responseMimeType: "application/json" }
    });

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
      - spec_1 (string ou null)
      - spec_2 (string ou null)
      - img_src (string ou null, laisse vide si absent)
      - description (string ou null, résumé ou description courte)

      Texte brut du catalogue :
      ${rawText}
    `;

    const aiResult = await model.generateContent(prompt);
    const cleanJsonProducts = JSON.parse(aiResult.response.text());

    let insertCount = 0;
    for (const product of cleanJsonProducts) {
      await db.query('INSERT IGNORE INTO categories (cat_code, cat_name) VALUES (?, ?)', [product.cat_code, product.cat_name]);
      const [catRows] = await db.query('SELECT id FROM categories WHERE cat_code = ?', [product.cat_code]);
      const categoryId = catRows[0].id;

      const query = `
        INSERT INTO products (prod_code, prod_name, category_id, price, stock_qty, spec_1, spec_2, img_src, description)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE 
          prod_name = VALUES(prod_name), 
          category_id = VALUES(category_id),
          price = VALUES(price), 
          stock_qty = VALUES(stock_qty),
          spec_1 = VALUES(spec_1),
          spec_2 = VALUES(spec_2),
          img_src = VALUES(img_src),
          description = VALUES(description)
      `;
      const queryArgs = [
        product.prod_code, product.prod_name, categoryId,
        product.price || 0.00, product.stock_qty || 0, product.spec_1 || null, product.spec_2 || null,
        product.img_src || '', product.description || ''
      ];

      if (typeof db.execute === 'function') {
        await db.execute(query, queryArgs);
      } else {
        await db.query(query, queryArgs);
      }
      insertCount++;
    }

    res.status(200).json({ success: true, count: insertCount });

  } catch (error) {
    console.error("AI Upload Log Error:", error);
    res.status(500).json({ message: "Erreur lors du traitement de l'importation par l'IA." });
  }
};