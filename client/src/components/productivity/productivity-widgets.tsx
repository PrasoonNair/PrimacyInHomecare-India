import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, 
  Target, 
  Clock, 
  Zap, 
  Users, 
  CheckCircle,
  ArrowUp,
  ArrowDown,
  AlertTriangle,
  Activity
} from "lucide-react";

interface ProductivityWidgetProps {
  roleId?: string;
  userId?: string;
  variant?: 'compact' | 'detailed';
}

export function TaskEfficiencyWidget({ roleId, userId, variant = 'compact' }: ProductivityWidgetProps) {
  const { data: efficiency = [], isLoading } = useQuery({
    queryKey: ['/api/productivity/task-efficiency', roleId, userId],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/productivity/task-efficiency?roleId=${roleId}&userId=${userId}`);
      return response.json();
    }
  });

  if (isLoading) {
    return (
      <Card data-testid="task-efficiency-widget">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Target className="w-4 h-4" />
            <span>Task Efficiency</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4 text-muted-foreground">Loading...</div>
        </CardContent>
      </Card>
    );
  }

  const avgEfficiency = efficiency.length > 0 
    ? efficiency.reduce((sum: number, task: any) => sum + task.efficiency, 0) / efficiency.length 
    : 0;

  return (
    <Card data-testid="task-efficiency-widget">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Target className="w-4 h-4" />
          <span>Task Efficiency</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold">{avgEfficiency.toFixed(1)}%</span>
            <Badge className={avgEfficiency >= 85 ? "bg-green-100 text-green-800" : "bg-yellow-100 text-yellow-800"}>
              {avgEfficiency >= 85 ? "Excellent" : "Good"}
            </Badge>
          </div>
          <Progress value={avgEfficiency} className="w-full" />
          
          {variant === 'detailed' && (
            <div className="space-y-2">
              {efficiency.slice(0, 3).map((task: any, index: number) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <span className="truncate">{task.taskType}</span>
                  <span className="font-medium">{task.efficiency}%</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function AutomationOpportunitiesWidget({ roleId, userId, variant = 'compact' }: ProductivityWidgetProps) {
  const { data: opportunities = [], isLoading } = useQuery({
    queryKey: ['/api/productivity/recommendations', roleId, userId],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/productivity/recommendations?roleId=${roleId}&userId=${userId}`);
      return response.json();
    }
  });

  if (isLoading) {
    return (
      <Card data-testid="automation-opportunities-widget">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Zap className="w-4 h-4" />
            <span>Automation Opportunities</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4 text-muted-foreground">Loading...</div>
        </CardContent>
      </Card>
    );
  }

  const highImpact = opportunities.filter((opp: any) => opp.impact === 'high').length;

  return (
    <Card data-testid="automation-opportunities-widget">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Zap className="w-4 h-4" />
          <span>Automation Opportunities</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold">{opportunities.length}</span>
            <Badge className="bg-blue-100 text-blue-800">
              {highImpact} High Impact
            </Badge>
          </div>
          
          {variant === 'detailed' && opportunities.length > 0 && (
            <div className="space-y-3">
              {opportunities.slice(0, 2).map((opp: any, index: number) => (
                <div key={index} className="border rounded-lg p-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-medium text-sm">{opp.title}</span>
                    <Badge className={`text-xs ${
                      opp.impact === 'high' ? 'bg-red-100 text-red-800' :
                      opp.impact === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                      'bg-green-100 text-green-800'
                    }`}>
                      {opp.impact}
                    </Badge>
                  </div>
                  <p className="text-xs text-muted-foreground mb-2">{opp.description}</p>
                  <div className="text-xs font-medium text-blue-600">
                    Saves: {opp.estimatedSaving}
                  </div>
                </div>
              ))}
              <Button size="sm" variant="outline" className="w-full">
                View All Opportunities
              </Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function TimeAnalyticsWidget({ roleId, userId, variant = 'compact' }: ProductivityWidgetProps) {
  const { data: timeData = {}, isLoading } = useQuery({
    queryKey: ['/api/productivity/time-analytics', roleId, userId],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/productivity/time-analytics?roleId=${roleId}&userId=${userId}`);
      return response.json();
    }
  });

  if (isLoading) {
    return (
      <Card data-testid="time-analytics-widget">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Clock className="w-4 h-4" />
            <span>Time Analytics</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4 text-muted-foreground">Loading...</div>
        </CardContent>
      </Card>
    );
  }

  const productiveTime = timeData.breakdown?.productive || 85;
  const trend = timeData.trends?.efficiency || 3.2;

  return (
    <Card data-testid="time-analytics-widget">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Clock className="w-4 h-4" />
          <span>Time Analytics</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-2xl font-bold">{productiveTime}%</span>
            <div className="flex items-center space-x-1 text-sm">
              {trend > 0 ? (
                <ArrowUp className="w-4 h-4 text-green-600" />
              ) : (
                <ArrowDown className="w-4 h-4 text-red-600" />
              )}
              <span className={trend > 0 ? "text-green-600" : "text-red-600"}>
                {Math.abs(trend)}%
              </span>
            </div>
          </div>
          <Progress value={productiveTime} className="w-full" />
          
          {variant === 'detailed' && (
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Direct Care</span>
                <span>{timeData.directCare || 65}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Documentation</span>
                <span>{timeData.documentation || 20}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Travel</span>
                <span>{timeData.travel || 10}%</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Admin</span>
                <span>{timeData.admin || 5}%</span>
              </div>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function WorkflowOptimizationWidget({ roleId, userId, variant = 'compact' }: ProductivityWidgetProps) {
  const { data: workflows = [], isLoading } = useQuery({
    queryKey: ['/api/productivity/workflow-optimizations', roleId, userId],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/productivity/workflow-optimizations?roleId=${roleId}&userId=${userId}`);
      return response.json();
    }
  });

  if (isLoading) {
    return (
      <Card data-testid="workflow-optimization-widget">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Activity className="w-4 h-4" />
            <span>Workflow Optimization</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4 text-muted-foreground">Loading...</div>
        </CardContent>
      </Card>
    );
  }

  const activeOptimizations = workflows.filter((w: any) => w.status === 'active').length;
  const totalTimeSaved = workflows.reduce((sum: number, w: any) => sum + (w.timesSaved || 0), 0);

  return (
    <Card data-testid="workflow-optimization-widget">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <Activity className="w-4 h-4" />
          <span>Workflow Optimization</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <div className="text-2xl font-bold">{activeOptimizations}</div>
              <div className="text-xs text-muted-foreground">Active</div>
            </div>
            <div>
              <div className="text-2xl font-bold">{totalTimeSaved.toFixed(1)}h</div>
              <div className="text-xs text-muted-foreground">Saved/Week</div>
            </div>
          </div>
          
          {variant === 'detailed' && workflows.length > 0 && (
            <div className="space-y-2">
              {workflows.slice(0, 3).map((workflow: any, index: number) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <span className="truncate">{workflow.workflowName}</span>
                  <Badge className={
                    workflow.status === 'optimized' ? "bg-green-100 text-green-800" :
                    workflow.status === 'active' ? "bg-blue-100 text-blue-800" :
                    "bg-yellow-100 text-yellow-800"
                  }>
                    {workflow.status}
                  </Badge>
                </div>
              ))}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

export function ProductivityScoreWidget({ roleId, userId, variant = 'compact' }: ProductivityWidgetProps) {
  const { data: metrics = [], isLoading } = useQuery({
    queryKey: ['/api/productivity/metrics', roleId, userId],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/productivity/metrics?roleId=${roleId}&userId=${userId}`);
      return response.json();
    }
  });

  if (isLoading) {
    return (
      <Card data-testid="productivity-score-widget">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <TrendingUp className="w-4 h-4" />
            <span>Productivity Score</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-center py-4 text-muted-foreground">Loading...</div>
        </CardContent>
      </Card>
    );
  }

  const avgScore = metrics.length > 0 
    ? metrics.reduce((sum: number, metric: any) => sum + (metric.value / metric.target * 100), 0) / metrics.length 
    : 87.5;

  const getScoreColor = (score: number) => {
    if (score >= 90) return "text-green-600";
    if (score >= 75) return "text-blue-600";
    if (score >= 60) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreIcon = (score: number) => {
    if (score >= 90) return <CheckCircle className="w-4 h-4 text-green-600" />;
    if (score >= 75) return <Target className="w-4 h-4 text-blue-600" />;
    if (score >= 60) return <TrendingUp className="w-4 h-4 text-yellow-600" />;
    return <AlertTriangle className="w-4 h-4 text-red-600" />;
  };

  return (
    <Card data-testid="productivity-score-widget">
      <CardHeader>
        <CardTitle className="flex items-center space-x-2">
          <TrendingUp className="w-4 h-4" />
          <span>Productivity Score</span>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className={`text-3xl font-bold ${getScoreColor(avgScore)}`}>
              {avgScore.toFixed(1)}
            </span>
            {getScoreIcon(avgScore)}
          </div>
          <Progress value={avgScore} className="w-full" />
          
          {variant === 'detailed' && metrics.length > 0 && (
            <div className="space-y-2">
              {metrics.slice(0, 3).map((metric: any, index: number) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <span className="truncate">{metric.name}</span>
                  <span className="font-medium">
                    {((metric.value / metric.target) * 100).toFixed(0)}%
                  </span>
                </div>
              ))}
            </div>
          )}
          
          <div className="text-xs text-muted-foreground text-center">
            Based on {metrics.length} key metrics
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Composite widget that shows multiple productivity metrics
export function ProductivityOverviewWidget({ roleId, userId }: ProductivityWidgetProps) {
  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3" data-testid="productivity-overview-widget">
      <ProductivityScoreWidget roleId={roleId} userId={userId} variant="compact" />
      <TaskEfficiencyWidget roleId={roleId} userId={userId} variant="compact" />
      <TimeAnalyticsWidget roleId={roleId} userId={userId} variant="compact" />
      <WorkflowOptimizationWidget roleId={roleId} userId={userId} variant="compact" />
      <AutomationOpportunitiesWidget roleId={roleId} userId={userId} variant="compact" />
    </div>
  );
}