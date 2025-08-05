import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { ClipboardList, Clock, CheckCircle, Package, FileSignature, Users, Bell, AlertTriangle } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";

const assessmentSchema = z.object({
  mobilityNeeds: z.string().min(1, "Mobility assessment is required"),
  medicalConditions: z.string().min(1, "Medical conditions assessment is required"),
  cognitiveAssessment: z.string().min(1, "Cognitive assessment is required"),
  socialNeeds: z.string().optional(),
  environmentalFactors: z.string().optional(),
  riskAssessment: z.string().min(1, "Risk assessment is required"),
  recommendations: z.string().min(1, "Recommendations are required"),
});

const serviceAgreementSchema = z.object({
  packageId: z.string().min(1, "Care package selection is required"),
  selectedOptionalServices: z.array(z.string()).optional(),
  totalHoursPerWeek: z.number().min(1, "Hours per week is required"),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().optional(),
  agreementTerms: z.string().min(1, "Agreement terms are required"),
});

type AssessmentForm = z.infer<typeof assessmentSchema>;
type ServiceAgreementForm = z.infer<typeof serviceAgreementSchema>;

const statusColors = {
  "assigned": "bg-yellow-100 text-yellow-800",
  "assessment_in_progress": "bg-orange-100 text-orange-800",
  "assessment_completed": "bg-green-100 text-green-800",
  "package_selection": "bg-purple-100 text-purple-800",
  "service_agreement_created": "bg-indigo-100 text-indigo-800",
  "service_agreement_signed": "bg-teal-100 text-teal-800",
};

export default function ImplementorAssessmentWorkflow() {
  const [selectedReferral, setSelectedReferral] = useState<any>(null);
  const [isAssessmentDialogOpen, setIsAssessmentDialogOpen] = useState(false);
  const [isPackageDialogOpen, setIsPackageDialogOpen] = useState(false);
  const [isAgreementDialogOpen, setIsAgreementDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch assigned referrals
  const { data: assignedReferrals = [], isLoading } = useQuery({
    queryKey: ["/api/implementor/assigned-referrals"],
    retry: false,
  });

  // Fetch care packages
  const { data: carePackages = [] } = useQuery({
    queryKey: ["/api/care-packages"],
    retry: false,
  });

  // Fetch notifications
  const { data: notifications = [] } = useQuery({
    queryKey: ["/api/notifications"],
    retry: false,
  });

  const assessmentForm = useForm<AssessmentForm>({
    resolver: zodResolver(assessmentSchema),
  });

  const agreementForm = useForm<ServiceAgreementForm>({
    resolver: zodResolver(serviceAgreementSchema),
  });

  // Start assessment mutation
  const startAssessmentMutation = useMutation({
    mutationFn: async (referralData: { referralId: string; clientId: string }) => {
      return await apiRequest("/api/implementor/start-assessment", "POST", referralData);
    },
    onSuccess: () => {
      toast({
        title: "Assessment Started",
        description: "You can now begin the comprehensive assessment",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/implementor/assigned-referrals"] });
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
        description: error.message || "Failed to start assessment",
        variant: "destructive",
      });
    },
  });

  // Complete assessment mutation
  const completeAssessmentMutation = useMutation({
    mutationFn: async ({ assessmentId, data }: { assessmentId: string; data: AssessmentForm }) => {
      return await apiRequest(`/api/implementor/complete-assessment/${assessmentId}`, "PUT", data);
    },
    onSuccess: () => {
      toast({
        title: "Assessment Completed",
        description: "Care packages are now available for selection",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/implementor/assigned-referrals"] });
      setIsAssessmentDialogOpen(false);
      assessmentForm.reset();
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
        description: error.message || "Failed to complete assessment",
        variant: "destructive",
      });
    },
  });

  // Create service agreement mutation
  const createAgreementMutation = useMutation({
    mutationFn: async (data: ServiceAgreementForm & { referralId: string; clientId: string }) => {
      return await apiRequest("/api/service-agreement", "POST", data);
    },
    onSuccess: () => {
      toast({
        title: "Service Agreement Created",
        description: "Agreement is ready for client signature",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/implementor/assigned-referrals"] });
      setIsAgreementDialogOpen(false);
      agreementForm.reset();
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
        description: error.message || "Failed to create service agreement",
        variant: "destructive",
      });
    },
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "assigned": return <Bell className="h-4 w-4" />;
      case "assessment_in_progress": return <Clock className="h-4 w-4" />;
      case "assessment_completed": return <CheckCircle className="h-4 w-4" />;
      case "package_selection": return <Package className="h-4 w-4" />;
      case "service_agreement_created": return <FileSignature className="h-4 w-4" />;
      default: return <ClipboardList className="h-4 w-4" />;
    }
  };

  const getNextAction = (referral: any) => {
    switch (referral.status) {
      case "assigned": return {
        label: "Start Assessment",
        action: () => startAssessmentMutation.mutate({
          referralId: referral.id,
          clientId: referral.clientId
        })
      };
      case "assessment_in_progress": return {
        label: "Complete Assessment",
        action: () => {
          setSelectedReferral(referral);
          setIsAssessmentDialogOpen(true);
        }
      };
      case "assessment_completed": return {
        label: "Select Care Package",
        action: () => {
          setSelectedReferral(referral);
          setIsPackageDialogOpen(true);
        }
      };
      case "package_selection": return {
        label: "Create Service Agreement",
        action: () => {
          setSelectedReferral(referral);
          setIsAgreementDialogOpen(true);
        }
      };
      default: return {
        label: "View Details",
        action: () => {}
      };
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

  return (
    <div className="p-6 space-y-6" data-testid="implementor-assessment-workflow">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Assessment & Care Planning</h1>
        <p className="text-muted-foreground">Manage your assigned referrals through assessment and care planning</p>
      </div>

      <Tabs defaultValue="assigned" className="space-y-4">
        <TabsList>
          <TabsTrigger value="assigned" data-testid="tab-assigned">
            Assigned Referrals ({Array.isArray(assignedReferrals) ? assignedReferrals.filter((r: any) => r.status === 'assigned').length : 0})
          </TabsTrigger>
          <TabsTrigger value="in-progress" data-testid="tab-in-progress">
            In Progress ({Array.isArray(assignedReferrals) ? assignedReferrals.filter((r: any) => r.status === 'assessment_in_progress').length : 0})
          </TabsTrigger>
          <TabsTrigger value="completed" data-testid="tab-completed">
            Completed ({Array.isArray(assignedReferrals) ? assignedReferrals.filter((r: any) => ['assessment_completed', 'package_selection', 'service_agreement_created'].includes(r.status)).length : 0})
          </TabsTrigger>
          <TabsTrigger value="notifications" data-testid="tab-notifications">
            Notifications ({Array.isArray(notifications) ? notifications.filter((n: any) => !n.isRead).length : 0})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="assigned" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>New Assignments</CardTitle>
              <CardDescription>Referrals waiting for assessment to begin</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {(Array.isArray(assignedReferrals) ? assignedReferrals : [])
                  .filter((referral: any) => referral.status === 'assigned')
                  .map((referral: any) => (
                    <div key={referral.id} className="border rounded-lg p-4" data-testid={`referral-assigned-${referral.id}`}>
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold" data-testid={`text-client-name-${referral.id}`}>
                              {referral.clientName}
                            </h3>
                            <Badge className={`${(statusColors[referral.status as keyof typeof statusColors] || "bg-gray-100 text-gray-800")} border-0`}>
                              Assigned
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Service Required: {referral.serviceType}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Address: {referral.clientAddress}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Assigned: {new Date(referral.assignedAt || referral.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <Button 
                          onClick={() => startAssessmentMutation.mutate({
                            referralId: referral.id,
                            clientId: referral.clientId
                          })}
                          disabled={startAssessmentMutation.isPending}
                          data-testid={`button-start-assessment-${referral.id}`}
                        >
                          {startAssessmentMutation.isPending ? "Starting..." : "Start Assessment"}
                        </Button>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="in-progress" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Assessments in Progress</CardTitle>
              <CardDescription>Complete comprehensive assessments for these clients</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {(Array.isArray(assignedReferrals) ? assignedReferrals : [])
                  .filter((referral: any) => referral.status === 'assessment_in_progress')
                  .map((referral: any) => (
                    <div key={referral.id} className="border rounded-lg p-4" data-testid={`referral-in-progress-${referral.id}`}>
                      <div className="flex justify-between items-start">
                        <div className="space-y-2">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold">{referral.clientName}</h3>
                            <Badge className={`${(statusColors[referral.status as keyof typeof statusColors] || "bg-gray-100 text-gray-800")} border-0`}>
                              In Progress
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            Assessment started: {new Date(referral.assessmentStartedAt).toLocaleDateString()}
                          </p>
                        </div>
                        <Button 
                          onClick={() => {
                            setSelectedReferral(referral);
                            setIsAssessmentDialogOpen(true);
                          }}
                          data-testid={`button-complete-assessment-${referral.id}`}
                        >
                          Complete Assessment
                        </Button>
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Next Steps</CardTitle>
              <CardDescription>Referrals ready for care package selection and service agreements</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {(Array.isArray(assignedReferrals) ? assignedReferrals : [])
                  .filter((referral: any) => ['assessment_completed', 'package_selection', 'service_agreement_created'].includes(referral.status))
                  .map((referral: any) => {
                    const nextAction = getNextAction(referral);
                    return (
                      <div key={referral.id} className="border rounded-lg p-4" data-testid={`referral-completed-${referral.id}`}>
                        <div className="flex justify-between items-start">
                          <div className="space-y-2">
                            <div className="flex items-center gap-2">
                              {getStatusIcon(referral.status)}
                              <h3 className="font-semibold">{referral.clientName}</h3>
                              <Badge className={`${(statusColors[referral.status as keyof typeof statusColors] || "bg-gray-100 text-gray-800")} border-0`}>
                                {referral.status.replace(/_/g, ' ').replace(/\b\w/g, (l: string) => l.toUpperCase())}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              Assessment completed: {new Date(referral.assessmentCompletedAt).toLocaleDateString()}
                            </p>
                          </div>
                          <Button 
                            onClick={nextAction.action}
                            data-testid={`button-next-action-${referral.id}`}
                          >
                            {nextAction.label}
                          </Button>
                        </div>
                      </div>
                    );
                  })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Notifications</CardTitle>
              <CardDescription>Stay updated on referral assignments and workflow progress</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {(Array.isArray(notifications) ? notifications : []).map((notification: any) => (
                  <div key={notification.id} className={`border rounded-lg p-4 ${!notification.isRead ? 'bg-blue-50' : ''}`} data-testid={`notification-${notification.id}`}>
                    <div className="flex justify-between items-start">
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold">{notification.title}</h3>
                          {!notification.isRead && (
                            <Badge variant="default" className="text-xs">New</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{notification.message}</p>
                        <p className="text-xs text-muted-foreground">
                          {new Date(notification.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
                
                {(Array.isArray(notifications) ? notifications : []).length === 0 && (
                  <div className="text-center py-8">
                    <Bell className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground">No notifications</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Assessment Completion Dialog */}
      <Dialog open={isAssessmentDialogOpen} onOpenChange={setIsAssessmentDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Complete Comprehensive Assessment</DialogTitle>
            <DialogDescription>
              Complete the full assessment for {selectedReferral?.clientName}
            </DialogDescription>
          </DialogHeader>
          <Form {...assessmentForm}>
            <form onSubmit={assessmentForm.handleSubmit((data) => 
              completeAssessmentMutation.mutate({
                assessmentId: selectedReferral?.assessmentId,
                data
              })
            )} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={assessmentForm.control}
                  name="mobilityNeeds"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Mobility Assessment</FormLabel>
                      <FormControl>
                        <Textarea {...field} placeholder="Assess client's mobility, walking aids needed, transfer assistance..." data-testid="textarea-mobility" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={assessmentForm.control}
                  name="medicalConditions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Medical Conditions</FormLabel>
                      <FormControl>
                        <Textarea {...field} placeholder="Current medical conditions, medications, allergies..." data-testid="textarea-medical" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={assessmentForm.control}
                name="cognitiveAssessment"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Cognitive Assessment</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="Memory, orientation, decision-making capacity, communication..." data-testid="textarea-cognitive" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={assessmentForm.control}
                  name="socialNeeds"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Social Needs (Optional)</FormLabel>
                      <FormControl>
                        <Textarea {...field} placeholder="Social isolation, family support, community connections..." data-testid="textarea-social" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={assessmentForm.control}
                  name="environmentalFactors"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Environmental Factors (Optional)</FormLabel>
                      <FormControl>
                        <Textarea {...field} placeholder="Home safety, accessibility, environmental hazards..." data-testid="textarea-environmental" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={assessmentForm.control}
                name="riskAssessment"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Risk Assessment</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="Safety risks, fall risk, medication compliance risks..." data-testid="textarea-risk" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={assessmentForm.control}
                name="recommendations"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Care Recommendations</FormLabel>
                    <FormControl>
                      <Textarea {...field} placeholder="Recommended care services, frequency, special considerations..." data-testid="textarea-recommendations" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsAssessmentDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={completeAssessmentMutation.isPending}
                  data-testid="button-submit-assessment"
                >
                  {completeAssessmentMutation.isPending ? "Completing..." : "Complete Assessment"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      {/* Care Package Selection Dialog */}
      <Dialog open={isPackageDialogOpen} onOpenChange={setIsPackageDialogOpen}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Select Care Package</DialogTitle>
            <DialogDescription>
              Choose the most appropriate care package for {selectedReferral?.clientName}
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4">
            {(Array.isArray(carePackages) ? carePackages : []).map((pkg: any) => (
              <Card key={pkg.id} className="cursor-pointer hover:shadow-md transition-shadow" data-testid={`package-${pkg.id}`}>
                <CardContent className="p-4">
                  <div className="flex justify-between items-start">
                    <div className="space-y-2">
                      <h3 className="font-semibold">{pkg.name}</h3>
                      <p className="text-sm text-muted-foreground">{pkg.description}</p>
                      <p className="text-sm">
                        <strong>{pkg.baseHoursPerWeek} hours/week</strong> at ₹{pkg.baseCostPerHour}/hour
                      </p>
                      <div className="text-sm text-muted-foreground">
                        <strong>Included Services:</strong>
                        <ul className="list-disc list-inside mt-1">
                          {pkg.includedServices?.map((service: string, index: number) => (
                            <li key={index}>{service}</li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    <Button 
                      onClick={() => {
                        setSelectedReferral({ ...selectedReferral, selectedPackage: pkg });
                        setIsPackageDialogOpen(false);
                        setIsAgreementDialogOpen(true);
                      }}
                      data-testid={`button-select-package-${pkg.id}`}
                    >
                      Select Package
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      {/* Service Agreement Creation Dialog */}
      <Dialog open={isAgreementDialogOpen} onOpenChange={setIsAgreementDialogOpen}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create Service Agreement</DialogTitle>
            <DialogDescription>
              Create service agreement for {selectedReferral?.clientName}
            </DialogDescription>
          </DialogHeader>
          <Form {...agreementForm}>
            <form onSubmit={agreementForm.handleSubmit((data) => 
              createAgreementMutation.mutate({
                ...data,
                referralId: selectedReferral?.id,
                clientId: selectedReferral?.clientId,
                packageId: selectedReferral?.selectedPackage?.id
              })
            )} className="space-y-4">
              {selectedReferral?.selectedPackage && (
                <Card>
                  <CardContent className="p-4">
                    <h4 className="font-semibold">{selectedReferral.selectedPackage.name}</h4>
                    <p className="text-sm text-muted-foreground">
                      Base: {selectedReferral.selectedPackage.baseHoursPerWeek} hours/week at ₹{selectedReferral.selectedPackage.baseCostPerHour}/hour
                    </p>
                  </CardContent>
                </Card>
              )}

              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={agreementForm.control}
                  name="totalHoursPerWeek"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Total Hours Per Week</FormLabel>
                      <FormControl>
                        <Input 
                          type="number" 
                          {...field} 
                          onChange={(e) => field.onChange(parseInt(e.target.value))}
                          data-testid="input-hours-per-week"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                
                <FormField
                  control={agreementForm.control}
                  name="startDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Service Start Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} data-testid="input-start-date" />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <FormField
                control={agreementForm.control}
                name="agreementTerms"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Agreement Terms</FormLabel>
                    <FormControl>
                      <Textarea {...field} rows={6} placeholder="Service terms, responsibilities, cancellation policy..." data-testid="textarea-agreement-terms" />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsAgreementDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={createAgreementMutation.isPending}
                  data-testid="button-submit-agreement"
                >
                  {createAgreementMutation.isPending ? "Creating..." : "Create Agreement"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}