import { useState, useEffect } from "react";
import { TrendingUp, Users, ShoppingCart, DollarSign, Package, ArrowUpRight, ArrowDownRight, CreditCard, Banknote, Wallet } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { firestore } from "@/services/firebase";
import { Sale, Product } from "@/types";
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell, Legend 
} from "recharts";

export function Dashboard() {
  const { shop } = useAuthStore();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    todayRevenue: 0,
    todayOrders: 0,
    totalCustomers: 0,
    totalProducts: 0,
    growth: 0,
    totalRevenue: 0,
    avgOrderValue: 0,
  });
  const [recentSales, setRecentSales] = useState<Sale[]>([]);
  const [lowStockProducts, setLowStockProducts] = useState<Product[]>([]);
  const [salesByDay, setSalesByDay] = useState<any[]>([]);
  const [paymentMethodData, setPaymentMethodData] = useState<any[]>([]);
  const [salesByCategory, setSalesByCategory] = useState<any[]>([]);
  const [ordersByHour, setOrdersByHour] = useState<any[]>([]);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4'];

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
      const totalRevenue = salesData.reduce((sum, s) => sum + s.finalAmount, 0);
      const avgOrderValue = salesData.length > 0 ? totalRevenue / salesData.length : 0;

      const lastWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      const lastWeekSales = salesData.filter((s) => new Date(s.createdAt) < lastWeek);
      const lastWeekRevenue = lastWeekSales.reduce((sum, s) => sum + s.finalAmount, 0);
      const growth = lastWeekRevenue > 0 ? ((todayRevenue - lastWeekRevenue) / lastWeekRevenue) * 100 : 0;

      const productsData = products as Product[];
      const lowStock = productsData.filter((p) => p.quantity <= 10);

      const recent = salesData
        .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
        .slice(0, 8);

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

      // Payment method breakdown
      const paymentMethods: any = {};
      salesData.forEach((sale) => {
        const method = sale.paymentMethod || 'cash';
        paymentMethods[method] = (paymentMethods[method] || 0) + sale.finalAmount;
      });
      const paymentData = Object.entries(paymentMethods).map(([name, value]) => ({
        name: name.charAt(0).toUpperCase() + name.slice(1),
        value: value as number,
      }));

      // Sales by category
      const categorySales: any = {};
      salesData.forEach((sale) => {
        sale.items.forEach((item: any) => {
          const category = item.category || 'Other';
          categorySales[category] = (categorySales[category] || 0) + (item.price * item.quantity);
        });
      });
      const categoryData = Object.entries(categorySales)
        .sort((a, b) => (b[1] as number) - (a[1] as number))
        .slice(0, 6)
        .map(([name, value]) => ({
          name,
          value: value as number,
        }));

      // Orders by hour (today)
      const hourData = Array.from({ length: 24 }, (_, i) => ({
        hour: `${i.toString().padStart(2, '0')}:00`,
        orders: 0,
      }));
      todaySales.forEach((sale) => {
        const hour = new Date(sale.createdAt).getHours();
        hourData[hour].orders++;
      });

      setStats({
        todayRevenue,
        todayOrders: todaySales.length,
        totalCustomers: customers.length,
        totalProducts: products.length,
        growth,
        totalRevenue,
        avgOrderValue,
      });
      setRecentSales(recent);
      setLowStockProducts(lowStock);
      setSalesByDay(salesByDayData);
      setPaymentMethodData(paymentData);
      setSalesByCategory(categoryData);
      setOrdersByHour(hourData.filter(h => h.orders > 0));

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
      {/* Header - Minimal spacing */}
      <div className="mb-4">
        <h1 className="text-xl font-semibold">Dashboard</h1>
        <p className="text-xs text-muted-foreground">Overview of your business performance</p>
      </div>

      {/* Stats Cards - Tight grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
        <div className="card-elevated p-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] text-muted-foreground uppercase">GROSS VOLUME</p>
            <DollarSign className="w-3 h-3 text-muted-foreground" />
          </div>
          <p className="text-lg font-semibold">
            Rs {stats.todayRevenue.toLocaleString()}
          </p>
          <div className="flex items-center gap-1 text-[10px] mt-1">
            {stats.growth >= 0 ? (
              <>
                <ArrowUpRight className="w-2.5 h-2.5 text-green-600" />
                <span className="text-green-600">+{stats.growth.toFixed(1)}%</span>
              </>
            ) : (
              <>
                <ArrowDownRight className="w-2.5 h-2.5 text-red-600" />
                <span className="text-red-600">{stats.growth.toFixed(1)}%</span>
              </>
            )}
          </div>
        </div>

        <div className="card-elevated p-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] text-muted-foreground uppercase">ORDERS</p>
            <ShoppingCart className="w-3 h-3 text-muted-foreground" />
          </div>
          <p className="text-lg font-semibold">{stats.todayOrders}</p>
          <p className="text-[10px] text-muted-foreground mt-1">Today</p>
        </div>

        <div className="card-elevated p-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] text-muted-foreground uppercase">AVG ORDER</p>
            <TrendingUp className="w-3 h-3 text-muted-foreground" />
          </div>
          <p className="text-lg font-semibold">Rs {stats.avgOrderValue.toFixed(0)}</p>
          <p className="text-[10px] text-muted-foreground mt-1">Per sale</p>
        </div>

        <div className="card-elevated p-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] text-muted-foreground uppercase">TOTAL REV</p>
            <DollarSign className="w-3 h-3 text-muted-foreground" />
          </div>
          <p className="text-lg font-semibold">Rs {stats.totalRevenue.toLocaleString()}</p>
          <p className="text-[10px] text-muted-foreground mt-1">All time</p>
        </div>

        <div className="card-elevated p-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] text-muted-foreground uppercase">CUSTOMERS</p>
            <Users className="w-3 h-3 text-muted-foreground" />
          </div>
          <p className="text-lg font-semibold">{stats.totalCustomers}</p>
          <p className="text-[10px] text-muted-foreground mt-1">Total</p>
        </div>

        <div className="card-elevated p-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] text-muted-foreground uppercase">PRODUCTS</p>
            <Package className="w-3 h-3 text-muted-foreground" />
          </div>
          <p className="text-lg font-semibold">{stats.totalProducts}</p>
          <p className="text-[10px] text-muted-foreground mt-1">{lowStockProducts.length} low</p>
        </div>
      </div>

      {/* Revenue Chart - Full width */}
      <div className="card-elevated p-3 mb-4">
        <div className="mb-2">
          <p className="text-sm font-medium">Revenue Overview</p>
          <p className="text-xs text-muted-foreground">Last 7 days</p>
        </div>
        <ResponsiveContainer width="100%" height={220}>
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

      {/* Charts Grid - 3 columns */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
        {/* Payment Methods */}
        <div className="card-elevated p-3">
          <div className="mb-2">
            <p className="text-sm font-medium">Payment Methods</p>
          </div>
          {paymentMethodData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie
                  data={paymentMethodData}
                  cx="50%"
                  cy="50%"
                  outerRadius={70}
                  fill="#8884d8"
                  dataKey="value"
                  label={({name, percent}) => `${name} ${(percent * 100).toFixed(0)}%`}
                >
                  {paymentMethodData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px',
                    fontSize: '12px'
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[200px]">
              <p className="text-xs text-muted-foreground">No data</p>
            </div>
          )}
        </div>

        {/* Sales by Category */}
        <div className="card-elevated p-3">
          <div className="mb-2">
            <p className="text-sm font-medium">Sales by Category</p>
          </div>
          {salesByCategory.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={salesByCategory}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="name" tick={{fontSize: 10}} stroke="hsl(var(--muted-foreground))" angle={-45} textAnchor="end" height={60} />
                <YAxis tick={{fontSize: 10}} stroke="hsl(var(--muted-foreground))" />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="value" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[200px]">
              <p className="text-xs text-muted-foreground">No data</p>
            </div>
          )}
        </div>

        {/* Orders by Hour */}
        <div className="card-elevated p-3">
          <div className="mb-2">
            <p className="text-sm font-medium">Peak Hours</p>
            <p className="text-xs text-muted-foreground">Today</p>
          </div>
          {ordersByHour.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={ordersByHour}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="hour" tick={{fontSize: 9}} stroke="hsl(var(--muted-foreground))" />
                <YAxis tick={{fontSize: 10}} stroke="hsl(var(--muted-foreground))" />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="orders" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-[200px]">
              <p className="text-xs text-muted-foreground">No orders today</p>
            </div>
          )}
        </div>
      </div>

      {/* Recent Orders & Low Stock */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Orders */}
        <div className="card-elevated p-3">
          <div className="mb-2">
            <p className="text-sm font-medium">Recent Orders</p>
          </div>
          <div className="space-y-2">
            {recentSales.length === 0 ? (
              <p className="text-xs text-muted-foreground">No orders yet</p>
            ) : (
              recentSales.map((sale) => (
                <div key={sale.id} className="flex items-center justify-between pb-2 border-b border-border last:border-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium">#{sale.id.slice(-6)}</p>
                    <p className="text-xs text-muted-foreground">{sale.items.length} items • {new Date(sale.createdAt).toLocaleDateString()}</p>
                  </div>
                  <p className="text-sm font-semibold">Rs {sale.finalAmount.toLocaleString()}</p>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Low Stock Products */}
        <div className="card-elevated p-3">
          <div className="mb-2">
            <p className="text-sm font-medium">Low Stock Alert</p>
          </div>
          <div className="space-y-2">
            {lowStockProducts.length === 0 ? (
              <p className="text-xs text-muted-foreground">All products in stock</p>
            ) : (
              lowStockProducts.slice(0, 6).map((product) => (
                <div key={product.id} className="flex items-center justify-between pb-2 border-b border-border last:border-0 last:pb-0">
                  <div>
                    <p className="text-sm font-medium">{product.name}</p>
                    <p className="text-xs text-muted-foreground">{product.category}</p>
                  </div>
                  <span className="text-xs font-medium px-2 py-1 rounded bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400">
                    {product.quantity}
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

export default Dashboard;
