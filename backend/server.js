require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet'); // 1. Imported Helmet for security headers
const fs = require('fs');
const path = require('path');
const db = require('./config/db'); 
const prodRoutes = require('./routes/prodRoutes');
const authRoutes = require('./routes/authRoutes'); 
const orderRoutes = require('./routes/orderRoutes');
const chatRoutes = require('./routes/chatRoutes');

const app = express();

// 2. Protect HTTP headers with Helmet
app.use(helmet());

// 3. Restrict CORS access to your local React frontend
app.use(cors({
    origin: 'http://localhost:3000', // Change this to your frontend domain in production
    credentials: true
}));

app.use(express.json());

// Routes Layout Mount Points
app.use('/api', prodRoutes);
app.use('/api/auth', authRoutes); 
app.use('/api/orders', orderRoutes);
app.use('/api/chat', chatRoutes);

app.get('/test-db', async (req, res) => {
    try {
        const [rows] = await db.query('SELECT 1 + 1 AS result');
        res.json({ message: "Backend and XAMPP MySQL connected!", result: rows });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ── Seed Route: Auto-loads everything safely with images and descriptions ──
app.get('/api/seed-test-products', async (req, res) => {
    try {
        const jsonPath = path.join(__dirname, 'prod', 'products.json');
        
        if (!fs.existsSync(jsonPath)) {
            return res.status(444).json({ 
                success: false, 
                message: "File missing! Make sure products.json is inside a folder named 'prod'." 
            });
        }

        const rawData = fs.readFileSync(jsonPath, 'utf8');
        const jsonProducts = JSON.parse(rawData);

        // Scan database schema dynamically to avoid query crashes
        const [columns] = await db.query('SHOW COLUMNS FROM products');
        const hasImgSrcCol = columns.some(col => col.Field === 'img_src');
        const hasDescCol = columns.some(col => col.Field === 'description');

        let inserted = 0;
        for (const p of jsonProducts) {
            try {
                // 1. Manage category lookup/creation safely
                const catCode = p.category || 'GEN';
                const catName = p.category || 'Général';

                await db.query(
                    'INSERT IGNORE INTO categories (cat_code, cat_name) VALUES (?, ?)',
                    [catCode, catName]
                );
                const [catRows] = await db.query(
                    'SELECT id FROM categories WHERE cat_code = ?',
                    [catCode]
                );
                const category_id = catRows[0].id;

                // 2. Clean mapping for SQL execution fields
                const code = `PROD-${p.id}`;
                const name = p.name;
                const stock = 10; 
                const spec1 = p.category || '';
                const img = p.img_src || '';
                const desc = p.description || '';

                // 3. Select matching query based on actual existing columns
                let query = '';
                let params = [];

                if (hasImgSrcCol && hasDescCol) {
                    query = 'INSERT IGNORE INTO products (prod_code, prod_name, category_id, price, stock_qty, spec_1, img_src, description) VALUES (?, ?, ?, ?, ?, ?, ?, ?)';
                    params = [code, name, category_id, p.price, stock, spec1, img, desc];
                } else if (hasImgSrcCol) {
                    query = 'INSERT IGNORE INTO products (prod_code, prod_name, category_id, price, stock_qty, spec_1, img_src) VALUES (?, ?, ?, ?, ?, ?, ?)';
                    params = [code, name, category_id, p.price, stock, spec1, img];
                } else {
                    query = 'INSERT IGNORE INTO products (prod_code, prod_name, category_id, price, stock_qty, spec_1) VALUES (?, ?, ?, ?, ?, ?)';
                    params = [code, name, category_id, p.price, stock, spec1];
                }

                const [result] = await db.query(query, params);
                if (result.affectedRows > 0) inserted++;
            } catch (rowError) {
                console.error(`Skipping product ${p.name}:`, rowError.message);
            }
        }

        res.json({
            success: true,
            message: `${inserted} products processed into MySQL database layout!`,
            inserted,
            total_in_file: jsonProducts.length
        });
    } catch (err) {
        res.status(500).json({ error: "Seeding failed", details: err.message });
    }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running securely on port http://localhost:${PORT}`);
});