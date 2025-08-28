import EnhancedAdministratorDashboard from "./enhanced-administrator-dashboard";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import DemoVideoModal from "@/components/demo/DemoVideoModal";
import { CopyrightFooter } from "@/components/ui/copyright-footer";
import primacyLogo from "@/assets/primacy-logo-new.jpeg";
import { 
  Shield, 
  Users, 
  FileText, 
  Clock, 
  AlertTriangle, 
  CheckCircle,
  XCircle,
  TrendingUp,
  MapPin,
  Calendar,
  IndianRupee,
  UserCheck,
  Building2,
  Settings,
  Plus,
  Eye
} from "lucide-react";

interface AdministratorStats {
  districtMetrics: {
    districtName: string;
    activeReferrals: number;
    assignedImplementors: number;
    pendingApprovals: number;
    monthlyRevenue: number;
  };
  referralManagement: {
    newReferrals: number;
    assignedToday: number;
    unassignedOver24h: number;
    averageAssignmentTime: number;
  };
  careTeamOverview: {
    totalCareStaff: number;
    activeToday: number;
    pendingOnboarding: number;
    complianceRate: number;
  };
  invoiceTracking: {
    pendingApprovals: number;
    approvedThisMonth: number;
    accuracyRate: number;
    totalValue: number;
  };
  kpiTargets: {
    referralAllocation24h: number; // Target: 100%
    careTeamOnboarding5days: number; // Target: 100%
    invoiceAccuracy: number; // Target: ≥98%
    clientSatisfaction: number; // Target: ≥90%
    implementorAssignment: number; // Target: ≥95%
    complaintResolution48h: number; // Target: ≥90%
  };
}

// District change form schema
const districtChangeSchema = z.object({
  userId: z.string().min(1, "Please select a user"),
  newDistrict: z.string().min(2, "District name is required"),
  reason: z.string().min(5, "Please provide a reason for district change"),
});

type DistrictChangeForm = z.infer<typeof districtChangeSchema>;

export default function AdministratorDashboard() {
  return <EnhancedAdministratorDashboard />;
}

function OldAdministratorDashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [, setLocation] = useLocation();
  const [isDistrictChangeOpen, setIsDistrictChangeOpen] = useState(false);
  const queryClient = useQueryClient();

  // Redirect if not Administrator
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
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
    
    if (user && user.role !== 'administrator') {
      toast({
        title: "Access Denied",
        description: "Only Administrators can access this dashboard.",
        variant: "destructive",
      });
      setLocation("/");
      return;
    }
  }, [isAuthenticated, isLoading, user, toast, setLocation]);

  const { data: adminStats, isLoading: statsLoading } = useQuery<AdministratorStats>({
    queryKey: ["/api/administrator/stats"],
    enabled: isAuthenticated && user?.role === 'administrator',
  });

  // Get users in current district for district change functionality
  const { data: districtUsers, isLoading: usersLoading } = useQuery({
    queryKey: ["/api/admin/district-users"],
    enabled: isAuthenticated && (user?.role === 'administrator' || user?.role === 'general_manager'),
  });

  // District change form
  const districtChangeForm = useForm<DistrictChangeForm>({
    resolver: zodResolver(districtChangeSchema),
    defaultValues: {
      userId: "",
      newDistrict: "",
      reason: "",
    },
  });

  // District change mutation
  const changeDistrictMutation = useMutation({
    mutationFn: async (data: DistrictChangeForm) => {
      return await apiRequest('/api/admin/change-district', 'POST', data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "District changed successfully!",
      });
      setIsDistrictChangeOpen(false);
      districtChangeForm.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/administrator/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/district-users"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to change district",
        variant: "destructive",
      });
    },
  });

  const handleDistrictChange = (data: DistrictChangeForm) => {
    changeDistrictMutation.mutate(data);
  };

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-white to-indigo-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600 animate-pulse">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  const getKPIColor = (value: number, target: number) => {
    if (value >= target) return 'text-green-600 bg-green-100';
    if (value >= target * 0.8) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-indigo-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center gap-4">
              <img 
                src={primacyLogo} 
                alt="Primacy In-Home Care" 
                className="h-12 w-auto"
              />
              <div className="border-l border-gray-300 pl-4">
                <div className="flex items-center gap-2">
                  <Shield className="w-6 h-6 text-blue-600" />
                  <h1 className="text-2xl font-bold text-gray-900">Administrator Dashboard</h1>
                </div>
                <p className="text-gray-600">District-Level Operations & Workflow Management</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="px-3 py-1">
                <Building2 className="w-4 h-4 mr-2" />
                {adminStats?.districtMetrics?.districtName || 'Mumbai Central'}
              </Badge>
              <DemoVideoModal role="administrator" />
              <Button 
                variant="outline" 
                onClick={() => window.location.href = "/api/logout"}
                data-testid="button-logout"
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* District Overview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="shadow-lg hover:shadow-xl transition-all duration-200 border-l-4 border-l-blue-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Referrals</p>
                  <p className="text-3xl font-bold text-gray-900 mb-1">{adminStats?.districtMetrics?.activeReferrals || 0}</p>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs px-2 py-1 bg-blue-50 text-blue-600 border-blue-200">
                      <FileText className="w-3 h-3 mr-1" />
                      District Pipeline
                    </Badge>
                    <span className="text-xs text-green-600">+12% this week</span>
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-gradient-to-br from-blue-100 to-blue-200 shadow-inner">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg hover:shadow-xl transition-all duration-200 border-l-4 border-l-green-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Assigned Implementors</p>
                  <p className="text-3xl font-bold text-gray-900 mb-1">{adminStats?.districtMetrics?.assignedImplementors || 0}</p>
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-xs px-2 py-1 bg-green-50 text-green-600 border-green-200">
                      <UserCheck className="w-3 h-3 mr-1" />
                      Active District Staff
                    </Badge>
                    <span className="text-xs text-green-600">98% capacity</span>
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-gradient-to-br from-green-100 to-green-200 shadow-inner">
                  <UserCheck className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Pending Approvals</p>
                  <p className="text-3xl font-bold text-gray-900">{adminStats?.districtMetrics?.pendingApprovals || 0}</p>
                  <p className="text-xs text-orange-600 flex items-center mt-2">
                    <Clock className="w-3 h-3 mr-1" />
                    Require Action
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-orange-100">
                  <Clock className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Monthly Revenue</p>
                  <p className="text-3xl font-bold text-gray-900">₹{(adminStats?.districtMetrics?.monthlyRevenue || 0).toLocaleString()}</p>
                  <p className="text-xs text-green-600 flex items-center mt-2">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    District Target: 95%
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-purple-100">
                  <IndianRupee className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Referral Management Dashboard */}
        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-600" />
              Referral Management Dashboard
            </CardTitle>
            <CardDescription>Kanban-style referral dashboard with auto-triage and geo-optimized allocation</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg">
                <p className="text-sm font-medium text-gray-600">New Referrals</p>
                <p className="text-2xl font-bold text-blue-600">{adminStats?.referralManagement?.newReferrals || 0}</p>
                <p className="text-xs text-gray-500">Awaiting Triage</p>
              </div>
              <div className="text-center p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-lg">
                <p className="text-sm font-medium text-gray-600">Assigned Today</p>
                <p className="text-2xl font-bold text-green-600">{adminStats?.referralManagement?.assignedToday || 0}</p>
                <p className="text-xs text-gray-500">To Implementors</p>
              </div>
              <div className={`text-center p-4 rounded-lg ${(adminStats?.referralManagement?.unassignedOver24h || 0) > 0 ? 'bg-gradient-to-r from-red-50 to-red-100' : 'bg-gradient-to-r from-gray-50 to-gray-100'}`}>
                <p className="text-sm font-medium text-gray-600">Unassigned &gt;24hrs</p>
                <p className={`text-2xl font-bold ${(adminStats?.referralManagement?.unassignedOver24h || 0) > 0 ? 'text-red-600' : 'text-gray-600'}`}>
                  {adminStats?.referralManagement?.unassignedOver24h || 0}
                </p>
                <p className="text-xs text-gray-500">SLA Breach Alert</p>
              </div>
              <div className="text-center p-4 bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg">
                <p className="text-sm font-medium text-gray-600">Avg Assignment Time</p>
                <p className="text-2xl font-bold text-purple-600">{adminStats?.referralManagement?.averageAssignmentTime || 0}h</p>
                <p className="text-xs text-gray-500">Target: &lt;24h</p>
              </div>
            </div>
            <div className="flex gap-4 mt-6">
              <Button className="flex-1" onClick={() => setLocation("/referrals")} data-testid="button-manage-referrals">
                <FileText className="w-4 h-4 mr-2" />
                Manage Referrals
              </Button>
              <Button variant="outline" onClick={() => setLocation("/referrals/auto-assign")} data-testid="button-auto-assign">
                <Settings className="w-4 h-4 mr-2" />
                Auto-Assignment Rules
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Care Team & Workflow Oversight */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-green-600" />
                Care Team & Workflow Oversight
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <UserCheck className="w-5 h-5 text-green-600" />
                    <span className="text-sm font-medium">Total Care Staff</span>
                  </div>
                  <span className="text-lg font-bold text-green-600">{adminStats?.careTeamOverview?.totalCareStaff || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-blue-600" />
                    <span className="text-sm font-medium">Active Today</span>
                  </div>
                  <span className="text-lg font-bold text-blue-600">{adminStats?.careTeamOverview?.activeToday || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-orange-600" />
                    <span className="text-sm font-medium">Pending Onboarding</span>
                  </div>
                  <span className="text-lg font-bold text-orange-600">{adminStats?.careTeamOverview?.pendingOnboarding || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Shield className="w-5 h-5 text-purple-600" />
                    <span className="text-sm font-medium">Compliance Rate</span>
                  </div>
                  <span className="text-lg font-bold text-purple-600">{adminStats?.careTeamOverview?.complianceRate || 0}%</span>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <Button variant="outline" className="flex-1" onClick={() => setLocation("/care-teams")} data-testid="button-manage-care-teams">
                  <Users className="w-4 h-4 mr-2" />
                  Manage Teams
                </Button>
                <Button variant="outline" onClick={() => setLocation("/shift-calendar")} data-testid="button-shift-calendar">
                  <Calendar className="w-4 h-4 mr-2" />
                  Shift Calendar
                </Button>
                
                {/* District Change Dialog */}
                <Dialog open={isDistrictChangeOpen} onOpenChange={setIsDistrictChangeOpen}>
                  <DialogTrigger asChild>
                    <Button variant="outline" data-testid="button-change-district">
                      <MapPin className="w-4 h-4 mr-2" />
                      Change District
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-lg">
                    <DialogHeader>
                      <DialogTitle>Change User District</DialogTitle>
                      <DialogDescription>
                        Transfer users to different districts for operational management
                      </DialogDescription>
                    </DialogHeader>
                    <Form {...districtChangeForm}>
                      <form onSubmit={districtChangeForm.handleSubmit(handleDistrictChange)} className="space-y-4">
                        <FormField
                          control={districtChangeForm.control}
                          name="userId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Select User</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Choose user to transfer" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {Array.isArray(districtUsers) && districtUsers.map((user: any) => (
                                    <SelectItem key={user.id} value={user.id}>
                                      {user.firstName} {user.lastName} ({user.role}) - {user.district}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={districtChangeForm.control}
                          name="newDistrict"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>New District</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select new district" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="Mumbai Central">Mumbai Central</SelectItem>
                                  <SelectItem value="Mumbai North">Mumbai North</SelectItem>
                                  <SelectItem value="Mumbai South">Mumbai South</SelectItem>
                                  <SelectItem value="Pune Central">Pune Central</SelectItem>
                                  <SelectItem value="Pune North">Pune North</SelectItem>
                                  <SelectItem value="Delhi Central">Delhi Central</SelectItem>
                                  <SelectItem value="Delhi North">Delhi North</SelectItem>
                                  <SelectItem value="Bangalore Central">Bangalore Central</SelectItem>
                                  <SelectItem value="Bangalore North">Bangalore North</SelectItem>
                                  <SelectItem value="Chennai Central">Chennai Central</SelectItem>
                                  <SelectItem value="Hyderabad Central">Hyderabad Central</SelectItem>
                                  <SelectItem value="Kolkata Central">Kolkata Central</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={districtChangeForm.control}
                          name="reason"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Reason for Transfer</FormLabel>
                              <FormControl>
                                <Input placeholder="e.g., Operational restructuring, closer proximity" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="flex justify-end space-x-2 pt-4">
                          <Button type="button" variant="outline" onClick={() => setIsDistrictChangeOpen(false)}>
                            Cancel
                          </Button>
                          <Button type="submit" disabled={changeDistrictMutation.isPending}>
                            {changeDistrictMutation.isPending ? "Transferring..." : "Change District"}
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
                
                <Button variant="outline" onClick={() => setLocation("/care-teams/onboarding")} data-testid="button-bulk-onboarding">
                  <Plus className="w-4 h-4 mr-2" />
                  Bulk Onboarding
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Invoice & Financial Management */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <IndianRupee className="w-5 h-5 text-purple-600" />
                Invoice & Financial Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-orange-600" />
                    <span className="text-sm font-medium">Pending Approvals</span>
                  </div>
                  <span className="text-lg font-bold text-orange-600">{adminStats?.invoiceTracking?.pendingApprovals || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-sm font-medium">Approved This Month</span>
                  </div>
                  <span className="text-lg font-bold text-green-600">{adminStats?.invoiceTracking?.approvedThisMonth || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <TrendingUp className="w-5 h-5 text-blue-600" />
                    <span className="text-sm font-medium">Accuracy Rate</span>
                  </div>
                  <span className="text-lg font-bold text-blue-600">{adminStats?.invoiceTracking?.accuracyRate || 0}%</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <IndianRupee className="w-5 h-5 text-purple-600" />
                    <span className="text-sm font-medium">Total Value</span>
                  </div>
                  <span className="text-lg font-bold text-purple-600">₹{(adminStats?.invoiceTracking?.totalValue || 0).toLocaleString()}</span>
                </div>
              </div>
              <div className="flex gap-3 mt-6">
                <Button variant="outline" className="flex-1" onClick={() => setLocation("/invoices")} data-testid="button-manage-invoices">
                  <IndianRupee className="w-4 h-4 mr-2" />
                  Review Invoices
                </Button>
                <Button variant="outline" onClick={() => setLocation("/reports/financial")} data-testid="button-financial-reports">
                  <Eye className="w-4 h-4 mr-2" />
                  Financial Reports
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* District KPI Performance Dashboard */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-600" />
              District KPI Performance Dashboard
            </CardTitle>
            <CardDescription>Real-time tracking against target metrics for district operations</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="text-center p-4 border rounded-lg">
                <p className="text-sm font-medium text-gray-600">Referral Allocation (24h)</p>
                <p className={`text-2xl font-bold ${getKPIColor(adminStats?.kpiTargets?.referralAllocation24h || 0, 100).split(' ')[0]}`}>
                  {adminStats?.kpiTargets?.referralAllocation24h || 0}%
                </p>
                <Badge className={`mt-2 ${getKPIColor(adminStats?.kpiTargets?.referralAllocation24h || 0, 100)}`}>
                  Target: 100%
                </Badge>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-sm font-medium text-gray-600">Care Team Onboarding (5 days)</p>
                <p className={`text-2xl font-bold ${getKPIColor(adminStats?.kpiTargets?.careTeamOnboarding5days || 0, 100).split(' ')[0]}`}>
                  {adminStats?.kpiTargets?.careTeamOnboarding5days || 0}%
                </p>
                <Badge className={`mt-2 ${getKPIColor(adminStats?.kpiTargets?.careTeamOnboarding5days || 0, 100)}`}>
                  Target: 100%
                </Badge>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-sm font-medium text-gray-600">Invoice Accuracy</p>
                <p className={`text-2xl font-bold ${getKPIColor(adminStats?.kpiTargets?.invoiceAccuracy || 0, 98).split(' ')[0]}`}>
                  {adminStats?.kpiTargets?.invoiceAccuracy || 0}%
                </p>
                <Badge className={`mt-2 ${getKPIColor(adminStats?.kpiTargets?.invoiceAccuracy || 0, 98)}`}>
                  Target: ≥98%
                </Badge>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-sm font-medium text-gray-600">Client Satisfaction</p>
                <p className={`text-2xl font-bold ${getKPIColor(adminStats?.kpiTargets?.clientSatisfaction || 0, 90).split(' ')[0]}`}>
                  {adminStats?.kpiTargets?.clientSatisfaction || 0}%
                </p>
                <Badge className={`mt-2 ${getKPIColor(adminStats?.kpiTargets?.clientSatisfaction || 0, 90)}`}>
                  Target: ≥90%
                </Badge>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-sm font-medium text-gray-600">Implementor Assignment</p>
                <p className={`text-2xl font-bold ${getKPIColor(adminStats?.kpiTargets?.implementorAssignment || 0, 95).split(' ')[0]}`}>
                  {adminStats?.kpiTargets?.implementorAssignment || 0}%
                </p>
                <Badge className={`mt-2 ${getKPIColor(adminStats?.kpiTargets?.implementorAssignment || 0, 95)}`}>
                  Target: ≥95%
                </Badge>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-sm font-medium text-gray-600">Complaint Resolution (48h)</p>
                <p className={`text-2xl font-bold ${getKPIColor(adminStats?.kpiTargets?.complaintResolution48h || 0, 90).split(' ')[0]}`}>
                  {adminStats?.kpiTargets?.complaintResolution48h || 0}%
                </p>
                <Badge className={`mt-2 ${getKPIColor(adminStats?.kpiTargets?.complaintResolution48h || 0, 90)}`}>
                  Target: ≥90%
                </Badge>
              </div>
            </div>
            <div className="flex justify-center mt-6">
              <Button onClick={() => setLocation("/reports/district-kpi")} data-testid="button-detailed-kpi-report">
                <Eye className="w-4 h-4 mr-2" />
                View Detailed KPI Report
              </Button>
            </div>
          </CardContent>
        </Card>
        
        <CopyrightFooter />
      </main>
    </div>
  );
}