import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, 
  Calendar, 
  FileText, 
  DollarSign, 
  BarChart3, 
  Shield, 
  Settings, 
  Bell,
  CheckCircle,
  AlertTriangle,
  Clock,
  TrendingUp,
  Activity,
  Target,
  Building2,
  Star,
  Heart,
  Zap,
  Eye,
  Plus,
  ArrowRight,
  ExternalLink
} from "lucide-react";

interface ManagementSystem {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  status: 'healthy' | 'warning' | 'error';
  completeness: number;
  userRoles: string[];
  features: string[];
  primaryRoute: string;
  quickActions: {
    label: string;
    route: string;
    icon: React.ReactNode;
  }[];
}

const managementSystems: ManagementSystem[] = [
  {
    id: 'referral-management',
    name: 'Referral Management',
    description: 'End-to-end referral processing and assignment workflow',
    icon: <FileText className="w-5 h-5" />,
    status: 'healthy',
    completeness: 95,
    userRoles: ['general_manager', 'administrator', 'implementor'],
    features: ['Automated Assignment', 'SLA Tracking', 'Priority Management', 'Cross-District Support'],
    primaryRoute: '/referrals',
    quickActions: [
      { label: 'New Referral', route: '/referrals/new', icon: <Plus className="w-4 h-4" /> },
      { label: 'Assign Pending', route: '/workflow-referrals', icon: <Target className="w-4 h-4" /> },
      { label: 'View Reports', route: '/reports', icon: <BarChart3 className="w-4 h-4" /> }
    ]
  },
  {
    id: 'care-plan-management',
    name: 'Care Plan Management',
    description: 'Complete care plan creation and monitoring system',
    icon: <Heart className="w-5 h-5" />,
    status: 'healthy',
    completeness: 92,
    userRoles: ['implementor', 'care_team_member', 'client'],
    features: ['Plan Wizard', 'Template Library', 'Goal Tracking', 'Version Control', 'Approval Workflow'],
    primaryRoute: '/care-plans',
    quickActions: [
      { label: 'Create Plan', route: '/care-plans/new', icon: <Plus className="w-4 h-4" /> },
      { label: 'Templates', route: '/care-package-selection', icon: <FileText className="w-4 h-4" /> },
      { label: 'Track Goals', route: '/progress-notes', icon: <Target className="w-4 h-4" /> }
    ]
  },
  {
    id: 'staff-management',
    name: 'Staff & HR Management',
    description: 'Comprehensive staff lifecycle and salary management',
    icon: <Users className="w-5 h-5" />,
    status: 'healthy',
    completeness: 88,
    userRoles: ['general_manager', 'administrator', 'hr'],
    features: ['Hiring Workflow', 'Salary Management', 'Performance Tracking', 'Compliance Monitoring'],
    primaryRoute: '/staff-management',
    quickActions: [
      { label: 'HR Dashboard', route: '/hr-dashboard', icon: <Users className="w-4 h-4" /> },
      { label: 'Salary Reviews', route: '/salary-management', icon: <DollarSign className="w-4 h-4" /> },
      { label: 'Hiring Queue', route: '/hr-hiring-workflow', icon: <Plus className="w-4 h-4" /> }
    ]
  },
  {
    id: 'billing-invoicing',
    name: 'Billing & Invoicing',
    description: 'Financial management with XERO integration',
    icon: <DollarSign className="w-5 h-5" />,
    status: 'healthy',
    completeness: 85,
    userRoles: ['finance', 'administrator', 'general_manager'],
    features: ['Invoice Generation', 'Payment Tracking', 'Insurance Claims', 'XERO Integration'],
    primaryRoute: '/billing-invoicing',
    quickActions: [
      { label: 'Generate Invoice', route: '/billing-invoicing', icon: <FileText className="w-4 h-4" /> },
      { label: 'Payment Status', route: '/reports', icon: <BarChart3 className="w-4 h-4" /> },
      { label: 'Insurance Claims', route: '/billing-invoicing', icon: <Shield className="w-4 h-4" /> }
    ]
  },
  {
    id: 'shift-management',
    name: 'Shift & Schedule Management',
    description: 'Smart scheduling with mobile optimization',
    icon: <Calendar className="w-5 h-5" />,
    status: 'healthy',
    completeness: 90,
    userRoles: ['administrator', 'care_team_member', 'client'],
    features: ['Smart Scheduler', 'Mobile Interface', 'GPS Integration', 'Conflict Detection'],
    primaryRoute: '/shift-management',
    quickActions: [
      { label: 'Today\'s Schedule', route: '/schedule/today', icon: <Calendar className="w-4 h-4" /> },
      { label: 'Manage Shifts', route: '/shift-management', icon: <Settings className="w-4 h-4" /> },
      { label: 'Mobile View', route: '/mobile-features', icon: <Eye className="w-4 h-4" /> }
    ]
  },
  {
    id: 'quality-assurance',
    name: 'Quality Assurance',
    description: 'Service quality monitoring and compliance tracking',
    icon: <Shield className="w-5 h-5" />,
    status: 'healthy',
    completeness: 87,
    userRoles: ['administrator', 'general_manager'],
    features: ['Quality Dashboard', 'Client Feedback', 'Compliance Monitoring', 'Performance Analytics'],
    primaryRoute: '/quality-assurance',
    quickActions: [
      { label: 'Quality Dashboard', route: '/compliance-qa', icon: <Shield className="w-4 h-4" /> },
      { label: 'Client Feedback', route: '/quality-assurance', icon: <Star className="w-4 h-4" /> },
      { label: 'Compliance Report', route: '/reports', icon: <FileText className="w-4 h-4" /> }
    ]
  },
  {
    id: 'workflow-automation',
    name: 'Workflow Automation',
    description: 'AI-powered workflow optimization and automation',
    icon: <Zap className="w-5 h-5" />,
    status: 'warning',
    completeness: 82,
    userRoles: ['general_manager', 'administrator', 'implementor'],
    features: ['Automated Referral Engine', 'SLA Tracker', 'Productivity Monitor', 'AI Insights'],
    primaryRoute: '/workflow-referrals',
    quickActions: [
      { label: 'Automation Rules', route: '/workflow-referrals', icon: <Zap className="w-4 h-4" /> },
      { label: 'SLA Monitor', route: '/analytics', icon: <Clock className="w-4 h-4" /> },
      { label: 'AI Insights', route: '/reports', icon: <TrendingUp className="w-4 h-4" /> }
    ]
  },
  {
    id: 'document-management',
    name: 'Document Management',
    description: 'Centralized document repository with version control',
    icon: <FileText className="w-5 h-5" />,
    status: 'healthy',
    completeness: 83,
    userRoles: ['all'],
    features: ['Document Repository', 'Version Control', 'Sharing Permissions', 'Activity Tracking'],
    primaryRoute: '/document-management',
    quickActions: [
      { label: 'Browse Documents', route: '/document-management', icon: <FileText className="w-4 h-4" /> },
      { label: 'Upload Document', route: '/document-management', icon: <Plus className="w-4 h-4" /> },
      { label: 'Training Materials', route: '/training', icon: <Star className="w-4 h-4" /> }
    ]
  },
  {
    id: 'communication-system',
    name: 'Communication System',
    description: 'Multi-channel communication with notifications',
    icon: <Bell className="w-5 h-5" />,
    status: 'warning',
    completeness: 75,
    userRoles: ['all'],
    features: ['Notification Center', 'Multi-language Support', 'SMS Integration', 'WhatsApp Ready'],
    primaryRoute: '/communication-features',
    quickActions: [
      { label: 'Notifications', route: '/notifications', icon: <Bell className="w-4 h-4" /> },
      { label: 'Communication Hub', route: '/communication-features', icon: <Bell className="w-4 h-4" /> },
      { label: 'Settings', route: '/settings', icon: <Settings className="w-4 h-4" /> }
    ]
  },
  {
    id: 'emergency-management',
    name: 'Emergency Management',
    description: '24/7 emergency response and critical alerts system',
    icon: <AlertTriangle className="w-5 h-5" />,
    status: 'healthy',
    completeness: 91,
    userRoles: ['general_manager', 'administrator', 'care_team_member'],
    features: ['Critical Alerts', 'Emergency Response', 'After-Hours Support', 'Escalation Protocols'],
    primaryRoute: '/emergency-management',
    quickActions: [
      { label: 'Critical Alerts', route: '/emergency-management', icon: <AlertTriangle className="w-4 h-4" /> },
      { label: 'Emergency Response', route: '/emergency-management', icon: <Zap className="w-4 h-4" /> },
      { label: 'After-Hours Support', route: '/emergency-management', icon: <Clock className="w-4 h-4" /> }
    ]
  }
];

interface SystemOverviewProps {
  userRole?: string;
}

export default function SystemOverview({ userRole }: SystemOverviewProps) {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [selectedCategory, setSelectedCategory] = useState("all");

  const currentUserRole = userRole || user?.role || 'client';

  // Filter systems based on user role
  const filteredSystems = managementSystems.filter(system => 
    system.userRoles.includes('all') || 
    system.userRoles.includes(currentUserRole)
  );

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

  const overallHealth = Math.round(
    filteredSystems.reduce((sum, system) => sum + system.completeness, 0) / filteredSystems.length
  );

  return (
    <div className="space-y-6">
      {/* System Health Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            System Health Overview
          </CardTitle>
          <CardDescription>
            Overall system status and management capabilities for your role
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">{filteredSystems.length}</div>
              <div className="text-sm text-blue-700">Available Systems</div>
            </div>
            <div className="text-center p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
              <div className="text-2xl font-bold text-green-600">{overallHealth}%</div>
              <div className="text-sm text-green-700">System Health</div>
            </div>
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-950/20 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {filteredSystems.filter(s => s.status === 'healthy').length}
              </div>
              <div className="text-sm text-purple-700">Healthy Systems</div>
            </div>
            <div className="text-center p-4 bg-orange-50 dark:bg-orange-950/20 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">
                {filteredSystems.filter(s => s.status === 'warning').length}
              </div>
              <div className="text-sm text-orange-700">Need Attention</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Management Systems Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {filteredSystems.map(system => (
          <Card key={system.id} className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                    {system.icon}
                  </div>
                  <div>
                    <CardTitle className="text-lg">{system.name}</CardTitle>
                    <CardDescription className="text-sm">
                      {system.description}
                    </CardDescription>
                  </div>
                </div>
                <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs ${getStatusColor(system.status)}`}>
                  {getStatusIcon(system.status)}
                  {system.status}
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Completeness Progress */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium">Implementation</span>
                  <span className="text-sm text-gray-600">{system.completeness}%</span>
                </div>
                <Progress value={system.completeness} className="w-full" />
              </div>

              {/* Features */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Key Features</h4>
                <div className="flex flex-wrap gap-1">
                  {system.features.slice(0, 4).map(feature => (
                    <Badge key={feature} variant="outline" className="text-xs">
                      {feature}
                    </Badge>
                  ))}
                  {system.features.length > 4 && (
                    <Badge variant="secondary" className="text-xs">
                      +{system.features.length - 4} more
                    </Badge>
                  )}
                </div>
              </div>

              {/* Quick Actions */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium">Quick Actions</h4>
                <div className="grid grid-cols-1 gap-2">
                  {system.quickActions.slice(0, 2).map(action => (
                    <Button
                      key={action.label}
                      variant="outline"
                      size="sm"
                      className="justify-start"
                      onClick={() => navigate(action.route)}
                      data-testid={`system-action-${system.id}-${action.label.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      {action.icon}
                      <span className="ml-2">{action.label}</span>
                    </Button>
                  ))}
                  <Button
                    variant="default"
                    size="sm"
                    className="justify-start"
                    onClick={() => navigate(system.primaryRoute)}
                    data-testid={`system-primary-${system.id}`}
                  >
                    <ExternalLink className="w-4 h-4" />
                    <span className="ml-2">Open {system.name}</span>
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick System Access */}
      <Card>
        <CardHeader>
          <CardTitle>Frequently Used Systems</CardTitle>
          <CardDescription>
            Quick access to your most commonly used management systems
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {filteredSystems.slice(0, 4).map(system => (
              <Button
                key={`quick-${system.id}`}
                variant="outline"
                className="h-auto p-4 flex-col gap-2"
                onClick={() => navigate(system.primaryRoute)}
                data-testid={`quick-system-${system.id}`}
              >
                {system.icon}
                <span className="text-xs text-center">{system.name}</span>
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}