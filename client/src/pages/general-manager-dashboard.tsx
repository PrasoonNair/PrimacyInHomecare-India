import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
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
  Bell
} from "lucide-react";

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

export default function GeneralManagerDashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [, setLocation] = useLocation();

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
            <div className="flex items-center gap-3">
              <Crown className="w-8 h-8 text-purple-600" />
              <div>
                <h1 className="text-3xl font-bold text-gray-900">General Manager Dashboard</h1>
                <p className="text-gray-600">Cross-District Performance & System Oversight</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="px-3 py-1">
                <Crown className="w-4 h-4 mr-2" />
                Super Admin Access
              </Badge>
              <Button 
                variant="outline" 
                onClick={() => setLocation("/api/logout")}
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
          <Card className="shadow-lg">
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

          <Card className="shadow-lg">
            <CardContent className="p-6">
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

          <Card className="shadow-lg">
            <CardContent className="p-6">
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
                <Button 
                  className="w-full justify-start bg-purple-600 hover:bg-purple-700 text-white"
                  onClick={() => setLocation("/general-manager/multi-role-management")}
                  data-testid="button-multi-role-management"
                >
                  <Crown className="w-4 h-4 mr-2" />
                  Multi-Role User Management
                </Button>
                <Button 
                  variant="outline" 
                  className="w-full justify-start"
                  onClick={() => setLocation("/general-manager/cross-district-reports")}
                  data-testid="button-cross-district-reports"
                >
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Cross-District Performance Reports
                </Button>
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
      </main>
    </div>
  );
}