import { ReactNode } from "react";
import Header from "./header";
import MobileNav from "./mobile-nav";
import { cn } from "@/lib/utils";

interface DashboardLayoutProps {
  children: ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl" | "full";
}

export default function DashboardLayout({ 
  children, 
  className,
  title,
  subtitle,
  maxWidth = "full"
}: DashboardLayoutProps) {
  const maxWidthClasses = {
    sm: "max-w-2xl",
    md: "max-w-4xl", 
    lg: "max-w-6xl",
    xl: "max-w-7xl",
    "2xl": "max-w-8xl",
    full: "max-w-full"
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <Header />
      
      <main className={cn(
        "mx-auto px-4 sm:px-6 lg:px-8 py-6",
        maxWidthClasses[maxWidth],
        className
      )}>
        {(title || subtitle) && (
          <div className="mb-8">
            {title && (
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                {title}
              </h1>
            )}
            {subtitle && (
              <p className="text-gray-600 dark:text-gray-400 mt-1">
                {subtitle}
              </p>
            )}
          </div>
        )}
        
        {children}
      </main>

      <MobileNav />
    </div>
  );
}