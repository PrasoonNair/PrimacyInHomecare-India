import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Crown, Shield, Briefcase, User, Users, Mail, Plus } from "lucide-react";
import RoleBadge from "@/components/auth/role-badge";

interface RoleManagementModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const roleOptions = [
  { value: "administrator", label: "Administrator", icon: Shield },
  { value: "implementor", label: "Implementor", icon: Briefcase },
  { value: "care_team_member", label: "Care Team Member", icon: User },
  { value: "client", label: "Client", icon: User },
  { value: "family_member", label: "Family Member", icon: Users },
];

export default function RoleManagementModal({ isOpen, onClose }: RoleManagementModalProps) {
  const [email, setEmail] = useState("");
  const [selectedRole, setSelectedRole] = useState("");
  const [searchEmail, setSearchEmail] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Query existing roles for an email
  const { data: existingRoles, isLoading: rolesLoading } = useQuery({
    queryKey: ["/api/admin/user-roles", searchEmail],
    enabled: !!searchEmail && searchEmail.includes("@"),
  });

  // Grant role mutation
  const grantRoleMutation = useMutation({
    mutationFn: async (data: { email: string; role: string }) => {
      return await apiRequest("/api/admin/grant-role", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      toast({
        title: "Role Granted",
        description: "User role has been successfully granted.",
      });
      setEmail("");
      setSelectedRole("");
      queryClient.invalidateQueries({ queryKey: ["/api/admin/user-roles"] });
      onClose();
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to grant role",
        variant: "destructive",
      });
    },
  });

  // Revoke role mutation
  const revokeRoleMutation = useMutation({
    mutationFn: async (data: { email: string; role: string }) => {
      return await apiRequest("/api/admin/revoke-role", {
        method: "POST",
        body: JSON.stringify(data),
      });
    },
    onSuccess: () => {
      toast({
        title: "Role Revoked",
        description: "User role has been successfully revoked.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/user-roles"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message || "Failed to revoke role",
        variant: "destructive",
      });
    },
  });

  const handleGrantRole = () => {
    if (!email || !selectedRole) {
      toast({
        title: "Missing Information",
        description: "Please enter an email and select a role.",
        variant: "destructive",
      });
      return;
    }

    grantRoleMutation.mutate({ email, role: selectedRole });
  };

  const handleRevokeRole = (userEmail: string, role: string) => {
    revokeRoleMutation.mutate({ email: userEmail, role });
  };

  const handleSearchEmail = () => {
    if (email && email.includes("@")) {
      setSearchEmail(email);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Crown className="w-5 h-5 text-purple-600" />
            Multi-Role Access Management
          </DialogTitle>
          <DialogDescription>
            Grant multiple roles to the same email address. Users can switch between roles after login.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Grant New Role Section */}
          <div className="border rounded-lg p-4 space-y-4">
            <h3 className="font-semibold flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Grant New Role
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <div className="flex gap-2">
                  <Input
                    id="email"
                    type="email"
                    placeholder="user@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    data-testid="input-role-email"
                  />
                  <Button
                    variant="outline"
                    onClick={handleSearchEmail}
                    data-testid="button-search-roles"
                  >
                    <Mail className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="role">Role to Grant</Label>
                <Select value={selectedRole} onValueChange={setSelectedRole}>
                  <SelectTrigger data-testid="select-role">
                    <SelectValue placeholder="Select a role" />
                  </SelectTrigger>
                  <SelectContent>
                    {roleOptions.map((role) => {
                      const Icon = role.icon;
                      return (
                        <SelectItem key={role.value} value={role.value}>
                          <div className="flex items-center gap-2">
                            <Icon className="w-4 h-4" />
                            {role.label}
                          </div>
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <Button
              onClick={handleGrantRole}
              disabled={grantRoleMutation.isPending || !email || !selectedRole}
              className="w-full"
              data-testid="button-grant-role"
            >
              {grantRoleMutation.isPending ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Granting Role...
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 mr-2" />
                  Grant Role
                </>
              )}
            </Button>
          </div>

          {/* Existing Roles Section */}
          {searchEmail && (
            <div className="border rounded-lg p-4 space-y-4">
              <h3 className="font-semibold">Existing Roles for {searchEmail}</h3>
              
              {rolesLoading ? (
                <div className="flex items-center justify-center py-4">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary" />
                </div>
              ) : existingRoles && existingRoles.length > 0 ? (
                <div className="space-y-2">
                  {existingRoles.map((userRole: any, index: number) => (
                    <div
                      key={index}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                    >
                      <div className="flex items-center gap-3">
                        <RoleBadge role={userRole.role} />
                        <div className="text-sm">
                          <p className="font-medium">{userRole.firstName} {userRole.lastName}</p>
                          <p className="text-gray-500">
                            Granted {new Date(userRole.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleRevokeRole(searchEmail, userRole.role)}
                        disabled={revokeRoleMutation.isPending}
                        className="text-red-600 hover:text-red-700"
                        data-testid={`button-revoke-${userRole.role}`}
                      >
                        Revoke
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-gray-500 text-center py-4">
                  No existing roles found for this email address
                </p>
              )}
            </div>
          )}
        </div>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} data-testid="button-close-modal">
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}