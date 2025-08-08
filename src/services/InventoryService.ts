import { Product, Category, Sale, StockMovement, User, DashboardStats } from '../types';
import { mockProducts, mockCategories, mockSales, mockStockMovements, mockUsers } from '../data/mockData';

// This service class will be easily replaceable with MySQL database calls
export class InventoryService {
  private static products: Product[] = [...mockProducts];
  private static categories: Category[] = [...mockCategories];
  private static sales: Sale[] = [...mockSales];
  private static stockMovements: StockMovement[] = [...mockStockMovements];
  private static users: User[] = [...mockUsers];

  // Product Management
  static async getProducts(): Promise<Product[]> {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 100));
    return this.products.map(product => ({
      ...product,
      category: this.categories.find(cat => cat.id === product.categoryId)
    }));
  }

  static async getProduct(id: string): Promise<Product | null> {
    await new Promise(resolve => setTimeout(resolve, 50));
    const product = this.products.find(p => p.id === id);
    if (!product) return null;
    
    return {
      ...product,
      category: this.categories.find(cat => cat.id === product.categoryId)
    };
  }

  static async createProduct(productData: Omit<Product, 'id' | 'createdAt' | 'updatedAt'>): Promise<Product> {
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const newProduct: Product = {
      ...productData,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.products.push(newProduct);
    return newProduct;
  }

  static async updateProduct(id: string, updates: Partial<Product>): Promise<Product | null> {
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const index = this.products.findIndex(p => p.id === id);
    if (index === -1) return null;
    
    this.products[index] = {
      ...this.products[index],
      ...updates,
      updatedAt: new Date(),
    };
    
    return this.products[index];
  }

  static async deleteProduct(id: string): Promise<boolean> {
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const index = this.products.findIndex(p => p.id === id);
    if (index === -1) return false;
    
    this.products.splice(index, 1);
    return true;
  }

  // Category Management
  static async getCategories(): Promise<Category[]> {
    await new Promise(resolve => setTimeout(resolve, 50));
    return [...this.categories];
  }

  static async createCategory(categoryData: Omit<Category, 'id' | 'createdAt' | 'updatedAt'>): Promise<Category> {
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const newCategory: Category = {
      ...categoryData,
      id: Date.now().toString(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    this.categories.push(newCategory);
    return newCategory;
  }

  // Sales Management
  static async getSales(): Promise<Sale[]> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return this.sales.map(sale => ({
      ...sale,
      items: sale.items.map(item => ({
        ...item,
        product: this.products.find(p => p.id === item.productId)
      }))
    }));
  }

  static async createSale(saleData: Omit<Sale, 'id' | 'saleNumber' | 'createdAt' | 'updatedAt'>): Promise<Sale> {
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const saleNumber = `INV-${new Date().getFullYear()}-${String(this.sales.length + 1).padStart(3, '0')}`;
    
    const newSale: Sale = {
      ...saleData,
      id: Date.now().toString(),
      saleNumber,
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    
    // Update stock levels
    newSale.items.forEach(item => {
      const productIndex = this.products.findIndex(p => p.id === item.productId);
      if (productIndex !== -1) {
        this.products[productIndex].stock -= item.quantity;
        this.products[productIndex].updatedAt = new Date();
        
        // Add stock movement
        this.stockMovements.push({
          id: Date.now().toString() + Math.random(),
          productId: item.productId,
          type: 'out',
          quantity: item.quantity,
          reason: 'Sale',
          reference: saleNumber,
          createdBy: newSale.createdBy,
          createdAt: new Date(),
        });
      }
    });
    
    this.sales.push(newSale);
    return newSale;
  }

  // Stock Management
  static async getStockMovements(): Promise<StockMovement[]> {
    await new Promise(resolve => setTimeout(resolve, 100));
    return this.stockMovements.map(movement => ({
      ...movement,
      product: this.products.find(p => p.id === movement.productId)
    }));
  }

  static async addStockMovement(movementData: Omit<StockMovement, 'id' | 'createdAt'>): Promise<StockMovement> {
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const newMovement: StockMovement = {
      ...movementData,
      id: Date.now().toString(),
      createdAt: new Date(),
    };
    
    // Update product stock
    const productIndex = this.products.findIndex(p => p.id === movementData.productId);
    if (productIndex !== -1) {
      if (movementData.type === 'in') {
        this.products[productIndex].stock += movementData.quantity;
      } else if (movementData.type === 'out') {
        this.products[productIndex].stock -= movementData.quantity;
      } else if (movementData.type === 'adjustment') {
        this.products[productIndex].stock = movementData.quantity;
      }
      this.products[productIndex].updatedAt = new Date();
    }
    
    this.stockMovements.push(newMovement);
    return newMovement;
  }

  // Dashboard Statistics
  static async getDashboardStats(): Promise<DashboardStats> {
    await new Promise(resolve => setTimeout(resolve, 100));
    
    const today = new Date();
    const startOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
    const startOfDay = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    
    const todaySales = this.sales.filter(sale => sale.createdAt >= startOfDay);
    const monthlySales = this.sales.filter(sale => sale.createdAt >= startOfMonth);
    
    const todayRevenue = todaySales.reduce((sum, sale) => sum + sale.total, 0);
    const monthlyRevenue = monthlySales.reduce((sum, sale) => sum + sale.total, 0);
    
    const lowStockProducts = this.products.filter(product => product.stock <= product.minStock);
    
    // Calculate top products
    const productSales = new Map<string, { quantity: number; revenue: number }>();
    this.sales.forEach(sale => {
      sale.items.forEach(item => {
        const existing = productSales.get(item.productId) || { quantity: 0, revenue: 0 };
        productSales.set(item.productId, {
          quantity: existing.quantity + item.quantity,
          revenue: existing.revenue + item.totalPrice,
        });
      });
    });
    
    const topProducts = Array.from(productSales.entries())
      .map(([productId, stats]) => ({
        product: this.products.find(p => p.id === productId)!,
        totalSold: stats.quantity,
        revenue: stats.revenue,
      }))
      .filter(item => item.product)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);
    
    return {
      totalProducts: this.products.length,
      lowStockProducts: lowStockProducts.length,
      totalSales: this.sales.length,
      todayRevenue,
      monthlyRevenue,
      recentSales: this.sales.slice(-5).reverse(),
      topProducts,
    };
  }

  // User Management
  static async getUsers(): Promise<User[]> {
    await new Promise(resolve => setTimeout(resolve, 50));
    return [...this.users];
  }

  static async authenticateUser(username: string, password: string): Promise<User | null> {
    await new Promise(resolve => setTimeout(resolve, 100));
    // Simple mock authentication - in real app, this would hash passwords
    const user = this.users.find(u => u.username === username);
    return user || null;
  }

  
// Add these methods to your existing InventoryService class (new)

static async updateCategory(id: string, updates: Partial<Category>): Promise<Category | null> {
  await new Promise(resolve => setTimeout(resolve, 100));
  
  const index = this.categories.findIndex(c => c.id === id);
  if (index === -1) return null;
  
  this.categories[index] = {
    ...this.categories[index],
    ...updates,
    updatedAt: new Date(),
  };
  
  return this.categories[index];
}

static async deleteCategory(id: string): Promise<boolean> {
  await new Promise(resolve => setTimeout(resolve, 100));
  
  // Check if any products use this category
  const productsInCategory = this.products.filter(p => p.categoryId === id);
  if (productsInCategory.length > 0) {
    throw new Error('Cannot delete category with existing products');
  }
  
  const index = this.categories.findIndex(c => c.id === id);
  if (index === -1) return false;
  
  this.categories.splice(index, 1);
  return true;
}
}