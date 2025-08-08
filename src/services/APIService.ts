import { Product, Category, Sale, StockMovement, User, DashboardStats } from '../types';

const API_BASE_URL = 'http://localhost:3001/api';

export class APIService {
  // Product Management
  static async getProducts(): Promise<Product[]> {
    const response = await fetch(`${API_BASE_URL}/products`);
    if (!response.ok) {
      throw new Error('Failed to fetch products');
    }
    return response.json();
  }

  static async getProduct(id: string): Promise<Product | null> {
    const response = await fetch(`${API_BASE_URL}/products/${id}`);
    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error('Failed to fetch product');
    }
    return response.json();
  }

  static async createProduct(productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
    const response = await fetch(`${API_BASE_URL}/products`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(productData),
    });
    
    if (!response.ok) {
      throw new Error('Failed to create product');
    }
    return response.json();
  }

  static async updateProduct(id: string, updates: Partial<Product>): Promise<Product | null> {
    const response = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates),
    });
    
    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error('Failed to update product');
    }
    return response.json();
  }

  static async deleteProduct(id: string): Promise<boolean> {
    const response = await fetch(`${API_BASE_URL}/products/${id}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      if (response.status === 404) return false;
      throw new Error('Failed to delete product');
    }
    return true;
  }

  // Category Management
  static async getCategories(): Promise<Category[]> {
    const response = await fetch(`${API_BASE_URL}/categories`);
    if (!response.ok) {
      throw new Error('Failed to fetch categories');
    }
    return response.json();
  }

  static async getCategory(id: string): Promise<Category | null> {
    const response = await fetch(`${API_BASE_URL}/categories/${id}`);
    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error('Failed to fetch category');
    }
    return response.json();
  }

  static async createCategory(categoryData: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>): Promise<Category> {
    const response = await fetch(`${API_BASE_URL}/categories`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(categoryData),
    });
    
    if (!response.ok) {
      throw new Error('Failed to create category');
    }
    return response.json();
  }

  static async updateCategory(id: string, updates: Partial<Category>): Promise<Category | null> {
    const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(updates),
    });
    
    if (!response.ok) {
      if (response.status === 404) return null;
      throw new Error('Failed to update category');
    }
    return response.json();
  }

  static async deleteCategory(id: string): Promise<boolean> {
    const response = await fetch(`${API_BASE_URL}/categories/${id}`, {
      method: 'DELETE',
    });
    
    if (!response.ok) {
      if (response.status === 404) return false;
      throw new Error('Failed to delete category');
    }
    return true;
  }

  // Sales Management
  static async getSales(): Promise<Sale[]> {
    const response = await fetch(`${API_BASE_URL}/sales`);
    if (!response.ok) {
      throw new Error('Failed to fetch sales');
    }
    return response.json();
  }

  static async createSale(saleData: Omit<Sale, 'id' | 'saleNumber' | 'createdAt' | 'updatedAt'>): Promise<Sale> {
    const response = await fetch(`${API_BASE_URL}/sales`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(saleData),
    });
    
    if (!response.ok) {
      throw new Error('Failed to create sale');
    }
    return response.json();
  }

  // Stock Management
  static async getStockMovements(): Promise<StockMovement[]> {
    const response = await fetch(`${API_BASE_URL}/stock-movements`);
    if (!response.ok) {
      throw new Error('Failed to fetch stock movements');
    }
    return response.json();
  }

  static async addStockMovement(movementData: Omit<StockMovement, 'id' | 'createdAt'>): Promise<StockMovement> {
    const response = await fetch(`${API_BASE_URL}/stock-movements`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(movementData),
    });
    
    if (!response.ok) {
      throw new Error('Failed to add stock movement');
    }
    return response.json();
  }

  // Dashboard Statistics
  static async getDashboardStats(): Promise<DashboardStats> {
    const response = await fetch(`${API_BASE_URL}/dashboard-stats`);
    if (!response.ok) {
      throw new Error('Failed to fetch dashboard stats');
    }
    return response.json();
  }

  // User Management
  static async getUsers(): Promise<User[]> {
    const response = await fetch(`${API_BASE_URL}/users`);
    if (!response.ok) {
      throw new Error('Failed to fetch users');
    }
    return response.json();
  }

  static async authenticateUser(username: string, password: string): Promise<User | null> {
    const response = await fetch(`${API_BASE_URL}/auth/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ username, password }),
    });
    
    if (!response.ok) {
      if (response.status === 401) return null;
      throw new Error('Authentication failed');
    }
    return response.json();
  }
}