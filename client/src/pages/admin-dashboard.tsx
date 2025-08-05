import { useEffect, useState } from "react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import MobileNav from "@/components/layout/mobile-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Users, 
  Building2, 
  FileText, 
  Shield, 
  Activity, 
  IndianRupee,
  Settings,
  Database,
  AlertTriangle,
  TrendingUp,
  UserCheck,
  Clock,
  Plus,
  Crown,
  List,
  LayoutGrid,
  TestTube
} from "lucide-react";
import { useI18n } from "@/lib/i18n";
import QuickActions from "@/components/admin/quick-actions";
import AddTeamMemberModal from "@/components/admin/add-team-member-modal";
import TourTrigger from "@/components/admin/tour-trigger";
import OnboardingTour from "@/components/admin/onboarding-tour";
import RoleManagementModal from "@/components/admin/role-management-modal";
import ListViewNavigation from "@/components/dashboard/list-view-navigation";
import { useAutoTour } from "@/hooks/use-auto-tour";

interface AdminStats {
  totalUsers: number;
  totalClients: number;
  totalReferrals: number;
  totalCareTeamMembers: number;
  totalRevenue: number;
  systemUptime: string;
  activeAlerts: number;
  completedShifts: number;
  pendingAssessments: number;
  complianceScore: number;
}

interface SystemHealth {
  database: 'healthy' | 'warning' | 'error';
  apiResponse: 'healthy' | 'warning' | 'error';
  authService: 'healthy' | 'warning' | 'error';
  storage: 'healthy' | 'warning' | 'error';
}

export default function AdminDashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [, setLocation] = useLocation();
  const { t } = useI18n();
  const { shouldShowTour, completeTour, skipTour } = useAutoTour();
  const [showRoleManagementModal, setShowRoleManagementModal] = useState(false);

  // Check if user has admin access
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: t("unauthorized"),
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
    
    // Check if user has admin role
    if (user && !['administrator', 'general_manager'].includes(user.role || '')) {
      // Redirect to role assignment page
      setLocation("/admin/assign-role");
      return;
    }
  }, [isAuthenticated, isLoading, user, toast, t, setLocation]);

  const { data: adminStats, isLoading: statsLoading } = useQuery<AdminStats>({
    queryKey: ["/api/admin/stats"],
    enabled: isAuthenticated,
  });

  const { data: systemHealth, isLoading: healthLoading } = useQuery<SystemHealth>({
    queryKey: ["/api/admin/system-health"],
    enabled: isAuthenticated,
  });

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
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

  const adminStatCards = [
    {
      title: "Total Users",
      value: adminStats?.totalUsers || 0,
      change: "+5% from last month",
      icon: <Users className="w-6 h-6 text-blue-600" />,
      bgColor: "bg-blue-50",
      testId: "admin-stat-users"
    },
    {
      title: "Active Clients",
      value: adminStats?.totalClients || 0,
      change: "+12% from last month",
      icon: <UserCheck className="w-6 h-6 text-green-600" />,
      bgColor: "bg-green-50",
      testId: "admin-stat-clients"
    },
    {
      title: "Total Referrals",
      value: adminStats?.totalReferrals || 0,
      change: "+8% from last month",
      icon: <FileText className="w-6 h-6 text-purple-600" />,
      bgColor: "bg-purple-50",
      testId: "admin-stat-referrals"
    },
    {
      title: "Care Team Members",
      value: adminStats?.totalCareTeamMembers || 0,
      change: "+3% from last month",
      icon: <Building2 className="w-6 h-6 text-indigo-600" />,
      bgColor: "bg-indigo-50",
      testId: "admin-stat-care-team"
    },
    {
      title: "Total Revenue",
      value: adminStats?.totalRevenue ? `₹${adminStats.totalRevenue.toLocaleString('en-IN')}` : "₹0",
      change: "+15% from last month",
      icon: <IndianRupee className="w-6 h-6 text-emerald-600" />,
      bgColor: "bg-emerald-50",
      testId: "admin-stat-revenue"
    },
    {
      title: "System Uptime",
      value: adminStats?.systemUptime || "99.9%",
      change: "Last 30 days",
      icon: <Activity className="w-6 h-6 text-cyan-600" />,
      bgColor: "bg-cyan-50",
      testId: "admin-stat-uptime"
    },
    {
      title: "Active Alerts",
      value: adminStats?.activeAlerts || 0,
      change: "-2 from yesterday",
      icon: <AlertTriangle className="w-6 h-6 text-orange-600" />,
      bgColor: "bg-orange-50",
      testId: "admin-stat-alerts"
    },
    {
      title: "Compliance Score",
      value: `${adminStats?.complianceScore || 95}%`,
      change: "+2% from last audit",
      icon: <Shield className="w-6 h-6 text-teal-600" />,
      bgColor: "bg-teal-50",
      testId: "admin-stat-compliance"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900" data-testid="title-admin-dashboard">
                Super Admin Dashboard
              </h1>
              <p className="text-gray-600 mt-2">
                Comprehensive system overview and management controls
              </p>
            </div>
            <div className="flex items-center gap-3">
              <TourTrigger />
            </div>
          </div>
        </div>

        {/* System Health Status */}
        <Card className="mb-8 shadow-material-1" data-testid="system-health-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5" />
              System Health Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            {healthLoading ? (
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
                <div className="text-center" data-testid="health-database">
                  <p className="text-sm font-medium text-gray-600">Database</p>
                  <Badge className={`mt-1 ${getHealthColor(systemHealth?.database || 'healthy')}`}>
                    {systemHealth?.database || 'Healthy'}
                  </Badge>
                </div>
                <div className="text-center" data-testid="health-api">
                  <p className="text-sm font-medium text-gray-600">API Response</p>
                  <Badge className={`mt-1 ${getHealthColor(systemHealth?.apiResponse || 'healthy')}`}>
                    {systemHealth?.apiResponse || 'Healthy'}
                  </Badge>
                </div>
                <div className="text-center" data-testid="health-auth">
                  <p className="text-sm font-medium text-gray-600">Auth Service</p>
                  <Badge className={`mt-1 ${getHealthColor(systemHealth?.authService || 'healthy')}`}>
                    {systemHealth?.authService || 'Healthy'}
                  </Badge>
                </div>
                <div className="text-center" data-testid="health-storage">
                  <p className="text-sm font-medium text-gray-600">Storage</p>
                  <Badge className={`mt-1 ${getHealthColor(systemHealth?.storage || 'healthy')}`}>
                    {systemHealth?.storage || 'Healthy'}
                  </Badge>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Admin Statistics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {adminStatCards.map((stat, index) => (
            <Card key={index} className="shadow-material-1" data-testid={stat.testId}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">{stat.title}</p>
                    <p className="text-3xl font-bold text-gray-900 mt-2">{stat.value}</p>
                    <p className="text-xs text-gray-500 mt-2 flex items-center">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      {stat.change}
                    </p>
                  </div>
                  <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                    {stat.icon}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Quick Actions Bar */}
        <div className="mb-8">
          <div className="flex flex-wrap gap-4">
            <Button
              onClick={() => setLocation("/referrals/new")}
              className="bg-primary-500 text-white hover:bg-primary-600"
              data-testid="admin-quick-new-referral"
            >
              <FileText className="w-4 h-4 mr-2" />
              New Referral
            </Button>
            
            <AddTeamMemberModal
              trigger={
                <Button
                  variant="outline"
                  className="border-indigo-500 text-indigo-600 hover:bg-indigo-50"
                  data-testid="admin-quick-add-member"
                >
                  <Users className="w-4 h-4 mr-2" />
                  Add Team Member
                </Button>
              }
            />
            
            <Button
              variant="outline"
              onClick={() => setLocation("/reports")}
              className="border-green-500 text-green-600 hover:bg-green-50"
              data-testid="admin-quick-reports"
            >
              <TrendingUp className="w-4 h-4 mr-2" />
              Generate Reports
            </Button>
            
            <Button
              variant="outline"
              onClick={() => setLocation("/shift-reports")}
              className="border-purple-500 text-purple-600 hover:bg-purple-50"
              data-testid="admin-quick-shift-reports"
            >
              <Clock className="w-4 h-4 mr-2" />
              Shift Reports
            </Button>
          </div>
        </div>

        {/* Admin Actions Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Quick Actions */}
          <QuickActions />

          {/* User Management */}
          <Card className="shadow-material-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                User Management
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => setLocation("/admin/users")}
                data-testid="button-manage-users"
              >
                <Users className="w-4 h-4 mr-2" />
                View All Users
              </Button>
              {user?.role === 'general_manager' ? (
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setShowRoleManagementModal(true)}
                  data-testid="button-user-roles"
                >
                  <Crown className="w-4 h-4 mr-2" />
                  Multi-Role Management
                </Button>
              ) : (
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setLocation("/admin/roles")}
                  data-testid="button-user-roles"
                >
                  <Shield className="w-4 h-4 mr-2" />
                  Manage User Roles
                </Button>
              )}
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => setLocation("/admin/permissions")}
                data-testid="button-user-permissions"
              >
                <Settings className="w-4 h-4 mr-2" />
                User Permissions
              </Button>
            </CardContent>
          </Card>

          {/* System Management */}
          <Card className="shadow-material-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                System Management
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => setLocation("/admin/settings")}
                data-testid="button-system-settings"
              >
                <Settings className="w-4 h-4 mr-2" />
                System Settings
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => setLocation("/admin/database")}
                data-testid="button-database-management"
              >
                <Database className="w-4 h-4 mr-2" />
                Database Management
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => setLocation("/admin/audit-logs")}
                data-testid="button-audit-logs"
              >
                <Clock className="w-4 h-4 mr-2" />
                View Audit Logs
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start bg-orange-50 text-orange-600 hover:bg-orange-100"
                onClick={() => setLocation("/admin/testing")}
                data-testid="button-admin-testing-portal"
              >
                <TestTube className="w-4 h-4 mr-2" />
                Admin Testing Portal
              </Button>
            </CardContent>
          </Card>

          {/* Reports & Analytics */}
          <Card className="shadow-material-1">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                Reports & Analytics
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => setLocation("/reports")}
                data-testid="button-system-reports"
              >
                <FileText className="w-4 h-4 mr-2" />
                System Reports
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => setLocation("/admin/metrics")}
                data-testid="button-performance-metrics"
              >
                <Activity className="w-4 h-4 mr-2" />
                Performance Metrics
              </Button>
              <Button 
                variant="outline" 
                className="w-full justify-start"
                onClick={() => setLocation("/admin/export")}
                data-testid="button-export-data"
              >
                <Database className="w-4 h-4 mr-2" />
                Export Data
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Admin List View Navigation */}
        <div className="mt-8">
          <ListViewNavigation
            title="System Management Overview"
            items={[
              {
                id: "users",
                title: "User Management",
                subtitle: `${adminStats?.totalUsers || 0} total users`,
                status: "active",
                priority: "high",
                date: new Date().toISOString(),
                assignedTo: "Admin",
                type: "admin",
                actions: ['view', 'manage']
              },
              {
                id: "referrals",
                title: "Referral System",
                subtitle: `${adminStats?.totalReferrals || 0} total referrals`,
                status: "active",
                priority: "high",
                date: new Date().toISOString(),
                assignedTo: "System",
                type: "admin",
                actions: ['view', 'manage']
              },
              {
                id: "careteam",
                title: "Care Team Management",
                subtitle: `${adminStats?.totalCareTeamMembers || 0} team members`,
                status: "active",
                priority: "medium",
                date: new Date().toISOString(),
                assignedTo: "HR",
                type: "admin",
                actions: ['view', 'manage']
              }
            ]}
            viewType="referrals"
            onItemClick={(item) => setLocation(`/admin/${item.id}`)}
            isLoading={statsLoading}
            showFilters={false}
            showSearch={true}
            columns={['title', 'status', 'assignedTo']}
          />
        </div>
      </main>

      <MobileNav />
      
      {/* Auto-triggered Onboarding Tour */}
      <OnboardingTour
        isVisible={shouldShowTour}
        onComplete={completeTour}
        onSkip={skipTour}
      />
      
      {/* Role Management Modal - Only for Super Admin */}
      {user?.role === 'general_manager' && (
        <RoleManagementModal 
          isOpen={showRoleManagementModal}
          onClose={() => setShowRoleManagementModal(false)}
        />
      )}
    </div>
  );
}