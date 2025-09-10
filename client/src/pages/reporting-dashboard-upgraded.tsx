import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Calendar } from '@/components/ui/calendar';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { 
  BarChart3, TrendingUp, Download, Filter, Calendar as CalendarIcon, 
  Users, Activity, DollarSign, Clock, AlertTriangle, CheckCircle,
  FileText, Eye, Settings, RefreshCw, Share2, Mail, Bell, Target,
  PieChart, LineChart, Globe, Building, MapPin, Heart, Brain,
  Shield, Award, Zap, Star, Coffee, Briefcase, Home, Phone,
  Search, Plus, Edit, Trash2, Archive, BookOpen, Camera, Mic,
  Navigation, Clipboard, Flag, Lightbulb, Bookmark, Tag, Link
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { format, subDays, subWeeks, subMonths, startOfDay, endOfDay } from 'date-fns';

interface ReportMetrics {
  totalReports: number;
  scheduledReports: number;
  generatedToday: number;
  pendingReports: number;
  exportRequests: number;
  avgGenerationTime: number;
  dataAccuracy: number;
  systemUptime: number;
  userEngagement: number;
}

interface Report {
  id: string;
  name: string;
  description: string;
  category: 'operational' | 'financial' | 'clinical' | 'compliance' | 'quality' | 'hr' | 'custom';
  type: 'dashboard' | 'chart' | 'table' | 'summary' | 'detailed' | 'export';
  status: 'active' | 'draft' | 'scheduled' | 'running' | 'completed' | 'failed' | 'archived';
  priority: 'low' | 'medium' | 'high' | 'critical';
  frequency: 'real-time' | 'hourly' | 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annually' | 'on-demand';
  dataSource: string[];
  metrics: Array<{
    id: string;
    name: string;
    value: number;
    target?: number;
    unit: string;
    trend: 'up' | 'down' | 'stable';
    trendPercentage: number;
  }>;
  chartData: Array<{
    label: string;
    value: number;
    category?: string;
    date?: string;
  }>;
  filters: {
    dateRange: {
      start: string;
      end: string;
    };
    locations: string[];
    departments: string[];
    staff: string[];
    clients: string[];
    services: string[];
  };
  permissions: {
    viewRoles: string[];
    editRoles: string[];
    exportRoles: string[];
  };
  schedule: {
    enabled: boolean;
    frequency: string;
    time: string;
    recipients: Array<{
      email: string;
      role: string;
      format: 'pdf' | 'excel' | 'csv' | 'dashboard-link';
    }>;
    lastSent?: string;
    nextScheduled?: string;
  };
  performance: {
    generationTime: number;
    dataFreshness: number;
    accuracy: number;
    usage: number;
    lastUpdated: string;
  };
  insights: Array<{
    id: string;
    type: 'trend' | 'anomaly' | 'forecast' | 'recommendation';
    title: string;
    description: string;
    priority: 'low' | 'medium' | 'high';
    actionRequired: boolean;
    timestamp: string;
  }>;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  lastGenerated?: string;
  version: number;
}

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  complexity: 'simple' | 'intermediate' | 'advanced';
  estimatedTime: number;
  requiredData: string[];
  tags: string[];
  preview: string;
  isPopular: boolean;
}

export default function ReportingDashboardUpgraded() {
  const [selectedReport, setSelectedReport] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState('overview');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showNewReport, setShowNewReport] = useState(false);
  const [showScheduler, setShowScheduler] = useState(false);
  const [viewMode, setViewMode] = useState<'cards' | 'list' | 'analytics' | 'builder'>('cards');
  const [dateRange, setDateRange] = useState({
    start: format(subDays(new Date(), 30), 'yyyy-MM-dd'),
    end: format(new Date(), 'yyyy-MM-dd')
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch reporting metrics
  const { data: metrics = {
    totalReports: 0,
    scheduledReports: 0,
    generatedToday: 0,
    pendingReports: 0,
    exportRequests: 0,
    avgGenerationTime: 0,
    dataAccuracy: 0,
    systemUptime: 0,
    userEngagement: 0
  } } = useQuery<ReportMetrics>({
    queryKey: ["/api/reports/metrics"],
  });

  // Fetch reports
  const { data: reports = [], isLoading } = useQuery<Report[]>({
    queryKey: ["/api/reports/enhanced", categoryFilter, statusFilter, typeFilter, searchTerm, dateRange],
    queryFn: () => {
      const params = new URLSearchParams();
      if (categoryFilter !== 'all') params.append('category', categoryFilter);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (typeFilter !== 'all') params.append('type', typeFilter);
      if (searchTerm) params.append('search', searchTerm);
      params.append('startDate', dateRange.start);
      params.append('endDate', dateRange.end);
      return fetch(`/api/reports/enhanced?${params.toString()}`).then(res => res.json());
    }
  });

  // Fetch report templates
  const { data: templates = [] } = useQuery<ReportTemplate[]>({
    queryKey: ["/api/reports/templates"],
  });

  // Fetch report detail
  const { data: reportDetail } = useQuery<Report>({
    queryKey: ["/api/reports/detail", selectedReport],
    queryFn: () => {
      if (!selectedReport) return null;
      return fetch(`/api/reports/${selectedReport}/detail`).then(res => res.json());
    },
    enabled: !!selectedReport
  });

  // Report mutations
  const generateReportMutation = useMutation({
    mutationFn: async (reportId: string) => {
      const response = await fetch(`/api/reports/${reportId}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/reports/enhanced"] });
      queryClient.invalidateQueries({ queryKey: ["/api/reports/metrics"] });
      toast({
        title: "Report Generated",
        description: "Report has been generated successfully."
      });
    }
  });

  const exportReportMutation = useMutation({
    mutationFn: async ({ reportId, format }: { reportId: string; format: string }) => {
      const response = await fetch(`/api/reports/${reportId}/export`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ format })
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Export Started",
        description: "Report export has been initiated. You'll receive an email when ready."
      });
    }
  });

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      'active': { label: 'Active', className: 'bg-green-100 text-green-800' },
      'draft': { label: 'Draft', className: 'bg-gray-100 text-gray-800' },
      'scheduled': { label: 'Scheduled', className: 'bg-blue-100 text-blue-800' },
      'running': { label: 'Running', className: 'bg-yellow-100 text-yellow-800' },
      'completed': { label: 'Completed', className: 'bg-emerald-100 text-emerald-800' },
      'failed': { label: 'Failed', className: 'bg-red-100 text-red-800' },
      'archived': { label: 'Archived', className: 'bg-purple-100 text-purple-800' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig];
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  const getCategoryIcon = (category: string) => {
    const categoryIcons = {
      'operational': Activity,
      'financial': DollarSign,
      'clinical': Heart,
      'compliance': Shield,
      'quality': Star,
      'hr': Users,
      'custom': Settings
    };
    
    const Icon = categoryIcons[category as keyof typeof categoryIcons] || FileText;
    return <Icon className="h-4 w-4" />;
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 75) return 'text-yellow-600';
    if (score >= 60) return 'text-orange-600';
    return 'text-red-600';
  };

  const renderMetricCard = (metric: any, index: number) => (
    <div key={index} className="border rounded-lg p-3">
      <div className="flex justify-between items-center mb-2">
        <h4 className="font-medium text-sm">{metric.name}</h4>
        <div className="flex items-center space-x-1">
          {metric.trend === 'up' && <TrendingUp className="h-3 w-3 text-green-500" />}
          {metric.trend === 'down' && <TrendingUp className="h-3 w-3 text-red-500 rotate-180" />}
          {metric.trend === 'stable' && <div className="h-3 w-3 bg-gray-400 rounded-full" />}
          <span className="text-xs text-gray-500">{metric.trendPercentage}%</span>
        </div>
      </div>
      <div className="flex items-end justify-between">
        <span className="text-2xl font-bold">{metric.value}</span>
        <span className="text-xs text-gray-500">{metric.unit}</span>
      </div>
      {metric.target && (
        <div className="mt-2">
          <div className="flex justify-between text-xs mb-1">
            <span>Progress</span>
            <span>{Math.round((metric.value / metric.target) * 100)}%</span>
          </div>
          <Progress value={(metric.value / metric.target) * 100} className="h-1" />
        </div>
      )}
    </div>
  );

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Advanced Reporting & Analytics</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Comprehensive reporting system with real-time analytics and insights
          </p>
        </div>
        <div className="flex gap-3">
          <Button onClick={() => setShowNewReport(true)} data-testid="button-new-report">
            <Plus className="h-4 w-4 mr-2" />
            New Report
          </Button>
          <Button variant="outline" onClick={() => setShowScheduler(true)} data-testid="button-schedule-reports">
            <CalendarIcon className="h-4 w-4 mr-2" />
            Schedule
          </Button>
          <Button variant="outline" data-testid="button-export-data">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" data-testid="button-report-settings">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Reporting Metrics Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-9 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Total Reports</p>
                <p className="text-2xl font-bold">{metrics.totalReports}</p>
              </div>
              <FileText className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Scheduled</p>
                <p className="text-2xl font-bold text-blue-600">{metrics.scheduledReports}</p>
              </div>
              <CalendarIcon className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Generated Today</p>
                <p className="text-2xl font-bold text-green-600">{metrics.generatedToday}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Pending</p>
                <p className="text-2xl font-bold text-yellow-600">{metrics.pendingReports}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Export Requests</p>
                <p className="text-2xl font-bold text-purple-600">{metrics.exportRequests}</p>
              </div>
              <Download className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Avg Gen Time</p>
                <p className="text-2xl font-bold text-indigo-600">{metrics.avgGenerationTime}s</p>
              </div>
              <Zap className="h-8 w-8 text-indigo-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Data Accuracy</p>
                <p className={`text-2xl font-bold ${getScoreColor(metrics.dataAccuracy)}`}>{metrics.dataAccuracy}%</p>
              </div>
              <Target className="h-8 w-8 text-emerald-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">System Uptime</p>
                <p className={`text-2xl font-bold ${getScoreColor(metrics.systemUptime)}`}>{metrics.systemUptime}%</p>
              </div>
              <Activity className="h-8 w-8 text-teal-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">User Engagement</p>
                <p className={`text-2xl font-bold ${getScoreColor(metrics.userEngagement)}`}>{metrics.userEngagement}%</p>
              </div>
              <Users className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Controls and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant={viewMode === 'cards' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('cards')}
                data-testid="button-view-cards"
              >
                Cards
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
                data-testid="button-view-list"
              >
                List
              </Button>
              <Button
                variant={viewMode === 'analytics' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('analytics')}
                data-testid="button-view-analytics"
              >
                Analytics
              </Button>
              <Button
                variant={viewMode === 'builder' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('builder')}
                data-testid="button-view-builder"
              >
                Builder
              </Button>
            </div>
            
            <div className="flex gap-3 items-center">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search reports..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64"
                  data-testid="input-search-reports"
                />
              </div>
              
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger className="w-40" data-testid="select-category-filter">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  <SelectItem value="operational">Operational</SelectItem>
                  <SelectItem value="financial">Financial</SelectItem>
                  <SelectItem value="clinical">Clinical</SelectItem>
                  <SelectItem value="compliance">Compliance</SelectItem>
                  <SelectItem value="quality">Quality</SelectItem>
                  <SelectItem value="hr">HR</SelectItem>
                  <SelectItem value="custom">Custom</SelectItem>
                </SelectContent>
              </Select>

              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40" data-testid="select-status-filter">
                  <Activity className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                </SelectContent>
              </Select>

              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-40" data-testid="select-type-filter">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="dashboard">Dashboard</SelectItem>
                  <SelectItem value="chart">Chart</SelectItem>
                  <SelectItem value="table">Table</SelectItem>
                  <SelectItem value="summary">Summary</SelectItem>
                  <SelectItem value="detailed">Detailed</SelectItem>
                  <SelectItem value="export">Export</SelectItem>
                </SelectContent>
              </Select>

              <Button variant="outline" size="sm" data-testid="button-refresh-reports">
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Area */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Report Cards */}
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
            {reports.map((report: Report) => (
              <Card 
                key={report.id} 
                className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setSelectedReport(report.id)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center space-x-2">
                      {getCategoryIcon(report.category)}
                      <div>
                        <h3 className="font-semibold">{report.name}</h3>
                        <p className="text-sm text-gray-500 capitalize">{report.category} • {report.type}</p>
                      </div>
                    </div>
                    <div className="flex flex-col gap-1">
                      {getStatusBadge(report.status)}
                      <Badge variant="outline" className="text-xs">{report.frequency}</Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <p className="text-sm text-gray-600 line-clamp-2">{report.description}</p>
                  
                  {/* Key Metrics Preview */}
                  <div className="grid grid-cols-2 gap-2">
                    {report.metrics.slice(0, 4).map((metric, index) => (
                      <div key={index} className="text-center p-2 bg-gray-50 rounded">
                        <p className="text-xs text-gray-500 truncate">{metric.name}</p>
                        <p className="text-sm font-semibold">{metric.value} {metric.unit}</p>
                      </div>
                    ))}
                  </div>

                  {/* Performance Indicators */}
                  <div className="flex justify-between text-xs text-gray-500">
                    <span>Accuracy: {report.performance.accuracy}%</span>
                    <span>Updated: {format(new Date(report.performance.lastUpdated), 'MMM dd')}</span>
                  </div>

                  {/* Insights Preview */}
                  {report.insights.length > 0 && (
                    <div className="border-t pt-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">Latest Insight</span>
                        <Badge variant="outline" className={`text-xs ${
                          report.insights[0].priority === 'high' ? 'border-red-200 text-red-600' :
                          report.insights[0].priority === 'medium' ? 'border-yellow-200 text-yellow-600' :
                          'border-gray-200 text-gray-600'
                        }`}>
                          {report.insights[0].priority}
                        </Badge>
                      </div>
                      <p className="text-xs text-gray-600 mt-1 line-clamp-2">{report.insights[0].title}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Report Detail Panel */}
          <div className="lg:col-span-1">
            {selectedReport && reportDetail ? (
              <Card className="sticky top-4">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    {getCategoryIcon(reportDetail.category)}
                    Report Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Tabs value={selectedTab} onValueChange={setSelectedTab}>
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="overview">Overview</TabsTrigger>
                      <TabsTrigger value="metrics">Metrics</TabsTrigger>
                      <TabsTrigger value="actions">Actions</TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="space-y-4">
                      <div>
                        <h4 className="font-semibold mb-2">Report Information</h4>
                        <div className="space-y-2 text-sm">
                          <p><span className="font-medium">Name:</span> {reportDetail.name}</p>
                          <p><span className="font-medium">Category:</span> {reportDetail.category}</p>
                          <p><span className="font-medium">Type:</span> {reportDetail.type}</p>
                          <p><span className="font-medium">Frequency:</span> {reportDetail.frequency}</p>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold mb-2">Description</h4>
                        <p className="text-sm text-gray-600">{reportDetail.description}</p>
                      </div>

                      <div>
                        <h4 className="font-semibold mb-2">Performance</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>Generation Time</span>
                            <span>{reportDetail.performance.generationTime}s</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Data Freshness</span>
                            <span className={getScoreColor(reportDetail.performance.dataFreshness)}>{reportDetail.performance.dataFreshness}%</span>
                          </div>
                          <div className="flex justify-between">
                            <span>Accuracy</span>
                            <span className={getScoreColor(reportDetail.performance.accuracy)}>{reportDetail.performance.accuracy}%</span>
                          </div>
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="metrics" className="space-y-4">
                      <div className="space-y-3">
                        <h4 className="font-semibold">Key Metrics</h4>
                        {reportDetail.metrics.map((metric, index) => renderMetricCard(metric, index))}
                      </div>

                      {reportDetail.insights.length > 0 && (
                        <div>
                          <h4 className="font-semibold mb-2">Insights</h4>
                          <div className="space-y-2">
                            {reportDetail.insights.slice(0, 3).map((insight, index) => (
                              <div key={index} className="border rounded-lg p-3">
                                <div className="flex justify-between items-start mb-1">
                                  <span className="text-sm font-medium">{insight.title}</span>
                                  <Badge variant="outline" className="text-xs">{insight.type}</Badge>
                                </div>
                                <p className="text-xs text-gray-600">{insight.description}</p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </TabsContent>

                    <TabsContent value="actions" className="space-y-3">
                      <Button 
                        className="w-full" 
                        onClick={() => generateReportMutation.mutate(reportDetail.id)}
                        disabled={generateReportMutation.isPending}
                        data-testid="button-generate-report"
                      >
                        <RefreshCw className="h-4 w-4 mr-2" />
                        Generate Report
                      </Button>
                      
                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => setSelectedReport(reportDetail.id)}
                        data-testid="button-view-full-report"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View Full Report
                      </Button>

                      <Button 
                        variant="outline" 
                        className="w-full"
                        data-testid="button-edit-report"
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit Report
                      </Button>

                      <div className="grid grid-cols-2 gap-2">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => exportReportMutation.mutate({ reportId: reportDetail.id, format: 'pdf' })}
                          data-testid="button-export-pdf"
                        >
                          <Download className="h-4 w-4 mr-1" />
                          PDF
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => exportReportMutation.mutate({ reportId: reportDetail.id, format: 'excel' })}
                          data-testid="button-export-excel"
                        >
                          <Download className="h-4 w-4 mr-1" />
                          Excel
                        </Button>
                      </div>

                      <Button 
                        variant="outline" 
                        className="w-full"
                        data-testid="button-share-report"
                      >
                        <Share2 className="h-4 w-4 mr-2" />
                        Share Report
                      </Button>

                      <Button 
                        variant="outline" 
                        className="w-full"
                        onClick={() => setShowScheduler(true)}
                        data-testid="button-schedule-report"
                      >
                        <CalendarIcon className="h-4 w-4 mr-2" />
                        Schedule Report
                      </Button>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <BarChart3 className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="font-semibold mb-2">Select a Report</h3>
                  <p className="text-gray-600 text-sm">Choose a report from the list to view details and insights</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Analytics View */}
      {viewMode === 'analytics' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Report Usage Trends
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <BarChart3 className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">Usage trends analytics will be displayed here</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                Category Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <PieChart className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">Category distribution chart will be displayed here</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Performance Metrics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Activity className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">Performance metrics will be displayed here</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Report Builder View */}
      {viewMode === 'builder' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Report Builder
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <h3 className="col-span-full text-lg font-semibold mb-4">Report Templates</h3>
                {templates.map((template) => (
                  <Card key={template.id} className="hover:shadow-md transition-shadow cursor-pointer">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium">{template.name}</h4>
                        {template.isPopular && <Badge variant="outline">Popular</Badge>}
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{template.description}</p>
                      <div className="flex justify-between items-center text-xs text-gray-500">
                        <span>{template.complexity}</span>
                        <span>{template.estimatedTime}min</span>
                      </div>
                      <div className="mt-3">
                        <Button size="sm" className="w-full">Use Template</Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* New Report Modal */}
      <Dialog open={showNewReport} onOpenChange={setShowNewReport}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Create New Report</DialogTitle>
          </DialogHeader>
          
          <div className="text-center py-8">
            <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">Report creation wizard will be implemented here</p>
            <Button className="mt-4" onClick={() => setShowNewReport(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Schedule Reports Modal */}
      <Dialog open={showScheduler} onOpenChange={setShowScheduler}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Schedule Reports</DialogTitle>
          </DialogHeader>
          
          <div className="text-center py-8">
            <CalendarIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">Report scheduling interface will be implemented here</p>
            <Button className="mt-4" onClick={() => setShowScheduler(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}