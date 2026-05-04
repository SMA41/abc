import { ReactNode, useEffect } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { useAuthStore } from "@/store/auth-store";

interface RoleBasedRouteProps {
  children: ReactNode;
  allowedRoles: Array<"admin" | "manager" | "cashier">;
}

// Pages that cashiers can access
const CASHIER_ALLOWED_PAGES = ["pos", "inventory", "sales", "customers"];

export function RoleBasedRoute({ children, allowedRoles }: RoleBasedRouteProps) {
  const { user, isAuthenticated } = useAuthStore();
  const location = useLocation();

  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }

  // Check if user's role is allowed
  if (!allowedRoles.includes(user.role)) {
    // Redirect cashier to POS if they try to access restricted page
    if (user.role === "cashier") {
      return <Navigate to="/app/pos" replace />;
    }
    // Redirect others to dashboard
    return <Navigate to="/app/dashboard" replace />;
  }

  return <>{children}</>;
}

// Helper function to check if current path is allowed for cashier
export function isPageAllowedForCashier(pathname: string): boolean {
  // Extract the route from pathname (e.g., "/app/pos" -> "pos")
  const route = pathname.replace("/app/", "").split("/")[0];
  return CASHIER_ALLOWED_PAGES.includes(route);
}
