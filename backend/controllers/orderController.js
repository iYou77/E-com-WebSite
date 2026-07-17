const db = require('../config/db');

// Auto-create orders table if not exists (with card + order_status support)
const ensureOrdersTable = async () => {
  await db.query(`
    CREATE TABLE IF NOT EXISTS orders (
      id INT AUTO_INCREMENT PRIMARY KEY,
      order_ref VARCHAR(32) UNIQUE NOT NULL,
      customer_name VARCHAR(255) NOT NULL,
      customer_phone VARCHAR(50) NOT NULL,
      customer_address TEXT NOT NULL,
      payment_method ENUM('cod','card') NOT NULL DEFAULT 'cod',
      payment_status ENUM('pending','paid','failed') NOT NULL DEFAULT 'pending',
      order_status ENUM('pending','processing','shipped','delivered','cancelled') NOT NULL DEFAULT 'pending',
      total_amount DECIMAL(10,3) NOT NULL,
      items JSON NOT NULL,
      notes TEXT DEFAULT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
    )
  `);

  // Migrate existing tables: add order_status if missing
  try {
    await db.query(`ALTER TABLE orders ADD COLUMN order_status ENUM('pending','processing','shipped','delivered','cancelled') NOT NULL DEFAULT 'pending' AFTER payment_status`);
  } catch (_) { /* column already exists */ }

  // Migrate: rename flouci -> card if needed (safe)
  try {
    await db.query(`ALTER TABLE orders MODIFY payment_method ENUM('cod','card','flouci') NOT NULL DEFAULT 'cod'`);
  } catch (_) { /* ignore */ }

  try {
    await db.query(`UPDATE orders SET payment_method = 'card' WHERE payment_method = 'flouci'`);
    await db.query(`ALTER TABLE orders MODIFY payment_method ENUM('cod','card') NOT NULL DEFAULT 'cod'`);
  } catch (_) { /* ignore */ }

  try {
    await db.query(`ALTER TABLE orders ADD COLUMN notes TEXT DEFAULT NULL AFTER items`);
  } catch (_) { /* column already exists */ }
};
ensureOrdersTable();

// ── Helper: generate a clean order ref ──
const generateOrderRef = () => {
  const now = new Date();
  const date = `${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}`;
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `SGTS-${date}-${rand}`;
};

// ── POST /api/orders ── Create order (guest-friendly, no account required)
exports.createOrder = async (req, res) => {
  try {
    const {
      customer_name,
      customer_phone,
      customer_address,
      payment_method,
      items,
      notes
    } = req.body;

    // Validate required fields
    if (!customer_name || !customer_name.trim()) {
      return res.status(400).json({ message: 'Le nom complet est requis.' });
    }
    if (!customer_phone || customer_phone.trim().length < 8) {
      return res.status(400).json({ message: 'Numéro de téléphone invalide.' });
    }
    if (!customer_address || customer_address.trim().length < 5) {
      return res.status(400).json({ message: 'Adresse de livraison requise.' });
    }
    if (!items || !items.length) {
      return res.status(400).json({ message: 'Panier vide.' });
    }

    const allowedMethods = ['cod', 'card'];
    const method = allowedMethods.includes(payment_method) ? payment_method : 'cod';

    // Validate items + compute total from DB prices (never trust client prices)
    const ids = items.map(i => i.id);
    const placeholders = ids.map(() => '?').join(',');
    const [products] = await db.query(
      `SELECT id, price, stock_qty, prod_name FROM products WHERE id IN (${placeholders})`,
      ids
    );

    const productMap = {};
    for (const p of products) productMap[p.id] = p;

    let total = 0;
    const enrichedItems = [];
    for (const item of items) {
      const prod = productMap[item.id];
      if (!prod) {
        return res.status(400).json({ message: `Produit ID ${item.id} introuvable.` });
      }
      if (prod.stock_qty < item.cartQty) {
        return res.status(400).json({
          message: `Stock insuffisant pour "${prod.prod_name}" (disponible: ${prod.stock_qty}).`
        });
      }
      total += parseFloat(prod.price) * item.cartQty;
      enrichedItems.push({
        id: item.id,
        prod_name: prod.prod_name,
        price: prod.price,
        cartQty: item.cartQty,
        subtotal: (parseFloat(prod.price) * item.cartQty).toFixed(3)
      });
    }

    const order_ref = generateOrderRef();

    // Deduct stock
    for (const item of items) {
      await db.query(
        'UPDATE products SET stock_qty = stock_qty - ? WHERE id = ?',
        [item.cartQty, item.id]
      );
    }

    // Insert order — payment_status = 'paid' for card (simulated), 'pending' for COD
    const payment_status = method === 'card' ? 'paid' : 'pending';

    await db.query(
      `INSERT INTO orders
        (order_ref, customer_name, customer_phone, customer_address, payment_method, payment_status, order_status, total_amount, items, notes)
       VALUES (?, ?, ?, ?, ?, ?, 'pending', ?, ?, ?)`,
      [
        order_ref,
        customer_name.trim(),
        customer_phone.trim(),
        customer_address.trim(),
        method,
        payment_status,
        total.toFixed(3),
        JSON.stringify(enrichedItems),
        notes || null
      ]
    );

    res.status(201).json({
      success: true,
      order_ref,
      total: total.toFixed(3),
      payment_method: method,
      payment_status,
      message: 'Commande créée avec succès!'
    });
  } catch (error) {
    console.error('Order error:', error);
    res.status(500).json({ message: error.message });
  }
};

// ── GET /api/orders ── Admin: list all orders
exports.getAllOrders = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM orders ORDER BY created_at DESC'
    );
    res.status(200).json(rows);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── GET /api/orders/track/:ref ── Public: track order by reference
exports.trackOrder = async (req, res) => {
  try {
    const { ref } = req.params;
    const [rows] = await db.query(
      'SELECT order_ref, customer_name, order_status, payment_method, payment_status, total_amount, created_at FROM orders WHERE order_ref = ?',
      [ref]
    );
    if (!rows.length) {
      return res.status(404).json({ message: 'Commande introuvable.' });
    }
    res.status(200).json(rows[0]);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// ── PATCH /api/orders/:id/status ── Admin: Update order/payment status
exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { payment_status, order_status } = req.body;

    const updates = [];
    const values = [];
    if (payment_status) { updates.push('payment_status = ?'); values.push(payment_status); }
    if (order_status) { updates.push('order_status = ?'); values.push(order_status); }

    if (!updates.length) {
      return res.status(400).json({ message: 'Aucun champ à mettre à jour.' });
    }

    values.push(id);
    await db.query(`UPDATE orders SET ${updates.join(', ')} WHERE id = ?`, values);
    res.status(200).json({ success: true });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
