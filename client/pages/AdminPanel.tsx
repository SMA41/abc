import { useState, useMemo, useEffect } from "react";
import { Check, X, ChevronDown, AlertCircle } from "lucide-react";
import { UserRequest } from "@/types";
import { cn } from "@/lib/utils";
import { firestore, firebaseAuth } from "@/services/firebase";

export function AdminPanel() {
  const [requests, setRequests] = useState<UserRequest[]>([]);
  const [filterStatus, setFilterStatus] = useState<"all" | "pending" | "approved" | "rejected">("all");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [approvalMessage, setApprovalMessage] = useState("");

  // Load requests from Firestore
  useEffect(() => {
    const loadRequests = async () => {
      try {
        setIsLoading(true);
        const data = await firestore.getDocuments("requests");
        setRequests(
          data.map((req: any) => ({
            ...req,
            createdAt: req.createdAt?.toDate?.() || new Date(req.createdAt),
          }))
        );
      } catch (err: any) {
        setError(`Failed to load requests: ${err.message}`);
      } finally {
        setIsLoading(false);
      }
    };

    loadRequests();
  }, []);

  const filteredRequests = useMemo(() => {
    return requests.filter((req) => filterStatus === "all" || req.status === filterStatus);
  }, [requests, filterStatus]);

  const handleApprove = async (request: UserRequest) => {
    try {
      setApprovalMessage(`Creating account for ${request.shopName}...`);

      // Get the password from the registration request
      const userPassword = (request as any).password;
      
      if (!userPassword) {
        throw new Error("No password found in registration request");
      }

      // 1. Create Firebase Auth user with the password they chose
      const authUser = await firebaseAuth.signUp(request.email, userPassword);
      console.log("Auth user created:", authUser.uid);

      // 2. Create shop document
      const shopId = `shop-${Date.now()}`;
      const features = {
        pos: true,
        inventory: true,
        sales: request.plan !== "small",
        expenses: request.plan !== "small",
        reports: true,
        customers: request.plan !== "small",
        employees: request.plan === "huge",
        ai: request.plan === "huge",
      };

      await firestore.createDocument("shops", shopId, {
        name: request.shopName,
        plan: request.plan,
        features,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      console.log("Shop created:", shopId);

      // 3. Create user document
      await firestore.createDocument("users", authUser.uid, {
        email: request.email,
        shopId,
        role: "admin",
        createdAt: new Date(),
        updatedAt: new Date(),
      });
      console.log("User document created");

      // 4. Update request status
      await firestore.updateDocument("requests", request.id!, {
        status: "approved",
      });
      console.log("Request approved");

      // 5. Sign out the newly created user
      await firebaseAuth.signOut();

      // Update local state
      setRequests((prev) =>
        prev.map((req) =>
          req.id === request.id ? { ...req, status: "approved" } : req
        )
      );

      setApprovalMessage(`✅ Successfully approved ${request.shopName}!`);
      
      // Show success message
      setTimeout(() => {
        alert(`Account created successfully!\n\nThe user can now login with:\nEmail: ${request.email}\nPassword: [The password they set during registration]\n\nThey should visit the login page to access their account.`);
      }, 500);
      
      setTimeout(() => setApprovalMessage(""), 5000);
      setExpandedId(null);
    } catch (err: any) {
      const errorMsg = `Failed to approve: ${err.message}`;
      setError(errorMsg);
      setApprovalMessage("");
      setTimeout(() => setError(""), 5000);
    }
  };

  const handleReject = async (request: UserRequest) => {
    try {
      await firestore.updateDocument("requests", request.id!, {
        status: "rejected",
      });

      setRequests((prev) =>
        prev.map((req) =>
          req.id === request.id ? { ...req, status: "rejected" } : req
        )
      );

      setApprovalMessage(`❌ Request from ${request.shopName} rejected.`);
      setTimeout(() => setApprovalMessage(""), 3000);
      setExpandedId(null);
    } catch (err: any) {
      setError(`Failed to reject: ${err.message}`);
      setTimeout(() => setError(""), 5000);
    }
  };

  const stats = {
    pending: requests.filter((r) => r.status === "pending").length,
    approved: requests.filter((r) => r.status === "approved").length,
    rejected: requests.filter((r) => r.status === "rejected").length,
    total: requests.length,
  };

  if (isLoading) {
    return (
      <div className="page-container">
        <div className="flex items-center justify-center min-h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: UserRequest["status"]) => {
    switch (status) {
      case "pending":
        return "bg-yellow-100 text-yellow-800";
      case "approved":
        return "bg-green-100 text-green-800";
      case "rejected":
        return "bg-red-100 text-red-800";
    }
  };

  const getPlanBadgeColor = (plan: string) => {
    switch (plan) {
      case "small":
        return "bg-blue-100 text-blue-800";
      case "medium":
        return "bg-purple-100 text-purple-800";
      case "huge":
        return "bg-amber-100 text-amber-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <h1 className="text-2xl font-bold">Admin Panel</h1>
          <div className="text-sm text-muted-foreground">
            Total Requests: <span className="font-semibold text-foreground">{stats.total}</span>
          </div>
        </div>
      </header>

      {/* Messages */}
      {error && (
        <div className="page-container">
          <div className="flex items-start gap-3 p-4 rounded-lg bg-red-50 border border-red-200 mb-6">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-red-600">{error}</p>
          </div>
        </div>
      )}

      {approvalMessage && (
        <div className="page-container">
          <div className="flex items-start gap-3 p-4 rounded-lg bg-green-50 border border-green-200 mb-6">
            <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
            <p className="text-sm text-green-600">{approvalMessage}</p>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div className="page-container">
        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Requests", value: stats.total, color: "bg-blue-50 border-blue-200" },
            { label: "Pending", value: stats.pending, color: "bg-yellow-50 border-yellow-200" },
            { label: "Approved", value: stats.approved, color: "bg-green-50 border-green-200" },
            { label: "Rejected", value: stats.rejected, color: "bg-red-50 border-red-200" },
          ].map((stat, idx) => (
            <div
              key={idx}
              className={cn("rounded-lg border p-4", stat.color)}
            >
              <p className="text-sm text-muted-foreground mb-1">{stat.label}</p>
              <p className="text-3xl font-bold">{stat.value}</p>
            </div>
          ))}
        </div>

        {/* Filter Buttons */}
        <div className="flex gap-2 mb-6 overflow-x-auto">
          {["all", "pending", "approved", "rejected"].map((status) => (
            <button
              key={status}
              onClick={() => setFilterStatus(status as any)}
              className={cn(
                "px-4 py-2 rounded-lg font-medium text-sm whitespace-nowrap transition-colors",
                filterStatus === status
                  ? "bg-primary text-primary-foreground"
                  : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
              )}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>

        {/* Requests List */}
        <div className="space-y-3">
          {filteredRequests.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No requests found</p>
            </div>
          ) : (
            filteredRequests.map((request) => (
              <div
                key={request.id}
                className="bg-card border border-border rounded-lg overflow-hidden"
              >
                {/* Request Header */}
                <button
                  onClick={() =>
                    setExpandedId(expandedId === request.id ? null : request.id)
                  }
                  className="w-full px-6 py-4 flex items-center justify-between hover:bg-secondary/50 transition-colors"
                >
                  <div className="flex items-center gap-4 flex-1 min-w-0">
                    <div className="flex-1 min-w-0 text-left">
                      <h3 className="font-semibold text-lg mb-1">{request.shopName}</h3>
                      <p className="text-sm text-muted-foreground">{request.ownerName}</p>
                    </div>
                    <div className="flex gap-2">
                      <span
                        className={cn(
                          "px-3 py-1 rounded-full text-xs font-medium",
                          getPlanBadgeColor(request.plan)
                        )}
                      >
                        {request.plan}
                      </span>
                      <span
                        className={cn(
                          "px-3 py-1 rounded-full text-xs font-medium capitalize",
                          getStatusColor(request.status)
                        )}
                      >
                        {request.status}
                      </span>
                    </div>
                  </div>
                  <ChevronDown
                    className={cn(
                      "w-5 h-5 transition-transform flex-shrink-0",
                      expandedId === request.id && "rotate-180"
                    )}
                  />
                </button>

                {/* Expanded Details */}
                {expandedId === request.id && (
                  <div className="border-t border-border px-6 py-4 space-y-4">
                    <div className="grid sm:grid-cols-2 gap-4">
                      <div>
                        <label className="text-xs font-medium text-muted-foreground uppercase">
                          Email
                        </label>
                        <p className="font-medium mt-1">{request.email}</p>
                      </div>
                      <div>
                        <label className="text-xs font-medium text-muted-foreground uppercase">
                          Phone
                        </label>
                        <p className="font-medium mt-1">{request.phone}</p>
                      </div>
                    </div>

                    {request.notes && (
                      <div>
                        <label className="text-xs font-medium text-muted-foreground uppercase">
                          Notes
                        </label>
                        <p className="mt-1 text-sm">{request.notes}</p>
                      </div>
                    )}

                    {request.createdAt && (
                      <div className="text-xs text-muted-foreground">
                        Submitted:{" "}
                        {request.createdAt.toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "short",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </div>
                    )}

                    {/* Action Buttons */}
                    {request.status === "pending" && (
                      <div className="flex gap-3 pt-4">
                        <button
                          onClick={() => handleApprove(request)}
                          disabled={!!approvalMessage}
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-green-100 text-green-800 font-medium hover:bg-green-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <Check className="w-4 h-4" />
                          Approve
                        </button>
                        <button
                          onClick={() => handleReject(request)}
                          disabled={!!approvalMessage}
                          className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-red-100 text-red-800 font-medium hover:bg-red-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <X className="w-4 h-4" />
                          Reject
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminPanel;
