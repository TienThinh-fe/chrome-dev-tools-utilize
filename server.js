const express = require('express')
const initSqlJs = require('sql.js')
const fs = require('fs')
const cors = require('cors')
const path = require('path')

const app = express()
const PORT = 3000

// Database instance (will be initialized async)
let db = null

// Initialize database
async function initDB() {
  const SQL = await initSqlJs()
  const dbPath = path.join(__dirname, 'shop.db')

  if (fs.existsSync(dbPath)) {
    const buffer = fs.readFileSync(dbPath)
    db = new SQL.Database(buffer)
  } else {
    console.error('❌ Database not found. Run "npm run init-db" first.')
    process.exit(1)
  }
}

// Helper function to save database changes
function saveDB() {
  const data = db.export()
  const buffer = Buffer.from(data)
  fs.writeFileSync(path.join(__dirname, 'shop.db'), buffer)
}

// Middleware
app.use(cors())
app.use(express.json())
app.use(express.static(path.join(__dirname, 'public')))

// ============================================
// PRODUCTS API
// ============================================

// Get all products
app.get('/api/products', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM products')
    const products = []
    while (stmt.step()) {
      products.push(stmt.getAsObject())
    }
    stmt.free()
    res.json(products)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch products' })
  }
})

// Get single product
app.get('/api/products/:id', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM products WHERE id = ?')
    stmt.bind([parseInt(req.params.id)])
    let product = null
    if (stmt.step()) {
      product = stmt.getAsObject()
    }
    stmt.free()
    if (!product) {
      return res.status(404).json({ error: 'Product not found' })
    }
    res.json(product)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch product' })
  }
})

// ============================================
// CART API (using session-based cart in memory for demo)
// In real app, this would be in database or session
// ============================================

// Simple in-memory cart storage (for demo purposes)
let carts = {}

// Get cart
app.get('/api/cart/:sessionId', (req, res) => {
  const { sessionId } = req.params
  const cart = carts[sessionId] || { items: [], total: 0 }
  res.json(cart)
})

// Add to cart
app.post('/api/cart/:sessionId/add', (req, res) => {
  const { sessionId } = req.params
  const { productId, quantity = 1 } = req.body

  // Validate product exists
  const stmt = db.prepare('SELECT * FROM products WHERE id = ?')
  stmt.bind([parseInt(productId)])
  let product = null
  if (stmt.step()) {
    product = stmt.getAsObject()
  }
  stmt.free()

  if (!product) {
    return res.status(404).json({ error: 'Product not found' })
  }

  // Initialize cart if not exists
  if (!carts[sessionId]) {
    carts[sessionId] = { items: [], total: 0 }
  }

  const cart = carts[sessionId]

  // Check if item already in cart
  const existingItem = cart.items.find((item) => item.productId === productId)

  if (existingItem) {
    existingItem.quantity += quantity
  } else {
    cart.items.push({
      productId,
      name: product.name,
      price: product.price,
      quantity,
      image: product.image,
    })
  }

  // Recalculate total
  cart.total = cart.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  )

  res.json({
    success: true,
    message: 'Item added to cart',
    cart,
  })
})

// Update cart item quantity
app.put('/api/cart/:sessionId/update', (req, res) => {
  const { sessionId } = req.params
  const { productId, quantity } = req.body

  if (!carts[sessionId]) {
    return res.status(404).json({ error: 'Cart not found' })
  }

  const cart = carts[sessionId]
  const item = cart.items.find((item) => item.productId === productId)

  if (!item) {
    return res.status(404).json({ error: 'Item not in cart' })
  }

  if (quantity <= 0) {
    // Remove item if quantity is 0 or less
    cart.items = cart.items.filter((item) => item.productId !== productId)
  } else {
    item.quantity = quantity
  }

  // Recalculate total
  cart.total = cart.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  )

  res.json({
    success: true,
    message: 'Cart updated',
    cart,
  })
})

// Remove from cart
app.delete('/api/cart/:sessionId/remove/:productId', (req, res) => {
  const { sessionId, productId } = req.params

  if (!carts[sessionId]) {
    return res.status(404).json({ error: 'Cart not found' })
  }

  const cart = carts[sessionId]
  cart.items = cart.items.filter(
    (item) => item.productId !== parseInt(productId),
  )

  // Recalculate total
  cart.total = cart.items.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  )

  res.json({
    success: true,
    message: 'Item removed from cart',
    cart,
  })
})

// Clear cart
app.delete('/api/cart/:sessionId', (req, res) => {
  const { sessionId } = req.params
  carts[sessionId] = { items: [], total: 0 }
  res.json({ success: true, message: 'Cart cleared' })
})

// ============================================
// ORDERS API
// ============================================

// Create order
app.post('/api/orders', (req, res) => {
  const { sessionId, customerName, customerEmail, customerAddress } = req.body

  // Validate required fields
  if (!customerName || !customerEmail || !customerAddress) {
    return res.status(400).json({ error: 'Missing required fields' })
  }

  // Get cart
  const cart = carts[sessionId]
  if (!cart || cart.items.length === 0) {
    return res.status(400).json({ error: 'Cart is empty' })
  }

  try {
    // ============================================
    // 🐛 BUG FOR DEMO: Uncomment the line below to FIX the bug
    // The bug: total is not calculated correctly (missing cents)
    // ============================================
    // const total = cart.total // ✅ CORRECT: Use this line
    const total = Math.floor(cart.total) // ❌ BUG: This truncates decimal places
    // ============================================

    // Create order
    db.run(
      `INSERT INTO orders (customer_name, customer_email, customer_address, total)
       VALUES (?, ?, ?, ?)`,
      [customerName, customerEmail, customerAddress, total],
    )

    // Get the last inserted order ID
    const orderIdResult = db.exec('SELECT last_insert_rowid() as id')
    const orderId = orderIdResult[0].values[0][0]

    // Create order items
    cart.items.forEach((item) => {
      db.run(
        `INSERT INTO order_items (order_id, product_id, quantity, price)
         VALUES (?, ?, ?, ?)`,
        [orderId, item.productId, item.quantity, item.price],
      )
    })

    // Save database changes
    saveDB()

    // Clear cart after successful order
    carts[sessionId] = { items: [], total: 0 }

    res.json({
      success: true,
      message: 'Order created successfully',
      orderId,
      total,
    })
  } catch (error) {
    console.error('Order creation error:', error)
    res.status(500).json({ error: 'Failed to create order' })
  }
})

// Get order by ID
app.get('/api/orders/:id', (req, res) => {
  try {
    const orderStmt = db.prepare('SELECT * FROM orders WHERE id = ?')
    orderStmt.bind([parseInt(req.params.id)])
    let order = null
    if (orderStmt.step()) {
      order = orderStmt.getAsObject()
    }
    orderStmt.free()

    if (!order) {
      return res.status(404).json({ error: 'Order not found' })
    }

    const itemsStmt = db.prepare(`
      SELECT oi.*, p.name, p.image 
      FROM order_items oi 
      JOIN products p ON oi.product_id = p.id 
      WHERE oi.order_id = ?
    `)
    itemsStmt.bind([parseInt(req.params.id)])
    const items = []
    while (itemsStmt.step()) {
      items.push(itemsStmt.getAsObject())
    }
    itemsStmt.free()

    res.json({ ...order, items })
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch order' })
  }
})

// Get all orders (for admin/demo purposes)
app.get('/api/orders', (req, res) => {
  try {
    const stmt = db.prepare('SELECT * FROM orders ORDER BY created_at DESC')
    const orders = []
    while (stmt.step()) {
      orders.push(stmt.getAsObject())
    }
    stmt.free()
    res.json(orders)
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch orders' })
  }
})

// ============================================
// Start server
// ============================================
initDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`🚀 Server running at http://localhost:${PORT}`)
      console.log(`📦 Demo E-commerce for DevTools QA Training`)
      console.log(
        `\nOpen http://localhost:${PORT} in Chrome and press F12 to open DevTools!`,
      )
    })
  })
  .catch((error) => {
    console.error('Failed to initialize database:', error)
    process.exit(1)
  })
