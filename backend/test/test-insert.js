require('dotenv').config();
const db = require('../config/db');

// --- 1. READ ALL PRODUCTS ---
async function testRead() {
    console.log("\n--- Testing READ ---");
    try {
        const [rows] = await db.query('SELECT * FROM products');
        console.log("Current Products in Database:");
        console.table(rows); // Prints data in a clean terminal table layout
    } catch (err) {
        console.error("Read failed:", err.message);
    }
}

// --- 2. MODIFY/UPDATE A PRODUCT ---
async function testModify() {
    console.log("\n--- Testing MODIFY ---");
    try {
        const query = `
            UPDATE products 
            SET price = ?, stock_qty = ?, spec_2 = ? 
            WHERE prod_code = ?
        `;
        const values = [139.00, 20, '3600MHz', 'prod3']; // Changing price to 139 and speed to 3600MHz
        
        const [result] = await db.query(query, values);
        console.log(`Success! Modified ${result.affectedRows} product(s).`);
    } catch (err) {
        console.error("Modify failed:", err.message);
    }
}

// --- 3. REMOVE/DELETE A PRODUCT ---
async function testRemove() {
    console.log("\n--- Testing REMOVE ---");
    try {
        const query = 'DELETE FROM products WHERE prod_code = ?';
        const [result] = await db.query(query, ['prod3']);
        
        console.log(`Success! Removed ${result.affectedRows} product(s).`);
    } catch (err) {
        console.error("Remove failed:", err.message);
    }
}

// --- EXECUTION CONTROL ---
async function runAllTests() {
    // Step 1: See what is currently there
    await testRead();
    
    // Step 2: Modify prod3
    await testModify();
    
    // Step 3: Read again to verify the modification worked
    await testRead();
    
    // Step 4: Clean up and remove prod3 (Comment this line out if you want to keep prod3 in DB)
    await testRemove();
    
    // Finish script execution
    process.exit();
}

runAllTests();