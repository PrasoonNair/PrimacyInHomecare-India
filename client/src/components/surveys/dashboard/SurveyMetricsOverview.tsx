import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Users, Calendar, Star, Target, TrendingUp, TrendingDown, 
  CheckCircle, Clock, BarChart3, Activity, ArrowUpRight, ArrowDownRight
} from "lucide-react";

interface OverviewData {
  totalSurveys: number;
  activeSurveys: number;
  totalResponses: number;
  overallSatisfaction: number;
  npsScore: number;
  responseRate: number;
  completionRate: number;
  avgCompletionTime: number;
}

interface TrendsData {
  satisfactionTrend: 'improving' | 'declining' | 'stable';
  trendPercentage: number;
  weeklyData: Array<{
    week: string;
    satisfaction: number;
    responses: number;
    nps: number;
  }>;
}

interface SurveyMetricsOverviewProps {
  data: OverviewData;
  trends: TrendsData;
}

export function SurveyMetricsOverview({ data, trends }: SurveyMetricsOverviewProps) {
  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'declining': return <TrendingDown className="h-4 w-4 text-red-600" />;
      default: return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  const getTrendColor = (trend: string) => {
    switch (trend) {
      case 'improving': return 'text-green-600';
      case 'declining': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getNPSCategory = (score: number) => {
    if (score >= 50) return { label: 'Excellent', color: 'bg-green-100 text-green-800' };
    if (score >= 30) return { label: 'Good', color: 'bg-blue-100 text-blue-800' };
    if (score >= 0) return { label: 'Fair', color: 'bg-yellow-100 text-yellow-800' };
    return { label: 'Poor', color: 'bg-red-100 text-red-800' };
  };

  const npsCategory = getNPSCategory(data.npsScore);

  const metricsData = [
    {
      title: "Total Surveys",
      value: data.totalSurveys.toString(),
      subValue: `${data.activeSurveys} active`,
      icon: BarChart3,
      iconBg: "bg-blue-50",
      iconColor: "text-blue-600",
      trend: null,
      testId: "metric-total-surveys"
    },
    {
      title: "Overall Satisfaction",
      value: data.overallSatisfaction.toFixed(1),
      subValue: "out of 5.0",
      icon: Star,
      iconBg: "bg-yellow-50",
      iconColor: "text-yellow-600",
      trend: {
        direction: trends.satisfactionTrend,
        percentage: trends.trendPercentage,
        icon: getTrendIcon(trends.satisfactionTrend),
        color: getTrendColor(trends.satisfactionTrend)
      },
      testId: "metric-overall-satisfaction"
    },
    {
      title: "Net Promoter Score",
      value: data.npsScore.toString(),
      subValue: npsCategory.label,
      icon: Target,
      iconBg: "bg-purple-50",
      iconColor: "text-purple-600",
      badge: npsCategory,
      testId: "metric-nps-score"
    },
    {
      title: "Response Rate",
      value: `${data.responseRate.toFixed(1)}%`,
      subValue: `${data.totalResponses} total responses`,
      icon: Users,
      iconBg: "bg-green-50",
      iconColor: "text-green-600",
      progress: data.responseRate,
      testId: "metric-response-rate"
    },
    {
      title: "Completion Rate",
      value: `${data.completionRate.toFixed(1)}%`,
      subValue: `Avg: ${data.avgCompletionTime.toFixed(1)}min`,
      icon: CheckCircle,
      iconBg: "bg-emerald-50",
      iconColor: "text-emerald-600",
      progress: data.completionRate,
      testId: "metric-completion-rate"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
      {metricsData.map((metric, index) => {
        const Icon = metric.icon;
        
        return (
          <Card key={index} className="relative overflow-hidden">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <p className="text-sm font-medium text-muted-foreground mb-1">{metric.title}</p>
                  <div className="flex items-baseline gap-2">
                    <p 
                      className="text-2xl font-bold text-foreground" 
                      data-testid={metric.testId}
                    >
                      {metric.value}
                    </p>
                    {metric.trend && (
                      <div className={`flex items-center gap-1 ${metric.trend.color}`}>
                        {metric.trend.icon}
                        <span className="text-xs font-medium">
                          {metric.trend.percentage > 0 ? '+' : ''}{metric.trend.percentage.toFixed(1)}%
                        </span>
                      </div>
                    )}
                  </div>
                  
                  <div className="mt-2 flex items-center gap-2">
                    <p className="text-xs text-muted-foreground">{metric.subValue}</p>
                    {metric.badge && (
                      <Badge className={`text-xs ${metric.badge.color}`}>
                        {metric.badge.label}
                      </Badge>
                    )}
                  </div>
                  
                  {metric.progress && (
                    <div className="mt-3">
                      <Progress 
                        value={metric.progress} 
                        className="h-2" 
                        data-testid={`progress-${metric.testId}`}
                      />
                    </div>
                  )}
                </div>
                <div className={`${metric.iconBg} ${metric.iconColor} p-3 rounded-full ml-4`}>
                  <Icon className="w-6 h-6" />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
}