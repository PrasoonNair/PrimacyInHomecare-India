import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, 
  Calendar, 
  AlertTriangle, 
  Activity,
  TrendingUp,
  Clock,
  MapPin,
  FileText,
  CheckCircle,
  XCircle,
  ArrowRight,
  Filter
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";

interface OperationMetric {
  label: string;
  value: number;
  total: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  status: 'good' | 'warning' | 'critical';
}

interface StaffAllocation {
  district: string;
  totalStaff: number;
  activeToday: number;
  onLeave: number;
  utilization: number;
  criticalGaps: number;
}

interface PendingTask {
  id: string;
  type: 'referral' | 'assessment' | 'allocation' | 'escalation';
  description: string;
  priority: 'urgent' | 'high' | 'medium' | 'normal';
  assignedTo?: string;
  dueTime: string;
  status: 'pending' | 'in-progress' | 'blocked';
}

export function OperationsCenter() {
  const [selectedDistrict, setSelectedDistrict] = useState("all");
  const [selectedTimeframe, setSelectedTimeframe] = useState("today");

  // Sample operational data - in production, this would come from API
  const metrics: OperationMetric[] = [
    {
      label: "Active Clients",
      value: 342,
      total: 380,
      unit: "clients",
      trend: 'up',
      status: 'good'
    },
    {
      label: "Staff Utilization",
      value: 87,
      total: 100,
      unit: "%",
      trend: 'stable',
      status: 'good'
    },
    {
      label: "Pending Referrals",
      value: 12,
      total: 50,
      unit: "referrals",
      trend: 'down',
      status: 'warning'
    },
    {
      label: "Today's Visits",
      value: 124,
      total: 145,
      unit: "visits",
      trend: 'up',
      status: 'good'
    }
  ];

  const staffAllocations: StaffAllocation[] = [
    {
      district: "Mumbai",
      totalStaff: 45,
      activeToday: 38,
      onLeave: 3,
      utilization: 92,
      criticalGaps: 2
    },
    {
      district: "Pune",
      totalStaff: 32,
      activeToday: 28,
      onLeave: 2,
      utilization: 88,
      criticalGaps: 0
    },
    {
      district: "Nashik",
      totalStaff: 28,
      activeToday: 22,
      onLeave: 4,
      utilization: 78,
      criticalGaps: 1
    },
    {
      district: "Nagpur",
      totalStaff: 25,
      activeToday: 20,
      onLeave: 3,
      utilization: 80,
      criticalGaps: 0
    }
  ];

  const pendingTasks: PendingTask[] = [
    {
      id: "T001",
      type: "referral",
      description: "Urgent referral from Apollo Hospital - Mrs. Sharma",
      priority: "urgent",
      dueTime: "2 hours",
      status: "pending"
    },
    {
      id: "T002",
      type: "allocation",
      description: "Assign care team for new client in Andheri",
      priority: "high",
      assignedTo: "Team Lead Mumbai",
      dueTime: "4 hours",
      status: "in-progress"
    },
    {
      id: "T003",
      type: "assessment",
      description: "Review assessment report for Mr. Kumar",
      priority: "medium",
      dueTime: "Today",
      status: "pending"
    },
    {
      id: "T004",
      type: "escalation",
      description: "Client complaint - Service quality issue in Pune",
      priority: "high",
      dueTime: "1 hour",
      status: "pending"
    }
  ];

  const getStatusBadgeVariant = (status: string): any => {
    switch (status) {
      case 'good': return 'default';
      case 'warning': return 'secondary';
      case 'critical': return 'destructive';
      default: return 'outline';
    }
  };

  const getPriorityBadgeVariant = (priority: string): any => {
    switch (priority) {
      case 'urgent': return 'destructive';
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      default: return 'outline';
    }
  };

  const filteredAllocations = selectedDistrict === "all" 
    ? staffAllocations 
    : staffAllocations.filter(a => a.district.toLowerCase() === selectedDistrict);

  return (
    <div className="space-y-6">
      {/* Operations Header with Filters */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Operations Center</h2>
          <p className="text-gray-600">Real-time operational management and monitoring</p>
        </div>
        <div className="flex gap-3">
          <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe}>
            <SelectTrigger className="w-[150px]">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="today">Today</SelectItem>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
            </SelectContent>
          </Select>
          <Select value={selectedDistrict} onValueChange={setSelectedDistrict}>
            <SelectTrigger className="w-[150px]">
              <SelectValue placeholder="All Districts" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Districts</SelectItem>
              <SelectItem value="mumbai">Mumbai</SelectItem>
              <SelectItem value="pune">Pune</SelectItem>
              <SelectItem value="nashik">Nashik</SelectItem>
              <SelectItem value="nagpur">Nagpur</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric, index) => (
          <Card key={index}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center justify-between">
                {metric.label}
                <Badge variant={getStatusBadgeVariant(metric.status)}>
                  {metric.trend === 'up' ? '↑' : metric.trend === 'down' ? '↓' : '→'}
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {metric.value} <span className="text-sm font-normal text-gray-500">/ {metric.total}</span>
              </div>
              <Progress 
                value={(metric.value / metric.total) * 100} 
                className="mt-2 h-2"
              />
              <p className="text-xs text-gray-500 mt-1">{metric.unit}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Operations Tabs */}
      <Tabs defaultValue="tasks" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="tasks">Pending Tasks</TabsTrigger>
          <TabsTrigger value="allocations">Staff Allocations</TabsTrigger>
          <TabsTrigger value="schedule">Today's Schedule</TabsTrigger>
          <TabsTrigger value="alerts">Critical Alerts</TabsTrigger>
        </TabsList>

        {/* Pending Tasks Tab */}
        <TabsContent value="tasks">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <div className="flex items-center">
                  <Clock className="h-5 w-5 mr-2" />
                  Pending Tasks ({pendingTasks.length})
                </div>
                <Button size="sm">
                  <Filter className="h-4 w-4 mr-1" />
                  Filter
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {pendingTasks.map((task) => (
                  <div key={task.id} className="border rounded-lg p-4 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant={getPriorityBadgeVariant(task.priority)}>
                            {task.priority}
                          </Badge>
                          <Badge variant="outline">
                            {task.type}
                          </Badge>
                          <span className="text-sm text-gray-500">
                            Due in {task.dueTime}
                          </span>
                        </div>
                        <p className="font-medium">{task.description}</p>
                        {task.assignedTo && (
                          <p className="text-sm text-gray-600 mt-1">
                            Assigned to: {task.assignedTo}
                          </p>
                        )}
                      </div>
                      <div className="ml-4 flex flex-col gap-2">
                        <Button size="sm" variant="default">
                          Take Action
                          <ArrowRight className="h-4 w-4 ml-1" />
                        </Button>
                        {task.status === 'blocked' && (
                          <Badge variant="destructive">Blocked</Badge>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Staff Allocations Tab */}
        <TabsContent value="allocations">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="h-5 w-5 mr-2" />
                District-wise Staff Allocations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredAllocations.map((allocation) => (
                  <div key={allocation.district} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-semibold text-lg">{allocation.district}</h4>
                        <p className="text-sm text-gray-600">
                          {allocation.activeToday}/{allocation.totalStaff} staff active
                        </p>
                      </div>
                      {allocation.criticalGaps > 0 && (
                        <Badge variant="destructive">
                          {allocation.criticalGaps} Critical Gaps
                        </Badge>
                      )}
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Total Staff</p>
                        <p className="font-semibold">{allocation.totalStaff}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Active Today</p>
                        <p className="font-semibold text-green-600">{allocation.activeToday}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">On Leave</p>
                        <p className="font-semibold text-orange-600">{allocation.onLeave}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Utilization</p>
                        <div className="flex items-center gap-2">
                          <Progress value={allocation.utilization} className="flex-1 h-2" />
                          <span className="font-semibold">{allocation.utilization}%</span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-3 flex gap-2">
                      <Button size="sm" variant="outline">
                        View Details
                      </Button>
                      {allocation.criticalGaps > 0 && (
                        <Button size="sm" variant="destructive">
                          Address Gaps
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Today's Schedule Tab */}
        <TabsContent value="schedule">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="h-5 w-5 mr-2" />
                Today's Operations Schedule
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Morning Shift */}
                <div>
                  <h4 className="font-semibold mb-3 flex items-center">
                    Morning Shift (6 AM - 2 PM)
                    <Badge className="ml-2">38 Staff</Badge>
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Visits Scheduled</span>
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      </div>
                      <p className="text-2xl font-bold mt-1">45</p>
                    </div>
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">In Progress</span>
                        <Activity className="h-4 w-4 text-blue-600" />
                      </div>
                      <p className="text-2xl font-bold mt-1">12</p>
                    </div>
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Completed</span>
                        <CheckCircle className="h-4 w-4 text-gray-600" />
                      </div>
                      <p className="text-2xl font-bold mt-1">28</p>
                    </div>
                  </div>
                </div>

                {/* Afternoon Shift */}
                <div>
                  <h4 className="font-semibold mb-3 flex items-center">
                    Afternoon Shift (2 PM - 10 PM)
                    <Badge className="ml-2">42 Staff</Badge>
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Visits Scheduled</span>
                        <CheckCircle className="h-4 w-4 text-green-600" />
                      </div>
                      <p className="text-2xl font-bold mt-1">52</p>
                    </div>
                    <div className="bg-orange-50 border border-orange-200 rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Pending</span>
                        <Clock className="h-4 w-4 text-orange-600" />
                      </div>
                      <p className="text-2xl font-bold mt-1">52</p>
                    </div>
                    <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Staff Available</span>
                        <Users className="h-4 w-4 text-gray-600" />
                      </div>
                      <p className="text-2xl font-bold mt-1">42</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Critical Alerts Tab */}
        <TabsContent value="alerts">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center text-red-600">
                <AlertTriangle className="h-5 w-5 mr-2" />
                Critical Alerts Requiring Immediate Attention
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="border-l-4 border-red-500 bg-red-50 p-4 rounded-r-lg">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-red-800">Staff Shortage Alert - Mumbai District</p>
                      <p className="text-sm text-red-600 mt-1">
                        3 care team members called in sick. 8 visits at risk of cancellation.
                      </p>
                      <p className="text-xs text-gray-600 mt-2">Reported 30 minutes ago</p>
                    </div>
                    <Button size="sm" variant="destructive">
                      Resolve
                    </Button>
                  </div>
                </div>

                <div className="border-l-4 border-orange-500 bg-orange-50 p-4 rounded-r-lg">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-orange-800">SLA Breach Warning</p>
                      <p className="text-sm text-orange-600 mt-1">
                        2 assessments approaching 24-hour SLA deadline without assignment.
                      </p>
                      <p className="text-xs text-gray-600 mt-2">2 hours remaining</p>
                    </div>
                    <Button size="sm" variant="secondary">
                      Assign Now
                    </Button>
                  </div>
                </div>

                <div className="border-l-4 border-yellow-500 bg-yellow-50 p-4 rounded-r-lg">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="font-semibold text-yellow-800">Client Escalation</p>
                      <p className="text-sm text-yellow-600 mt-1">
                        Family member complaint about missed visit for high-priority client.
                      </p>
                      <p className="text-xs text-gray-600 mt-2">Escalated 1 hour ago</p>
                    </div>
                    <Button size="sm" variant="outline">
                      View Details
                    </Button>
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

export default OperationsCenter;