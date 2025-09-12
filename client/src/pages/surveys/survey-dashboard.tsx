import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BrandedHeader } from "@/components/branded-header";
import { 
  BarChart3, TrendingUp, Users, Star, MessageSquare, Download,
  AlertTriangle, Target, Award, Zap, Eye, Activity, Calendar,
  Filter, RefreshCw, Settings, ArrowUpRight, ArrowDownRight,
  CheckCircle, Clock, Bell, TrendingDown
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { RoleBasedComponent } from "@/components/role-based-component";
import { ErrorBoundary } from "@/components/ui/error-boundary";

// Import dashboard components
import { SurveyMetricsOverview } from "@/components/surveys/dashboard/SurveyMetricsOverview";
import { SatisfactionTrendCharts } from "@/components/surveys/dashboard/SatisfactionTrendCharts";
import { ResponseAnalytics } from "@/components/surveys/dashboard/ResponseAnalytics";
import { AlertsPanel } from "@/components/surveys/dashboard/AlertsPanel";
import { StakeholderBreakdown } from "@/components/surveys/dashboard/StakeholderBreakdown";

interface DashboardData {
  overview: {
    totalSurveys: number;
    activeSurveys: number;
    totalResponses: number;
    overallSatisfaction: number;
    npsScore: number;
    responseRate: number;
    completionRate: number;
    avgCompletionTime: number;
  };
  trends: {
    satisfactionTrend: 'improving' | 'declining' | 'stable';
    trendPercentage: number;
    weeklyData: Array<{
      week: string;
      satisfaction: number;
      responses: number;
      nps: number;
    }>;
  };
  stakeholders: {
    clients: { satisfaction: number; responses: number; trend: number };
    family: { satisfaction: number; responses: number; trend: number };
    staff: { satisfaction: number; responses: number; trend: number };
    stakeholders: { satisfaction: number; responses: number; trend: number };
  };
  alerts: Array<{
    id: string;
    type: 'critical' | 'warning' | 'info';
    title: string;
    description: string;
    timestamp: string;
    actionRequired: boolean;
  }>;
  performance: {
    byBranch: Array<{
      branchId: string;
      branchName: string;
      satisfaction: number;
      responses: number;
      trend: number;
    }>;
    byDepartment: Array<{
      department: string;
      satisfaction: number;
      responses: number;
      trend: number;
    }>;
  };
}

export default function SurveyDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [timeRange, setTimeRange] = useState("30");
  const [selectedBranch, setSelectedBranch] = useState("all");
  const [selectedStakeholder, setSelectedStakeholder] = useState("all");
  const [refreshing, setRefreshing] = useState(false);

  // Fetch dashboard data
  const { data: dashboardData, isLoading, refetch } = useQuery<DashboardData>({
    queryKey: ['/api/surveys/dashboard', timeRange, selectedBranch, selectedStakeholder],
    queryFn: async () => {
      const params = new URLSearchParams({
        timeRange,
        branch: selectedBranch,
        stakeholder: selectedStakeholder
      });
      const response = await fetch(`/api/surveys/dashboard?${params}`);
      if (!response.ok) {
        throw new Error(`Survey dashboard API failed: ${response.statusText}`);
      }
      const data = await response.json();
      return data.data;
    },
    refetchInterval: 60000, // Refresh every minute
    staleTime: 30000
  });

  // Manual refresh function
  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await refetch();
      toast({
        title: "Dashboard Updated",
        description: "Latest survey data has been refreshed"
      });
    } catch (error) {
      toast({
        title: "Refresh Failed",
        description: "Unable to refresh dashboard data",
        variant: "destructive"
      });
    } finally {
      setRefreshing(false);
    }
  };

  // Export dashboard data
  const handleExportReport = async () => {
    try {
      const response = await fetch(`/api/surveys/dashboard/export?timeRange=${timeRange}&branch=${selectedBranch}&stakeholder=${selectedStakeholder}`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `survey-dashboard-${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      toast({
        title: "Report exported",
        description: "Dashboard report downloaded successfully"
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Please try again",
        variant: "destructive"
      });
    }
  };

  const getDashboardTitle = () => {
    switch (user?.role?.code) {
      case 'super-admin':
      case 'org-admin':
        return 'System-wide Survey Analytics';
      case 'franchise-owner':
        return 'Franchise Survey Performance';
      case 'district-manager':
        return 'District Survey Insights';
      case 'branch-manager':
        return 'Branch Survey Analytics';
      default:
        return 'Survey Dashboard';
    }
  };

  const getDashboardSubtitle = () => {
    switch (user?.role?.code) {
      case 'super-admin':
        return 'Comprehensive satisfaction analytics across all organizations';
      case 'org-admin':
        return 'Organization-wide satisfaction trends and insights';
      case 'franchise-owner':
        return 'Franchise satisfaction performance and regional analytics';
      case 'district-manager':
        return 'District-level satisfaction monitoring and team insights';
      case 'branch-manager':
        return 'Branch satisfaction metrics and client feedback analysis';
      default:
        return 'Real-time satisfaction analytics and performance insights';
    }
  };

  if (isLoading && !dashboardData) {
    return (
      <div className="p-6 space-y-6">
        <BrandedHeader title="Loading Survey Dashboard..." subtitle="Fetching latest analytics data" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!dashboardData) {
    return (
      <div className="p-6 space-y-6">
        <BrandedHeader title="No Survey Data" subtitle="No survey data available for the selected criteria" />
        <Card>
          <CardContent className="p-6 text-center">
            <p>No survey data found. Please check your filters or create some surveys first.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const data = dashboardData;

  return (
    <ErrorBoundary title="Survey Dashboard Error">
      <div className="p-6 space-y-6">
        <div className="flex items-center justify-between">
          <BrandedHeader 
            title={getDashboardTitle()} 
            subtitle={getDashboardSubtitle()} 
          />
          <div className="flex items-center gap-2">
            <RoleBasedComponent allowedRoles={['super-admin', 'org-admin', 'franchise-owner', 'district-manager', 'branch-manager']}>
              <Link href="/surveys/management">
                <Button variant="outline" data-testid="button-survey-management">
                  <Settings className="h-4 w-4 mr-2" />
                  Manage Surveys
                </Button>
              </Link>
            </RoleBasedComponent>
            <Button
              variant="outline"
              onClick={handleExportReport}
              data-testid="button-export-dashboard"
            >
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
            <Button
              variant="outline"
              onClick={handleRefresh}
              disabled={refreshing}
              data-testid="button-refresh-dashboard"
            >
              <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
              Refresh
            </Button>
          </div>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-[180px]" data-testid="select-time-range">
              <SelectValue placeholder="Time range" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
              <SelectItem value="365">Last year</SelectItem>
            </SelectContent>
          </Select>

          <RoleBasedComponent allowedRoles={['super-admin', 'org-admin', 'franchise-owner', 'district-manager']}>
            <Select value={selectedBranch} onValueChange={setSelectedBranch}>
              <SelectTrigger className="w-[180px]" data-testid="select-branch-filter">
                <SelectValue placeholder="Branch" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Branches</SelectItem>
                <SelectItem value="mumbai">Mumbai Central</SelectItem>
                <SelectItem value="delhi">Delhi North</SelectItem>
                <SelectItem value="bangalore">Bangalore South</SelectItem>
                <SelectItem value="chennai">Chennai East</SelectItem>
              </SelectContent>
            </Select>
          </RoleBasedComponent>

          <Select value={selectedStakeholder} onValueChange={setSelectedStakeholder}>
            <SelectTrigger className="w-[180px]" data-testid="select-stakeholder-filter">
              <SelectValue placeholder="Stakeholder" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Stakeholders</SelectItem>
              <SelectItem value="clients">Clients</SelectItem>
              <SelectItem value="family">Family Members</SelectItem>
              <SelectItem value="staff">Staff</SelectItem>
              <SelectItem value="stakeholders">External Stakeholders</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Survey Metrics Overview */}
        <SurveyMetricsOverview data={data.overview} trends={data.trends} />

        {/* Main Dashboard Content */}
        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="trends" data-testid="tab-trends">Trends</TabsTrigger>
            <TabsTrigger value="stakeholders" data-testid="tab-stakeholders">Stakeholders</TabsTrigger>
            <TabsTrigger value="performance" data-testid="tab-performance">Performance</TabsTrigger>
            <TabsTrigger value="alerts" data-testid="tab-alerts">Alerts</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2">
                <SatisfactionTrendCharts data={data.trends} timeRange={timeRange} />
              </div>
              <div>
                <AlertsPanel alerts={data.alerts} />
              </div>
            </div>
            <ResponseAnalytics data={data.overview} performance={data.performance} />
          </TabsContent>

          <TabsContent value="trends" className="space-y-6">
            <SatisfactionTrendCharts data={data.trends} timeRange={timeRange} detailed={true} />
          </TabsContent>

          <TabsContent value="stakeholders" className="space-y-6">
            <StakeholderBreakdown data={data.stakeholders} timeRange={timeRange} />
          </TabsContent>

          <TabsContent value="performance" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card data-testid="card-branch-performance">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <MapPin className="h-5 w-5" />
                    Branch Performance
                  </CardTitle>
                  <CardDescription>Satisfaction scores by branch location</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {data.performance.byBranch.map((branch, index) => (
                      <div key={branch.branchId} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <div className="font-medium">{branch.branchName}</div>
                          <div className="text-sm text-muted-foreground">{branch.responses} responses</div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold">{branch.satisfaction.toFixed(1)}</div>
                          <div className="flex items-center text-sm">
                            {branch.trend >= 0 ? (
                              <ArrowUpRight className="h-3 w-3 text-green-500 mr-1" />
                            ) : (
                              <ArrowDownRight className="h-3 w-3 text-red-500 mr-1" />
                            )}
                            <span className={branch.trend >= 0 ? 'text-green-600' : 'text-red-600'}>
                              {Math.abs(branch.trend).toFixed(1)}%
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="card-department-performance">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Department Performance
                  </CardTitle>
                  <CardDescription>Staff satisfaction by department</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {data.performance.byDepartment.map((dept, index) => (
                      <div key={dept.department} className="flex items-center justify-between p-3 border rounded-lg">
                        <div>
                          <div className="font-medium">{dept.department}</div>
                          <div className="text-sm text-muted-foreground">{dept.responses} responses</div>
                        </div>
                        <div className="text-right">
                          <div className="text-2xl font-bold">{dept.satisfaction.toFixed(1)}</div>
                          <div className="flex items-center text-sm">
                            {dept.trend >= 0 ? (
                              <ArrowUpRight className="h-3 w-3 text-green-500 mr-1" />
                            ) : (
                              <ArrowDownRight className="h-3 w-3 text-red-500 mr-1" />
                            )}
                            <span className={dept.trend >= 0 ? 'text-green-600' : 'text-red-600'}>
                              {Math.abs(dept.trend).toFixed(1)}%
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="alerts" className="space-y-6">
            <AlertsPanel alerts={data.alerts} detailed={true} />
          </TabsContent>
        </Tabs>
      </div>
    </ErrorBoundary>
  );
}

