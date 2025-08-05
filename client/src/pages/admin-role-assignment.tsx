import { useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Shield, User } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

export default function AdminRoleAssignment() {
  const { user, isLoading } = useAuth();
  const { toast } = useToast();

  const assignAdminRoleMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("/api/admin/assign-role", "POST", {
        role: "administrator"
      });
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Admin role assigned successfully. Please refresh the page.",
      });
      // Refresh the page to update user context
      setTimeout(() => {
        window.location.reload();
      }, 1000);
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to assign admin role",
        variant: "destructive",
      });
    },
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mb-4">
            <Shield className="w-6 h-6 text-blue-600" />
          </div>
          <CardTitle>Admin Access Required</CardTitle>
        </CardHeader>
        <CardContent className="text-center space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
              <User className="w-4 h-4" />
              <span>Current User: {user?.email}</span>
            </div>
            <p className="text-sm text-gray-500">
              You need administrator privileges to access the Super Admin dashboard.
            </p>
          </div>
          
          <Button
            onClick={() => assignAdminRoleMutation.mutate()}
            disabled={assignAdminRoleMutation.isPending}
            className="w-full bg-primary-500 text-white hover:bg-primary-600"
            data-testid="button-assign-admin-role"
          >
            {assignAdminRoleMutation.isPending ? "Assigning Role..." : "Grant Admin Access"}
          </Button>
          
          <p className="text-xs text-gray-400">
            This will assign administrator privileges to your account.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}