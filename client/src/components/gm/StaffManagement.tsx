import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Users, Plus, Shield, MapPin, Mail, Phone } from "lucide-react";

const createAdminSchema = z.object({
  email: z.string().email("Valid email is required"),
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  phoneNumber: z.string().optional(),
  district: z.string().min(1, "District is required"),
  role: z.enum(["administrator", "implementor", "hr", "finance"], {
    required_error: "Role is required",
  }),
});

type CreateAdminForm = z.infer<typeof createAdminSchema>;

const ROLE_LABELS = {
  administrator: "Administrator",
  implementor: "Implementor",
  hr: "HR Staff",
  finance: "Finance Staff",
};

const ROLE_DESCRIPTIONS = {
  administrator: "Manages referrals and district operations",
  implementor: "Conducts assessments and care planning",
  hr: "Handles staff recruitment and training",
  finance: "Manages invoicing and financial operations",
};

export default function StaffManagement() {
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<CreateAdminForm>({
    resolver: zodResolver(createAdminSchema),
    defaultValues: {
      email: "",
      firstName: "",
      lastName: "",
      phoneNumber: "",
      district: "",
      role: "administrator",
    },
  });

  // Fetch districts for selection
  const { data: districts = [] } = useQuery({
    queryKey: ["/api/admin/districts"],
    retry: false,
  });

  // Fetch all admin staff
  const { data: adminStaff = [], isLoading } = useQuery({
    queryKey: ["/api/admin/users"],
    retry: false,
  });

  // Create admin staff mutation
  const createAdminMutation = useMutation({
    mutationFn: async (data: CreateAdminForm) => {
      return apiRequest("/api/admin/create-user-role", "POST", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Admin staff created successfully",
      });
      setIsCreateDialogOpen(false);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create admin staff",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CreateAdminForm) => {
    createAdminMutation.mutate(data);
  };

  const activeDistricts = Array.isArray(districts) ? districts.filter((d: any) => d.isActive) : [];
  const filteredStaff = Array.isArray(adminStaff) ? adminStaff.filter((user: any) => 
    ['administrator', 'implementor', 'hr', 'finance'].includes(user.role)
  ) : [];

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center">
            <Users className="w-5 h-5 mr-2 text-green-500" />
            Staff Management
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center h-32">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-green-500"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-lg flex items-center justify-between">
          <div className="flex items-center">
            <Users className="w-5 h-5 mr-2 text-green-500" />
            Staff Management
          </div>
          <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
            <DialogTrigger asChild>
              <Button size="sm" data-testid="button-create-admin">
                <Plus className="w-4 h-4 mr-2" />
                Add Staff
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Add Admin Staff</DialogTitle>
                <DialogDescription>
                  Create a new admin staff member with specific role and district assignment.
                </DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <FormField
                      control={form.control}
                      name="firstName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>First Name</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="John" 
                              {...field} 
                              data-testid="input-first-name"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="lastName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Last Name</FormLabel>
                          <FormControl>
                            <Input 
                              placeholder="Doe" 
                              {...field} 
                              data-testid="input-last-name"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="email"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email</FormLabel>
                        <FormControl>
                          <Input 
                            type="email"
                            placeholder="john.doe@example.com" 
                            {...field} 
                            data-testid="input-email"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="phoneNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number (Optional)</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="+91-9876543210" 
                            {...field} 
                            data-testid="input-phone"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="role"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Role</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-role">
                              <SelectValue placeholder="Select role" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {Object.entries(ROLE_LABELS).map(([value, label]) => (
                              <SelectItem key={value} value={value}>
                                <div>
                                  <div className="font-medium">{label}</div>
                                  <div className="text-xs text-gray-500">
                                    {ROLE_DESCRIPTIONS[value as keyof typeof ROLE_DESCRIPTIONS]}
                                  </div>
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
                    name="district"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>District</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-district">
                              <SelectValue placeholder="Select district" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {activeDistricts.map((district: any) => (
                              <SelectItem key={district.id} value={district.name}>
                                {district.name} ({district.code})
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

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
                      disabled={createAdminMutation.isPending}
                      data-testid="button-submit-admin"
                    >
                      {createAdminMutation.isPending ? "Creating..." : "Create Staff"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </CardTitle>
        <CardDescription>
          Manage administrative staff and assign roles across districts
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {filteredStaff.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Users className="w-12 h-12 mx-auto mb-3 text-gray-300" />
              <p>No admin staff created yet</p>
              <p className="text-sm">Create your first admin staff to get started</p>
            </div>
          ) : (
            filteredStaff.map((staff: any, index: number) => (
              <div 
                key={staff.id || index} 
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
                data-testid={`staff-card-${index}`}
              >
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <p className="font-medium text-gray-900">
                      {staff.firstName} {staff.lastName}
                    </p>
                    <Badge 
                      variant="outline" 
                      className={`text-xs ${
                        staff.role === 'administrator' ? 'bg-blue-50 text-blue-700' :
                        staff.role === 'implementor' ? 'bg-purple-50 text-purple-700' :
                        staff.role === 'hr' ? 'bg-green-50 text-green-700' :
                        'bg-orange-50 text-orange-700'
                      }`}
                    >
                      {ROLE_LABELS[staff.role as keyof typeof ROLE_LABELS]}
                    </Badge>
                  </div>
                  <div className="flex items-center space-x-4 mt-1">
                    <p className="text-sm text-gray-500 flex items-center">
                      <Mail className="w-3 h-3 mr-1" />
                      {staff.email}
                    </p>
                    {staff.district && (
                      <p className="text-sm text-gray-500 flex items-center">
                        <MapPin className="w-3 h-3 mr-1" />
                        {staff.district}
                      </p>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <Badge variant={staff.status === 'active' ? 'default' : 'secondary'}>
                    {staff.status || 'active'}
                  </Badge>
                  <Button variant="ghost" size="sm" data-testid={`button-edit-staff-${index}`}>
                    <Shield className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
        
        {filteredStaff.length > 0 && (
          <div className="mt-4 p-3 bg-green-50 rounded-lg">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-green-600 font-medium">
                  Total Staff: {filteredStaff.length}
                </span>
              </div>
              <div className="space-y-1">
                {Object.entries(ROLE_LABELS).map(([role, label]) => {
                  const count = filteredStaff.filter((s: any) => s.role === role).length;
                  return count > 0 ? (
                    <div key={role} className="text-green-600 text-xs">
                      {label}: {count}
                    </div>
                  ) : null;
                })}
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}