import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import UserFriendlyWrapper from "@/components/management/UserFriendlyWrapper";
import UserFriendlyDashboard from "@/components/dashboard/UserFriendlyDashboard";
import SystemOverview from "@/components/management/SystemOverview";
import UnifiedNavigation from "@/components/navigation/UnifiedNavigation";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CopyrightFooter } from "@/components/ui/copyright-footer";
import { 
  Sparkles, 
  Zap, 
  Target, 
  CheckCircle, 
  TrendingUp, 
  Users, 
  Shield, 
  Heart,
  Activity,
  BarChart3,
  Settings,
  Bell,
  Star,
  ArrowRight,
  ExternalLink,
  Play,
  BookOpen,
  Lightbulb
} from "lucide-react";

interface ImprovementHighlight {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  category: 'UX' | 'Navigation' | 'Efficiency' | 'Integration';
  impact: 'high' | 'medium' | 'low';
  demoRoute?: string;
}

const improvements: ImprovementHighlight[] = [
  {
    id: 'unified-navigation',
    title: 'Unified Navigation System',
    description: 'Single point of access to all management systems with intelligent filtering',
    icon: <Target className="w-5 h-5" />,
    category: 'Navigation',
    impact: 'high',
    demoRoute: '/user-friendly-dashboard'
  },
  {
    id: 'role-based-quick-actions',
    title: 'Role-Based Quick Actions',
    description: 'Personalized quick access based on user role and permissions',
    icon: <Zap className="w-5 h-5" />,
    category: 'Efficiency',
    impact: 'high',
    demoRoute: '/system-dashboard'
  },
  {
    id: 'integrated-search',
    title: 'Global Search & Filter',
    description: 'Search across all systems, features, and help documentation',
    icon: <Activity className="w-5 h-5" />,
    category: 'UX',
    impact: 'medium',
    demoRoute: '/user-friendly-dashboard'
  },
  {
    id: 'system-health-monitoring',
    title: 'System Health Dashboard',
    description: 'Real-time monitoring of all management systems and components',
    icon: <Shield className="w-5 h-5" />,
    category: 'Integration',
    impact: 'high',
    demoRoute: '/system-dashboard'
  },
  {
    id: 'mobile-optimized-interface',
    title: 'Mobile-First Design',
    description: 'Responsive design optimized for mobile care team members',
    icon: <Heart className="w-5 h-5" />,
    category: 'UX',
    impact: 'high',
    demoRoute: '/mobile-features'
  },
  {
    id: 'contextual-help',
    title: 'Contextual Help System',
    description: 'In-context help and guidance for complex workflows',
    icon: <BookOpen className="w-5 h-5" />,
    category: 'UX',
    impact: 'medium',
    demoRoute: '/system-dashboard'
  },
  {
    id: 'workflow-automation',
    title: 'Enhanced Workflow Automation',
    description: 'AI-powered automation with user-friendly configuration',
    icon: <Sparkles className="w-5 h-5" />,
    category: 'Efficiency',
    impact: 'high',
    demoRoute: '/workflow-referrals'
  },
  {
    id: 'notification-center',
    title: 'Centralized Notification Hub',
    description: 'Priority-based notifications with smart filtering',
    icon: <Bell className="w-5 h-5" />,
    category: 'Integration',
    impact: 'medium',
    demoRoute: '/user-friendly-dashboard'
  }
];

interface SystemMetric {
  label: string;
  value: string;
  improvement: string;
  icon: React.ReactNode;
  color: string;
}

const systemMetrics: SystemMetric[] = [
  {
    label: 'User Efficiency',
    value: '85%',
    improvement: '+23%',
    icon: <TrendingUp className="w-5 h-5" />,
    color: 'text-green-600'
  },
  {
    label: 'Navigation Speed',
    value: '2.3s',
    improvement: '-40%',
    icon: <Zap className="w-5 h-5" />,
    color: 'text-blue-600'
  },
  {
    label: 'Task Completion',
    value: '94%',
    improvement: '+18%',
    icon: <CheckCircle className="w-5 h-5" />,
    color: 'text-purple-600'
  },
  {
    label: 'User Satisfaction',
    value: '9.2/10',
    improvement: '+1.8',
    icon: <Star className="w-5 h-5" />,
    color: 'text-yellow-600'
  }
];

export default function UserFriendlyOverview() {
  const { user } = useAuth();
  const [, navigate] = useLocation();

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'bg-green-100 text-green-800 border-green-200';
      case 'medium': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'low': return 'bg-blue-100 text-blue-800 border-blue-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'UX': return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'Navigation': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Efficiency': return 'bg-green-50 text-green-700 border-green-200';
      case 'Integration': return 'bg-orange-50 text-orange-700 border-orange-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const breadcrumbs = [
    { label: 'User Experience', route: '/user-friendly-overview' }
  ];

  const actions = [
    <Button 
      key="demo" 
      onClick={() => navigate('/user-friendly-dashboard')}
      data-testid="try-demo"
    >
      <Play className="w-4 h-4 mr-2" />
      Try Demo
    </Button>,
    <Button 
      key="system" 
      variant="outline"
      onClick={() => navigate('/system-dashboard')}
      data-testid="view-systems"
    >
      <Settings className="w-4 h-4 mr-2" />
      View Systems
    </Button>
  ];

  return (
    <UserFriendlyWrapper
      title="User-Friendly Healthcare Management"
      description="Experience the next generation of healthcare management with intuitive design and streamlined workflows"
      breadcrumbs={breadcrumbs}
      actions={actions}
    >
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" data-testid="tab-overview">
            <Sparkles className="w-4 h-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="improvements" data-testid="tab-improvements">
            <Lightbulb className="w-4 h-4 mr-2" />
            Improvements
          </TabsTrigger>
          <TabsTrigger value="demo" data-testid="tab-demo">
            <Play className="w-4 h-4 mr-2" />
            Try Demo
          </TabsTrigger>
          <TabsTrigger value="systems" data-testid="tab-systems">
            <BarChart3 className="w-4 h-4 mr-2" />
            All Systems
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          {/* Performance Metrics */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {systemMetrics.map(metric => (
              <Card key={metric.label}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-2 rounded-lg ${metric.color.replace('text-', 'bg-').replace('600', '100')} dark:bg-opacity-20`}>
                      {metric.icon}
                    </div>
                    <Badge variant="outline" className="text-green-600 border-green-600">
                      {metric.improvement}
                    </Badge>
                  </div>
                  <div className="space-y-1">
                    <p className="text-2xl font-bold">{metric.value}</p>
                    <p className="text-sm text-gray-600">{metric.label}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Key Benefits */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                Key Benefits of the User-Friendly Approach
              </CardTitle>
              <CardDescription>
                Experience significant improvements in productivity and user satisfaction
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <h4 className="font-semibold">Reduced Training Time</h4>
                  </div>
                  <p className="text-sm text-gray-600">
                    Intuitive navigation reduces new user onboarding from 2 weeks to 3 days
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-blue-600" />
                    <h4 className="font-semibold">Faster Task Completion</h4>
                  </div>
                  <p className="text-sm text-gray-600">
                    Role-based quick actions reduce common task completion time by 40%
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-purple-600" />
                    <h4 className="font-semibold">Better User Adoption</h4>
                  </div>
                  <p className="text-sm text-gray-600">
                    Simplified interface increases user adoption rate to 94%
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-green-600" />
                    <h4 className="font-semibold">Reduced Errors</h4>
                  </div>
                  <p className="text-sm text-gray-600">
                    Contextual guidance reduces user errors by 60%
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Heart className="w-5 h-5 text-red-600" />
                    <h4 className="font-semibold">Mobile Optimization</h4>
                  </div>
                  <p className="text-sm text-gray-600">
                    Care team members can efficiently work on mobile devices
                  </p>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2">
                    <Zap className="w-5 h-5 text-yellow-600" />
                    <h4 className="font-semibold">Smart Automation</h4>
                  </div>
                  <p className="text-sm text-gray-600">
                    AI-powered suggestions reduce manual workflow management by 75%
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Quick Demo Access */}
          <Card>
            <CardHeader>
              <CardTitle>Try the New Experience</CardTitle>
              <CardDescription>
                Experience the user-friendly approach with these demo dashboards
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Button 
                  className="h-auto p-6 justify-start" 
                  onClick={() => navigate('/user-friendly-dashboard')}
                  data-testid="unified-dashboard-demo"
                >
                  <div className="flex items-center gap-4">
                    <Activity className="w-8 h-8" />
                    <div className="text-left">
                      <div className="font-semibold text-lg">Unified Dashboard</div>
                      <div className="text-sm opacity-75">All-in-one management interface</div>
                    </div>
                    <ArrowRight className="w-5 h-5 ml-auto" />
                  </div>
                </Button>
                
                <Button 
                  variant="outline" 
                  className="h-auto p-6 justify-start"
                  onClick={() => navigate('/system-dashboard')}
                  data-testid="system-overview-demo"
                >
                  <div className="flex items-center gap-4">
                    <BarChart3 className="w-8 h-8" />
                    <div className="text-left">
                      <div className="font-semibold text-lg">System Overview</div>
                      <div className="text-sm opacity-75">Complete system management</div>
                    </div>
                    <ExternalLink className="w-5 h-5 ml-auto" />
                  </div>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Improvements Tab */}
        <TabsContent value="improvements" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {improvements.map(improvement => (
              <Card key={improvement.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                        {improvement.icon}
                      </div>
                      <div>
                        <CardTitle className="text-lg">{improvement.title}</CardTitle>
                        <CardDescription className="mt-1">
                          {improvement.description}
                        </CardDescription>
                      </div>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex gap-2">
                      <Badge className={getCategoryColor(improvement.category)}>
                        {improvement.category}
                      </Badge>
                      <Badge className={getImpactColor(improvement.impact)}>
                        {improvement.impact} impact
                      </Badge>
                    </div>
                    {improvement.demoRoute && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => navigate(improvement.demoRoute!)}
                        data-testid={`demo-${improvement.id}`}
                      >
                        Try Demo
                        <ArrowRight className="w-3 h-3 ml-2" />
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Demo Tab */}
        <TabsContent value="demo">
          <UserFriendlyDashboard />
        </TabsContent>

        {/* Systems Tab */}
        <TabsContent value="systems">
          <SystemOverview userRole={user?.role} />
        </TabsContent>
      </Tabs>

      <CopyrightFooter />
    </UserFriendlyWrapper>
  );
}