import { useState, useEffect } from "react";
import { FileText, TrendingUp, TrendingDown, DollarSign, Calendar, Download, ShoppingCart, Package } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { firestore } from "@/services/firebase";
import { Sale, Expense } from "@/types";
import { 
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, Legend,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer 
} from "recharts";
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export function Reports() {
  const { shop, hasFeature } = useAuthStore();
  const [sales, setSales] = useState<Sale[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [reportPeriod, setReportPeriod] = useState("month");
  const [exportingPDF, setExportingPDF] = useState(false);

  const hasDetailedReports = hasFeature("detailedReports");

  useEffect(() => {
    loadData();
  }, [shop?.id]);

  const loadData = async () => {
    if (!shop?.id) return;
    try {
      setLoading(true);
      const [salesData, expensesData] = await Promise.all([
        firestore.queryDocuments("sales", "shopId", "==", shop.id),
        firestore.queryDocuments("expenses", "shopId", "==", shop.id),
      ]);
      setSales(
        salesData.map((sale: any) => ({
          ...sale,
          createdAt: sale.createdAt?.toDate?.() || new Date(sale.createdAt),
        }))
      );
      setExpenses(
        expensesData.map((exp: any) => ({
          ...exp,
          createdAt: exp.createdAt?.toDate?.() || new Date(exp.createdAt),
        }))
      );
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredData = () => {
    const now = new Date();
    let filteredSales = sales;
    let filteredExpenses = expenses;

    if (reportPeriod === "today") {
      filteredSales = sales.filter((s) => new Date(s.createdAt).toDateString() === now.toDateString());
      filteredExpenses = expenses.filter((e) => new Date(e.createdAt).toDateString() === now.toDateString());
    } else if (reportPeriod === "week") {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      filteredSales = sales.filter((s) => new Date(s.createdAt) >= weekAgo);
      filteredExpenses = expenses.filter((e) => new Date(e.createdAt) >= weekAgo);
    } else if (reportPeriod === "month") {
      filteredSales = sales.filter((s) => {
        const d = new Date(s.createdAt);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      });
      filteredExpenses = expenses.filter((e) => {
        const d = new Date(e.createdAt);
        return d.getMonth() === now.getMonth() && d.getFullYear() === now.getFullYear();
      });
    }
    // "all" returns unfiltered arrays as-is

    return { filteredSales, filteredExpenses };
  };

  const { filteredSales, filteredExpenses } = getFilteredData();

  const totalRevenue = filteredSales.reduce((sum, s) => sum + s.finalAmount, 0);
  const totalCOGS = filteredSales.reduce((sum, sale) => {
    return sum + sale.items.reduce((itemSum, item) => itemSum + ((item.cost || 0) * item.quantity), 0);
  }, 0);
  const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);
  const grossProfit = totalRevenue - totalCOGS;
  const netProfit = grossProfit - totalExpenses;
  const grossMargin = totalRevenue > 0 ? (grossProfit / totalRevenue) * 100 : 0;
  const netMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
  const totalItemsSold = filteredSales.reduce(
    (sum, s) => sum + s.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0
  );

  const expensesByCategory = filteredExpenses.reduce((acc: any, exp) => {
    acc[exp.category] = (acc[exp.category] || 0) + exp.amount;
    return acc;
  }, {});

  // Chart data: Revenue by day
  const revenueByDay = filteredSales.reduce((acc: any[], sale) => {
    const date = new Date(sale.createdAt).toLocaleDateString();
    const existing = acc.find((d) => d.date === date);
    if (existing) {
      existing.revenue += sale.finalAmount;
      existing.orders += 1;
    } else {
      acc.push({ date, revenue: sale.finalAmount, orders: 1 });
    }
    return acc;
  }, []).slice(-7);

  // Chart data: Payment methods
  const paymentMethods = filteredSales.reduce((acc: any, sale) => {
    const method = sale.paymentMethod || "cash";
    acc[method] = (acc[method] || 0) + sale.finalAmount;
    return acc;
  }, {});
  const paymentMethodData = Object.entries(paymentMethods).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value
  }));

  // Chart data: Sales by hour
  const salesByHour = Array.from({ length: 12 }, (_, i) => ({
    hour: `${i + 9}:00`,
    orders: 0,
    revenue: 0
  }));
  filteredSales.forEach((sale) => {
    const hour = new Date(sale.createdAt).getHours();
    if (hour >= 9 && hour <= 20) {
      const idx = hour - 9;
      salesByHour[idx].orders += 1;
      salesByHour[idx].revenue += sale.finalAmount;
    }
  });

  const topProducts = filteredSales.reduce((acc: any[], sale) => {
    sale.items.forEach((item) => {
      const existing = acc.find((p) => p.name === item.name);
      if (existing) {
        existing.quantity += item.quantity;
        existing.revenue += item.price * item.quantity;
      } else {
        acc.push({ name: item.name, quantity: item.quantity, revenue: item.price * item.quantity });
      }
    });
    return acc;
  }, []).sort((a, b) => b.revenue - a.revenue).slice(0, 5);

  const exportToPDF = async () => {
    try {
      setExportingPDF(true);
      
      // Create PDF document
      const doc = new jsPDF();
      
      // Register autoTable plugin
      autoTable(jsPDF);

      doc.setFontSize(20);
      doc.setTextColor(40, 40, 40);
      doc.text(`${shop?.name} - Business Report`, 14, 20);

      doc.setFontSize(12);
      doc.setTextColor(100, 100, 100);
      const periodLabel = reportPeriod === 'all' ? 'All Time' : reportPeriod.charAt(0).toUpperCase() + reportPeriod.slice(1);
      doc.text(`Report Period: ${periodLabel}`, 14, 30);
      doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 38);

      doc.setFontSize(16);
      doc.setTextColor(40, 40, 40);
      doc.text('Financial Summary', 14, 52);

      const summaryData = [
        ['Total Revenue', `Rs${totalRevenue.toFixed(2)}`],
        ['Product Costs (COGS)', `Rs${totalCOGS.toFixed(2)}`],
        ['Gross Profit', `Rs${grossProfit.toFixed(2)}`],
        ['Operating Expenses', `Rs${totalExpenses.toFixed(2)}`],
        ['Net Profit', `Rs${netProfit.toFixed(2)}`],
        ['Gross Margin', `${grossMargin.toFixed(1)}%`],
        ['Net Margin', `${netMargin.toFixed(1)}%`],
        ['Total Items Sold', `${totalItemsSold}`],
        ['Total Transactions', `${filteredSales.length}`],
      ];

      (doc as any).autoTable({
        startY: 62,
        head: [['Metric', 'Value']],
        body: summaryData,
        theme: 'grid',
        headStyles: { fillColor: [59, 130, 246], textColor: 255, fontStyle: 'bold' },
        styles: { fontSize: 10, cellPadding: 5 },
      });

      let yPos = (doc as any).lastAutoTable.finalY + 10;

      if (topProducts.length > 0) {
        doc.setFontSize(16);
        doc.setTextColor(40, 40, 40);
        doc.text('Top Products', 14, yPos);
        yPos += 8;

        (doc as any).autoTable({
          startY: yPos,
          head: [['#', 'Product', 'Qty Sold', 'Revenue']],
          body: topProducts.map((p, idx) => [`${idx + 1}`, p.name, `${p.quantity}`, `Rs${p.revenue.toFixed(2)}`]),
          theme: 'grid',
          headStyles: { fillColor: [34, 197, 94], textColor: 255, fontStyle: 'bold' },
          styles: { fontSize: 9, cellPadding: 4 },
        });

        yPos = (doc as any).lastAutoTable.finalY + 10;
      }

      if (Object.keys(expensesByCategory).length > 0) {
        if (yPos > 250) { doc.addPage(); yPos = 20; }
        doc.setFontSize(16);
        doc.setTextColor(40, 40, 40);
        doc.text('Expenses by Category', 14, yPos);
        yPos += 8;

        (doc as any).autoTable({
          startY: yPos,
          head: [['Category', 'Amount']],
          body: Object.entries(expensesByCategory).sort(([, a]: any, [, b]: any) => b - a).map(([cat, amount]) => [cat, `Rs${(amount as number).toFixed(2)}`]),
          theme: 'grid',
          headStyles: { fillColor: [239, 68, 68], textColor: 255, fontStyle: 'bold' },
          styles: { fontSize: 10, cellPadding: 4 },
        });
      }

      // FIX: use doc.getNumberOfPages() — lastAutoTable.pageNumber is not a reliable total page count
      const totalPages = doc.getNumberOfPages();
      for (let i = 1; i <= totalPages; i++) {
        doc.setPage(i);
        doc.setFontSize(8);
        doc.setTextColor(150, 150, 150);
        const pageWidth = (doc as any).internal.pageSize.getWidth();
        const pageHeight = (doc as any).internal.pageSize.getHeight();
        doc.text(`${shop?.name} | Confidential`, pageWidth / 2, pageHeight - 10, { align: 'center' });
      }

      doc.save(`${shop?.name}-report-${reportPeriod}-${new Date().toISOString().split('T')[0]}.pdf`);
    } catch (error: any) {
      console.error('PDF export error:', error);
      alert(`Failed to export PDF: ${error.message}`);
    } finally {
      setExportingPDF(false);
    }
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="flex items-center justify-center min-h-[400px]">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      {/* Header */}
      <div className="mb-4">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-xl font-semibold">Reports</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Business analytics and reporting</p>
          </div>
          {shop?.plan === 'huge' && (
            <button
              onClick={exportToPDF}
              disabled={exportingPDF}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-green-600 text-white rounded-md text-xs font-medium hover:bg-green-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {exportingPDF ? (
                <>
                  <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Exporting...
                </>
              ) : (
                <>
                  <Download className="w-3.5 h-3.5" />
                  Export PDF
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Period Filter */}
      <div className="flex gap-1.5 mb-4">
        {["today", "week", "month", "all"].map((period) => (
          <button
            key={period}
            onClick={() => setReportPeriod(period)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium ${
              reportPeriod === period
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-secondary-foreground"
            }`}
          >
            {period.charAt(0).toUpperCase() + period.slice(1)}
          </button>
        ))}
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
        <div className="card-elevated p-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] text-muted-foreground uppercase">REVENUE</p>
            <TrendingUp className="w-3 h-3 text-muted-foreground" />
          </div>
          <p className="text-lg font-semibold text-green-600">Rs{totalRevenue.toFixed(0)}</p>
          <p className="text-[10px] text-muted-foreground mt-1">{filteredSales.length} sale(s)</p>
        </div>

        <div className="card-elevated p-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] text-muted-foreground uppercase">COGS</p>
            <DollarSign className="w-3 h-3 text-muted-foreground" />
          </div>
          <p className="text-lg font-semibold text-orange-600">Rs{totalCOGS.toFixed(0)}</p>
          <p className="text-[10px] text-muted-foreground mt-1">Product costs</p>
        </div>

        <div className="card-elevated p-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] text-muted-foreground uppercase">EXPENSES</p>
            <TrendingDown className="w-3 h-3 text-muted-foreground" />
          </div>
          <p className="text-lg font-semibold text-red-600">Rs{totalExpenses.toFixed(0)}</p>
          <p className="text-[10px] text-muted-foreground mt-1">Operating</p>
        </div>

        <div className="card-elevated p-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] text-muted-foreground uppercase">NET PROFIT</p>
            <DollarSign className="w-3 h-3 text-muted-foreground" />
          </div>
          <p className={`text-lg font-semibold ${netProfit >= 0 ? "text-green-600" : "text-red-600"}`}>
            Rs{netProfit.toFixed(0)}
          </p>
          <p className="text-[10px] text-muted-foreground mt-1">After all costs</p>
        </div>

        <div className="card-elevated p-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] text-muted-foreground uppercase">ITEMS SOLD</p>
            <ShoppingCart className="w-3 h-3 text-muted-foreground" />
          </div>
          <p className="text-lg font-semibold">{totalItemsSold}</p>
          <p className="text-[10px] text-muted-foreground mt-1">Units</p>
        </div>

        <div className="card-elevated p-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] text-muted-foreground uppercase">AVG ORDER</p>
            <FileText className="w-3 h-3 text-muted-foreground" />
          </div>
          <p className="text-lg font-semibold">
            Rs{filteredSales.length > 0 ? (totalRevenue / filteredSales.length).toFixed(0) : "0"}
          </p>
          <p className="text-[10px] text-muted-foreground mt-1">Per sale</p>
        </div>
      </div>

      {/* Profit Breakdown - Huge plan only */}
      {hasDetailedReports && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-4">
          <div className="card-elevated p-3">
            <div className="flex items-center justify-between mb-1">
              <p className="text-[10px] text-muted-foreground uppercase">GROSS PROFIT</p>
              <p className="text-[10px] text-blue-600 font-medium">{grossMargin.toFixed(1)}% margin</p>
            </div>
            <p className={`text-lg font-semibold ${grossProfit >= 0 ? "text-green-600" : "text-red-600"}`}>
              Rs{grossProfit.toFixed(2)}
            </p>
            <p className="text-[10px] text-muted-foreground mt-1">Revenue − Product Costs</p>
          </div>

          <div className="card-elevated p-3">
            <div className="flex items-center justify-between mb-1">
              <p className="text-[10px] text-muted-foreground uppercase">NET MARGIN</p>
              <p className="text-[10px] text-purple-600 font-medium">{netMargin.toFixed(1)}% margin</p>
            </div>
            <p className={`text-lg font-semibold ${netProfit >= 0 ? "text-green-600" : "text-red-600"}`}>
              Rs{netProfit.toFixed(2)}
            </p>
            <p className="text-[10px] text-muted-foreground mt-1">Revenue − COGS − Expenses</p>
          </div>
        </div>
      )}

      {/* Top Products & Expenses by Category */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <div className="card-elevated p-3">
          <div className="mb-2">
            <p className="text-sm font-medium">Top Products</p>
          </div>
          <div className="space-y-2">
            {topProducts.length > 0 ? (
              topProducts.map((product, idx) => (
                <div key={idx} className="flex items-center justify-between pb-2 border-b border-border last:border-0 last:pb-0">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center">
                      <span className="font-bold text-[10px]">{idx + 1}</span>
                    </div>
                    <div>
                      <p className="text-sm font-medium">{product.name}</p>
                      <p className="text-xs text-muted-foreground">{product.quantity} units</p>
                    </div>
                  </div>
                  <p className="text-sm font-semibold text-green-600">Rs{product.revenue.toFixed(2)}</p>
                </div>
              ))
            ) : (
              <p className="text-xs text-muted-foreground py-4 text-center">No sales data available</p>
            )}
          </div>
        </div>

        <div className="card-elevated p-3">
          <div className="mb-2">
            <p className="text-sm font-medium">Expenses by Category</p>
          </div>
          <div className="space-y-2">
            {Object.keys(expensesByCategory).length > 0 ? (
              Object.entries(expensesByCategory)
                .sort(([, a]: any, [, b]: any) => b - a)
                .map(([category, amount]) => (
                  <div key={category} className="flex items-center justify-between pb-2 border-b border-border last:border-0 last:pb-0">
                    <p className="text-sm font-medium">{category}</p>
                    <p className="text-sm font-semibold text-red-600">Rs{(amount as number).toFixed(2)}</p>
                  </div>
                ))
            ) : (
              <p className="text-xs text-muted-foreground py-4 text-center">No expenses recorded</p>
            )}
          </div>
        </div>
      </div>

      {/* Revenue Trend Chart — FIX: extracted out of the 2-col grid, now full width */}
      <div className="card-elevated p-3 mb-4">
        <div className="mb-3">
          <p className="text-sm font-medium">Revenue Trend</p>
          <p className="text-xs text-muted-foreground">Daily performance</p>
        </div>
        {revenueByDay.length > 0 ? (
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={revenueByDay}>
              <defs>
                <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
              <XAxis dataKey="date" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))', 
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '6px',
                  fontSize: '12px'
                }}
              />
              <Area type="monotone" dataKey="revenue" stroke="#3b82f6" strokeWidth={2} fill="url(#colorRevenue)" />
            </AreaChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-[250px] flex items-center justify-center">
            <p className="text-xs text-muted-foreground">No revenue data available</p>
          </div>
        )}
      </div>

      {/* Payment Methods & Hourly Orders — FIX: own independent 2-col row, not nested in prior grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-4">
        <div className="card-elevated p-3">
          <div className="mb-3">
            <p className="text-sm font-medium">Payment Methods</p>
            <p className="text-xs text-muted-foreground">Distribution by amount</p>
          </div>
          {paymentMethodData.length > 0 ? (
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={paymentMethodData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {paymentMethodData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={['#3b82f6', '#10b981', '#f59e0b', '#ef4444'][index % 4]} />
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
            <div className="h-[250px] flex items-center justify-center">
              <p className="text-xs text-muted-foreground">No payment data available</p>
            </div>
          )}
        </div>

        <div className="card-elevated p-3">
          <div className="mb-3">
            <p className="text-sm font-medium">Hourly Orders</p>
            <p className="text-xs text-muted-foreground">Orders by hour today</p>
          </div>
          {salesByHour.some(h => h.orders > 0) ? (
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={salesByHour}>
                <CartesianGrid strokeDasharray="3 3" className="stroke-border" />
                <XAxis dataKey="hour" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip 
                  contentStyle={{ 
                    backgroundColor: 'hsl(var(--card))', 
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '6px',
                    fontSize: '12px'
                  }}
                />
                <Bar dataKey="orders" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-[250px] flex items-center justify-center">
              <p className="text-xs text-muted-foreground">No hourly data available</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Reports;