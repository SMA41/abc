import { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ChevronRight, Check, BarChart3, ShoppingCart, Users, Zap } from "lucide-react";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth-store";

export function Index() {
  const navigate = useNavigate();
  const { isAuthenticated, isLoading } = useAuthStore();
  const [hoveredPlan, setHoveredPlan] = useState<"small" | "medium" | "huge" | null>(null);

  // Redirect authenticated users to dashboard
  useEffect(() => {
    if (isAuthenticated && !isLoading) {
      navigate("/app/dashboard", { replace: true });
    }
  }, [isAuthenticated, isLoading, navigate]);

  // Show loading while checking auth status
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
      </div>
    );
  }

  const plans = [
    {
      id: "small",
      name: "Small Shop",
      price: "$29",
      period: "month",
      description: "Perfect for small retail stores",
      features: ["POS System", "Basic Inventory", "Daily Reports", "Up to 3 staff"],
    },
    {
      id: "medium",
      name: "Medium Mart",
      price: "$79",
      period: "month",
      description: "For growing retail businesses",
      features: [
        "All Small features",
        "Advanced Inventory",
        "Sales Analytics",
        "Expense Tracking",
        "Up to 10 staff",
        "Customer Database",
      ],
      highlighted: true,
    },
    {
      id: "huge",
      name: "Supermarket Pro",
      price: "$199",
      period: "month",
      description: "Complete enterprise solution",
      features: [
        "All features included",
        "Multi-location support",
        "AI Insights",
        "Advanced Reports",
        "Unlimited staff",
        "Priority Support",
      ],
    },
  ];

  const features = [
    {
      icon: <ShoppingCart className="w-6 h-6" />,
      title: "Complete POS System",
      description: "Fast, reliable point-of-sale with real-time inventory sync",
    },
    {
      icon: <BarChart3 className="w-6 h-6" />,
      title: "Smart Analytics",
      description: "Detailed reports and insights into your business performance",
    },
    {
      icon: <Users className="w-6 h-6" />,
      title: "Staff Management",
      description: "Role-based access control and employee tracking",
    },
    {
      icon: <Zap className="w-6 h-6" />,
      title: "AI-Powered Insights",
      description: "Get intelligent business recommendations powered by AI",
    },
  ];

  return (
    <div className="w-full bg-background">
      {/* Navigation */}
      <header className="border-b border-border bg-card sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
              <span className="text-sm font-bold text-primary-foreground">F</span>
            </div>
            <span className="text-xl font-bold">FinanceFlow</span>
          </div>
          <nav className="hidden md:flex items-center gap-4">
            <a href="#features" className="text-sm hover:text-primary transition-colors">
              Features
            </a>
            <a href="#pricing" className="text-sm hover:text-primary transition-colors">
              Pricing
            </a>
            <Link
              to="/login"
              className="px-4 py-2 rounded-md border border-border text-foreground text-sm font-medium hover:bg-secondary transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
            >
              Get Started
            </Link>
          </nav>
          <div className="md:hidden flex items-center gap-2">
            <Link
              to="/login"
              className="px-2 py-2 rounded-md text-foreground text-xs font-medium hover:bg-secondary transition-colors"
            >
              Sign In
            </Link>
            <Link
              to="/register"
              className="px-3 py-2 rounded-md bg-primary text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden py-12 sm:py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-6 sm:space-y-8">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold tracking-tight">
              Complete Finance &amp; POS System
              <br />
              <span className="text-primary">for Retail Businesses</span>
            </h1>
            <p className="text-lg sm:text-xl text-muted-foreground max-w-3xl mx-auto">
              Manage your shop, inventory, sales, and finances all in one place.
              Professional-grade tools designed for supermarkets, marts, and retail stores.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center pt-4">
              <Link
                to="/register"
                className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-lg bg-primary text-primary-foreground font-semibold hover:opacity-90 transition-opacity"
              >
                Start Free Trial
                <ChevronRight className="w-5 h-5" />
              </Link>
              <a
                href="#features"
                className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-lg border border-border text-foreground font-semibold hover:bg-secondary transition-colors"
              >
                Learn More
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-12 sm:py-20 lg:py-24 bg-card border-y border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
              Powerful Features
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Everything you need to run a successful retail business
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="space-y-4">
                <div className="flex items-center justify-center w-12 h-12 rounded-lg bg-primary/10 text-primary">
                  {feature.icon}
                </div>
                <h3 className="text-lg font-semibold">{feature.title}</h3>
                <p className="text-muted-foreground">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-12 sm:py-20 lg:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12 sm:mb-16">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Choose the plan that fits your business
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {plans.map((plan) => (
              <div
                key={plan.id}
                onMouseEnter={() => setHoveredPlan(plan.id as any)}
                onMouseLeave={() => setHoveredPlan(null)}
                className={cn(
                  "rounded-lg border transition-all duration-300",
                  plan.highlighted
                    ? "border-primary bg-primary/5 scale-105 md:scale-100 md:ring-2 md:ring-primary"
                    : "border-border bg-card",
                  hoveredPlan === plan.id && "md:scale-105"
                )}
              >
                <div className="p-8 space-y-6">
                  {plan.highlighted && (
                    <div className="inline-block px-3 py-1 rounded-full bg-primary text-primary-foreground text-xs font-semibold">
                      Most Popular
                    </div>
                  )}
                  <div>
                    <h3 className="text-2xl font-bold mb-2">{plan.name}</h3>
                    <p className="text-muted-foreground text-sm">{plan.description}</p>
                  </div>

                  <div>
                    <span className="text-4xl font-bold">{plan.price}</span>
                    <span className="text-muted-foreground ml-2">/{plan.period}</span>
                  </div>

                  <Link
                    to="/register"
                    className={cn(
                      "block w-full py-3 rounded-lg font-semibold text-center transition-colors",
                      plan.highlighted
                        ? "bg-primary text-primary-foreground hover:opacity-90"
                        : "bg-secondary text-secondary-foreground hover:bg-secondary/80"
                    )}
                  >
                    Choose Plan
                  </Link>

                  <div className="space-y-3 pt-4 border-t border-border">
                    {plan.features.map((feature, idx) => (
                      <div key={idx} className="flex items-start gap-3">
                        <Check className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-12 sm:py-20 lg:py-24 bg-primary text-primary-foreground">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold">
            Ready to Transform Your Business?
          </h2>
          <p className="text-lg opacity-90">
            Join hundreds of retail shops using FinanceFlow to grow their business
          </p>
          <Link
            to="/register"
            className="inline-flex items-center justify-center gap-2 px-8 py-3 rounded-lg bg-white dark:bg-foreground text-primary dark:text-primary font-semibold hover:bg-gray-100 dark:hover:bg-gray-200 transition-colors"
          >
            Start Your Free Trial
            <ChevronRight className="w-5 h-5" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-sm font-bold text-primary-foreground">F</span>
              </div>
              <span className="font-semibold">FinanceFlow</span>
            </div>
            <p className="text-sm text-muted-foreground">
              © 2024 FinanceFlow. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default Index;
