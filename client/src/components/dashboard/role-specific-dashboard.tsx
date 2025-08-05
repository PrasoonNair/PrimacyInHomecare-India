import { ReactNode, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { User } from "@shared/schema";
import { cn } from "@/lib/utils";

interface RoleSpecificDashboardProps {
  role: string;
  title: string;
  subtitle?: string;
  children: ReactNode;
  allowedRoles?: string[];
  className?: string;
  maxWidth?: "sm" | "md" | "lg" | "xl" | "2xl" | "full";
}

export default function RoleSpecificDashboard({
  role,
  title,
  subtitle,
  children,
  allowedRoles = [],
  className,
  maxWidth = "xl"
}: RoleSpecificDashboardProps) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const { toast } = useToast();

  // Check if user has required role
  const hasRequiredRole = allowedRoles.length === 0 || 
    (user && allowedRoles.includes(user.role || role));

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }

    if (!isLoading && isAuthenticated && !hasRequiredRole) {
      toast({
        title: "Access Denied",
        description: `This page is only accessible to ${allowedRoles.join(", ")} users.`,
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/";
      }, 1000);
      return;
    }
  }, [isAuthenticated, isLoading, hasRequiredRole, allowedRoles, toast]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (!hasRequiredRole) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">Access Denied</h1>
          <p className="text-gray-600">You don't have permission to view this page.</p>
        </div>
      </div>
    );
  }

  return (
    <DashboardLayout
      title={title}
      subtitle={subtitle}
      maxWidth={maxWidth}
      className={className}
    >
      {children}
    </DashboardLayout>
  );
}