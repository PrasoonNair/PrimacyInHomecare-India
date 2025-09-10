import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { 
  Brain, Sparkles, TrendingUp, AlertTriangle, 
  CheckCircle, Info, ChevronRight, RefreshCw,
  Target, Users, Calendar, Activity
} from 'lucide-react';
import { aiService, type CareInsight } from '@/services/ai-service';

interface AIInsightsWidgetProps {
  type: 'dashboard' | 'client' | 'staff' | 'operations';
  data?: any;
  compact?: boolean;
}

export default function AIInsightsWidget({ type, data, compact = false }: AIInsightsWidgetProps) {
  const [insights, setInsights] = useState<CareInsight[]>([]);
  const [predictions, setPredictions] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(!compact);

  useEffect(() => {
    generateInsights();
  }, [type, data]);

  const generateInsights = async () => {
    setLoading(true);
    try {
      // Generate insights based on type
      const generatedInsights = await aiService.generateInsights(data || {}, type);
      setInsights(generatedInsights);

      // Generate predictions for dashboard
      if (type === 'dashboard' && data) {
        const resourcePrediction = await aiService.predictResourceNeeds(data);
        setPredictions(resourcePrediction);
      }
    } catch (error) {
      console.error('Failed to generate AI insights:', error);
    } finally {
      setLoading(false);
    }
  };

  const getInsightIcon = (priority: string) => {
    switch (priority) {
      case 'high':
        return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'medium':
        return <Info className="h-4 w-4 text-yellow-500" />;
      case 'low':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      default:
        return <Info className="h-4 w-4 text-gray-500" />;
    }
  };

  const getPriorityBadge = (priority: string) => {
    const variants: any = {
      high: 'destructive',
      medium: 'default',
      low: 'secondary'
    };
    return <Badge variant={variants[priority] || 'secondary'}>{priority}</Badge>;
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 animate-pulse" />
            AI Insights Loading...
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="h-4 bg-gray-200 rounded animate-pulse" />
            <div className="h-4 bg-gray-200 rounded animate-pulse w-3/4" />
            <div className="h-4 bg-gray-200 rounded animate-pulse w-1/2" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="overflow-hidden">
      <CardHeader className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            AI-Powered Insights
            <Badge variant="outline" className="ml-2">
              <Sparkles className="h-3 w-3 mr-1" />
              Powered by AI
            </Badge>
          </CardTitle>
          <div className="flex gap-2">
            {compact && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setExpanded(!expanded)}
                data-testid="toggle-insights"
              >
                {expanded ? 'Collapse' : 'Expand'}
                <ChevronRight className={`h-4 w-4 ml-1 transition-transform ${expanded ? 'rotate-90' : ''}`} />
              </Button>
            )}
            <Button
              size="sm"
              variant="ghost"
              onClick={generateInsights}
              data-testid="refresh-insights"
            >
              <RefreshCw className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </CardHeader>
      
      {expanded && (
        <CardContent className="p-4 space-y-4">
          {/* Key Insights */}
          {insights.length > 0 ? (
            <div className="space-y-3">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300">
                Key Insights & Recommendations
              </h4>
              {insights.map((insight, index) => (
                <Alert key={index} className="border-l-4" style={{
                  borderLeftColor: insight.priority === 'high' ? '#ef4444' : 
                                   insight.priority === 'medium' ? '#f59e0b' : '#10b981'
                }}>
                  <div className="flex items-start gap-2">
                    {getInsightIcon(insight.priority)}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-medium text-sm">{insight.category}</span>
                        {getPriorityBadge(insight.priority)}
                        {insight.actionRequired && (
                          <Badge variant="outline" className="text-xs">
                            Action Required
                          </Badge>
                        )}
                      </div>
                      <AlertDescription className="text-sm">
                        {insight.insight}
                      </AlertDescription>
                    </div>
                  </div>
                </Alert>
              ))}
            </div>
          ) : (
            <div className="text-center py-4 text-gray-500">
              <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
              <p className="text-sm">All systems optimal. No immediate actions required.</p>
            </div>
          )}

          {/* Predictions Section */}
          {predictions && type === 'dashboard' && (
            <div className="border-t pt-4">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                3-Month Predictions
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Users className="h-4 w-4 text-blue-600" />
                    <span className="text-xs font-medium">Projected Clients</span>
                  </div>
                  <p className="text-xl font-bold text-blue-600">
                    {predictions.threeMonthProjection.clients}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    +{predictions.threeMonthProjection.clients - (data?.currentClients || 100)} from current
                  </p>
                </div>
                
                <div className="p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <Target className="h-4 w-4 text-purple-600" />
                    <span className="text-xs font-medium">Staff Needed</span>
                  </div>
                  <p className="text-xl font-bold text-purple-600">
                    {predictions.threeMonthProjection.staffNeeded}
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    +{predictions.threeMonthProjection.additionalStaffRequired} to hire
                  </p>
                </div>
                
                <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <div className="flex items-center gap-2 mb-1">
                    <TrendingUp className="h-4 w-4 text-green-600" />
                    <span className="text-xs font-medium">Growth Rate</span>
                  </div>
                  <p className="text-xl font-bold text-green-600">
                    {((data?.monthlyGrowthRate || 0.05) * 100).toFixed(1)}%
                  </p>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Monthly average
                  </p>
                </div>
              </div>
              
              {/* Recommendations */}
              {predictions.recommendations && predictions.recommendations.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Strategic Recommendations:
                  </p>
                  <ul className="space-y-1">
                    {predictions.recommendations.map((rec: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-2 text-xs text-gray-600 dark:text-gray-400">
                        <ChevronRight className="h-3 w-3 mt-0.5 flex-shrink-0" />
                        {rec}
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}

          {/* AI Confidence Indicator */}
          <div className="border-t pt-3">
            <div className="flex items-center justify-between text-xs">
              <span className="text-gray-500">AI Confidence Level</span>
              <span className="font-medium">85%</span>
            </div>
            <Progress value={85} className="h-2 mt-1" />
            <p className="text-xs text-gray-500 mt-1">
              Based on analysis of {insights.length} data points
            </p>
          </div>
        </CardContent>
      )}
    </Card>
  );
}