import EnhancedGeneralManagerDashboard from "./enhanced-general-manager-dashboard";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { apiRequest } from "@/lib/queryClient";
import { 
  Crown, 
  TrendingUp, 
  Users, 
  FileText, 
  AlertTriangle, 
  DollarSign,
  Clock,
  Shield,
  Activity,
  MapPin,
  BarChart3,
  CheckCircle,
  XCircle,
  Database,
  Settings,
  Eye,
  Calendar,
  Bell,
  Building2,
  Plus
} from "lucide-react";
import DemoVideoModal from "@/components/demo/DemoVideoModal";
import { CopyrightFooter } from "@/components/ui/copyright-footer";
import primacyLogo from "@/assets/primacy-logo-new.jpg";
import WidgetSystem from "@/components/dashboard/WidgetSystem";
import { availableWidgets } from "@/components/dashboard/widgets";

interface GeneralManagerStats {
  crossDistrictMetrics: {
    totalDistricts: number;
    activeReferrals: number;
    totalRevenue: number;
    staffCompliance: number;
  };
  slaMetrics: {
    referralSLA: number;
    assessmentSLA: number;
    serviceDeliverySLA: number;
    escalationResolution: number;
  };
  departmentKPIs: {
    referrals: { total: number; onTime: number; overdue: number };
    serviceDelivery: { scheduled: number; completed: number; cancelled: number };
    finance: { invoicesGenerated: number; paymentsReceived: number; overdueAmount: number };
    hr: { totalStaff: number; attritionRate: number; trainingCompliance: number };
  };
  systemHealth: {
    database: 'healthy' | 'warning' | 'error';
    apiResponse: 'healthy' | 'warning' | 'error';
    authService: 'healthy' | 'warning' | 'error';
    storage: 'healthy' | 'warning' | 'error';
  };
  alerts: {
    critical: number;
    high: number;
    medium: number;
    low: number;
  };
}

// Team member form schema
const teamMemberSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName: z.string().min(2, "Last name must be at least 2 characters"),
  role: z.enum(['administrator', 'implementor', 'care_team_member'], {
    required_error: "Please select a role",
  }),
  phoneNumber: z.string().min(10, "Phone number must be at least 10 digits"),
  district: z.string().min(2, "District is required"),
  address: z.string().min(5, "Address is required"),
  specialization: z.string().optional(),
  experience: z.string().optional(),
});

// District form schema
const districtSchema = z.object({
  name: z.string().min(2, "District name must be at least 2 characters"),
  code: z.string().min(2, "District code must be at least 2 characters").max(10, "District code must be at most 10 characters"),
  state: z.string().min(2, "State is required"),
  region: z.string().min(2, "Region is required"),
});

type TeamMemberForm = z.infer<typeof teamMemberSchema>;
type DistrictForm = z.infer<typeof districtSchema>;

export default function GeneralManagerDashboard() {
  const { user } = useAuth();
  const [showEnhanced, setShowEnhanced] = useState(false);
  
  // Toggle between enhanced dashboard and widget dashboard
  if (showEnhanced) {
    return <EnhancedGeneralManagerDashboard />;
  }
  
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <img 
              src={primacyLogo} 
              alt="Primacy Logo" 
              className="h-24 object-contain animate-float"
            />
            <div>
              <h1 className="text-3xl font-bold text-gray-800">
                General Manager Dashboard
              </h1>
              <p className="text-gray-600 mt-1">
                Welcome back, {user?.firstName || 'Manager'}!
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => setShowEnhanced(!showEnhanced)}
              variant="outline"
              size="sm"
              data-testid="toggle-dashboard-view"
            >
              {showEnhanced ? 'Widget View' : 'Classic View'}
            </Button>
          </div>
        </div>

        {/* Widget System */}
        <WidgetSystem
          userId={user?.id || 'default'}
          role="general_manager"
          availableWidgets={availableWidgets}
        />
      </div>
      
      {/* Footer */}
      <CopyrightFooter />
    </div>
  );
}

function OldGeneralManagerDashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [, setLocation] = useLocation();
  const [isAddMemberOpen, setIsAddMemberOpen] = useState(false);
  const [isGrantRoleOpen, setIsGrantRoleOpen] = useState(false);
  const [isDistrictManagementOpen, setIsDistrictManagementOpen] = useState(false);
  const [isAddDistrictOpen, setIsAddDistrictOpen] = useState(false);
  const queryClient = useQueryClient();

  // Redirect if not General Manager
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
    
    if (user && user.role !== 'general_manager') {
      toast({
        title: "Access Denied",
        description: "Only General Manager can access this dashboard.",
        variant: "destructive",
      });
      setLocation("/");
      return;
    }
  }, [isAuthenticated, isLoading, user, toast, setLocation]);

  const { data: gmStats, isLoading: statsLoading } = useQuery<GeneralManagerStats>({
    queryKey: ["/api/general-manager/stats"],
    enabled: isAuthenticated && user?.role === 'general_manager',
  });

  const { data: realtimeMap, isLoading: mapLoading } = useQuery({
    queryKey: ["/api/general-manager/service-map"],
    enabled: isAuthenticated && user?.role === 'general_manager',
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  // Team member form
  const teamMemberForm = useForm<TeamMemberForm>({
    resolver: zodResolver(teamMemberSchema),
    defaultValues: {
      email: "",
      firstName: "",
      lastName: "",
      phoneNumber: "",
      district: "",
      address: "",
      specialization: "",
      experience: "",
    },
  });

  // Grant role form
  const grantRoleForm = useForm<{ email: string; role: string }>({
    defaultValues: {
      email: "",
      role: "",
    },
  });

  // District form
  const districtForm = useForm<DistrictForm>({
    resolver: zodResolver(districtSchema),
    defaultValues: {
      name: "",
      code: "",
      state: "",
      region: "",
    },
  });

  // Get districts query
  const { data: districts, isLoading: districtsLoading } = useQuery({
    queryKey: ["/api/admin/districts"],
    enabled: isAuthenticated && user?.role === 'general_manager',
  });

  // Add team member mutation
  const addTeamMemberMutation = useMutation({
    mutationFn: async (data: TeamMemberForm) => {
      return await apiRequest('/api/admin/team-members', 'POST', data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Team member added successfully!",
      });
      setIsAddMemberOpen(false);
      teamMemberForm.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/general-manager/stats"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add team member",
        variant: "destructive",
      });
    },
  });

  // Grant role mutation
  const grantRoleMutation = useMutation({
    mutationFn: async (data: { email: string; role: string }) => {
      return await apiRequest('/api/admin/grant-role', 'POST', data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Role granted successfully!",
      });
      setIsGrantRoleOpen(false);
      grantRoleForm.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/general-manager/stats"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to grant role",
        variant: "destructive",
      });
    },
  });

  const handleAddTeamMember = (data: TeamMemberForm) => {
    addTeamMemberMutation.mutate(data);
  };

  const handleGrantRole = (data: { email: string; role: string }) => {
    grantRoleMutation.mutate(data);
  };

  // Add district mutation
  const addDistrictMutation = useMutation({
    mutationFn: async (data: DistrictForm) => {
      return await apiRequest('/api/admin/districts', 'POST', data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "District created successfully!",
      });
      setIsAddDistrictOpen(false);
      districtForm.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/admin/districts"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create district",
        variant: "destructive",
      });
    },
  });

  // Deactivate district mutation
  const deactivateDistrictMutation = useMutation({
    mutationFn: async (districtId: string) => {
      return await apiRequest(`/api/admin/districts/${districtId}`, 'DELETE');
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "District deactivated successfully!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/districts"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to deactivate district",
        variant: "destructive",
      });
    },
  });

  const handleAddDistrict = (data: DistrictForm) => {
    addDistrictMutation.mutate(data);
  };

  const handleDeactivateDistrict = (districtId: string) => {
    if (confirm("Are you sure you want to deactivate this district?")) {
      deactivateDistrictMutation.mutate(districtId);
    }
  };

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-purple-500"></div>
      </div>
    );
  }

  const getHealthColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-600 bg-green-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'error': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getAlertBadgeColor = (type: string) => {
    switch (type) {
      case 'critical': return 'bg-red-500 text-white';
      case 'high': return 'bg-orange-500 text-white';
      case 'medium': return 'bg-yellow-500 text-white';
      case 'low': return 'bg-blue-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center gap-4">
              <img 
                src={primacyLogo} 
                alt="Primacy In-Home Care" 
                className="h-20 w-auto"
              />
              <div className="border-l border-gray-300 pl-4">
                <div className="flex items-center gap-2">
                  <Crown className="w-6 h-6 text-purple-600" />
                  <h1 className="text-2xl font-bold text-gray-900">General Manager Dashboard</h1>
                </div>
                <p className="text-gray-600">Cross-District Performance & System Oversight</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="px-3 py-1">
                <Crown className="w-4 h-4 mr-2" />
                Super Admin Access
              </Badge>
              <DemoVideoModal role="general_manager" />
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
        {/* Real-time System Health */}
        <Card className="mb-8 shadow-lg border-l-4 border-l-purple-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-purple-600" />
              Real-time System Health
            </CardTitle>
          </CardHeader>
          <CardContent>
            {statsLoading ? (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[...Array(4)].map((_, i) => (
                  <div key={i} className="animate-pulse">
                    <div className="h-4 bg-gray-200 rounded mb-2"></div>
                    <div className="h-6 bg-gray-200 rounded"></div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-600">Database</p>
                  <Badge className={`mt-1 ${getHealthColor(gmStats?.systemHealth?.database || 'healthy')}`}>
                    {gmStats?.systemHealth?.database || 'Healthy'}
                  </Badge>
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-600">API Response</p>
                  <Badge className={`mt-1 ${getHealthColor(gmStats?.systemHealth?.apiResponse || 'healthy')}`}>
                    {gmStats?.systemHealth?.apiResponse || 'Healthy'}
                  </Badge>
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-600">Auth Service</p>
                  <Badge className={`mt-1 ${getHealthColor(gmStats?.systemHealth?.authService || 'healthy')}`}>
                    {gmStats?.systemHealth?.authService || 'Healthy'}
                  </Badge>
                </div>
                <div className="text-center">
                  <p className="text-sm font-medium text-gray-600">Storage</p>
                  <Badge className={`mt-1 ${getHealthColor(gmStats?.systemHealth?.storage || 'healthy')}`}>
                    {gmStats?.systemHealth?.storage || 'Healthy'}
                  </Badge>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Cross-District KPI Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card className="shadow-xl hover-lift transition-all duration-300 glass-effect">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Districts</p>
                  <p className="text-3xl font-bold text-gray-900">{gmStats?.crossDistrictMetrics?.totalDistricts || 0}</p>
                  <p className="text-xs text-green-600 flex items-center mt-2">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    100% Operational
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-purple-100">
                  <MapPin className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-xl hover-lift transition-all duration-300 glass-effect">
            <CardContent className="p-8">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Referrals</p>
                  <p className="text-3xl font-bold text-gray-900">{gmStats?.crossDistrictMetrics?.activeReferrals || 0}</p>
                  <p className="text-xs text-blue-600 flex items-center mt-2">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    Cross-District
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-blue-100">
                  <FileText className="w-6 h-6 text-blue-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-xl hover-lift transition-all duration-300 glass-effect">
            <CardContent className="p-8">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                  <p className="text-3xl font-bold text-gray-900">₹{(gmStats?.crossDistrictMetrics?.totalRevenue || 0).toLocaleString()}</p>
                  <p className="text-xs text-green-600 flex items-center mt-2">
                    <TrendingUp className="w-3 h-3 mr-1" />
                    Monthly Target: 95%
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-green-100">
                  <DollarSign className="w-6 h-6 text-green-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Staff Compliance</p>
                  <p className="text-3xl font-bold text-gray-900">{gmStats?.crossDistrictMetrics?.staffCompliance || 0}%</p>
                  <p className="text-xs text-green-600 flex items-center mt-2">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    Target: ≥95%
                  </p>
                </div>
                <div className="p-3 rounded-lg bg-orange-100">
                  <Users className="w-6 h-6 text-orange-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* SLA Performance Matrix */}
        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5 text-blue-600" />
              SLA Performance Matrix
            </CardTitle>
            <CardDescription>Real-time tracking of service level agreements across all districts</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="text-center p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg">
                <p className="text-sm font-medium text-gray-600">Referral SLA</p>
                <p className="text-2xl font-bold text-blue-600">{gmStats?.slaMetrics?.referralSLA || 0}%</p>
                <p className="text-xs text-gray-500">Target: ≥95%</p>
              </div>
              <div className="text-center p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-lg">
                <p className="text-sm font-medium text-gray-600">Assessment SLA</p>
                <p className="text-2xl font-bold text-green-600">{gmStats?.slaMetrics?.assessmentSLA || 0}%</p>
                <p className="text-xs text-gray-500">Target: ≥98%</p>
              </div>
              <div className="text-center p-4 bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg">
                <p className="text-sm font-medium text-gray-600">Service Delivery</p>
                <p className="text-2xl font-bold text-purple-600">{gmStats?.slaMetrics?.serviceDeliverySLA || 0}%</p>
                <p className="text-xs text-gray-500">Target: ≥90%</p>
              </div>
              <div className="text-center p-4 bg-gradient-to-r from-orange-50 to-orange-100 rounded-lg">
                <p className="text-sm font-medium text-gray-600">Escalation Resolution</p>
                <p className="text-2xl font-bold text-orange-600">{gmStats?.slaMetrics?.escalationResolution || 0}%</p>
                <p className="text-xs text-gray-500">Target: ≥90%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Department KPI Heatmap */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Critical Alerts & Escalations */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-red-600" />
                Critical Alerts & Escalations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Badge className={getAlertBadgeColor('critical')}>CRITICAL</Badge>
                    <span className="text-sm font-medium">System Issues</span>
                  </div>
                  <span className="text-lg font-bold text-red-600">{gmStats?.alerts?.critical || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Badge className={getAlertBadgeColor('high')}>HIGH</Badge>
                    <span className="text-sm font-medium">SLA Violations</span>
                  </div>
                  <span className="text-lg font-bold text-orange-600">{gmStats?.alerts?.high || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-yellow-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Badge className={getAlertBadgeColor('medium')}>MEDIUM</Badge>
                    <span className="text-sm font-medium">Process Delays</span>
                  </div>
                  <span className="text-lg font-bold text-yellow-600">{gmStats?.alerts?.medium || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Badge className={getAlertBadgeColor('low')}>LOW</Badge>
                    <span className="text-sm font-medium">Routine Updates</span>
                  </div>
                  <span className="text-lg font-bold text-blue-600">{gmStats?.alerts?.low || 0}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Strategic Actions */}
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5 text-purple-600" />
                Strategic Management Actions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {/* Add Team Member Dialog */}
                <Dialog open={isAddMemberOpen} onOpenChange={setIsAddMemberOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      className="w-full justify-start bg-purple-600 hover:bg-purple-700 text-white"
                      data-testid="button-add-team-member"
                    >
                      <Users className="w-4 h-4 mr-2" />
                      Add Team Member
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Add New Team Member</DialogTitle>
                      <DialogDescription>
                        Create a new team member account with role assignment
                      </DialogDescription>
                    </DialogHeader>
                    <Form {...teamMemberForm}>
                      <form onSubmit={teamMemberForm.handleSubmit(handleAddTeamMember)} className="space-y-4">
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={teamMemberForm.control}
                            name="firstName"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>First Name</FormLabel>
                                <FormControl>
                                  <Input placeholder="John" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={teamMemberForm.control}
                            name="lastName"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Last Name</FormLabel>
                                <FormControl>
                                  <Input placeholder="Doe" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <FormField
                          control={teamMemberForm.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Email Address</FormLabel>
                              <FormControl>
                                <Input placeholder="john.doe@example.com" type="email" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={teamMemberForm.control}
                            name="role"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Role</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue placeholder="Select role" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="administrator">Administrator</SelectItem>
                                    <SelectItem value="implementor">Implementor (Support Coordinator)</SelectItem>
                                    <SelectItem value="care_team_member">Care Team Member</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={teamMemberForm.control}
                            name="phoneNumber"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Phone Number</FormLabel>
                                <FormControl>
                                  <Input placeholder="+91-9876543210" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={teamMemberForm.control}
                            name="district"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>District</FormLabel>
                                <FormControl>
                                  <Input placeholder="Mumbai Central" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                          <FormField
                            control={teamMemberForm.control}
                            name="address"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Address</FormLabel>
                                <FormControl>
                                  <Input placeholder="Full address" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>
                        {teamMemberForm.watch("role") === "care_team_member" && (
                          <div className="grid grid-cols-2 gap-4">
                            <FormField
                              control={teamMemberForm.control}
                              name="specialization"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Specialization</FormLabel>
                                  <FormControl>
                                    <Input placeholder="e.g., Physiotherapy, Nursing" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={teamMemberForm.control}
                              name="experience"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Experience (Years)</FormLabel>
                                  <FormControl>
                                    <Input placeholder="e.g., 5" type="number" {...field} />
                                  </FormControl>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                          </div>
                        )}
                        <div className="flex justify-end space-x-2 pt-4">
                          <Button type="button" variant="outline" onClick={() => setIsAddMemberOpen(false)}>
                            Cancel
                          </Button>
                          <Button type="submit" disabled={addTeamMemberMutation.isPending}>
                            {addTeamMemberMutation.isPending ? "Adding..." : "Add Team Member"}
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>

                {/* Grant Role Dialog */}
                <Dialog open={isGrantRoleOpen} onOpenChange={setIsGrantRoleOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      data-testid="button-grant-role"
                    >
                      <Crown className="w-4 h-4 mr-2" />
                      Grant Role to Existing User
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Grant Role to Existing User</DialogTitle>
                      <DialogDescription>
                        Grant additional roles to users who already have access to the system
                      </DialogDescription>
                    </DialogHeader>
                    <Form {...grantRoleForm}>
                      <form onSubmit={grantRoleForm.handleSubmit(handleGrantRole)} className="space-y-4">
                        <FormField
                          control={grantRoleForm.control}
                          name="email"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>User Email</FormLabel>
                              <FormControl>
                                <Input placeholder="user@example.com" type="email" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={grantRoleForm.control}
                          name="role"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Role to Grant</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select role" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="administrator">Administrator</SelectItem>
                                  <SelectItem value="implementor">Implementor (Support Coordinator)</SelectItem>
                                  <SelectItem value="care_team_member">Care Team Member</SelectItem>
                                  <SelectItem value="client">Client</SelectItem>
                                  <SelectItem value="family_member">Family Member</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="flex justify-end space-x-2 pt-4">
                          <Button type="button" variant="outline" onClick={() => setIsGrantRoleOpen(false)}>
                            Cancel
                          </Button>
                          <Button type="submit" disabled={grantRoleMutation.isPending}>
                            {grantRoleMutation.isPending ? "Granting..." : "Grant Role"}
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setLocation("/general-manager/cross-district-reports")}
                  data-testid="button-cross-district-reports"
                >
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Cross-District Performance Reports
                </Button>

                {/* District Management Dialog */}
                <Dialog open={isDistrictManagementOpen} onOpenChange={setIsDistrictManagementOpen}>
                  <DialogTrigger asChild>
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      data-testid="button-district-management"
                    >
                      <Building2 className="w-4 h-4 mr-2" />
                      Manage Districts
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl">
                    <DialogHeader>
                      <DialogTitle>District Management</DialogTitle>
                      <DialogDescription>
                        Create and manage organizational districts across regions
                      </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-6">
                      <div className="flex justify-between items-center">
                        <h3 className="text-lg font-semibold">Current Districts</h3>
                        <Dialog open={isAddDistrictOpen} onOpenChange={setIsAddDistrictOpen}>
                          <DialogTrigger asChild>
                            <Button data-testid="button-add-district">
                              <Plus className="w-4 h-4 mr-2" />
                              Add District
                            </Button>
                          </DialogTrigger>
                          <DialogContent>
                            <DialogHeader>
                              <DialogTitle>Add New District</DialogTitle>
                              <DialogDescription>
                                Create a new district for organizational management
                              </DialogDescription>
                            </DialogHeader>
                            <Form {...districtForm}>
                              <form onSubmit={districtForm.handleSubmit(handleAddDistrict)} className="space-y-4">
                                <FormField
                                  control={districtForm.control}
                                  name="name"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>District Name</FormLabel>
                                      <FormControl>
                                        <Input placeholder="e.g., Mumbai Central" {...field} />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                                <FormField
                                  control={districtForm.control}
                                  name="code"
                                  render={({ field }) => (
                                    <FormItem>
                                      <FormLabel>District Code</FormLabel>
                                      <FormControl>
                                        <Input placeholder="e.g., MUM-C" {...field} />
                                      </FormControl>
                                      <FormMessage />
                                    </FormItem>
                                  )}
                                />
                                <div className="grid grid-cols-2 gap-4">
                                  <FormField
                                    control={districtForm.control}
                                    name="state"
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel>State</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                          <FormControl>
                                            <SelectTrigger>
                                              <SelectValue placeholder="Select state" />
                                            </SelectTrigger>
                                          </FormControl>
                                          <SelectContent>
                                            <SelectItem value="Maharashtra">Maharashtra</SelectItem>
                                            <SelectItem value="Delhi">Delhi</SelectItem>
                                            <SelectItem value="Karnataka">Karnataka</SelectItem>
                                            <SelectItem value="Tamil Nadu">Tamil Nadu</SelectItem>
                                            <SelectItem value="Telangana">Telangana</SelectItem>
                                            <SelectItem value="West Bengal">West Bengal</SelectItem>
                                            <SelectItem value="Gujarat">Gujarat</SelectItem>
                                            <SelectItem value="Rajasthan">Rajasthan</SelectItem>
                                            <SelectItem value="Punjab">Punjab</SelectItem>
                                            <SelectItem value="Kerala">Kerala</SelectItem>
                                          </SelectContent>
                                        </Select>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />
                                  <FormField
                                    control={districtForm.control}
                                    name="region"
                                    render={({ field }) => (
                                      <FormItem>
                                        <FormLabel>Region</FormLabel>
                                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                                          <FormControl>
                                            <SelectTrigger>
                                              <SelectValue placeholder="Select region" />
                                            </SelectTrigger>
                                          </FormControl>
                                          <SelectContent>
                                            <SelectItem value="North">North</SelectItem>
                                            <SelectItem value="South">South</SelectItem>
                                            <SelectItem value="East">East</SelectItem>
                                            <SelectItem value="West">West</SelectItem>
                                            <SelectItem value="Central">Central</SelectItem>
                                            <SelectItem value="Northeast">Northeast</SelectItem>
                                          </SelectContent>
                                        </Select>
                                        <FormMessage />
                                      </FormItem>
                                    )}
                                  />
                                </div>
                                <div className="flex justify-end space-x-2 pt-4">
                                  <Button type="button" variant="outline" onClick={() => setIsAddDistrictOpen(false)}>
                                    Cancel
                                  </Button>
                                  <Button type="submit" disabled={addDistrictMutation.isPending}>
                                    {addDistrictMutation.isPending ? "Creating..." : "Create District"}
                                  </Button>
                                </div>
                              </form>
                            </Form>
                          </DialogContent>
                        </Dialog>
                      </div>
                      
                      {districtsLoading ? (
                        <div className="flex justify-center py-8">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-500"></div>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 max-h-96 overflow-y-auto">
                          {(Array.isArray(districts) ? districts : []).map((district: any) => (
                            <Card key={district.id} className={`${district.isActive ? 'border-green-200' : 'border-gray-200 opacity-60'}`}>
                              <CardContent className="p-4">
                                <div className="flex justify-between items-start mb-2">
                                  <div>
                                    <h4 className="font-semibold">{district.name}</h4>
                                    <p className="text-sm text-gray-600">{district.code}</p>
                                  </div>
                                  <Badge variant={district.isActive ? "default" : "secondary"}>
                                    {district.isActive ? "Active" : "Inactive"}
                                  </Badge>
                                </div>
                                <div className="text-sm text-gray-600 mb-3">
                                  <p>{district.state} • {district.region}</p>
                                  <p className="text-xs">Created: {new Date(district.createdAt).toLocaleDateString()}</p>
                                </div>
                                {district.isActive && (
                                  <Button 
                                    variant="outline" 
                                    size="sm" 
                                    className="w-full text-red-600 hover:text-red-700"
                                    onClick={() => handleDeactivateDistrict(district.id)}
                                    disabled={deactivateDistrictMutation.isPending}
                                  >
                                    Deactivate
                                  </Button>
                                )}
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      )}
                    </div>
                  </DialogContent>
                </Dialog>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setLocation("/general-manager/audit-trails")}
                  data-testid="button-audit-trails"
                >
                  <Eye className="w-4 h-4 mr-2" />
                  Full System Audit Trails
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setLocation("/general-manager/compliance-monitoring")}
                  data-testid="button-compliance-monitoring"
                >
                  <Shield className="w-4 h-4 mr-2" />
                  Compliance & Policy Monitoring
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setLocation("/general-manager/strategic-analytics")}
                  data-testid="button-strategic-analytics"
                >
                  <TrendingUp className="w-4 h-4 mr-2" />
                  Strategic Analytics & Forecasting
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Real-time Service Delivery Map */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="w-5 h-5 text-green-600" />
              Real-time Service Delivery Map
            </CardTitle>
            <CardDescription>Live view of service activities across all districts</CardDescription>
          </CardHeader>
          <CardContent>
            {mapLoading ? (
              <div className="h-64 flex items-center justify-center">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500"></div>
              </div>
            ) : (
              <div className="h-64 bg-gradient-to-br from-green-50 to-blue-50 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <MapPin className="w-16 h-16 text-green-500 mx-auto mb-4" />
                  <p className="text-lg font-semibold text-gray-700">Interactive Service Map</p>
                  <p className="text-gray-500">Real-time district operations visualization</p>
                  <Button className="mt-4" onClick={() => setLocation("/general-manager/service-map")}>
                    View Full Map
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
        
        <CopyrightFooter />
      </main>
    </div>
  );
}