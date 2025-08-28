import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Building2, 
  Users, 
  Target, 
  Zap, 
  TrendingUp, 
  DollarSign,
  Clock,
  Shield,
  Heart,
  Calendar,
  FileText,
  Bell,
  Settings,
  Save,
  RefreshCw,
  CheckCircle,
  AlertTriangle
} from "lucide-react";

interface BusinessMetric {
  id: string;
  name: string;
  current: number;
  target: number;
  unit: string;
  category: 'efficiency' | 'financial' | 'quality' | 'growth';
  autoOptimize: boolean;
}

interface BusinessRule {
  id: string;
  name: string;
  description: string;
  category: 'workflow' | 'billing' | 'scheduling' | 'quality';
  enabled: boolean;
  priority: 'high' | 'medium' | 'low';
  impact: string;
}

interface UserTypePreference {
  role: string;
  displayName: string;
  primaryWorkflows: string[];
  quickAccessItems: string[];
  notificationTypes: string[];
  automationLevel: 'minimal' | 'balanced' | 'maximum';
  mobileOptimized: boolean;
}

const businessMetrics: BusinessMetric[] = [
  {
    id: 'client-satisfaction',
    name: 'Client Satisfaction Score',
    current: 9.2,
    target: 9.5,
    unit: '/10',
    category: 'quality',
    autoOptimize: true
  },
  {
    id: 'revenue-growth',
    name: 'Monthly Revenue Growth',
    current: 12.5,
    target: 15.0,
    unit: '%',
    category: 'financial',
    autoOptimize: true
  },
  {
    id: 'staff-utilization',
    name: 'Staff Utilization Rate',
    current: 87,
    target: 92,
    unit: '%',
    category: 'efficiency',
    autoOptimize: true
  },
  {
    id: 'response-time',
    name: 'Average Response Time',
    current: 2.3,
    target: 1.5,
    unit: 'hrs',
    category: 'efficiency',
    autoOptimize: true
  },
  {
    id: 'care-quality',
    name: 'Care Quality Index',
    current: 94,
    target: 97,
    unit: '%',
    category: 'quality',
    autoOptimize: true
  },
  {
    id: 'operational-efficiency',
    name: 'Operational Efficiency',
    current: 89,
    target: 95,
    unit: '%',
    category: 'efficiency',
    autoOptimize: true
  }
];

const businessRules: BusinessRule[] = [
  {
    id: 'auto-referral-assignment',
    name: 'Automatic Referral Assignment',
    description: 'AI-powered optimal assignment based on skills, location, and availability',
    category: 'workflow',
    enabled: true,
    priority: 'high',
    impact: 'Reduces assignment time by 70%, improves matching accuracy by 30%'
  },
  {
    id: 'dynamic-pricing',
    name: 'Dynamic Pricing Optimization',
    description: 'Automatic pricing adjustments based on demand, location, and service type',
    category: 'billing',
    enabled: true,
    priority: 'high',
    impact: 'Increases revenue by 15%, optimizes resource allocation'
  },
  {
    id: 'smart-scheduling',
    name: 'Smart Scheduling Engine',
    description: 'Intelligent scheduling to minimize travel time and maximize efficiency',
    category: 'scheduling',
    enabled: true,
    priority: 'high',
    impact: 'Reduces travel time by 25%, improves staff satisfaction'
  },
  {
    id: 'quality-alerts',
    name: 'Real-time Quality Monitoring',
    description: 'Automated quality alerts and compliance monitoring',
    category: 'quality',
    enabled: true,
    priority: 'medium',
    impact: 'Prevents quality issues, ensures compliance'
  },
  {
    id: 'predictive-staffing',
    name: 'Predictive Staffing',
    description: 'AI-driven staffing predictions based on historical data and trends',
    category: 'workflow',
    enabled: false,
    priority: 'medium',
    impact: 'Optimizes staffing levels, reduces overtime costs'
  },
  {
    id: 'automated-billing',
    name: 'Automated Billing Generation',
    description: 'Automatic invoice generation and payment processing',
    category: 'billing',
    enabled: true,
    priority: 'high',
    impact: 'Reduces billing errors by 90%, speeds up payment collection'
  }
];

const userTypePreferences: UserTypePreference[] = [
  {
    role: 'general_manager',
    displayName: 'General Manager',
    primaryWorkflows: ['District Overview', 'Revenue Analysis', 'Staff Management', 'Quality Monitoring'],
    quickAccessItems: ['Financial Reports', 'District Performance', 'Staff Allocation', 'Client Satisfaction'],
    notificationTypes: ['Revenue Alerts', 'Quality Issues', 'Staff Performance', 'District Updates'],
    automationLevel: 'maximum',
    mobileOptimized: false
  },
  {
    role: 'administrator',
    displayName: 'Administrator',
    primaryWorkflows: ['Team Management', 'Quality Assurance', 'Workflow Optimization', 'Compliance'],
    quickAccessItems: ['Team Dashboard', 'Quality Metrics', 'Workflow Status', 'Compliance Reports'],
    notificationTypes: ['Team Alerts', 'Quality Issues', 'Workflow Updates', 'Compliance Warnings'],
    automationLevel: 'balanced',
    mobileOptimized: false
  },
  {
    role: 'implementor',
    displayName: 'Care Implementor',
    primaryWorkflows: ['Assessment Creation', 'Care Planning', 'Client Documentation', 'Progress Tracking'],
    quickAccessItems: ['Assessment Queue', 'Care Plans', 'Client Updates', 'Progress Notes'],
    notificationTypes: ['New Assignments', 'Client Updates', 'Care Plan Changes', 'Quality Feedback'],
    automationLevel: 'balanced',
    mobileOptimized: true
  },
  {
    role: 'care_team_member',
    displayName: 'Care Team Member',
    primaryWorkflows: ['Daily Schedule', 'Visit Documentation', 'Client Care', 'Emergency Response'],
    quickAccessItems: ['Today Schedule', 'Visit Notes', 'Client Info', 'Emergency Contacts'],
    notificationTypes: ['Schedule Changes', 'Emergency Alerts', 'Client Updates', 'Visit Reminders'],
    automationLevel: 'minimal',
    mobileOptimized: true
  },
  {
    role: 'hr',
    displayName: 'HR Manager',
    primaryWorkflows: ['Hiring Process', 'Performance Management', 'Payroll', 'Training'],
    quickAccessItems: ['Hiring Pipeline', 'Employee Records', 'Payroll System', 'Training Programs'],
    notificationTypes: ['Hiring Updates', 'Performance Alerts', 'Payroll Issues', 'Training Schedules'],
    automationLevel: 'balanced',
    mobileOptimized: false
  }
];

export default function BusinessConfigurator() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [metrics, setMetrics] = useState<BusinessMetric[]>(businessMetrics);
  const [rules, setRules] = useState<BusinessRule[]>(businessRules);
  const [preferences, setPreferences] = useState<UserTypePreference[]>(userTypePreferences);
  const [saving, setSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<string>('');

  const handleMetricToggle = (metricId: string, autoOptimize: boolean) => {
    setMetrics(prev => prev.map(metric => 
      metric.id === metricId ? { ...metric, autoOptimize } : metric
    ));
  };

  const handleRuleToggle = (ruleId: string, enabled: boolean) => {
    setRules(prev => prev.map(rule => 
      rule.id === ruleId ? { ...rule, enabled } : rule
    ));
  };

  const handleMetricTargetChange = (metricId: string, target: number) => {
    setMetrics(prev => prev.map(metric => 
      metric.id === metricId ? { ...metric, target } : metric
    ));
  };

  const saveConfiguration = async () => {
    setSaving(true);
    // Simulate save operation
    await new Promise(resolve => setTimeout(resolve, 1500));
    setLastSaved(new Date().toLocaleTimeString());
    setSaving(false);
  };

  const getMetricProgress = (metric: BusinessMetric) => {
    if (metric.category === 'efficiency' && metric.unit === 'hrs') {
      return Math.max(0, 100 - ((metric.current / metric.target) * 100));
    }
    return (metric.current / metric.target) * 100;
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'efficiency': return 'text-blue-600 bg-blue-100 dark:bg-blue-950/20';
      case 'financial': return 'text-green-600 bg-green-100 dark:bg-green-950/20';
      case 'quality': return 'text-purple-600 bg-purple-100 dark:bg-purple-950/20';
      case 'growth': return 'text-orange-600 bg-orange-100 dark:bg-orange-950/20';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-950/20';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'text-red-700 bg-red-100 border-red-200';
      case 'medium': return 'text-orange-700 bg-orange-100 border-orange-200';
      case 'low': return 'text-green-700 bg-green-100 border-green-200';
      default: return 'text-gray-700 bg-gray-100 border-gray-200';
    }
  };

  const getAutomationLevelColor = (level: string) => {
    switch (level) {
      case 'maximum': return 'text-red-700 bg-red-100';
      case 'balanced': return 'text-orange-700 bg-orange-100';
      case 'minimal': return 'text-green-700 bg-green-100';
      default: return 'text-gray-700 bg-gray-100';
    }
  };

  return (
    <div className="space-y-6">
      {/* Configuration Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Building2 className="w-5 h-5" />
                Business Configuration Center
              </CardTitle>
              <CardDescription>
                Configure system settings for optimal productivity and efficiency across all user types
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              {lastSaved && (
                <span className="text-sm text-gray-600">
                  Last saved: {lastSaved}
                </span>
              )}
              <Button 
                onClick={saveConfiguration}
                disabled={saving}
                data-testid="save-configuration"
              >
                {saving ? (
                  <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <Save className="w-4 h-4 mr-2" />
                )}
                {saving ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      <Tabs defaultValue="metrics" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="metrics" data-testid="tab-metrics">
            <Target className="w-4 h-4 mr-2" />
            Business Metrics
          </TabsTrigger>
          <TabsTrigger value="rules" data-testid="tab-rules">
            <Settings className="w-4 h-4 mr-2" />
            Business Rules
          </TabsTrigger>
          <TabsTrigger value="user-types" data-testid="tab-user-types">
            <Users className="w-4 h-4 mr-2" />
            User Types
          </TabsTrigger>
          <TabsTrigger value="optimization" data-testid="tab-optimization">
            <Zap className="w-4 h-4 mr-2" />
            Optimization
          </TabsTrigger>
        </TabsList>

        {/* Business Metrics Tab */}
        <TabsContent value="metrics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {metrics.map(metric => (
              <Card key={metric.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">{metric.name}</CardTitle>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge className={getCategoryColor(metric.category)}>
                          {metric.category}
                        </Badge>
                        {metric.autoOptimize && (
                          <Badge variant="outline" className="text-green-600 border-green-600">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            Auto-optimized
                          </Badge>
                        )}
                      </div>
                    </div>
                    <Switch
                      checked={metric.autoOptimize}
                      onCheckedChange={(checked) => handleMetricToggle(metric.id, checked)}
                      data-testid={`metric-toggle-${metric.id}`}
                    />
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold">{metric.current}{metric.unit}</span>
                    <div className="text-right">
                      <div className="text-sm text-gray-600">Target</div>
                      <Input
                        type="number"
                        value={metric.target}
                        onChange={(e) => handleMetricTargetChange(metric.id, parseFloat(e.target.value))}
                        className="w-20 text-center"
                        step="0.1"
                        data-testid={`metric-target-${metric.id}`}
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Progress to Target</span>
                      <span>{Math.round(getMetricProgress(metric))}%</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          getMetricProgress(metric) >= 90 ? 'bg-green-600' :
                          getMetricProgress(metric) >= 70 ? 'bg-orange-600' : 'bg-red-600'
                        }`} 
                        style={{ width: `${Math.min(100, getMetricProgress(metric))}%` }}
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Business Rules Tab */}
        <TabsContent value="rules" className="space-y-6">
          <div className="space-y-4">
            {rules.map(rule => (
              <Card key={rule.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <Label htmlFor={rule.id} className="font-semibold text-lg">
                          {rule.name}
                        </Label>
                        <Badge className={getPriorityColor(rule.priority)}>
                          {rule.priority} priority
                        </Badge>
                        <Badge variant="outline">{rule.category}</Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{rule.description}</p>
                      <div className="flex items-center gap-2 text-sm">
                        <TrendingUp className="w-4 h-4 text-green-600" />
                        <span className="text-green-700">{rule.impact}</span>
                      </div>
                    </div>
                    <Switch
                      id={rule.id}
                      checked={rule.enabled}
                      onCheckedChange={(checked) => handleRuleToggle(rule.id, checked)}
                      data-testid={`rule-toggle-${rule.id}`}
                    />
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* User Types Tab */}
        <TabsContent value="user-types" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {preferences.map(preference => (
              <Card key={preference.role}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <span>{preference.displayName}</span>
                    <div className="flex items-center gap-2">
                      <Badge className={getAutomationLevelColor(preference.automationLevel)}>
                        {preference.automationLevel} automation
                      </Badge>
                      {preference.mobileOptimized && (
                        <Badge variant="outline" className="text-blue-600 border-blue-600">
                          Mobile Optimized
                        </Badge>
                      )}
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Primary Workflows</h4>
                    <div className="flex flex-wrap gap-1">
                      {preference.primaryWorkflows.map(workflow => (
                        <Badge key={workflow} variant="outline" className="text-xs">
                          {workflow}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Quick Access Items</h4>
                    <div className="flex flex-wrap gap-1">
                      {preference.quickAccessItems.map(item => (
                        <Badge key={item} variant="secondary" className="text-xs">
                          {item}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-2">Notification Types</h4>
                    <div className="flex flex-wrap gap-1">
                      {preference.notificationTypes.map(type => (
                        <Badge key={type} variant="outline" className="text-xs">
                          <Bell className="w-3 h-3 mr-1" />
                          {type}
                        </Badge>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* Optimization Tab */}
        <TabsContent value="optimization" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">System Performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">98.5%</div>
                  <div className="text-sm text-gray-600">Overall Efficiency</div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Database Performance</span>
                    <span className="text-green-600">Excellent</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>API Response Time</span>
                    <span className="text-green-600">145ms avg</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>User Experience</span>
                    <span className="text-green-600">Optimal</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Business Impact</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">+25%</div>
                  <div className="text-sm text-gray-600">Productivity Gain</div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Cost Reduction</span>
                    <span className="text-green-600">-18%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>User Satisfaction</span>
                    <span className="text-green-600">+32%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Error Reduction</span>
                    <span className="text-green-600">-65%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Optimization Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600">94%</div>
                  <div className="text-sm text-gray-600">Optimization Score</div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Automation Level</span>
                    <span className="text-green-600">High</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Rule Compliance</span>
                    <span className="text-green-600">98%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Target Achievement</span>
                    <span className="text-orange-600">87%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Optimization Recommendations */}
          <Card>
            <CardHeader>
              <CardTitle>Optimization Recommendations</CardTitle>
              <CardDescription>
                AI-powered suggestions to improve business efficiency
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-start gap-3 p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                  <CheckCircle className="w-5 h-5 text-green-600 mt-0.5" />
                  <div>
                    <h4 className="font-semibold">Enable Predictive Staffing</h4>
                    <p className="text-sm text-gray-600">
                      Enabling predictive staffing could reduce overtime costs by 15% and improve staff satisfaction.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-orange-50 dark:bg-orange-950/20 rounded-lg">
                  <AlertTriangle className="w-5 h-5 text-orange-600 mt-0.5" />
                  <div>
                    <h4 className="font-semibold">Optimize Response Time Target</h4>
                    <p className="text-sm text-gray-600">
                      Consider adjusting response time target to 1.2 hours for more achievable goals while maintaining quality.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3 p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-green-600 mt-0.5" />
                  <div>
                    <h4 className="font-semibold">Expand Mobile Optimization</h4>
                    <p className="text-sm text-gray-600">
                      Extending mobile optimization to HR and Administrator roles could improve efficiency by 12%.
                    </p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}