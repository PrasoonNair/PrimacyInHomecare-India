import { ReactNode } from "react";
import { useMobileDetect } from "@/hooks/useMobileDetect";
import MobileHeader from "./MobileHeader";
import BottomNavigation from "./BottomNavigation";
import Header from "@/components/layout/Header";
import Sidebar from "@/components/layout/Sidebar";
import { cn } from "@/lib/utils";

interface ResponsiveLayoutProps {
  children: ReactNode;
  className?: string;
  showSidebar?: boolean;
  showHeader?: boolean;
}

export default function ResponsiveLayout({
  children,
  className,
  showSidebar = true,
  showHeader = true
}: ResponsiveLayoutProps) {
  const { isMobile, isTablet } = useMobileDetect();
  
  // Mobile layout
  if (isMobile) {
    return (
      <div className="min-h-screen bg-gray-50">
        {showHeader && <MobileHeader />}
        <main className={cn(
          "pb-20", // Space for bottom navigation
          className
        )}>
          {children}
        </main>
        <BottomNavigation />
      </div>
    );
  }
  
  // Tablet layout
  if (isTablet) {
    return (
      <div className="flex min-h-screen bg-gray-50">
        {showSidebar && (
          <aside className="w-64 bg-white border-r border-gray-200">
            <Sidebar />
          </aside>
        )}
        <div className="flex-1">
          {showHeader && <Header />}
          <main className={cn("p-4", className)}>
            {children}
          </main>
        </div>
      </div>
    );
  }
  
  // Desktop layout
  return (
    <div className="flex min-h-screen bg-gray-50">
      {showSidebar && (
        <aside className="w-64 bg-white border-r border-gray-200">
          <Sidebar />
        </aside>
      )}
      <div className="flex-1">
        {showHeader && <Header />}
        <main className={cn("p-6", className)}>
          {children}
        </main>
      </div>
    </div>
  );
}