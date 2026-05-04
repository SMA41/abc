import { useState } from "react";
import { Sparkles, Send, Loader2 } from "lucide-react";
import { aiService } from "@/services/firebase";
import { useAuthStore } from "@/store/auth-store";
import { firestore } from "@/services/firebase";

export function AIInsights() {
  const { shop, user } = useAuthStore();
  const [prompt, setPrompt] = useState("");
  const [response, setResponse] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [businessData, setBusinessData] = useState<any>(null);

  const loadBusinessData = async () => {
    if (!shop?.id) return null;

    try {
      const [sales, expenses, products, customers, employees] = await Promise.all([
        firestore.queryDocuments("sales", "shopId", "==", shop.id),
        firestore.queryDocuments("expenses", "shopId", "==", shop.id),
        firestore.queryDocuments("products", "shopId", "==", shop.id),
        firestore.queryDocuments("customers", "shopId", "==", shop.id),
        firestore.queryDocuments("users", "shopId", "==", shop.id),
      ]);

      // Filter employees by role
      const managers = employees.filter((e: any) => e.role === "manager");
      const cashiers = employees.filter((e: any) => e.role === "cashier");

      // Calculate employee performance based on sales
      const employeePerformance: any = {};
      sales.forEach((sale: any) => {
        const soldBy = sale.soldBy || "Unknown";
        if (!employeePerformance[soldBy]) {
          employeePerformance[soldBy] = { salesCount: 0, totalRevenue: 0 };
        }
        employeePerformance[soldBy].salesCount += 1;
        employeePerformance[soldBy].totalRevenue += sale.finalAmount || 0;
      });

      const topEmployees = Object.entries(employeePerformance)
        .sort(([, a]: any, [, b]: any) => b.totalRevenue - a.totalRevenue)
        .slice(0, 5)
        .map(([name, data]: [string, any]) => ({
          name,
          salesCount: data.salesCount,
          totalRevenue: data.totalRevenue.toFixed(2),
        }));

      const now = new Date();
      const thisMonth = now.getMonth();
      const thisYear = now.getFullYear();

      // Calculate monthly stats
      const monthlySales = sales.filter((s: any) => {
        const date = s.createdAt?.toDate?.() || new Date(s.createdAt);
        return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
      });

      const monthlyExpenses = expenses.filter((e: any) => {
        const date = e.createdAt?.toDate?.() || new Date(e.createdAt);
        return date.getMonth() === thisMonth && date.getFullYear() === thisYear;
      });

      const totalRevenue = monthlySales.reduce((sum: number, s: any) => sum + (s.finalAmount || 0), 0);
      const totalExpenses = monthlyExpenses.reduce((sum: number, e: any) => sum + (e.amount || 0), 0);
      const profit = totalRevenue - totalExpenses;

      // Top products
      const productSales: any = {};
      monthlySales.forEach((sale: any) => {
        sale.items?.forEach((item: any) => {
          if (!productSales[item.name]) {
            productSales[item.name] = { quantity: 0, revenue: 0 };
          }
          productSales[item.name].quantity += item.quantity || 0;
          productSales[item.name].revenue += (item.price || 0) * (item.quantity || 0);
        });
      });

      const topProducts = Object.entries(productSales)
        .sort(([, a]: any, [, b]: any) => b.revenue - a.revenue)
        .slice(0, 5);

      // Low stock products
      const lowStock = products.filter((p: any) => (p.quantity || 0) <= 10);

      return {
        shopName: shop.name,
        plan: shop.plan,
        totalProducts: products.length,
        totalCustomers: customers.length,
        totalSales: sales.length,
        totalEmployees: employees.length,
        totalManagers: managers.length,
        totalCashiers: cashiers.length,
        monthlyRevenue: totalRevenue,
        monthlyExpenses: totalExpenses,
        monthlyProfit: profit,
        profitMargin: totalRevenue > 0 ? ((profit / totalRevenue) * 100).toFixed(1) : 0,
        topProducts: topProducts.map(([name, data]: [string, any]) => ({
          name,
          quantity: data.quantity,
          revenue: data.revenue.toFixed(2),
        })),
        lowStockCount: lowStock.length,
        lowStockItems: lowStock.slice(0, 5).map((p: any) => ({
          name: p.name,
          quantity: p.quantity,
        })),
        topEmployees,
        managers: managers.map((m: any) => ({
          name: m.name || m.email?.split("@")[0] || "Unknown",
          email: m.email,
          createdAt: m.createdAt,
        })),
        cashiers: cashiers.map((c: any) => ({
          name: c.name || c.email?.split("@")[0] || "Unknown",
          email: c.email,
          createdAt: c.createdAt,
        })),
      };
    } catch (error) {
      console.error("Error loading business data:", error);
      return null;
    }
  };

  const handleGenerateInsight = async () => {
    if (!prompt.trim()) {
      setError("Please enter a question or topic");
      return;
    }

    setLoading(true);
    setError("");
    setResponse("");

    try {
      // Load business data for context
      const data = await loadBusinessData();
      setBusinessData(data);

      const contextPrompt = `
        You are an expert business intelligence AI assistant for a retail business with multi-role employee management.
        
        BUSINESS CONTEXT:
        - Business Name: ${data?.shopName || shop?.name}
        - Business Plan: ${data?.plan || shop?.plan}
        - Total Employees: ${data?.totalEmployees || 0}
          - Managers: ${data?.totalManagers || 0}
          - Cashiers: ${data?.totalCashiers || 0}
        - Total Products: ${data?.totalProducts || 0}
        - Total Customers: ${data?.totalCustomers || 0}
        - Total Sales: ${data?.totalSales || 0}
        - Monthly Revenue: Rs${data?.monthlyRevenue?.toFixed(2) || 0}
        - Monthly Expenses: Rs${data?.monthlyExpenses?.toFixed(2) || 0}
        - Monthly Profit: Rs${data?.monthlyProfit?.toFixed(2) || 0}
        - Profit Margin: ${data?.profitMargin || 0}%
        - Low Stock Items: ${data?.lowStockCount || 0}
        
        ${data?.managers && data.managers.length > 0 ? `
        MANAGERS (Branch Owners):
        ${data.managers.map((m: any) => `- ${m.name} (${m.email})`).join('\n')}
        ` : ''}
        
        ${data?.cashiers && data.cashiers.length > 0 ? `
        CASHIERS (Employees):
        ${data.cashiers.map((c: any) => `- ${c.name} (${c.email})`).join('\n')}
        ` : ''}
        
        ${data?.topEmployees && data.topEmployees.length > 0 ? `
        TOP PERFORMING EMPLOYEES:
        ${data.topEmployees.map((e: any) => `- ${e.name}: ${e.salesCount} sales, $${e.totalRevenue} revenue`).join('\n')}
        ` : ''}
        
        ${data?.topProducts && data.topProducts.length > 0 ? `
        TOP SELLING PRODUCTS:
        ${data.topProducts.map((p: any) => `- ${p.name}: ${p.quantity} units sold, $${p.revenue} revenue`).join('\n')}
        ` : ''}
        
        ${data?.lowStockItems && data.lowStockItems.length > 0 ? `
        LOW STOCK ALERTS:
        ${data.lowStockItems.map((p: any) => `- ${p.name}: ${p.quantity} units remaining`).join('\n')}
        ` : ''}
        
        USER QUESTION: ${prompt}
        
        Please provide:
        1. Specific, actionable insights based on the data
        2. Clear recommendations with priority levels
        3. Metrics to track and improve
        4. Potential risks and opportunities
        5. Employee performance analysis and suggestions
        
        Format your response with clear headings, bullet points, and actionable steps.
      `;

      console.log("Sending request to OpenRouter API...");
      const result = await aiService.generateInsights(contextPrompt);
      console.log("Received response from OpenRouter API");
      setResponse(result);
    } catch (err: any) {
      console.error("AI Insight Error:", err);
      setError(err.message || "Failed to generate insights. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const quickInsights = [
    "Analyze my monthly revenue and suggest ways to increase it",
    "Which products should I focus on stocking more?",
    "How can I reduce my business expenses?",
    "What strategies can improve customer retention?",
    "Based on my data, what are my biggest opportunities?",
    "How can I optimize my inventory levels?",
    "What pricing strategies would maximize my profits?",
    "Analyze my profit margin and suggest improvements",
    "Which employee is performing best and why?",
    "How can I improve my employee productivity?",
    "What training do my cashiers need?",
    "Should I hire more employees or optimize existing staff?",
    "Analyze branch manager performance across all branches",
    "What incentives would boost employee sales performance?",
  ];

  return (
    <div className="page-container">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold mb-2">AI Insights</h1>
          <p className="text-muted-foreground">
            Get intelligent business recommendations powered by AI
          </p>
        </div>

        {/* Quick Insights */}
        <div className="card-elevated p-6">
          <h3 className="text-lg font-semibold mb-4">Quick Insights</h3>
          <div className="grid md:grid-cols-2 gap-3">
            {quickInsights.map((insight, idx) => (
              <button
                key={idx}
                onClick={() => setPrompt(insight)}
                className="p-4 text-left bg-secondary rounded-lg hover:bg-secondary/80 transition-colors text-sm"
              >
                {insight}
              </button>
            ))}
          </div>
        </div>

        {/* Business Data Summary */}
        {businessData && (
          <div className="card-elevated p-6">
            <h3 className="text-lg font-semibold mb-4">📊 Your Business Data</h3>
            <div className="grid md:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-muted-foreground mb-2">Overview</p>
                <div className="space-y-1">
                  <p><span className="font-medium">Products:</span> {businessData.totalProducts}</p>
                  <p><span className="font-medium">Customers:</span> {businessData.totalCustomers}</p>
                  <p><span className="font-medium">Total Sales:</span> {businessData.totalSales}</p>
                </div>
              </div>
              <div>
                <p className="text-muted-foreground mb-2">Monthly Performance</p>
                <div className="space-y-1">
                  <p className="text-green-600"><span className="font-medium">Revenue:</span> Rs{businessData.monthlyRevenue.toFixed(2)}</p>
                  <p className="text-red-600"><span className="font-medium">Expenses:</span> Rs{businessData.monthlyExpenses.toFixed(2)}</p>
                  <p className={businessData.monthlyProfit >= 0 ? "text-green-600" : "text-red-600"}>
                    <span className="font-medium">Profit:</span> Rs{businessData.monthlyProfit.toFixed(2)} ({businessData.profitMargin}%)
                  </p>
                </div>
              </div>
              {businessData.topProducts.length > 0 && (
                <div className="md:col-span-2">
                  <p className="text-muted-foreground mb-2">Top Products This Month</p>
                  <div className="space-y-1">
                    {businessData.topProducts.map((product: any, idx: number) => (
                      <p key={idx}>
                        <span className="font-medium">{idx + 1}. {product.name}</span> - {product.quantity} units, ${product.revenue}
                      </p>
                    ))}
                  </div>
                </div>
              )}
              {businessData.lowStockCount > 0 && (
                <div className="md:col-span-2">
                  <p className="text-muted-foreground mb-2 text-orange-600">⚠️ Low Stock Items</p>
                  <div className="space-y-1">
                    {businessData.lowStockItems.map((product: any, idx: number) => (
                      <p key={idx} className="text-orange-600">
                        • {product.name} - {product.quantity} remaining
                      </p>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Input */}
        <div className="card-elevated p-6">
          <h3 className="text-lg font-semibold mb-4">Ask AI Assistant</h3>
          <div className="space-y-4">
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Ask me anything about your business... (e.g., How can I improve profitability?)"
              rows={4}
              className="w-full px-4 py-3 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary resize-none"
            />
            <button
              onClick={handleGenerateInsight}
              disabled={loading}
              className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Generating Insights... (This may take a moment)
                </>
              ) : (
                <>
                  <Send className="w-5 h-5" />
                  Generate Insights
                </>
              )}
            </button>
          </div>
        </div>

        {/* Error */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4">
            <p className="text-sm text-red-600 font-semibold mb-2">⚠️ Error</p>
            <p className="text-sm text-red-700">{error}</p>
            {error.includes("429") || error.includes("Rate limit") ? (
              <div className="mt-3 pt-3 border-t border-red-200">
                <p className="text-xs text-red-600 mb-2">💡 Rate Limited - Try These Solutions:</p>
                <ul className="text-xs text-red-600 space-y-1">
                  <li>• <strong>Wait 1-2 minutes</strong> and try again (free tier has usage limits)</li>
                  <li>• The system will automatically retry up to 3 times</li>
                  <li>• Try using a shorter, more specific question</li>
                  <li>• Groq free tier: ~30 requests/minute</li>
                  <li>• Check your usage at <a href="https://console.groq.com" target="_blank" className="underline">console.groq.com</a></li>
                </ul>
              </div>
            ) : error.includes("Groq") ? (
              <div className="mt-3 pt-3 border-t border-red-200">
                <p className="text-xs text-red-600 mb-2">🔧 Troubleshooting:</p>
                <ul className="text-xs text-red-600 space-y-1">
                  <li>• Check the browser console for detailed error logs</li>
                  <li>• Verify your API key is valid at <a href="https://console.groq.com/keys" target="_blank" className="underline">console.groq.com/keys</a></li>
                  <li>• Try again in a few moments</li>
                </ul>
              </div>
            ) : null}
          </div>
        )}

        {/* Response */}
        {response && (
          <div className="card-elevated p-6">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="w-5 h-5 text-primary" />
              <h3 className="text-lg font-semibold">AI Insights</h3>
            </div>
            <div className="prose prose-sm max-w-none">
              {response.split("\n").map((paragraph, idx) => (
                <p key={idx} className="text-sm leading-relaxed mb-3">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        )}

        {/* Info */}
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
          <h4 className="font-semibold text-blue-800 dark:text-blue-300 mb-2">💡 Tips for better insights:</h4>
          <ul className="space-y-1 text-sm text-blue-700 dark:text-blue-300">
            <li>• Be specific about your business challenges</li>
            <li>• Ask about trends, predictions, or recommendations</li>
            <li>• Request analysis on sales, inventory, or expenses</li>
            <li>• Ask for strategies to improve specific metrics</li>
          </ul>
        </div>
      </div>
    </div>
  );
}

export default AIInsights;
