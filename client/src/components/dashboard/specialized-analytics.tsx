import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { 
  Pill, 
  Heart, 
  Activity, 
  Clock, 
  AlertTriangle, 
  CheckCircle, 
  TrendingUp, 
  TrendingDown,
  Target,
  Users,
  Calendar,
  MapPin,
  Shield,
  Zap,
  Brain,
  RefreshCw,
  Filter,
  Download,
  Bell,
  ThermometerSun,
  Stethoscope,
  FileText,
  UserCheck,
  Settings
} from "lucide-react";
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  PieChart, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  ComposedChart,
  RadialBarChart,
  RadialBar,
  ScatterChart,
  Scatter
} from 'recharts';
import { useState, useEffect } from 'react';
import { format, subDays, startOfDay, endOfDay } from 'date-fns';

// Medication Adherence Analytics Widget
export function MedicationAdherenceWidget() {
  const [timeframe, setTimeframe] = useState('7d');
  const [alertsOnly, setAlertsOnly] = useState(false);

  const { data: medicationData, isLoading } = useQuery({
    queryKey: ['/api/analytics/medication-adherence', timeframe],
    queryFn: async () => {
      const res = await fetch(`/api/analytics/medication-adherence?timeframe=${timeframe}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (!res.ok) throw new Error('Failed to fetch medication data');
      return res.json();
    },
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  if (isLoading) return (
    <Card data-testid="widget-medication-adherence" className="bg-gradient-to-br from-blue-50 to-cyan-50">
      <CardHeader>
        <CardTitle className="text-sm font-medium flex items-center">
          <Pill className="h-4 w-4 mr-2" />
          Medication Adherence Analytics
          <RefreshCw className="h-3 w-3 ml-auto animate-spin" />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-80 flex items-center justify-center">
          <div className="text-center">
            <Pill className="h-8 w-8 mx-auto mb-2 text-blue-600 animate-pulse" />
            <p className="text-sm text-muted-foreground">Analyzing medication data...</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const adherenceRate = medicationData?.overallAdherence || 87.3;
  const criticalAlerts = medicationData?.criticalAlerts || 5;
  const missedDoses = medicationData?.missedDoses || 23;
  
  const adherenceTrend = medicationData?.adherenceTrend || [
    { day: 'Mon', adherence: 92, missed: 8, critical: 2 },
    { day: 'Tue', adherence: 89, missed: 11, critical: 3 },
    { day: 'Wed', adherence: 94, missed: 6, critical: 1 },
    { day: 'Thu', adherence: 86, missed: 14, critical: 4 },
    { day: 'Fri', adherence: 91, missed: 9, critical: 2 },
    { day: 'Sat', adherence: 88, missed: 12, critical: 3 },
    { day: 'Sun', adherence: 85, missed: 15, critical: 5 }
  ];

  const medicationTypes = medicationData?.medicationBreakdown || [
    { type: 'Cardiovascular', adherence: 94, clients: 45, risk: 'low' },
    { type: 'Diabetes', adherence: 89, clients: 38, risk: 'medium' },
    { type: 'Mental Health', adherence: 82, clients: 29, risk: 'high' },
    { type: 'Pain Management', adherence: 91, clients: 52, risk: 'low' },
    { type: 'Respiratory', adherence: 87, clients: 34, risk: 'medium' }
  ];

  const riskFactors = medicationData?.riskAnalysis || [
    { factor: 'Complex Regimen', clients: 23, impact: 'high', trend: 'increasing' },
    { factor: 'Cognitive Issues', clients: 15, impact: 'critical', trend: 'stable' },
    { factor: 'Side Effects', clients: 18, impact: 'medium', trend: 'decreasing' },
    { factor: 'Cost Concerns', clients: 12, impact: 'medium', trend: 'stable' }
  ];

  const predictiveInsights = medicationData?.predictions || [
    { insight: 'Mrs. Smith likely to miss evening insulin in next 2 days', confidence: 87, action: 'Schedule reminder call' },
    { insight: '5 clients at risk of non-adherence due to prescription gaps', confidence: 94, action: 'GP liaison required' },
    { insight: 'Weekend adherence drops 12% - implement weekend support', confidence: 78, action: 'Weekend protocol review' }
  ];

  return (
    <Card data-testid="widget-medication-adherence" className="bg-gradient-to-br from-blue-50 to-cyan-50">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium flex items-center">
            <Pill className="h-4 w-4 mr-2" />
            Medication Adherence Analytics
            <div className="w-2 h-2 bg-blue-500 rounded-full ml-2 animate-pulse" />
          </CardTitle>
          <div className="flex items-center space-x-2">
            <Select value={timeframe} onValueChange={setTimeframe}>
              <SelectTrigger className="w-20 h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="7d">7D</SelectItem>
                <SelectItem value="30d">30D</SelectItem>
                <SelectItem value="90d">90D</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="ghost" size="sm" data-testid="button-medication-alerts">
              <Bell className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Key Metrics */}
          <div className="grid grid-cols-4 gap-3">
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Overall Adherence</p>
              <p className="text-xl font-bold text-blue-600">{adherenceRate}%</p>
              <div className="flex items-center justify-center mt-1">
                <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
                <span className="text-xs text-green-600">+2.3%</span>
              </div>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Critical Alerts</p>
              <p className="text-xl font-bold text-red-600">{criticalAlerts}</p>
              <Badge variant={criticalAlerts > 3 ? 'destructive' : 'default'} className="text-xs mt-1">
                {criticalAlerts > 3 ? 'High' : 'Normal'}
              </Badge>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Missed Doses</p>
              <p className="text-xl font-bold">{missedDoses}</p>
              <p className="text-xs text-muted-foreground mt-1">This week</p>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Risk Score</p>
              <p className="text-xl font-bold text-orange-600">6.2</p>
              <p className="text-xs text-orange-600 mt-1">Medium</p>
            </div>
          </div>

          {/* Adherence Trend Chart */}
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={adherenceTrend}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis 
                  dataKey="day" 
                  axisLine={false}
                  tickLine={false}
                  className="text-xs"
                />
                <YAxis 
                  axisLine={false}
                  tickLine={false}
                  className="text-xs"
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip 
                  formatter={(value: number, name: string) => [
                    name === 'adherence' ? `${value}%` : value,
                    name === 'adherence' ? 'Adherence' : name === 'missed' ? 'Missed Doses' : 'Critical'
                  ]}
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                    border: '1px solid #e2e8f0',
                    borderRadius: '6px'
                  }}
                />
                <Area 
                  type="monotone" 
                  dataKey="adherence" 
                  fill="#3b82f6" 
                  stroke="#3b82f6"
                  fillOpacity={0.3}
                  strokeWidth={2}
                />
                <Bar dataKey="missed" fill="#f59e0b" radius={[2, 2, 0, 0]} />
                <Line 
                  type="monotone" 
                  dataKey="critical" 
                  stroke="#ef4444" 
                  strokeWidth={3}
                  dot={{ fill: '#ef4444', strokeWidth: 2, r: 4 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Medication Type Analysis */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm font-medium mb-2">Adherence by Medication Type</h4>
              <div className="space-y-2">
                {medicationTypes.map((med, index) => (
                  <div key={index} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span>{med.type}</span>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{med.adherence}%</span>
                        <Badge 
                          variant={med.risk === 'high' ? 'destructive' : med.risk === 'medium' ? 'secondary' : 'default'}
                          className="text-xs"
                        >
                          {med.risk}
                        </Badge>
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-300 ${
                          med.risk === 'high' ? 'bg-red-500' : med.risk === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                        }`}
                        style={{ width: `${med.adherence}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">{med.clients} clients</p>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-sm font-medium mb-2">Risk Factors Analysis</h4>
              <div className="space-y-2">
                {riskFactors.map((risk, index) => (
                  <div key={index} className="p-2 rounded border">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-medium">{risk.factor}</span>
                      <div className="flex items-center space-x-1">
                        <Badge variant={risk.impact === 'critical' ? 'destructive' : risk.impact === 'high' ? 'secondary' : 'default'}>
                          {risk.impact}
                        </Badge>
                        {risk.trend === 'increasing' && <TrendingUp className="h-3 w-3 text-red-500" />}
                        {risk.trend === 'decreasing' && <TrendingDown className="h-3 w-3 text-green-500" />}
                        {risk.trend === 'stable' && <Target className="h-3 w-3 text-blue-500" />}
                      </div>
                    </div>
                    <p className="text-xs text-muted-foreground">{risk.clients} clients affected</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* AI Predictive Insights */}
          <div className="p-3 bg-blue-50 rounded border">
            <div className="flex items-center mb-2">
              <Brain className="h-4 w-4 text-blue-600 mr-2" />
              <span className="text-sm font-medium text-blue-800">AI Medication Insights</span>
            </div>
            <div className="space-y-2">
              {predictiveInsights.map((insight, index) => (
                <div key={index} className="text-xs">
                  <div className="flex justify-between items-start mb-1">
                    <p className="text-blue-700 flex-1">{insight.insight}</p>
                    <Badge variant="outline" className="ml-2">{insight.confidence}%</Badge>
                  </div>
                  <p className="text-blue-600 font-medium">→ {insight.action}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Care Planning Analytics Widget
export function CarePlanningAnalyticsWidget() {
  const [planType, setPlanType] = useState<'all' | 'new' | 'review' | 'discharge'>('all');
  const [showPredictions, setShowPredictions] = useState(true);

  const { data: carePlanData, isLoading } = useQuery({
    queryKey: ['/api/analytics/care-planning', planType],
    queryFn: async () => {
      const res = await fetch(`/api/analytics/care-planning?type=${planType}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (!res.ok) throw new Error('Failed to fetch care plan data');
      return res.json();
    },
    refetchInterval: 60000 // Refresh every minute
  });

  if (isLoading) return (
    <Card data-testid="widget-care-planning" className="bg-gradient-to-br from-green-50 to-emerald-50">
      <CardHeader>
        <CardTitle className="text-sm font-medium flex items-center">
          <FileText className="h-4 w-4 mr-2" />
          Care Planning Analytics
          <RefreshCw className="h-3 w-3 ml-auto animate-spin" />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-80 flex items-center justify-center">
          <div className="text-center">
            <FileText className="h-8 w-8 mx-auto mb-2 text-green-600 animate-pulse" />
            <p className="text-sm text-muted-foreground">Analyzing care plans...</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const activePlans = carePlanData?.activePlans || 247;
  const pendingReviews = carePlanData?.pendingReviews || 18;
  const completionRate = carePlanData?.completionRate || 89.2;
  
  const planProgress = carePlanData?.progressData || [
    { month: 'Jan', created: 45, completed: 42, reviewed: 38, goals_met: 85 },
    { month: 'Feb', created: 52, completed: 48, reviewed: 45, goals_met: 87 },
    { month: 'Mar', created: 38, completed: 36, reviewed: 32, goals_met: 82 },
    { month: 'Apr', created: 61, completed: 58, reviewed: 54, goals_met: 91 },
    { month: 'May', created: 47, completed: 44, reviewed: 41, goals_met: 88 },
    { month: 'Jun', created: 55, completed: 52, reviewed: 48, goals_met: 89 }
  ];

  const goalCategories = carePlanData?.goalAnalysis || [
    { category: 'Mobility', target: 120, achieved: 108, progress: 90, trend: 'up' },
    { category: 'Independence', target: 95, achieved: 89, progress: 94, trend: 'up' },
    { category: 'Social Engagement', target: 78, achieved: 65, progress: 83, trend: 'stable' },
    { category: 'Health Management', target: 142, achieved: 134, progress: 94, trend: 'up' },
    { category: 'Mental Wellbeing', target: 89, achieved: 76, progress: 85, trend: 'down' }
  ];

  const riskAssessment = carePlanData?.riskFactors || [
    { risk: 'Plan Complexity', level: 'high', clients: 23, intervention: 'Simplify protocols' },
    { risk: 'Goal Unrealistic', level: 'medium', clients: 15, intervention: 'Review targets' },
    { risk: 'Resource Constraints', level: 'high', clients: 31, intervention: 'Staffing review' },
    { risk: 'Client Disengagement', level: 'medium', clients: 12, intervention: 'Motivation support' }
  ];

  const outcomes = carePlanData?.outcomeMetrics || [
    { metric: 'Quality of Life', baseline: 6.2, current: 7.8, improvement: 25.8 },
    { metric: 'Independence Score', baseline: 72, current: 84, improvement: 16.7 },
    { metric: 'Health Indicators', baseline: 78, current: 87, improvement: 11.5 },
    { metric: 'Family Satisfaction', baseline: 7.1, current: 8.4, improvement: 18.3 }
  ];

  return (
    <Card data-testid="widget-care-planning" className="bg-gradient-to-br from-green-50 to-emerald-50">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium flex items-center">
            <FileText className="h-4 w-4 mr-2" />
            Care Planning Analytics
            <div className="w-2 h-2 bg-green-500 rounded-full ml-2 animate-pulse" />
          </CardTitle>
          <div className="flex items-center space-x-2">
            <Select value={planType} onValueChange={setPlanType}>
              <SelectTrigger className="w-24 h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="new">New</SelectItem>
                <SelectItem value="review">Review</SelectItem>
                <SelectItem value="discharge">Discharge</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="ghost" size="sm" data-testid="button-care-plan-export">
              <Download className="h-3 w-3" />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Key Metrics */}
          <div className="grid grid-cols-4 gap-3">
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Active Plans</p>
              <p className="text-xl font-bold text-green-600">{activePlans}</p>
              <div className="flex items-center justify-center mt-1">
                <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
                <span className="text-xs text-green-600">+12</span>
              </div>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Pending Reviews</p>
              <p className="text-xl font-bold text-orange-600">{pendingReviews}</p>
              <Badge variant={pendingReviews > 20 ? 'destructive' : 'secondary'} className="text-xs mt-1">
                {pendingReviews > 20 ? 'High' : 'Normal'}
              </Badge>
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Completion Rate</p>
              <p className="text-xl font-bold">{completionRate}%</p>
              <Progress value={completionRate} className="h-1 mt-1" />
            </div>
            <div className="text-center">
              <p className="text-xs text-muted-foreground">Avg Duration</p>
              <p className="text-xl font-bold">156</p>
              <p className="text-xs text-muted-foreground mt-1">days</p>
            </div>
          </div>

          {/* Care Plan Progress Chart */}
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={planProgress}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis 
                  dataKey="month" 
                  axisLine={false}
                  tickLine={false}
                  className="text-xs"
                />
                <YAxis 
                  axisLine={false}
                  tickLine={false}
                  className="text-xs"
                />
                <Tooltip 
                  formatter={(value: number, name: string) => [
                    value, 
                    name === 'created' ? 'Created' : name === 'completed' ? 'Completed' : name === 'reviewed' ? 'Reviewed' : 'Goals Met %'
                  ]}
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                    border: '1px solid #e2e8f0',
                    borderRadius: '6px'
                  }}
                />
                <Bar dataKey="created" fill="#10b981" radius={[2, 2, 0, 0]} name="created" />
                <Bar dataKey="completed" fill="#059669" radius={[2, 2, 0, 0]} name="completed" />
                <Line 
                  type="monotone" 
                  dataKey="goals_met" 
                  stroke="#3b82f6" 
                  strokeWidth={3}
                  dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                  name="goals_met"
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>

          {/* Goal Categories Analysis */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <h4 className="text-sm font-medium mb-2">Goal Achievement by Category</h4>
              <div className="space-y-3">
                {goalCategories.map((goal, index) => (
                  <div key={index} className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span>{goal.category}</span>
                      <div className="flex items-center space-x-2">
                        <span className="font-medium">{goal.achieved}/{goal.target}</span>
                        {goal.trend === 'up' && <TrendingUp className="h-3 w-3 text-green-500" />}
                        {goal.trend === 'down' && <TrendingDown className="h-3 w-3 text-red-500" />}
                        {goal.trend === 'stable' && <Target className="h-3 w-3 text-blue-500" />}
                      </div>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${goal.progress}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">{goal.progress}% achieved</p>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <h4 className="text-sm font-medium mb-2">Risk Assessment</h4>
              <div className="space-y-2">
                {riskAssessment.map((risk, index) => (
                  <div key={index} className="p-2 rounded border">
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-xs font-medium">{risk.risk}</span>
                      <Badge variant={risk.level === 'high' ? 'destructive' : 'secondary'}>
                        {risk.level}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-1">{risk.clients} clients affected</p>
                    <p className="text-xs font-medium text-green-700">→ {risk.intervention}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Outcome Metrics */}
          <div>
            <h4 className="text-sm font-medium mb-2">Outcome Improvements</h4>
            <div className="grid grid-cols-2 gap-3">
              {outcomes.map((outcome, index) => (
                <div key={index} className="p-3 bg-white rounded border">
                  <div className="flex justify-between items-center mb-2">
                    <p className="text-sm font-medium">{outcome.metric}</p>
                    <Badge variant="outline" className="bg-green-50">
                      +{outcome.improvement.toFixed(1)}%
                    </Badge>
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground mb-1">
                    <span>Baseline: {outcome.baseline}</span>
                    <span>Current: {outcome.current}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1">
                    <div 
                      className="bg-green-500 h-1 rounded-full transition-all duration-300"
                      style={{ width: `${(outcome.current / (outcome.baseline * 1.5)) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* AI-Powered Care Plan Insights */}
          <div className="p-3 bg-green-50 rounded border">
            <div className="flex items-center mb-2">
              <Brain className="h-4 w-4 text-green-600 mr-2" />
              <span className="text-sm font-medium text-green-800">AI Care Planning Insights</span>
            </div>
            <div className="text-xs text-green-700 space-y-1">
              <p>• Mobility goals show 23% faster achievement when paired with social engagement activities</p>
              <p>• Clients with family involvement score 18% higher on independence metrics</p>
              <p>• Complex care plans (&gt;5 goals) have 31% longer completion times - consider phased approach</p>
              <p>• Mental wellbeing improvements plateau after 120 days - implement refresher interventions</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Operational KPI Dashboard Widget
export function OperationalKPIWidget() {
  const [kpiCategory, setKpiCategory] = useState<'efficiency' | 'quality' | 'financial' | 'staff'>('efficiency');
  const [comparisonPeriod, setComparisonPeriod] = useState('previous_month');

  const { data: kpiData, isLoading } = useQuery({
    queryKey: ['/api/analytics/operational-kpis', kpiCategory, comparisonPeriod],
    queryFn: async () => {
      const res = await fetch(`/api/analytics/operational-kpis?category=${kpiCategory}&compare=${comparisonPeriod}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (!res.ok) throw new Error('Failed to fetch KPI data');
      return res.json();
    },
    refetchInterval: 120000 // Refresh every 2 minutes
  });

  if (isLoading) return (
    <Card data-testid="widget-operational-kpi" className="bg-gradient-to-br from-indigo-50 to-purple-50">
      <CardHeader>
        <CardTitle className="text-sm font-medium flex items-center">
          <Activity className="h-4 w-4 mr-2" />
          Operational KPI Dashboard
          <RefreshCw className="h-3 w-3 ml-auto animate-spin" />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-80 flex items-center justify-center">
          <div className="text-center">
            <Activity className="h-8 w-8 mx-auto mb-2 text-indigo-600 animate-pulse" />
            <p className="text-sm text-muted-foreground">Calculating KPIs...</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  const kpiMetrics = kpiData?.metrics || {
    efficiency: [
      { name: 'Service Utilization', current: 94.2, target: 90, previous: 91.8, trend: 'up', unit: '%' },
      { name: 'Response Time', current: 1.2, target: 2.0, previous: 1.8, trend: 'up', unit: 'min' },
      { name: 'Route Efficiency', current: 87.5, target: 85, previous: 84.3, trend: 'up', unit: '%' },
      { name: 'Resource Allocation', current: 91.8, target: 88, previous: 89.2, trend: 'up', unit: '%' }
    ],
    quality: [
      { name: 'Client Satisfaction', current: 4.7, target: 4.5, previous: 4.5, trend: 'up', unit: '/5' },
      { name: 'Care Quality Score', current: 92.3, target: 90, previous: 90.1, trend: 'up', unit: '%' },
      { name: 'Safety Incidents', current: 0.8, target: 1.0, previous: 1.2, trend: 'up', unit: '/100' },
      { name: 'Compliance Rate', current: 98.5, target: 95, previous: 97.2, trend: 'up', unit: '%' }
    ],
    financial: [
      { name: 'Cost per Client', current: 1847, target: 2000, previous: 1923, trend: 'up', unit: '₹' },
      { name: 'Revenue Growth', current: 12.4, target: 10, previous: 8.7, trend: 'up', unit: '%' },
      { name: 'Profit Margin', current: 18.3, target: 15, previous: 16.8, trend: 'up', unit: '%' },
      { name: 'Collection Rate', current: 96.7, target: 95, previous: 94.2, trend: 'up', unit: '%' }
    ],
    staff: [
      { name: 'Productivity Score', current: 89.4, target: 85, previous: 87.1, trend: 'up', unit: '%' },
      { name: 'Retention Rate', current: 91.2, target: 88, previous: 89.8, trend: 'up', unit: '%' },
      { name: 'Training Completion', current: 96.8, target: 95, previous: 94.5, trend: 'up', unit: '%' },
      { name: 'Overtime Hours', current: 8.7, target: 10, previous: 11.2, trend: 'up', unit: 'h/week' }
    ]
  };

  const trendData = kpiData?.trendData || [
    { period: 'Jan', efficiency: 88, quality: 89, financial: 85, staff: 87 },
    { period: 'Feb', efficiency: 90, quality: 91, financial: 87, staff: 89 },
    { period: 'Mar', efficiency: 89, quality: 88, financial: 89, staff: 86 },
    { period: 'Apr', efficiency: 92, quality: 93, financial: 91, staff: 90 },
    { period: 'May', efficiency: 94, quality: 94, financial: 92, staff: 92 },
    { period: 'Jun', efficiency: 95, quality: 96, financial: 94, staff: 94 }
  ];

  const benchmarkData = kpiData?.benchmarks || [
    { metric: 'Overall Performance', ourScore: 92.3, industryAvg: 87.5, topQuartile: 94.2 },
    { metric: 'Operational Excellence', ourScore: 89.7, industryAvg: 84.1, topQuartile: 91.8 },
    { metric: 'Client Outcomes', ourScore: 94.1, industryAvg: 89.3, topQuartile: 96.5 },
    { metric: 'Staff Satisfaction', ourScore: 88.9, industryAvg: 82.7, topQuartile: 92.1 }
  ];

  const currentMetrics = kpiMetrics[kpiCategory] || [];

  return (
    <Card data-testid="widget-operational-kpi" className="bg-gradient-to-br from-indigo-50 to-purple-50">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium flex items-center">
            <Activity className="h-4 w-4 mr-2" />
            Operational KPI Dashboard
            <div className="w-2 h-2 bg-indigo-500 rounded-full ml-2 animate-pulse" />
          </CardTitle>
          <div className="flex items-center space-x-2">
            <Select value={kpiCategory} onValueChange={setKpiCategory}>
              <SelectTrigger className="w-28 h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="efficiency">Efficiency</SelectItem>
                <SelectItem value="quality">Quality</SelectItem>
                <SelectItem value="financial">Financial</SelectItem>
                <SelectItem value="staff">Staff</SelectItem>
              </SelectContent>
            </Select>
            <Select value={comparisonPeriod} onValueChange={setComparisonPeriod}>
              <SelectTrigger className="w-32 h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="previous_month">vs Prev Month</SelectItem>
                <SelectItem value="previous_quarter">vs Prev Quarter</SelectItem>
                <SelectItem value="previous_year">vs Prev Year</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* KPI Grid */}
          <div className="grid grid-cols-2 gap-3">
            {currentMetrics.map((kpi, index) => (
              <div key={index} className="p-3 bg-white rounded border">
                <div className="flex justify-between items-start mb-2">
                  <p className="text-sm font-medium">{kpi.name}</p>
                  <div className="flex items-center space-x-1">
                    {kpi.trend === 'up' ? (
                      <TrendingUp className="h-3 w-3 text-green-500" />
                    ) : (
                      <TrendingDown className="h-3 w-3 text-red-500" />
                    )}
                    <Badge variant={kpi.current >= kpi.target ? 'default' : 'secondary'}>
                      {kpi.current >= kpi.target ? 'Target Met' : 'Below Target'}
                    </Badge>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Current</span>
                    <span className="font-bold text-lg">
                      {kpi.unit === '₹' ? '₹' : ''}{kpi.current}{kpi.unit !== '₹' ? kpi.unit : ''}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Target</span>
                    <span>
                      {kpi.unit === '₹' ? '₹' : ''}{kpi.target}{kpi.unit !== '₹' ? kpi.unit : ''}
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Previous</span>
                    <span className={kpi.current > kpi.previous ? 'text-green-600' : 'text-red-600'}>
                      {kpi.unit === '₹' ? '₹' : ''}{kpi.previous}{kpi.unit !== '₹' ? kpi.unit : ''}
                      {kpi.current !== kpi.previous && (
                        <span className="ml-1">
                          ({kpi.current > kpi.previous ? '+' : ''}{((kpi.current - kpi.previous) / kpi.previous * 100).toFixed(1)}%)
                        </span>
                      )}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className={`h-2 rounded-full transition-all duration-300 ${
                        kpi.current >= kpi.target ? 'bg-green-500' : 'bg-orange-500'
                      }`}
                      style={{ 
                        width: `${Math.min((kpi.current / kpi.target) * 100, 100)}%` 
                      }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Trend Chart */}
          <div className="h-48">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis 
                  dataKey="period" 
                  axisLine={false}
                  tickLine={false}
                  className="text-xs"
                />
                <YAxis 
                  axisLine={false}
                  tickLine={false}
                  className="text-xs"
                  domain={[75, 100]}
                  tickFormatter={(value) => `${value}%`}
                />
                <Tooltip 
                  formatter={(value: number, name: string) => [
                    `${value}%`, 
                    name.charAt(0).toUpperCase() + name.slice(1)
                  ]}
                  contentStyle={{ 
                    backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                    border: '1px solid #e2e8f0',
                    borderRadius: '6px'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="efficiency" 
                  stroke="#10b981" 
                  strokeWidth={2}
                  dot={{ fill: '#10b981', strokeWidth: 2, r: 3 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="quality" 
                  stroke="#3b82f6" 
                  strokeWidth={2}
                  dot={{ fill: '#3b82f6', strokeWidth: 2, r: 3 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="financial" 
                  stroke="#8b5cf6" 
                  strokeWidth={2}
                  dot={{ fill: '#8b5cf6', strokeWidth: 2, r: 3 }}
                />
                <Line 
                  type="monotone" 
                  dataKey="staff" 
                  stroke="#f59e0b" 
                  strokeWidth={2}
                  dot={{ fill: '#f59e0b', strokeWidth: 2, r: 3 }}
                />
                <Legend />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Benchmark Comparison */}
          <div>
            <h4 className="text-sm font-medium mb-2">Industry Benchmarking</h4>
            <div className="space-y-2">
              {benchmarkData.map((benchmark, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="font-medium">{benchmark.metric}</span>
                    <span>Our Score: <span className="font-bold">{benchmark.ourScore}%</span></span>
                  </div>
                  <div className="relative w-full bg-gray-200 rounded-full h-3">
                    <div 
                      className="bg-red-300 h-3 rounded-full absolute"
                      style={{ width: `${benchmark.industryAvg}%` }}
                    />
                    <div 
                      className="bg-yellow-300 h-3 rounded-full absolute"
                      style={{ width: `${benchmark.topQuartile}%` }}
                    />
                    <div 
                      className="bg-blue-500 h-3 rounded-full absolute"
                      style={{ width: `${benchmark.ourScore}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Industry Avg: {benchmark.industryAvg}%</span>
                    <span>Top Quartile: {benchmark.topQuartile}%</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Performance Summary */}
          <div className="p-3 bg-indigo-50 rounded border">
            <div className="flex items-center mb-2">
              <Target className="h-4 w-4 text-indigo-600 mr-2" />
              <span className="text-sm font-medium text-indigo-800">Performance Summary</span>
            </div>
            <div className="text-xs text-indigo-700 space-y-1">
              <p>• {currentMetrics.filter(m => m.current >= m.target).length}/{currentMetrics.length} KPIs meeting targets</p>
              <p>• Overall performance trending {trendData[trendData.length-1][kpiCategory] > trendData[trendData.length-2][kpiCategory] ? 'upward' : 'downward'} this period</p>
              <p>• {benchmarkData.filter(b => b.ourScore > b.topQuartile).length}/{benchmarkData.length} metrics in top quartile vs industry</p>
              <p>• Focus areas: {currentMetrics.filter(m => m.current < m.target).map(m => m.name).join(', ') || 'All targets achieved'}</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Real-time Alerts and Notifications Widget
export function RealTimeAlertsWidget() {
  const [alertType, setAlertType] = useState<'all' | 'critical' | 'operational' | 'compliance'>('all');
  const [autoRefresh, setAutoRefresh] = useState(true);

  const { data: alertsData, isLoading } = useQuery({
    queryKey: ['/api/analytics/real-time-alerts', alertType],
    queryFn: async () => {
      const res = await fetch(`/api/analytics/real-time-alerts?type=${alertType}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (!res.ok) throw new Error('Failed to fetch alerts data');
      return res.json();
    },
    refetchInterval: autoRefresh ? 15000 : false // Refresh every 15 seconds when auto-refresh is on
  });

  const alerts = alertsData?.alerts || [
    { 
      id: 1, 
      type: 'critical', 
      category: 'staff', 
      title: 'Staff Shortage Alert', 
      message: 'North District experiencing 30% staff shortage for evening shift',
      timestamp: '2 minutes ago',
      severity: 'high',
      actionRequired: true,
      source: 'Automated Monitoring'
    },
    { 
      id: 2, 
      type: 'operational', 
      category: 'medication', 
      title: 'Medication Adherence Drop', 
      message: '8 clients missed morning medications - intervention required',
      timestamp: '5 minutes ago',
      severity: 'medium',
      actionRequired: true,
      source: 'Medication Tracking'
    },
    { 
      id: 3, 
      type: 'compliance', 
      category: 'certification', 
      title: 'Expiring Certifications', 
      message: '3 nurse certifications expire within 7 days',
      timestamp: '12 minutes ago',
      severity: 'medium',
      actionRequired: false,
      source: 'Compliance Monitor'
    },
    { 
      id: 4, 
      type: 'operational', 
      category: 'client', 
      title: 'Emergency Protocol Activated', 
      message: 'Client safety incident reported - immediate response deployed',
      timestamp: '18 minutes ago',
      severity: 'high',
      actionRequired: false,
      source: 'Emergency System'
    }
  ];

  const alertStats = alertsData?.statistics || {
    total: 24,
    critical: 3,
    resolved: 18,
    pending: 6,
    averageResponseTime: 4.2
  };

  if (isLoading) return (
    <Card data-testid="widget-realtime-alerts" className="bg-gradient-to-br from-red-50 to-orange-50">
      <CardHeader>
        <CardTitle className="text-sm font-medium flex items-center">
          <Bell className="h-4 w-4 mr-2" />
          Real-time Alerts & Notifications
          <RefreshCw className="h-3 w-3 ml-auto animate-spin" />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="h-80 flex items-center justify-center">
          <div className="text-center">
            <Bell className="h-8 w-8 mx-auto mb-2 text-red-600 animate-pulse" />
            <p className="text-sm text-muted-foreground">Loading alerts...</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <Card data-testid="widget-realtime-alerts" className="bg-gradient-to-br from-red-50 to-orange-50">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium flex items-center">
            <Bell className="h-4 w-4 mr-2" />
            Real-time Alerts & Notifications
            {autoRefresh && <div className="w-2 h-2 bg-red-500 rounded-full ml-2 animate-pulse" />}
          </CardTitle>
          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1">
              <Label htmlFor="auto-refresh" className="text-xs">Auto</Label>
              <Switch 
                id="auto-refresh"
                checked={autoRefresh} 
                onCheckedChange={setAutoRefresh}
                size="sm"
              />
            </div>
            <Select value={alertType} onValueChange={setAlertType}>
              <SelectTrigger className="w-24 h-8">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="operational">Operational</SelectItem>
                <SelectItem value="compliance">Compliance</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Alert Statistics */}
          <div className="grid grid-cols-5 gap-2 text-center">
            <div className="p-2 bg-red-50 rounded">
              <p className="text-xs font-medium">Total</p>
              <p className="text-lg font-bold">{alertStats.total}</p>
            </div>
            <div className="p-2 bg-orange-50 rounded">
              <p className="text-xs font-medium">Critical</p>
              <p className="text-lg font-bold text-red-600">{alertStats.critical}</p>
            </div>
            <div className="p-2 bg-green-50 rounded">
              <p className="text-xs font-medium">Resolved</p>
              <p className="text-lg font-bold text-green-600">{alertStats.resolved}</p>
            </div>
            <div className="p-2 bg-yellow-50 rounded">
              <p className="text-xs font-medium">Pending</p>
              <p className="text-lg font-bold text-orange-600">{alertStats.pending}</p>
            </div>
            <div className="p-2 bg-blue-50 rounded">
              <p className="text-xs font-medium">Avg Response</p>
              <p className="text-lg font-bold text-blue-600">{alertStats.averageResponseTime}m</p>
            </div>
          </div>

          {/* Recent Alerts */}
          <div className="space-y-2 max-h-64 overflow-y-auto">
            {alerts.map((alert) => (
              <div 
                key={alert.id} 
                className={`p-3 rounded border-l-4 ${
                  alert.severity === 'high' ? 'bg-red-50 border-red-400' : 
                  alert.severity === 'medium' ? 'bg-yellow-50 border-yellow-400' : 
                  'bg-blue-50 border-blue-400'
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center space-x-2">
                    {alert.severity === 'high' && <AlertTriangle className="h-4 w-4 text-red-500" />}
                    {alert.severity === 'medium' && <Clock className="h-4 w-4 text-yellow-500" />}
                    {alert.severity === 'low' && <CheckCircle className="h-4 w-4 text-blue-500" />}
                    <p className="text-sm font-medium">{alert.title}</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    {alert.actionRequired && (
                      <Badge variant="destructive" className="text-xs">Action Required</Badge>
                    )}
                    <Badge variant="outline" className="text-xs">
                      {alert.type}
                    </Badge>
                  </div>
                </div>
                <p className="text-xs text-gray-700 mb-2">{alert.message}</p>
                <div className="flex justify-between items-center text-xs text-muted-foreground">
                  <span>{alert.source}</span>
                  <span>{alert.timestamp}</span>
                </div>
                {alert.actionRequired && (
                  <div className="mt-2 flex space-x-2">
                    <Button size="sm" variant="outline" className="h-6 text-xs">
                      View Details
                    </Button>
                    <Button size="sm" className="h-6 text-xs">
                      Take Action
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Alert Trends */}
          <div className="p-3 bg-white rounded border">
            <h4 className="text-sm font-medium mb-2">Alert Trends (Last 24 Hours)</h4>
            <div className="h-24">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={[
                  { hour: '00', critical: 2, operational: 5, compliance: 1 },
                  { hour: '04', critical: 1, operational: 3, compliance: 2 },
                  { hour: '08', critical: 4, operational: 8, compliance: 3 },
                  { hour: '12', critical: 3, operational: 12, compliance: 2 },
                  { hour: '16', critical: 5, operational: 15, compliance: 4 },
                  { hour: '20', critical: 2, operational: 9, compliance: 2 }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis dataKey="hour" axisLine={false} tickLine={false} className="text-xs" />
                  <YAxis axisLine={false} tickLine={false} className="text-xs" />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                      border: '1px solid #e2e8f0',
                      borderRadius: '6px'
                    }}
                  />
                  <Area type="monotone" dataKey="critical" stackId="1" stroke="#ef4444" fill="#ef4444" fillOpacity={0.8} />
                  <Area type="monotone" dataKey="operational" stackId="1" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.8} />
                  <Area type="monotone" dataKey="compliance" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.8} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="grid grid-cols-3 gap-2">
            <Button variant="outline" size="sm" className="text-xs" data-testid="button-acknowledge-all">
              <CheckCircle className="h-3 w-3 mr-1" />
              Acknowledge All
            </Button>
            <Button variant="outline" size="sm" className="text-xs" data-testid="button-escalate-critical">
              <AlertTriangle className="h-3 w-3 mr-1" />
              Escalate Critical
            </Button>
            <Button variant="outline" size="sm" className="text-xs" data-testid="button-alert-settings">
              <Settings className="h-3 w-3 mr-1" />
              Alert Settings
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}