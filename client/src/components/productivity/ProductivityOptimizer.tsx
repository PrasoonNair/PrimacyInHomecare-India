import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { 
  Activity, 
  Zap, 
  Target, 
  TrendingUp, 
  Users, 
  Settings, 
  CheckCircle, 
  AlertTriangle,
  Clock,
  Star,
  BarChart3,
  Shield,
  Heart,
  Brain,
  Lightbulb,
  Rocket,
  Eye,
  Sliders,
  RefreshCw,
  Plus,
  ArrowRight,
  Calendar,
  FileText,
  DollarSign
} from "lucide-react";

interface ProductivityMetric {
  id: string;
  name: string;
  current: number;
  target: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  category: 'efficiency' | 'quality' | 'satisfaction' | 'speed';
  description: string;
}

interface UserTypeConfig {
  role: string;
  displayName: string;
  primaryGoals: string[];
  keyMetrics: ProductivityMetric[];
  quickActions: {
    label: string;
    route: string;
    icon: React.ReactNode;
    priority: 'high' | 'medium' | 'low';
  }[];
  automationSettings: {
    id: string;
    label: string;
    description: string;
    enabled: boolean;
    impact: 'high' | 'medium' | 'low';
  }[];
}

const userTypeConfigs: UserTypeConfig[] = [
  {
    role: 'general_manager',
    displayName: 'General Manager',
    primaryGoals: [
      'Maximize operational efficiency across all districts',
      'Optimize resource allocation and cost management',
      'Ensure quality standards and compliance',
      'Drive revenue growth and profitability'
    ],
    keyMetrics: [
      {
        id: 'district-efficiency',
        name: 'District Efficiency',
        current: 87,
        target: 95,
        unit: '%',
        trend: 'up',
        category: 'efficiency',
        description: 'Overall operational efficiency across all managed districts'
      },
      {
        id: 'revenue-growth',
        name: 'Revenue Growth',
        current: 12.5,
        target: 15,
        unit: '%',
        trend: 'up',
        category: 'efficiency',
        description: 'Monthly revenue growth rate'
      },
      {
        id: 'staff-utilization',
        name: 'Staff Utilization',
        current: 82,
        target: 90,
        unit: '%',
        trend: 'up',
        category: 'efficiency',
        description: 'Optimal staff allocation and utilization rate'
      },
      {
        id: 'client-satisfaction',
        name: 'Client Satisfaction',
        current: 9.2,
        target: 9.5,
        unit: '/10',
        trend: 'stable',
        category: 'satisfaction',
        description: 'Average client satisfaction score'
      }
    ],
    quickActions: [
      { label: 'District Overview', route: '/staff-management', icon: <Users className="w-4 h-4" />, priority: 'high' },
      { label: 'Revenue Reports', route: '/reports', icon: <BarChart3 className="w-4 h-4" />, priority: 'high' },
      { label: 'Resource Forecasting', route: '/reports', icon: <TrendingUp className="w-4 h-4" />, priority: 'medium' },
      { label: 'Quality Dashboard', route: '/quality-assurance', icon: <Shield className="w-4 h-4" />, priority: 'medium' }
    ],
    automationSettings: [
      {
        id: 'auto-staff-allocation',
        label: 'Automatic Staff Allocation',
        description: 'AI-powered optimal staff assignment based on skills and location',
        enabled: true,
        impact: 'high'
      },
      {
        id: 'performance-alerts',
        label: 'Performance Alerts',
        description: 'Automated alerts for KPI deviations and performance issues',
        enabled: true,
        impact: 'high'
      },
      {
        id: 'revenue-forecasting',
        label: 'Revenue Forecasting',
        description: 'Predictive analytics for revenue and resource planning',
        enabled: true,
        impact: 'medium'
      }
    ]
  },
  {
    role: 'administrator',
    displayName: 'Administrator',
    primaryGoals: [
      'Streamline daily operations and workflows',
      'Ensure compliance and quality standards',
      'Optimize team productivity and satisfaction',
      'Maintain system efficiency and performance'
    ],
    keyMetrics: [
      {
        id: 'workflow-efficiency',
        name: 'Workflow Efficiency',
        current: 89,
        target: 95,
        unit: '%',
        trend: 'up',
        category: 'efficiency',
        description: 'Efficiency of administrative workflows and processes'
      },
      {
        id: 'compliance-score',
        name: 'Compliance Score',
        current: 94,
        target: 98,
        unit: '%',
        trend: 'up',
        category: 'quality',
        description: 'Overall compliance with healthcare standards'
      },
      {
        id: 'team-productivity',
        name: 'Team Productivity',
        current: 85,
        target: 90,
        unit: '%',
        trend: 'up',
        category: 'efficiency',
        description: 'Team productivity and task completion rates'
      },
      {
        id: 'response-time',
        name: 'Response Time',
        current: 2.3,
        target: 1.5,
        unit: 'hrs',
        trend: 'down',
        category: 'speed',
        description: 'Average response time to client requests'
      }
    ],
    quickActions: [
      { label: 'Team Management', route: '/team-management', icon: <Users className="w-4 h-4" />, priority: 'high' },
      { label: 'Quality Assurance', route: '/quality-assurance', icon: <Shield className="w-4 h-4" />, priority: 'high' },
      { label: 'Workflow Automation', route: '/workflow-referrals', icon: <Zap className="w-4 h-4" />, priority: 'medium' },
      { label: 'Compliance Monitor', route: '/compliance-qa', icon: <CheckCircle className="w-4 h-4" />, priority: 'medium' }
    ],
    automationSettings: [
      {
        id: 'auto-quality-checks',
        label: 'Automatic Quality Checks',
        description: 'Automated quality assurance and compliance monitoring',
        enabled: true,
        impact: 'high'
      },
      {
        id: 'workflow-optimization',
        label: 'Workflow Optimization',
        description: 'AI-driven workflow optimization and bottleneck detection',
        enabled: true,
        impact: 'high'
      },
      {
        id: 'team-alerts',
        label: 'Team Performance Alerts',
        description: 'Automated alerts for team performance and capacity issues',
        enabled: true,
        impact: 'medium'
      }
    ]
  },
  {
    role: 'implementor',
    displayName: 'Care Implementor',
    primaryGoals: [
      'Complete assessments efficiently and accurately',
      'Create comprehensive care plans',
      'Maintain high client satisfaction',
      'Meet productivity targets and deadlines'
    ],
    keyMetrics: [
      {
        id: 'assessment-completion',
        name: 'Assessment Completion',
        current: 4.2,
        target: 5.0,
        unit: '/day',
        trend: 'up',
        category: 'efficiency',
        description: 'Daily assessment completion rate'
      },
      {
        id: 'care-plan-quality',
        name: 'Care Plan Quality',
        current: 9.1,
        target: 9.5,
        unit: '/10',
        trend: 'up',
        category: 'quality',
        description: 'Quality score of created care plans'
      },
      {
        id: 'client-feedback',
        name: 'Client Feedback',
        current: 9.3,
        target: 9.5,
        unit: '/10',
        trend: 'stable',
        category: 'satisfaction',
        description: 'Client satisfaction with assessment process'
      },
      {
        id: 'documentation-time',
        name: 'Documentation Time',
        current: 45,
        target: 30,
        unit: 'min',
        trend: 'down',
        category: 'speed',
        description: 'Average time spent on documentation per assessment'
      }
    ],
    quickActions: [
      { label: 'New Assessment', route: '/new-assessment', icon: <Plus className="w-4 h-4" />, priority: 'high' },
      { label: 'Assessment Queue', route: '/assessment-queue', icon: <Clock className="w-4 h-4" />, priority: 'high' },
      { label: 'Care Plan Creator', route: '/care-plans/new', icon: <Heart className="w-4 h-4" />, priority: 'medium' },
      { label: 'Progress Tracking', route: '/progress-notes', icon: <Target className="w-4 h-4" />, priority: 'medium' }
    ],
    automationSettings: [
      {
        id: 'auto-care-suggestions',
        label: 'AI Care Plan Suggestions',
        description: 'Intelligent recommendations for care plan components',
        enabled: true,
        impact: 'high'
      },
      {
        id: 'smart-scheduling',
        label: 'Smart Scheduling',
        description: 'Automated scheduling based on location and availability',
        enabled: true,
        impact: 'high'
      },
      {
        id: 'documentation-assist',
        label: 'Documentation Assistant',
        description: 'AI-powered documentation completion and suggestions',
        enabled: true,
        impact: 'medium'
      }
    ]
  },
  {
    role: 'care_team_member',
    displayName: 'Care Team Member',
    primaryGoals: [
      'Provide excellent client care during visits',
      'Complete visit documentation efficiently',
      'Maintain high visit completion rates',
      'Ensure client safety and satisfaction'
    ],
    keyMetrics: [
      {
        id: 'visit-completion',
        name: 'Visit Completion',
        current: 96,
        target: 98,
        unit: '%',
        trend: 'up',
        category: 'efficiency',
        description: 'Percentage of scheduled visits completed'
      },
      {
        id: 'care-quality',
        name: 'Care Quality',
        current: 9.4,
        target: 9.6,
        unit: '/10',
        trend: 'up',
        category: 'quality',
        description: 'Quality of care provided during visits'
      },
      {
        id: 'client-trust',
        name: 'Client Trust',
        current: 9.5,
        target: 9.7,
        unit: '/10',
        trend: 'stable',
        category: 'satisfaction',
        description: 'Client trust and relationship quality'
      },
      {
        id: 'documentation-speed',
        name: 'Documentation Speed',
        current: 15,
        target: 10,
        unit: 'min',
        trend: 'down',
        category: 'speed',
        description: 'Time spent on visit documentation'
      }
    ],
    quickActions: [
      { label: 'Today\'s Schedule', route: '/schedule/today', icon: <Calendar className="w-4 h-4" />, priority: 'high' },
      { label: 'Visit Documentation', route: '/visit-documentation', icon: <FileText className="w-4 h-4" />, priority: 'high' },
      { label: 'Client Progress', route: '/progress-notes', icon: <TrendingUp className="w-4 h-4" />, priority: 'medium' },
      { label: 'Emergency Alerts', route: '/emergency-management', icon: <AlertTriangle className="w-4 h-4" />, priority: 'high' }
    ],
    automationSettings: [
      {
        id: 'mobile-optimization',
        label: 'Mobile Interface Optimization',
        description: 'Optimized mobile interface for field work',
        enabled: true,
        impact: 'high'
      },
      {
        id: 'gps-tracking',
        label: 'GPS Visit Tracking',
        description: 'Automatic visit check-in/out with GPS verification',
        enabled: true,
        impact: 'medium'
      },
      {
        id: 'voice-notes',
        label: 'Voice-to-Text Notes',
        description: 'Voice recording for quick documentation',
        enabled: false,
        impact: 'medium'
      }
    ]
  },
  {
    role: 'hr',
    displayName: 'HR Manager',
    primaryGoals: [
      'Streamline hiring and onboarding processes',
      'Optimize staff performance and satisfaction',
      'Ensure compliance with employment regulations',
      'Manage payroll and benefits efficiently'
    ],
    keyMetrics: [
      {
        id: 'hiring-efficiency',
        name: 'Hiring Efficiency',
        current: 15,
        target: 12,
        unit: 'days',
        trend: 'down',
        category: 'speed',
        description: 'Average time to complete hiring process'
      },
      {
        id: 'employee-satisfaction',
        name: 'Employee Satisfaction',
        current: 8.7,
        target: 9.0,
        unit: '/10',
        trend: 'up',
        category: 'satisfaction',
        description: 'Overall employee satisfaction score'
      },
      {
        id: 'retention-rate',
        name: 'Retention Rate',
        current: 89,
        target: 92,
        unit: '%',
        trend: 'up',
        category: 'quality',
        description: 'Employee retention rate over 12 months'
      },
      {
        id: 'payroll-accuracy',
        name: 'Payroll Accuracy',
        current: 99.2,
        target: 99.8,
        unit: '%',
        trend: 'up',
        category: 'quality',
        description: 'Accuracy of payroll processing'
      }
    ],
    quickActions: [
      { label: 'HR Dashboard', route: '/hr-dashboard', icon: <Users className="w-4 h-4" />, priority: 'high' },
      { label: 'Hiring Pipeline', route: '/hr-hiring-workflow', icon: <Target className="w-4 h-4" />, priority: 'high' },
      { label: 'Salary Management', route: '/salary-management', icon: <DollarSign className="w-4 h-4" />, priority: 'medium' },
      { label: 'Performance Reviews', route: '/hr-matrix', icon: <Star className="w-4 h-4" />, priority: 'medium' }
    ],
    automationSettings: [
      {
        id: 'auto-screening',
        label: 'Automated Candidate Screening',
        description: 'AI-powered initial candidate screening and ranking',
        enabled: true,
        impact: 'high'
      },
      {
        id: 'payroll-automation',
        label: 'Payroll Automation',
        description: 'Automated payroll calculation and processing',
        enabled: true,
        impact: 'high'
      },
      {
        id: 'performance-tracking',
        label: 'Performance Tracking',
        description: 'Automated performance metric collection and analysis',
        enabled: true,
        impact: 'medium'
      }
    ]
  }
];

export default function ProductivityOptimizer() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [selectedRole, setSelectedRole] = useState(user?.role || 'general_manager');
  const [automationSettings, setAutomationSettings] = useState<Record<string, boolean>>({});

  const currentConfig = userTypeConfigs.find(config => config.role === selectedRole) || userTypeConfigs[0];

  useEffect(() => {
    // Initialize automation settings
    const initialSettings: Record<string, boolean> = {};
    currentConfig.automationSettings.forEach(setting => {
      initialSettings[setting.id] = setting.enabled;
    });
    setAutomationSettings(initialSettings);
  }, [currentConfig]);

  const handleAutomationToggle = (settingId: string, enabled: boolean) => {
    setAutomationSettings(prev => ({
      ...prev,
      [settingId]: enabled
    }));
  };

  const getMetricColor = (category: string) => {
    switch (category) {
      case 'efficiency': return 'text-blue-600';
      case 'quality': return 'text-green-600';
      case 'satisfaction': return 'text-purple-600';
      case 'speed': return 'text-orange-600';
      default: return 'text-gray-600';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'down': return <TrendingUp className="w-4 h-4 text-red-600 rotate-180" />;
      case 'stable': return <Activity className="w-4 h-4 text-gray-600" />;
      default: return <Activity className="w-4 h-4 text-gray-600" />;
    }
  };

  const getProgressValue = (current: number, target: number, category: string) => {
    if (category === 'speed') {
      // For speed metrics, lower is better
      return Math.max(0, 100 - ((current / target) * 100));
    }
    return (current / target) * 100;
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-l-red-500 bg-red-50 dark:bg-red-950/20';
      case 'medium': return 'border-l-orange-500 bg-orange-50 dark:bg-orange-950/20';
      case 'low': return 'border-l-green-500 bg-green-50 dark:bg-green-950/20';
      default: return 'border-l-gray-500 bg-gray-50 dark:bg-gray-950/20';
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-green-700 bg-green-100 border-green-200';
      case 'medium': return 'text-orange-700 bg-orange-100 border-orange-200';
      case 'low': return 'text-blue-700 bg-blue-100 border-blue-200';
      default: return 'text-gray-700 bg-gray-100 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Role Selector */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5" />
            Productivity Configuration for {currentConfig.displayName}
          </CardTitle>
          <CardDescription>
            Optimize workflows and automation based on your role and responsibilities
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-2">
            {userTypeConfigs.map(config => (
              <Button
                key={config.role}
                variant={selectedRole === config.role ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedRole(config.role)}
                data-testid={`role-${config.role}`}
              >
                {config.displayName}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" data-testid="tab-overview">
            <Eye className="w-4 h-4 mr-2" />
            Overview
          </TabsTrigger>
          <TabsTrigger value="metrics" data-testid="tab-metrics">
            <BarChart3 className="w-4 h-4 mr-2" />
            Metrics
          </TabsTrigger>
          <TabsTrigger value="actions" data-testid="tab-actions">
            <Rocket className="w-4 h-4 mr-2" />
            Quick Actions
          </TabsTrigger>
          <TabsTrigger value="automation" data-testid="tab-automation">
            <Sliders className="w-4 h-4 mr-2" />
            Automation
          </TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Primary Goals</CardTitle>
              <CardDescription>
                Key objectives for maximizing productivity in your role
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentConfig.primaryGoals.map((goal, index) => (
                  <div key={index} className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                    <Target className="w-5 h-5 text-blue-600 mt-0.5" />
                    <span className="text-sm font-medium">{goal}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Productivity Summary */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {currentConfig.keyMetrics.map(metric => (
              <Card key={metric.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-2 rounded-lg ${getMetricColor(metric.category).replace('text-', 'bg-').replace('600', '100')} dark:bg-opacity-20`}>
                      {getTrendIcon(metric.trend)}
                    </div>
                    <Badge variant="outline" className={getMetricColor(metric.category)}>
                      {metric.category}
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <p className="text-2xl font-bold">{metric.current}{metric.unit}</p>
                    <p className="text-sm text-gray-600">{metric.name}</p>
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span>Target: {metric.target}{metric.unit}</span>
                        <span>{Math.round(getProgressValue(metric.current, metric.target, metric.category))}%</span>
                      </div>
                      <Progress 
                        value={getProgressValue(metric.current, metric.target, metric.category)} 
                        className="h-2"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Metrics Tab */}
        <TabsContent value="metrics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {currentConfig.keyMetrics.map(metric => (
              <Card key={metric.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{metric.name}</CardTitle>
                    <div className="flex items-center gap-2">
                      {getTrendIcon(metric.trend)}
                      <Badge variant="outline" className={getMetricColor(metric.category)}>
                        {metric.category}
                      </Badge>
                    </div>
                  </div>
                  <CardDescription>{metric.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-3xl font-bold">{metric.current}{metric.unit}</span>
                      <span className="text-sm text-gray-600">
                        Target: {metric.target}{metric.unit}
                      </span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Progress to Target</span>
                        <span>{Math.round(getProgressValue(metric.current, metric.target, metric.category))}%</span>
                      </div>
                      <Progress 
                        value={getProgressValue(metric.current, metric.target, metric.category)} 
                        className="h-3"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Quick Actions Tab */}
        <TabsContent value="actions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Role-Optimized Quick Actions</CardTitle>
              <CardDescription>
                Priority-based actions to maximize your daily productivity
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {currentConfig.quickActions.map(action => (
                  <Card 
                    key={action.label} 
                    className={`cursor-pointer hover:shadow-md transition-all border-l-4 ${getPriorityColor(action.priority)}`}
                    onClick={() => navigate(action.route)}
                    data-testid={`quick-action-${action.label.toLowerCase().replace(/\s+/g, '-')}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                            {action.icon}
                          </div>
                          <div>
                            <h4 className="font-semibold">{action.label}</h4>
                            <Badge variant="outline" className="mt-1 text-xs">
                              {action.priority} priority
                            </Badge>
                          </div>
                        </div>
                        <Button size="sm" variant="ghost">
                          <ArrowRight className="w-4 h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Automation Tab */}
        <TabsContent value="automation" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-5 h-5" />
                Automation Settings
              </CardTitle>
              <CardDescription>
                Configure intelligent automation to boost your productivity
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {currentConfig.automationSettings.map(setting => (
                <div key={setting.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <Label htmlFor={setting.id} className="font-semibold">
                        {setting.label}
                      </Label>
                      <Badge className={getImpactColor(setting.impact)}>
                        {setting.impact} impact
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600">{setting.description}</p>
                  </div>
                  <Switch
                    id={setting.id}
                    checked={automationSettings[setting.id] || setting.enabled}
                    onCheckedChange={(checked) => handleAutomationToggle(setting.id, checked)}
                    data-testid={`automation-${setting.id}`}
                  />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Automation Impact Summary */}
          <Card>
            <CardHeader>
              <CardTitle>Automation Impact</CardTitle>
              <CardDescription>
                Expected productivity improvements with current automation settings
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="text-center p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
                  <div className="text-2xl font-bold text-green-600">+25%</div>
                  <div className="text-sm text-green-700">Efficiency Gain</div>
                </div>
                <div className="text-center p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">-40%</div>
                  <div className="text-sm text-blue-700">Manual Tasks</div>
                </div>
                <div className="text-center p-4 bg-purple-50 dark:bg-purple-950/20 rounded-lg">
                  <div className="text-2xl font-bold text-purple-600">+60%</div>
                  <div className="text-sm text-purple-700">User Satisfaction</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}