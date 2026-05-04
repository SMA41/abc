import { useState, useEffect } from "react";
import { useSearchParams, useNavigate } from "react-router-dom";
import { Building2, Mail, Lock, User, Phone } from "lucide-react";
import { firebaseAuth, firestore } from "@/services/firebase";

export function InviteRegister() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  
  const branchCode = searchParams.get("branch");
  const shopId = searchParams.get("shop");
  
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [branchInfo, setBranchInfo] = useState<any>(null);
  const [shopInfo, setShopInfo] = useState<any>(null);
  const [error, setError] = useState("");
  
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  useEffect(() => {
    validateInvite();
  }, [branchCode, shopId]);

  const validateInvite = async () => {
    if (!branchCode || !shopId) {
      setError("Invalid invitation link. Please contact your administrator.");
      setLoading(false);
      return;
    }

    try {
      // Find branch with this invite code
      const branches = await firestore.queryDocuments(
        "branches",
        "inviteCode",
        "==",
        branchCode
      );

      if (branches.length === 0) {
        setError("This invitation link is invalid or has been disabled.");
        setLoading(false);
        return;
      }

      const branch = branches[0];

      if (!branch.inviteEnabled) {
        setError("This invitation link has been disabled. Please contact your administrator.");
        setLoading(false);
        return;
      }

      if (branch.shopId !== shopId) {
        setError("Invalid invitation link.");
        setLoading(false);
        return;
      }

      // Get shop info
      const shop = await firestore.getDocument("shops", shopId);
      
      setBranchInfo(branch);
      setShopInfo(shop);
      setLoading(false);
    } catch (error) {
      console.error("Error validating invite:", error);
      setError("Error validating invitation. Please try again.");
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    // Validate form
    if (!formData.name || !formData.email || !formData.password) {
      setError("Please fill in all required fields.");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setSubmitting(true);

    try {
      // Create Firebase Auth user
      const firebaseUser = await firebaseAuth.signUp(formData.email, formData.password);
      const userId = (firebaseUser as any).uid;

      // Create user document with branch assignment
      await firestore.createDocument("users", userId, {
        id: userId,
        email: formData.email,
        name: formData.name,
        phone: formData.phone || "",
        shopId: shopId,
        branchId: branchInfo.id,
        role: "cashier", // Default role for invited users
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      // Show success and redirect to login
      alert("Account created successfully! You can now login.");
      navigate("/login");
    } catch (err: any) {
      console.error("Error creating account:", err);
      setError(err.message || "Failed to create account. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary/50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Validating invitation...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-secondary/50 p-4">
        <div className="bg-card border border-border rounded-lg p-8 max-w-md w-full text-center space-y-4">
          <div className="w-16 h-16 bg-red-100 text-red-600 rounded-full flex items-center justify-center mx-auto">
            <Building2 className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-bold">Invalid Invitation</h2>
          <p className="text-muted-foreground">{error}</p>
          <button
            onClick={() => navigate("/login")}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-lg hover:opacity-90"
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-secondary/50 p-4">
      <div className="bg-card border border-border rounded-lg max-w-md w-full p-8 space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto">
            <Building2 className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-bold">Join {shopInfo?.name}</h1>
          <p className="text-muted-foreground">
            You've been invited to join <strong>{branchInfo?.name}</strong> branch
          </p>
        </div>

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Name */}
          <div>
            <label className="block text-sm font-medium mb-1">Full Name *</label>
            <div className="relative">
              <User className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="John Doe"
                required
              />
            </div>
          </div>

          {/* Email */}
          <div>
            <label className="block text-sm font-medium mb-1">Email *</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="john@example.com"
                required
              />
            </div>
          </div>

          {/* Phone */}
          <div>
            <label className="block text-sm font-medium mb-1">Phone</label>
            <div className="relative">
              <Phone className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="555-0100"
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="block text-sm font-medium mb-1">Password *</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="••••••••"
                required
                minLength={6}
              />
            </div>
          </div>

          {/* Confirm Password */}
          <div>
            <label className="block text-sm font-medium mb-1">Confirm Password *</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
              <input
                type="password"
                value={formData.confirmPassword}
                onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                placeholder="••••••••"
                required
                minLength={6}
              />
            </div>
          </div>

          {/* Error Message */}
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 rounded-lg p-3 text-sm">
              {error}
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 bg-primary text-primary-foreground rounded-lg font-semibold hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {submitting ? "Creating Account..." : "Create Account & Join Branch"}
          </button>
        </form>

        {/* Footer */}
        <div className="text-center text-sm text-muted-foreground">
          Already have an account?{" "}
          <button
            onClick={() => navigate("/login")}
            className="text-primary hover:underline"
          >
            Login
          </button>
        </div>
      </div>
    </div>
  );
}

export default InviteRegister;
