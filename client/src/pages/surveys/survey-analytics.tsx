import { useState } from "react";
import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { BrandedHeader } from "@/components/branded-header";
import { 
  BarChart3, TrendingUp, Users, Star, MessageSquare, Download,
  ThumbsUp, ThumbsDown, Clock, CheckCircle, AlertTriangle,
  Target, Award, Zap, Eye, ArrowUpRight, ArrowDownRight,
  PieChart, LineChart, Activity, Calendar
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import type { SurveyInstance, SurveyTemplate, SurveyAnalytics } from "@shared/schema";

interface AnalyticsData {
  instance?: SurveyInstance;
  template?: SurveyTemplate;
  analytics: SurveyAnalytics;
  questionAnalytics: Array<{
    questionId: string;
    questionText: string;
    questionType: string;
    responses: number;
    averageScore?: number;
    distribution?: { [key: string]: number };
    topAnswers?: Array<{ answer: string; count: number; percentage: number }>;
    sentiment?: { positive: number; neutral: number; negative: number };
  }>;
  trends: {
    satisfactionTrend: 'improving' | 'declining' | 'stable';
    trendPercentage: number;
    weeklyData: Array<{ week: string; score: number; responses: number }>;
  };
  insights: Array<{
    type: 'positive' | 'concern' | 'opportunity' | 'alert';
    title: string;
    description: string;
    impact: 'high' | 'medium' | 'low';
    recommendation?: string;
  }>;
}

export default function SurveyAnalytics() {
  const { instanceId } = useParams();
  const { toast } = useToast();
  const [timeRange, setTimeRange] = useState("30");
  const [segmentFilter, setSegmentFilter] = useState("all");

  // Fetch analytics data
  const { data: analyticsData, isLoading } = useQuery<AnalyticsData>({
    queryKey: ['/api/surveys/analytics', instanceId, timeRange, segmentFilter],
    queryFn: async () => {
      const params = new URLSearchParams({
        timeRange,
        segment: segmentFilter
      });
      const response = await fetch(`/api/surveys/analytics/${instanceId}?${params}`);
      const data = await response.json();
      return data.data || {};
    },
    enabled: !!instanceId
  });

  // Generate report
  const handleGenerateReport = async (type: 'satisfaction' | 'nps' | 'trends') => {
    try {
      const response = await fetch(`/api/surveys/reports/${type}?instanceId=${instanceId}&timeRange=${timeRange}`);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${type}-report-${Date.now()}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      toast({
        title: "Report generated",
        description: `${type.charAt(0).toUpperCase() + type.slice(1)} report downloaded successfully`
      });
    } catch (error) {
      toast({
        title: "Report generation failed",
        description: "Please try again",
        variant: "destructive"
      });
    }
  };

  const getInsightIcon = (type: string) => {
    switch (type) {
      case 'positive': return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'concern': return <AlertTriangle className="h-5 w-5 text-red-600" />;
      case 'opportunity': return <Target className="h-5 w-5 text-blue-600" />;
      case 'alert': return <AlertTriangle className="h-5 w-5 text-orange-600" />;
      default: return <Activity className="h-5 w-5 text-gray-600" />;
    }
  };

  const getInsightColor = (type: string) => {
    switch (type) {
      case 'positive': return 'border-green-200 bg-green-50 dark:bg-green-950';
      case 'concern': return 'border-red-200 bg-red-50 dark:bg-red-950';
      case 'opportunity': return 'border-blue-200 bg-blue-50 dark:bg-blue-950';
      case 'alert': return 'border-orange-200 bg-orange-50 dark:bg-orange-950';
      default: return 'border-gray-200 bg-gray-50 dark:bg-gray-950';
    }
  };

  const getNPSCategory = (score: number) => {
    if (score <= 6) return { label: 'Detractor', color: 'text-red-600', bgColor: 'bg-red-100 dark:bg-red-900' };
    if (score <= 8) return { label: 'Passive', color: 'text-yellow-600', bgColor: 'bg-yellow-100 dark:bg-yellow-900' };
    return { label: 'Promoter', color: 'text-green-600', bgColor: 'bg-green-100 dark:bg-green-900' };
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return <ArrowUpRight className="h-4 w-4 text-green-600" />;
      case 'declining': return <ArrowDownRight className="h-4 w-4 text-red-600" />;
      default: return <Activity className="h-4 w-4 text-gray-600" />;
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <BrandedHeader title="Survey Analytics" subtitle="Loading analytics data..." />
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

  if (!analyticsData) {
    return (
      <div className="p-6 space-y-6">
        <BrandedHeader title="Survey Analytics" subtitle="No analytics data available" />
        <Card>
          <CardContent className="p-8 text-center">
            <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <p className="text-muted-foreground">No analytics data available for this survey.</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { analytics, questionAnalytics, trends, insights } = analyticsData;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <BrandedHeader 
          title={analyticsData.instance ? 
            `Analytics: ${analyticsData.instance.name}` : 
            "Survey Analytics"
          } 
          subtitle={analyticsData.template ? 
            `Template: ${analyticsData.template.name}` :
            "Comprehensive survey performance insights"
          } 
        />
        <div className="flex items-center gap-2">
          <Link href={`/surveys/responses/${instanceId}`}>
            <Button variant="outline" data-testid="button-view-responses">
              <Eye className="h-4 w-4 mr-2" />
              View Responses
            </Button>
          </Link>
          <Button
            variant="outline"
            onClick={() => handleGenerateReport('satisfaction')}
            data-testid="button-generate-report"
          >
            <Download className="h-4 w-4 mr-2" />
            Generate Report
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

        <Select value={segmentFilter} onValueChange={setSegmentFilter}>
          <SelectTrigger className="w-[180px]" data-testid="select-segment-filter">
            <SelectValue placeholder="Segment" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Respondents</SelectItem>
            <SelectItem value="client">Clients</SelectItem>
            <SelectItem value="family">Family Members</SelectItem>
            <SelectItem value="stakeholder">Stakeholders</SelectItem>
            <SelectItem value="staff">Staff</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card data-testid="card-response-rate">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Response Rate</p>
                <p className="text-3xl font-bold" data-testid="text-response-rate">
                  {Number(analytics.responseRate || 0).toFixed(1)}%
                </p>
                <div className="flex items-center gap-1 mt-1">
                  {getTrendIcon(trends.satisfactionTrend)}
                  <span className="text-xs text-muted-foreground">
                    {trends.trendPercentage > 0 ? '+' : ''}{trends.trendPercentage}% vs last period
                  </span>
                </div>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
            <Progress 
              value={Number(analytics.responseRate || 0)} 
              className="mt-3 h-2" 
              data-testid="progress-response-rate"
            />
          </CardContent>
        </Card>

        <Card data-testid="card-satisfaction-score">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Satisfaction</p>
                <p className="text-3xl font-bold" data-testid="text-satisfaction-score">
                  {Number(analytics.overallSatisfactionAvg || 0).toFixed(1) || 'N/A'}
                </p>
                <div className="flex items-center gap-1 mt-1">
                  <Star className="h-3 w-3 text-yellow-500" />
                  <span className="text-xs text-muted-foreground">out of 5.0</span>
                </div>
              </div>
              <Star className="h-8 w-8 text-yellow-600" />
            </div>
            <Progress 
              value={Number(analytics.overallSatisfactionAvg || 0) * 20} 
              className="mt-3 h-2" 
              data-testid="progress-satisfaction-score"
            />
          </CardContent>
        </Card>

        <Card data-testid="card-nps-score">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">NPS Score</p>
                <p className="text-3xl font-bold" data-testid="text-nps-score">
                  {Number(analytics.npsScore || 0).toFixed(0) || 'N/A'}
                </p>
                <div className="flex items-center gap-1 mt-1">
                  <Target className="h-3 w-3 text-purple-500" />
                  <span className="text-xs text-muted-foreground">Net Promoter Score</span>
                </div>
              </div>
              <BarChart3 className="h-8 w-8 text-purple-600" />
            </div>
            <div className="mt-3 flex gap-1">
              {analytics.npsDistribution && (
                <>
                  <div className="flex-1 bg-red-200 h-2 rounded-l" style={{
                    width: `${(analytics.npsDistribution.detractors / (analytics.npsDistribution.detractors + analytics.npsDistribution.passives + analytics.npsDistribution.promoters)) * 100}%`
                  }}></div>
                  <div className="flex-1 bg-yellow-200 h-2" style={{
                    width: `${(analytics.npsDistribution.passives / (analytics.npsDistribution.detractors + analytics.npsDistribution.passives + analytics.npsDistribution.promoters)) * 100}%`
                  }}></div>
                  <div className="flex-1 bg-green-200 h-2 rounded-r" style={{
                    width: `${(analytics.npsDistribution.promoters / (analytics.npsDistribution.detractors + analytics.npsDistribution.passives + analytics.npsDistribution.promoters)) * 100}%`
                  }}></div>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-completion-rate">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Completion Rate</p>
                <p className="text-3xl font-bold" data-testid="text-completion-rate">
                  {Number(analytics.completionRate || 0).toFixed(1)}%
                </p>
                <div className="flex items-center gap-1 mt-1">
                  <Clock className="h-3 w-3 text-green-500" />
                  <span className="text-xs text-muted-foreground">
                    Avg: {Math.round((analytics.averageCompletionTime || 0) / 60)}min
                  </span>
                </div>
              </div>
              <CheckCircle className="h-8 w-8 text-green-600" />
            </div>
            <Progress 
              value={Number(analytics.completionRate || 0)} 
              className="mt-3 h-2" 
              data-testid="progress-completion-rate"
            />
          </CardContent>
        </Card>
      </div>

      {/* Main Analytics */}
      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="questions" data-testid="tab-questions">Question Analysis</TabsTrigger>
          <TabsTrigger value="segments" data-testid="tab-segments">Segments</TabsTrigger>
          <TabsTrigger value="insights" data-testid="tab-insights">Insights</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          {/* NPS Breakdown */}
          {analytics.npsDistribution && (
            <Card data-testid="card-nps-breakdown">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Net Promoter Score Breakdown
                </CardTitle>
                <CardDescription>
                  Distribution of respondents across NPS categories
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center p-4 border rounded-lg bg-red-50 dark:bg-red-950">
                    <div className="text-2xl font-bold text-red-600">{analytics.npsDistribution.detractors}</div>
                    <div className="text-sm text-red-700 dark:text-red-300">Detractors (0-6)</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {((analytics.npsDistribution.detractors / (analytics.npsDistribution.detractors + analytics.npsDistribution.passives + analytics.npsDistribution.promoters)) * 100).toFixed(1)}%
                    </div>
                  </div>
                  <div className="text-center p-4 border rounded-lg bg-yellow-50 dark:bg-yellow-950">
                    <div className="text-2xl font-bold text-yellow-600">{analytics.npsDistribution.passives}</div>
                    <div className="text-sm text-yellow-700 dark:text-yellow-300">Passives (7-8)</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {((analytics.npsDistribution.passives / (analytics.npsDistribution.detractors + analytics.npsDistribution.passives + analytics.npsDistribution.promoters)) * 100).toFixed(1)}%
                    </div>
                  </div>
                  <div className="text-center p-4 border rounded-lg bg-green-50 dark:bg-green-950">
                    <div className="text-2xl font-bold text-green-600">{analytics.npsDistribution.promoters}</div>
                    <div className="text-sm text-green-700 dark:text-green-300">Promoters (9-10)</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {((analytics.npsDistribution.promoters / (analytics.npsDistribution.detractors + analytics.npsDistribution.passives + analytics.npsDistribution.promoters)) * 100).toFixed(1)}%
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Sentiment Analysis */}
          {analytics.sentimentAnalysis && (
            <Card data-testid="card-sentiment-analysis">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MessageSquare className="h-5 w-5" />
                  Sentiment Analysis
                </CardTitle>
                <CardDescription>
                  Analysis of text responses and overall sentiment
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <ThumbsUp className="h-5 w-5 text-green-600" />
                      <div>
                        <div className="font-medium">Positive</div>
                        <div className="text-sm text-muted-foreground">
                          {analytics.sentimentAnalysis.positive} responses
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-green-600">
                        {((analytics.sentimentAnalysis.positive / (analytics.sentimentAnalysis.positive + analytics.sentimentAnalysis.neutral + analytics.sentimentAnalysis.negative)) * 100).toFixed(0)}%
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <Activity className="h-5 w-5 text-gray-600" />
                      <div>
                        <div className="font-medium">Neutral</div>
                        <div className="text-sm text-muted-foreground">
                          {analytics.sentimentAnalysis.neutral} responses
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-gray-600">
                        {((analytics.sentimentAnalysis.neutral / (analytics.sentimentAnalysis.positive + analytics.sentimentAnalysis.neutral + analytics.sentimentAnalysis.negative)) * 100).toFixed(0)}%
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-3">
                      <ThumbsDown className="h-5 w-5 text-red-600" />
                      <div>
                        <div className="font-medium">Negative</div>
                        <div className="text-sm text-muted-foreground">
                          {analytics.sentimentAnalysis.negative} responses
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-red-600">
                        {((analytics.sentimentAnalysis.negative / (analytics.sentimentAnalysis.positive + analytics.sentimentAnalysis.neutral + analytics.sentimentAnalysis.negative)) * 100).toFixed(0)}%
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="questions" className="space-y-6">
          {questionAnalytics.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No question analytics available</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {questionAnalytics.map((qa, index) => (
                <Card key={qa.questionId} data-testid={`question-analytics-${index}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-lg" data-testid={`question-text-${index}`}>
                          {qa.questionText}
                        </CardTitle>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge variant="outline">{qa.questionType}</Badge>
                          <span className="text-sm text-muted-foreground">
                            {qa.responses} responses
                          </span>
                        </div>
                      </div>
                      {qa.averageScore && (
                        <div className="text-right">
                          <div className="text-2xl font-bold">{qa.averageScore.toFixed(1)}</div>
                          <div className="text-sm text-muted-foreground">Avg Score</div>
                        </div>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    {qa.topAnswers && (
                      <div className="space-y-2">
                        <h4 className="font-medium">Top Responses:</h4>
                        {qa.topAnswers.slice(0, 3).map((answer, i) => (
                          <div key={i} className="flex items-center justify-between p-2 bg-muted rounded">
                            <span className="text-sm">{answer.answer}</span>
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium">{answer.count}</span>
                              <span className="text-xs text-muted-foreground">
                                ({answer.percentage.toFixed(1)}%)
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="segments" className="space-y-6">
          {analytics.segmentAnalysis && analytics.segmentAnalysis.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {analytics.segmentAnalysis.map((segment, index) => (
                <Card key={index} data-testid={`segment-${index}`}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Users className="h-5 w-5" />
                      {segment.segmentValue}
                    </CardTitle>
                    <CardDescription>
                      {segment.responseCount} responses
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <div className="text-sm text-muted-foreground">Avg Satisfaction</div>
                        <div className="text-2xl font-bold">{segment.averageSatisfaction.toFixed(1)}</div>
                      </div>
                      <div>
                        <div className="text-sm text-muted-foreground">NPS Score</div>
                        <div className="text-2xl font-bold">{segment.npsScore.toFixed(0)}</div>
                      </div>
                    </div>
                    {segment.keyInsights && segment.keyInsights.length > 0 && (
                      <div>
                        <div className="text-sm font-medium mb-2">Key Insights:</div>
                        <ul className="text-sm text-muted-foreground space-y-1">
                          {segment.keyInsights.map((insight, i) => (
                            <li key={i}>• {insight}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No segment analysis available</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="insights" className="space-y-6">
          {insights && insights.length > 0 ? (
            <div className="space-y-4">
              {insights.map((insight, index) => (
                <Card key={index} className={getInsightColor(insight.type)} data-testid={`insight-${index}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start gap-4">
                      {getInsightIcon(insight.type)}
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-medium">{insight.title}</h4>
                          <Badge variant={insight.impact === 'high' ? 'destructive' : insight.impact === 'medium' ? 'default' : 'secondary'}>
                            {insight.impact} impact
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">
                          {insight.description}
                        </p>
                        {insight.recommendation && (
                          <div className="p-3 bg-background/50 rounded border">
                            <p className="text-sm">
                              <strong>Recommendation:</strong> {insight.recommendation}
                            </p>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <Zap className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No insights available yet</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Insights will be generated as more responses are collected
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}