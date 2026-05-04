import { useState, useEffect } from "react";
import { Plus, Search, Edit, Trash2, Package, AlertTriangle, Upload, Download } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { firestore } from "@/services/firebase";
import { Product } from "@/types";

export function Inventory() {
  const { shop } = useAuthStore();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    sku: "",
    price: "",
    cost: "",
    quantity: "",
    category: "",
  });

  useEffect(() => {
    loadProducts();
  }, [shop?.id]);

  const loadProducts = async () => {
    if (!shop?.id) return;
    try {
      setLoading(true);
      const data = await firestore.queryDocuments("products", "shopId", "==", shop.id);
      setProducts(data as Product[]);
    } catch (error) {
      console.error("Error loading products:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProduct = async () => {
    if (!formData.name || !formData.sku || !formData.price || !formData.quantity) {
      alert("Please fill in all required fields");
      return;
    }

    try {
      const productData = {
        shopId: shop!.id,
        name: formData.name,
        sku: formData.sku,
        price: parseFloat(formData.price),
        cost: parseFloat(formData.cost) || 0,
        quantity: parseInt(formData.quantity),
        category: formData.category || "General",
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      if (editingProduct) {
        await firestore.updateDocument("products", editingProduct.id, productData);
      } else {
        await firestore.addDocument("products", productData);
      }

      resetForm();
      await loadProducts();
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name,
      sku: product.sku,
      price: product.price.toString(),
      cost: product.cost.toString(),
      quantity: product.quantity.toString(),
      category: product.category,
    });
    setShowAddModal(true);
  };

  const handleDelete = async (productId: string) => {
    if (!confirm("Are you sure you want to delete this product?")) return;

    try {
      await firestore.deleteDocument("products", productId);
      await loadProducts();
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  const downloadTemplate = () => {
    const csvContent = "Name,SKU,Category,Cost,Price,Quantity\nSample Product,PROD-001,Electronics,10.00,25.00,100";
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "product-upload-template.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleBulkUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      const text = await file.text();
      const lines = text.split("\n").filter((line) => line.trim());
      
      if (lines.length < 2) {
        alert("CSV file is empty or invalid");
        return;
      }

      const headers = lines[0].split(",").map((h) => h.trim());
      const productsToAdd = [];

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(",").map((v) => v.trim());
        if (values.length < 6) continue;

        const [name, sku, category, cost, price, quantity] = values;
        
        if (!name || !sku || !price || !quantity) {
          console.warn(`Skipping row ${i + 1}: Missing required fields`);
          continue;
        }

        productsToAdd.push({
          shopId: shop!.id,
          name,
          sku,
          category: category || "General",
          cost: parseFloat(cost) || 0,
          price: parseFloat(price),
          quantity: parseInt(quantity),
          createdAt: new Date(),
          updatedAt: new Date(),
        });
      }

      if (productsToAdd.length === 0) {
        alert("No valid products found in CSV");
        return;
      }

      if (!confirm(`Add ${productsToAdd.length} products?`)) {
        return;
      }

      let successCount = 0;
      for (const product of productsToAdd) {
        await firestore.addDocument("products", product);
        successCount++;
      }

      alert(`Successfully added ${successCount} products!`);
      setShowBulkUpload(false);
      await loadProducts();
    } catch (error: any) {
      alert(`Error uploading products: ${error.message}`);
    }
  };

  const resetForm = () => {
    setFormData({ name: "", sku: "", price: "", cost: "", quantity: "", category: "" });
    setEditingProduct(null);
    setShowAddModal(false);
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const lowStockProducts = products.filter((p) => p.quantity <= 10);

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
            <h1 className="text-xl font-semibold">Inventory</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Track and manage your products</p>
          </div>
          <div className="flex gap-2">
            {shop?.plan === "huge" && (
              <>
                <button
                  onClick={downloadTemplate}
                  className="px-3 py-1.5 border border-border rounded-md text-xs font-medium flex items-center gap-1.5"
                >
                  <Download className="w-3.5 h-3.5" />
                  Template
                </button>
                <button
                  onClick={() => setShowBulkUpload(true)}
                  className="px-3 py-1.5 bg-green-600 text-white rounded-md text-xs font-medium flex items-center gap-1.5"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Upload
                </button>
              </>
            )}
            <button
              onClick={() => setShowAddModal(true)}
              className="px-3 py-1.5 bg-primary text-primary-foreground rounded-md text-xs font-medium flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Product
            </button>
          </div>
        </div>
      </div>

      {/* Low Stock Alert */}
      {lowStockProducts.length > 0 && (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-md p-3 mb-4">
          <div className="flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-medium text-yellow-800 dark:text-yellow-200">Low Stock Alert</h3>
              <p className="text-xs text-yellow-700 dark:text-yellow-300">
                {lowStockProducts.length} product(s) running low
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search products..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      {/* Products Table */}
      <div className="card-elevated overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
              <thead className="bg-secondary">
                <tr>
                  <th className="px-3 py-2 text-left text-xs font-medium">Product</th>
                  <th className="px-3 py-2 text-left text-xs font-medium">SKU</th>
                  <th className="px-3 py-2 text-left text-xs font-medium">Category</th>
                  <th className="px-3 py-2 text-right text-xs font-medium">Cost</th>
                  <th className="px-3 py-2 text-right text-xs font-medium">Price</th>
                  <th className="px-3 py-2 text-right text-xs font-medium">Qty</th>
                  <th className="px-3 py-2 text-center text-xs font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {filteredProducts.map((product) => (
                  <tr key={product.id}>
                    <td className="px-3 py-2">
                      <div className="flex items-center gap-2">
                        <Package className="w-3.5 h-3.5 text-muted-foreground" />
                        <span className="text-sm font-medium">{product.name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2 text-xs font-mono">{product.sku}</td>
                    <td className="px-3 py-2 text-xs">{product.category}</td>
                    <td className="px-3 py-2 text-right text-xs">Rs{product.cost.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right text-xs font-semibold">Rs{product.price.toFixed(2)}</td>
                    <td className="px-3 py-2 text-right">
                      <span
                        className={`text-xs font-semibold ${
                          product.quantity <= 10 ? "text-red-600" : "text-green-600"
                        }`}
                      >
                        {product.quantity}
                      </span>
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center justify-center gap-1.5">
                        <button
                          onClick={() => handleEdit(product)}
                          className="p-1.5 hover:bg-secondary rounded-md"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="p-1.5 hover:bg-red-100 text-red-600 rounded-md"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredProducts.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-3 py-8 text-center text-muted-foreground text-xs">
                      {searchTerm ? "No products found" : "No products yet"}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

      {/* Bulk Upload Modal */}
      {showBulkUpload && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg border border-border max-w-md w-full p-6 space-y-4">
            <h2 className="text-2xl font-bold">Bulk Upload Products</h2>
            <p className="text-sm text-muted-foreground">
              Upload a CSV file with your product data. Download the template first to see the required format.
            </p>

            <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
              <Upload className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-sm text-muted-foreground mb-4">Select your CSV file</p>
              <input
                type="file"
                accept=".csv"
                onChange={handleBulkUpload}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:opacity-90"
              />
            </div>

            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
              <p className="text-xs text-blue-700 dark:text-blue-300">
                <strong>CSV Format:</strong> Name, SKU, Category, Cost, Price, Quantity
              </p>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={() => setShowBulkUpload(false)}
                className="flex-1 px-4 py-2 border border-border rounded-lg hover:bg-secondary transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={downloadTemplate}
                className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors flex items-center justify-center gap-2"
              >
                <Download className="w-4 h-4" />
                Download Template
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg border border-border max-w-md w-full p-6 space-y-4">
            <h2 className="text-2xl font-bold">
              {editingProduct ? "Edit Product" : "Add New Product"}
            </h2>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Product Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Enter product name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">SKU *</label>
                <input
                  type="text"
                  value={formData.sku}
                  onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="e.g., PROD-001"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Category</label>
                <input
                  type="text"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="e.g., Electronics"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-sm font-medium mb-1">Cost Price</label>
                  <input
                    type="number"
                    value={formData.cost}
                    onChange={(e) => setFormData({ ...formData, cost: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-1">Selling Price *</label>
                  <input
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                    className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    placeholder="0.00"
                    step="0.01"
                    min="0"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Quantity *</label>
                <input
                  type="number"
                  value={formData.quantity}
                  onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="0"
                  min="0"
                />
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                onClick={resetForm}
                className="flex-1 px-4 py-2 border border-border rounded-lg hover:bg-secondary transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleAddProduct}
                className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
              >
                {editingProduct ? "Update" : "Add"} Product
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Inventory;
