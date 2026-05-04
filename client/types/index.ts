/**
 * Core types for the SaaS application
 */

export interface UserRequest {
  id?: string;
  shopName: string;
  ownerName: string;
  email: string;
  phone: string;
  plan: "small" | "medium" | "huge";
  notes?: string;
  status: "pending" | "approved" | "rejected";
  createdAt?: Date;
}

export interface Shop {
  id: string;
  name: string;
  plan: "small" | "medium" | "huge";
  features: Features;
  createdAt: Date;
  updatedAt: Date;
}

export interface Branch {
  id: string;
  shopId: string;
  name: string;
  code: string; // Unique branch code (e.g., "BR001")
  address?: string;
  phone?: string;
  managerId?: string; // User ID of branch manager
  inviteCode?: string; // Invitation code for joining this branch
  inviteEnabled: boolean; // Whether invitation is enabled
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface InventoryTransfer {
  id: string;
  shopId: string;
  fromBranchId: string;
  toBranchId: string;
  items: {
    productId: string;
    productName: string;
    quantity: number;
  }[];
  status: "pending" | "in-transit" | "completed" | "cancelled";
  notes?: string;
  createdBy: string;
  createdAt: Date;
  completedAt?: Date;
}

export interface Features {
  pos: boolean;
  inventory: boolean;
  employees: boolean;
  reports: boolean;
  ai: boolean;
  sales: boolean;
  expenses: boolean;
  customers: boolean;
  // Advanced features (huge plan only)
  detailedReports: boolean; // Full analytics, profit margins, etc.
  employeeManagement: boolean; // Add/edit/delete employees
  managerAccess: boolean; // View manager details and performance
  branchManagement: boolean; // Multi-branch features
  bulkUpload: boolean; // Bulk import/export
}

export interface User {
  id: string;
  email: string;
  shopId: string;
  branchId?: string; // null for owners, branch ID for staff
  role: "admin" | "manager" | "cashier";
  createdAt: Date;
  updatedAt: Date;
}

export interface AuthState {
  user: User | null;
  shop: Shop | null;
  branch: Branch | null; // Current active branch
  branches: Branch[]; // All branches (for huge plan)
  features: Features | null;
  isLoading: boolean;
  isAuthenticated: boolean;
}

export interface Product {
  id: string;
  shopId: string;
  branchId?: string; // null = shared across all branches
  name: string;
  sku: string;
  price: number;
  cost: number;
  quantity: number;
  category: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  cost?: number; // Cost price for profit calculation
  quantity: number;
}

export interface Sale {
  id: string;
  shopId: string;
  branchId: string; // Which branch made the sale
  items: CartItem[];
  total: number;
  tax: number;
  discount: number;
  finalAmount: number;
  paymentMethod: string;
  soldBy: string;
  createdAt: Date;
}

export interface Expense {
  id: string;
  shopId: string;
  branchId: string; // Which branch incurred the expense
  description: string;
  amount: number;
  category: string;
  createdAt: Date;
}

export interface Customer {
  id: string;
  shopId: string;
  branchId?: string; // Which branch the customer belongs to (null = all branches)
  name: string;
  phone: string;
  email?: string;
  totalPurchases: number;
  totalSpent: number;
  lastPurchase?: Date;
  createdAt: Date;
}

export interface DailyReport {
  date: Date;
  totalSales: number;
  totalExpenses: number;
  profit: number;
  itemsSold: number;
}
