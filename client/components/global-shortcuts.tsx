import { useCallback, useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useKeyboardShortcuts } from "@/hooks/use-keyboard-shortcuts";
import { useAuthStore } from "@/store/auth-store";
import { HelpCircle, X } from "lucide-react";

export function GlobalShortcuts() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logoutUser } = useAuthStore();
  const [showShortcuts, setShowShortcuts] = useState(false);

  // Navigation shortcuts
  const goToDashboard = useCallback(() => navigate("/app/dashboard"), [navigate]);
  const goToPOS = useCallback(() => navigate("/app/pos"), [navigate]);
  const goToInventory = useCallback(() => navigate("/app/inventory"), [navigate]);
  const goToSales = useCallback(() => navigate("/app/sales"), [navigate]);
  const goToCustomers = useCallback(() => navigate("/app/customers"), [navigate]);
  const goToReports = useCallback(() => navigate("/app/reports"), [navigate]);
  const goToExpenses = useCallback(() => navigate("/app/expenses"), [navigate]);
  const goToEmployees = useCallback(() => navigate("/app/employees"), [navigate]);
  const goToBranches = useCallback(() => navigate("/app/branches"), [navigate]);
  const goToAI = useCallback(() => navigate("/app/ai"), [navigate]);

  // Action shortcuts
  const handleLogout = useCallback(async () => {
    if (window.confirm("Are you sure you want to logout?")) {
      try {
        await logoutUser();
        navigate("/");
      } catch (error) {
        console.error("Logout error:", error);
      }
    }
  }, [logoutUser, navigate]);

  const toggleShortcutsModal = useCallback(() => {
    setShowShortcuts(prev => !prev);
  }, []);

  // Build shortcuts list based on user role - Ascending order
  const shortcuts = [
    // Global shortcuts for everyone
    { key: "?", shiftKey: true, action: toggleShortcutsModal, description: "Show/Hide Shortcuts" },
    
    // Navigation shortcuts in ascending order
    { key: "1", altKey: true, action: goToDashboard, description: "Go to Dashboard" },
    { key: "2", altKey: true, action: goToPOS, description: "Go to POS" },
    { key: "3", altKey: true, action: goToInventory, description: "Go to Inventory" },
    { key: "4", altKey: true, action: goToSales, description: "Go to Sales" },
    
    // Admin/Manager only (5-7)
    ...(user?.role === "admin" || user?.role === "manager" ? [
      { key: "5", altKey: true, action: goToExpenses, description: "Go to Expenses" },
      { key: "6", altKey: true, action: goToEmployees, description: "Go to Employees" },
      { key: "7", altKey: true, action: goToReports, description: "Go to Reports" },
    ] : []),
    
    // Everyone (8)
    { key: "8", altKey: true, action: goToCustomers, description: "Go to Customers" },
    
    // Admin only (9-0)
    ...(user?.role === "admin" ? [
      { key: "9", altKey: true, action: goToBranches, description: "Go to Branches" },
      { key: "0", altKey: true, action: goToAI, description: "Go to AI Insights" },
    ] : []),
    
    // Logout shortcut
    { key: "q", ctrlKey: true, action: handleLogout, description: "Logout" },
  ];

  useKeyboardShortcuts({
    shortcuts,
    enabled: true, // Always enabled globally
  });

  // Don't render anything visible unless showing shortcuts modal
  if (!showShortcuts) return null;

  return (
    <div 
      className="fixed inset-0 bg-black/50 flex items-center justify-center z-50" 
      onClick={() => setShowShortcuts(false)}
    >
      <div 
        className="bg-card rounded-lg shadow-2xl border border-border p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto" 
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <HelpCircle className="w-6 h-6 text-primary" />
            <h2 className="text-2xl font-bold">Keyboard Shortcuts</h2>
          </div>
          <button 
            onClick={() => setShowShortcuts(false)}
            className="p-2 hover:bg-secondary rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Shortcuts - Ascending Order */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3 text-primary">Navigation (Alt + Number)</h3>
          <div className="space-y-2">
            {/* 1. Dashboard - Everyone */}
            <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-primary font-bold">1</span>
                <span className="text-sm">Dashboard</span>
              </div>
              <kbd className="px-3 py-1.5 bg-background rounded border text-xs font-mono font-bold">Alt+1</kbd>
            </div>

            {/* 2. POS - Everyone */}
            <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-primary font-bold">2</span>
                <span className="text-sm">POS</span>
              </div>
              <kbd className="px-3 py-1.5 bg-background rounded border text-xs font-mono font-bold">Alt+2</kbd>
            </div>

            {/* 3. Inventory - Everyone */}
            <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-primary font-bold">3</span>
                <span className="text-sm">Inventory</span>
              </div>
              <kbd className="px-3 py-1.5 bg-background rounded border text-xs font-mono font-bold">Alt+3</kbd>
            </div>

            {/* 4. Sales - Everyone */}
            <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-primary font-bold">4</span>
                <span className="text-sm">Sales</span>
              </div>
              <kbd className="px-3 py-1.5 bg-background rounded border text-xs font-mono font-bold">Alt+4</kbd>
            </div>

            {/* 5. Expenses - Admin/Manager */}
            {(user?.role === "admin" || user?.role === "manager") && (
              <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-primary font-bold">5</span>
                  <span className="text-sm">Expenses</span>
                </div>
                <kbd className="px-3 py-1.5 bg-background rounded border text-xs font-mono font-bold">Alt+5</kbd>
              </div>
            )}

            {/* 6. Employees - Admin/Manager */}
            {(user?.role === "admin" || user?.role === "manager") && (
              <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-primary font-bold">6</span>
                  <span className="text-sm">Employees</span>
                </div>
                <kbd className="px-3 py-1.5 bg-background rounded border text-xs font-mono font-bold">Alt+6</kbd>
              </div>
            )}

            {/* 7. Reports - Admin/Manager */}
            {(user?.role === "admin" || user?.role === "manager") && (
              <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-primary font-bold">7</span>
                  <span className="text-sm">Reports</span>
                </div>
                <kbd className="px-3 py-1.5 bg-background rounded border text-xs font-mono font-bold">Alt+7</kbd>
              </div>
            )}

            {/* 8. Customers - Everyone */}
            <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
              <div className="flex items-center gap-2">
                <span className="text-xs font-mono text-primary font-bold">8</span>
                <span className="text-sm">Customers</span>
              </div>
              <kbd className="px-3 py-1.5 bg-background rounded border text-xs font-mono font-bold">Alt+8</kbd>
            </div>

            {/* 9. Branches - Admin only */}
            {user?.role === "admin" && (
              <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-primary font-bold">9</span>
                  <span className="text-sm">Branches</span>
                </div>
                <kbd className="px-3 py-1.5 bg-background rounded border text-xs font-mono font-bold">Alt+9</kbd>
              </div>
            )}

            {/* 0. AI Insights - Admin only */}
            {user?.role === "admin" && (
              <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-mono text-primary font-bold">0</span>
                  <span className="text-sm">AI Insights</span>
                </div>
                <kbd className="px-3 py-1.5 bg-background rounded border text-xs font-mono font-bold">Alt+0</kbd>
              </div>
            )}
          </div>
        </div>

        {/* Action Shortcuts */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3 text-primary">Actions</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
              <span className="text-sm">Show This Help</span>
              <kbd className="px-3 py-1.5 bg-background rounded border text-xs font-mono font-bold">Shift+?</kbd>
            </div>
            <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
              <span className="text-sm">Logout</span>
              <kbd className="px-3 py-1.5 bg-background rounded border text-xs font-mono font-bold">Ctrl+Q</kbd>
            </div>
          </div>
        </div>

        {/* POS Specific Shortcuts */}
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3 text-primary">POS Shortcuts (When on POS page)</h3>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
              <span className="text-sm">New Sale</span>
              <kbd className="px-3 py-1.5 bg-background rounded border text-xs font-mono font-bold">Ctrl+N</kbd>
            </div>
            <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
              <span className="text-sm">Search Products</span>
              <kbd className="px-3 py-1.5 bg-background rounded border text-xs font-mono font-bold">Ctrl+F</kbd>
            </div>
            <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
              <span className="text-sm">Focus Search</span>
              <kbd className="px-3 py-1.5 bg-background rounded border text-xs font-mono font-bold">/</kbd>
            </div>
            <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
              <span className="text-sm">Complete Sale</span>
              <kbd className="px-3 py-1.5 bg-background rounded border text-xs font-mono font-bold">Enter</kbd>
            </div>
            <div className="flex items-center justify-between p-3 bg-secondary rounded-lg">
              <span className="text-sm">Cancel/Close</span>
              <kbd className="px-3 py-1.5 bg-background rounded border text-xs font-mono font-bold">Esc</kbd>
            </div>
          </div>
        </div>

        <div className="bg-primary/10 border border-primary/20 rounded-lg p-4">
          <p className="text-sm text-primary-foreground">
            <strong>💡 Tip:</strong> Shortcuts work anywhere in the app except when typing in input fields.
            Press <kbd className="px-2 py-0.5 bg-background rounded border text-xs font-mono">Shift+?</kbd> anytime to see this help.
          </p>
        </div>
      </div>
    </div>
  );
}
