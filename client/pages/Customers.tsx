import { useState, useEffect } from "react";
import { Plus, Search, Edit, Trash2, Users, Mail, Phone, ShoppingCart, Upload, Download } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { firestore } from "@/services/firebase";
import { Customer } from "@/types";

export function Customers() {
  const { shop } = useAuthStore();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    email: "",
  });

  useEffect(() => {
    loadCustomers();
  }, [shop?.id]);

  const loadCustomers = async () => {
    if (!shop?.id) return;
    try {
      setLoading(true);
      const data = await firestore.queryDocuments("customers", "shopId", "==", shop.id);
      setCustomers(data as Customer[]);
    } catch (error) {
      console.error("Error loading customers:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddCustomer = async () => {
    if (!formData.name || !formData.phone) {
      alert("Please fill in required fields");
      return;
    }

    try {
      const customerData = {
        shopId: shop!.id,
        name: formData.name,
        phone: formData.phone,
        email: formData.email || "",
        totalPurchases: 0,
        totalSpent: 0,
        createdAt: new Date(),
      };

      if (editingCustomer) {
        await firestore.updateDocument("customers", editingCustomer.id, customerData);
      } else {
        await firestore.addDocument("customers", customerData);
      }

      resetForm();
      await loadCustomers();
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  const handleEdit = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormData({
      name: customer.name,
      phone: customer.phone,
      email: customer.email || "",
    });
    setShowAddModal(true);
  };

  const handleDelete = async (customerId: string) => {
    if (!confirm("Are you sure you want to delete this customer?")) return;

    try {
      await firestore.deleteDocument("customers", customerId);
      await loadCustomers();
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  const downloadTemplate = () => {
    const csvContent = "Name,Phone,Email\nJohn Doe,555-0100,john@example.com\nJane Smith,555-0101,jane@example.com";
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "customer-upload-template.csv";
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

      const customersToAdd = [];

      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(",").map((v) => v.trim());
        if (values.length < 2) continue;

        const [name, phone, email] = values;
        
        if (!name || !phone) {
          console.warn(`Skipping row ${i + 1}: Missing required fields`);
          continue;
        }

        customersToAdd.push({
          shopId: shop!.id,
          name,
          phone,
          email: email || "",
          totalPurchases: 0,
          totalSpent: 0,
          createdAt: new Date(),
        });
      }

      if (customersToAdd.length === 0) {
        alert("No valid customers found in CSV");
        return;
      }

      if (!confirm(`Add ${customersToAdd.length} customers?`)) {
        return;
      }

      let successCount = 0;
      for (const customer of customersToAdd) {
        await firestore.addDocument("customers", customer);
        successCount++;
      }

      alert(`Successfully added ${successCount} customers!`);
      setShowBulkUpload(false);
      await loadCustomers();
    } catch (error: any) {
      alert(`Error uploading customers: ${error.message}`);
    }
  };

  const resetForm = () => {
    setFormData({ name: "", phone: "", email: "" });
    setEditingCustomer(null);
    setShowAddModal(false);
  };

  const filteredCustomers = customers.filter(
    (c) =>
      c.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.phone.includes(searchTerm) ||
      (c.email && c.email.toLowerCase().includes(searchTerm.toLowerCase()))
  );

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
            <h1 className="text-xl font-semibold">Customers</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Manage your customer database</p>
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
              Add Customer
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mb-4">
        <div className="card-elevated p-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] text-muted-foreground uppercase">TOTAL CUSTOMERS</p>
            <Users className="w-3 h-3 text-muted-foreground" />
          </div>
          <p className="text-lg font-semibold">{customers.length}</p>
        </div>

        <div className="card-elevated p-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] text-muted-foreground uppercase">TOTAL REVENUE</p>
            <ShoppingCart className="w-3 h-3 text-muted-foreground" />
          </div>
          <p className="text-lg font-semibold text-green-600">
            Rs{customers.reduce((sum, c) => sum + c.totalSpent, 0).toFixed(2)}
          </p>
        </div>

        <div className="card-elevated p-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] text-muted-foreground uppercase">AVG PURCHASE</p>
            <ShoppingCart className="w-3 h-3 text-muted-foreground" />
          </div>
          <p className="text-lg font-semibold">
            Rs{customers.length > 0
              ? (customers.reduce((sum, c) => sum + c.totalSpent, 0) / customers.length).toFixed(2)
              : "0.00"}
          </p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-2.5 top-1/2 transform -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search customers..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      {/* Customers List */}
      <div className="card-elevated">
        <div className="divide-y divide-border">
          {filteredCustomers.map((customer) => (
            <div key={customer.id} className="p-3 flex items-center justify-between">
              <div className="flex items-center gap-3 flex-1">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Users className="w-4 h-4 text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm font-medium mb-0.5">{customer.name}</h4>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Phone className="w-3 h-3" />
                      {customer.phone}
                    </div>
                    {customer.email && (
                      <div className="flex items-center gap-1">
                        <Mail className="w-3 h-3" />
                        {customer.email}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="text-right">
                  <p className="text-xs text-muted-foreground">{customer.totalPurchases} purchases</p>
                  <p className="text-sm font-semibold text-green-600">Rs{customer.totalSpent.toFixed(2)}</p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => handleEdit(customer)}
                    className="p-1.5 rounded-md hover:bg-secondary"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={() => handleDelete(customer.id)}
                    className="p-1.5 rounded-md hover:bg-red-50 text-red-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
          {filteredCustomers.length === 0 && (
            <div className="p-8 text-center text-muted-foreground text-xs">
              {searchTerm ? "No customers found" : "No customers yet"}
            </div>
          )}
        </div>
      </div>

      {/* Bulk Upload Modal */}
      {showBulkUpload && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg border border-border max-w-md w-full p-6 space-y-4">
            <h2 className="text-2xl font-bold">Bulk Upload Customers</h2>
            <p className="text-sm text-muted-foreground">
              Upload a CSV file with customer data. Download the template first.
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

            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-900/30 dark:to-indigo-900/30 border border-blue-200 dark:border-blue-700 rounded-lg p-3">
              <p className="text-xs text-blue-700 dark:text-blue-300">
                <strong>CSV Format:</strong> Name, Phone, Email (optional)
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
              {editingCustomer ? "Edit Customer" : "Add New Customer"}
            </h2>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="Customer name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Phone *</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="+1 (555) 123-4567"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Email (Optional)</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="customer@example.com"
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
                onClick={handleAddCustomer}
                className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
              >
                {editingCustomer ? "Update" : "Add"} Customer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Customers;
