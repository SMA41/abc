import { LogOut, Settings } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useAppStore } from "@/store/app-store";
import { useAuthStore } from "@/store/auth-store";
import { ThemeToggle } from "@/components/theme-toggle";

export function Header() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logoutUser = useAuthStore((state) => state.logoutUser);

  return (
    <header className="bg-white dark:bg-card border-b border-border sticky top-0 z-40 h-16">
      <div className="flex items-center justify-between px-6 h-16">
        {/* Left section - Logo */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-primary rounded-full flex items-center justify-center">
              <span className="text-xs font-bold text-primary-foreground">F</span>
            </div>
            <span className="hidden sm:inline text-base font-medium">FinanceFlow</span>
          </div>
        </div>

        {/* Search Bar - Stripe style */}
        <div className="flex-1 max-w-2xl mx-8 hidden md:block">
          <div className="relative">
            <input
              type="text"
              placeholder="Search..."
              className="w-full px-3 py-1.5 text-sm bg-secondary dark:bg-muted border-0 rounded-md focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
        </div>

        {/* Right section */}
        <div className="flex items-center gap-2">
          <ThemeToggle />
          
          <div className="text-right hidden lg:block">
            <p className="text-xs font-medium truncate max-w-32">{user?.email}</p>
            <p className="text-xs text-muted-foreground capitalize">{user?.role}</p>
          </div>
          
          <button
            onClick={async () => {
              try {
                await logoutUser();
                navigate("/");
              } catch (error) {
                console.error("Logout error:", error);
              }
            }}
            className="p-1.5 hover:bg-muted rounded-md"
            aria-label="Logout"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>
    </header>
  );
}
