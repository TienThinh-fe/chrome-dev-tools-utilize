const initSqlJs = require('sql.js')
const fs = require('fs')
const path = require('path')

async function initDatabase() {
  const SQL = await initSqlJs()
  const db = new SQL.Database()

  // Create tables
  db.run(`
    CREATE TABLE products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      description TEXT,
      price REAL NOT NULL,
      image TEXT,
      stock INTEGER DEFAULT 100,
      category TEXT
    );

    CREATE TABLE orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customer_name TEXT NOT NULL,
      customer_email TEXT NOT NULL,
      customer_address TEXT NOT NULL,
      total REAL NOT NULL,
      status TEXT DEFAULT 'pending',
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    CREATE TABLE order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      quantity INTEGER NOT NULL,
      price REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id),
      FOREIGN KEY (product_id) REFERENCES products(id)
    );
  `)

  // Insert sample products
  const products = [
    [
      'Wireless Headphones',
      'Premium sound quality with noise cancellation',
      99.99,
      'headphones.jpg',
      50,
      'Electronics',
    ],
    [
      'Smart Watch',
      'Track your fitness and stay connected',
      199.99,
      'smartwatch.jpg',
      30,
      'Electronics',
    ],
    [
      'Laptop Stand',
      'Ergonomic aluminum stand for better posture',
      49.99,
      'stand.jpg',
      100,
      'Accessories',
    ],
    [
      'Mechanical Keyboard',
      'RGB backlit with Cherry MX switches',
      149.99,
      'keyboard.jpg',
      25,
      'Electronics',
    ],
    [
      'USB-C Hub',
      '7-in-1 multiport adapter',
      39.99,
      'hub.jpg',
      75,
      'Accessories',
    ],
    [
      'Webcam HD',
      '1080p HD webcam with microphone',
      79.99,
      'webcam.jpg',
      40,
      'Electronics',
    ],
    [
      'Mouse Pad XL',
      'Extended gaming mouse pad',
      24.99,
      'mousepad.jpg',
      200,
      'Accessories',
    ],
    [
      'Desk Lamp',
      'LED desk lamp with adjustable brightness',
      34.99,
      'lamp.jpg',
      60,
      'Home Office',
    ],
  ]

  const insertStmt = db.prepare(`
    INSERT INTO products (name, description, price, image, stock, category) 
    VALUES (?, ?, ?, ?, ?, ?)
  `)

  products.forEach((product) => {
    insertStmt.run(product)
  })
  insertStmt.free()

  // Save to file
  const data = db.export()
  const buffer = Buffer.from(data)
  fs.writeFileSync(path.join(__dirname, 'shop.db'), buffer)

  console.log('✅ Database initialized with sample products!')
  console.log('📦 Products created:', products.length)

  db.close()
}

initDatabase().catch(console.error)
