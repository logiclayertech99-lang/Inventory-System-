# XAMPP MySQL Database Setup Guide

This guide will help you set up XAMPP with MySQL and connect the inventory system to a local database.

## Step 1: Download and Install XAMPP

1. **Download XAMPP**
   - Go to https://www.apachefriends.org/
   - Download XAMPP for your operating system (Windows, macOS, or Linux)
   - Run the installer and follow the installation wizard

2. **Start XAMPP Services**
   - Open XAMPP Control Panel
   - Start **Apache** and **MySQL** services
   - Ensure both services show "Running" status

## Step 2: Create Database

1. **Access phpMyAdmin**
   - Open your browser and go to `http://localhost/phpmyadmin`
   - Login with username: `root` (no password by default)

2. **Create Database**
   ```sql
   CREATE DATABASE inventory_system;
   ```

3. **Create Tables**
   Execute the following SQL commands in phpMyAdmin:

```sql
-- Users table
CREATE TABLE users (
    id VARCHAR(36) PRIMARY KEY,
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('admin', 'manager', 'cashier') NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Categories table
CREATE TABLE categories (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE products (
    id VARCHAR(36) PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    description TEXT,
    category_id VARCHAR(36),
    sku VARCHAR(50) UNIQUE NOT NULL,
    barcode VARCHAR(100),
    cost_price DECIMAL(10,2) NOT NULL,
    selling_price DECIMAL(10,2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    min_stock INT NOT NULL DEFAULT 0,
    max_stock INT,
    unit VARCHAR(20) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
);

-- Sales table
CREATE TABLE sales (
    id VARCHAR(36) PRIMARY KEY,
    sale_number VARCHAR(50) UNIQUE NOT NULL,
    customer_id VARCHAR(36),
    customer_name VARCHAR(100),
    customer_phone VARCHAR(20),
    subtotal DECIMAL(10,2) NOT NULL,
    tax DECIMAL(10,2) NOT NULL DEFAULT 0,
    discount DECIMAL(10,2) NOT NULL DEFAULT 0,
    total DECIMAL(10,2) NOT NULL,
    payment_method ENUM('cash', 'card', 'bank_transfer') NOT NULL,
    status ENUM('completed', 'pending', 'cancelled') NOT NULL DEFAULT 'pending',
    created_by VARCHAR(36) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (created_by) REFERENCES users(id)
);

-- Sale items table
CREATE TABLE sale_items (
    id VARCHAR(36) PRIMARY KEY,
    sale_id VARCHAR(36) NOT NULL,
    product_id VARCHAR(36) NOT NULL,
    quantity INT NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    total_price DECIMAL(10,2) NOT NULL,
    FOREIGN KEY (sale_id) REFERENCES sales(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Stock movements table
CREATE TABLE stock_movements (
    id VARCHAR(36) PRIMARY KEY,
    product_id VARCHAR(36) NOT NULL,
    type ENUM('in', 'out', 'adjustment') NOT NULL,
    quantity INT NOT NULL,
    reason VARCHAR(200) NOT NULL,
    reference VARCHAR(100),
    created_by VARCHAR(36) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id),
    FOREIGN KEY (created_by) REFERENCES users(id)
);
```

## Step 3: Insert Sample Data

```sql
-- Insert sample users
INSERT INTO users (id, username, email, password_hash, role) VALUES
('1', 'admin', 'admin@inventory.com', '$2b$10$example_hash_admin', 'admin'),
('2', 'manager1', 'manager@inventory.com', '$2b$10$example_hash_manager', 'manager'),
('3', 'cashier1', 'cashier@inventory.com', '$2b$10$example_hash_cashier', 'cashier');

-- Insert sample categories
INSERT INTO categories (id, name, description) VALUES
('1', 'Electronics', 'Electronic devices and accessories'),
('2', 'Clothing', 'Apparel and fashion items'),
('3', 'Food & Beverages', 'Food items and drinks'),
('4', 'Books', 'Books and educational materials');

-- Insert sample products
INSERT INTO products (id, name, description, category_id, sku, barcode, cost_price, selling_price, stock, min_stock, max_stock, unit) VALUES
('1', 'Smartphone XY', 'Latest smartphone with advanced features', '1', 'SPH-001', '1234567890123', 300.00, 450.00, 25, 10, 100, 'piece'),
('2', 'Wireless Headphones', 'Bluetooth wireless headphones', '1', 'WH-002', '1234567890124', 50.00, 80.00, 8, 15, 50, 'piece'),
('3', 'Cotton T-Shirt', '100% cotton comfortable t-shirt', '2', 'TS-003', '1234567890125', 10.00, 25.00, 50, 20, 200, 'piece'),
('4', 'Coffee Beans', 'Premium arabica coffee beans', '3', 'CB-004', '1234567890126', 8.00, 15.00, 5, 10, 100, 'kg'),
('5', 'Programming Book', 'Learn JavaScript programming', '4', 'PB-005', '1234567890127', 20.00, 35.00, 30, 5, 50, 'piece');
```

## Step 4: Create MySQL Connection Class

Create a new file `src/services/MySQLInventoryService.ts`:

```typescript
import mysql from 'mysql2/promise';
import { Product, Category, Sale, StockMovement, User, DashboardStats } from '../types';

export class MySQLInventoryService {
  private static connection: mysql.Connection;

  static async connect() {
    this.connection = await mysql.createConnection({
      host: 'localhost',
      user: 'root',
      password: '', // Default XAMPP MySQL password is empty
      database: 'inventory_system',
      port: 3306
    });
  }

  // Example product methods
  static async getProducts(): Promise<Product[]> {
    const [rows] = await this.connection.execute(`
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
        name: row.category_name 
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

  static async createProduct(productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
    const id = crypto.randomUUID();
    
    await this.connection.execute(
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

  // Add more methods for other operations...
}
```

## Step 5: Environment Configuration

Create a `.env` file in your project root:

```env
# Database Configuration
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=inventory_system
DB_PORT=3306

# Application Configuration
NODE_ENV=development
```

## Step 6: Install Required Dependencies

If you want to use MySQL in the future, install these dependencies:

```bash
npm install mysql2 bcryptjs dotenv
npm install @types/bcryptjs --save-dev
```

## Step 7: Update Service Layer

To switch from mock data to MySQL:

1. Replace `InventoryService` imports with `MySQLInventoryService`
2. Add connection initialization in your app startup
3. Update all service methods to use SQL queries instead of mock data

## Database Schema Explanation

- **users**: Stores user accounts with role-based access
- **categories**: Product categories for organization
- **products**: Main product information with stock levels
- **sales**: Sales transactions with customer info
- **sale_items**: Individual items within each sale
- **stock_movements**: Track all stock changes for auditing

## Security Notes

- Change default MySQL root password in production
- Implement proper password hashing with bcrypt
- Use environment variables for database credentials
- Add input validation and SQL injection protection
- Implement proper authentication and authorization

## Troubleshooting

1. **MySQL won't start**: Check if port 3306 is already in use
2. **Connection refused**: Ensure MySQL service is running in XAMPP
3. **Access denied**: Verify username/password and database permissions
4. **Table doesn't exist**: Make sure you've created all tables properly

This setup provides a solid foundation for your inventory system with proper database structure and relationships.