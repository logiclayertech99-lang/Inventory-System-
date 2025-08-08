import mysql from 'mysql2/promise';
import { Product, Category, Sale, StockMovement, User, DashboardStats, SaleItem } from '../types';

export class MySQLInventoryService {
  private static connection: any = null;

  static async connect() {
    if (!this.connection) {
      this.connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '', // Default XAMPP MySQL password is empty
        database: 'inventory_system',
        port: 3306
      });
      console.log('Connected to MySQL database');
    }
  }

  static async disconnect() {
    if (this.connection) {
      await this.connection.end();
      this.connection = null;
      console.log('Disconnected from MySQL database');
    }
  }

  private static ensureConnection() {
    if (!this.connection) {
      throw new Error('Database connection not established. Call connect() first.');
    }
    return this.connection;
  }

  // Product Management
  static async getProducts(): Promise<Product[]> {
    const connection = this.ensureConnection();
    const [rows] = await connection.execute(`
      SELECT p.*, c.name as category_name 
      FROM products p 
      LEFT JOIN categories c ON p.category_id = c.id
    `);

    return (rows as any[]).map(row => ({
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
  }

  static async getProduct(id: string): Promise<Product | null> {
    const connection = this.ensureConnection();
    const [rows] = await connection.execute(
      `SELECT p.*, c.name as category_name 
       FROM products p 
       LEFT JOIN categories c ON p.category_id = c.id 
       WHERE p.id = ?`,
      [id]
    );

    const row = (rows as any[])[0];
    if (!row) return null;

    return {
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
  }

  static async createProduct(productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
    const connection = this.ensureConnection();
    const id = crypto.randomUUID();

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

    return {
      ...productData,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  static async updateProduct(id: string, updates: Partial<Product>): Promise<Product | null> {
    const connection = this.ensureConnection();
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

    if (setClause.length === 0) return null;

    setClause.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    const [result] = await connection.execute(
      `UPDATE products SET ${setClause.join(', ')} WHERE id = ?`,
      values
    );

    if ((result as any).affectedRows === 0) return null;

    return this.getProduct(id);
  }

  static async deleteProduct(id: string): Promise<boolean> {
    const connection = this.ensureConnection();
    const [result] = await connection.execute(
      'DELETE FROM products WHERE id = ?',
      [id]
    );

    return (result as any).affectedRows > 0;
  }

  // Category Management
  static async getCategories(): Promise<Category[]> {
    const connection = this.ensureConnection();
    const [rows] = await connection.execute('SELECT * FROM categories');

    return (rows as any[]).map(row => ({
      id: row.id,
      name: row.name,
      description: row.description,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    }));
  }

  static async createCategory(categoryData: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>): Promise<Category> {
    const connection = this.ensureConnection();
    const id = crypto.randomUUID();

    await connection.execute(
      'INSERT INTO categories (id, name, description) VALUES (?, ?, ?)',
      [id, categoryData.name, categoryData.description]
    );

    return {
      ...categoryData,
      id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  // Sales Management
  static async getSales(): Promise<Sale[]> {
    const connection = this.ensureConnection();
    const [rows] = await connection.execute(`
      SELECT s.*, u.username as created_by_username
      FROM sales s
      LEFT JOIN users u ON s.created_by = u.id
      ORDER BY s.created_at DESC
    `);

    const sales = [];
    for (const row of rows as any[]) {
      const saleItems = await this.getSaleItems(row.id);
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

    return sales;
  }

  private static async getSaleItems(saleId: string): Promise<SaleItem[]> {
    const connection = this.ensureConnection();
    const [rows] = await connection.execute(`
      SELECT si.*, p.name as product_name, p.sku as product_sku
      FROM sale_items si
      LEFT JOIN products p ON si.product_id = p.id
      WHERE si.sale_id = ?
    `, [saleId]);

    return (rows as any[]).map(row => ({
      id: row.id,
      productId: row.product_id,
      product: {
        id: row.product_id,
        name: row.product_name,
        sku: row.product_sku,
      } as Product,
      quantity: row.quantity,
      unitPrice: parseFloat(row.unit_price),
      totalPrice: parseFloat(row.total_price),
    }));
  }

  static async createSale(saleData: Omit<Sale, 'id' | 'saleNumber' | 'createdAt' | 'updatedAt'>): Promise<Sale> {
    const connection = this.ensureConnection();
    const id = crypto.randomUUID();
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
      const itemId = crypto.randomUUID();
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

      // Add stock movement
      await this.addStockMovement({
        productId: item.productId,
        type: 'out',
        quantity: item.quantity,
        reason: 'Sale',
        reference: saleNumber,
        createdBy: saleData.createdBy,
      });
    }

    return {
      ...saleData,
      id,
      saleNumber,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
  }

  // Stock Management
  static async getStockMovements(): Promise<StockMovement[]> {
    const connection = this.ensureConnection();
    const [rows] = await connection.execute(`
      SELECT sm.*, p.name as product_name, p.sku as product_sku, u.username as created_by_username
      FROM stock_movements sm
      LEFT JOIN products p ON sm.product_id = p.id
      LEFT JOIN users u ON sm.created_by = u.id
      ORDER BY sm.created_at DESC
    `);

    return (rows as any[]).map(row => ({
      id: row.id,
      productId: row.product_id,
      product: {
        id: row.product_id,
        name: row.product_name,
        sku: row.product_sku,
      } as Product,
      type: row.type,
      quantity: row.quantity,
      reason: row.reason,
      reference: row.reference,
      createdBy: row.created_by,
      createdAt: new Date(row.created_at),
    }));
  }

  static async addStockMovement(movementData: Omit<StockMovement, 'id' | 'createdAt'>): Promise<StockMovement> {
    const connection = this.ensureConnection();
    const id = crypto.randomUUID();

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

    return {
      ...movementData,
      id,
      createdAt: new Date(),
    };
  }

  // Dashboard Statistics
  static async getDashboardStats(): Promise<DashboardStats> {
    const connection = this.ensureConnection();

    // Get total products
    const [productCount] = await connection.execute('SELECT COUNT(*) as count FROM products');
    const totalProducts = (productCount as any[])[0].count;

    // Get low stock products
    const [lowStockResult] = await connection.execute(
      'SELECT COUNT(*) as count FROM products WHERE stock <= min_stock'
    );
    const lowStockProducts = (lowStockResult as any[])[0].count;

    // Get total sales
    const [salesCount] = await connection.execute('SELECT COUNT(*) as count FROM sales');
    const totalSales = (salesCount as any[])[0].count;

    // Get today's revenue
    const [todayRevenueResult] = await connection.execute(
      'SELECT COALESCE(SUM(total), 0) as revenue FROM sales WHERE DATE(created_at) = CURDATE()'
    );
    const todayRevenue = parseFloat((todayRevenueResult as any[])[0].revenue);

    // Get monthly revenue
    const [monthlyRevenueResult] = await connection.execute(
      'SELECT COALESCE(SUM(total), 0) as revenue FROM sales WHERE YEAR(created_at) = YEAR(CURDATE()) AND MONTH(created_at) = MONTH(CURDATE())'
    );
    const monthlyRevenue = parseFloat((monthlyRevenueResult as any[])[0].revenue);

    // Get recent sales
    const [recentSalesRows] = await connection.execute(`
      SELECT s.*, u.username as created_by_username
      FROM sales s
      LEFT JOIN users u ON s.created_by = u.id
      ORDER BY s.created_at DESC
      LIMIT 5
    `);

    const recentSales = [];
    for (const row of recentSalesRows as any[]) {
      const saleItems = await this.getSaleItems(row.id);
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

    const topProducts = (topProductsRows as any[]).map(row => ({
      product: {
        id: row.id,
        name: row.name,
        sku: row.sku,
      } as Product,
      totalSold: row.total_sold,
      revenue: parseFloat(row.revenue),
    }));

    return {
      totalProducts,
      lowStockProducts,
      totalSales,
      todayRevenue,
      monthlyRevenue,
      recentSales,
      topProducts,
    };
  }

  // User Management
  static async getUsers(): Promise<User[]> {
    const connection = this.ensureConnection();
    const [rows] = await connection.execute('SELECT * FROM users');

    return (rows as any[]).map(row => ({
      id: row.id,
      username: row.username,
      email: row.email,
      role: row.role,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    }));
  }

  static async authenticateUser(username: string, password: string): Promise<User | null> {
    const connection = this.ensureConnection();
    const [rows] = await connection.execute(
      'SELECT * FROM users WHERE username = ?',
      [username]
    );

    const user = (rows as any[])[0];
    if (!user) return null;

    // For demo purposes, accept any password for existing users
    // In a real application, you would hash and compare passwords here using bcrypt
    // Example: const isValidPassword = await bcrypt.compare(password, user.password_hash);
    if (password && password.length > 0) {
      return {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        createdAt: new Date(user.created_at),
        updatedAt: new Date(user.updated_at),
      };
    }

    return null;
  }

  // Add these methods to your existing MySQLInventoryService class

  static async updateCategory(id: string, updates: Partial<Category>): Promise<Category | null> {
    const connection = this.ensureConnection();
    const setClause = [];
    const values = [];

    if (updates.name !== undefined) { setClause.push('name = ?'); values.push(updates.name); }
    if (updates.description !== undefined) { setClause.push('description = ?'); values.push(updates.description); }

    if (setClause.length === 0) return null;

    setClause.push('updated_at = CURRENT_TIMESTAMP');
    values.push(id);

    const [result] = await connection.execute(
      `UPDATE categories SET ${setClause.join(', ')} WHERE id = ?`,
      values
    );

    if ((result as any).affectedRows === 0) return null;

    const [rows] = await connection.execute(
      'SELECT * FROM categories WHERE id = ?',
      [id]
    );

    const row = (rows as any[])[0];
    return {
      id: row.id,
      name: row.name,
      description: row.description,
      createdAt: new Date(row.created_at),
      updatedAt: new Date(row.updated_at),
    };
  }

  static async deleteCategory(id: string): Promise<boolean> {
    const connection = this.ensureConnection();

    // Check if any products use this category
    const [productCheck] = await connection.execute(
      'SELECT COUNT(*) as count FROM products WHERE category_id = ?',
      [id]
    );

    if ((productCheck as any[])[0].count > 0) {
      throw new Error('Cannot delete category with existing products');
    }

    const [result] = await connection.execute(
      'DELETE FROM categories WHERE id = ?',
      [id]
    );

    return (result as any).affectedRows > 0;
  }
}