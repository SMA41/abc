import { ReactNode } from "react";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";
import { GlobalShortcuts } from "@/components/global-shortcuts";
import { useAppStore } from "@/store/app-store";

interface AppLayoutProps {
  children: ReactNode;
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <div className="flex flex-col min-h-screen bg-background">
      <Header />
      <div className="flex flex-1">
        {/* Static sidebar - fixed position below header */}
        <div className="fixed top-16 left-0 bottom-0 w-56 z-20">
          <Sidebar />
        </div>
        {/* Main content - offset by sidebar width */}
        <main className="flex-1 ml-56 overflow-y-auto">
          {children}
        </main>
      </div>
      {/* Global shortcuts available everywhere */}
      <GlobalShortcuts />
    </div>
  );
}
