import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { 
  Users, 
  Target, 
  CheckCircle, 
  Clock, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown, 
  Bell,
  Filter,
  Plus,
  FileText,
  BarChart3,
  Layers,
  Calendar,
  User,
  Building2,
  MapPin,
  Home
} from "lucide-react";

interface Accountability {
  id: string;
  accountabilityArea: string;
  accountabilityType: string;
  title: string;
  description: string;
  hierarchyLevel: string;
  assignedToUser: { name: string; role: string };
  targetValue: number;
  targetUnit: string;
  currentValue: number;
  previousValue: number;
  completionPercentage: number;
  frequency: string;
  periodStart: string;
  periodEnd: string;
  nextReviewDate: string;
  status: string;
  priority: string;
  reportingToUser: { name: string; role: string };
  escalationLevel: number;
  lastMeasured: string;
}

interface Task {
  id: string;
  taskCode: string;
  title: string;
  description: string;
  category: string;
  taskType: string;
  hierarchyLevel: string;
  assignedToUser: { name: string; role: string };
  assignedByUser: { name: string; role: string };
  startDate: string;
  dueDate: string;
  estimatedHours: number;
  actualHours?: number;
  status: string;
  priority: string;
  completionPercentage: number;
  reportingToUser: { name: string; role: string };
  approvalRequired: boolean;
  impactLevel: string;
  qualityScore?: number;
  isRecurring: boolean;
  recurrencePattern?: string;
  nextOccurrence?: string;
  parentTaskId?: string;
  blockedBy: string[];
  blocks: string[];
}

interface Notification {
  id: string;
  notificationType: string;
  category: string;
  title: string;
  message: string;
  targetHierarchyLevel: string;
  targetUser: { name: string; role: string };
  priority: string;
  status: string;
  requiresAction: boolean;
  referenceType: string;
  referenceId: string;
  escalationLevel: number;
  scheduledFor: string;
  readAt?: string;
  acknowledgedAt?: string;
  metadata: any;
}

interface HierarchicalMetric {
  id: string;
  metricCode: string;
  metricName: string;
  metricCategory: string;
  hierarchyLevel: string;
  targetValue: number;
  actualValue: number;
  previousValue: number;
  variance: number;
  variancePercentage: number;
  measurementPeriod: string;
  periodStart: string;
  periodEnd: string;
  performanceStatus: string;
  trendDirection: string;
  responsibleUser: { name: string; role: string };
  reviewedAt: string;
}

export default function HierarchicalAccountabilityDashboard() {
  const [activeTab, setActiveTab] = useState("overview");
  const [hierarchyFilter, setHierarchyFilter] = useState("");
  const [statusFilter, setStatusFilter] = useState("");
  const [priorityFilter, setPriorityFilter] = useState("");

  // Fetch dashboard summary
  const { data: dashboardData, isLoading: isDashboardLoading } = useQuery({
    queryKey: ["/api/accountability-dashboard"],
    refetchInterval: 30000
  });

  // Fetch accountabilities
  const { data: accountabilityData, isLoading: isAccountabilityLoading } = useQuery({
    queryKey: ["/api/accountability", { hierarchyLevel: hierarchyFilter, status: statusFilter }],
  });

  // Fetch hierarchical tasks
  const { data: tasksData, isLoading: isTasksLoading } = useQuery({
    queryKey: ["/api/hierarchical-tasks", { hierarchyLevel: hierarchyFilter, status: statusFilter, priority: priorityFilter }],
  });

  // Fetch notifications
  const { data: notificationsData, isLoading: isNotificationsLoading } = useQuery({
    queryKey: ["/api/hierarchical-notifications", { targetHierarchyLevel: hierarchyFilter, status: statusFilter }],
  });

  // Fetch metrics
  const { data: metricsData, isLoading: isMetricsLoading } = useQuery({
    queryKey: ["/api/hierarchical-metrics", { hierarchyLevel: hierarchyFilter }],
  });

  const getHierarchyIcon = (level: string) => {
    switch (level) {
      case 'organization': return Building2;
      case 'franchise': return Layers;
      case 'district': return MapPin;
      case 'branch': return Home;
      case 'team': return Users;
      case 'individual': return User;
      default: return Building2;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'default';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800';
      case 'in_progress': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'overdue': return 'bg-red-100 text-red-800';
      case 'active': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  if (isDashboardLoading || isAccountabilityLoading || isTasksLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading hierarchical accountability dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" data-testid="hierarchical-accountability-dashboard">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900" data-testid="dashboard-title">
            Hierarchical Accountability Dashboard
          </h1>
          <p className="text-gray-600">
            Multi-level organizational accountability tracking and task management
          </p>
        </div>
        <div className="flex space-x-2">
          <Button variant="outline" size="sm" data-testid="button-filters">
            <Filter className="h-4 w-4 mr-2" />
            Filters
          </Button>
          <Button size="sm" data-testid="button-create-accountability">
            <Plus className="h-4 w-4 mr-2" />
            Create Accountability
          </Button>
        </div>
      </div>

      {/* Filter Controls */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex space-x-4">
            <Select value={hierarchyFilter} onValueChange={setHierarchyFilter}>
              <SelectTrigger className="w-48" data-testid="select-hierarchy-filter">
                <SelectValue placeholder="Filter by Hierarchy" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Levels</SelectItem>
                <SelectItem value="organization">Organization</SelectItem>
                <SelectItem value="franchise">Franchise</SelectItem>
                <SelectItem value="district">District</SelectItem>
                <SelectItem value="branch">Branch</SelectItem>
                <SelectItem value="team">Team</SelectItem>
                <SelectItem value="individual">Individual</SelectItem>
              </SelectContent>
            </Select>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-48" data-testid="select-status-filter">
                <SelectValue placeholder="Filter by Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Statuses</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="overdue">Overdue</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
              </SelectContent>
            </Select>

            <Select value={priorityFilter} onValueChange={setPriorityFilter}>
              <SelectTrigger className="w-48" data-testid="select-priority-filter">
                <SelectValue placeholder="Filter by Priority" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="">All Priorities</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Dashboard Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card data-testid="card-total-accountabilities">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Accountabilities</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-accountabilities">
              {dashboardData?.summary?.totalAccountabilities || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {dashboardData?.summary?.activeAccountabilities || 0} active, {dashboardData?.summary?.overdueAccountabilities || 0} overdue
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-total-tasks">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-tasks">
              {dashboardData?.summary?.totalTasks || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {dashboardData?.summary?.completedTasks || 0} completed, {dashboardData?.summary?.pendingTasks || 0} pending
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-avg-completion-time">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Completion Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-avg-completion-time">
              {dashboardData?.summary?.avgCompletionTime || 0} days
            </div>
            <p className="text-xs text-muted-foreground">
              Quality Score: {dashboardData?.summary?.avgQualityScore || 0}/5.0
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-performance-score">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Performance Score</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-performance-score">
              {dashboardData?.performanceMetrics?.onTimeCompletion || 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              On-time completion rate
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="accountabilities" data-testid="tab-accountabilities">Accountabilities</TabsTrigger>
          <TabsTrigger value="tasks" data-testid="tab-tasks">Tasks</TabsTrigger>
          <TabsTrigger value="notifications" data-testid="tab-notifications">Notifications</TabsTrigger>
          <TabsTrigger value="metrics" data-testid="tab-metrics">Metrics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* Recent Activity */}
          <Card data-testid="card-recent-activity">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest updates across all hierarchy levels</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {(dashboardData?.recentActivity || []).map((activity: any) => (
                  <div key={activity.id} className="flex items-start space-x-3 p-3 rounded-lg bg-gray-50">
                    <div className="flex-shrink-0 mt-1">
                      {activity.type === 'task_completed' && <CheckCircle className="h-4 w-4 text-green-600" />}
                      {activity.type === 'accountability_updated' && <Target className="h-4 w-4 text-blue-600" />}
                      {activity.type === 'task_assigned' && <Users className="h-4 w-4 text-orange-600" />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900">{activity.title}</p>
                      <p className="text-sm text-gray-500">
                        {activity.user} • {activity.hierarchyLevel}
                      </p>
                      <p className="text-xs text-gray-400">{formatDate(activity.timestamp)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Pending Approvals */}
          <Card data-testid="card-pending-approvals">
            <CardHeader>
              <CardTitle>Pending Approvals</CardTitle>
              <CardDescription>Items requiring your approval</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {(dashboardData?.pendingApprovals || []).map((approval: any) => (
                  <div key={approval.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{approval.title}</p>
                      <p className="text-sm text-gray-600">{approval.assignedTo}</p>
                      <p className="text-xs text-gray-500">Due: {formatDate(approval.dueDate)}</p>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={getPriorityColor(approval.priority)}>
                        {approval.priority}
                      </Badge>
                      <Button size="sm">Approve</Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Upcoming Deadlines */}
          <Card data-testid="card-upcoming-deadlines">
            <CardHeader>
              <CardTitle>Upcoming Deadlines</CardTitle>
              <CardDescription>Critical tasks and accountability reviews due soon</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {(dashboardData?.upcomingDeadlines || []).map((deadline: any) => (
                  <div key={deadline.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{deadline.title}</p>
                      <p className="text-sm text-gray-600">{deadline.assignedTo}</p>
                    </div>
                    <div className="text-right">
                      <Badge variant={deadline.daysRemaining <= 1 ? 'destructive' : 'default'}>
                        {deadline.daysRemaining} days
                      </Badge>
                      <p className="text-xs text-gray-500 mt-1">{formatDate(deadline.dueDate)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="accountabilities" className="space-y-6">
          <div className="grid gap-6">
            {(accountabilityData?.accountabilities || []).map((accountability: Accountability) => {
              const HierarchyIcon = getHierarchyIcon(accountability.hierarchyLevel);
              return (
                <Card key={accountability.id} data-testid={`card-accountability-${accountability.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3">
                        <HierarchyIcon className="h-5 w-5 text-gray-500 mt-1" />
                        <div>
                          <CardTitle className="text-lg">{accountability.title}</CardTitle>
                          <CardDescription>{accountability.description}</CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={getPriorityColor(accountability.priority)}>
                          {accountability.priority}
                        </Badge>
                        <Badge className={getStatusColor(accountability.status)}>
                          {accountability.status}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <p className="text-sm font-medium text-gray-500">Progress</p>
                        <div className="mt-1">
                          <Progress value={accountability.completionPercentage} className="w-full" />
                          <p className="text-sm text-gray-600 mt-1">
                            {accountability.completionPercentage}% complete
                          </p>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Performance</p>
                        <div className="mt-1">
                          <p className="text-lg font-bold">
                            {accountability.targetUnit === 'INR' 
                              ? formatCurrency(accountability.currentValue)
                              : `${accountability.currentValue}${accountability.targetUnit === 'percentage' ? '%' : ''}`
                            }
                          </p>
                          <p className="text-sm text-gray-600">
                            Target: {accountability.targetUnit === 'INR' 
                              ? formatCurrency(accountability.targetValue)
                              : `${accountability.targetValue}${accountability.targetUnit === 'percentage' ? '%' : ''}`
                            }
                          </p>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Assigned To</p>
                        <div className="mt-1 flex items-center space-x-2">
                          <Avatar className="h-6 w-6">
                            <AvatarFallback>
                              {accountability.assignedToUser.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium">{accountability.assignedToUser.name}</p>
                            <p className="text-xs text-gray-500">{accountability.assignedToUser.role}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
                      <span>Period: {formatDate(accountability.periodStart)} - {formatDate(accountability.periodEnd)}</span>
                      <span>Next Review: {formatDate(accountability.nextReviewDate)}</span>
                      <span>Frequency: {accountability.frequency}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="tasks" className="space-y-6">
          <div className="grid gap-6">
            {(tasksData?.tasks || []).map((task: Task) => {
              const HierarchyIcon = getHierarchyIcon(task.hierarchyLevel);
              return (
                <Card key={task.id} data-testid={`card-task-${task.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3">
                        <HierarchyIcon className="h-5 w-5 text-gray-500 mt-1" />
                        <div>
                          <CardTitle className="text-lg">{task.title}</CardTitle>
                          <CardDescription>{task.description}</CardDescription>
                          <p className="text-sm text-gray-500 mt-1">
                            Code: {task.taskCode} • Category: {task.category}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={getPriorityColor(task.priority)}>
                          {task.priority}
                        </Badge>
                        <Badge className={getStatusColor(task.status)}>
                          {task.status}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <p className="text-sm font-medium text-gray-500">Progress</p>
                        <div className="mt-1">
                          <Progress value={task.completionPercentage} className="w-full" />
                          <p className="text-sm text-gray-600 mt-1">
                            {task.completionPercentage}% complete
                          </p>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Timeline</p>
                        <div className="mt-1">
                          <p className="text-sm font-medium">Due: {formatDate(task.dueDate)}</p>
                          <p className="text-xs text-gray-600">
                            Est. {task.estimatedHours}h
                            {task.actualHours && ` • Actual: ${task.actualHours}h`}
                          </p>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Assigned To</p>
                        <div className="mt-1 flex items-center space-x-2">
                          <Avatar className="h-6 w-6">
                            <AvatarFallback>
                              {task.assignedToUser.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium">{task.assignedToUser.name}</p>
                            <p className="text-xs text-gray-500">{task.assignedToUser.role}</p>
                          </div>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Impact & Quality</p>
                        <div className="mt-1">
                          <Badge variant="outline" className="text-xs">
                            {task.impactLevel} impact
                          </Badge>
                          {task.qualityScore && (
                            <p className="text-xs text-gray-600 mt-1">
                              Quality: {task.qualityScore}/10
                            </p>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Dependencies */}
                    {(task.blockedBy.length > 0 || task.blocks.length > 0) && (
                      <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                        <p className="text-sm font-medium text-gray-700 mb-2">Dependencies</p>
                        {task.blockedBy.length > 0 && (
                          <p className="text-xs text-gray-600">
                            Blocked by: {task.blockedBy.join(', ')}
                          </p>
                        )}
                        {task.blocks.length > 0 && (
                          <p className="text-xs text-gray-600">
                            Blocks: {task.blocks.join(', ')}
                          </p>
                        )}
                      </div>
                    )}

                    <div className="mt-4 flex items-center justify-between">
                      <div className="flex items-center space-x-4 text-sm text-gray-500">
                        <span>Assigned by: {task.assignedByUser.name}</span>
                        {task.isRecurring && (
                          <Badge variant="outline" className="text-xs">
                            Recurring ({task.recurrencePattern})
                          </Badge>
                        )}
                        {task.approvalRequired && (
                          <Badge variant="outline" className="text-xs text-orange-600">
                            Approval Required
                          </Badge>
                        )}
                      </div>
                      <div className="flex space-x-2">
                        <Button variant="outline" size="sm">View Details</Button>
                        {task.status === 'pending' && (
                          <Button size="sm">Start Task</Button>
                        )}
                        {task.status === 'in_progress' && (
                          <Button size="sm">Mark Complete</Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <div className="grid gap-4">
            {(notificationsData?.notifications || []).map((notification: Notification) => (
              <Card key={notification.id} data-testid={`card-notification-${notification.id}`} 
                    className={notification.status === 'unread' ? 'border-blue-200 bg-blue-50' : ''}>
                <CardContent className="pt-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <div className="flex-shrink-0 mt-1">
                        {notification.notificationType === 'task_due' && <Clock className="h-4 w-4 text-orange-600" />}
                        {notification.notificationType === 'task_overdue' && <AlertTriangle className="h-4 w-4 text-red-600" />}
                        {notification.notificationType === 'accountability_alert' && <Target className="h-4 w-4 text-blue-600" />}
                        {notification.notificationType === 'metric_alert' && <BarChart3 className="h-4 w-4 text-green-600" />}
                        {notification.notificationType === 'escalation' && <TrendingUp className="h-4 w-4 text-purple-600" />}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium">{notification.title}</h4>
                        <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                        <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                          <span>Level: {notification.targetHierarchyLevel}</span>
                          <span>Type: {notification.category}</span>
                          <span>{formatDate(notification.scheduledFor)}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge variant={getPriorityColor(notification.priority)}>
                        {notification.priority}
                      </Badge>
                      {notification.status === 'unread' && (
                        <Button variant="outline" size="sm">Mark Read</Button>
                      )}
                      {notification.requiresAction && (
                        <Button size="sm">Take Action</Button>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="metrics" className="space-y-6">
          <div className="grid gap-6">
            {(metricsData?.metrics || []).map((metric: HierarchicalMetric) => {
              const HierarchyIcon = getHierarchyIcon(metric.hierarchyLevel);
              const isPositiveVariance = metric.variance >= 0;
              const TrendIcon = metric.trendDirection === 'improving' ? TrendingUp : 
                               metric.trendDirection === 'declining' ? TrendingDown : 
                               Clock;
              
              return (
                <Card key={metric.id} data-testid={`card-metric-${metric.id}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3">
                        <HierarchyIcon className="h-5 w-5 text-gray-500 mt-1" />
                        <div>
                          <CardTitle className="text-lg">{metric.metricName}</CardTitle>
                          <CardDescription>
                            Category: {metric.metricCategory} • Level: {metric.hierarchyLevel}
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge variant={metric.performanceStatus === 'excellent' ? 'default' : 
                                      metric.performanceStatus === 'good' ? 'secondary' :
                                      metric.performanceStatus === 'meeting' ? 'outline' :
                                      'destructive'}>
                          {metric.performanceStatus}
                        </Badge>
                        <TrendIcon className={`h-4 w-4 ${
                          metric.trendDirection === 'improving' ? 'text-green-600' :
                          metric.trendDirection === 'declining' ? 'text-red-600' :
                          'text-gray-600'
                        }`} />
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div>
                        <p className="text-sm font-medium text-gray-500">Current Value</p>
                        <p className="text-2xl font-bold">
                          {metric.metricCategory === 'revenue' ? formatCurrency(metric.actualValue) : metric.actualValue}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Target</p>
                        <p className="text-lg font-medium">
                          {metric.metricCategory === 'revenue' ? formatCurrency(metric.targetValue) : metric.targetValue}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Variance</p>
                        <div className="flex items-center space-x-2">
                          <p className={`text-lg font-medium ${isPositiveVariance ? 'text-green-600' : 'text-red-600'}`}>
                            {isPositiveVariance ? '+' : ''}{metric.variancePercentage.toFixed(1)}%
                          </p>
                          <span className="text-sm text-gray-500">
                            ({isPositiveVariance ? '+' : ''}{metric.metricCategory === 'revenue' ? formatCurrency(metric.variance) : metric.variance})
                          </span>
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-500">Responsible</p>
                        <div className="mt-1 flex items-center space-x-2">
                          <Avatar className="h-6 w-6">
                            <AvatarFallback>
                              {metric.responsibleUser.name.split(' ').map(n => n[0]).join('').toUpperCase()}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="text-sm font-medium">{metric.responsibleUser.name}</p>
                            <p className="text-xs text-gray-500">{metric.responsibleUser.role}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
                      <span>Period: {formatDate(metric.periodStart)} - {formatDate(metric.periodEnd)}</span>
                      <span>Frequency: {metric.measurementPeriod}</span>
                      <span>Last Reviewed: {formatDate(metric.reviewedAt)}</span>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}