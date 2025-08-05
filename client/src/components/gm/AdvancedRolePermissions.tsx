import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { 
  Shield, 
  Settings, 
  Users, 
  Eye, 
  Edit, 
  Trash2, 
  Clock, 
  AlertTriangle,
  CheckCircle,
  Lock,
  Unlock,
  UserCheck,
  FileText,
  DollarSign,
  Calendar
} from "lucide-react";

const rolePermissionSchema = z.object({
  userId: z.string().min(1, "User is required"),
  districtId: z.string().min(1, "District is required"),
  role: z.enum(["administrator", "implementor", "care_team_member", "hr", "finance"]),
  accessLevel: z.enum(["read", "write", "admin", "owner"]),
  canCreateReferrals: z.boolean().default(false),
  canAssignStaff: z.boolean().default(false),
  canViewReports: z.boolean().default(true),
  canManageUsers: z.boolean().default(false),
  canAccessFinancials: z.boolean().default(false),
  canModifySettings: z.boolean().default(false),
  dataAccessScope: z.enum(["own", "team", "district", "all"]),
  temporaryAccess: z.boolean().default(false),
  accessEndDate: z.string().optional(),
});

type RolePermissionForm = z.infer<typeof rolePermissionSchema>;

const ACCESS_LEVELS = {
  read: { label: "Read Only", description: "View data and reports", color: "blue" },
  write: { label: "Read & Write", description: "Create and modify records", color: "green" },
  admin: { label: "Administrator", description: "Full district administration", color: "purple" },
  owner: { label: "District Owner", description: "Complete control and ownership", color: "red" },
};

const DATA_SCOPES = {
  own: { label: "Own Data", description: "Access only own records" },
  team: { label: "Team Data", description: "Access team member records" },
  district: { label: "District Data", description: "Access all district records" },
  all: { label: "All Data", description: "Access all system records" },
};

const PERMISSION_GROUPS = {
  operational: {
    label: "Operational Permissions",
    icon: <Users className="w-4 h-4" />,
    permissions: ["canCreateReferrals", "canAssignStaff"]
  },
  reporting: {
    label: "Reporting & Analytics",
    icon: <FileText className="w-4 h-4" />,
    permissions: ["canViewReports"]
  },
  management: {
    label: "Management Controls",
    icon: <Shield className="w-4 h-4" />,
    permissions: ["canManageUsers", "canModifySettings"]
  },
  financial: {
    label: "Financial Access",
    icon: <DollarSign className="w-4 h-4" />,
    permissions: ["canAccessFinancials"]
  }
};

export default function AdvancedRolePermissions() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<RolePermissionForm>({
    resolver: zodResolver(rolePermissionSchema),
    defaultValues: {
      userId: "",
      districtId: "",
      role: "administrator",
      accessLevel: "read",
      canCreateReferrals: false,
      canAssignStaff: false,
      canViewReports: true,
      canManageUsers: false,
      canAccessFinancials: false,
      canModifySettings: false,
      dataAccessScope: "own",
      temporaryAccess: false,
    },
  });

  // Fetch districts
  const { data: districts = [] } = useQuery<any[]>({
    queryKey: ["/api/admin/districts"],
    retry: false,
  });

  // Fetch users
  const { data: users = [] } = useQuery<any[]>({
    queryKey: ["/api/admin/users"],
    retry: false,
  });

  // Fetch district permissions
  const { data: permissions = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/district-permissions"],
    retry: false,
  });

  // Create permission mutation
  const createPermissionMutation = useMutation({
    mutationFn: async (data: RolePermissionForm) => {
      return apiRequest("/api/admin/district-permissions", "POST", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Role permissions assigned successfully",
      });
      setIsCreateDialogOpen(false);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/admin/district-permissions"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to assign permissions",
        variant: "destructive",
      });
    },
  });

  // Revoke permission mutation
  const revokePermissionMutation = useMutation({
    mutationFn: async (permissionId: string) => {
      return apiRequest(`/api/admin/district-permissions/${permissionId}`, "DELETE");
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Permission revoked successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/district-permissions"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to revoke permission",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: RolePermissionForm) => {
    createPermissionMutation.mutate(data);
  };

  const getAccessLevelColor = (level: string) => {
    const colors = {
      read: "bg-blue-100 text-blue-800",
      write: "bg-green-100 text-green-800",
      admin: "bg-purple-100 text-purple-800",
      owner: "bg-red-100 text-red-800",
    };
    return colors[level as keyof typeof colors] || "bg-gray-100 text-gray-800";
  };

  const getPermissionIcon = (permission: string, enabled: boolean) => {
    if (enabled) {
      return <CheckCircle className="w-4 h-4 text-green-500" />;
    }
    return <Lock className="w-4 h-4 text-gray-400" />;
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center">
            <Shield className="w-5 h-5 mr-2 text-purple-500" />
            Advanced Role Permissions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="col-span-full">
      <CardHeader>
        <CardTitle className="text-lg flex items-center justify-between">
          <div className="flex items-center">
            <Shield className="w-5 h-5 mr-2 text-purple-500" />
            Advanced Role Permissions
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" data-testid="button-create-permission">
                <UserCheck className="w-4 h-4 mr-2" />
                Assign Permissions
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
              <DialogHeader>
                <DialogTitle>Assign District Permissions</DialogTitle>
                <DialogDescription>
                  Configure detailed role-based access controls for users within specific districts.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                  <Tabs defaultValue="basic" className="w-full">
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="basic">Basic Info</TabsTrigger>
                      <TabsTrigger value="permissions">Permissions</TabsTrigger>
                      <TabsTrigger value="advanced">Advanced</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="basic" className="space-y-4">
                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="userId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>User</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-user">
                                    <SelectValue placeholder="Select user" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {users.map((user: any) => (
                                    <SelectItem key={user.id} value={user.id}>
                                      {user.firstName} {user.lastName} ({user.email})
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="districtId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>District</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-district">
                                    <SelectValue placeholder="Select district" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {districts.map((district: any) => (
                                    <SelectItem key={district.id} value={district.id}>
                                      {district.name} ({district.code})
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="role"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Role</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-role">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="administrator">Administrator</SelectItem>
                                  <SelectItem value="implementor">Implementor</SelectItem>
                                  <SelectItem value="care_team_member">Care Team Member</SelectItem>
                                  <SelectItem value="hr">HR Staff</SelectItem>
                                  <SelectItem value="finance">Finance Staff</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="accessLevel"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Access Level</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid="select-access-level">
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {Object.entries(ACCESS_LEVELS).map(([value, config]) => (
                                    <SelectItem key={value} value={value}>
                                      <div>
                                        <div className="font-medium">{config.label}</div>
                                        <div className="text-xs text-gray-500">{config.description}</div>
                                      </div>
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>
                    </TabsContent>

                    <TabsContent value="permissions" className="space-y-4">
                      <div className="space-y-4">
                        {Object.entries(PERMISSION_GROUPS).map(([key, group]) => (
                          <div key={key} className="space-y-3">
                            <div className="flex items-center space-x-2">
                              {group.icon}
                              <h4 className="font-medium">{group.label}</h4>
                            </div>
                            <div className="pl-6 space-y-2">
                              {group.permissions.map((permission) => (
                                <FormField
                                  key={permission}
                                  control={form.control}
                                  name={permission as any}
                                  render={({ field }) => (
                                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                                      <div className="space-y-0.5">
                                        <FormLabel className="text-base">
                                          {permission.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                                        </FormLabel>
                                        <FormDescription>
                                          {getPermissionDescription(permission)}
                                        </FormDescription>
                                      </div>
                                      <FormControl>
                                        <Switch
                                          checked={field.value}
                                          onCheckedChange={field.onChange}
                                          data-testid={`switch-${permission}`}
                                        />
                                      </FormControl>
                                    </FormItem>
                                  )}
                                />
                              ))}
                            </div>
                            {key !== "financial" && <Separator />}
                          </div>
                        ))}
                      </div>
                    </TabsContent>

                    <TabsContent value="advanced" className="space-y-4">
                      <FormField
                        control={form.control}
                        name="dataAccessScope"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Data Access Scope</FormLabel>
                            <Select onValueChange={field.onChange} value={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid="select-data-scope">
                                  <SelectValue />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {Object.entries(DATA_SCOPES).map(([value, config]) => (
                                  <SelectItem key={value} value={value}>
                                    <div>
                                      <div className="font-medium">{config.label}</div>
                                      <div className="text-xs text-gray-500">{config.description}</div>
                                    </div>
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name="temporaryAccess"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">Temporary Access</FormLabel>
                              <FormDescription>
                                Set an expiration date for this permission assignment
                              </FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                                data-testid="switch-temporary-access"
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      {form.watch("temporaryAccess") && (
                        <FormField
                          control={form.control}
                          name="accessEndDate"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Access End Date</FormLabel>
                              <FormControl>
                                <Input 
                                  type="datetime-local" 
                                  {...field} 
                                  data-testid="input-end-date"
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}
                    </TabsContent>
                  </Tabs>

                  <div className="flex justify-end space-x-2 pt-4">
                    <Button 
                      type="button" 
                      variant="outline" 
                      onClick={() => setIsCreateDialogOpen(false)}
                      data-testid="button-cancel"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={createPermissionMutation.isPending}
                      data-testid="button-submit-permission"
                    >
                      {createPermissionMutation.isPending ? "Assigning..." : "Assign Permissions"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </CardTitle>
        <CardDescription>
          Configure granular role-based access controls for district operations
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {permissions.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Shield className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No permissions configured yet</p>
              <p className="text-sm">Assign your first role-based permission to get started</p>
            </div>
          ) : (
            permissions.map((permission: any, index: number) => (
              <div 
                key={permission.id || index} 
                className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
                data-testid={`permission-card-${index}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-3 mb-2">
                      <h4 className="font-medium text-gray-900">
                        {permission.user?.firstName} {permission.user?.lastName}
                      </h4>
                      <Badge variant="outline">{permission.role}</Badge>
                      <Badge className={getAccessLevelColor(permission.accessLevel)}>
                        {ACCESS_LEVELS[permission.accessLevel as keyof typeof ACCESS_LEVELS]?.label}
                      </Badge>
                      {permission.temporaryAccess && (
                        <Badge variant="outline" className="text-orange-600">
                          <Clock className="w-3 h-3 mr-1" />
                          Temporary
                        </Badge>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-4 text-sm text-gray-600 mb-3">
                      <span>{permission.district?.name}</span>
                      <span>•</span>
                      <span>Scope: {DATA_SCOPES[permission.dataAccessScope as keyof typeof DATA_SCOPES]?.label}</span>
                      {permission.accessEndDate && (
                        <>
                          <span>•</span>
                          <span>Expires: {new Date(permission.accessEndDate).toLocaleDateString()}</span>
                        </>
                      )}
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {Object.entries(PERMISSION_GROUPS).flatMap(([_, group]) => 
                        group.permissions.map(perm => (
                          <div key={perm} className="flex items-center space-x-1">
                            {getPermissionIcon(perm, permission[perm])}
                            <span className={`text-xs ${permission[perm] ? 'text-green-600' : 'text-gray-400'}`}>
                              {perm.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => setSelectedUser(permission)}
                      data-testid={`button-view-permission-${index}`}
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      onClick={() => revokePermissionMutation.mutate(permission.id)}
                      data-testid={`button-revoke-permission-${index}`}
                      disabled={revokePermissionMutation.isPending}
                    >
                      <Trash2 className="w-4 h-4 text-red-500" />
                    </Button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {permissions.length > 0 && (
          <div className="mt-6 p-4 bg-purple-50 rounded-lg">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
              <div>
                <span className="font-medium text-purple-700">Total Permissions: </span>
                <span className="text-purple-600">{permissions.length}</span>
              </div>
              <div>
                <span className="font-medium text-purple-700">Active: </span>
                <span className="text-purple-600">
                  {permissions.filter((p: any) => p.isActive).length}
                </span>
              </div>
              <div>
                <span className="font-medium text-purple-700">Temporary: </span>
                <span className="text-purple-600">
                  {permissions.filter((p: any) => p.temporaryAccess).length}
                </span>
              </div>
              <div>
                <span className="font-medium text-purple-700">Admin Level: </span>
                <span className="text-purple-600">
                  {permissions.filter((p: any) => p.accessLevel === 'admin' || p.accessLevel === 'owner').length}
                </span>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

function getPermissionDescription(permission: string): string {
  const descriptions = {
    canCreateReferrals: "Create new client referrals and assignments",
    canAssignStaff: "Assign care team members to clients",
    canViewReports: "Access reports and analytics data",
    canManageUsers: "Add, edit, and manage user accounts",
    canAccessFinancials: "View financial data and invoicing",
    canModifySettings: "Change district and system settings",
  };
  return descriptions[permission as keyof typeof descriptions] || "Permission description";
}