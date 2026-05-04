import { useState, useEffect } from "react";
import { TrendingUp, Users, ShoppingCart, DollarSign, Package, ArrowUpRight, ArrowDownRight } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { firestore } from "@/services/firebase";
import { Sale, Product } from "@/types";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from "recharts";

export function Dashboard() {
  const { shop } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    todayRevenue: 0,
    todayOrders: 0,
    totalCustomers: 0,
    totalProducts: 0,
    growth: 0,
  });
  const [recentSales, setRecentSales] = useState<Sale[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
  const [salesByDay, setSalesByDay] = useState<any[]>([]);

  useEffect(() => {
    loadDashboardData();
  }, [shop?.id]);

  const loadDashboardData = async () => {
    if (!shop?.id) return;

    try {
      setLoading(true);

      const [sales, products, customers] = await Promise.all([
        firestore.queryDocuments("sales", "shopId", "==", shop.id),
        firestore.queryDocuments("products", "shopId", "==", shop.id),
        firestore.queryDocuments("customers", "shopId", "==", shop.id),
      ]);

      const salesData = sales.map((s: any) => ({
        ...s,
        createdAt: s.createdAt?.toDate?.() || new Date(s.createdAt),
      })) as Sale[];

      const now = new Date();
      const today = now.toDateString();
      
      const todaySales = salesData.filter((s) => new Date(s.createdAt).toDateString() === today);
      const todayRevenue = todaySales.reduce((sum, s) => sum + s.finalAmount, 0);

      const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const lastWeekSales = salesData.filter((s) => new Date(s.createdAt) < lastWeek);
      const lastWeekRevenue = lastWeekSales.reduce((sum, s) => sum + s.finalAmount, 0);
      const growth = lastWeekRevenue > 0 ? ((todayRevenue - lastWeekRevenue) / lastWeekRevenue) * 100 : 0;

      const productsData = products as Product[];
      const lowStock = productsData.filter((p) => p.quantity <= 10);

      const recent = salesData
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 5);

      // Sales by day (last 7 days)
      const last7Days = Array.from({ length: 7 }, (_, i) => {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        return date.toDateString();
      }).reverse();

      const salesByDayData = last7Days.map((dateStr) => {
        const daySales = salesData.filter((s) => new Date(s.createdAt).toDateString() === dateStr);
        const revenue = daySales.reduce((sum, s) => sum + s.finalAmount, 0);
        const date = new Date(dateStr);
        return {
          day: date.toLocaleDateString('en-US', { weekday: 'short' }),
          date: dateStr,
          revenue: revenue,
          orders: daySales.length,
        };
      });

      setStats({
        todayRevenue: todayRevenue,
        todayOrders: todaySales.length,
        totalCustomers: customers.length,
        totalProducts: products.length,
        growth: growth,
      });
      setRecentSales(recent);
      setLowStockProducts(lowStock);
      setSalesByDay(salesByDayData);

      setLoading(false);
    } catch (error) {
      console.error("Error loading dashboard data:", error);
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="flex items-center justify-center h-64">
          <div className="text-sm text-muted-foreground">Loading...</div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-xl font-semibold mb-1">Dashboard</h1>
        <p className="text-xs text-muted-foreground">Overview of your business performance</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <div className="card-elevated p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">GROSS VOLUME</p>
            <DollarSign className="w-4 h-4 text-muted-foreground" />
          </div>
          <p className="text-2xl font-semibold mb-1">
            Rs {stats.todayRevenue.toLocaleString()}
          </p>
          <div className="flex items-center gap-1 text-xs">
            {stats.growth >= 0 ? (
              <>
                <ArrowUpRight className="w-3 h-3 text-green-600" />
                <span className="text-green-600 font-medium">+{stats.growth.toFixed(1)}%</span>
                <span className="text-muted-foreground">vs last week</span>
              </>
            ) : (
              <>
                <ArrowDownRight className="w-3 h-3 text-red-600" />
                <span className="text-red-600 font-medium">{stats.growth.toFixed(1)}%</span>
                <span className="text-muted-foreground">vs last week</span>
              </>
            )}
          </div>
        </div>

        <div className="card-elevated p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">NEW ORDERS</p>
            <ShoppingCart className="w-4 h-4 text-muted-foreground" />
          </div>
          <p className="text-2xl font-semibold mb-1">{stats.todayOrders}</p>
          <p className="text-xs text-muted-foreground">Today</p>
        </div>

        <div className="card-elevated p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">CUSTOMERS</p>
            <Users className="w-4 h-4 text-muted-foreground" />
          </div>
          <p className="text-2xl font-semibold mb-1">{stats.totalCustomers}</p>
          <p className="text-xs text-muted-foreground">Total</p>
        </div>

        <div className="card-elevated p-4">
          <div className="flex items-center justify-between mb-2">
            <p className="text-xs text-muted-foreground uppercase tracking-wide">PRODUCTS</p>
            <Package className="w-4 h-4 text-muted-foreground" />
          </div>
          <p className="text-2xl font-semibold mb-1">{stats.totalProducts}</p>
          <p className="text-xs text-muted-foreground">{lowStockProducts.length} low stock</p>
        </div>
      </div>

      {/* Chart */}
      <div className="card-elevated p-4 mb-6">
        <div className="mb-4">
          <p className="text-sm font-medium">Revenue Overview</p>
          <p className="text-xs text-muted-foreground">Last 7 days</p>
        </div>
        <ResponsiveContainer width="100%" height={200}>
          <AreaChart data={salesByDay}>
            <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
            <XAxis dataKey="day" tick={{fontSize: 11}} stroke="hsl(var(--muted-foreground))" />
            <YAxis tick={{fontSize: 11}} stroke="hsl(var(--muted-foreground))" />
            <Tooltip 
              contentStyle={{
                backgroundColor: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
                borderRadius: '6px',
                fontSize: '12px'
              }}
            />
            <Area 
              type="monotone" 
              dataKey="revenue" 
              stroke="hsl(var(--primary))" 
              fill="hsl(var(--primary) / 0.1)" 
              strokeWidth={2}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Recent Orders & Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Orders */}
        <div className="card-elevated p-4">
          <div className="mb-4">
            <p className="text-sm font-medium">Recent Orders</p>
          </div>
          <div className="space-y-3">
            {recentSales.length === 0 ? (
              <p className="text-xs text-muted-foreground">No orders yet</p>
            ) : (
              recentSales.map((sale) => (
                <div key={sale.id} className="flex items-center justify-between pb-3 border-b border-border last:border-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium">Order #{sale.id.slice(-6)}</p>
                    <p className="text-xs text-muted-foreground">{sale.items.length} items • {new Date(sale.createdAt).toLocaleDateString()}</p>
                  </div>
                  <p className="text-sm font-semibold">Rs {sale.finalAmount.toLocaleString()}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Low Stock Products */}
        <div className="card-elevated p-4">
          <div className="mb-4">
            <p className="text-sm font-medium">Low Stock Alert</p>
          </div>
          <div className="space-y-3">
            {lowStockProducts.length === 0 ? (
              <p className="text-xs text-muted-foreground">All products in stock</p>
            ) : (
              lowStockProducts.slice(0, 5).map((product) => (
                <div key={product.id} className="flex items-center justify-between pb-3 border-b border-border last:border-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium">{product.name}</p>
                    <p className="text-xs text-muted-foreground">{product.category}</p>
                  </div>
                  <span className="text-xs font-medium px-2 py-1 rounded bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400">
                    {product.quantity} left
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
