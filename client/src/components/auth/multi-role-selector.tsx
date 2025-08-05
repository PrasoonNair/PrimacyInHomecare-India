import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Crown, Shield, Briefcase, User, Users, ArrowRight } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import RoleBadge from "./role-badge";

interface MultiRoleSelectorProps {
  userEmail: string;
  onRoleSelect: (role: string) => void;
}

export default function MultiRoleSelector({ userEmail, onRoleSelect }: MultiRoleSelectorProps) {
  const [selectedRole, setSelectedRole] = useState<string | null>(null);

  // Fetch all roles for this email
  const { data: userRoles, isLoading } = useQuery({
    queryKey: ["/api/admin/user-roles", userEmail],
    enabled: !!userEmail,
  });

  const handleRoleSelect = (role: string) => {
    setSelectedRole(role);
    onRoleSelect(role);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4" />
          <p className="text-gray-600">Loading your available roles...</p>
        </div>
      </div>
    );
  }

  if (!userRoles || !Array.isArray(userRoles) || userRoles.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <CardTitle>No Roles Available</CardTitle>
          </CardHeader>
          <CardContent className="text-center">
            <p className="text-gray-600 mb-4">
              No roles have been assigned to {userEmail}. Please contact your administrator.
            </p>
            <Button onClick={() => window.location.href = '/'}>
              Return to Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (Array.isArray(userRoles) && userRoles.length === 1) {
    // Auto-select if only one role
    const role = userRoles[0].role;
    handleRoleSelect(role);
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50 flex items-center justify-center p-4">
      <div className="w-full max-w-4xl">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Choose Your Role
          </h1>
          <p className="text-gray-600">
            You have multiple roles available. Please select how you'd like to access the system.
          </p>
          <Badge variant="outline" className="mt-2">
            {userEmail}
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {(Array.isArray(userRoles) ? userRoles : []).map((userRole: any) => (
            <Card
              key={userRole.id}
              className={`cursor-pointer transition-all duration-200 hover:shadow-lg border-2 ${
                selectedRole === userRole.role 
                  ? 'border-primary-500 ring-2 ring-primary-200' 
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => handleRoleSelect(userRole.role)}
              data-testid={`role-select-${userRole.role}`}
            >
              <CardHeader className="text-center pb-4">
                <div className="inline-flex items-center justify-center mb-4">
                  <RoleBadge role={userRole.role} size="lg" />
                </div>
                <CardTitle className="text-lg">
                  {userRole.firstName} {userRole.lastName}
                </CardTitle>
                {userRole.grantedBy && (
                  <p className="text-sm text-gray-500">
                    Granted by Super Admin
                  </p>
                )}
              </CardHeader>
              
              <CardContent className="pt-0">
                <div className="text-center">
                  <p className="text-sm text-gray-600 mb-4">
                    Access level: {userRole.role.replace('_', ' ').toUpperCase()}
                  </p>
                  
                  <Button
                    className="w-full"
                    disabled={selectedRole === userRole.role}
                    data-testid={`select-role-${userRole.role}`}
                  >
                    {selectedRole === userRole.role ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        Accessing...
                      </>
                    ) : (
                      <>
                        Continue as {userRole.role.replace('_', ' ')}
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}