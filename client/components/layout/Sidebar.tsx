import { useMemo } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  ShoppingCart,
  Package,
  TrendingUp,
  FileText,
  Users,
  DollarSign,
  Sparkles,
  Settings,
  X,
  UserCheck,
  Building2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";
import { useAppStore } from "@/store/app-store";

interface NavItem {
  label: string;
  href: string;
  icon: React.ReactNode;
  feature?: string;
}

export function Sidebar() {
  const location = useLocation();
  const hasFeature = useAuthStore((state) => state.hasFeature);
  const user = useAuthStore((state) => state.user);
  const shop = useAuthStore((state) => state.shop);

  const navItems: NavItem[] = useMemo(() => {
    const items: NavItem[] = [];

    // Cashiers can only access specific pages
    if (user?.role === "cashier") {
      return [
        {
          label: "POS",
          href: "/app/pos",
          icon: <ShoppingCart className="w-5 h-5" />,
        },
        {
          label: "Inventory",
          href: "/app/inventory",
          icon: <Package className="w-5 h-5" />,
        },
        {
          label: "Sales",
          href: "/app/sales",
          icon: <DollarSign className="w-5 h-5" />,
        },
        {
          label: "Customers",
          href: "/app/customers",
          icon: <Users className="w-5 h-5" />,
        },
      ];
    }

    // Admin and Manager see all features
    items.push({
      label: "Dashboard",
      href: "/app/dashboard",
      icon: <TrendingUp className="w-5 h-5" />,
    });

    // Add feature-based items
    if (hasFeature("pos")) {
      items.push({
        label: "POS",
        href: "/app/pos",
        icon: <ShoppingCart className="w-5 h-5" />,
        feature: "pos",
      });
    }

    if (hasFeature("inventory")) {
      items.push({
        label: "Inventory",
        href: "/app/inventory",
        icon: <Package className="w-5 h-5" />,
        feature: "inventory",
      });
    }

    if (hasFeature("sales")) {
      items.push({
        label: "Sales",
        href: "/app/sales",
        icon: <span className="text-sm font-bold">Rs</span>,
        feature: "sales",
      });
    }

    if (hasFeature("expenses")) {
      items.push({
        label: "Expenses",
        href: "/app/expenses",
        icon: <span className="text-sm font-bold">Rs</span>,
        feature: "expenses",
      });
    }

    if (hasFeature("employees")) {
      items.push({
        label: "Employees",
        href: "/app/employees",
        icon: <UserCheck className="w-5 h-5" />,
        feature: "employees",
      });
    }

    if (hasFeature("reports")) {
      items.push({
        label: "Reports",
        href: "/app/reports",
        icon: <FileText className="w-5 h-5" />,
        feature: "reports",
      });
    }

    if (hasFeature("customers")) {
      items.push({
        label: "Customers",
        href: "/app/customers",
        icon: <Users className="w-5 h-5" />,
        feature: "customers",
      });
    }

    // Branches - only for huge plan AND only for admin/owner (not branch managers)
    if (shop?.plan === "huge" && user?.role === "admin") {
      items.push({
        label: "Branches",
        href: "/app/branches",
        icon: <Building2 className="w-5 h-5" />,
      });
    }

    if (hasFeature("ai")) {
      items.push({
        label: "AI Insights",
        href: "/app/ai",
        icon: <Sparkles className="w-5 h-5" />,
        feature: "ai",
      });
    }

    return items;
  }, [hasFeature, user?.role, shop?.plan]);

  return (
    <>
      {/* Sidebar - fixed left, below header */}
      <nav
        className="w-56 bg-card border-r border-border flex-shrink-0"
        style={{ 
          position: 'fixed', 
          top: 64, // Below header (64px)
          left: 0,
          bottom: 0,
          zIndex: 20 
        }}
      >
        <div className="p-2 space-y-0.5">
          {/* Navigation items */}
          {navItems.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                "flex items-center gap-2 px-3 py-2 rounded-md text-sm",
                location.pathname === item.href
                  ? "bg-primary text-primary-foreground font-medium"
                  : "text-foreground hover:bg-muted"
              )}
            >
              {item.icon}
              <span>{item.label}</span>
            </Link>
          ))}
        </div>
      </nav>
    </>
  );
}
