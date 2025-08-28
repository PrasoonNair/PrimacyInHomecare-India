import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { 
  DashboardHeader, 
  MetricCard, 
  ActionButton,
  QuickStats 
} from "@/components/ui/enhanced-dashboard";
import { WorkflowCard } from "@/components/ui/workflow-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CopyrightFooter } from "@/components/ui/copyright-footer";
import DemoVideoModal from "@/components/demo/DemoVideoModal";
import KPIDashboard from "@/components/kpi/kpi-dashboard";
import KPIOverview from "@/components/kpi/kpi-overview";
import WorkflowDashboard from "@/components/workflow/workflow-dashboard";
import { getAdministratorKPIs } from "@/components/kpi/role-specific-kpis";
import QuickSearchButton from "@/components/search/QuickSearchButton";
import GlobalSearch from "@/components/search/GlobalSearch";
import AIInsightsEngine from "@/components/ai/AIInsightsEngine";
import AutomatedSuggestions from "@/components/ai/AutomatedSuggestions";
import UnifiedWorkflowEngine from "@/components/workflow/UnifiedWorkflowEngine";
import EmotionDashboard from "@/components/emotion/EmotionDashboard";
import StaffListView from "@/components/admin/StaffListView";
import ClientListView from "@/components/admin/ClientListView";
import { QuickActions } from "@/components/ui/quick-actions";
import { OnboardingGuide } from "@/components/ui/onboarding-guide";
import { LoadingOverlay } from "@/components/ui/loading-overlay";
import { SmoothTransition } from "@/components/ui/smooth-transition";
import { 
  Shield, 
  Users, 
  FileText, 
  Clock, 
  CheckCircle,
  TrendingUp,
  MapPin,
  IndianRupee,
  Building2,
  UserCheck,
  Plus,
  Eye,
  Filter,
  Search,
  BarChart3,
  Calendar,
  AlertTriangle,
  DollarSign,
  Calculator
} from "lucide-react";

interface AdministratorMetrics {
  districtMetrics: {
    districtName: string;
    activeReferrals: number;
    assignedImplementors: number;
    pendingApprovals: number;
    monthlyRevenue: number;
  };
  referralKanban: {
    newReferrals: number;
    assigned: number;
    inProgress: number;
    completed: number;
  };
  careTeamOverview: {
    totalCareStaff: number;
    activeToday: number;
    pendingOnboarding: number;
    complianceRate: number;
  };
  kpiTargets: {
    referralAllocation24h: number;
    careTeamOnboarding5days: number;
    invoiceAccuracy: number;
    clientSatisfaction: number;
  };
}

export default function EnhancedAdministratorDashboard() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [selectedDistrict, setSelectedDistrict] = useState("mumbai");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  
  // Get Administrator-specific KPIs
  const adminKPIs = getAdministratorKPIs(user?.district || "Mumbai");

  // Mock metrics data
  const mockMetrics: AdministratorMetrics = {
    districtMetrics: {
      districtName: "Mumbai District",
      activeReferrals: 84,
      assignedImplementors: 12,
      pendingApprovals: 7,
      monthlyRevenue: 1250000
    },
    referralKanban: {
      newReferrals: 23,
      assigned: 45,
      inProgress: 31,
      completed: 156
    },
    careTeamOverview: {
      totalCareStaff: 45,
      activeToday: 38,
      pendingOnboarding: 3,
      complianceRate: 96
    },
    kpiTargets: {
      referralAllocation24h: 98.5,
      careTeamOnboarding5days: 94.2,
      invoiceAccuracy: 99.1,
      clientSatisfaction: 91.8
    }
  };

  const quickStats = [
    { label: 'Active Referrals', value: mockMetrics.districtMetrics.activeReferrals, icon: <FileText className="w-4 h-4" />, color: 'bg-blue-100 text-blue-600' },
    { label: 'Care Staff', value: mockMetrics.careTeamOverview.totalCareStaff, icon: <Users className="w-4 h-4" />, color: 'bg-green-100 text-green-600' },
    { label: 'Pending Tasks', value: mockMetrics.districtMetrics.pendingApprovals, icon: <Clock className="w-4 h-4" />, color: 'bg-orange-100 text-orange-600' },
    { label: 'Revenue (₹)', value: `${(mockMetrics.districtMetrics.monthlyRevenue / 100000).toFixed(1)}L`, icon: <IndianRupee className="w-4 h-4" />, color: 'bg-purple-100 text-purple-600' }
  ];

  const mockReferrals = [
    {
      id: 'REF001',
      title: 'Diabetes Care - Mrs. Sharma',
      description: 'Comprehensive diabetes management program',
      type: 'referral' as const,
      status: 'new' as const,
      priority: 'high' as const,
      client: {
        name: 'Mrs. Priya Sharma',
        age: 68,
        location: 'Andheri West, Mumbai',
        phone: '+91 98765 43210'
      },
      createdAt: '2025-08-05T09:00:00Z',
      dueDate: '2025-08-06T17:00:00Z',
      tags: ['diabetes', 'elderly', 'urgent']
    },
    {
      id: 'REF002', 
      title: 'Post-Surgery Care - Mr. Patel',
      description: 'Recovery assistance after knee replacement',
      type: 'referral' as const,
      status: 'in_progress' as const,
      priority: 'medium' as const,
      client: {
        name: 'Mr. Rajesh Patel',
        age: 55,
        location: 'Bandra East, Mumbai'
      },
      assignee: {
        name: 'Dr. Sarah Johnson',
        role: 'Implementor'
      },
      createdAt: '2025-08-04T14:30:00Z',
      progress: 65,
      tags: ['surgery', 'mobility', 'rehab']
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader
        title="District Operations"
        subtitle={`${mockMetrics.districtMetrics.districtName} • Administrator Panel`}
        roleIcon={<Shield className="w-5 h-5" />}
        user={{
          name: user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : user?.email,
          email: user?.email,
          profileImage: user?.profileImageUrl
        }}
        notifications={mockMetrics.districtMetrics.pendingApprovals}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="bg-white rounded-lg border p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Welcome back, {user?.firstName || 'Administrator'}
                </h2>
                <p className="text-gray-600">
                  Manage district operations, referral assignments, and care team coordination from your central dashboard.
                </p>
              </div>
              <div className="flex space-x-3">
                <DemoVideoModal 
                  role="administrator"
                  triggerButton={
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4 mr-2" />
                      Watch Demo
                    </Button>
                  }
                />
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-2" />
                  New Referral
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="mb-8">
          <QuickStats stats={quickStats} />
        </div>

        <Tabs defaultValue="kanban" className="space-y-6">
          <TabsList className="grid grid-cols-10 w-full">
            <TabsTrigger value="kanban">Kanban</TabsTrigger>
            <TabsTrigger value="kpis">KPIs</TabsTrigger>
            <TabsTrigger value="workflow">Workflow</TabsTrigger>
            <TabsTrigger value="staff">Staff & Salary</TabsTrigger>
            <TabsTrigger value="clients">Clients</TabsTrigger>
            <TabsTrigger value="care-teams">Teams</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="emotions">Emotions</TabsTrigger>
            <TabsTrigger value="invoices">Invoices</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>

          {/* Referral Kanban */}
          <TabsContent value="kanban" className="space-y-6">
            {/* KPI Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <MetricCard
                title="24h Assignment SLA"
                value={`${mockMetrics.kpiTargets.referralAllocation24h}%`}
                description="Target: ≥95%"
                icon={<Clock className="w-4 h-4" />}
                color="green"
                progress={mockMetrics.kpiTargets.referralAllocation24h}
                target={95}
                trend={{ value: 1.5, isPositive: true }}
              />
              
              <MetricCard
                title="Care Team Onboarding"
                value={`${mockMetrics.kpiTargets.careTeamOnboarding5days}%`}
                description="5-day target"
                icon={<UserCheck className="w-4 h-4" />}
                color="blue"
                progress={mockMetrics.kpiTargets.careTeamOnboarding5days}
                target={100}
                trend={{ value: 2.3, isPositive: true }}
              />
              
              <MetricCard
                title="Invoice Accuracy"
                value={`${mockMetrics.kpiTargets.invoiceAccuracy}%`}
                description="Target: ≥98%"
                icon={<CheckCircle className="w-4 h-4" />}
                color="purple"
                progress={mockMetrics.kpiTargets.invoiceAccuracy}
                target={98}
                trend={{ value: 0.5, isPositive: true }}
              />
              
              <MetricCard
                title="Client Satisfaction"
                value={`${mockMetrics.kpiTargets.clientSatisfaction}%`}
                description="Target: ≥90%"
                icon={<TrendingUp className="w-4 h-4" />}
                color="green"
                progress={mockMetrics.kpiTargets.clientSatisfaction}
                target={90}
                trend={{ value: 1.8, isPositive: true }}
              />
            </div>

            {/* Kanban Board */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">New Referrals</CardTitle>
                    <Badge className="bg-blue-100 text-blue-700">
                      {mockMetrics.referralKanban.newReferrals}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {mockReferrals.filter(r => r.status === 'new').map(referral => (
                    <WorkflowCard
                      key={referral.id}
                      {...referral}
                      onView={() => {}}
                      onEdit={() => {}}
                      onAssign={() => {}}
                    />
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Assigned</CardTitle>
                    <Badge className="bg-yellow-100 text-yellow-700">
                      {mockMetrics.referralKanban.assigned}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {mockReferrals.filter(r => r.status === 'in_progress').map(referral => (
                    <WorkflowCard
                      key={referral.id}
                      {...referral}
                      onView={() => {}}
                      onEdit={() => {}}
                    />
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">In Progress</CardTitle>
                    <Badge className="bg-orange-100 text-orange-700">
                      {mockMetrics.referralKanban.inProgress}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-gray-500 text-center py-4">
                    Assessment in progress...
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Completed</CardTitle>
                    <Badge className="bg-green-100 text-green-700">
                      {mockMetrics.referralKanban.completed}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-4">
                    <CheckCircle className="w-8 h-8 text-green-500 mx-auto mb-2" />
                    <p className="text-sm text-gray-500">All caught up!</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* KPIs Tab */}
          <TabsContent value="kpis" className="space-y-6">
            <KPIDashboard 
              role="administrator"
              metrics={adminKPIs}
              title="Administrator KPIs"
              showTrends={true}
              compact={false}
            />
          </TabsContent>

          {/* Workflow Tab */}
          <TabsContent value="workflow" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <WorkflowDashboard userRole="administrator" />
                <UnifiedWorkflowEngine role="administrator" showAutomation={true} />
              </div>
              <div className="space-y-6">
                <AIInsightsEngine role="administrator" compact={false} />
                <AutomatedSuggestions role="administrator" />
              </div>
            </div>
          </TabsContent>

          {/* Staff & Salary Tab */}
          <TabsContent value="staff" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="w-5 h-5" />
                    Staff Management
                  </CardTitle>
                  <CardDescription>
                    Manage team members and assignments in your district
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Button 
                      className="w-full" 
                      onClick={() => navigate('/staff-management')}
                      data-testid="button-staff-directory"
                    >
                      <Users className="w-4 h-4 mr-2" />
                      Staff Directory
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => navigate('/team-management')}
                      data-testid="button-add-team-member"
                    >
                      <Plus className="w-4 h-4 mr-2" />
                      Add Member
                    </Button>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="w-5 h-5" />
                    Salary Management
                  </CardTitle>
                  <CardDescription>
                    Review and approve salary recommendations for your district
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="bg-blue-50 dark:bg-blue-950/20 p-3 rounded-lg">
                    <div className="text-sm font-medium text-blue-700 dark:text-blue-300 mb-1">
                      3 Pending Reviews
                    </div>
                    <div className="text-xs text-blue-600 dark:text-blue-400">
                      District salary recommendations awaiting approval
                    </div>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    <Button 
                      className="w-full" 
                      onClick={() => navigate('/hr-dashboard')}
                      data-testid="button-hr-salary-dashboard"
                    >
                      <DollarSign className="w-4 h-4 mr-2" />
                      HR Salary Dashboard
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      onClick={() => window.open('/salary-management', '_blank')}
                      data-testid="button-full-salary-system"
                    >
                      <Calculator className="w-4 h-4 mr-2" />
                      Full Salary System
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            {/* District Staff Overview */}
            <Card>
              <CardHeader>
                <CardTitle>District Staff Overview</CardTitle>
                <CardDescription>
                  Current staffing levels and salary compliance in your district
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">{mockMetrics.careTeamOverview.totalCareStaff}</div>
                    <div className="text-sm text-blue-700">Total Staff</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">{mockMetrics.careTeamOverview.activeToday}</div>
                    <div className="text-sm text-green-700">Active Today</div>
                  </div>
                  <div className="text-center p-4 bg-orange-50 dark:bg-orange-950/20 rounded-lg">
                    <div className="text-2xl font-bold text-orange-600">₹18,500</div>
                    <div className="text-sm text-orange-700">Avg Salary</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 dark:bg-purple-950/20 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">96%</div>
                    <div className="text-sm text-purple-700">Compliance</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Clients Tab */}
          <TabsContent value="clients" className="space-y-6">
            <ClientListView userRole="administrator" />
          </TabsContent>

          {/* Emotions Tab */}
          <TabsContent value="emotions" className="space-y-6">
            <EmotionDashboard role="administrator" district={null} />
          </TabsContent>

          {/* Care Teams Tab */}
          <TabsContent value="care-teams" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <MetricCard
                title="Total Care Staff"
                value={mockMetrics.careTeamOverview.totalCareStaff}
                description="Active district staff"
                icon={<Users className="w-4 h-4" />}
                color="blue"
                trend={{ value: 5.2, isPositive: true }}
              />
              
              <MetricCard
                title="Active Today"
                value={mockMetrics.careTeamOverview.activeToday}
                description="Currently on duty"
                icon={<UserCheck className="w-4 h-4" />}
                color="green"
                progress={(mockMetrics.careTeamOverview.activeToday / mockMetrics.careTeamOverview.totalCareStaff) * 100}
              />
              
              <MetricCard
                title="Compliance Rate"
                value={`${mockMetrics.careTeamOverview.complianceRate}%`}
                description="Training & certification"
                icon={<Shield className="w-4 h-4" />}
                color="purple"
                progress={mockMetrics.careTeamOverview.complianceRate}
                target={95}
              />
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Care Team Management</CardTitle>
                <CardDescription>
                  Manage care worker assignments, schedules, and performance
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <ActionButton
                    icon={<Plus className="w-4 h-4" />}
                    label="Add Care Worker"
                    description="Onboard new team member"
                    onClick={() => navigate('/team-management')}
                    variant="primary"
                  />
                  <ActionButton
                    icon={<Calendar className="w-4 h-4" />}
                    label="Shift Schedule"
                    description="Manage work schedules"
                    onClick={() => navigate('/shift-calendar')}
                    variant="secondary"
                  />
                  <ActionButton
                    icon={<BarChart3 className="w-4 h-4" />}
                    label="Performance Review"
                    description="Staff evaluations"
                    onClick={() => navigate('/performance')}
                    variant="secondary"
                  />
                  <div className="flex flex-col items-center gap-2">
                    <QuickSearchButton 
                      variant="outline" 
                      className="w-full h-20 flex-col gap-2"
                    />
                    <p className="text-xs text-gray-500 text-center">Quick access to all features</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>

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