import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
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
import ResourceForecastingDashboard from "@/components/gm/ResourceForecastingDashboard";
import AddTeamMemberModal from "@/components/admin/add-team-member-modal";
import ReferralForm from "@/components/forms/referral-form";
import QuickSearchButton from "@/components/search/QuickSearchButton";
import GlobalSearch from "@/components/search/GlobalSearch";
import KPIDashboard from "@/components/kpi/kpi-dashboard";
import AIInsightsEngine from "@/components/ai/AIInsightsEngine";
import AutomatedSuggestions from "@/components/ai/AutomatedSuggestions";
import UnifiedWorkflowEngine from "@/components/workflow/UnifiedWorkflowEngine";
import KPIOverview from "@/components/kpi/kpi-overview";
import WorkflowDashboard from "@/components/workflow/workflow-dashboard";
import { getGeneralManagerKPIs } from "@/components/kpi/role-specific-kpis";
import EmotionDashboard from "@/components/emotion/EmotionDashboard";
import StaffListView from "@/components/admin/StaffListView";
import ClientListView from "@/components/admin/ClientListView";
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
  Clock,
  UserPlus,
  FileText,
  UserCog,
  Database,
  Calculator
} from "lucide-react";
import { CopyrightFooter } from "@/components/ui/copyright-footer";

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
  const [, navigate] = useLocation();
  const [showReferralForm, setShowReferralForm] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  
  // Get GM-specific KPIs
  const gmKPIs = getGeneralManagerKPIs();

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
                <AddTeamMemberModal 
                  trigger={
                    <Button variant="outline" size="sm">
                      <UserPlus className="w-4 h-4 mr-2" />
                      Add Staff
                    </Button>
                  }
                />
                <Button 
                  onClick={() => setShowReferralForm(true)}
                  className="bg-green-600 hover:bg-green-700"
                >
                  <FileText className="w-4 h-4 mr-2" />
                  New Referral
                </Button>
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

        {/* KPI Overview */}
        <div className="mb-8">
          <KPIOverview 
            role="general_manager"
            metrics={gmKPIs.slice(0, 4).map(kpi => ({
              id: kpi.id,
              title: kpi.title,
              value: kpi.value,
              target: kpi.target,
              unit: kpi.unit,
              status: kpi.status,
              trend: {
                direction: kpi.trend.direction,
                percentage: kpi.trend.percentage
              }
            }))}
          />
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid grid-cols-11 w-full">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="kpis">KPIs</TabsTrigger>
            <TabsTrigger value="workflow">Workflow</TabsTrigger>
            <TabsTrigger value="staff">Staff & Salary</TabsTrigger>
            <TabsTrigger value="clients">Clients</TabsTrigger>
            <TabsTrigger value="referrals">Referrals</TabsTrigger>
            <TabsTrigger value="districts">Districts</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="emotions">Emotions</TabsTrigger>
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
                  <AddTeamMemberModal 
                    trigger={
                      <ActionButton
                        icon={<UserPlus className="w-4 h-4" />}
                        label="Add Staff Member"
                        description="Recruit new team members"
                        onClick={() => {}}
                        variant="primary"
                      />
                    }
                  />
                  <ActionButton
                    icon={<FileText className="w-4 h-4" />}
                    label="New Referral"
                    description="Create client referral"
                    onClick={() => setShowReferralForm(true)}
                    variant="primary"
                  />
                  <ActionButton
                    icon={<BarChart3 className="w-4 h-4" />}
                    label="Generate Report"
                    description="Executive monthly report"
                    onClick={() => navigate('/reports')}
                    variant="secondary"
                  />
                  <ActionButton
                    icon={<Settings className="w-4 h-4" />}
                    label="System Settings"
                    description="Configure system parameters"
                    onClick={() => navigate('/settings')}
                    variant="secondary"
                  />
                  <div className="flex flex-col gap-2">
                    <QuickSearchButton 
                      variant="outline" 
                      className="w-full flex-col gap-1 h-auto py-3"
                    />
                    <p className="text-xs text-gray-500 text-center">Quick access to all features</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* KPIs Tab */}
          <TabsContent value="kpis" className="space-y-6">
            <KPIDashboard 
              role="general_manager"
              metrics={gmKPIs}
              title="General Manager KPIs"
              showTrends={true}
              compact={false}
            />
          </TabsContent>

          {/* Staff Management Tab */}
          <TabsContent value="staff" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Cross-District Staff
                  </CardTitle>
                  <CardDescription>
                    Manage staff across all districts and regions
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button 
                    className="w-full" 
                    onClick={() => navigate('/staff-management')}
                    data-testid="button-cross-district-staff"
                  >
                    <Users className="w-4 h-4 mr-2" />
                    All Staff Directory
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => navigate('/team-management')}
                    data-testid="button-manage-districts"
                  >
                    <Building2 className="w-4 h-4 mr-2" />
                    District Management
                  </Button>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5" />
                    Salary Oversight
                  </CardTitle>
                  <CardDescription>
                    Company-wide salary management and approvals
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="bg-orange-50 dark:bg-orange-950/20 p-3 rounded-lg">
                    <div className="text-sm font-medium text-orange-700 dark:text-orange-300 mb-1">
                      8 Approvals Needed
                    </div>
                    <div className="text-xs text-orange-600 dark:text-orange-400">
                      Cross-district salary recommendations
                    </div>
                  </div>
                  <Button 
                    className="w-full" 
                    onClick={() => navigate('/hr-dashboard')}
                    data-testid="button-gm-salary-dashboard"
                  >
                    <DollarSign className="w-4 h-4 mr-2" />
                    HR Salary Center
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full"
                    onClick={() => window.open('/salary-management', '_blank')}
                    data-testid="button-gm-full-salary-system"
                  >
                    <Calculator className="w-4 h-4 mr-2" />
                    Complete System
                  </Button>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Building2 className="w-5 h-5" />
                    Cross-District Metrics
                  </CardTitle>
                  <CardDescription>
                    Staff performance across all regions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Total Staff</span>
                      <span className="font-semibold">{mockMetrics.crossDistrictMetrics.totalRevenue ? '127' : '0'}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Active Districts</span>
                      <span className="font-semibold">{mockMetrics.crossDistrictMetrics.totalDistricts}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Avg Salary</span>
                      <span className="font-semibold">₹19,200</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Compliance</span>
                      <span className="font-semibold text-green-600">{mockMetrics.crossDistrictMetrics.staffCompliance}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <StaffManagement />
              <AdvancedRolePermissions />
            </div>
          </TabsContent>

          {/* Clients Tab */}
          <TabsContent value="clients" className="space-y-6">
            <ClientListView userRole="general_manager" />
          </TabsContent>

          {/* Referrals Tab */}
          <TabsContent value="referrals" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-xl flex items-center">
                    <FileText className="w-6 h-6 mr-2" />
                    Referral Management
                  </CardTitle>
                  <CardDescription>
                    Create and manage client referrals across all districts
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <h3 className="text-lg font-semibold">Recent Referrals</h3>
                      <Button 
                        onClick={() => setShowReferralForm(true)}
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        New Referral
                      </Button>
                    </div>
                    
                    <div className="space-y-3">
                      {[
                        { id: 'REF-001', client: 'Rajesh Kumar', district: 'Mumbai', status: 'pending', priority: 'high' },
                        { id: 'REF-002', client: 'Priya Sharma', district: 'Delhi', status: 'assigned', priority: 'medium' },
                        { id: 'REF-003', client: 'Mohammed Ali', district: 'Bangalore', status: 'in_progress', priority: 'low' },
                        { id: 'REF-004', client: 'Sunita Devi', district: 'Chennai', status: 'completed', priority: 'medium' }
                      ].map((referral, index) => (
                        <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                          <div className="flex-1">
                            <div className="flex items-center space-x-2">
                              <span className="font-medium">{referral.id}</span>
                              <Badge className={
                                referral.priority === 'high' ? 'bg-red-500' :
                                referral.priority === 'medium' ? 'bg-orange-500' :
                                'bg-blue-500'
                              }>
                                {referral.priority}
                              </Badge>
                            </div>
                            <p className="text-sm text-gray-600">{referral.client} • {referral.district}</p>
                          </div>
                          <Badge variant={
                            referral.status === 'pending' ? 'secondary' :
                            referral.status === 'assigned' ? 'default' :
                            referral.status === 'in_progress' ? 'outline' :
                            'default'
                          }>
                            {referral.status.replace('_', ' ')}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Referral Statistics</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">342</div>
                      <div className="text-sm text-blue-800">Total Active</div>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">24</div>
                      <div className="text-sm text-green-800">This Week</div>
                    </div>
                    <div className="bg-orange-50 p-4 rounded-lg">
                      <div className="text-2xl font-bold text-orange-600">8</div>
                      <div className="text-sm text-orange-800">Pending Assignment</div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-medium">By Priority</h4>
                    <div className="space-y-1">
                      <div className="flex justify-between text-sm">
                        <span>High Priority</span>
                        <span className="font-medium">12</span>
                      </div>
                      <Progress value={12} className="h-2" />
                      <div className="flex justify-between text-sm">
                        <span>Medium Priority</span>
                        <span className="font-medium">68</span>
                      </div>
                      <Progress value={68} className="h-2" />
                      <div className="flex justify-between text-sm">
                        <span>Low Priority</span>
                        <span className="font-medium">20</span>
                      </div>
                      <Progress value={20} className="h-2" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Workflow Tab */}
          <TabsContent value="workflow" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <WorkflowDashboard userRole="general_manager" />
                <UnifiedWorkflowEngine role="general_manager" showAutomation={true} />
              </div>
              <div className="space-y-6">
                <AutomatedSuggestions role="general_manager" />
              </div>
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

          {/* Performance Tab */}
          <TabsContent value="performance" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <ResourceForecastingDashboard />
              </div>
              <div className="space-y-6">
                <AIInsightsEngine role="general_manager" compact={false} />
                <AutomatedSuggestions role="general_manager" />
              </div>
            </div>
          </TabsContent>

          {/* Emotions Tab */}
          <TabsContent value="emotions" className="space-y-6">
            <EmotionDashboard role="general_manager" district={null} />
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

      {/* Referral Form Modal */}
      {showReferralForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b p-4 flex items-center justify-between">
              <h2 className="text-xl font-bold">Create New Referral</h2>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowReferralForm(false)}
              >
                Cancel
              </Button>
            </div>
            <div className="p-6">
              <ReferralForm
                onSuccess={() => {
                  setShowReferralForm(false);
                  toast({
                    title: "Success",
                    description: "Referral created successfully!"
                  });
                }}
                onCancel={() => setShowReferralForm(false)}
              />
            </div>
          </div>
        </div>
      )}

      {/* Global Search Modal */}
      {isSearchOpen && (
        <GlobalSearch 
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)} 
          onNavigate={(path) => {
            setIsSearchOpen(false);
            // Handle navigation if needed
          }}
        />
      )}
      
      <CopyrightFooter className="px-4 py-8" />
    </div>
  );
}