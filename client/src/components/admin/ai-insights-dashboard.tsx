import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AlertTriangle, Brain, Clock, TrendingUp, CheckCircle, AlertCircle, Lightbulb } from 'lucide-react';
// Simple loading component
const LoadingSpinner = () => (
  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gray-900 dark:border-gray-100" />
);
// import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

interface HealthcareInsight {
  id: string;
  type: 'trend' | 'prediction' | 'recommendation' | 'alert' | 'summary';
  title: string;
  description: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  confidence: number;
  actionItems: string[];
  metrics?: Record<string, number>;
  generatedAt: string;
}

interface InsightsResponse {
  success: boolean;
  insights: HealthcareInsight[];
  metadata: {
    timeframe: string;
    focusArea: string;
    district?: string;
    generatedAt: string;
    totalInsights: number;
  };
}

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'critical': return 'destructive';
    case 'high': return 'destructive';
    case 'medium': return 'secondary';
    case 'low': return 'outline';
    default: return 'outline';
  }
};

const getTypeIcon = (type: string) => {
  switch (type) {
    case 'alert': return <AlertTriangle className="h-4 w-4" />;
    case 'trend': return <TrendingUp className="h-4 w-4" />;
    case 'recommendation': return <Lightbulb className="h-4 w-4" />;
    case 'prediction': return <Brain className="h-4 w-4" />;
    case 'summary': return <CheckCircle className="h-4 w-4" />;
    default: return <AlertCircle className="h-4 w-4" />;
  }
};

export function AIInsightsDashboard() {
  const [timeframe, setTimeframe] = useState<'day' | 'week' | 'month'>('week');
  const [focusArea, setFocusArea] = useState<'operations' | 'clients' | 'staff' | 'all'>('all');

  const { data: insights, isLoading, error, refetch } = useQuery<InsightsResponse>({
    queryKey: ['/api/admin/insights', timeframe, focusArea],
    queryFn: async () => {
      const params = new URLSearchParams({ timeframe, focusArea });
      const response = await fetch(`/api/admin/insights?${params}`);
      if (!response.ok) {
        throw new Error('Failed to fetch insights');
      }
      return response.json();
    }
  });

  const { data: summary } = useQuery({
    queryKey: ['/api/admin/insights/summary'],
    queryFn: async () => {
      const response = await fetch('/api/admin/insights/summary');
      if (!response.ok) {
        throw new Error('Failed to fetch insights summary');
      }
      return response.json();
    }
  });

  const handleRefreshInsights = () => {
    refetch();
  };

  if (error) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-destructive">
            <AlertTriangle className="h-4 w-4" />
            <span>Error Loading AI Insights</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            Failed to load healthcare insights. Please try again or contact support if the problem persists.
          </p>
        </CardContent>
      </Card>
    );
  }

  const criticalInsights = insights?.insights.filter(i => i.priority === 'critical') || [];
  const highPriorityInsights = insights?.insights.filter(i => i.priority === 'high') || [];
  const recommendations = insights?.insights.filter(i => i.type === 'recommendation') || [];
  const alerts = insights?.insights.filter(i => i.type === 'alert') || [];

  return (
    <div className="space-y-6" data-testid="ai-insights-dashboard">
      {/* Header Section */}
      <div className="flex flex-col space-y-4 md:flex-row md:items-center md:justify-between md:space-y-0">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">AI-Powered Healthcare Insights</h2>
          <p className="text-muted-foreground">
            Intelligent analytics and recommendations for optimal care management
          </p>
        </div>
        <div className="flex items-center space-x-4">
          <Select value={timeframe} onValueChange={(value) => setTimeframe(value as typeof timeframe)}>
            <SelectTrigger className="w-32" data-testid="select-timeframe">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="day">24 Hours</SelectItem>
              <SelectItem value="week">7 Days</SelectItem>
              <SelectItem value="month">30 Days</SelectItem>
            </SelectContent>
          </Select>
          <Select value={focusArea} onValueChange={(value) => setFocusArea(value as typeof focusArea)}>
            <SelectTrigger className="w-40" data-testid="select-focus-area">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Areas</SelectItem>
              <SelectItem value="operations">Operations</SelectItem>
              <SelectItem value="clients">Client Care</SelectItem>
              <SelectItem value="staff">Staff Management</SelectItem>
            </SelectContent>
          </Select>
          <Button onClick={handleRefreshInsights} variant="outline" data-testid="button-refresh-insights">
            <Clock className="h-4 w-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Insights</CardTitle>
            <Brain className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="total-insights">
              {isLoading ? '...' : insights?.metadata.totalInsights || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              Generated {timeframe === 'day' ? 'today' : `this ${timeframe}`}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-destructive" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive" data-testid="critical-alerts">
              {isLoading ? '...' : criticalInsights.length}
            </div>
            <p className="text-xs text-muted-foreground">
              Requiring immediate attention
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recommendations</CardTitle>
            <Lightbulb className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600" data-testid="recommendations-count">
              {isLoading ? '...' : recommendations.length}
            </div>
            <p className="text-xs text-muted-foreground">
              Actionable improvements identified
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">AI Status</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600" data-testid="ai-status">
              {summary?.aiEnabled ? 'Active' : 'Basic'}
            </div>
            <p className="text-xs text-muted-foreground">
              {summary?.aiEnabled ? 'OpenAI Enhanced' : 'Rule-based Analytics'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Tabs defaultValue="all" className="space-y-4">
        <TabsList>
          <TabsTrigger value="all" data-testid="tab-all-insights">All Insights</TabsTrigger>
          <TabsTrigger value="critical" data-testid="tab-critical">Critical ({criticalInsights.length})</TabsTrigger>
          <TabsTrigger value="recommendations" data-testid="tab-recommendations">Recommendations ({recommendations.length})</TabsTrigger>
          <TabsTrigger value="alerts" data-testid="tab-alerts">Alerts ({alerts.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center h-32">
              <LoadingSpinner />
            </div>
          ) : (
            <div className="grid gap-4">
              {insights?.insights.map((insight) => (
                <InsightCard key={insight.id} insight={insight} />
              ))}
              {insights?.insights.length === 0 && (
                <Card>
                  <CardContent className="flex items-center justify-center h-32">
                    <p className="text-muted-foreground">No insights available for the selected criteria.</p>
                  </CardContent>
                </Card>
              )}
            </div>
          )}
        </TabsContent>

        <TabsContent value="critical" className="space-y-4">
          <div className="grid gap-4">
            {criticalInsights.map((insight) => (
              <InsightCard key={insight.id} insight={insight} />
            ))}
            {criticalInsights.length === 0 && (
              <Card>
                <CardContent className="flex items-center justify-center h-32">
                  <p className="text-muted-foreground">No critical insights found.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="recommendations" className="space-y-4">
          <div className="grid gap-4">
            {recommendations.map((insight) => (
              <InsightCard key={insight.id} insight={insight} />
            ))}
            {recommendations.length === 0 && (
              <Card>
                <CardContent className="flex items-center justify-center h-32">
                  <p className="text-muted-foreground">No recommendations available.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="alerts" className="space-y-4">
          <div className="grid gap-4">
            {alerts.map((insight) => (
              <InsightCard key={insight.id} insight={insight} />
            ))}
            {alerts.length === 0 && (
              <Card>
                <CardContent className="flex items-center justify-center h-32">
                  <p className="text-muted-foreground">No alerts found.</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

function InsightCard({ insight }: { insight: HealthcareInsight }) {
  return (
    <Card className="hover:shadow-md transition-shadow" data-testid={`insight-card-${insight.id}`}>
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex items-center space-x-2">
            {getTypeIcon(insight.type)}
            <div>
              <CardTitle className="text-lg">{insight.title}</CardTitle>
              <CardDescription className="mt-1">
                Confidence: {Math.round(insight.confidence * 100)}% • Generated {new Date(insight.generatedAt).toLocaleTimeString()}
              </CardDescription>
            </div>
          </div>
          <Badge variant={getPriorityColor(insight.priority)} data-testid={`priority-${insight.priority}`}>
            {insight.priority.toUpperCase()}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm leading-relaxed">{insight.description}</p>

        {insight.actionItems && insight.actionItems.length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-2">Recommended Actions:</h4>
            <ul className="text-sm space-y-1" data-testid="action-items">
              {insight.actionItems.map((action, index) => (
                <li key={index} className="flex items-start space-x-2">
                  <span className="text-muted-foreground">•</span>
                  <span>{action}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {insight.metrics && Object.keys(insight.metrics).length > 0 && (
          <div>
            <h4 className="text-sm font-medium mb-2">Key Metrics:</h4>
            <div className="grid grid-cols-2 gap-4 text-sm" data-testid="insight-metrics">
              {Object.entries(insight.metrics).map(([key, value]) => (
                <div key={key} className="flex justify-between">
                  <span className="text-muted-foreground">{key.replace(/([A-Z])/g, ' $1').toLowerCase()}:</span>
                  <span className="font-medium">{typeof value === 'number' ? value.toLocaleString() : value}</span>
                </div>
              ))}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}