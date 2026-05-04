import { useState, useEffect } from "react";
import { Plus, Search, Edit, Trash2, UserCheck, Mail, Phone, Calendar, Upload, Download } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { firestore } from "@/services/firebase";

interface Employee {
  id: string;
  shopId: string;
  branchId?: string;
  name: string;
  email: string;
  phone: string;
  role: "cashier";
  status: "active" | "inactive";
  joinDate: Date;
  createdAt: Date;
  updatedAt: Date;
}

export function Employees() {
  const { shop, user, branch } = useAuthStore();
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showAddModal, setShowAddModal] = useState(false);
  const [showBulkUpload, setShowBulkUpload] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState<Employee | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    role: "cashier" as "cashier",
  });

  useEffect(() => {
    loadEmployees();
  }, [shop?.id]);

  const loadEmployees = async () => {
    if (!shop?.id) return;
    try {
      setLoading(true);
      let usersData;
      if (user?.role === "manager" && branch?.id) {
        usersData = await firestore.queryDocuments("users", "branchId", "==", branch.id);
      } else {
        usersData = await firestore.queryDocuments("users", "shopId", "==", shop.id);
      }
      const employeesData = (usersData as any[])
        .filter((u) => u.role === "cashier")
        .map((emp: any) => ({
          ...emp,
          joinDate: emp.createdAt?.toDate?.() || new Date(emp.createdAt),
          createdAt: emp.createdAt?.toDate?.() || new Date(emp.createdAt),
          status: "active",
        }));
      setEmployees(employeesData);
    } catch (error) {
      console.error("Error loading employees:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddEmployee = async () => {
    if (!formData.name || !formData.email || !formData.phone) {
      alert("Please fill in all required fields");
      return;
    }
    try {
      const employeeData = {
        shopId: shop!.id,
        name: formData.name,
        email: formData.email,
        phone: formData.phone,
        role: formData.role,
        status: "active",
        joinDate: new Date(),
        createdAt: new Date(),
        updatedAt: new Date(),
      };
      if (editingEmployee) {
        await firestore.updateDocument("employees", editingEmployee.id, employeeData);
      } else {
        await firestore.addDocument("employees", employeeData);
      }
      resetForm();
      await loadEmployees();
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  const handleEdit = (employee: Employee) => {
    setEditingEmployee(employee);
    setFormData({ name: employee.name, email: employee.email, phone: employee.phone, role: employee.role });
    setShowAddModal(true);
  };

  const handleDelete = async (employeeId: string) => {
    if (!confirm("Are you sure you want to delete this employee?")) return;
    try {
      await firestore.deleteDocument("employees", employeeId);
      await loadEmployees();
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  const downloadTemplate = () => {
    const csvContent = "Name,Email,Phone,Role\nJohn Doe,john@example.com,555-0100,manager\nJane Smith,jane@example.com,555-0101,cashier";
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "employee-upload-template.csv";
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const handleBulkUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const lines = text.split("\n").filter((line) => line.trim());
      if (lines.length < 2) { alert("CSV file is empty or invalid"); return; }
      const toAdd = [];
      for (let i = 1; i < lines.length; i++) {
        const values = lines[i].split(",").map((v) => v.trim());
        if (values.length < 4) continue;
        const [name, email, phone, role] = values;
        if (!name || !email || !phone) continue;
        if (!["manager", "cashier", "staff"].includes(role.toLowerCase())) continue;
        toAdd.push({ shopId: shop!.id, name, email, phone, role: role.toLowerCase() as "manager" | "cashier" | "staff", status: "active", joinDate: new Date(), createdAt: new Date(), updatedAt: new Date() });
      }
      if (toAdd.length === 0) { alert("No valid employees found in CSV"); return; }
      if (!confirm(`Add ${toAdd.length} employees?`)) return;
      for (const emp of toAdd) await firestore.addDocument("employees", emp);
      alert(`Successfully added ${toAdd.length} employees!`);
      setShowBulkUpload(false);
      await loadEmployees();
    } catch (error: any) {
      alert(`Error uploading employees: ${error.message}`);
    }
  };

  const resetForm = () => {
    setFormData({ name: "", email: "", phone: "", role: "cashier" });
    setEditingEmployee(null);
    setShowAddModal(false);
  };

  const filteredEmployees = employees.filter(
    (e) =>
      e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.phone.includes(searchTerm)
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
            <h1 className="text-xl font-semibold">Employees</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Manage your team and access</p>
          </div>
          <div className="flex gap-2">
            {shop?.plan === "huge" && (
              <>
                <button
                  onClick={downloadTemplate}
                  className="px-3 py-1.5 border border-border rounded-md text-xs font-medium flex items-center gap-1.5 hover:bg-secondary transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  Template
                </button>
                <button
                  onClick={() => setShowBulkUpload(true)}
                  className="px-3 py-1.5 bg-green-600 text-white rounded-md text-xs font-medium flex items-center gap-1.5 hover:bg-green-700 transition-colors"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Bulk Upload
                </button>
              </>
            )}
            <button
              onClick={() => setShowAddModal(true)}
              className="px-3 py-1.5 bg-primary text-primary-foreground rounded-md text-xs font-medium flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Employee
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <div className="card-elevated p-3">
          <p className="text-[10px] text-muted-foreground uppercase mb-1">TOTAL</p>
          <p className="text-lg font-semibold">{employees.length}</p>
        </div>
        <div className="card-elevated p-3">
          <p className="text-[10px] text-muted-foreground uppercase mb-1">ACTIVE</p>
          <p className="text-lg font-semibold text-green-600">{employees.filter((e) => e.status === "active").length}</p>
        </div>
        <div className="card-elevated p-3">
          <p className="text-[10px] text-muted-foreground uppercase mb-1">MANAGERS</p>
          <p className="text-lg font-semibold text-blue-600">{employees.filter((e) => e.role === "manager").length}</p>
        </div>
        <div className="card-elevated p-3">
          <p className="text-[10px] text-muted-foreground uppercase mb-1">CASHIERS</p>
          <p className="text-lg font-semibold text-purple-600">{employees.filter((e) => e.role === "cashier").length}</p>
        </div>
      </div>

      {/* Search */}
      <div className="relative mb-4">
        <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
        <input
          type="text"
          placeholder="Search by name, email, or phone..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-8 pr-3 py-1.5 text-xs rounded-md border border-border bg-background focus:outline-none focus:ring-1 focus:ring-primary"
        />
      </div>

      {/* Employees List */}
      <div className="card-elevated">
        <div className="divide-y divide-border">
          {filteredEmployees.map((employee) => (
            <div key={employee.id} className="p-3 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <UserCheck className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-medium">{employee.name}</p>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-semibold bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400">
                      Cashier
                    </span>
                    <span className={`px-1.5 py-0.5 rounded-full text-[10px] font-semibold ${
                      employee.status === "active"
                        ? "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400"
                        : "bg-secondary text-muted-foreground"
                    }`}>
                      {employee.status}
                    </span>
                  </div>
                  <div className="flex items-center gap-3 text-xs text-muted-foreground mt-0.5">
                    <span className="flex items-center gap-1"><Mail className="w-3 h-3" />{employee.email}</span>
                    <span className="flex items-center gap-1"><Phone className="w-3 h-3" />{employee.phone}</span>
                    <span className="flex items-center gap-1"><Calendar className="w-3 h-3" />Joined {new Date(employee.joinDate).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
              <div className="flex gap-1 shrink-0">
                <button
                  onClick={() => handleEdit(employee)}
                  className="p-1.5 hover:bg-secondary rounded-md transition-colors"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => handleDelete(employee.id)}
                  className="p-1.5 hover:bg-red-100 text-red-600 rounded-md transition-colors"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
          {filteredEmployees.length === 0 && (
            <div className="p-8 text-center text-muted-foreground text-xs">
              {searchTerm ? "No employees found" : "No employees yet. Add your first employee!"}
            </div>
          )}
        </div>
      </div>

      {/* Bulk Upload Modal */}
      {showBulkUpload && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg border border-border max-w-md w-full p-6 space-y-4">
            <h2 className="text-lg font-semibold">Bulk Upload Employees</h2>
            <p className="text-xs text-muted-foreground">
              Upload a CSV file with employee data. Download the template first to see the required format.
            </p>
            <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
              <Upload className="w-8 h-8 mx-auto text-muted-foreground mb-3" />
              <p className="text-xs text-muted-foreground mb-3">Select your CSV file</p>
              <input
                type="file"
                accept=".csv"
                onChange={handleBulkUpload}
                className="block w-full text-xs text-gray-500 file:mr-4 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:text-xs file:font-semibold file:bg-primary file:text-primary-foreground hover:file:opacity-90"
              />
            </div>
            <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-3">
              <p className="text-xs text-blue-700 dark:text-blue-400">
                <strong>CSV Format:</strong> Name, Email, Phone, Role (manager/cashier/staff)
              </p>
            </div>
            <div className="flex gap-3">
              <button onClick={() => setShowBulkUpload(false)} className="flex-1 px-4 py-2 border border-border rounded-lg text-sm hover:bg-secondary transition-colors">Cancel</button>
              <button onClick={downloadTemplate} className="flex-1 px-4 py-2 bg-green-600 text-white rounded-lg text-sm hover:bg-green-700 transition-colors flex items-center justify-center gap-2">
                <Download className="w-4 h-4" />Download Template
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg border border-border max-w-md w-full p-6 space-y-4">
            <h2 className="text-lg font-semibold">{editingEmployee ? "Edit Employee" : "Add New Employee"}</h2>
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1">Name *</label>
                <input type="text" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary" placeholder="Employee name" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Email *</label>
                <input type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary" placeholder="employee@example.com" />
              </div>
              <div>
                <label className="block text-xs font-medium mb-1">Phone *</label>
                <input type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} className="w-full px-3 py-2 text-sm rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary" placeholder="+1 (555) 123-4567" />
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <button onClick={resetForm} className="flex-1 px-4 py-2 border border-border rounded-lg text-sm hover:bg-secondary transition-colors">Cancel</button>
              <button onClick={handleAddEmployee} className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg text-sm hover:opacity-90 transition-opacity">{editingEmployee ? "Update" : "Add"} Employee</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Employees;