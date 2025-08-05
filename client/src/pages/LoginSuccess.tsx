import { useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Loader2 } from "lucide-react";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export default function LoginSuccess() {
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();

  // Force refresh of auth state
  const { data: user, isLoading, error } = useQuery({
    queryKey: ["/api/auth/user"],
    queryFn: async () => {
      console.log('LoginSuccess: Checking authentication...');
      const response = await fetch('/api/auth/user', {
        credentials: 'include'
      });
      
      console.log('LoginSuccess: Auth check response:', response.status);
      
      if (!response.ok) {
        console.log('LoginSuccess: Authentication failed');
        throw new Error('Not authenticated');
      }
      
      const userData = await response.json();
      console.log('LoginSuccess: User authenticated successfully:', userData);
      return userData;
    },
    retry: 3,
    retryDelay: 1000,
  });

  useEffect(() => {
    if (user) {
      // Invalidate all queries to refresh data with new user context
      queryClient.invalidateQueries();
      
      // Redirect to dashboard after successful authentication
      setTimeout(() => {
        setLocation("/");
      }, 2000);
    }
  }, [user, setLocation, queryClient]);

  useEffect(() => {
    // If still not authenticated after 5 seconds, redirect to login
    const timeout = setTimeout(() => {
      if (!user && !isLoading) {
        setLocation("/login");
      }
    }, 5000);

    return () => clearTimeout(timeout);
  }, [user, isLoading, setLocation]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center">
              <Loader2 className="h-6 w-6 animate-spin mr-2" />
              Completing Login
            </CardTitle>
            <CardDescription>
              Finalizing your authentication and preparing your dashboard...
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center">
            <div className="space-y-2">
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div className="bg-blue-600 h-2 rounded-full animate-pulse" style={{ width: '75%' }}></div>
              </div>
              <p className="text-sm text-gray-600">This may take a few seconds</p>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center justify-center text-green-600">
              <CheckCircle className="h-6 w-6 mr-2" />
              Login Successful!
            </CardTitle>
            <CardDescription>
              Welcome back, {user.fullName || user.username}
            </CardDescription>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <p className="text-sm">
                <strong>Role:</strong> {user.role?.replace('_', ' ').toUpperCase()}
              </p>
              {user.district && (
                <p className="text-sm">
                  <strong>District:</strong> {user.district}
                </p>
              )}
            </div>
            <p className="text-sm text-gray-600">
              Redirecting to your dashboard...
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Fallback - redirect to login if no user found
  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-red-600">Authentication Error</CardTitle>
          <CardDescription>
            Unable to complete login. Redirecting to login page...
          </CardDescription>
        </CardHeader>
      </Card>
    </div>
  );
}