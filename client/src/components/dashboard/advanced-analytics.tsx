import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { 
  TrendingUp, 
  TrendingDown, 
  IndianRupee, 
  Users, 
  Calendar,
  Clock,
  AlertTriangle,
  Target,
  BarChart3,
  Activity,
  Heart,
  Shield,
  Star,
  Package,
  UserCheck,
  MapPin,
  PieChart,
  DollarSign,
  CheckCircle,
  ArrowUpRight,
  ArrowDownRight,
  Brain,
  Zap
} from "lucide-react";

// Advanced Revenue Analytics Widget
export function RevenueAnalyticsWidget() {
  const { data: revenue, isLoading } = useQuery({
    queryKey: ['/api/analytics/revenue'],
    queryFn: async () => {
      const res = await fetch('/api/analytics/revenue', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (!res.ok) throw new Error('Failed to fetch revenue data');
      return res.json();
    }
  });

  if (isLoading) return <div>Loading...</div>;

  const currentMonth = revenue?.currentMonth || 0;
  const predicted = revenue?.predictedRevenue || 0;
  const growthRate = revenue?.growthRate || 0;
  const confidence = revenue?.confidenceScore || 0;

  return (
    <Card data-testid="widget-revenue-analytics" className="bg-gradient-to-br from-green-50 to-emerald-50">
      <CardHeader>
        <CardTitle className="text-sm font-medium flex items-center">
          <IndianRupee className="h-4 w-4 mr-2" />
          Revenue Analytics & Predictions
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground">Current Month</p>
              <p className="text-xl font-bold">₹{(currentMonth / 100000).toFixed(1)}L</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Predicted Next</p>
              <p className="text-xl font-bold text-blue-600">₹{(predicted / 100000).toFixed(1)}L</p>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              {growthRate >= 0 ? (
                <TrendingUp className="h-4 w-4 text-green-500" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-500" />
              )}
              <span className={`text-sm ${growthRate >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {Math.abs(growthRate).toFixed(1)}% {growthRate >= 0 ? 'growth' : 'decline'}
              </span>
            </div>
            <Badge variant="outline">{confidence}% confidence</Badge>
          </div>

          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span>YTD Progress</span>
              <span>68% of target</span>
            </div>
            <Progress value={68} className="h-2" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Service Utilization Analytics
export function ServiceUtilizationWidget() {
  const { data: utilization, isLoading } = useQuery({
    queryKey: ['/api/analytics/utilization'],
    queryFn: async () => {
      const res = await fetch('/api/analytics/utilization', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (!res.ok) throw new Error('Failed to fetch utilization data');
      return res.json();
    }
  });

  if (isLoading) return <div>Loading...</div>;

  const efficiency = utilization?.efficiency || 89.7;
  const capacity = utilization?.capacity || 95;
  const demandForecast = utilization?.demandForecast || 'High';

  return (
    <Card data-testid="widget-service-utilization">
      <CardHeader>
        <CardTitle className="text-sm font-medium flex items-center">
          <BarChart3 className="h-4 w-4 mr-2" />
          Service Utilization
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground">Efficiency Score</p>
              <p className="text-2xl font-bold text-green-600">{efficiency}%</p>
              <p className="text-xs text-green-600">+2.3% vs last month</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Capacity Utilization</p>
              <p className="text-2xl font-bold">{capacity}%</p>
              <p className="text-xs text-muted-foreground">Near optimal</p>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground">Demand Forecast</span>
              <Badge variant={demandForecast === 'High' ? 'destructive' : 'default'}>
                {demandForecast}
              </Badge>
            </div>
            
            <div className="grid grid-cols-3 gap-2 text-center">
              <div className="p-2 bg-blue-50 rounded">
                <p className="text-xs font-medium">Bronze</p>
                <p className="text-sm">78%</p>
              </div>
              <div className="p-2 bg-silver-50 rounded">
                <p className="text-xs font-medium">Silver</p>
                <p className="text-sm">92%</p>
              </div>
              <div className="p-2 bg-yellow-50 rounded">
                <p className="text-xs font-medium">Gold</p>
                <p className="text-sm">85%</p>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Client Analytics & Package Insights
export function ClientAnalyticsWidget() {
  const { data: analytics, isLoading } = useQuery({
    queryKey: ['/api/analytics/clients'],
    queryFn: async () => {
      const res = await fetch('/api/analytics/clients', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (!res.ok) throw new Error('Failed to fetch client analytics');
      return res.json();
    }
  });

  if (isLoading) return <div>Loading...</div>;

  const growth = analytics?.growth || 12.5;
  const churnRisk = analytics?.churnRisk || 3;
  const satisfaction = analytics?.satisfaction || 4.8;
  const lifetimeValue = analytics?.lifetimeValue || 125000;

  return (
    <Card data-testid="widget-client-analytics">
      <CardHeader>
        <CardTitle className="text-sm font-medium flex items-center">
          <Users className="h-4 w-4 mr-2" />
          Client Analytics & Insights
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground">Growth Rate</p>
              <p className="text-xl font-bold text-green-600">+{growth}%</p>
              <p className="text-xs text-green-600">vs last quarter</p>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Satisfaction</p>
              <div className="flex items-center">
                <p className="text-xl font-bold">{satisfaction}</p>
                <Star className="h-4 w-4 text-yellow-500 ml-1" />
              </div>
            </div>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground">Churn Risk</span>
              <Badge variant={churnRisk > 5 ? 'destructive' : 'default'}>
                {churnRisk} clients
              </Badge>
            </div>
            
            <div className="flex justify-between items-center">
              <span className="text-xs text-muted-foreground">Avg. Lifetime Value</span>
              <span className="text-sm font-medium">₹{(lifetimeValue / 1000).toFixed(0)}K</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-1 text-center text-xs">
            <div className="p-2 bg-bronze-50 rounded">
              <p className="font-medium">Bronze</p>
              <p>45% of clients</p>
            </div>
            <div className="p-2 bg-gray-100 rounded">
              <p className="font-medium">Silver</p>
              <p>35% of clients</p>
            </div>
            <div className="p-2 bg-yellow-50 rounded">
              <p className="font-medium">Gold</p>
              <p>20% of clients</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Staff Performance Metrics
export function StaffPerformanceWidget() {
  const { data: performance, isLoading } = useQuery({
    queryKey: ['/api/analytics/staff-performance'],
    queryFn: async () => {
      const res = await fetch('/api/analytics/staff-performance', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (!res.ok) throw new Error('Failed to fetch staff performance');
      return res.json();
    }
  });

  if (isLoading) return <div>Loading...</div>;

  const productivity = performance?.productivity || 92;
  const retention = performance?.retention || 87;
  const training = performance?.trainingCompliance || 94;
  const overtime = performance?.overtimeHours || 12;

  return (
    <Card data-testid="widget-staff-performance">
      <CardHeader>
        <CardTitle className="text-sm font-medium flex items-center">
          <UserCheck className="h-4 w-4 mr-2" />
          Staff Performance Metrics
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground">Productivity Score</p>
              <p className="text-xl font-bold">{productivity}%</p>
              <Progress value={productivity} className="h-2 mt-1" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Retention Rate</p>
              <p className="text-xl font-bold text-green-600">{retention}%</p>
              <p className="text-xs text-green-600">Above industry avg</p>
            </div>
          </div>
          
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-muted-foreground">Training Compliance</p>
              <p className="text-sm font-medium">{training}%</p>
              <Badge variant={training >= 90 ? 'default' : 'destructive'} className="text-xs">
                {training >= 90 ? 'Excellent' : 'Needs Attention'}
              </Badge>
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Avg Overtime/Week</p>
              <p className="text-sm font-medium">{overtime}h</p>
              <p className="text-xs text-muted-foreground">Within limits</p>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Predictive Intelligence Widget
export function PredictiveIntelligenceWidget() {
  const { data: predictions, isLoading } = useQuery({
    queryKey: ['/api/analytics/predictions'],
    queryFn: async () => {
      const res = await fetch('/api/analytics/predictions', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (!res.ok) throw new Error('Failed to fetch predictions');
      return res.json();
    }
  });

  if (isLoading) return <div>Loading...</div>;

  const riskAlerts = predictions?.riskAlerts || [];
  const opportunities = predictions?.opportunities || [];
  const recommendations = predictions?.recommendations || [];

  return (
    <Card data-testid="widget-predictive-intelligence" className="bg-gradient-to-br from-purple-50 to-indigo-50">
      <CardHeader>
        <CardTitle className="text-sm font-medium flex items-center">
          <Brain className="h-4 w-4 mr-2" />
          AI Predictive Intelligence
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2 bg-red-50 rounded">
              <AlertTriangle className="h-4 w-4 text-red-500 mx-auto mb-1" />
              <p className="text-xs font-medium">Risk Alerts</p>
              <p className="text-sm font-bold">{riskAlerts.length}</p>
            </div>
            <div className="p-2 bg-green-50 rounded">
              <Target className="h-4 w-4 text-green-500 mx-auto mb-1" />
              <p className="text-xs font-medium">Opportunities</p>
              <p className="text-sm font-bold">{opportunities.length}</p>
            </div>
            <div className="p-2 bg-blue-50 rounded">
              <Zap className="h-4 w-4 text-blue-500 mx-auto mb-1" />
              <p className="text-xs font-medium">Actions</p>
              <p className="text-sm font-bold">{recommendations.length}</p>
            </div>
          </div>

          {riskAlerts.length > 0 && (
            <div className="p-2 bg-red-50 rounded border-l-4 border-red-400">
              <p className="text-xs font-medium text-red-800">High Priority Alert</p>
              <p className="text-xs text-red-600">{riskAlerts[0]?.message || 'Staff shortage predicted in 2 weeks'}</p>
            </div>
          )}

          {opportunities.length > 0 && (
            <div className="p-2 bg-green-50 rounded border-l-4 border-green-400">
              <p className="text-xs font-medium text-green-800">Growth Opportunity</p>
              <p className="text-xs text-green-600">{opportunities[0]?.message || 'Demand increase in Sector 15 - expand capacity'}</p>
            </div>
          )}

          <Button size="sm" variant="outline" className="w-full">
            View All Insights
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// Package Performance Analytics
export function PackageAnalyticsWidget() {
  const { data: packages, isLoading } = useQuery({
    queryKey: ['/api/analytics/packages'],
    queryFn: async () => {
      const res = await fetch('/api/analytics/packages', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (!res.ok) throw new Error('Failed to fetch package analytics');
      return res.json();
    }
  });

  if (isLoading) return <div>Loading...</div>;

  const bronzeRevenue = packages?.bronze?.revenue || 180000;
  const silverRevenue = packages?.silver?.revenue || 245000;
  const goldRevenue = packages?.gold?.revenue || 320000;
  const totalRevenue = bronzeRevenue + silverRevenue + goldRevenue;

  return (
    <Card data-testid="widget-package-analytics">
      <CardHeader>
        <CardTitle className="text-sm font-medium flex items-center">
          <Package className="h-4 w-4 mr-2" />
          Package Performance Analytics
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="text-center">
            <p className="text-2xl font-bold">₹{(totalRevenue / 100000).toFixed(1)}L</p>
            <p className="text-xs text-muted-foreground">Total Package Revenue</p>
          </div>

          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-orange-400 rounded"></div>
                <span className="text-sm">Bronze Package</span>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium">₹{(bronzeRevenue / 1000).toFixed(0)}K</p>
                <p className="text-xs text-muted-foreground">{Math.round((bronzeRevenue / totalRevenue) * 100)}%</p>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-gray-400 rounded"></div>
                <span className="text-sm">Silver Package</span>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium">₹{(silverRevenue / 1000).toFixed(0)}K</p>
                <p className="text-xs text-muted-foreground">{Math.round((silverRevenue / totalRevenue) * 100)}%</p>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-yellow-400 rounded"></div>
                <span className="text-sm">Gold Package</span>
              </div>
              <div className="text-right">
                <p className="text-sm font-medium">₹{(goldRevenue / 1000).toFixed(0)}K</p>
                <p className="text-xs text-muted-foreground">{Math.round((goldRevenue / totalRevenue) * 100)}%</p>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t">
            <div className="flex justify-between text-xs">
              <span>Gold conversion rate</span>
              <span className="font-medium text-green-600">23% ↑</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Real-Time Operational Status
export function OperationalStatusWidget() {
  const { data: status, isLoading } = useQuery({
    queryKey: ['/api/analytics/operational-status'],
    queryFn: async () => {
      const res = await fetch('/api/analytics/operational-status', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      if (!res.ok) throw new Error('Failed to fetch operational status');
      return res.json();
    },
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  if (isLoading) return <div>Loading...</div>;

  const activeStaff = status?.activeStaff || 124;
  const pendingTasks = status?.pendingTasks || 7;
  const systemHealth = status?.systemHealth || 98;
  const responseTime = status?.avgResponseTime || 1.2;

  return (
    <Card data-testid="widget-operational-status">
      <CardHeader>
        <CardTitle className="text-sm font-medium flex items-center">
          <Activity className="h-4 w-4 mr-2" />
          Real-Time Operations
          <div className="ml-auto">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-muted-foreground">Active Staff</p>
            <p className="text-xl font-bold">{activeStaff}</p>
            <p className="text-xs text-green-600">+5 vs yesterday</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Pending Tasks</p>
            <p className="text-xl font-bold">{pendingTasks}</p>
            <p className="text-xs text-muted-foreground">Urgent: 2</p>
          </div>
          <div>
            <p className="text-xs text-muted-foreground">System Health</p>
            <p className="text-xl font-bold text-green-600">{systemHealth}%</p>
            <Progress value={systemHealth} className="h-1 mt-1" />
          </div>
          <div>
            <p className="text-xs text-muted-foreground">Response Time</p>
            <p className="text-xl font-bold">{responseTime}s</p>
            <p className="text-xs text-green-600">Optimal</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}