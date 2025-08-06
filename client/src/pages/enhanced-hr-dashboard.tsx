import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { 
  DashboardHeader, 
  MetricCard, 
  StatusIndicator, 
  ActionButton,
  QuickStats 
} from "@/components/ui/enhanced-dashboard";
import { WorkflowCard } from "@/components/ui/workflow-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DemoVideoModal from "@/components/demo/DemoVideoModal";
import AddTeamMemberModal from "@/components/admin/add-team-member-modal";
import HRMatrixTest from "@/components/hr/hr-matrix-test";
import { 
  Users, 
  TrendingUp, 
  Clock, 
  Building2, 
  DollarSign,
  Activity,
  BarChart3,
  AlertTriangle,
  CheckCircle,
  Target,
  Globe,
  Shield,
  Settings,
  Plus,
  Eye,
  Zap,
  Award,
  UserPlus,
  FileText,
  UserCog,
  MapPin,
  Calendar,
  Star,
  XCircle,
  LogOut
} from "lucide-react";

interface HRSystemMetrics {
  staffingMetrics: {
    totalStaff: number;
    activeStaff: number;
    utilizationRate: number;
    totalAvailableHours: number;
    totalBookedHours: number;
  };
  hiringMetrics: {
    openPositions: number;
    inProgressHires: number;
    avgTimeToHire: number;
    hiringGoalProgress: number;
  };
  demandMetrics: {
    totalReferrals: number;
    urgentReferrals: number;
    hoursRequired: number;
    capacityGap: number;
  };
  recentAlerts: Array<{
    id: string;
    type: 'critical' | 'high' | 'medium' | 'low';
    message: string;
    district: string;
    timestamp: string;
  }>;
}

interface StaffUtilization {
  totalStaff: number;
  activeStaff: number;
  totalAvailableHours: number;
  totalBookedHours: number;
  utilizationRate: number;
}

interface HiringRecommendation {
  id: string;
  district: string;
  role: string;
  urgencyLevel: number;
  estimatedHoursGap: number;
  recommendedHires: number;
  justification: string;
  locationPreference?: string;
  status: string;
  createdAt: string;
}

interface ReferralDemand {
  id: string;
  district: string;
  period: string;
  totalReferrals: number;
  hoursRequired: number;
  hoursAvailable: number;
  utilizationRate: string;
  urgentReferrals: number;
}

export default function EnhancedHRDashboard() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [location, setLocation] = useLocation();
  const [selectedDistrict, setSelectedDistrict] = useState<string>("all");

  const handleLogout = async () => {
    try {
      await logout();
      setLocation('/login');
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to logout. Please try again.",
        variant: "destructive",
      });
    }
  };

  // Mock data - replace with real API calls
  const mockMetrics: HRSystemMetrics = {
    staffingMetrics: {
      totalStaff: 157,
      activeStaff: 142,
      utilizationRate: 89.2,
      totalAvailableHours: 1260,
      totalBookedHours: 1124
    },
    hiringMetrics: {
      openPositions: 12,
      inProgressHires: 8,
      avgTimeToHire: 18,
      hiringGoalProgress: 75
    },
    demandMetrics: {
      totalReferrals: 342,
      urgentReferrals: 28,
      hoursRequired: 1380,
      capacityGap: 256
    },
    recentAlerts: [
      {
        id: '1',
        type: 'critical',
        message: 'Critical staffing shortage in Mumbai - 128% utilization',
        district: 'Mumbai',
        timestamp: '2025-08-06T02:30:00Z'
      },
      {
        id: '2',
        type: 'high',
        message: 'Urgent hiring needed for 3 Care Team positions',
        district: 'Delhi',
        timestamp: '2025-08-06T01:15:00Z'
      },
      {
        id: '3',
        type: 'medium',
        message: 'Training completion rate below target in Bangalore',
        district: 'Bangalore',
        timestamp: '2025-08-05T23:45:00Z'
      }
    ]
  };

  // Fetch data queries
  const { data: districts = [] } = useQuery({
    queryKey: ['/api/admin/districts'],
  });

  const { data: staffUtilization, isLoading: utilizationLoading } = useQuery<StaffUtilization>({
    queryKey: ['/api/hr/staff-utilization', selectedDistrict],
    enabled: selectedDistrict !== "all",
  });

  const { data: hiringRecommendations = [], isLoading: recommendationsLoading } = useQuery<HiringRecommendation[]>({
    queryKey: ['/api/hr/hiring-recommendations', selectedDistrict],
  });

  const { data: referralDemand = [], isLoading: demandLoading } = useQuery<ReferralDemand[]>({
    queryKey: ['/api/hr/referral-demand', selectedDistrict],
  });

  const quickStats = [
    { 
      label: 'Total Staff', 
      value: mockMetrics.staffingMetrics.totalStaff, 
      icon: <Users className="w-4 h-4" />, 
      color: 'bg-blue-100 text-blue-600' 
    },
    { 
      label: 'Active Staff', 
      value: mockMetrics.staffingMetrics.activeStaff, 
      icon: <CheckCircle className="w-4 h-4" />, 
      color: 'bg-green-100 text-green-600' 
    },
    { 
      label: 'Utilization Rate', 
      value: `${mockMetrics.staffingMetrics.utilizationRate}%`, 
      icon: <TrendingUp className="w-4 h-4" />, 
      color: 'bg-purple-100 text-purple-600' 
    },
    { 
      label: 'Open Positions', 
      value: mockMetrics.hiringMetrics.openPositions, 
      icon: <UserPlus className="w-4 h-4" />, 
      color: 'bg-orange-100 text-orange-600' 
    },
    { 
      label: 'Capacity Gap', 
      value: `${mockMetrics.demandMetrics.capacityGap}h`, 
      icon: <AlertTriangle className="w-4 h-4" />, 
      color: 'bg-red-100 text-red-600' 
    }
  ];

  const getUrgencyColor = (level: number) => {
    if (level >= 4) return "destructive";
    if (level >= 3) return "default";
    return "secondary";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "urgent": return "destructive";
      case "high": return "default";
      case "medium": return "secondary";
      default: return "outline";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="p-6 space-y-6">
        {/* Header Section - matching GM dashboard style */}
        <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl shadow-lg">
          <div className="p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white mb-2">
                  Welcome back, {user?.firstName || 'HR Manager'}
                </h2>
                <p className="text-emerald-50">
                  Manage staffing, hiring, and workforce optimization across all districts. All metrics are updated in real-time.
                </p>
              </div>
              <div className="flex space-x-3">
                <DemoVideoModal 
                  role="hr"
                  triggerButton={
                    <Button variant="outline" size="sm" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                      <Eye className="w-4 h-4 mr-2" />
                      Watch Demo
                    </Button>
                  }
                />
                <AddTeamMemberModal 
                  trigger={
                    <Button variant="outline" size="sm" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                      <UserPlus className="w-4 h-4 mr-2" />
                      Add Staff
                    </Button>
                  }
                />
                <Button 
                  className="bg-white text-emerald-600 hover:bg-emerald-50"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Start Hiring
                </Button>
                <Button 
                  onClick={handleLogout}
                  variant="outline" 
                  size="sm" 
                  className="bg-white/10 border-white/20 text-white hover:bg-white/20"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats - matching GM dashboard style */}
        <div className="mb-8">
          <QuickStats stats={quickStats} />
        </div>

        {/* Main Content Tabs - matching GM dashboard structure */}
        <Tabs defaultValue="quick-view" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="quick-view">Quick View</TabsTrigger>
            <TabsTrigger value="staffing">Staffing Overview</TabsTrigger>
            <TabsTrigger value="hiring">Hiring Pipeline</TabsTrigger>
            <TabsTrigger value="performance">Performance Metrics</TabsTrigger>
          </TabsList>

          <TabsContent value="quick-view" className="space-y-6">
            {/* Priority Matrix */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="w-5 h-5 text-red-500" />
                    Critical Alerts
                  </CardTitle>
                  <CardDescription>
                    Immediate action required
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  {mockMetrics.recentAlerts.map((alert) => (
                    <div key={alert.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <Badge variant={alert.type === 'critical' ? 'destructive' : 'default'}>
                            {alert.type.toUpperCase()}
                          </Badge>
                          <span className="text-sm text-gray-500">{alert.district}</span>
                        </div>
                        <p className="text-sm font-medium">{alert.message}</p>
                      </div>
                      <Button size="sm" variant="outline">
                        Action
                      </Button>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-blue-500" />
                    HR Matrix
                  </CardTitle>
                  <CardDescription>
                    Staff availability vs demand overview
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <HRMatrixTest />
                </CardContent>
              </Card>
            </div>

            {/* Hiring Recommendations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserPlus className="w-5 h-5 text-green-500" />
                  Immediate Hiring Recommendations
                </CardTitle>
                <CardDescription>
                  Priority positions based on demand analysis
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid gap-4">
                  {[
                    { district: 'Mumbai', role: 'Care Team Member', gap: '64h', urgency: 5, status: 'urgent' },
                    { district: 'Delhi', role: 'Implementor', gap: '32h', urgency: 4, status: 'high' },
                    { district: 'Bangalore', role: 'Care Team Member', gap: '24h', urgency: 3, status: 'medium' }
                  ].map((rec, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg bg-gray-50 dark:bg-gray-800">
                      <div className="flex items-center gap-4">
                        <div className="w-2 h-2 rounded-full bg-red-500"></div>
                        <div>
                          <p className="font-medium">{rec.role} - {rec.district}</p>
                          <p className="text-sm text-gray-600">Capacity gap: {rec.gap}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge variant={getStatusColor(rec.status)}>
                          {rec.status.toUpperCase()}
                        </Badge>
                        <Button size="sm">
                          Start Hiring
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="staffing" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <MetricCard
                title="Staff Utilization"
                value={`${mockMetrics.staffingMetrics.utilizationRate}%`}
                description="Current utilization rate"
                icon={<TrendingUp className="w-5 h-5" />}
                trend={{ value: 2.3, isPositive: true }}
              />
              <MetricCard
                title="Available Hours"
                value={mockMetrics.staffingMetrics.totalAvailableHours.toString()}
                description="Total weekly capacity"
                icon={<Clock className="w-5 h-5" />}
                trend={{ value: 120, isPositive: true }}
              />
              <MetricCard
                title="Booked Hours"
                value={mockMetrics.staffingMetrics.totalBookedHours.toString()}
                description="Currently scheduled"
                icon={<Calendar className="w-5 h-5" />}
                trend={{ value: 85, isPositive: true }}
              />
            </div>

            {/* District-wise Staffing */}
            <Card>
              <CardHeader>
                <CardTitle>District Staffing Overview</CardTitle>
                <CardDescription>
                  Staff distribution and utilization by district
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { district: 'Mumbai', staff: 45, utilization: 128, status: 'critical' },
                    { district: 'Delhi', staff: 38, utilization: 85, status: 'good' },
                    { district: 'Bangalore', staff: 32, utilization: 92, status: 'good' },
                    { district: 'Pune', staff: 28, utilization: 76, status: 'good' },
                    { district: 'Chennai', staff: 24, utilization: 88, status: 'good' }
                  ].map((item) => (
                    <div key={item.district} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <MapPin className="w-4 h-4 text-gray-500" />
                        <div>
                          <p className="font-medium">{item.district}</p>
                          <p className="text-sm text-gray-600">{item.staff} staff members</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{item.utilization}%</p>
                        <Badge variant={item.status === 'critical' ? 'destructive' : 'default'}>
                          {item.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="hiring" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <MetricCard
                title="Open Positions"
                value={mockMetrics.hiringMetrics.openPositions.toString()}
                description="Currently hiring for"
                icon={<UserPlus className="w-5 h-5" />}
                trend={{ value: 3, isPositive: true }}
              />
              <MetricCard
                title="In Progress"
                value={mockMetrics.hiringMetrics.inProgressHires.toString()}
                description="Applications under review"
                icon={<FileText className="w-5 h-5" />}
                trend={{ value: 2, isPositive: true }}
              />
              <MetricCard
                title="Avg Time to Hire"
                value={`${mockMetrics.hiringMetrics.avgTimeToHire}d`}
                description="Days from posting to offer"
                icon={<Clock className="w-5 h-5" />}
                trend={{ value: 3, isPositive: true }}
              />
              <MetricCard
                title="Hiring Goal"
                value={`${mockMetrics.hiringMetrics.hiringGoalProgress}%`}
                description="Progress this quarter"
                icon={<Target className="w-5 h-5" />}
                trend={{ value: 5, isPositive: true }}
              />
            </div>

            {/* Hiring Pipeline */}
            <Card>
              <CardHeader>
                <CardTitle>Active Hiring Pipeline</CardTitle>
                <CardDescription>
                  Current recruitment status by position
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { role: 'Care Team Member', district: 'Mumbai', applicants: 12, stage: 'Interview', progress: 60 },
                    { role: 'Implementor', district: 'Delhi', applicants: 8, stage: 'Screening', progress: 30 },
                    { role: 'Care Team Member', district: 'Bangalore', applicants: 15, stage: 'Final Review', progress: 85 },
                    { role: 'Administrator', district: 'Pune', applicants: 5, stage: 'Posted', progress: 10 }
                  ].map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex-1">
                        <div className="flex items-center gap-4 mb-2">
                          <h4 className="font-medium">{item.role}</h4>
                          <Badge variant="outline">{item.district}</Badge>
                          <span className="text-sm text-gray-600">{item.applicants} applicants</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Progress value={item.progress} className="flex-1" />
                          <span className="text-sm text-gray-600">{item.stage}</span>
                        </div>
                      </div>
                      <Button size="sm" variant="outline">
                        Manage
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="performance" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <MetricCard
                title="Employee Satisfaction"
                value="4.6/5"
                description="Average rating this month"
                icon={<Star className="w-5 h-5" />}
                trend={{ value: 0.2, isPositive: true }}
              />
              <MetricCard
                title="Training Completion"
                value="92%"
                description="On-time completion rate"
                icon={<Award className="w-5 h-5" />}
                trend={{ value: 5, isPositive: true }}
              />
              <MetricCard
                title="Retention Rate"
                value="94.2%"
                description="12-month retention"
                icon={<CheckCircle className="w-5 h-5" />}
                trend={{ value: 2.1, isPositive: true }}
              />
            </div>

            {/* Performance Analytics */}
            <Card>
              <CardHeader>
                <CardTitle>Performance Analytics</CardTitle>
                <CardDescription>
                  Key HR metrics and KPIs
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="font-medium">Training & Development</h4>
                    <div className="space-y-3">
                      {[
                        { metric: 'New Hire Training', completion: 95, target: 90 },
                        { metric: 'Ongoing Education', completion: 87, target: 85 },
                        { metric: 'Certification Maintenance', completion: 92, target: 95 }
                      ].map((item, index) => (
                        <div key={index} className="flex items-center justify-between">
                          <span className="text-sm">{item.metric}</span>
                          <div className="flex items-center gap-2">
                            <Progress value={item.completion} className="w-20" />
                            <span className="text-sm text-gray-600">{item.completion}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div className="space-y-4">
                    <h4 className="font-medium">Compliance & Quality</h4>
                    <div className="space-y-3">
                      {[
                        { metric: 'Background Checks', completion: 100, target: 100 },
                        { metric: 'License Verification', completion: 98, target: 100 },
                        { metric: 'Safety Training', completion: 96, target: 95 }
                      ].map((item, index) => (
                        <div key={index} className="flex items-center justify-between">
                          <span className="text-sm">{item.metric}</span>
                          <div className="flex items-center gap-2">
                            <Progress value={item.completion} className="w-20" />
                            <span className="text-sm text-gray-600">{item.completion}%</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}