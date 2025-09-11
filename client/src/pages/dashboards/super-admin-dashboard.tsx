import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Building2, 
  Users, 
  TrendingUp, 
  AlertTriangle, 
  DollarSign, 
  Map, 
  FileText, 
  Settings, 
  Bell, 
  Activity, 
  UserPlus, 
  BarChart3, 
  Shield, 
  MessageSquare,
  RefreshCw,
  Download,
  Filter,
  Eye,
  Target,
  Zap,
  Clock,
  CheckCircle,
  Calendar,
  MapPin,
  IndianRupee,
  Brain,
  Layers,
  Maximize2,
  Minimize2
} from "lucide-react";
import { MetricCard } from "@/components/ui/metric-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { ProgressRing } from "@/components/ui/progress-ring";
import { Skeleton } from "@/components/ui/skeleton";
import { BrandedHeader } from "@/components/branded-header";
import { 
  RevenueAnalyticsWidget,
  ServiceUtilizationWidget,
  ClientAnalyticsWidget,
  StaffPerformanceWidget,
  PredictiveIntelligenceWidget,
  PackageAnalyticsWidget,
  OperationalStatusWidget
} from "@/components/dashboard/advanced-analytics";
import { 
  MedicationAdherenceWidget,
  CarePlanningAnalyticsWidget,
  OperationalKPIWidget,
  RealTimeAlertsWidget
} from "@/components/dashboard/specialized-analytics";
import { ComplianceTracker, AutoRoutingStatus } from "@/components/automation-widgets";
import KPIDisplay from "@/components/kpi-display";
import { AIInsightsWidget } from "@/components/dashboard/ai-insights-widget";
import { NotificationCenter } from "@/components/notifications/notification-center";
import { 
  RealTimeMetricsChart, 
  StaffUtilizationChart, 
  RevenueTrendChart,
  ServiceDistributionChart,
  ClientGrowthChart,
  FranchisePerformanceHeatmap
} from "@/components/dashboard/real-time-charts";
import { useState, useEffect } from 'react';
import { websocketService } from '@/services/websocket-service';

export default function SuperAdminDashboard() {
  const [dashboardView, setDashboardView] = useState<'overview' | 'detailed' | 'realtime' | 'analytics'>('overview');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState('30');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [selectedMetrics, setSelectedMetrics] = useState<string[]>(['revenue', 'utilization', 'client', 'staff']);

  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ['/api/dashboard/metrics'],
    queryFn: async () => {
      const res = await fetch('/api/dashboard/metrics', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      return res.json();
    },
    refetchInterval: autoRefresh ? parseInt(refreshInterval) * 1000 : false
  });

  const { data: systemHealth, isLoading: systemHealthLoading } = useQuery({
    queryKey: ['/api/analytics/system-health'],
    queryFn: async () => {
      const res = await fetch('/api/analytics/system-health', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      return res.json();
    },
    refetchInterval: autoRefresh ? 15000 : false
  });

  return (
    <div className={`${isFullscreen ? 'fixed inset-0 z-50 bg-white overflow-auto' : ''} p-6 space-y-6`}>
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <BrandedHeader 
            title="Advanced Analytics Hub" 
            subtitle="Comprehensive system oversight with real-time intelligence" 
          />
          {autoRefresh && (
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-sm text-green-600 font-medium">Live</span>
            </div>
          )}
        </div>
        <div className="flex items-center space-x-3">
          <NotificationCenter variant="popover" />
          <div className="flex items-center space-x-2">
            <Label htmlFor="auto-refresh" className="text-sm">Auto Refresh</Label>
            <Switch 
              id="auto-refresh"
              checked={autoRefresh} 
              onCheckedChange={setAutoRefresh}
              data-testid="switch-auto-refresh"
            />
          </div>
          <Select value={refreshInterval} onValueChange={setRefreshInterval}>
            <SelectTrigger className="w-20">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="15">15s</SelectItem>
              <SelectItem value="30">30s</SelectItem>
              <SelectItem value="60">1m</SelectItem>
              <SelectItem value="300">5m</SelectItem>
            </SelectContent>
          </Select>
          <Select value={dashboardView} onValueChange={(value) => setDashboardView(value as 'overview' | 'detailed' | 'realtime' | 'analytics')}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="overview">Overview</SelectItem>
              <SelectItem value="detailed">Detailed</SelectItem>
              <SelectItem value="realtime">Real-time</SelectItem>
              <SelectItem value="analytics">Analytics</SelectItem>
            </SelectContent>
          </Select>
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => setIsFullscreen(!isFullscreen)}
            data-testid="button-fullscreen-toggle"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>
          <Button variant="outline" size="sm" data-testid="button-export-dashboard">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" size="sm" data-testid="button-dashboard-settings">
            <Settings className="h-4 w-4 mr-2" />
            Configure
          </Button>
        </div>
      </div>

      {/* Real-time System Status Bar */}
      {dashboardView === 'realtime' && (
        <>
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 border border-blue-200">
            <div className="flex items-center justify-between mb-3">
              <h3 className="text-lg font-semibold flex items-center">
                <Activity className="h-5 w-5 mr-2 text-blue-600" />
                Real-time System Status
                <div className="w-2 h-2 bg-green-500 rounded-full ml-2 animate-pulse" />
              </h3>
              <div className="text-sm text-muted-foreground">
                Last updated: {new Date().toLocaleTimeString()}
              </div>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-6 gap-4">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">99.8%</div>
                <div className="text-xs text-muted-foreground">System Uptime</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">142ms</div>
                <div className="text-xs text-muted-foreground">Avg Response</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">2,847</div>
                <div className="text-xs text-muted-foreground">Active Users</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-orange-600">23%</div>
                <div className="text-xs text-muted-foreground">CPU Load</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-indigo-600">67%</div>
                <div className="text-xs text-muted-foreground">Memory Usage</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">5</div>
                <div className="text-xs text-muted-foreground">Active Alerts</div>
              </div>
            </div>
          </div>
          
          {/* Real-time Charts */}
          <div className="space-y-6">
            <RealTimeMetricsChart 
              timeRange="24h"
              refreshInterval={30000}
              showLegend={true}
              interactive={true}
            />
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <RevenueTrendChart />
              <StaffUtilizationChart />
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <ServiceDistributionChart />
              <ClientGrowthChart />
              <div className="lg:col-span-1">
                <FranchisePerformanceHeatmap />
              </div>
            </div>
          </div>
        </>
      )}

      {/* Enhanced System-wide Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200" data-testid="card-total-franchises">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Franchises</CardTitle>
            <Building2 className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-700">24</div>
            <div className="flex items-center mt-2">
              <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
              <p className="text-xs text-green-600">+9.1% growth</p>
            </div>
            <Progress value={85} className="h-1 mt-2" />
            <p className="text-xs text-muted-foreground mt-1">+2 this quarter</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200" data-testid="card-total-users">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Users</CardTitle>
            <Users className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-700">2,847</div>
            <div className="flex items-center mt-2">
              <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
              <p className="text-xs text-green-600">+12% monthly</p>
            </div>
            <div className="flex items-center justify-between text-xs mt-2">
              <span>Active: 1,923</span>
              <span>New: 87</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200" data-testid="card-revenue">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <IndianRupee className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-700">₹4.2M</div>
            <div className="flex items-center mt-2">
              <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
              <p className="text-xs text-green-600">+8% vs target</p>
            </div>
            <div className="flex items-center justify-between text-xs mt-2">
              <span>Target: ₹3.9M</span>
              <Badge variant="default" className="text-xs">Exceeded</Badge>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-red-50 border-orange-200" data-testid="card-system-health">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Health</CardTitle>
            <Shield className="h-4 w-4 text-orange-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-700">99.8%</div>
            <div className="flex items-center mt-2">
              <CheckCircle className="h-3 w-3 text-green-500 mr-1" />
              <p className="text-xs text-green-600">Excellent</p>
            </div>
            <div className="flex items-center justify-between text-xs mt-2">
              <span>Uptime</span>
              <span className="text-green-600 font-medium">30 days</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Management Dashboard - Only show in overview */}
      {dashboardView === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 lg:gap-6">
          <Card data-testid="card-franchise-performance" className="bg-gradient-to-br from-indigo-50 to-purple-50 border border-indigo-200 transition-all duration-200 hover:shadow-lg">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Building2 className="h-5 w-5 text-indigo-600" />
                  <span>Top Performing Franchises</span>
                </div>
                <Badge variant="outline" className="bg-indigo-100 text-indigo-700">Live</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-2 rounded bg-white border">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    <span className="text-sm font-medium">Mumbai Metro</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-green-600">₹890K</div>
                    <div className="text-xs text-green-500">+18% ↗</div>
                  </div>
                </div>
                <div className="flex justify-between items-center p-2 rounded bg-white border">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full" />
                    <span className="text-sm font-medium">Delhi NCR</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-green-600">₹750K</div>
                    <div className="text-xs text-green-500">+12% ↗</div>
                  </div>
                </div>
                <div className="flex justify-between items-center p-2 rounded bg-white border">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-blue-500 rounded-full" />
                    <span className="text-sm font-medium">Bangalore Central</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-blue-600">₹680K</div>
                    <div className="text-xs text-blue-500">+8% ↗</div>
                  </div>
                </div>
                <div className="flex justify-between items-center p-2 rounded bg-white border">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full" />
                    <span className="text-sm font-medium">Chennai South</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-amber-600">₹420K</div>
                    <div className="text-xs text-amber-500">-2% ↘</div>
                  </div>
                </div>
              </div>
              <Button variant="outline" size="sm" className="w-full mt-4" data-testid="button-view-all-franchises">
                <Eye className="h-4 w-4 mr-2" />
                View All Franchises
              </Button>
            </CardContent>
          </Card>

          <Card data-testid="card-system-alerts" className="bg-gradient-to-br from-red-50 to-orange-50 border border-red-200">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="h-5 w-5 text-red-600" />
                  <span>Critical System Alerts</span>
                </div>
                <Badge variant="destructive" className="animate-pulse">5 Active</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="p-3 bg-red-50 rounded border-l-4 border-red-500 hover:bg-red-100 transition-colors cursor-pointer">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-medium text-red-800">Critical: Database backup failed</p>
                      <p className="text-xs text-red-600">Mumbai franchise - 2 hours ago</p>
                    </div>
                    <Button variant="ghost" size="sm" className="text-red-600">
                      <Bell className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                <div className="p-3 bg-amber-50 rounded border-l-4 border-amber-500 hover:bg-amber-100 transition-colors cursor-pointer">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-medium text-amber-800">Warning: High API response times</p>
                      <p className="text-xs text-amber-600">System-wide - 4 hours ago</p>
                    </div>
                    <Button variant="ghost" size="sm" className="text-amber-600">
                      <Clock className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
                <div className="p-3 bg-blue-50 rounded border-l-4 border-blue-500 hover:bg-blue-100 transition-colors cursor-pointer">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-sm font-medium text-blue-800">Info: New franchise onboarding</p>
                      <p className="text-xs text-blue-600">Kolkata East - 1 day ago</p>
                    </div>
                    <Button variant="ghost" size="sm" className="text-blue-600">
                      <CheckCircle className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
              <Button variant="outline" size="sm" className="w-full mt-4" data-testid="button-manage-alerts">
                <Settings className="h-4 w-4 mr-2" />
                Manage All Alerts
              </Button>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Enhanced Management Tools - Only show in overview */}
      {dashboardView === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card data-testid="card-system-kpis" className="bg-gradient-to-br from-green-50 to-teal-50 border border-green-200">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <BarChart3 className="h-5 w-5 text-green-600" />
                  <span>Real-time System KPIs</span>
                </div>
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex justify-between items-center p-2 rounded bg-white border">
                  <span className="text-sm">Overall System Performance</span>
                  <div className="flex items-center space-x-2">
                    <Progress value={98.5} className="w-16 h-1" />
                    <span className="text-sm font-medium text-green-600">98.5%</span>
                  </div>
                </div>
                <div className="flex justify-between items-center p-2 rounded bg-white border">
                  <span className="text-sm">Franchise Compliance Rate</span>
                  <div className="flex items-center space-x-2">
                    <Progress value={96.2} className="w-16 h-1" />
                    <span className="text-sm font-medium text-green-600">96.2%</span>
                  </div>
                </div>
                <div className="flex justify-between items-center p-2 rounded bg-white border">
                  <span className="text-sm">User Satisfaction Score</span>
                  <div className="flex items-center space-x-2">
                    <Progress value={94} className="w-16 h-1" />
                    <span className="text-sm font-medium text-green-600">4.7/5</span>
                  </div>
                </div>
                <div className="flex justify-between items-center p-2 rounded bg-white border">
                  <span className="text-sm">Data Security Score</span>
                  <div className="flex items-center space-x-2">
                    <Progress value={99.8} className="w-16 h-1" />
                    <span className="text-sm font-medium text-green-600">99.8%</span>
                  </div>
                </div>
                <div className="pt-2 grid grid-cols-2 gap-2">
                  <Link href="/kpis">
                    <Button variant="outline" size="sm" className="w-full">
                      <BarChart3 className="w-4 h-4 mr-1" />
                      All KPIs
                    </Button>
                  </Link>
                  <Button variant="outline" size="sm" className="w-full" data-testid="button-kpi-alerts">
                    <Bell className="w-4 h-4 mr-1" />
                    Alerts
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-quick-actions" className="bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200">
            <CardHeader>
              <CardTitle className="flex items-center space-x-2">
                <Zap className="h-5 w-5 text-blue-600" />
                <span>Quick Actions & Management</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                <Link href="/forms">
                  <Button variant="outline" size="sm" className="w-full h-16 flex flex-col bg-white hover:bg-blue-50 border-blue-200">
                    <FileText className="w-5 h-5 mb-1 text-blue-600" />
                    <span className="text-xs font-medium">Manage Forms</span>
                  </Button>
                </Link>
                <Link href="/packages">
                  <Button variant="outline" size="sm" className="w-full h-16 flex flex-col bg-white hover:bg-green-50 border-green-200" data-testid="button-care-packages">
                    <Settings className="w-5 h-5 mb-1 text-green-600" />
                    <span className="text-xs font-medium">Care Packages</span>
                  </Button>
                </Link>
                <Link href="/kpis">
                  <Button size="sm" className="w-full h-16 flex flex-col bg-purple-600 hover:bg-purple-700">
                    <TrendingUp className="w-5 h-5 mb-1" />
                    <span className="text-xs font-medium">KPI Management</span>
                  </Button>
                </Link>
                <Link href="/workflows">
                  <Button variant="outline" size="sm" className="w-full h-16 flex flex-col bg-white hover:bg-orange-50 border-orange-200" data-testid="button-workflows">
                    <Activity className="w-5 h-5 mb-1 text-orange-600" />
                    <span className="text-xs font-medium">Workflows</span>
                  </Button>
                </Link>
                <Button variant="outline" size="sm" className="w-full h-16 flex flex-col bg-white hover:bg-red-50 border-red-200" data-testid="button-create-franchise">
                  <UserPlus className="w-5 h-5 mb-1 text-red-600" />
                  <span className="text-xs font-medium">Add Franchise</span>
                </Button>
                <Button variant="outline" size="sm" className="w-full h-16 flex flex-col bg-white hover:bg-yellow-50 border-yellow-200" data-testid="button-security-audit">
                  <Shield className="w-5 h-5 mb-1 text-yellow-600" />
                  <span className="text-xs font-medium">Security Audit</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Enhanced Geographic Overview - Only show in overview */}
      {dashboardView === 'overview' && (
        <Card data-testid="card-geographic-overview" className="bg-gradient-to-br from-slate-50 to-gray-50 border border-slate-200">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <MapPin className="h-5 w-5 text-slate-600" />
                <span>Geographic Performance Dashboard</span>
              </div>
              <Button variant="outline" size="sm" data-testid="button-map-view">
                <Map className="h-4 w-4 mr-2" />
                Map View
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg cursor-pointer hover:from-blue-100 hover:to-blue-200 transition-all duration-200 border border-blue-200" data-testid="region-north">
                <div className="text-2xl font-bold text-blue-700">8</div>
                <div className="text-sm text-blue-800 font-medium">North India</div>
                <div className="text-xs text-blue-600 mt-1">₹1.2M revenue</div>
                <div className="flex justify-center mt-2">
                  <Badge variant="outline" className="bg-blue-50 text-blue-700 text-xs">+15%</Badge>
                </div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg cursor-pointer hover:from-green-100 hover:to-green-200 transition-all duration-200 border border-green-200" data-testid="region-west">
                <div className="text-2xl font-bold text-green-700">6</div>
                <div className="text-sm text-green-800 font-medium">West India</div>
                <div className="text-xs text-green-600 mt-1">₹980K revenue</div>
                <div className="flex justify-center mt-2">
                  <Badge variant="outline" className="bg-green-50 text-green-700 text-xs">+22%</Badge>
                </div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg cursor-pointer hover:from-purple-100 hover:to-purple-200 transition-all duration-200 border border-purple-200" data-testid="region-south">
                <div className="text-2xl font-bold text-purple-700">5</div>
                <div className="text-sm text-purple-800 font-medium">South India</div>
                <div className="text-xs text-purple-600 mt-1">₹750K revenue</div>
                <div className="flex justify-center mt-2">
                  <Badge variant="outline" className="bg-purple-50 text-purple-700 text-xs">+8%</Badge>
                </div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg cursor-pointer hover:from-orange-100 hover:to-orange-200 transition-all duration-200 border border-orange-200" data-testid="region-east">
                <div className="text-2xl font-bold text-orange-700">5</div>
                <div className="text-sm text-orange-800 font-medium">East India</div>
                <div className="text-xs text-orange-600 mt-1">₹650K revenue</div>
                <div className="flex justify-center mt-2">
                  <Badge variant="outline" className="bg-orange-50 text-orange-700 text-xs">+12%</Badge>
                </div>
              </div>
            </div>
            <div className="mt-4 pt-4 border-t">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Total Coverage:</span>
                <span className="font-medium">24 Franchises across 4 regions</span>
              </div>
              <div className="flex items-center justify-between text-sm mt-1">
                <span className="text-muted-foreground">Expansion Target:</span>
                <Badge className="bg-blue-100 text-blue-700">+6 locations in Q3</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Dynamic Analytics Dashboard Based on View Mode */}
      {dashboardView === 'overview' && (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          <RevenueAnalyticsWidget />
          <ServiceUtilizationWidget />
          <ClientAnalyticsWidget />
          <StaffPerformanceWidget />
        </div>
      )}

      {dashboardView === 'detailed' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground flex items-center">
              <BarChart3 className="h-5 w-5 mr-2" />
              Comprehensive Analytics Suite
            </h3>
            <Button variant="outline" size="sm" data-testid="button-customize-analytics">
              <Settings className="h-4 w-4 mr-2" />
              Customize
            </Button>
          </div>
          
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <RevenueAnalyticsWidget />
            <OperationalKPIWidget />
          </div>
          
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <MedicationAdherenceWidget />
            <CarePlanningAnalyticsWidget />
          </div>
          
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <ServiceUtilizationWidget />
            <ClientAnalyticsWidget />
          </div>
          
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <StaffPerformanceWidget />
            <PredictiveIntelligenceWidget />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <OperationalStatusWidget />
            <PackageAnalyticsWidget />
            <ComplianceTracker />
          </div>
        </div>
      )}

      {dashboardView === 'realtime' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground flex items-center">
              <Activity className="h-5 w-5 mr-2 text-green-600" />
              Real-time Operations Center
              <div className="w-2 h-2 bg-green-500 rounded-full ml-2 animate-pulse" />
            </h3>
            <div className="flex items-center space-x-2">
              <span className="text-sm text-muted-foreground">Refresh: {refreshInterval}s</span>
              <Badge variant="outline" className="bg-green-50 text-green-700">Live</Badge>
            </div>
          </div>
          
          {/* Real-time Alerts */}
          <RealTimeAlertsWidget />
          
          {/* Real-time Operational Metrics */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <OperationalKPIWidget />
            </div>
            <div>
              <Card className="h-full">
                <CardHeader>
                  <CardTitle className="text-sm font-medium flex items-center">
                    <Target className="h-4 w-4 mr-2" />
                    Live Performance Metrics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Service Quality</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                        <span className="text-sm font-medium text-green-600">94.7%</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Response Time</span>
                      <span className="text-sm font-medium">1.8s</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Capacity Usage</span>
                      <span className="text-sm font-medium">67%</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Staff Utilization</span>
                      <span className="text-sm font-medium text-blue-600">89%</span>
                    </div>
                    <div className="pt-3 border-t">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs text-muted-foreground">Overall Health</span>
                        <Badge className="bg-green-100 text-green-700">Excellent</Badge>
                      </div>
                      <Progress value={95} className="h-1" />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
          
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <ServiceUtilizationWidget />
            <StaffPerformanceWidget />
          </div>
          
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <MedicationAdherenceWidget />
            <PredictiveIntelligenceWidget />
          </div>
        </div>
      )}

      {dashboardView === 'analytics' && (
        <div className="space-y-6">
          {/* AI Insights Widget */}
          <AIInsightsWidget 
            variant="full"
            showPredictions={true}
            showRecommendations={true}
            showInsights={true}
          />
          
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground flex items-center">
              <Brain className="h-5 w-5 mr-2 text-purple-600" />
              Advanced Business Intelligence
            </h3>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" data-testid="button-export-analytics">
                <Download className="h-4 w-4 mr-2" />
                Export Analysis
              </Button>
              <Button variant="outline" size="sm" data-testid="button-schedule-report">
                <Calendar className="h-4 w-4 mr-2" />
                Schedule Report
              </Button>
            </div>
          </div>
          
          {/* Predictive Intelligence */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2">
              <PredictiveIntelligenceWidget />
            </div>
            <div>
              <Card className="h-full">
                <CardHeader>
                  <CardTitle className="text-sm font-medium flex items-center">
                    <Zap className="h-4 w-4 mr-2" />
                    AI Insights Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="p-3 bg-blue-50 rounded border-l-4 border-blue-400">
                      <p className="text-xs font-medium text-blue-800">Revenue Forecast</p>
                      <p className="text-xs text-blue-600">23% growth predicted next quarter</p>
                    </div>
                    <div className="p-3 bg-yellow-50 rounded border-l-4 border-yellow-400">
                      <p className="text-xs font-medium text-yellow-800">Staffing Alert</p>
                      <p className="text-xs text-yellow-600">Consider 12% staff increase in Q3</p>
                    </div>
                    <div className="p-3 bg-green-50 rounded border-l-4 border-green-400">
                      <p className="text-xs font-medium text-green-800">Opportunity</p>
                      <p className="text-xs text-green-600">High demand in North region</p>
                    </div>
                    <div className="p-3 bg-purple-50 rounded border-l-4 border-purple-400">
                      <p className="text-xs font-medium text-purple-800">Optimization</p>
                      <p className="text-xs text-purple-600">Route efficiency can save 18%</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
          
          {/* Advanced Analytics Grid */}
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <CarePlanningAnalyticsWidget />
            <ClientAnalyticsWidget />
          </div>
          
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <RevenueAnalyticsWidget />
            <MedicationAdherenceWidget />
          </div>
          
          {/* Business Intelligence Footer */}
          <Card className="bg-gradient-to-r from-purple-50 to-indigo-50 border border-purple-200">
            <CardHeader>
              <CardTitle className="text-sm font-medium flex items-center">
                <Layers className="h-4 w-4 mr-2 text-purple-600" />
                Executive Summary
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-purple-700">94.2%</div>
                  <div className="text-xs text-muted-foreground">Overall Performance</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-700">₹2.3M</div>
                  <div className="text-xs text-muted-foreground">Predicted Growth</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-blue-700">89%</div>
                  <div className="text-xs text-muted-foreground">Client Satisfaction</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-orange-700">15%</div>
                  <div className="text-xs text-muted-foreground">Efficiency Gain</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Enhanced System KPIs - Only show in overview */}
      {dashboardView === 'overview' && (
        <KPIDisplay 
          roleId="550e8400-e29b-41d4-a716-446655440001" 
          userId="550e8400-e29b-41d4-a716-446655440000" 
          className="mb-6"
        />
      )}

      {/* Enhanced System Communications - Only show in overview */}
      {dashboardView === 'overview' && (
        <Card data-testid="card-system-communications" className="bg-gradient-to-br from-teal-50 to-cyan-50 border border-teal-200">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center space-x-2">
                <MessageSquare className="h-5 w-5 text-teal-600" />
                <span>System Communications</span>
              </div>
              <Badge variant="outline" className="bg-teal-100 text-teal-700">3 New</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-white rounded border border-blue-200 hover:bg-blue-50 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                  <div>
                    <p className="text-sm font-medium">System Maintenance Scheduled</p>
                    <p className="text-xs text-muted-foreground">Tomorrow 2:00 AM - 4:00 AM IST</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" data-testid="button-view-maintenance">
                  <Eye className="h-3 w-3 mr-1" />
                  Details
                </Button>
              </div>
              <div className="flex justify-between items-center p-3 bg-white rounded border border-green-200 hover:bg-green-50 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full" />
                  <div>
                    <p className="text-sm font-medium">New Analytics Dashboard Live</p>
                    <p className="text-xs text-muted-foreground">Enhanced real-time insights now available</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" data-testid="button-view-release">
                  <Download className="h-3 w-3 mr-1" />
                  Notes
                </Button>
              </div>
              <div className="flex justify-between items-center p-3 bg-white rounded border border-purple-200 hover:bg-purple-50 transition-colors">
                <div className="flex items-center space-x-3">
                  <div className="w-2 h-2 bg-purple-500 rounded-full" />
                  <div>
                    <p className="text-sm font-medium">AI Predictive Models Updated</p>
                    <p className="text-xs text-muted-foreground">Improved accuracy for demand forecasting</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" data-testid="button-ai-update">
                  <Brain className="h-3 w-3 mr-1" />
                  Learn
                </Button>
              </div>
              <div className="pt-2 grid grid-cols-2 gap-2">
                <Button variant="outline" size="sm" className="w-full" data-testid="button-broadcast-message">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Broadcast
                </Button>
                <Button variant="outline" size="sm" className="w-full" data-testid="button-view-all-comms">
                  <Activity className="w-4 h-4 mr-2" />
                  All Messages
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Dashboard Summary Footer */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-emerald-50 to-green-50 border border-emerald-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Overall Performance</p>
                <p className="text-xl font-bold text-emerald-700">94.2%</p>
              </div>
              <Target className="h-8 w-8 text-emerald-600" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-red-50 to-orange-50 border border-red-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Active Alerts</p>
                <p className="text-xl font-bold text-red-700">7</p>
              </div>
              <Bell className="h-8 w-8 text-red-600" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Efficiency Score</p>
                <p className="text-xl font-bold text-blue-700">89.7%</p>
              </div>
              <Zap className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-50 to-violet-50 border border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Growth Trend</p>
                <p className="text-xl font-bold text-purple-700">↗ +5.2%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}