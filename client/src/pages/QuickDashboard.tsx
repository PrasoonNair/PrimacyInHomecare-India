import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";

export default function QuickDashboard() {
  const [, setLocation] = useLocation();
  const { user, isLoading, isAuthenticated } = useAuth();

  useEffect(() => {
    if (!isLoading) {
      if (isAuthenticated && user) {
        // Route to appropriate dashboard based on role
        console.log('User authenticated, routing to dashboard for role:', user.role);
        // Just show success for now - the App.tsx router will handle the dashboard routing
      } else {
        console.log('User not authenticated, redirecting to login');
        setLocation("/login");
      }
    }
  }, [isLoading, isAuthenticated, user, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p>Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p>Redirecting to login...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center">
        <h1 className="text-2xl font-bold mb-4">Welcome back, {user?.fullName || user?.username}!</h1>
        <p className="text-gray-600">Role: {user?.role?.replace('_', ' ').toUpperCase()}</p>
        <p className="text-sm text-gray-500 mt-2">Loading your dashboard...</p>
      </div>
    </div>
  );
}