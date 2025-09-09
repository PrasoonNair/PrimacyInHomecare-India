import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  TrendingUp, 
  Clock, 
  Target, 
  Users, 
  CheckCircle, 
  AlertTriangle,
  Calendar,
  BarChart3,
  Zap,
  Timer,
  Activity,
  Award
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface ProductivityMetric {
  id: string;
  name: string;
  value: number;
  target: number;
  unit: string;
  trend: number;
  status: 'on-track' | 'at-risk' | 'exceeded';
}

interface TaskEfficiency {
  taskType: string;
  avgCompletionTime: number;
  targetTime: number;
  efficiency: number;
  completedToday: number;
}

interface WorkflowOptimization {
  workflowName: string;
  automationLevel: number;
  timesSaved: number;
  errorReduction: number;
  status: 'active' | 'pending' | 'optimized';
}

export default function ProductivityDashboard() {
  const [selectedPeriod, setSelectedPeriod] = useState("week");
  const [selectedRole, setSelectedRole] = useState("all");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Queries for productivity data
  const { data: productivityMetrics = [], isLoading: metricsLoading } = useQuery({
    queryKey: ['/api/productivity/metrics', selectedPeriod, selectedRole],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/productivity/metrics?period=${selectedPeriod}&role=${selectedRole}`);
      return response.json();
    }
  });

  const { data: taskEfficiency = [], isLoading: tasksLoading } = useQuery({
    queryKey: ['/api/productivity/task-efficiency', selectedPeriod],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/productivity/task-efficiency?period=${selectedPeriod}`);
      return response.json();
    }
  });

  const { data: workflowOptimizations = [], isLoading: workflowsLoading } = useQuery({
    queryKey: ['/api/productivity/workflow-optimizations'],
    queryFn: async () => {
      const response = await apiRequest('GET', '/api/productivity/workflow-optimizations');
      return response.json();
    }
  });

  const { data: timeAnalytics = {}, isLoading: timeLoading } = useQuery({
    queryKey: ['/api/productivity/time-analytics', selectedPeriod],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/productivity/time-analytics?period=${selectedPeriod}`);
      return response.json();
    }
  });

  // Mutation for optimizing workflows
  const optimizeWorkflowMutation = useMutation({
    mutationFn: async (workflowId: string) => {
      const response = await apiRequest('POST', `/api/workflows/${workflowId}/optimize`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/productivity/workflow-optimizations'] });
      toast({
        title: "Success",
        description: "Workflow optimization initiated successfully"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to optimize workflow",
        variant: "destructive"
      });
    }
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'on-track': return 'bg-green-100 text-green-800';
      case 'exceeded': return 'bg-blue-100 text-blue-800';
      case 'at-risk': return 'bg-red-100 text-red-800';
      case 'active': return 'bg-green-100 text-green-800';
      case 'optimized': return 'bg-blue-100 text-blue-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getEfficiencyIcon = (efficiency: number) => {
    if (efficiency >= 90) return <Award className="w-4 h-4 text-blue-600" />;
    if (efficiency >= 75) return <Target className="w-4 h-4 text-green-600" />;
    if (efficiency >= 60) return <Activity className="w-4 h-4 text-yellow-600" />;
    return <AlertTriangle className="w-4 h-4 text-red-600" />;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Productivity Dashboard</h1>
          <p className="text-muted-foreground">Monitor and optimize efficiency across all operations</p>
        </div>
        <div className="flex space-x-2">
          <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
            <SelectTrigger className="w-32" data-testid="select-period">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="day">Today</SelectItem>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="quarter">This Quarter</SelectItem>
            </SelectContent>
          </Select>
          <Select value={selectedRole} onValueChange={setSelectedRole}>
            <SelectTrigger className="w-40" data-testid="select-role">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="super-admin">Super Admin</SelectItem>
              <SelectItem value="franchise-admin">Franchise Admin</SelectItem>
              <SelectItem value="district-manager">District Manager</SelectItem>
              <SelectItem value="branch-manager">Branch Manager</SelectItem>
              <SelectItem value="care-coordinator">Care Coordinator</SelectItem>
              <SelectItem value="nurse">Nurse</SelectItem>
              <SelectItem value="carer">Carer</SelectItem>
              <SelectItem value="admin-staff">Admin Staff</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="efficiency" data-testid="tab-efficiency">Task Efficiency</TabsTrigger>
          <TabsTrigger value="workflows" data-testid="tab-workflows">Workflow Optimization</TabsTrigger>
          <TabsTrigger value="time-analytics" data-testid="tab-time">Time Analytics</TabsTrigger>
          <TabsTrigger value="automation" data-testid="tab-automation">Automation</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
            <Card data-testid="card-productivity-score">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Overall Productivity</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">87.5%</div>
                <p className="text-xs text-muted-foreground">+2.1% from last period</p>
                <Progress value={87.5} className="mt-2" />
              </CardContent>
            </Card>
            
            <Card data-testid="card-efficiency-score">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Efficiency Score</CardTitle>
                <Target className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">92.3%</div>
                <p className="text-xs text-muted-foreground">+5.2% from target</p>
                <Progress value={92.3} className="mt-2" />
              </CardContent>
            </Card>
            
            <Card data-testid="card-time-saved">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Time Saved</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">2.4h</div>
                <p className="text-xs text-muted-foreground">Per day through automation</p>
              </CardContent>
            </Card>
            
            <Card data-testid="card-active-workflows">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Active Optimizations</CardTitle>
                <Zap className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">12</div>
                <p className="text-xs text-muted-foreground">Workflow optimizations running</p>
              </CardContent>
            </Card>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <Card data-testid="card-productivity-metrics">
              <CardHeader>
                <CardTitle>Key Productivity Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                {metricsLoading ? (
                  <div className="text-center py-4 text-muted-foreground">Loading metrics...</div>
                ) : (
                  <div className="space-y-4">
                    {(productivityMetrics as ProductivityMetric[]).map((metric) => (
                      <div key={metric.id} className="flex items-center justify-between" data-testid={`metric-${metric.id}`}>
                        <div>
                          <div className="font-medium">{metric.name}</div>
                          <div className="text-sm text-muted-foreground">
                            Target: {metric.target}{metric.unit}
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="font-bold">{metric.value}{metric.unit}</div>
                          <Badge className={getStatusColor(metric.status)}>{metric.status}</Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card data-testid="card-quick-actions">
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button className="w-full justify-start" variant="outline" data-testid="button-optimize-schedules">
                  <Calendar className="w-4 h-4 mr-2" />
                  Optimize Staff Schedules
                </Button>
                <Button className="w-full justify-start" variant="outline" data-testid="button-automate-tasks">
                  <Zap className="w-4 h-4 mr-2" />
                  Setup Task Automation
                </Button>
                <Button className="w-full justify-start" variant="outline" data-testid="button-analyze-bottlenecks">
                  <BarChart3 className="w-4 h-4 mr-2" />
                  Analyze Bottlenecks
                </Button>
                <Button className="w-full justify-start" variant="outline" data-testid="button-efficiency-report">
                  <Target className="w-4 h-4 mr-2" />
                  Generate Efficiency Report
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="efficiency" className="space-y-4">
          <Card data-testid="card-task-efficiency">
            <CardHeader>
              <CardTitle>Task Efficiency Analysis</CardTitle>
              <p className="text-sm text-muted-foreground">Monitor completion times and identify optimization opportunities</p>
            </CardHeader>
            <CardContent>
              {tasksLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading task efficiency data...</div>
              ) : (
                <div className="space-y-4">
                  {(taskEfficiency as TaskEfficiency[]).map((task, index) => (
                    <div key={index} className="border rounded-lg p-4" data-testid={`task-efficiency-${index}`}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-medium">{task.taskType}</div>
                        {getEfficiencyIcon(task.efficiency)}
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <div className="text-muted-foreground">Avg Time</div>
                          <div className="font-medium">{task.avgCompletionTime}min</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Target</div>
                          <div className="font-medium">{task.targetTime}min</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Efficiency</div>
                          <div className="font-medium">{task.efficiency}%</div>
                        </div>
                      </div>
                      <Progress value={task.efficiency} className="mt-2" />
                      <div className="text-xs text-muted-foreground mt-1">
                        {task.completedToday} completed today
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="workflows" className="space-y-4">
          <Card data-testid="card-workflow-optimization">
            <CardHeader>
              <CardTitle>Workflow Optimization</CardTitle>
              <p className="text-sm text-muted-foreground">Automate processes and reduce manual work</p>
            </CardHeader>
            <CardContent>
              {workflowsLoading ? (
                <div className="text-center py-8 text-muted-foreground">Loading workflow data...</div>
              ) : (
                <div className="space-y-4">
                  {(workflowOptimizations as WorkflowOptimization[]).map((workflow, index) => (
                    <div key={index} className="border rounded-lg p-4" data-testid={`workflow-${index}`}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-medium">{workflow.workflowName}</div>
                        <Badge className={getStatusColor(workflow.status)}>{workflow.status}</Badge>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm mb-3">
                        <div>
                          <div className="text-muted-foreground">Automation Level</div>
                          <div className="font-medium">{workflow.automationLevel}%</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Time Saved</div>
                          <div className="font-medium">{workflow.timesSaved}h/week</div>
                        </div>
                        <div>
                          <div className="text-muted-foreground">Error Reduction</div>
                          <div className="font-medium">{workflow.errorReduction}%</div>
                        </div>
                      </div>
                      <Progress value={workflow.automationLevel} className="mb-2" />
                      {workflow.status !== 'optimized' && (
                        <Button 
                          size="sm" 
                          onClick={() => optimizeWorkflowMutation.mutate(workflow.workflowName)}
                          disabled={optimizeWorkflowMutation.isPending}
                          data-testid={`button-optimize-${index}`}
                        >
                          <Zap className="w-4 h-4 mr-1" />
                          {optimizeWorkflowMutation.isPending ? 'Optimizing...' : 'Optimize'}
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="time-analytics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card data-testid="card-time-distribution">
              <CardHeader>
                <CardTitle>Time Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                {timeLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading time analytics...</div>
                ) : (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Direct Care</span>
                        <span>{timeAnalytics.directCare || 65}%</span>
                      </div>
                      <Progress value={timeAnalytics.directCare || 65} />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Documentation</span>
                        <span>{timeAnalytics.documentation || 20}%</span>
                      </div>
                      <Progress value={timeAnalytics.documentation || 20} />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Travel Time</span>
                        <span>{timeAnalytics.travel || 10}%</span>
                      </div>
                      <Progress value={timeAnalytics.travel || 10} />
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Administrative</span>
                        <span>{timeAnalytics.admin || 5}%</span>
                      </div>
                      <Progress value={timeAnalytics.admin || 5} />
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card data-testid="card-efficiency-trends">
              <CardHeader>
                <CardTitle>Efficiency Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Weekly Efficiency</span>
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="w-4 h-4 text-green-600" />
                      <span className="text-sm font-medium">+3.2%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Task Completion Rate</span>
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="w-4 h-4 text-green-600" />
                      <span className="text-sm font-medium">+1.8%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Client Satisfaction</span>
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="w-4 h-4 text-green-600" />
                      <span className="text-sm font-medium">+2.5%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Resource Utilization</span>
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="w-4 h-4 text-blue-600" />
                      <span className="text-sm font-medium">+4.1%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="automation" className="space-y-4">
          <Card data-testid="card-automation-opportunities">
            <CardHeader>
              <CardTitle>Automation Opportunities</CardTitle>
              <p className="text-sm text-muted-foreground">Identify processes that can be automated for better efficiency</p>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-medium">Client Onboarding</div>
                    <Badge className="bg-yellow-100 text-yellow-800">Medium Priority</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">
                    Automate form filling, documentation, and initial care plan creation
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Potential time saved: 2.5h per client</span>
                    <Button size="sm" data-testid="button-automate-onboarding">
                      <Zap className="w-4 h-4 mr-1" />
                      Setup Automation
                    </Button>
                  </div>
                </div>
                
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-medium">Schedule Optimization</div>
                    <Badge className="bg-red-100 text-red-800">High Priority</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">
                    AI-powered staff scheduling based on skills, location, and availability
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Potential time saved: 8h per week</span>
                    <Button size="sm" data-testid="button-automate-scheduling">
                      <Zap className="w-4 h-4 mr-1" />
                      Setup Automation
                    </Button>
                  </div>
                </div>
                
                <div className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="font-medium">Report Generation</div>
                    <Badge className="bg-green-100 text-green-800">Low Priority</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">
                    Automatic generation of compliance and performance reports
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Potential time saved: 1.5h per week</span>
                    <Button size="sm" data-testid="button-automate-reports">
                      <Zap className="w-4 h-4 mr-1" />
                      Setup Automation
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