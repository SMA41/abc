import { useState, useEffect, useCallback } from "react";
import { Search, ShoppingCart, Plus, Minus, Trash2, CreditCard, Banknote, Wallet } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { useAppStore } from "@/store/app-store";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { firestore } from "@/services/firebase";
import { Product, CartItem } from "@/types";

export function POS() {
  const { shop, user } = useAuthStore();
  const { cart, addToCart, removeFromCart, updateQuantity, clearCart, getCartTotal } = useAppStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [loading, setLoading] = useState(true);
  const [showCheckout, setShowCheckout] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState("cash");
  const [discount, setDiscount] = useState(0);
  const [tax, setTax] = useState(0);

  useEffect(() => {
    loadProducts();
  }, [shop?.id]);

  const loadProducts = async () => {
    if (!shop?.id) return;
    try {
      setLoading(true);
      const data = await firestore.queryDocuments("products", "shopId", "==", shop.id);
      setProducts(data.filter((p: Product) => p.quantity > 0) as Product[]);
    } catch (error) {
      console.error("Error loading products:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const subtotal = getCartTotal();
  const taxAmount = subtotal * (tax / 100);
  const discountAmount = subtotal * (discount / 100);
  const finalTotal = subtotal + taxAmount - discountAmount;

  const handleCheckout = async () => {
    if (cart.length === 0) {
      alert("Cart is empty!");
      return;
    }

    try {
      const saleData = {
        shopId: shop!.id,
        shopName: shop?.name,
        items: cart.map((item) => ({
          name: item.name,
          quantity: item.quantity,
          price: item.price,
          discount: 0,
        })),
        subtotal: subtotal,
        tax: taxAmount,
        discount: discountAmount,
        finalAmount: finalTotal,
        paymentMethod,
        amountPaid: 0,
        changeGiven: 0,
        soldBy: user?.email || "Unknown",
        createdAt: new Date(),
      };

      const saleId = await firestore.addDocument("sales", saleData);

      // Update product quantities
      for (const item of cart) {
        const product = products.find((p) => p.id === item.productId);
        if (product) {
          await firestore.updateDocument("products", product.id, {
            quantity: product.quantity - item.quantity,
            updatedAt: new Date(),
          });
        }
      }

      // Update customer data if applicable
      clearCart();
      setShowCheckout(false);
      setDiscount(0);
      setTax(0);
      await loadProducts();

      alert("Sale completed successfully!");
    } catch (error: any) {
      alert(`Error completing sale: ${error.message}`);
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
      <div className="grid lg:grid-cols-3 gap-6">
        {/* Products Section */}
        <div className="lg:col-span-2 space-y-4">
          <div>
            <h1 className="text-3xl font-bold mb-2">Point of Sale</h1>
            <p className="text-muted-foreground">Fast and efficient checkout system (Press Shift+? for shortcuts)</p>
          </div>

          {/* Search */}
          <div className="relative mb-3">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              id="pos-search"
              type="text"
              placeholder="Search products... (Ctrl+F)"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-4 py-2 text-sm rounded-md border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Products Grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-2">
            {filteredProducts.map((product) => (
              <div
                key={product.id}
                className="card-elevated p-2 cursor-pointer"
                onClick={() =>
                  addToCart({
                    productId: product.id,
                    name: product.name,
                    price: product.price,
                    cost: product.cost,
                    quantity: 1,
                  })
                }
              >
                <div className="mb-1.5">
                  <h3 className="text-xs font-medium leading-tight mb-0.5 line-clamp-2">{product.name}</h3>
                  <p className="text-[10px] text-muted-foreground">{product.sku}</p>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold">Rs {product.price.toFixed(2)}</span>
                  <span className="text-[10px] text-muted-foreground">{product.quantity}</span>
                </div>
              </div>
            ))}
          </div>

          {filteredProducts.length === 0 && (
            <div className="card-elevated p-8 text-center text-muted-foreground flex flex-col items-center justify-center min-h-[200px]">
              <p className="text-sm">{searchTerm ? "No products found" : "No products available"}</p>
            </div>
          )}
        </div>

        {/* Cart Section */}
        <div className="lg:col-span-1">
          <div className="card-elevated sticky top-20 flex flex-col">
            <div className="flex items-center gap-2 pb-2 border-b border-border px-3 pt-3">
              <ShoppingCart className="w-4 h-4" />
              <h2 className="text-sm font-semibold">Cart</h2>
              <span className="ml-auto text-xs text-muted-foreground">{cart.length} items</span>
            </div>

            <div className="flex-1">
              {cart.length === 0 ? (
                <div className="text-center text-muted-foreground flex flex-col items-center justify-center py-12">
                  <ShoppingCart className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  <p className="text-sm">Cart is empty</p>
                </div>
              ) : (
              <>
                {/* Cart Items */}
                <div className="space-y-2 max-h-96 overflow-y-auto px-3 pt-2">
                  {cart.map((item) => (
                    <div key={item.productId} className="p-2 bg-secondary rounded-md">
                      <div className="flex justify-between items-start mb-1.5">
                        <h4 className="font-medium text-xs flex-1 leading-tight">{item.name}</h4>
                        <button
                          onClick={() => removeFromCart(item.productId)}
                          className="p-1 hover:bg-red-100 text-red-600 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={() =>
                              updateQuantity(item.productId, Math.max(1, item.quantity - 1))
                            }
                            className="p-1 hover:bg-background rounded"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="w-6 text-center text-sm font-semibold">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                            className="p-1 hover:bg-background rounded"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <span className="text-sm font-semibold">Rs{(item.price * item.quantity).toFixed(2)}</span>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Cart Summary */}
                <div className="space-y-2 pt-3 border-t border-border px-3">
                  <div className="flex justify-between text-xs">
                    <span>Subtotal</span>
                    <span className="font-semibold">Rs{subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-xs items-center">
                    <span>Tax (%)</span>
                    <input
                      type="number"
                      value={tax}
                      onChange={(e) => setTax(parseFloat(e.target.value) || 0)}
                      className="w-16 px-1.5 py-1 text-right text-xs rounded border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                      min="0"
                      max="100"
                      step="0.1"
                    />
                  </div>
                  <div className="flex justify-between text-xs items-center">
                    <span>Discount (%)</span>
                    <input
                      type="number"
                      value={discount}
                      onChange={(e) => setDiscount(parseFloat(e.target.value) || 0)}
                      className="w-16 px-1.5 py-1 text-right text-xs rounded border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary"
                      min="0"
                      max="100"
                      step="0.1"
                    />
                  </div>
                  <div className="flex justify-between text-base font-bold pt-2 border-t border-border">
                    <span>Total</span>
                    <span className="text-green-600">Rs{finalTotal.toFixed(2)}</span>
                  </div>
                </div>

                {/* Checkout Button */}
                <button
                  onClick={() => setShowCheckout(true)}
                  className="w-full py-2.5 bg-primary text-primary-foreground rounded-md font-semibold text-sm mx-3 mb-3 mt-2"
                >
                  Proceed to Checkout
                </button>
              </>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Checkout Modal */}
      {showCheckout && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg border border-border max-w-md w-full p-6 space-y-4">
            <h2 className="text-2xl font-bold">Checkout</h2>

            <div className="space-y-3">
              <div className="p-4 bg-secondary rounded-lg">
                <div className="flex justify-between mb-2">
                  <span>Subtotal</span>
                  <span>Rs{subtotal.toFixed(2)}</span>
                </div>
                {tax > 0 && (
                  <div className="flex justify-between mb-2 text-sm">
                    <span>Tax ({tax}%)</span>
                    <span>+Rs{taxAmount.toFixed(2)}</span>
                  </div>
                )}
                {discount > 0 && (
                  <div className="flex justify-between mb-2 text-sm text-orange-600">
                    <span>Discount ({discount}%)</span>
                    <span>-Rs{discountAmount.toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-xl font-bold pt-2 border-t border-border">
                  <span>Total</span>
                  <span className="text-green-600">Rs{finalTotal.toFixed(2)}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Payment Method</label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    onClick={() => setPaymentMethod("cash")}
                    className={`p-3 rounded-lg border-2 transition-colors flex flex-col items-center gap-1 ${
                      paymentMethod === "cash"
                        ? "border-primary bg-primary/10"
                        : "border-border hover:bg-secondary"
                    }`}
                  >
                    <Banknote className="w-5 h-5" />
                    <span className="text-xs">Cash</span>
                  </button>
                  <button
                    onClick={() => setPaymentMethod("card")}
                    className={`p-3 rounded-lg border-2 transition-colors flex flex-col items-center gap-1 ${
                      paymentMethod === "card"
                        ? "border-primary bg-primary/10"
                        : "border-border hover:bg-secondary"
                    }`}
                  >
                    <CreditCard className="w-5 h-5" />
                    <span className="text-xs">Card</span>
                  </button>
                  <button
                    onClick={() => setPaymentMethod("digital")}
                    className={`p-3 rounded-lg border-2 transition-colors flex flex-col items-center gap-1 ${
                      paymentMethod === "digital"
                        ? "border-primary bg-primary/10"
                        : "border-border hover:bg-secondary"
                    }`}
                  >
                    <Wallet className="w-5 h-5" />
                    <span className="text-xs">Digital</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={() => setShowCheckout(false)}
                className="flex-1 px-4 py-2 border border-border rounded-lg hover:bg-secondary transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleCheckout}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors font-semibold"
              >
                Complete Sale
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default POS;
