import "./global.css";

import { useEffect } from "react";
import { Toaster } from "@/components/ui/toaster";
import { createRoot } from "react-dom/client";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

// Pages
import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import Login from "./pages/Login";
import Register from "./pages/Register";
import InviteRegister from "./pages/InviteRegister";
import AdminPanel from "./pages/AdminPanel";
import Dashboard from "./pages/Dashboard";
import POS from "./pages/POS";
import Inventory from "./pages/Inventory";
import Sales from "./pages/Sales";
import Reports from "./pages/Reports";
import Customers from "./pages/Customers";
import AIInsights from "./pages/AIInsights";
import Expenses from "./pages/Expenses";
import Employees from "./pages/Employees";
import Branches from "./pages/Branches";

// Components
import { ProtectedRoute } from "./components/protected-route";
import { RoleBasedRoute } from "./components/role-based-route";
import { AppLayout } from "./components/layout/AppLayout";

// Store
import { useAuthStore } from "./store/auth-store";

const queryClient = new QueryClient();

const AppContent = () => {
  const initializeAuth = useAuthStore((state) => state.initializeAuth);

  // Initialize authentication on mount
  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/" element={<Index />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/invite" element={<InviteRegister />} />

      {/* Admin Routes */}
      <Route path="/admin" element={
        <div className="min-h-screen bg-background">
          <AdminPanel />
        </div>
      } />

      {/* Protected App Routes */}
      <Route
        path="/app/*"
        element={
          <ProtectedRoute>
            <AppLayout>
              <Routes>
                {/* Dashboard - All roles */}
                <Route path="dashboard" element={<Dashboard />} />
                
                {/* POS - All roles (cashier's main page) */}
                <Route path="pos" element={<POS />} />
                
                {/* Inventory - All roles (view only for cashier) */}
                <Route path="inventory" element={<Inventory />} />
                
                {/* Sales - All roles (view only for cashier) */}
                <Route path="sales" element={<Sales />} />
                
                {/* Customers - All roles (view only for cashier) */}
                <Route path="customers" element={<Customers />} />
                
                {/* Reports - Admin and Manager only */}
                <Route 
                  path="reports" 
                  element={
                    <RoleBasedRoute allowedRoles={["admin", "manager"]}>
                      <Reports />
                    </RoleBasedRoute>
                  } 
                />
                
                {/* Expenses - Admin and Manager only */}
                <Route 
                  path="expenses" 
                  element={
                    <RoleBasedRoute allowedRoles={["admin", "manager"]}>
                      <Expenses />
                    </RoleBasedRoute>
                  } 
                />
                
                {/* Employees - Admin and Manager only */}
                <Route 
                  path="employees" 
                  element={
                    <RoleBasedRoute allowedRoles={["admin", "manager"]}>
                      <Employees />
                    </RoleBasedRoute>
                  } 
                />
                
                {/* Branches - Admin only */}
                <Route 
                  path="branches" 
                  element={
                    <RoleBasedRoute allowedRoles={["admin"]}>
                      <Branches />
                    </RoleBasedRoute>
                  } 
                />
                
                {/* AI Insights - Admin and Manager only */}
                <Route 
                  path="ai" 
                  element={
                    <RoleBasedRoute allowedRoles={["admin", "manager"]}>
                      <AIInsights />
                    </RoleBasedRoute>
                  } 
                />
                
                <Route path="*" element={<NotFound />} />
              </Routes>
            </AppLayout>
          </ProtectedRoute>
        }
      />

      {/* Catch-all */}
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
};

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AppContent />
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

createRoot(document.getElementById("root")!).render(<App />);
