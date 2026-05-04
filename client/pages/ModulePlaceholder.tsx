import { ReactNode } from "react";
import { ArrowRight } from "lucide-react";

interface ModulePlaceholderProps {
  title: string;
  description: string;
  icon: ReactNode;
  features?: string[];
}

export function ModulePlaceholder({
  title,
  description,
  icon,
  features,
}: ModulePlaceholderProps) {
  return (
    <div className="page-container">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold mb-4">{title}</h1>
          <p className="text-lg text-muted-foreground">{description}</p>
        </div>

        {/* Empty State */}
        <div className="card-elevated p-12 text-center space-y-6 mb-8">
          <div className="flex justify-center">
            <div className="p-4 rounded-lg bg-primary/10 text-primary text-4xl">
              {icon}
            </div>
          </div>
          <div>
            <h2 className="text-2xl font-bold mb-2">{title} is ready</h2>
            <p className="text-muted-foreground">
              This module is being developed. Check back soon for updates!
            </p>
          </div>
        </div>

        {/* Features List */}
        {features && features.length > 0 && (
          <div className="card-elevated p-8">
            <h3 className="text-xl font-semibold mb-6">Coming Soon</h3>
            <div className="grid sm:grid-cols-2 gap-4">
              {features.map((feature, idx) => (
                <div key={idx} className="flex items-start gap-3">
                  <ArrowRight className="w-5 h-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-sm">{feature}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
