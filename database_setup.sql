-- Inventory System Database Setup
-- Run this script in phpMyAdmin after creating the 'inventory_system' database

-- Create database (run this first in phpMyAdmin)
-- CREATE DATABASE inventory_system;

-- Use the database
USE inventory_system;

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