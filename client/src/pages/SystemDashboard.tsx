import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import UserFriendlyWrapper from "@/components/management/UserFriendlyWrapper";
import SystemOverview from "@/components/management/SystemOverview";
import UnifiedNavigation from "@/components/navigation/UnifiedNavigation";
import { CopyrightFooter } from "@/components/ui/copyright-footer";
import { 
  Activity, 
  Settings, 
  BarChart3, 
  Users, 
  Shield, 
  Zap, 
  Bell, 
  Database,
  TrendingUp,
  CheckCircle,
  AlertTriangle,
  Clock,
  Target,
  Building2,
  DollarSign,
  FileText,
  Calendar,
  Heart,
  Plus,
  Eye,
  RefreshCw
} from "lucide-react";

interface SystemHealthMetric {
  id: string;
  name: string;
  status: 'healthy' | 'warning' | 'error';
  value: string;
  description: string;
  lastUpdated: string;
}

const systemHealthMetrics: SystemHealthMetric[] = [
  {
    id: 'database',
    name: 'Database Performance',
    status: 'healthy',
    value: '99.8%',
    description: 'Database uptime and response time',
    lastUpdated: '2 minutes ago'
  },
  {
    id: 'api',
    name: 'API Response Time',
    status: 'healthy',
    value: '145ms',
    description: 'Average API response time',
    lastUpdated: '1 minute ago'
  },
  {
    id: 'auth',
    name: 'Authentication System',
    status: 'healthy',
    value: '100%',
    description: 'User authentication success rate',
    lastUpdated: '3 minutes ago'
  },
  {
    id: 'workflows',
    name: 'Workflow Automation',
    status: 'warning',
    value: '87%',
    description: 'Automated workflow success rate',
    lastUpdated: '5 minutes ago'
  },
  {
    id: 'notifications',
    name: 'Notification Delivery',
    status: 'healthy',
    value: '96%',
    description: 'Notification delivery success rate',
    lastUpdated: '4 minutes ago'
  },
  {
    id: 'integrations',
    name: 'External Integrations',
    status: 'warning',
    value: '82%',
    description: 'Third-party integration status',
    lastUpdated: '7 minutes ago'
  }
];

interface QuickSystemAction {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  route: string;
  category: string;
  priority: 'high' | 'medium' | 'low';
}

const quickSystemActions: QuickSystemAction[] = [
  {
    id: 'new-referral',
    label: 'Create Referral',
    description: 'Start a new client referral',
    icon: <Plus className="w-4 h-4" />,
    route: '/referrals/new',
    category: 'Operations',
    priority: 'high'
  },
  {
    id: 'staff-management',
    label: 'Manage Staff',
    description: 'View and manage team members',
    icon: <Users className="w-4 h-4" />,
    route: '/staff-management',
    category: 'Management',
    priority: 'high'
  },
  {
    id: 'quality-review',
    label: 'Quality Review',
    description: 'Monitor service quality',
    icon: <Shield className="w-4 h-4" />,
    route: '/quality-assurance',
    category: 'Quality',
    priority: 'medium'
  },
  {
    id: 'billing-center',
    label: 'Billing Center',
    description: 'Invoice and payment management',
    icon: <DollarSign className="w-4 h-4" />,
    route: '/billing-invoicing',
    category: 'Financial',
    priority: 'medium'
  },
  {
    id: 'schedule-management',
    label: 'Schedule Management',
    description: 'Manage shifts and appointments',
    icon: <Calendar className="w-4 h-4" />,
    route: '/shift-management',
    category: 'Operations',
    priority: 'high'
  },
  {
    id: 'analytics-reports',
    label: 'Analytics & Reports',
    description: 'View comprehensive reports',
    icon: <BarChart3 className="w-4 h-4" />,
    route: '/reports',
    category: 'Analytics',
    priority: 'low'
  },
  {
    id: 'care-plans',
    label: 'Care Plans',
    description: 'Create and manage care plans',
    icon: <Heart className="w-4 h-4" />,
    route: '/care-plans',
    category: 'Care',
    priority: 'medium'
  },
  {
    id: 'emergency-management',
    label: 'Emergency Management',
    description: 'Handle critical alerts',
    icon: <AlertTriangle className="w-4 h-4" />,
    route: '/emergency-management',
    category: 'Emergency',
    priority: 'high'
  }
];

export default function SystemDashboard() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [refreshing, setRefreshing] = useState(false);

  const handleRefresh = async () => {
    setRefreshing(true);
    // Simulate refresh
    await new Promise(resolve => setTimeout(resolve, 1000));
    setRefreshing(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'text-green-600 bg-green-100 dark:bg-green-950/20';
      case 'warning': return 'text-orange-600 bg-orange-100 dark:bg-orange-950/20';
      case 'error': return 'text-red-600 bg-red-100 dark:bg-red-950/20';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-950/20';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy': return <CheckCircle className="w-4 h-4" />;
      case 'warning': return <AlertTriangle className="w-4 h-4" />;
      case 'error': return <AlertTriangle className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-l-red-500';
      case 'medium': return 'border-l-orange-500';
      case 'low': return 'border-l-green-500';
      default: return 'border-l-gray-500';
    }
  };

  const healthyMetrics = systemHealthMetrics.filter(m => m.status === 'healthy').length;
  const warningMetrics = systemHealthMetrics.filter(m => m.status === 'warning').length;
  const errorMetrics = systemHealthMetrics.filter(m => m.status === 'error').length;

  const breadcrumbs = [
    { label: 'System Management', route: '/system-dashboard' }
  ];

  const actions = [
    <Button 
      key="refresh" 
      variant="outline" 
      onClick={handleRefresh}
      disabled={refreshing}
      data-testid="refresh-system"
    >
      <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
      Refresh
    </Button>,
    <Button 
      key="settings" 
      onClick={() => navigate('/settings')}
      data-testid="system-settings"
    >
      <Settings className="w-4 h-4 mr-2" />
      Settings
    </Button>
  ];

  return (
    <UserFriendlyWrapper
      title="System Dashboard"
      description="Comprehensive overview of all management systems and quick access to key features"
      breadcrumbs={breadcrumbs}
      actions={actions}
    >
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" data-testid="tab-system-overview">
            <Activity className="w-4 h-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="systems" data-testid="tab-management-systems">
            <Database className="w-4 h-4 mr-2" />
            Management Systems
          </TabsTrigger>
          <TabsTrigger value="quick-actions" data-testid="tab-quick-actions">
            <Zap className="w-4 h-4 mr-2" />
            Quick Actions
          </TabsTrigger>
          <TabsTrigger value="health" data-testid="tab-system-health">
            <Shield className="w-4 h-4 mr-2" />
            System Health
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* System Health Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold text-green-600">{healthyMetrics}</p>
                    <p className="text-sm text-gray-600">Healthy Systems</p>
                  </div>
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold text-orange-600">{warningMetrics}</p>
                    <p className="text-sm text-gray-600">Need Attention</p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-orange-600" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold text-red-600">{errorMetrics}</p>
                    <p className="text-sm text-gray-600">Critical Issues</p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-red-600" />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold text-blue-600">98.5%</p>
                    <p className="text-sm text-gray-600">Overall Health</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-blue-600" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Quick Access Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {quickSystemActions.slice(0, 8).map(action => (
              <Card 
                key={action.id} 
                className={`cursor-pointer hover:shadow-md transition-all border-l-4 ${getPriorityColor(action.priority)}`}
                onClick={() => navigate(action.route)}
                data-testid={`quick-action-${action.id}`}
              >
                <CardContent className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="p-2 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                      {action.icon}
                    </div>
                    <div className="flex-1">
                      <h4 className="font-semibold text-sm">{action.label}</h4>
                      <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                        {action.description}
                      </p>
                      <Badge variant="outline" className="mt-2 text-xs">
                        {action.category}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Navigation Component */}
          <UnifiedNavigation />
        </TabsContent>

        {/* Management Systems Tab */}
        <TabsContent value="systems">
          <SystemOverview userRole={user?.role} />
        </TabsContent>

        {/* Quick Actions Tab */}
        <TabsContent value="quick-actions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions by Category</CardTitle>
              <CardDescription>
                Fast access to frequently used features organized by category
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {['Operations', 'Management', 'Quality', 'Financial', 'Care', 'Analytics', 'Emergency'].map(category => (
                  <div key={category} className="space-y-3">
                    <h4 className="font-semibold text-sm text-gray-900 dark:text-white">
                      {category}
                    </h4>
                    <div className="space-y-2">
                      {quickSystemActions
                        .filter(action => action.category === category)
                        .map(action => (
                          <Button
                            key={action.id}
                            variant="outline"
                            size="sm"
                            className="w-full justify-start"
                            onClick={() => navigate(action.route)}
                            data-testid={`category-action-${action.id}`}
                          >
                            {action.icon}
                            <span className="ml-2">{action.label}</span>
                          </Button>
                        ))}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* System Health Tab */}
        <TabsContent value="health" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {systemHealthMetrics.map(metric => (
              <Card key={metric.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{metric.name}</CardTitle>
                    <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${getStatusColor(metric.status)}`}>
                      {getStatusIcon(metric.status)}
                      {metric.status}
                    </div>
                  </div>
                  <CardDescription>{metric.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-2xl font-bold">{metric.value}</span>
                      <span className="text-sm text-gray-500">
                        Updated {metric.lastUpdated}
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          metric.status === 'healthy' ? 'bg-green-600' :
                          metric.status === 'warning' ? 'bg-orange-600' : 'bg-red-600'
                        }`} 
                        style={{ 
                          width: metric.status === 'healthy' ? '95%' : 
                                 metric.status === 'warning' ? '75%' : '45%' 
                        }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      <CopyrightFooter />
    </UserFriendlyWrapper>
  );
}