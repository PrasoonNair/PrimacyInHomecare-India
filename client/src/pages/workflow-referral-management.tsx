import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { Users, Clock, FileText, CheckCircle, AlertCircle, UserCheck } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";

const assignReferralSchema = z.object({
  referralId: z.string().min(1, "Referral ID is required"),
  implementorId: z.string().min(1, "Implementor is required")
});

const createReferralSchema = z.object({
  clientName: z.string().min(1, "Client name is required"),
  clientEmail: z.string().email("Valid email is required"),
  clientPhone: z.string().min(10, "Valid phone number is required"),
  clientAddress: z.string().min(1, "Address is required"),
  urgencyLevel: z.enum(["low", "medium", "high"]),
  serviceType: z.string().min(1, "Service type is required"),
  medicalConditions: z.string().optional(),
  specialRequirements: z.string().optional()
});

type AssignReferralForm = z.infer<typeof assignReferralSchema>;
type CreateReferralForm = z.infer<typeof createReferralSchema>;

const statusColors = {
  "new": "bg-blue-100 text-blue-800",
  "assigned": "bg-yellow-100 text-yellow-800", 
  "assessment_in_progress": "bg-orange-100 text-orange-800",
  "assessment_completed": "bg-green-100 text-green-800",
  "package_selection": "bg-purple-100 text-purple-800",
  "service_agreement_created": "bg-indigo-100 text-indigo-800",
  "service_agreement_signed": "bg-teal-100 text-teal-800",
  "care_workers_allocated": "bg-emerald-100 text-emerald-800",
  "service_active": "bg-green-100 text-green-800",
  "completed": "bg-gray-100 text-gray-800",
  "cancelled": "bg-red-100 text-red-800"
};

const statusLabels = {
  "new": "New Referral",
  "assigned": "Assigned to Implementor",
  "assessment_in_progress": "Assessment in Progress",
  "assessment_completed": "Assessment Completed",
  "package_selection": "Package Selection",
  "service_agreement_created": "Service Agreement Created",
  "service_agreement_signed": "Service Agreement Signed",
  "care_workers_allocated": "Care Workers Allocated",
  "service_active": "Service Active",
  "completed": "Completed",
  "cancelled": "Cancelled"
};

export default function WorkflowReferralManagement() {
  const [selectedTab, setSelectedTab] = useState("overview");
  const [isAssignDialogOpen, setIsAssignDialogOpen] = useState(false);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch referrals
  const { data: referrals = [], isLoading } = useQuery({
    queryKey: ["/api/referrals"],
    retry: false,
  });

  // Fetch implementors
  const { data: implementors = [] } = useQuery({
    queryKey: ["/api/users/implementors"],
    retry: false,
  });

  // Create referral form
  const createForm = useForm<CreateReferralForm>({
    resolver: zodResolver(createReferralSchema),
    defaultValues: {
      urgencyLevel: "medium",
    }
  });

  // Assign referral form
  const assignForm = useForm<AssignReferralForm>({
    resolver: zodResolver(assignReferralSchema),
  });

  // Create referral mutation
  const createReferralMutation = useMutation({
    mutationFn: async (data: CreateReferralForm) => {
      return await apiRequest("/api/referrals", "POST", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Referral created successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/referrals"] });
      setIsCreateDialogOpen(false);
      createForm.reset();
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: error.message || "Failed to create referral",
        variant: "destructive",
      });
    },
  });

  // Assign referral mutation
  const assignReferralMutation = useMutation({
    mutationFn: async (data: AssignReferralForm) => {
      return await apiRequest("/api/admin/assign-referral", "POST", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Referral assigned successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/referrals"] });
      setIsAssignDialogOpen(false);
      assignForm.reset();
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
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
      toast({
        title: "Error",
        description: error.message || "Failed to assign referral",
        variant: "destructive",
      });
    },
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "new": return <FileText className="h-4 w-4" />;
      case "assigned": return <UserCheck className="h-4 w-4" />;
      case "assessment_in_progress": return <Clock className="h-4 w-4" />;
      case "assessment_completed": return <CheckCircle className="h-4 w-4" />;
      case "service_active": return <Users className="h-4 w-4" />;
      default: return <AlertCircle className="h-4 w-4" />;
    }
  };

  const getNextAction = (status: string) => {
    switch (status) {
      case "new": return "Assign to Implementor";
      case "assigned": return "Start Assessment";
      case "assessment_completed": return "Select Care Package";
      case "package_selection": return "Create Service Agreement";
      case "service_agreement_created": return "Sign Agreement";
      case "service_agreement_signed": return "Allocate Care Workers";
      default: return "View Details";
    }
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="grid gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const statusCounts = (Array.isArray(referrals) ? referrals : []).reduce((acc: any, referral: any) => {
    acc[referral.status] = (acc[referral.status] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="p-6 space-y-6" data-testid="workflow-referral-management">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Referral Workflow Management</h1>
          <p className="text-muted-foreground">Manage the complete referral-to-care workflow</p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-referral">Create New Referral</Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Create New Referral</DialogTitle>
              <DialogDescription>
                Start a new referral that will go through the complete workflow
              </DialogDescription>
            </DialogHeader>
            <Form {...createForm}>
              <form onSubmit={createForm.handleSubmit((data) => createReferralMutation.mutate(data))} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={createForm.control}
                    name="clientName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Client Name</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-client-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={createForm.control}
                    name="clientEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Client Email</FormLabel>
                        <FormControl>
                          <Input type="email" {...field} data-testid="input-client-email" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={createForm.control}
                    name="clientPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input {...field} data-testid="input-client-phone" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={createForm.control}
                    name="urgencyLevel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Urgency Level</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-urgency">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="low">Low</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="high">High</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={createForm.control}
                  name="clientAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Address</FormLabel>
                      <FormControl>
                        <Textarea {...field} data-testid="textarea-address" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={createForm.control}
                  name="serviceType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Service Type Required</FormLabel>
                      <FormControl>
                        <Input {...field} placeholder="e.g., Personal Care, Companionship" data-testid="input-service-type" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={createForm.control}
                  name="medicalConditions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Medical Conditions (Optional)</FormLabel>
                      <FormControl>
                        <Textarea {...field} data-testid="textarea-medical-conditions" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={createForm.control}
                  name="specialRequirements"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Special Requirements (Optional)</FormLabel>
                      <FormControl>
                        <Textarea {...field} data-testid="textarea-special-requirements" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-2">
                  <Button type="button" variant="outline" onClick={() => setIsCreateDialogOpen(false)} data-testid="button-cancel-create">
                    Cancel
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createReferralMutation.isPending}
                    data-testid="button-submit-create"
                  >
                    {createReferralMutation.isPending ? "Creating..." : "Create Referral"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Status Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        {Object.entries(statusCounts).map(([status, count]) => (
          <Card key={status}>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                {getStatusIcon(status)}
                <div>
                  <p className="text-sm text-muted-foreground">{statusLabels[status as keyof typeof statusLabels]}</p>
                  <p className="text-2xl font-bold" data-testid={`count-${status}`}>{String(count)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Referrals List */}
      <Card>
        <CardHeader>
          <CardTitle>Active Referrals</CardTitle>
          <CardDescription>Track referrals through the complete workflow</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {(Array.isArray(referrals) ? referrals : []).map((referral: any) => (
              <div key={referral.id} className="border rounded-lg p-4" data-testid={`referral-${referral.id}`}>
                <div className="flex justify-between items-start">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold" data-testid={`text-client-name-${referral.id}`}>
                        {referral.clientName}
                      </h3>
                      <Badge className={`${statusColors[referral.status as keyof typeof statusColors]} border-0`}>
                        {statusLabels[referral.status as keyof typeof statusLabels]}
                      </Badge>
                    </div>
                    
                    <p className="text-sm text-muted-foreground">
                      Service: {referral.serviceType}
                    </p>
                    
                    {referral.implementorName && (
                      <p className="text-sm text-muted-foreground">
                        Assigned to: {referral.implementorName}
                      </p>
                    )}
                    
                    <p className="text-xs text-muted-foreground">
                      Created: {new Date(referral.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  
                  <div className="flex gap-2">
                    {referral.status === "new" && (
                      <Dialog open={isAssignDialogOpen} onOpenChange={setIsAssignDialogOpen}>
                        <DialogTrigger asChild>
                          <Button 
                            size="sm" 
                            onClick={() => assignForm.setValue("referralId", referral.id)}
                            data-testid={`button-assign-${referral.id}`}
                          >
                            Assign to Implementor
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Assign Referral to Implementor</DialogTitle>
                            <DialogDescription>
                              Select an implementor to handle this referral assessment
                            </DialogDescription>
                          </DialogHeader>
                          <Form {...assignForm}>
                            <form onSubmit={assignForm.handleSubmit((data) => assignReferralMutation.mutate(data))} className="space-y-4">
                              <FormField
                                control={assignForm.control}
                                name="implementorId"
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Select Implementor</FormLabel>
                                    <Select onValueChange={field.onChange} value={field.value}>
                                      <FormControl>
                                        <SelectTrigger data-testid="select-implementor">
                                          <SelectValue placeholder="Choose an implementor" />
                                        </SelectTrigger>
                                      </FormControl>
                                      <SelectContent>
                                        {(Array.isArray(implementors) ? implementors : []).map((implementor: any) => (
                                          <SelectItem key={implementor.id} value={implementor.id}>
                                            {implementor.firstName} {implementor.lastName} - {implementor.district}
                                          </SelectItem>
                                        ))}
                                      </SelectContent>
                                    </Select>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <div className="flex justify-end gap-2">
                                <Button type="button" variant="outline" onClick={() => setIsAssignDialogOpen(false)}>
                                  Cancel
                                </Button>
                                <Button 
                                  type="submit" 
                                  disabled={assignReferralMutation.isPending}
                                  data-testid="button-submit-assign"
                                >
                                  {assignReferralMutation.isPending ? "Assigning..." : "Assign Referral"}
                                </Button>
                              </div>
                            </form>
                          </Form>
                        </DialogContent>
                      </Dialog>
                    )}
                    
                    <Button 
                      variant="outline" 
                      size="sm" 
                      data-testid={`button-view-${referral.id}`}
                    >
                      View Details
                    </Button>
                  </div>
                </div>
              </div>
            ))}
            
            {(Array.isArray(referrals) ? referrals : []).length === 0 && (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No referrals found</p>
                <p className="text-sm text-muted-foreground">Create your first referral to get started</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}