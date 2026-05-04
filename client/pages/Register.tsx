import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, Building2, UserCheck, Users } from "lucide-react";
import { cn } from "@/lib/utils";
import { firestore, firebaseAuth } from "@/services/firebase";

interface AdminFormData {
  shopName: string;
  ownerName: string;
  email: string;
  phone: string;
  plan: "small" | "medium" | "huge";
  notes: string;
  password: string;
  confirmPassword: string;
}

interface BranchFormData {
  name: string;
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
}

export function Register() {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [step, setStep] = useState<"role" | "admin" | "branch">("role");
  const [inviteCode, setInviteCode] = useState("");
  const [inviteError, setInviteError] = useState("");
  const [branchUserType, setBranchUserType] = useState<"branch_owner" | "branch_employee">("branch_employee");
  const [adminFormData, setAdminFormData] = useState<AdminFormData>({
    shopName: "",
    ownerName: "",
    email: "",
    phone: "",
    plan: "medium",
    notes: "",
    password: "",
    confirmPassword: "",
  });
  const [branchFormData, setBranchFormData] = useState<BranchFormData>({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const validateInviteCode = async (code: string): Promise<boolean> => {
    try {
      const inviteCode = code.includes("/invite?") 
        ? new URL(code).searchParams.get("branch") || code
        : code;

      const branches = await firestore.queryDocuments(
        "branches",
        "inviteCode",
        "==",
        inviteCode
      );

      if (branches.length === 0) return false;

      const branch = branches[0] as any;
      return branch.inviteEnabled === true;
    } catch (error) {
      console.error("Error validating invite code:", error);
      return false;
    }
  };

  const processBranchRegistration = async (code: string) => {
    const inviteCode = code.includes("/invite?") 
      ? new URL(code).searchParams.get("branch") || code
      : code;

    // Get branch details
    const branches = await firestore.queryDocuments(
      "branches",
      "inviteCode",
      "==",
      inviteCode
    );

    if (branches.length === 0) {
      throw new Error("Invalid invitation code");
    }

    const branch = branches[0] as any;

    // Create Firebase Auth account
    const firebaseUser = await firebaseAuth.signUp(
      branchFormData.email,
      branchFormData.password
    );
    const userId = (firebaseUser as any).uid;

    // Determine role based on user type
    const role = branchUserType === "branch_owner" ? "manager" : "cashier";

    // Create user document with branch assignment
    await firestore.createDocument("users", userId, {
      id: userId,
      email: branchFormData.email,
      name: branchFormData.name,
      phone: branchFormData.phone || "",
      shopId: branch.shopId,
      branchId: branch.id,
      role: role,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setInviteError("");
    setIsSubmitting(true);

    try {
      if (step === "branch") {
        if (!inviteCode.trim()) {
          setInviteError("Please enter the invitation link or code");
          setIsSubmitting(false);
          return;
        }

        const isValid = await validateInviteCode(inviteCode.trim());
        if (!isValid) {
          setInviteError("Invalid or disabled invitation link. Please contact your administrator.");
          setIsSubmitting(false);
          return;
        }

        if (branchFormData.password !== branchFormData.confirmPassword) {
          alert("Passwords do not match!");
          setIsSubmitting(false);
          return;
        }

        if (branchFormData.password.length < 6) {
          alert("Password must be at least 6 characters long!");
          setIsSubmitting(false);
          return;
        }

        await processBranchRegistration(inviteCode.trim());
        
        // Branch users are auto-approved, redirect to login
        alert("Account created successfully! You can now login to access your branch.");
        navigate("/login");
        return;
      } else {
        if (adminFormData.password !== adminFormData.confirmPassword) {
          alert("Passwords do not match!");
          setIsSubmitting(false);
          return;
        }

        if (adminFormData.password.length < 6) {
          alert("Password must be at least 6 characters long!");
          setIsSubmitting(false);
          return;
        }

        await firestore.addDocument("requests", {
          shopName: adminFormData.shopName,
          ownerName: adminFormData.ownerName,
          email: adminFormData.email,
          phone: adminFormData.phone,
          plan: adminFormData.plan,
          notes: adminFormData.notes,
          password: adminFormData.password,
          userType: "admin",
          status: "pending",
          createdAt: new Date(),
        });
      }

      setSubmitted(true);
      setTimeout(() => {
        navigate("/");
      }, 3000);
    } catch (error: any) {
      console.error("Error submitting form:", error);
      alert(`Failed to submit registration: ${error.message}`);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-card rounded-lg border border-border p-8 text-center space-y-6">
          <div className="w-16 h-16 mx-auto rounded-full bg-yellow-100 flex items-center justify-center">
            <svg
              className="w-8 h-8 text-yellow-600"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <div className="space-y-2">
            <h2 className="text-2xl font-bold">Registration Submitted!</h2>
            <p className="text-muted-foreground">
              Your application is under review. We'll notify you once approved.
            </p>
            <p className="text-sm text-blue-600 bg-blue-50 p-3 rounded-lg">
              <strong>Note:</strong> Branch owners and employees with invitation links are auto-approved and can login immediately.
            </p>
          </div>
          <div className="bg-secondary rounded-lg p-4 space-y-3">
            <h3 className="font-semibold text-sm">What happens next?</h3>
            <ul className="space-y-2 text-sm text-muted-foreground text-left">
              <li className="flex items-start gap-2">
                <span className="text-green-600 font-bold">✓</span>
                <span>Our team will review your application</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 font-bold">✓</span>
                <span>We'll verify your business information</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 font-bold">✓</span>
                <span>You'll be notified once approved</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-green-600 font-bold">✓</span>
                <span>Login with your email and password after approval</span>
              </li>
            </ul>
          </div>
          <div className="space-y-3">
            <Link
              to="/login"
              className="block w-full py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity"
            >
              Go to Login
            </Link>
            <Link
              to="/"
              className="block w-full py-3 rounded-lg border border-border text-foreground font-medium hover:bg-secondary transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center">
          <Link to="/" className="flex items-center gap-2 hover:opacity-80 transition-opacity">
            <ArrowLeft className="w-5 h-5" />
            <span className="text-sm font-medium">Back</span>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <section className="py-8 sm:py-16 lg:py-24">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Step 1: Role Selection */}
          {step === "role" && (
            <div className="bg-card border border-border rounded-lg p-8 space-y-6">
              <div className="text-center space-y-2">
                <h1 className="text-3xl font-bold">What is your role?</h1>
                <p className="text-lg text-muted-foreground">
                  Select how you'll be using FinanceFlow
                </p>
              </div>

              <div className="space-y-3">
                {/* Admin Option */}
                <button
                  onClick={() => setStep("admin")}
                  className="w-full p-6 border-2 border-border rounded-lg hover:border-primary transition-all text-left space-y-2 hover:shadow-lg"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-primary/10 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Building2 className="w-8 h-8 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-1">Mart Admin / Main Owner</h3>
                      <p className="text-sm text-muted-foreground">
                        I own the business. I'll create branches and manage everything.
                      </p>
                    </div>
                  </div>
                </button>

                {/* Branch Owner Option */}
                <button
                  onClick={() => {
                    setBranchUserType("branch_owner");
                    setInviteCode("");
                    setStep("branch");
                  }}
                  className="w-full p-6 border-2 border-border rounded-lg hover:border-primary transition-all text-left space-y-2 hover:shadow-lg"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <UserCheck className="w-8 h-8 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-1">Branch Owner</h3>
                      <p className="text-sm text-muted-foreground">
                        I'll manage a specific branch. I need an invite link from the admin.
                      </p>
                    </div>
                  </div>
                </button>

                {/* Branch Employee Option */}
                <button
                  onClick={() => {
                    setBranchUserType("branch_employee");
                    setInviteCode("");
                    setStep("branch");
                  }}
                  className="w-full p-6 border-2 border-border rounded-lg hover:border-primary transition-all text-left space-y-2 hover:shadow-lg"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-green-100 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Users className="w-8 h-8 text-green-600" />
                    </div>
                    <div>
                      <h3 className="text-xl font-semibold mb-1">Branch Employee</h3>
                      <p className="text-sm text-muted-foreground">
                        I'll work at a branch. I need an invite link from the owner or manager.
                      </p>
                    </div>
                  </div>
                </button>
              </div>
            </div>
          )}

          {/* Step 2: Admin Registration Form */}
          {step === "admin" && (
            <div>
              <div className="mb-6">
                <button
                  onClick={() => setStep("role")}
                  className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Role Selection
                </button>
              </div>

              <div className="bg-card border border-border rounded-lg p-8">
                <h2 className="text-2xl font-bold mb-6">Mart Admin Registration</h2>
                
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Shop Name</label>
                    <input
                      type="text"
                      value={adminFormData.shopName}
                      onChange={(e) => setAdminFormData({...adminFormData, shopName: e.target.value})}
                      placeholder="e.g., Smart Mart Super Store"
                      required
                      className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Owner Name</label>
                    <input
                      type="text"
                      value={adminFormData.ownerName}
                      onChange={(e) => setAdminFormData({...adminFormData, ownerName: e.target.value})}
                      placeholder="Your full name"
                      required
                      className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Email Address</label>
                    <input
                      type="email"
                      value={adminFormData.email}
                      onChange={(e) => setAdminFormData({...adminFormData, email: e.target.value})}
                      placeholder="you@example.com"
                      required
                      className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Phone Number</label>
                    <input
                      type="tel"
                      value={adminFormData.phone}
                      onChange={(e) => setAdminFormData({...adminFormData, phone: e.target.value})}
                      placeholder="+1 (555) 123-4567"
                      required
                      className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-3">Choose Your Plan</label>
                    <div className="space-y-3">
                      {[
                        { value: "small", label: "Small Shop - $29/month" },
                        { value: "medium", label: "Medium Mart - $79/month" },
                        { value: "huge", label: "Supermarket Pro - $199/month" },
                      ].map((option) => (
                        <label key={option.value} className="flex items-center gap-3 p-4 border border-border rounded-lg cursor-pointer hover:bg-secondary transition-colors"
                          style={{
                            backgroundColor: adminFormData.plan === option.value ? "hsl(var(--primary) / 0.05)" : "",
                          }}
                        >
                          <input
                            type="radio"
                            name="plan"
                            value={option.value}
                            checked={adminFormData.plan === option.value}
                            onChange={(e) => setAdminFormData({...adminFormData, plan: e.target.value as any})}
                            className="w-4 h-4 cursor-pointer"
                          />
                          <span className="font-medium">{option.label}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Notes</label>
                    <textarea
                      value={adminFormData.notes}
                      onChange={(e) => setAdminFormData({...adminFormData, notes: e.target.value})}
                      placeholder="Tell us about your business"
                      rows={4}
                      className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Password</label>
                    <input
                      type="password"
                      value={adminFormData.password}
                      onChange={(e) => setAdminFormData({...adminFormData, password: e.target.value})}
                      placeholder="••••••••"
                      required
                      minLength={6}
                      className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Confirm Password</label>
                    <input
                      type="password"
                      value={adminFormData.confirmPassword}
                      onChange={(e) => setAdminFormData({...adminFormData, confirmPassword: e.target.value})}
                      placeholder="••••••••"
                      required
                      minLength={6}
                      className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={cn(
                      "w-full py-3 rounded-lg font-semibold transition-opacity",
                      isSubmitting
                        ? "bg-muted text-muted-foreground cursor-not-allowed"
                        : "bg-primary text-primary-foreground hover:opacity-90"
                    )}
                  >
                    {isSubmitting ? "Submitting..." : "Submit Registration"}
                  </button>

                  <p className="text-xs text-muted-foreground text-center">
                    By registering, you agree to our Terms of Service and Privacy Policy
                  </p>
                </form>
              </div>
            </div>
          )}

          {/* Step 2: Branch Registration Form */}
          {step === "branch" && (
            <div>
              <div className="mb-6">
                <button
                  onClick={() => setStep("role")}
                  className="flex items-center gap-2 text-muted-foreground hover:text-foreground"
                >
                  <ArrowLeft className="w-4 h-4" />
                  Back to Role Selection
                </button>
              </div>

              <div className="bg-card border border-border rounded-lg p-8 space-y-6">
                <div className="text-center space-y-2">
                  <h2 className="text-2xl font-bold">Branch Registration</h2>
                  <p className="text-muted-foreground">
                    Enter your details and the invitation link from your admin
                  </p>
                </div>

                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-800">
                    <strong>Important:</strong> You must have an invitation link from the mart admin or branch owner.
                    Please contact them to get your invite link.
                  </p>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">Full Name</label>
                    <input
                      type="text"
                      value={branchFormData.name}
                      onChange={(e) => setBranchFormData({...branchFormData, name: e.target.value})}
                      placeholder="Your full name"
                      required
                      className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Email Address</label>
                    <input
                      type="email"
                      value={branchFormData.email}
                      onChange={(e) => setBranchFormData({...branchFormData, email: e.target.value})}
                      placeholder="you@example.com"
                      required
                      className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Phone Number</label>
                    <input
                      type="tel"
                      value={branchFormData.phone}
                      onChange={(e) => setBranchFormData({...branchFormData, phone: e.target.value})}
                      placeholder="+1 (555) 123-4567"
                      className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Invitation Link or Code *</label>
                    <input
                      type="text"
                      value={inviteCode}
                      onChange={(e) => {
                        setInviteCode(e.target.value);
                        setInviteError("");
                      }}
                      placeholder="Paste the invite link or enter the code"
                      required
                      className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                    {inviteError && (
                      <p className="mt-2 text-sm text-red-600">{inviteError}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Password</label>
                    <input
                      type="password"
                      value={branchFormData.password}
                      onChange={(e) => setBranchFormData({...branchFormData, password: e.target.value})}
                      placeholder="••••••••"
                      required
                      minLength={6}
                      className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium mb-2">Confirm Password</label>
                    <input
                      type="password"
                      value={branchFormData.confirmPassword}
                      onChange={(e) => setBranchFormData({...branchFormData, confirmPassword: e.target.value})}
                      placeholder="••••••••"
                      required
                      minLength={6}
                      className="w-full px-4 py-2.5 rounded-lg border border-border bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSubmitting}
                    className={cn(
                      "w-full py-3 rounded-lg font-semibold transition-opacity",
                      isSubmitting
                        ? "bg-muted text-muted-foreground cursor-not-allowed"
                        : "bg-primary text-primary-foreground hover:opacity-90"
                    )}
                  >
                    {isSubmitting ? "Submitting..." : "Submit Registration"}
                  </button>

                  <p className="text-xs text-muted-foreground text-center">
                    By registering, you agree to our Terms of Service and Privacy Policy
                  </p>
                </form>
              </div>
            </div>
          )}

          {/* Additional Info */}
          <div className="mt-8 p-6 bg-secondary rounded-lg border border-border">
            <h3 className="font-semibold mb-2">What happens next?</h3>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>✓ Our team reviews your application</li>
              <li>✓ We verify your business information</li>
              <li>✓ You'll receive an approval notification via email</li>
              <li>✓ Start managing your shop immediately</li>
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}

export default Register;
