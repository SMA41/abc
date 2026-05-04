import { useState, useEffect } from "react";
import { Plus, Trash2, DollarSign, Calendar, TrendingDown } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { firestore } from "@/services/firebase";
import { Expense } from "@/types";

export function Expenses() {
  const { shop } = useAuthStore();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [filterCategory, setFilterCategory] = useState("all");
  const [formData, setFormData] = useState({
    description: "",
    amount: "",
    category: "Utilities",
  });

  const categories = ["Utilities", "Rent", "Salaries", "Supplies", "Marketing", "Maintenance", "Transportation", "Other"];

  useEffect(() => {
    loadExpenses();
  }, [shop?.id]);

  const loadExpenses = async () => {
    if (!shop?.id) return;
    try {
      setLoading(true);
      const data = await firestore.queryDocuments("expenses", "shopId", "==", shop.id);
      setExpenses(data as Expense[]);
    } catch (error) {
      console.error("Error loading expenses:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddExpense = async () => {
    if (!formData.description || !formData.amount) {
      alert("Please fill in all required fields");
      return;
    }
    try {
      await firestore.addDocument("expenses", {
        shopId: shop!.id,
        description: formData.description,
        amount: parseFloat(formData.amount),
        category: formData.category,
        createdAt: new Date(),
      });
      setFormData({ description: "", amount: "", category: "Utilities" });
      setShowAddModal(false);
      await loadExpenses();
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  const handleDelete = async (expenseId: string) => {
    if (!confirm("Are you sure you want to delete this expense?")) return;
    try {
      await firestore.deleteDocument("expenses", expenseId);
      await loadExpenses();
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  const filteredExpenses = filterCategory === "all" ? expenses : expenses.filter((e) => e.category === filterCategory);
  const totalExpenses = filteredExpenses.reduce((sum, e) => sum + e.amount, 0);

  const expensesByCategory = categories
    .map((cat) => ({ category: cat, total: expenses.filter((e) => e.category === cat).reduce((sum, e) => sum + e.amount, 0) }))
    .filter((item) => item.total > 0);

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
            <h1 className="text-xl font-semibold">Expenses</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Track and manage business expenses</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-3 py-1.5 bg-primary text-primary-foreground rounded-md text-xs font-medium flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Add Expense
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <div className="card-elevated p-3">
          <div className="flex items-center justify-between mb-1">
            <p className="text-[10px] text-muted-foreground uppercase">TOTAL</p>
            <TrendingDown className="w-3 h-3 text-muted-foreground" />
          </div>
          <p className="text-lg font-semibold text-red-600">Rs{totalExpenses.toFixed(2)}</p>
          <p className="text-[10px] text-muted-foreground mt-1">{filteredExpenses.length} expense(s)</p>
        </div>
        {expensesByCategory.slice(0, 3).map((item) => (
          <div key={item.category} className="card-elevated p-3">
            <p className="text-[10px] text-muted-foreground uppercase mb-1">{item.category.toUpperCase()}</p>
            <p className="text-lg font-semibold text-red-600">Rs{item.total.toFixed(2)}</p>
          </div>
        ))}
      </div>

      {/* Category Filter */}
      <div className="flex gap-1.5 mb-4 overflow-x-auto pb-1">
        <button
          onClick={() => setFilterCategory("all")}
          className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
            filterCategory === "all" ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCategory(cat)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap ${
              filterCategory === cat ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Expenses List */}
      <div className="card-elevated">
        <div className="divide-y divide-border">
          {filteredExpenses
            .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
            .map((expense) => (
              <div key={expense.id} className="p-3 flex items-center justify-between hover:bg-secondary/50">
                <div>
                  <p className="text-sm font-medium">{expense.description}</p>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                    <span className="px-1.5 py-0.5 bg-secondary rounded text-[10px]">{expense.category}</span>
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      {new Date(expense.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-bold text-red-600">Rs{expense.amount.toFixed(2)}</span>
                  <button
                    onClick={() => handleDelete(expense.id)}
                    className="p-1.5 hover:bg-red-100 text-red-600 rounded-md transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          {filteredExpenses.length === 0 && (
            <div className="p-8 text-center text-muted-foreground text-xs">No expenses recorded yet</div>
          )}
        </div>
      </div>

      {/* Add Expense Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg border border-border max-w-md w-full p-6 space-y-4">
            <h2 className="text-lg font-semibold">Add New Expense</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">Description *</label>
                <input type="text" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary" placeholder="e.g., Electricity bill" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Amount *</label>
                <input type="number" value={formData.amount} onChange={(e) => setFormData({ ...formData, amount: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary" placeholder="0.00" step="0.01" min="0" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Category</label>
                <select value={formData.category} onChange={(e) => setFormData({ ...formData, category: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary">
                  {categories.map((cat) => <option key={cat} value={cat}>{cat}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={() => setShowAddModal(false)} className="flex-1 px-4 py-2 border border-border rounded-lg text-sm hover:bg-secondary transition-colors">Cancel</button>
              <button onClick={handleAddExpense} className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm hover:opacity-90 transition-opacity">Add Expense</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Expenses;