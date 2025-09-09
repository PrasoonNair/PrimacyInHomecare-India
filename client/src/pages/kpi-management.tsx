import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, Edit2, Trash2, Target, TrendingUp, Users, Clock, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { Kpi, Role } from "@shared/schema";

const kpiSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  category: z.string().min(1, "Category is required"),
  unit: z.string().min(1, "Unit is required"),
  target: z.number().min(0, "Target must be non-negative"),
  frequency: z.enum(["daily", "weekly", "monthly", "quarterly", "yearly"]),
  isHigherBetter: z.boolean(),
  thresholds: z.object({
    critical: z.number(),
    warning: z.number(),
    good: z.number()
  }).optional()
});

const roleAssignmentSchema = z.object({
  roleId: z.string().min(1, "Role is required"),
  weight: z.number().min(0).max(100, "Weight must be between 0 and 100"),
  isRequired: z.boolean()
});

export default function KpiManagement() {
  const [selectedKpi, setSelectedKpi] = useState<Kpi | null>(null);
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showRoleAssignDialog, setShowRoleAssignDialog] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Queries
  const { data: kpis = [], isLoading: kpisLoading } = useQuery({
    queryKey: ['/api/kpis'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/kpis');
      return response.json();
    }
  });

  const { data: roles = [] } = useQuery({
    queryKey: ['/api/roles'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/roles');
      return response.json();
    }
  });

  const { data: auditLog = [] } = useQuery({
    queryKey: ['/api/kpi-audit'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/kpi-audit');
      return response.json();
    }
  });

  // Initialize default KPIs mutation
  const initializeDefaultKpisMutation = useMutation({
    mutationFn: async () => {
      const response = await apiRequest('POST', '/api/kpis/initialize-defaults');
      return response.json();
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/kpis'] });
      queryClient.invalidateQueries({ queryKey: ['/api/kpi-audit'] });
      toast({
        title: "Success",
        description: `Initialized ${data.kpisCreated} KPIs with ${data.roleAssignments} role assignments`
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to initialize default KPIs",
        variant: "destructive"
      });
    }
  });

  // Mutations
  const createKpiMutation = useMutation({
    mutationFn: async (data: z.infer<typeof kpiSchema>) => {
      const response = await apiRequest('POST', '/api/kpis', data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/kpis'] });
      setShowCreateDialog(false);
      toast({
        title: "Success",
        description: "KPI created successfully"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to create KPI",
        variant: "destructive"
      });
    }
  });

  const updateKpiMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: z.infer<typeof kpiSchema> }) => {
      const response = await apiRequest('PUT', `/api/kpis/${id}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/kpis'] });
      toast({
        title: "Success",
        description: "KPI updated successfully"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to update KPI",
        variant: "destructive"
      });
    }
  });

  const deleteKpiMutation = useMutation({
    mutationFn: async (id: string) => {
      const response = await apiRequest('DELETE', `/api/kpis/${id}`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/kpis'] });
      toast({
        title: "Success",
        description: "KPI deleted successfully"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to delete KPI",
        variant: "destructive"
      });
    }
  });

  const assignKpiMutation = useMutation({
    mutationFn: async ({ roleId, kpiId, data }: { 
      roleId: string; 
      kpiId: string; 
      data: z.infer<typeof roleAssignmentSchema> 
    }) => {
      const response = await apiRequest('POST', `/api/roles/${roleId}/kpis/${kpiId}`, data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/kpis'] });
      setShowRoleAssignDialog(false);
      toast({
        title: "Success",
        description: "KPI assigned to role successfully"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to assign KPI",
        variant: "destructive"
      });
    }
  });

  // Forms
  const createForm = useForm<z.infer<typeof kpiSchema>>({
    resolver: zodResolver(kpiSchema),
    defaultValues: {
      name: "",
      description: "",
      category: "productivity",
      unit: "%",
      target: 0,
      frequency: "monthly",
      isHigherBetter: true
    }
  });

  const editForm = useForm<z.infer<typeof kpiSchema>>({
    resolver: zodResolver(kpiSchema)
  });

  const roleAssignForm = useForm<z.infer<typeof roleAssignmentSchema>>({
    resolver: zodResolver(roleAssignmentSchema),
    defaultValues: {
      weight: 100,
      isRequired: false
    }
  });

  // Filtered KPIs
  const filteredKpis = (kpis as Kpi[]).filter((kpi: Kpi) => 
    selectedCategory === "all" || kpi.category === selectedCategory
  );

  const categories = Array.from(new Set((kpis as Kpi[]).map((kpi: Kpi) => kpi.category)));

  const handleCreateKpi = (data: z.infer<typeof kpiSchema>) => {
    createKpiMutation.mutate(data);
  };

  const handleUpdateKpi = (data: z.infer<typeof kpiSchema>) => {
    if (selectedKpi) {
      updateKpiMutation.mutate({ id: selectedKpi.id, data });
    }
  };

  const handleAssignKpi = (data: z.infer<typeof roleAssignmentSchema>) => {
    if (selectedKpi) {
      assignKpiMutation.mutate({
        roleId: data.roleId,
        kpiId: selectedKpi.id,
        data
      });
    }
  };

  const getStatusColor = (isActive: boolean) => {
    return isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800";
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "productivity": return <TrendingUp className="w-4 h-4" />;
      case "quality": return <Target className="w-4 h-4" />;
      case "efficiency": return <Clock className="w-4 h-4" />;
      case "engagement": return <Users className="w-4 h-4" />;
      default: return <AlertTriangle className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">KPI Management</h1>
          <p className="text-muted-foreground">Manage Key Performance Indicators across all roles</p>
        </div>
        <div className="flex space-x-2">
          <Button 
            variant="outline"
            onClick={() => initializeDefaultKpisMutation.mutate()}
            disabled={initializeDefaultKpisMutation.isPending}
            data-testid="button-initialize-default-kpis"
          >
            <Target className="w-4 h-4 mr-2" />
            {initializeDefaultKpisMutation.isPending ? 'Initializing...' : 'Initialize Default KPIs'}
          </Button>
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button data-testid="button-create-kpi">
                <Plus className="w-4 h-4 mr-2" />
                Create KPI
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle>Create New KPI</DialogTitle>
              </DialogHeader>
              <Form {...createForm}>
                <form onSubmit={createForm.handleSubmit(handleCreateKpi)} className="space-y-4">
                  <FormField
                    control={createForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>KPI Name</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Client Satisfaction Rate" {...field} data-testid="input-kpi-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={createForm.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Describe what this KPI measures..." {...field} data-testid="input-kpi-description" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={createForm.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-kpi-category">
                                <SelectValue placeholder="Select category" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="productivity">Productivity</SelectItem>
                              <SelectItem value="quality">Quality</SelectItem>
                              <SelectItem value="efficiency">Efficiency</SelectItem>
                              <SelectItem value="engagement">Engagement</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={createForm.control}
                      name="unit"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Unit</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., %, number, hours" {...field} data-testid="input-kpi-unit" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={createForm.control}
                      name="target"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Target Value</FormLabel>
                          <FormControl>
                            <Input 
                              type="number" 
                              placeholder="e.g., 95" 
                              {...field} 
                              onChange={e => field.onChange(Number(e.target.value))}
                              data-testid="input-kpi-target"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={createForm.control}
                      name="frequency"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Frequency</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-kpi-frequency">
                                <SelectValue placeholder="Select frequency" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="daily">Daily</SelectItem>
                              <SelectItem value="weekly">Weekly</SelectItem>
                              <SelectItem value="monthly">Monthly</SelectItem>
                              <SelectItem value="quarterly">Quarterly</SelectItem>
                              <SelectItem value="yearly">Yearly</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="flex justify-end space-x-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowCreateDialog(false)}
                      data-testid="button-cancel-create"
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={createKpiMutation.isPending}
                      data-testid="button-submit-create"
                    >
                      {createKpiMutation.isPending ? "Creating..." : "Create KPI"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs defaultValue="kpis" className="space-y-4">
        <TabsList>
          <TabsTrigger value="kpis" data-testid="tab-kpis">KPIs</TabsTrigger>
          <TabsTrigger value="assignments" data-testid="tab-assignments">Role Assignments</TabsTrigger>
          <TabsTrigger value="tracking" data-testid="tab-tracking">Performance Tracking</TabsTrigger>
          <TabsTrigger value="audit" data-testid="tab-audit">Audit Log</TabsTrigger>
        </TabsList>

        <TabsContent value="kpis" className="space-y-4">
          <div className="flex items-center space-x-4">
            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-48" data-testid="select-category-filter">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories.map((category: string) => (
                  <SelectItem key={category} value={category}>
                    {category.charAt(0).toUpperCase() + category.slice(1)}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {kpisLoading ? (
            <div className="flex items-center justify-center h-32">
              <div className="text-muted-foreground">Loading KPIs...</div>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {filteredKpis.map((kpi: Kpi) => (
                <Card key={kpi.id} className="hover:shadow-md transition-shadow" data-testid={`card-kpi-${kpi.id}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        {getCategoryIcon(kpi.category)}
                        <CardTitle className="text-lg">{kpi.name}</CardTitle>
                      </div>
                      <Badge className={getStatusColor(kpi.isActive)} data-testid={`badge-status-${kpi.id}`}>
                        {kpi.isActive ? "Active" : "Inactive"}
                      </Badge>
                    </div>
                    {kpi.description && (
                      <p className="text-sm text-muted-foreground">{kpi.description}</p>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Category:</span>
                        <Badge variant="outline" data-testid={`badge-category-${kpi.id}`}>
                          {kpi.category}
                        </Badge>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Target:</span>
                        <span data-testid={`text-target-${kpi.id}`}>{kpi.target}{kpi.unit}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span>Frequency:</span>
                        <span data-testid={`text-frequency-${kpi.id}`}>{kpi.frequency}</span>
                      </div>
                    </div>
                    <div className="flex space-x-2 mt-4">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => {
                          setSelectedKpi(kpi);
                          setShowRoleAssignDialog(true);
                        }}
                        data-testid={`button-assign-${kpi.id}`}
                      >
                        <Users className="w-4 h-4 mr-1" />
                        Assign
                      </Button>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => setSelectedKpi(kpi)}
                        data-testid={`button-edit-${kpi.id}`}
                      >
                        <Edit2 className="w-4 h-4 mr-1" />
                        Edit
                      </Button>
                      <Button 
                        size="sm" 
                        variant="destructive"
                        onClick={() => deleteKpiMutation.mutate(kpi.id)}
                        disabled={deleteKpiMutation.isPending}
                        data-testid={`button-delete-${kpi.id}`}
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="assignments" className="space-y-4">
          <div className="text-center py-8">
            <p className="text-muted-foreground">Role assignment functionality will be displayed here</p>
          </div>
        </TabsContent>

        <TabsContent value="tracking" className="space-y-4">
          <div className="text-center py-8">
            <p className="text-muted-foreground">Performance tracking data will be displayed here</p>
          </div>
        </TabsContent>

        <TabsContent value="audit" className="space-y-4">
          <div className="space-y-4">
            {auditLog.length === 0 ? (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No audit log entries found</p>
              </div>
            ) : (
              <div className="space-y-2">
                {auditLog.map((entry: any) => (
                  <Card key={entry.id} data-testid={`audit-entry-${entry.id}`}>
                    <CardContent className="py-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="font-medium">{entry.action}</span>
                          <span className="text-muted-foreground ml-2">{entry.details}</span>
                        </div>
                        <span className="text-sm text-muted-foreground">
                          {new Date(entry.timestamp).toLocaleString()}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Role Assignment Dialog */}
      <Dialog open={showRoleAssignDialog} onOpenChange={setShowRoleAssignDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Assign KPI to Role</DialogTitle>
          </DialogHeader>
          <Form {...roleAssignForm}>
            <form onSubmit={roleAssignForm.handleSubmit(handleAssignKpi)} className="space-y-4">
              <FormField
                control={roleAssignForm.control}
                name="roleId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Role</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-role">
                          <SelectValue placeholder="Select a role" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {roles.map((role: Role) => (
                          <SelectItem key={role.id} value={role.id}>
                            {role.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={roleAssignForm.control}
                name="weight"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Weight (%)</FormLabel>
                    <FormControl>
                      <Input 
                        type="number" 
                        min="0" 
                        max="100" 
                        placeholder="e.g., 25" 
                        {...field} 
                        onChange={e => field.onChange(Number(e.target.value))}
                        data-testid="input-weight"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setShowRoleAssignDialog(false)}
                  data-testid="button-cancel-assign"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={assignKpiMutation.isPending}
                  data-testid="button-submit-assign"
                >
                  {assignKpiMutation.isPending ? "Assigning..." : "Assign KPI"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}