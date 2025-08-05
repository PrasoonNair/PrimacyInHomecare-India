import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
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
import DistrictManagement from "@/components/gm/DistrictManagement";
import StaffManagement from "@/components/gm/StaffManagement";
import AdvancedRolePermissions from "@/components/gm/AdvancedRolePermissions";
import { 
  Crown, 
  TrendingUp, 
  Users, 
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
  Clock
} from "lucide-react";

interface SystemMetrics {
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
  systemHealth: {
    database: 'healthy' | 'warning' | 'error';
    apiResponse: 'healthy' | 'warning' | 'error';
    authService: 'healthy' | 'warning' | 'error';
    storage: 'healthy' | 'warning' | 'error';
  };
  recentAlerts: Array<{
    id: string;
    type: 'critical' | 'high' | 'medium' | 'low';
    message: string;
    district: string;
    timestamp: string;
  }>;
}

export default function EnhancedGeneralManagerDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Mock data - replace with real API calls
  const mockMetrics: SystemMetrics = {
    crossDistrictMetrics: {
      totalDistricts: 12,
      activeReferrals: 342,
      totalRevenue: 2450000,
      staffCompliance: 94
    },
    slaMetrics: {
      referralSLA: 98.5,
      assessmentSLA: 95.2,
      serviceDeliverySLA: 97.8,
      escalationResolution: 92.1
    },
    systemHealth: {
      database: 'healthy',
      apiResponse: 'healthy',
      authService: 'healthy',
      storage: 'warning'
    },
    recentAlerts: [
      {
        id: '1',
        type: 'critical',
        message: 'High referral backlog in Mumbai district',
        district: 'Mumbai',
        timestamp: '2025-08-05T10:30:00Z'
      },
      {
        id: '2',
        type: 'high',
        message: 'Staff shortage in Bangalore care team',
        district: 'Bangalore',
        timestamp: '2025-08-05T09:15:00Z'
      }
    ]
  };

  const quickStats = [
    { label: 'Active Districts', value: mockMetrics.crossDistrictMetrics.totalDistricts, icon: <Building2 className="w-4 h-4" />, color: 'bg-blue-100 text-blue-600' },
    { label: 'Total Referrals', value: mockMetrics.crossDistrictMetrics.activeReferrals, icon: <Users className="w-4 h-4" />, color: 'bg-green-100 text-green-600' },
    { label: 'Monthly Revenue', value: `₹${(mockMetrics.crossDistrictMetrics.totalRevenue / 100000).toFixed(1)}L`, icon: <DollarSign className="w-4 h-4" />, color: 'bg-purple-100 text-purple-600' },
    { label: 'Compliance Rate', value: `${mockMetrics.crossDistrictMetrics.staffCompliance}%`, icon: <Shield className="w-4 h-4" />, color: 'bg-orange-100 text-orange-600' }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader
        title="Executive Dashboard"
        subtitle="Cross-district healthcare operations oversight"
        roleIcon={<Crown className="w-5 h-5" />}
        user={{
          name: user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : user?.email,
          email: user?.email,
          profileImage: user?.profileImageUrl
        }}
        notifications={mockMetrics.recentAlerts.length}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="bg-white rounded-lg border p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Welcome back, {user?.firstName || 'General Manager'}
                </h2>
                <p className="text-gray-600">
                  Here's your system-wide overview for today. All metrics are updated in real-time.
                </p>
              </div>
              <div className="flex space-x-3">
                <DemoVideoModal 
                  role="general_manager"
                  triggerButton={
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4 mr-2" />
                      Watch Demo
                    </Button>
                  }
                />
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Add District
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="mb-8">
          <QuickStats stats={quickStats} />
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid grid-cols-5 w-full">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="districts">Districts</TabsTrigger>
            <TabsTrigger value="alerts">Alerts</TabsTrigger>
            <TabsTrigger value="system">System</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6">
              <MetricCard
                title="Referral SLA"
                value={`${mockMetrics.slaMetrics.referralSLA}%`}
                description="24-hour assignment target"
                icon={<Target className="w-4 h-4" />}
                color="green"
                progress={mockMetrics.slaMetrics.referralSLA}
                target={95}
                trend={{ value: 2.3, isPositive: true }}
              />
              
              <MetricCard
                title="Assessment SLA"
                value={`${mockMetrics.slaMetrics.assessmentSLA}%`}
                description="7-day completion target"
                icon={<CheckCircle className="w-4 h-4" />}
                color="blue"
                progress={mockMetrics.slaMetrics.assessmentSLA}
                target={95}
                trend={{ value: 1.2, isPositive: true }}
              />
              
              <MetricCard
                title="Service Delivery"
                value={`${mockMetrics.slaMetrics.serviceDeliverySLA}%`}
                description="On-time service delivery"
                icon={<Activity className="w-4 h-4" />}
                color="purple"
                progress={mockMetrics.slaMetrics.serviceDeliverySLA}
                target={98}
                trend={{ value: 0.8, isPositive: true }}
              />
              
              <MetricCard
                title="Escalations"
                value={`${mockMetrics.slaMetrics.escalationResolution}%`}
                description="48-hour resolution rate"
                icon={<AlertTriangle className="w-4 h-4" />}
                color="yellow"
                progress={mockMetrics.slaMetrics.escalationResolution}
                target={90}
                trend={{ value: -1.5, isPositive: false }}
              />
            </div>

            {/* Performance Highlights */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <Award className="w-5 h-5 mr-2 text-gold-500" />
                    Top Performing Districts
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {[
                    { name: 'Delhi NCR', score: 98.5, change: 2.1 },
                    { name: 'Mumbai', score: 97.2, change: 1.8 },
                    { name: 'Bangalore', score: 96.8, change: 0.5 }
                  ].map((district, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-gray-900">{district.name}</p>
                        <p className="text-sm text-gray-500">Overall Score</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-lg">{district.score}%</p>
                        <p className={`text-sm ${district.change > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {district.change > 0 ? '+' : ''}{district.change}%
                        </p>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <TrendingUp className="w-5 h-5 mr-2 text-green-500" />
                    Key Metrics Trend
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Client Satisfaction</span>
                        <span className="font-medium">94.2%</span>
                      </div>
                      <Progress value={94.2} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Staff Retention</span>
                        <span className="font-medium">89.7%</span>
                      </div>
                      <Progress value={89.7} className="h-2" />
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Revenue Growth</span>
                        <span className="font-medium">112.4%</span>
                      </div>
                      <Progress value={100} className="h-2" />
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <Zap className="w-5 h-5 mr-2 text-blue-500" />
                    Quick Actions
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <ActionButton
                    icon={<Users className="w-4 h-4" />}
                    label="Manage Users"
                    description="Add or modify user roles"
                    onClick={() => {}}
                    variant="secondary"
                  />
                  <ActionButton
                    icon={<BarChart3 className="w-4 h-4" />}
                    label="Generate Report"
                    description="Executive monthly report"
                    onClick={() => {}}
                    variant="primary"
                  />
                  <ActionButton
                    icon={<Settings className="w-4 h-4" />}
                    label="System Settings"
                    description="Configure system parameters"
                    onClick={() => {}}
                    variant="secondary"
                  />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Districts Tab */}
          <TabsContent value="districts" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <DistrictManagement />
              <StaffManagement />
            </div>
            <AdvancedRolePermissions />
          </TabsContent>

          {/* System Health Tab */}
          <TabsContent value="system" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl flex items-center">
                  <Activity className="w-6 h-6 mr-2" />
                  System Health Monitoring
                </CardTitle>
                <CardDescription>
                  Real-time status of all system components
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <StatusIndicator
                    status={mockMetrics.systemHealth.database}
                    label="Database"
                    description="PostgreSQL cluster"
                  />
                  <StatusIndicator
                    status={mockMetrics.systemHealth.apiResponse}
                    label="API Services"
                    description="Response time: 120ms"
                  />
                  <StatusIndicator
                    status={mockMetrics.systemHealth.authService}
                    label="Authentication"
                    description="OIDC service active"
                  />
                  <StatusIndicator
                    status={mockMetrics.systemHealth.storage}
                    label="File Storage"
                    description="85% capacity used"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Alerts Tab */}
          <TabsContent value="alerts" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl flex items-center">
                  <AlertTriangle className="w-6 h-6 mr-2" />
                  System Alerts & Notifications
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {mockMetrics.recentAlerts.map((alert) => (
                    <div 
                      key={alert.id} 
                      className={`p-4 rounded-lg border-l-4 ${
                        alert.type === 'critical' ? 'border-red-500 bg-red-50' :
                        alert.type === 'high' ? 'border-orange-500 bg-orange-50' :
                        alert.type === 'medium' ? 'border-yellow-500 bg-yellow-50' :
                        'border-blue-500 bg-blue-50'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <Badge className={
                              alert.type === 'critical' ? 'bg-red-500' :
                              alert.type === 'high' ? 'bg-orange-500' :
                              alert.type === 'medium' ? 'bg-yellow-500' :
                              'bg-blue-500'
                            }>
                              {alert.type.toUpperCase()}
                            </Badge>
                            <span className="text-sm text-gray-600">{alert.district}</span>
                          </div>
                          <p className="font-medium text-gray-900 mt-1">{alert.message}</p>
                          <p className="text-sm text-gray-500 mt-1">
                            {new Date(alert.timestamp).toLocaleString()}
                          </p>
                        </div>
                        <Button variant="outline" size="sm">
                          Resolve
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}