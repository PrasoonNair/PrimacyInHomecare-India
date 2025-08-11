import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Loader2, Plus, FileText, Clock, CheckCircle, AlertCircle, Target, Pill, Calendar } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { CarePlanWizard } from "./CarePlanWizard";
import { CarePlanTemplates } from "./CarePlanTemplates";
import { CarePlanVersions } from "./CarePlanVersions";
import { GoalTracking } from "./GoalTracking";
import { MedicationManagement } from "./MedicationManagement";
import { TreatmentScheduling } from "./TreatmentScheduling";
import { ApprovalWorkflow } from "./ApprovalWorkflow";

interface CarePlan {
  id: string;
  title: string;
  status: string;
  category: string;
  clientId: string;
  implementorId: string;
  version: number;
  approvedAt?: string;
  approvedBy?: string;
  rejectionReason?: string;
  createdAt: string;
  updatedAt: string;
}

export function CarePlanManagement() {
  const [activeTab, setActiveTab] = useState("overview");
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: carePlans = [], isLoading: plansLoading } = useQuery({
    queryKey: ["/api/care-plans"],
  });

  const { data: activeCarePlans = [] } = useQuery({
    queryKey: ["/api/care-plans/status/active"],
  });

  const { data: draftCarePlans = [] } = useQuery({
    queryKey: ["/api/care-plans/status/draft"],
  });

  const { data: pendingApprovals = [] } = useQuery({
    queryKey: ["/api/care-plan-approvals/pending"],
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      case "draft":
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
      case "pending_approval":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
      case "approved":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
      case "completed":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300";
      case "cancelled":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
      case "revised":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active":
        return <CheckCircle className="h-4 w-4" />;
      case "draft":
        return <FileText className="h-4 w-4" />;
      case "pending_approval":
        return <Clock className="h-4 w-4" />;
      case "approved":
        return <CheckCircle className="h-4 w-4" />;
      case "completed":
        return <CheckCircle className="h-4 w-4" />;
      case "cancelled":
        return <AlertCircle className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  if (plansLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Care Plan Management</h1>
          <p className="text-muted-foreground">
            Comprehensive care plan creation, tracking, and approval workflow
          </p>
        </div>
        <Dialog open={isWizardOpen} onOpenChange={setIsWizardOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-care-plan">
              <Plus className="h-4 w-4 mr-2" />
              Create Care Plan
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create New Care Plan</DialogTitle>
            </DialogHeader>
            <CarePlanWizard onComplete={() => setIsWizardOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Care Plans</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-plans">
              {carePlans?.length || 0}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Plans</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600" data-testid="text-active-plans">
              {activeCarePlans?.length || 0}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Draft Plans</CardTitle>
            <FileText className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600" data-testid="text-draft-plans">
              {draftCarePlans?.length || 0}
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
            <Clock className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600" data-testid="text-pending-approvals">
              {pendingApprovals?.length || 0}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="templates" data-testid="tab-templates">Templates</TabsTrigger>
          <TabsTrigger value="versions" data-testid="tab-versions">Versions</TabsTrigger>
          <TabsTrigger value="goals" data-testid="tab-goals">Goals</TabsTrigger>
          <TabsTrigger value="medications" data-testid="tab-medications">Medications</TabsTrigger>
          <TabsTrigger value="schedules" data-testid="tab-schedules">Schedules</TabsTrigger>
          <TabsTrigger value="approvals" data-testid="tab-approvals">Approvals</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4">
            <Card>
              <CardHeader>
                <CardTitle>Recent Care Plans</CardTitle>
                <CardDescription>
                  Latest care plans and their current status
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {carePlans?.slice(0, 5).map((plan: CarePlan) => (
                    <div key={plan.id} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center space-x-4">
                        {getStatusIcon(plan.status)}
                        <div>
                          <h4 className="font-medium" data-testid={`text-plan-title-${plan.id}`}>
                            {plan.title}
                          </h4>
                          <p className="text-sm text-muted-foreground">
                            Version {plan.version} • {plan.category}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge className={getStatusColor(plan.status)}>
                          {plan.status.replace('_', ' ')}
                        </Badge>
                        <Button variant="outline" size="sm" data-testid={`button-view-plan-${plan.id}`}>
                          View
                        </Button>
                      </div>
                    </div>
                  ))}
                  {(!carePlans || carePlans.length === 0) && (
                    <div className="text-center py-8 text-muted-foreground">
                      No care plans found. Create your first care plan to get started.
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="templates">
          <CarePlanTemplates />
        </TabsContent>

        <TabsContent value="versions">
          <CarePlanVersions />
        </TabsContent>

        <TabsContent value="goals">
          <GoalTracking />
        </TabsContent>

        <TabsContent value="medications">
          <MedicationManagement />
        </TabsContent>

        <TabsContent value="schedules">
          <TreatmentScheduling />
        </TabsContent>

        <TabsContent value="approvals">
          <ApprovalWorkflow />
        </TabsContent>
      </Tabs>
    </div>
  );
}