require('dotenv').config({ path: require('path').resolve(__dirname, '../.env') });
const db = require('../config/db'); // Go up one folder, then into config
const products = require('../prod/products-data.json'); // Go up one folder, then into prod

async function uploadData() {
    console.log(`Starting upload for ${products.length} products...`);
    
    try {
        for (const item of products) {
            // 1. Insert or find category to get a valid ID
            await db.query(
                'INSERT IGNORE INTO categories (cat_code, cat_name) VALUES (?, ?)',
                [item.cat_code, item.cat_name]
            );
            
            const [catRows] = await db.query(
                'SELECT id FROM categories WHERE cat_code = ?', 
                [item.cat_code]
            );
            const categoryId = catRows[0].id;

            // 2. Insert the product linked to that category ID
            const prodQuery = `
                INSERT INTO products (prod_code, prod_name, category_id, price, stock_qty, spec_1, spec_2)
                VALUES (?, ?, ?, ?, ?, ?, ?)
                ON DUPLICATE KEY UPDATE 
                    prod_name = VALUES(prod_name), 
                    price = VALUES(price), 
                    stock_qty = VALUES(stock_qty);
            `;
            
            await db.query(prodQuery, [
                item.prod_code, 
                item.prod_name, 
                categoryId, 
                item.price, 
                item.stock_qty, 
                item.spec_1, 
                item.spec_2
            ]);
            
            console.log(`Uploaded: ${item.prod_name}`);
        }
        console.log(" All data uploaded successfully to XAMPP MySQL!");
    } catch (err) {
        console.error("Upload failed:", err.message);
    } finally {
        process.exit();
    }
}

uploadData();