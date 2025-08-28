import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import UnifiedNavigation from "@/components/navigation/UnifiedNavigation";
import { CopyrightFooter } from "@/components/ui/copyright-footer";
import { 
  Bell, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  TrendingUp, 
  Users, 
  FileText, 
  Calendar,
  Star,
  Activity,
  Target,
  Zap,
  Shield,
  DollarSign,
  BarChart3,
  Plus,
  ArrowRight,
  ExternalLink
} from "lucide-react";

interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'success' | 'error';
  timestamp: string;
  action?: {
    label: string;
    route: string;
  };
}

interface DashboardMetric {
  id: string;
  title: string;
  value: string | number;
  change?: {
    value: number;
    isPositive: boolean;
  };
  icon: React.ReactNode;
  color: string;
  description: string;
  action?: {
    label: string;
    route: string;
  };
}

const roleBasedMetrics: Record<string, DashboardMetric[]> = {
  general_manager: [
    {
      id: 'total-revenue',
      title: 'Monthly Revenue',
      value: '₹4.2L',
      change: { value: 8.5, isPositive: true },
      icon: <DollarSign className="w-4 h-4" />,
      color: 'text-green-600',
      description: 'Total revenue across all districts',
      action: { label: 'View Details', route: '/reports' }
    },
    {
      id: 'active-districts',
      title: 'Active Districts',
      value: 5,
      icon: <Target className="w-4 h-4" />,
      color: 'text-blue-600',
      description: 'Districts currently operational',
      action: { label: 'Manage', route: '/districts' }
    },
    {
      id: 'staff-compliance',
      title: 'Staff Compliance',
      value: '94%',
      change: { value: 2.1, isPositive: true },
      icon: <Shield className="w-4 h-4" />,
      color: 'text-purple-600',
      description: 'Overall compliance across teams',
      action: { label: 'Review', route: '/quality-assurance' }
    },
    {
      id: 'sla-performance',
      title: 'SLA Performance',
      value: '96%',
      change: { value: 1.2, isPositive: true },
      icon: <TrendingUp className="w-4 h-4" />,
      color: 'text-indigo-600',
      description: '24-hour referral assignment target',
      action: { label: 'Analyze', route: '/analytics' }
    }
  ],
  administrator: [
    {
      id: 'pending-referrals',
      title: 'Pending Referrals',
      value: 12,
      icon: <Clock className="w-4 h-4" />,
      color: 'text-orange-600',
      description: 'Referrals awaiting assignment',
      action: { label: 'Assign', route: '/referrals' }
    },
    {
      id: 'active-care-staff',
      title: 'Active Care Staff',
      value: 28,
      change: { value: 3, isPositive: true },
      icon: <Users className="w-4 h-4" />,
      color: 'text-blue-600',
      description: 'Staff on duty in your district',
      action: { label: 'Manage', route: '/staff-management' }
    },
    {
      id: 'invoice-accuracy',
      title: 'Invoice Accuracy',
      value: '98%',
      change: { value: 0.5, isPositive: true },
      icon: <CheckCircle className="w-4 h-4" />,
      color: 'text-green-600',
      description: 'Billing accuracy rate',
      action: { label: 'Review', route: '/billing-invoicing' }
    },
    {
      id: 'client-satisfaction',
      title: 'Client Satisfaction',
      value: '92%',
      change: { value: 1.8, isPositive: true },
      icon: <Star className="w-4 h-4" />,
      color: 'text-yellow-600',
      description: 'Average client feedback score',
      action: { label: 'Details', route: '/quality-assurance' }
    }
  ],
  implementor: [
    {
      id: 'pending-assessments',
      title: 'Pending Assessments',
      value: 8,
      icon: <FileText className="w-4 h-4" />,
      color: 'text-red-600',
      description: 'Assessments due for completion',
      action: { label: 'Start', route: '/assessments/new' }
    },
    {
      id: 'care-plans-created',
      title: 'Care Plans Created',
      value: 23,
      change: { value: 4, isPositive: true },
      icon: <CheckCircle className="w-4 h-4" />,
      color: 'text-green-600',
      description: 'Care plans completed this month',
      action: { label: 'View', route: '/care-plans' }
    },
    {
      id: 'client-visits',
      title: 'Scheduled Visits',
      value: 15,
      icon: <Calendar className="w-4 h-4" />,
      color: 'text-blue-600',
      description: 'Visits scheduled for this week',
      action: { label: 'Schedule', route: '/schedule/today' }
    },
    {
      id: 'assessment-completion',
      title: 'Assessment Rate',
      value: '87%',
      change: { value: 5.2, isPositive: true },
      icon: <TrendingUp className="w-4 h-4" />,
      color: 'text-purple-600',
      description: 'On-time assessment completion',
      action: { label: 'Improve', route: '/performance' }
    }
  ],
  care_team_member: [
    {
      id: 'todays-visits',
      title: 'Today\'s Visits',
      value: 6,
      icon: <Calendar className="w-4 h-4" />,
      color: 'text-blue-600',
      description: 'Scheduled visits for today',
      action: { label: 'View', route: '/schedule/today' }
    },
    {
      id: 'completed-visits',
      title: 'Completed Visits',
      value: 4,
      change: { value: 2, isPositive: true },
      icon: <CheckCircle className="w-4 h-4" />,
      color: 'text-green-600',
      description: 'Visits completed today',
      action: { label: 'Log', route: '/visit-documentation' }
    },
    {
      id: 'client-progress',
      title: 'Client Progress',
      value: '88%',
      change: { value: 3.1, isPositive: true },
      icon: <TrendingUp className="w-4 h-4" />,
      color: 'text-purple-600',
      description: 'Average client improvement',
      action: { label: 'Review', route: '/progress-notes' }
    },
    {
      id: 'urgent-alerts',
      title: 'Urgent Alerts',
      value: 2,
      icon: <AlertTriangle className="w-4 h-4" />,
      color: 'text-red-600',
      description: 'Client alerts requiring attention',
      action: { label: 'Check', route: '/emergency-management' }
    }
  ],
  client: [
    {
      id: 'next-appointment',
      title: 'Next Appointment',
      value: 'Tomorrow 2PM',
      icon: <Calendar className="w-4 h-4" />,
      color: 'text-blue-600',
      description: 'Your upcoming care visit',
      action: { label: 'Details', route: '/my-care-plan' }
    },
    {
      id: 'care-progress',
      title: 'Care Progress',
      value: '78%',
      change: { value: 5.5, isPositive: true },
      icon: <TrendingUp className="w-4 h-4" />,
      color: 'text-green-600',
      description: 'Your overall health improvement',
      action: { label: 'View', route: '/progress-notes' }
    },
    {
      id: 'care-team',
      title: 'Your Care Team',
      value: '3 Members',
      icon: <Users className="w-4 h-4" />,
      color: 'text-purple-600',
      description: 'Dedicated care professionals',
      action: { label: 'Contact', route: '/care-teams' }
    },
    {
      id: 'wellness-score',
      title: 'Wellness Score',
      value: '8.2/10',
      change: { value: 0.3, isPositive: true },
      icon: <Star className="w-4 h-4" />,
      color: 'text-yellow-600',
      description: 'Your current wellness rating',
      action: { label: 'Track', route: '/emotion-tracking' }
    }
  ],
  hr: [
    {
      id: 'open-positions',
      title: 'Open Positions',
      value: 7,
      icon: <Users className="w-4 h-4" />,
      color: 'text-orange-600',
      description: 'Positions currently recruiting',
      action: { label: 'Hire', route: '/hr-hiring-workflow' }
    },
    {
      id: 'salary-reviews',
      title: 'Salary Reviews',
      value: 12,
      icon: <DollarSign className="w-4 h-4" />,
      color: 'text-green-600',
      description: 'Pending salary recommendations',
      action: { label: 'Review', route: '/hr-dashboard' }
    },
    {
      id: 'staff-utilization',
      title: 'Staff Utilization',
      value: '82%',
      change: { value: 4.2, isPositive: true },
      icon: <BarChart3 className="w-4 h-4" />,
      color: 'text-blue-600',
      description: 'Overall staff efficiency',
      action: { label: 'Optimize', route: '/hr-matrix' }
    },
    {
      id: 'compliance-rate',
      title: 'Training Compliance',
      value: '94%',
      change: { value: 2.1, isPositive: true },
      icon: <Shield className="w-4 h-4" />,
      color: 'text-purple-600',
      description: 'Staff training completion',
      action: { label: 'Monitor', route: '/training' }
    }
  ]
};

const sampleNotifications: Notification[] = [
  {
    id: 'urgent-referral',
    title: 'Urgent Referral Assignment',
    message: 'New high-priority referral requires immediate attention',
    type: 'error',
    timestamp: '5 minutes ago',
    action: { label: 'Assign Now', route: '/referrals' }
  },
  {
    id: 'assessment-due',
    title: 'Assessment Due Today',
    message: 'Client assessment for Mrs. Sharma is scheduled for completion',
    type: 'warning',
    timestamp: '1 hour ago',
    action: { label: 'Complete', route: '/assessments/new' }
  },
  {
    id: 'care-plan-approved',
    title: 'Care Plan Approved',
    message: 'Care plan for Mr. Patel has been approved and activated',
    type: 'success',
    timestamp: '2 hours ago',
    action: { label: 'View', route: '/care-plans' }
  },
  {
    id: 'system-update',
    title: 'System Update Available',
    message: 'New features and improvements are ready for deployment',
    type: 'info',
    timestamp: '3 hours ago'
  }
];

export default function UserFriendlyDashboard() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [selectedTab, setSelectedTab] = useState("overview");

  const userMetrics = roleBasedMetrics[user?.role || 'client'] || roleBasedMetrics.client;
  
  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'error': return 'border-l-red-500 bg-red-50 dark:bg-red-950/20';
      case 'warning': return 'border-l-orange-500 bg-orange-50 dark:bg-orange-950/20';
      case 'success': return 'border-l-green-500 bg-green-50 dark:bg-green-950/20';
      case 'info': return 'border-l-blue-500 bg-blue-50 dark:bg-blue-950/20';
      default: return 'border-l-gray-500 bg-gray-50 dark:bg-gray-950/20';
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'error': return <AlertTriangle className="w-4 h-4 text-red-600" />;
      case 'warning': return <Clock className="w-4 h-4 text-orange-600" />;
      case 'success': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'info': return <Bell className="w-4 h-4 text-blue-600" />;
      default: return <Bell className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview" data-testid="tab-overview">
              <Activity className="w-4 h-4 mr-2" />
              Overview
            </TabsTrigger>
            <TabsTrigger value="quick-actions" data-testid="tab-quick-actions">
              <Zap className="w-4 h-4 mr-2" />
              Quick Actions
            </TabsTrigger>
            <TabsTrigger value="notifications" data-testid="tab-notifications">
              <Bell className="w-4 h-4 mr-2" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">
              <BarChart3 className="w-4 h-4 mr-2" />
              Analytics
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Key Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {userMetrics.map(metric => (
                <Card key={metric.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className={`p-2 rounded-lg ${metric.color.replace('text-', 'bg-').replace('600', '100')} dark:bg-opacity-20`}>
                        {metric.icon}
                      </div>
                      {metric.change && (
                        <Badge variant={metric.change.isPositive ? "default" : "destructive"} className="text-xs">
                          {metric.change.isPositive ? '+' : '-'}{Math.abs(metric.change.value)}%
                        </Badge>
                      )}
                    </div>
                    <div className="space-y-2">
                      <h3 className="font-semibold text-lg">{metric.value}</h3>
                      <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{metric.title}</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">{metric.description}</p>
                      {metric.action && (
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="w-full mt-3"
                          onClick={() => navigate(metric.action!.route)}
                          data-testid={`metric-action-${metric.id}`}
                        >
                          {metric.action.label}
                          <ArrowRight className="w-3 h-3 ml-2" />
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Activity className="w-5 h-5" />
                  Recent Activity
                </CardTitle>
                <CardDescription>
                  Latest updates and important information
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {sampleNotifications.slice(0, 3).map(notification => (
                    <div 
                      key={notification.id} 
                      className={`flex items-start gap-3 p-4 rounded-lg border-l-4 ${getNotificationColor(notification.type)}`}
                    >
                      {getNotificationIcon(notification.type)}
                      <div className="flex-1">
                        <h4 className="font-semibold text-sm">{notification.title}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{notification.message}</p>
                        <p className="text-xs text-gray-500 mt-2">{notification.timestamp}</p>
                      </div>
                      {notification.action && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => navigate(notification.action!.route)}
                          data-testid={`notification-action-${notification.id}`}
                        >
                          {notification.action.label}
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Quick Actions Tab */}
          <TabsContent value="quick-actions">
            <UnifiedNavigation />
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Bell className="w-5 h-5" />
                    All Notifications
                  </div>
                  <Button size="sm" variant="outline">
                    Mark All Read
                  </Button>
                </CardTitle>
                <CardDescription>
                  Stay updated with all system notifications and alerts
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {sampleNotifications.map(notification => (
                    <div 
                      key={notification.id} 
                      className={`flex items-start gap-3 p-4 rounded-lg border-l-4 ${getNotificationColor(notification.type)}`}
                    >
                      {getNotificationIcon(notification.type)}
                      <div className="flex-1">
                        <h4 className="font-semibold text-sm">{notification.title}</h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{notification.message}</p>
                        <p className="text-xs text-gray-500 mt-2">{notification.timestamp}</p>
                      </div>
                      {notification.action && (
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => navigate(notification.action!.route)}
                          data-testid={`full-notification-action-${notification.id}`}
                        >
                          {notification.action.label}
                          <ExternalLink className="w-3 h-3 ml-2" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Performance Overview</CardTitle>
                  <CardDescription>
                    Key performance indicators for your role
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {userMetrics.slice(0, 2).map(metric => (
                    <div key={`analytics-${metric.id}`} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">{metric.title}</span>
                        <span className="text-sm text-gray-600">{metric.value}</span>
                      </div>
                      <Progress value={75} className="w-full" />
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Quick Reports</CardTitle>
                  <CardDescription>
                    Access detailed reports and analytics
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => navigate('/reports')}
                    data-testid="quick-report-performance"
                  >
                    <BarChart3 className="w-4 h-4 mr-2" />
                    Performance Reports
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => navigate('/analytics')}
                    data-testid="quick-report-analytics"
                  >
                    <TrendingUp className="w-4 h-4 mr-2" />
                    Analytics Dashboard
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full justify-start"
                    onClick={() => navigate('/quality-assurance')}
                    data-testid="quick-report-quality"
                  >
                    <Shield className="w-4 h-4 mr-2" />
                    Quality Reports
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        <CopyrightFooter />
      </div>
    </div>
  );
}