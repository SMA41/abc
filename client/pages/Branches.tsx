import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Plus, Building2, MapPin, Phone, Edit, Trash2, Users, Package, Link, Copy, Check } from "lucide-react";
import { useAuthStore } from "@/store/auth-store";
import { firestore } from "@/services/firebase";
import { Branch } from "@/types";

export function Branches() {
  const navigate = useNavigate();
  const { shop, user } = useAuthStore();
  
  // Only admin can access this page
  useEffect(() => {
    if (user && user.role !== "admin") {
      navigate("/app/dashboard");
    }
  }, [user, navigate]);
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [selectedBranchForInvite, setSelectedBranchForInvite] = useState<Branch | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    code: "",
    address: "",
    phone: "",
  });

  useEffect(() => {
    loadBranches();
  }, []);

  const loadBranches = async () => {
    if (!shop?.id) return;
    try {
      setLoading(true);
      const data = await firestore.queryDocuments("branches", "shopId", "==", shop.id);
      setBranches(data as Branch[]);
    } catch (error) {
      console.error("Error loading branches:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAddBranch = async () => {
    if (!formData.name || !formData.code) {
      alert("Please fill in required fields");
      return;
    }

    try {
      const branchData = {
        shopId: shop!.id,
        name: formData.name,
        code: formData.code,
        address: formData.address || "",
        phone: formData.phone || "",
        isActive: true,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      if (editingBranch) {
        await firestore.updateDocument("branches", editingBranch.id, branchData);
      } else {
        await firestore.addDocument("branches", branchData);
      }

      resetForm();
      await loadBranches();
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  const handleEdit = (branch: Branch) => {
    setEditingBranch(branch);
    setFormData({
      name: branch.name,
      code: branch.code,
      address: branch.address || "",
      phone: branch.phone || "",
    });
    setShowAddModal(true);
  };

  const handleDelete = async (branchId: string) => {
    if (!confirm("Are you sure you want to delete this branch? This action cannot be undone.")) return;

    try {
      await firestore.deleteDocument("branches", branchId);
      await loadBranches();
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  const resetForm = () => {
    setFormData({ name: "", code: "", address: "", phone: "" });
    setEditingBranch(null);
    setShowAddModal(false);
  };

  const generateInviteCode = () => {
    return Math.random().toString(36).substring(2, 10).toUpperCase();
  };

  const handleEnableInvites = async (branch: Branch) => {
    // Open modal to select user type
    setSelectedBranchForInvite(branch);
    setShowInviteModal(true);
  };

  const handleGenerateInviteLink = async (userType: "branch_owner" | "branch_employee") => {
    if (!selectedBranchForInvite) return;

    try {
      const inviteCode = selectedBranchForInvite.inviteCode || generateInviteCode();
      await firestore.updateDocument("branches", selectedBranchForInvite.id, {
        inviteCode,
        inviteEnabled: true,
        inviteUserType: userType, // Store which type this link is for
        updatedAt: new Date(),
      });
      await loadBranches();
      setShowInviteModal(false);
      setSelectedBranchForInvite(null);
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  const handleDisableInvites = async (branch: Branch) => {
    try {
      await firestore.updateDocument("branches", branch.id, {
        inviteEnabled: false,
        updatedAt: new Date(),
      });
      await loadBranches();
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  const getInviteLink = (branch: Branch) => {
    if (!branch.inviteCode) return "";
    return `${window.location.origin}/invite?branch=${branch.inviteCode}&shop=${shop?.id}`;
  };

  const copyInviteLink = async (branch: Branch) => {
    const link = getInviteLink(branch);
    if (!link) return;

    try {
      await navigator.clipboard.writeText(link);
      setCopiedId(branch.id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (error) {
      console.error("Failed to copy:", error);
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
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-start">
          <div>
            <h1 className="text-3xl font-bold mb-2">Branch Management</h1>
            <p className="text-muted-foreground">Manage your business locations and branches</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 flex items-center gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Branch
          </button>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="card-elevated p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Branches</p>
                <p className="text-3xl font-bold text-blue-600">{branches.length}</p>
              </div>
              <div className="p-3 rounded-lg bg-blue-100 text-blue-600">
                <Building2 className="w-6 h-6" />
              </div>
            </div>
          </div>

          <div className="card-elevated p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Active Branches</p>
                <p className="text-3xl font-bold text-green-600">
                  {branches.filter((b) => b.isActive).length}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-green-100 text-green-600">
                <Users className="w-6 h-6" />
              </div>
            </div>
          </div>

          <div className="card-elevated p-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground mb-1">Total Products</p>
                <p className="text-3xl font-bold text-purple-600">
                  {branches.reduce((sum, b) => sum + (b as any).productCount || 0, 0)}
                </p>
              </div>
              <div className="p-3 rounded-lg bg-purple-100 text-purple-600">
                <Package className="w-6 h-6" />
              </div>
            </div>
          </div>
        </div>

        {/* Branches Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {branches.map((branch) => (
            <div key={branch.id} className="card-elevated p-6 space-y-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-xl font-bold mb-1">{branch.name}</h3>
                  <p className="text-sm text-muted-foreground font-mono">{branch.code}</p>
                </div>
                <span
                  className={`px-2 py-1 rounded-full text-xs font-semibold ${
                    branch.isActive
                      ? "bg-green-100 text-green-800"
                      : "bg-gray-100 text-gray-800"
                  }`}
                >
                  {branch.isActive ? "Active" : "Inactive"}
                </span>
              </div>

              <div className="space-y-2 text-sm">
                {branch.address && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <MapPin className="w-4 h-4 flex-shrink-0" />
                    <span>{branch.address}</span>
                  </div>
                )}
                {branch.phone && (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Phone className="w-4 h-4 flex-shrink-0" />
                    <span>{branch.phone}</span>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-border space-y-2">
                {/* Invitation Section */}
                <div className="bg-secondary/50 rounded-lg p-3 space-y-2">
                  <p className="text-xs font-medium">Invite Employees</p>
                  {branch.inviteEnabled && branch.inviteCode ? (
                    <div className="space-y-2">
                      <div className="flex gap-2">
                        <input
                          type="text"
                          value={getInviteLink(branch)}
                          readOnly
                          className="flex-1 px-2 py-1 text-xs bg-background rounded border border-border"
                          onClick={(e) => (e.target as HTMLInputElement).select()}
                        />
                        <button
                          onClick={() => copyInviteLink(branch)}
                          className="px-2 py-1 bg-primary text-primary-foreground rounded hover:opacity-90 flex items-center gap-1"
                        >
                          {copiedId === branch.id ? (
                            <Check className="w-3 h-3" />
                          ) : (
                            <Copy className="w-3 h-3" />
                          )}
                        </button>
                      </div>
                      <button
                        onClick={() => handleDisableInvites(branch)}
                        className="w-full px-2 py-1 text-xs bg-red-100 text-red-600 rounded hover:bg-red-200"
                      >
                        Disable Link
                      </button>
                    </div>
                  ) : (
                    <button
                      onClick={() => handleEnableInvites(branch)}
                      className="w-full px-2 py-1 text-xs bg-green-100 text-green-600 rounded hover:bg-green-200 flex items-center justify-center gap-1"
                    >
                      <Link className="w-3 h-3" />
                      Generate Invite Link
                    </button>
                  )}
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <button
                    onClick={() => handleEdit(branch)}
                    className="flex-1 px-3 py-2 bg-secondary text-secondary-foreground rounded-lg hover:bg-secondary/80 flex items-center justify-center gap-2"
                  >
                    <Edit className="w-4 h-4" />
                    Edit
                  </button>
                  <button
                    onClick={() => handleDelete(branch.id)}
                    className="px-3 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 flex items-center justify-center"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {branches.length === 0 && (
          <div className="card-elevated p-12 text-center text-muted-foreground">
            <Building2 className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-lg font-medium mb-2">No branches yet</p>
            <p className="text-sm">Add your first branch to get started with multi-branch management</p>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card rounded-lg border border-border max-w-md w-full p-6 space-y-4">
            <h2 className="text-2xl font-bold">
              {editingBranch ? "Edit Branch" : "Add New Branch"}
            </h2>

            <div className="space-y-3">
              <div>
                <label className="block text-sm font-medium mb-1">Branch Name *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="e.g., Downtown Store"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Branch Code *</label>
                <input
                  type="text"
                  value={formData.code}
                  onChange={(e) => setFormData({ ...formData, code: e.target.value.toUpperCase() })}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="e.g., BR001"
                />
                <p className="text-xs text-muted-foreground mt-1">Unique identifier for this branch</p>
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Address</label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="e.g., 123 Main St, City"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-1">Phone</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  className="w-full px-3 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  placeholder="e.g., 555-0100"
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
                onClick={handleAddBranch}
                className="flex-1 px-4 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90 transition-opacity"
              >
                {editingBranch ? "Update" : "Add"} Branch
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Invite Type Selection Modal */}
      {showInviteModal && selectedBranchForInvite && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-card border border-border rounded-lg max-w-md w-full p-6 space-y-4">
            <div className="text-center space-y-2">
              <h3 className="text-xl font-bold">Generate Invite Link</h3>
              <p className="text-sm text-muted-foreground">
                Who will use this invite link for <strong>{selectedBranchForInvite.name}</strong>?
              </p>
            </div>

            <div className="space-y-3">
              {/* Branch Owner Option */}
              <button
                onClick={() => handleGenerateInviteLink("branch_owner")}
                className="w-full p-4 border-2 border-border rounded-lg hover:border-primary transition-all text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Users className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold">Branch Owner / Manager</h4>
                    <p className="text-xs text-muted-foreground">
                      Can manage this branch and invite employees
                    </p>
                  </div>
                </div>
              </button>

              {/* Branch Employee Option */}
              <button
                onClick={() => handleGenerateInviteLink("branch_employee")}
                className="w-full p-4 border-2 border-border rounded-lg hover:border-primary transition-all text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <Users className="w-6 h-6 text-green-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold">Branch Employee</h4>
                    <p className="text-xs text-muted-foreground">
                      Can work at POS and view branch data
                    </p>
                  </div>
                </div>
              </button>
            </div>

            <button
              onClick={() => {
                setShowInviteModal(false);
                setSelectedBranchForInvite(null);
              }}
              className="w-full py-2 text-muted-foreground hover:text-foreground"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Branches;
