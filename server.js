import express from 'express';
import cors from 'cors';
import mysql from 'mysql2/promise';
import path from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Database connection
let connection = null;

async function connectDB() {
  try {
    connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '', // Default XAMPP MySQL password is empty
      database: process.env.DB_NAME || 'inventory_system',
      port: 3306 // Force correct MySQL port
    });
    console.log('✅ Connected to MySQL database successfully!');
    console.log(`📊 Database: ${process.env.DB_NAME || 'inventory_system'}`);
    console.log(`🌐 Host: ${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || 3306}`);
  } catch (error) {
    console.error('❌ Database connection failed:', error.message);
    console.error('🔧 Please check:');
    console.error('   1. XAMPP MySQL service is running');
    console.error('   2. Database "inventory_system" exists');
    console.error('   3. All tables are created properly');
    console.error('   4. MySQL credentials are correct');
  }
}

// Initialize database connection
connectDB();

// Test endpoint to check database connection
app.get('/api/test', async (req, res) => {
  try {
    if (!connection) {
      return res.status(500).json({ 
        error: 'Database not connected',
        message: 'Please check if XAMPP MySQL is running and database exists'
      });
    }
    
    // Test query to check if tables exist
    const [tables] = await connection.execute('SHOW TABLES');
    const tableNames = tables.map(table => Object.values(table)[0]);
    
    res.json({
      status: 'success',
      message: 'Database connection is working!',
      database: process.env.DB_NAME || 'inventory_system',
      tables: tableNames,
      connection: 'active'
    });
  } catch (error) {
    console.error('Test endpoint error:', error);
    res.status(500).json({ 
      error: 'Database test failed',
      message: error.message
    });
  }
});

// API Routes

// Get all products
app.get('/api/products', async (req, res) => {
  try {
    if (!connection) {
      return res.status(500).json({ error: 'Database not connected' });
    }

    const [rows] = await connection.execute(`
      SELECT p.*, c.name as category_name 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id
    `);
    
    const products = rows.map(row => ({
      id: row.id,
      name: row.name,
      description: row.description,
      categoryId: row.category_id,
      category: row.category_name ? { 
        id: row.category_id, 
        name: row.category_name,
        description: row.description,
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at)
      } : undefined,
      sku: row.sku,
      barcode: row.barcode,
      costPrice: parseFloat(row.cost_price),
      sellingPrice: parseFloat(row.selling_price),
      stock: row.stock,
      minStock: row.min_stock,
      maxStock: row.max_stock,
      unit: row.unit,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    }));

    res.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

// Get all categories
app.get('/api/categories', async (req, res) => {
  try {
    if (!connection) {
      return res.status(500).json({ error: 'Database not connected' });
    }

    const [rows] = await connection.execute('SELECT * FROM categories');
    
    const categories = rows.map(row => ({
      id: row.id,
      name: row.name,
      description: row.description,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    }));

    res.json(categories);
  } catch (error) {
    console.error('Error fetching categories:', error);
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
});

// Get all sales
app.get('/api/sales', async (req, res) => {
  try {
    if (!connection) {
      return res.status(500).json({ error: 'Database not connected' });
    }

    const [rows] = await connection.execute(`
      SELECT s.*, u.username as created_by_username
      FROM sales s
      LEFT JOIN users u ON s.created_by = u.id
      ORDER BY s.created_at DESC
    `);
    
    const sales = [];
    for (const row of rows) {
      const [saleItemsRows] = await connection.execute(`
        SELECT si.*, p.name as product_name, p.sku as product_sku
        FROM sale_items si
        LEFT JOIN products p ON si.product_id = p.id
        WHERE si.sale_id = ?
      `, [row.id]);
      
      const saleItems = saleItemsRows.map(item => ({
        id: item.id,
        productId: item.product_id,
        product: {
          id: item.product_id,
          name: item.product_name,
          sku: item.product_sku,
        },
        quantity: item.quantity,
        unitPrice: parseFloat(item.unit_price),
        totalPrice: parseFloat(item.total_price),
      }));

      sales.push({
        id: row.id,
        saleNumber: row.sale_number,
        customerId: row.customer_id,
        customerName: row.customer_name,
        customerPhone: row.customer_phone,
        items: saleItems,
        subtotal: parseFloat(row.subtotal),
        tax: parseFloat(row.tax),
        discount: parseFloat(row.discount),
        total: parseFloat(row.total),
        paymentMethod: row.payment_method,
        status: row.status,
        createdBy: row.created_by,
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
      });
    }
    
    res.json(sales);
  } catch (error) {
    console.error('Error fetching sales:', error);
    res.status(500).json({ error: 'Failed to fetch sales' });
  }
});

// Get dashboard stats
app.get('/api/dashboard-stats', async (req, res) => {
  try {
    if (!connection) {
      return res.status(500).json({ error: 'Database not connected' });
    }

    // Get total products
    const [productCount] = await connection.execute('SELECT COUNT(*) as count FROM products');
    const totalProducts = productCount[0].count;
    
    // Get low stock products
    const [lowStockResult] = await connection.execute(
      'SELECT COUNT(*) as count FROM products WHERE stock <= min_stock'
    );
    const lowStockProducts = lowStockResult[0].count;
    
    // Get total sales
    const [salesCount] = await connection.execute('SELECT COUNT(*) as count FROM sales');
    const totalSales = salesCount[0].count;
    
    // Get today's revenue
    const [todayRevenueResult] = await connection.execute(
      'SELECT COALESCE(SUM(total), 0) as revenue FROM sales WHERE DATE(created_at) = CURDATE()'
    );
    const todayRevenue = parseFloat(todayRevenueResult[0].revenue);
    
    // Get monthly revenue
    const [monthlyRevenueResult] = await connection.execute(
      'SELECT COALESCE(SUM(total), 0) as revenue FROM sales WHERE YEAR(created_at) = YEAR(CURDATE()) AND MONTH(created_at) = MONTH(CURDATE())'
    );
    const monthlyRevenue = parseFloat(monthlyRevenueResult[0].revenue);
    
    // Get recent sales
    const [recentSalesRows] = await connection.execute(`
      SELECT s.*, u.username as created_by_username
      FROM sales s
      LEFT JOIN users u ON s.created_by = u.id
      ORDER BY s.created_at DESC
      LIMIT 5
    `);
    
    const recentSales = [];
    for (const row of recentSalesRows) {
      const [saleItemsRows] = await connection.execute(`
        SELECT si.*, p.name as product_name, p.sku as product_sku
        FROM sale_items si
        LEFT JOIN products p ON si.product_id = p.id
        WHERE si.sale_id = ?
      `, [row.id]);
      
      const saleItems = saleItemsRows.map(item => ({
        id: item.id,
        productId: item.product_id,
        product: {
          id: item.product_id,
          name: item.product_name,
          sku: item.product_sku,
        },
        quantity: item.quantity,
        unitPrice: parseFloat(item.unit_price),
        totalPrice: parseFloat(item.total_price),
      }));

      recentSales.push({
        id: row.id,
        saleNumber: row.sale_number,
        customerId: row.customer_id,
        customerName: row.customer_name,
        customerPhone: row.customer_phone,
        items: saleItems,
        subtotal: parseFloat(row.subtotal),
        tax: parseFloat(row.tax),
        discount: parseFloat(row.discount),
        total: parseFloat(row.total),
        paymentMethod: row.payment_method,
        status: row.status,
        createdBy: row.created_by,
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at),
      });
    }
    
    // Get top products
    const [topProductsRows] = await connection.execute(`
      SELECT p.id, p.name, p.sku,
             SUM(si.quantity) as total_sold,
             SUM(si.total_price) as revenue
      FROM sale_items si
      JOIN products p ON si.product_id = p.id
      GROUP BY p.id, p.name, p.sku
      ORDER BY revenue DESC
      LIMIT 5
    `);
    
    const topProducts = topProductsRows.map(row => ({
      product: {
        id: row.id,
        name: row.name,
        sku: row.sku,
      },
      totalSold: row.total_sold,
      revenue: parseFloat(row.revenue),
    }));
    
    res.json({
      totalProducts,
      lowStockProducts,
      totalSales,
      todayRevenue,
      monthlyRevenue,
      recentSales,
      topProducts,
    });
  } catch (error) {
    console.error('Error fetching dashboard stats:', error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
});

// Authenticate user
app.post('/api/auth/login', async (req, res) => {
  try {
    if (!connection) {
      return res.status(500).json({ error: 'Database not connected' });
    }

    const { username, password } = req.body;
    
    const [rows] = await connection.execute(
      'SELECT * FROM users WHERE username = ?',
      [username]
    );
    
    const user = rows[0];
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    
    // For demo purposes, accept any password for existing users
    if (password && password.length > 0) {
      res.json({
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: new Date(user.created_at),
        updatedAt: new Date(user.updated_at),
      });
    } else {
      res.status(401).json({ error: 'Invalid credentials' });
    }
  } catch (error) {
    console.error('Error authenticating user:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
});

// Create product
app.post('/api/products', async (req, res) => {
  try {
    if (!connection) {
      return res.status(500).json({ error: 'Database not connected' });
    }

    const productData = req.body;
    const id = randomUUID();
    
    await connection.execute(
      `INSERT INTO products 
       (id, name, description, category_id, sku, barcode, cost_price, selling_price, stock, min_stock, max_stock, unit) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id, productData.name, productData.description, productData.categoryId,
        productData.sku, productData.barcode, productData.costPrice, productData.sellingPrice,
        productData.stock, productData.minStock, productData.maxStock, productData.unit
      ]
    );

    res.json({
      ...productData,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  } catch (error) {
    console.error('Error creating product:', error);
    res.status(500).json({ error: 'Failed to create product' });
  }
});

// Create sale
app.post('/api/sales', async (req, res) => {
  try {
    if (!connection) {
      return res.status(500).json({ error: 'Database not connected' });
    }

    const saleData = req.body;
    const id = randomUUID();
    const saleNumber = `INV-${new Date().getFullYear()}-${String(Math.floor(Math.random() * 1000)).padStart(3, '0')}`;
    
    // Insert sale
    await connection.execute(
      `INSERT INTO sales 
       (id, sale_number, customer_id, customer_name, customer_phone, subtotal, tax, discount, total, payment_method, status, created_by) 
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        id, saleNumber, saleData.customerId, saleData.customerName, saleData.customerPhone,
        saleData.subtotal, saleData.tax, saleData.discount, saleData.total,
        saleData.paymentMethod, saleData.status, saleData.createdBy
      ]
    );
    
    // Insert sale items
    for (const item of saleData.items) {
      const itemId = randomUUID();
      await connection.execute(
        `INSERT INTO sale_items 
         (id, sale_id, product_id, quantity, unit_price, total_price) 
         VALUES (?, ?, ?, ?, ?, ?)`,
        [itemId, id, item.productId, item.quantity, item.unitPrice, item.totalPrice]
      );
      
      // Update product stock
      await connection.execute(
        'UPDATE products SET stock = stock - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [item.quantity, item.productId]
      );
    }
    
    res.json({
      ...saleData,
      id,
      saleNumber,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  } catch (error) {
    console.error('Error creating sale:', error);
    res.status(500).json({ error: 'Failed to create sale' });
  }
});

// Get single product
app.get('/api/products/:id', async (req, res) => {
  try {
    if (!connection) {
      return res.status(500).json({ error: 'Database not connected' });
    }

    const { id } = req.params;
    const [rows] = await connection.execute(
      `SELECT p.*, c.name as category_name 
       FROM products p 
       LEFT JOIN categories c ON p.category_id = c.id 
       WHERE p.id = ?`,
      [id]
    );
    
    if (rows.length === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    const row = rows[0];
    const product = {
      id: row.id,
      name: row.name,
      description: row.description,
      categoryId: row.category_id,
      category: row.category_name ? { 
        id: row.category_id, 
        name: row.category_name,
        description: row.description,
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at)
      } : undefined,
      sku: row.sku,
      barcode: row.barcode,
      costPrice: parseFloat(row.cost_price),
      sellingPrice: parseFloat(row.selling_price),
      stock: row.stock,
      minStock: row.min_stock,
      maxStock: row.max_stock,
      unit: row.unit,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };

    res.json(product);
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

// Update product
app.put('/api/products/:id', async (req, res) => {
  try {
    if (!connection) {
      return res.status(500).json({ error: 'Database not connected' });
    }

    const { id } = req.params;
    const updates = req.body;
    
    const setClause = [];
    const values = [];
    
    if (updates.name !== undefined) { setClause.push('name = ?'); values.push(updates.name); }
    if (updates.description !== undefined) { setClause.push('description = ?'); values.push(updates.description); }
    if (updates.categoryId !== undefined) { setClause.push('category_id = ?'); values.push(updates.categoryId); }
    if (updates.sku !== undefined) { setClause.push('sku = ?'); values.push(updates.sku); }
    if (updates.barcode !== undefined) { setClause.push('barcode = ?'); values.push(updates.barcode); }
    if (updates.costPrice !== undefined) { setClause.push('cost_price = ?'); values.push(updates.costPrice); }
    if (updates.sellingPrice !== undefined) { setClause.push('selling_price = ?'); values.push(updates.sellingPrice); }
    if (updates.stock !== undefined) { setClause.push('stock = ?'); values.push(updates.stock); }
    if (updates.minStock !== undefined) { setClause.push('min_stock = ?'); values.push(updates.minStock); }
    if (updates.maxStock !== undefined) { setClause.push('max_stock = ?'); values.push(updates.maxStock); }
    if (updates.unit !== undefined) { setClause.push('unit = ?'); values.push(updates.unit); }
    
    if (setClause.length === 0) {
      return res.status(400).json({ error: 'No updates provided' });
    }
    
    setClause.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);
    
    const [result] = await connection.execute(
      `UPDATE products SET ${setClause.join(', ')} WHERE id = ?`,
      values
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    // Return the updated product
    const [rows] = await connection.execute(
      `SELECT p.*, c.name as category_name 
       FROM products p 
       LEFT JOIN categories c ON p.category_id = c.id 
       WHERE p.id = ?`,
      [id]
    );
    
    const row = rows[0];
    const product = {
      id: row.id,
      name: row.name,
      description: row.description,
      categoryId: row.category_id,
      category: row.category_name ? { 
        id: row.category_id, 
        name: row.category_name,
        description: row.description,
        createdAt: new Date(row.created_at),
        updatedAt: new Date(row.updated_at)
      } : undefined,
      sku: row.sku,
      barcode: row.barcode,
      costPrice: parseFloat(row.cost_price),
      sellingPrice: parseFloat(row.selling_price),
      stock: row.stock,
      minStock: row.min_stock,
      maxStock: row.max_stock,
      unit: row.unit,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };

    res.json(product);
  } catch (error) {
    console.error('Error updating product:', error);
    res.status(500).json({ error: 'Failed to update product' });
  }
});

// Delete product
app.delete('/api/products/:id', async (req, res) => {
  try {
    if (!connection) {
      return res.status(500).json({ error: 'Database not connected' });
    }

    const { id } = req.params;
    const [result] = await connection.execute(
      'DELETE FROM products WHERE id = ?',
      [id]
    );
    
    if (result.affectedRows === 0) {
      return res.status(404).json({ error: 'Product not found' });
    }
    
    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error('Error deleting product:', error);
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

// Create category
app.post('/api/categories', async (req, res) => {
  try {
    if (!connection) {
      return res.status(500).json({ error: 'Database not connected' });
    }

    const categoryData = req.body;
    const id = randomUUID();
    
    await connection.execute(
      'INSERT INTO categories (id, name, description) VALUES (?, ?, ?)',
      [id, categoryData.name, categoryData.description]
    );

    res.json({
      ...categoryData,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  } catch (error) {
    console.error('Error creating category:', error);
    res.status(500).json({ error: 'Failed to create category' });
  }
});

// Get stock movements
app.get('/api/stock-movements', async (req, res) => {
  try {
    if (!connection) {
      return res.status(500).json({ error: 'Database not connected' });
    }

    const [rows] = await connection.execute(`
      SELECT sm.*, p.name as product_name, p.sku as product_sku, u.username as created_by_username
      FROM stock_movements sm
      LEFT JOIN products p ON sm.product_id = p.id
      LEFT JOIN users u ON sm.created_by = u.id
      ORDER BY sm.created_at DESC
    `);
    
    const stockMovements = rows.map(row => ({
      id: row.id,
      productId: row.product_id,
      product: {
        id: row.product_id,
        name: row.product_name,
        sku: row.product_sku,
      },
      type: row.type,
      quantity: row.quantity,
      reason: row.reason,
      reference: row.reference,
      createdBy: row.created_by,
      createdAt: new Date(row.created_at),
    }));

    res.json(stockMovements);
  } catch (error) {
    console.error('Error fetching stock movements:', error);
    res.status(500).json({ error: 'Failed to fetch stock movements' });
  }
});

// Add stock movement
app.post('/api/stock-movements', async (req, res) => {
  try {
    if (!connection) {
      return res.status(500).json({ error: 'Database not connected' });
    }

    const movementData = req.body;
    const id = randomUUID();
    
    await connection.execute(
      `INSERT INTO stock_movements 
       (id, product_id, type, quantity, reason, reference, created_by) 
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        id, movementData.productId, movementData.type, movementData.quantity,
        movementData.reason, movementData.reference, movementData.createdBy
      ]
    );
    
    // Update product stock
    if (movementData.type === 'in') {
      await connection.execute(
        'UPDATE products SET stock = stock + ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [movementData.quantity, movementData.productId]
      );
    } else if (movementData.type === 'out') {
      await connection.execute(
        'UPDATE products SET stock = stock - ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [movementData.quantity, movementData.productId]
      );
    } else if (movementData.type === 'adjustment') {
      await connection.execute(
        'UPDATE products SET stock = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?',
        [movementData.quantity, movementData.productId]
      );
    }
    
    res.json({
      ...movementData,
      id,
      createdAt: new Date(),
    });
  } catch (error) {
    console.error('Error adding stock movement:', error);
    res.status(500).json({ error: 'Failed to add stock movement' });
  }
});

// Get users
app.get('/api/users', async (req, res) => {
  try {
    if (!connection) {
      return res.status(500).json({ error: 'Database not connected' });
    }

    const [rows] = await connection.execute('SELECT * FROM users');
    
    const users = rows.map(row => ({
      id: row.id,
      username: row.username,
      email: row.email,
      role: row.role,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    }));

    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
});

// Serve static files in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'dist')));
  
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
}); 