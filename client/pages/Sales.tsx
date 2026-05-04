import { useState, useEffect } from "react";
import { Search, TrendingUp, Calendar, DollarSign, ShoppingCart, Plus, Eye, Download } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { firestore } from "@/services/firebase";
import { Sale } from "@/types";

export function Sales() {
  const { shop } = useAuthStore();
  const [sales, setSales] = useState<Sale[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState("all");
  const [showAddSale, setShowAddSale] = useState(false);
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [showReceipt, setShowReceipt] = useState(false);

  useEffect(() => {
    loadSales();
  }, [shop?.id]);

  const loadSales = async () => {
    if (!shop?.id) return;
    try {
      setLoading(true);
      const data = await firestore.queryDocuments("sales", "shopId", "==", shop.id);
      setSales(
        data.map((sale: any) => ({
          ...sale,
          createdAt: sale.createdAt?.toDate?.() || new Date(sale.createdAt),
        }))
      );
    } catch (error) {
      console.error("Error loading sales:", error);
    } finally {
      setLoading(false);
    }
  };

  const getFilteredSales = () => {
    let filtered = sales;
    const now = new Date();

    if (dateFilter === "today") {
      filtered = sales.filter((s) => {
        const saleDate = new Date(s.createdAt);
        return saleDate.toDateString() === now.toDateString();
      });
    } else if (dateFilter === "week") {
      const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
      filtered = sales.filter((s) => new Date(s.createdAt) >= weekAgo);
    } else if (dateFilter === "month") {
      filtered = sales.filter((s) => {
        const saleDate = new Date(s.createdAt);
        return saleDate.getMonth() === now.getMonth() && saleDate.getFullYear() === now.getFullYear();
      });
    }

    if (searchTerm) {
      filtered = filtered.filter((s) => s.id.toLowerCase().includes(searchTerm.toLowerCase()));
    }

    return filtered;
  };

  const filteredSales = getFilteredSales();
  const totalSales = filteredSales.reduce((sum, s) => sum + s.finalAmount, 0);
  const totalItems = filteredSales.reduce((sum, s) => sum + s.items.reduce((itemSum, item) => itemSum + item.quantity, 0), 0);
  const avgOrderValue = filteredSales.length > 0 ? totalSales / filteredSales.length : 0;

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
            <h1 className="text-xl font-semibold">Sales</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Monitor and analyze your sales</p>
          </div>
          <button
            onClick={() => window.location.href = '/app/pos'}
            className="px-3 py-1.5 bg-primary text-primary-foreground rounded-md text-xs font-medium flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            New Sale
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        <div className="card-elevated p-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] text-muted-foreground uppercase">TOTAL REVENUE</p>
            <DollarSign className="w-3 h-3 text-muted-foreground" />
          </div>
          <p className="text-lg font-semibold text-green-600">Rs{totalSales.toFixed(2)}</p>
          <p className="text-[10px] text-muted-foreground mt-1">{filteredSales.length} sale(s)</p>
        </div>

        <div className="card-elevated p-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] text-muted-foreground uppercase">ITEMS SOLD</p>
            <ShoppingCart className="w-3 h-3 text-muted-foreground" />
          </div>
          <p className="text-lg font-semibold">{totalItems}</p>
        </div>

        <div className="card-elevated p-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] text-muted-foreground uppercase">AVG ORDER</p>
            <TrendingUp className="w-3 h-3 text-muted-foreground" />
          </div>
          <p className="text-lg font-semibold">Rs{avgOrderValue.toFixed(2)}</p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-2 mb-4">
        <div className="flex gap-1.5 flex-1">
          {["all", "today", "week", "month"].map((filter) => (
            <button
              key={filter}
              onClick={() => setDateFilter(filter)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium ${
                dateFilter === filter
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground"
              }`}
            >
              {filter.charAt(0).toUpperCase() + filter.slice(1)}
            </button>
          ))}
        </div>
        <div className="relative sm:w-56">
          <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search sales..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary"
          />
        </div>
      </div>

      {/* Sales List */}
      <div className="card-elevated">
        <div className="divide-y divide-border">
            {filteredSales
              .sort(
                (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
              )
              .map((sale) => (
                <div key={sale.id} className="p-3">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h3 className="font-semibold mb-1">Sale #{sale.id.slice(-6).toUpperCase()}</h3>
                      <div className="flex items-center gap-3 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {new Date(sale.createdAt).toLocaleDateString()} {" "}
                          {new Date(sale.createdAt).toLocaleTimeString()}
                        </div>
                        <span>•</span>
                        <span>Sold by: {sale.soldBy}</span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-green-600">Rs{sale.finalAmount.toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">{sale.paymentMethod}</p>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <button
                      onClick={() => {
                        setSelectedSale(sale);
                        setShowReceipt(true);
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                      View
                    </button>
                    <button
                      onClick={() => {
                        setSelectedSale(sale);
                        setShowReceipt(true);
                        // Auto-download after showing
                        setTimeout(() => downloadReceipt(sale), 500);
                      }}
                      className="flex items-center gap-1 px-3 py-1.5 text-sm bg-green-600 text-white rounded hover:bg-green-700 transition-colors"
                    >
                      <Download className="w-4 h-4" />
                      Download
                    </button>
                  </div>
                  <div className="bg-secondary rounded-lg p-3">
                    <div className="space-y-2">
                      {sale.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-sm">
                          <span>
                            {item.name} x {item.quantity}
                          </span>
                          <span className="font-semibold">Rs{(item.price * item.quantity).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                    {sale.discount > 0 && (
                      <div className="flex justify-between text-sm mt-2 pt-2 border-t border-border">
                        <span className="text-muted-foreground">Subtotal</span>
                        <span>Rs{(sale.total || sale.items.reduce((sum, item) => sum + (item.price * item.quantity), 0)).toFixed(2)}</span>
                      </div>
                    )}
                    {sale.tax > 0 && (
                      <div className="flex justify-between text-sm text-muted-foreground">
                        <span>Tax</span>
                        <span>Rs{(sale.tax || 0).toFixed(2)}</span>
                      </div>
                    )}
                    {sale.discount > 0 && (
                      <div className="flex justify-between text-sm text-orange-600">
                        <span>Discount</span>
                        <span>-Rs{(sale.discount || 0).toFixed(2)}</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            {filteredSales.length === 0 && (
              <div className="p-8 text-center text-muted-foreground text-xs">
                No sales found
              </div>
            )}
        </div>
      </div>

      {/* Receipt Modal */}
      {showReceipt && selectedSale && (
        <div className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-[100] p-4">
          <div className="bg-card dark:bg-[hsl(222_47%_11%)] rounded-lg border border-border max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative">
            {/* Receipt Header */}
            <div className="sticky top-0 bg-card dark:bg-[hsl(222_47%_11%)] p-4 border-b border-border z-10">
              <div className="flex justify-between items-center">
                <div>
                  <h2 className="text-lg font-semibold">Sale Receipt</h2>
                  <p className="text-xs text-muted-foreground">#{selectedSale.id.slice(-6).toUpperCase()}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => downloadReceipt(selectedSale)}
                    className="px-3 py-1.5 bg-green-600 text-white rounded-md text-xs font-medium flex items-center gap-1.5"
                  >
                    <Download className="w-3.5 h-3.5" />
                    PDF
                  </button>
                  <button
                    onClick={() => setShowReceipt(false)}
                    className="px-3 py-1.5 border border-border rounded-md text-xs font-medium"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>

            {/* Receipt Content */}
            <div className="p-4 space-y-3" id="receipt-content">
              {/* Shop Info */}
              <div className="text-center pb-3 border-b border-border">
                <h3 className="text-base font-semibold">{shop?.name}</h3>
                <p className="text-xs text-muted-foreground mt-0.5">Sale Receipt</p>
              </div>

              {/* Sale Details */}
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div>
                  <p className="text-muted-foreground">Date</p>
                  <p className="font-medium">{new Date(selectedSale.createdAt).toLocaleDateString()}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Time</p>
                  <p className="font-medium">{new Date(selectedSale.createdAt).toLocaleTimeString()}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Payment</p>
                  <p className="font-medium capitalize">{selectedSale.paymentMethod}</p>
                </div>
                <div>
                  <p className="text-muted-foreground">Sold By</p>
                  <p className="font-medium">{selectedSale.soldBy}</p>
                </div>
              </div>

              {/* Items */}
              <div className="border-t border-border pt-3">
                <table className="w-full text-xs">
                  <thead>
                    <tr className="border-b border-border">
                      <th className="text-left py-1.5">Item</th>
                      <th className="text-center py-1.5">Qty</th>
                      <th className="text-right py-1.5">Price</th>
                      <th className="text-right py-1.5">Total</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedSale.items.map((item, idx) => (
                      <tr key={idx} className="border-b border-border">
                        <td className="py-1.5">{item.name}</td>
                        <td className="text-center py-1.5">{item.quantity}</td>
                        <td className="text-right py-1.5">Rs{item.price.toFixed(2)}</td>
                        <td className="text-right py-1.5 font-medium">
                          Rs{(item.price * item.quantity).toFixed(2)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Totals */}
              <div className="space-y-1.5 pt-3 border-t border-border">
                <div className="flex justify-between text-xs">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span className="font-medium">Rs{(selectedSale.total || selectedSale.items.reduce((sum, item) => sum + (item.price * item.quantity), 0)).toFixed(2)}</span>
                </div>
                {selectedSale.tax > 0 && (
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Tax</span>
                    <span>Rs{(selectedSale.tax || 0).toFixed(2)}</span>
                  </div>
                )}
                {selectedSale.discount > 0 && (
                  <div className="flex justify-between text-xs text-orange-600">
                    <span>Discount</span>
                    <span>-Rs{(selectedSale.discount || 0).toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-base font-semibold pt-2 border-t border-border">
                  <span>Total</span>
                  <span className="text-green-600">Rs{(selectedSale.finalAmount || 0).toFixed(2)}</span>
                </div>
              </div>

              {/* Footer */}
              <div className="text-center pt-3 border-t border-border text-xs text-muted-foreground">
                <p>Thank you for your purchase!</p>
              </div>
            </div>
            </div>
          </div>
        )}
    </div>
  );
}

// Receipt download function
const downloadReceipt = (sale: Sale) => {
  const subtotal = sale.total || sale.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const tax = sale.tax || 0;
  const discount = sale.discount || 0;
  const finalAmount = sale.finalAmount || subtotal + tax - discount;

  const content = `
    <html>
      <head>
        <title>Receipt #${sale.id.slice(-6).toUpperCase()}</title>
        <style>
          body { font-family: Arial, sans-serif; max-width: 400px; margin: 0 auto; padding: 20px; }
          .header { text-align: center; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 20px; }
          .details { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-bottom: 20px; font-size: 12px; }
          .details p { margin: 0; }
          .details .label { color: #666; }
          table { width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 12px; }
          th, td { padding: 8px; text-align: left; border-bottom: 1px solid #ddd; }
          th { background: #f5f5f5; }
          .text-center { text-align: center; }
          .text-right { text-align: right; }
          .totals { border-top: 2px solid #000; padding-top: 10px; }
          .totals .row { display: flex; justify-content: space-between; margin-bottom: 5px; font-size: 12px; }
          .totals .total { font-size: 18px; font-weight: bold; color: #22c55e; border-top: 1px solid #ddd; padding-top: 10px; margin-top: 10px; }
          .footer { text-align: center; margin-top: 20px; padding-top: 10px; border-top: 1px solid #ddd; color: #666; font-size: 12px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h2>Sale Receipt</h2>
          <p>#${sale.id.slice(-6).toUpperCase()}</p>
        </div>
        
        <div class="details">
          <div><p class="label">Date</p><p>${new Date(sale.createdAt).toLocaleDateString()}</p></div>
          <div><p class="label">Time</p><p>${new Date(sale.createdAt).toLocaleTimeString()}</p></div>
          <div><p class="label">Payment</p><p>${sale.paymentMethod}</p></div>
          <div><p class="label">Sold By</p><p>${sale.soldBy}</p></div>
        </div>
        
        <table>
          <thead>
            <tr>
              <th>Item</th>
              <th class="text-center">Qty</th>
              <th class="text-right">Price</th>
              <th class="text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            ${sale.items.map(item => `
              <tr>
                <td>${item.name}</td>
                <td class="text-center">${item.quantity}</td>
                <td class="text-right">Rs{item.price.toFixed(2)}</td>
                <td class="text-right">Rs{(item.price * item.quantity).toFixed(2)}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
        
        <div class="totals">
          <div class="row"><span>Subtotal:</span><span>Rs{subtotal.toFixed(2)}</span></div>
          ${tax > 0 ? `<div class="row"><span>Tax:</span><span>Rs${tax.toFixed(2)}</span></div>` : ''}
          ${discount > 0 ? `<div class="row" style="color: #ea580c;"><span>Discount:</span><span>-Rs${discount.toFixed(2)}</span></div>` : ''}
          <div class="row total"><span>Total:</span><span>Rs{finalAmount.toFixed(2)}</span></div>
        </div>
        
        <div class="footer">
          <p>Thank you for your purchase!</p>
        </div>
      </body>
    </html>
  `;

  const blob = new Blob([content], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `receipt-${sale.id.slice(-6).toUpperCase()}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
};

export default Sales;
