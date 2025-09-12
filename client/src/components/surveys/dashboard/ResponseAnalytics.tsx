import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  PieChart, Pie, Cell, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { 
  Users, Clock, CheckCircle, AlertCircle, 
  TrendingUp, Calendar, MapPin, UserCheck 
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

interface PerformanceData {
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
}

interface ResponseAnalyticsProps {
  data: OverviewData;
  performance: PerformanceData;
}

export function ResponseAnalytics({ data, performance }: ResponseAnalyticsProps) {
  // Response distribution data
  const responseDistribution = [
    { name: 'Completed', value: data.completionRate, count: Math.floor(data.totalResponses * (data.completionRate / 100)), color: '#10b981' },
    { name: 'Partial', value: 100 - data.completionRate - 5, count: Math.floor(data.totalResponses * 0.05), color: '#f59e0b' },
    { name: 'Abandoned', value: 5, count: Math.floor(data.totalResponses * 0.05), color: '#ef4444' }
  ];

  // Response patterns by time
  const timePatterns = [
    { hour: '9 AM', responses: 45, completion: 92 },
    { hour: '12 PM', responses: 67, completion: 88 },
    { hour: '3 PM', responses: 89, completion: 85 },
    { hour: '6 PM', responses: 56, completion: 90 },
    { hour: '9 PM', responses: 23, completion: 95 }
  ];

  // Survey type performance
  const surveyTypeData = [
    { type: 'Client Satisfaction', responses: 892, completion: 89.2, avgTime: 4.5, satisfaction: 4.3 },
    { type: 'Family Feedback', responses: 456, completion: 85.7, avgTime: 3.8, satisfaction: 4.2 },
    { type: 'Staff Survey', responses: 278, completion: 91.5, avgTime: 6.2, satisfaction: 4.1 },
    { type: 'Stakeholder', responses: 221, completion: 83.9, avgTime: 5.1, satisfaction: 4.3 }
  ];

  // Response quality metrics
  const qualityMetrics = [
    { metric: 'Response Quality', value: 94, description: 'Thoughtful, complete answers' },
    { metric: 'Engagement Score', value: 87, description: 'Time spent on responses' },
    { metric: 'Feedback Richness', value: 76, description: 'Text response depth' },
    { metric: 'Data Reliability', value: 96, description: 'Consistency check score' }
  ];

  const getCompletionColor = (rate: number) => {
    if (rate >= 90) return 'text-green-600 bg-green-50';
    if (rate >= 80) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const renderCustomLabel = ({ cx, cy, midAngle, innerRadius, outerRadius, percent }: any) => {
    const radius = innerRadius + (outerRadius - innerRadius) * 0.5;
    const x = cx + radius * Math.cos(-midAngle * Math.PI / 180);
    const y = cy + radius * Math.sin(-midAngle * Math.PI / 180);

    return (
      <text 
        x={x} 
        y={y} 
        fill="white" 
        textAnchor={x > cx ? 'start' : 'end'} 
        dominantBaseline="central"
        className="text-sm font-medium"
      >
        {`${percent.toFixed(0)}%`}
      </text>
    );
  };

  return (
    <div className="space-y-6">
      {/* Response Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card data-testid="card-total-responses">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Responses</p>
                <p className="text-2xl font-bold">{data.totalResponses.toLocaleString()}</p>
                <p className="text-xs text-muted-foreground flex items-center mt-1">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  +12.5% vs last month
                </p>
              </div>
              <div className="bg-blue-50 text-blue-600 p-3 rounded-full">
                <Users className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-completion-rate">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Completion Rate</p>
                <p className="text-2xl font-bold">{data.completionRate.toFixed(1)}%</p>
                <Progress value={data.completionRate} className="mt-2 h-2" />
              </div>
              <div className="bg-green-50 text-green-600 p-3 rounded-full">
                <CheckCircle className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-avg-time">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Completion Time</p>
                <p className="text-2xl font-bold">{data.avgCompletionTime.toFixed(1)}m</p>
                <p className="text-xs text-muted-foreground mt-1">Target: 5.0 minutes</p>
              </div>
              <div className="bg-yellow-50 text-yellow-600 p-3 rounded-full">
                <Clock className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-response-rate">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Response Rate</p>
                <p className="text-2xl font-bold">{data.responseRate.toFixed(1)}%</p>
                <p className="text-xs text-muted-foreground mt-1">Industry avg: 65%</p>
              </div>
              <div className="bg-purple-50 text-purple-600 p-3 rounded-full">
                <UserCheck className="w-6 h-6" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Response Distribution */}
        <Card data-testid="card-response-distribution">
          <CardHeader>
            <CardTitle className="text-lg">Response Distribution</CardTitle>
            <CardDescription>Breakdown of survey completion status</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={responseDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={renderCustomLabel}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {responseDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: number, name: string, props: any) => [
                      `${value.toFixed(1)}% (${props.payload.count} responses)`, 
                      props.payload.name
                    ]}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-4 mt-4">
              {responseDistribution.map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div 
                    className="w-3 h-3 rounded" 
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-sm text-muted-foreground">{item.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Response Patterns by Time */}
        <Card data-testid="card-time-patterns">
          <CardHeader>
            <CardTitle className="text-lg">Response Patterns</CardTitle>
            <CardDescription>Survey activity throughout the day</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={timePatterns}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis 
                    dataKey="hour" 
                    axisLine={false}
                    tickLine={false}
                    className="text-xs"
                  />
                  <YAxis 
                    axisLine={false}
                    tickLine={false}
                    className="text-xs"
                  />
                  <Tooltip 
                    formatter={(value: number, name: string) => [
                      value.toString(), 
                      name === 'responses' ? 'Responses' : 'Completion %'
                    ]}
                  />
                  <Bar dataKey="responses" fill="#3b82f6" radius={[2, 2, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Quality Metrics */}
        <Card data-testid="card-quality-metrics">
          <CardHeader>
            <CardTitle className="text-lg">Response Quality</CardTitle>
            <CardDescription>Data quality and engagement metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {qualityMetrics.map((metric, index) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">{metric.metric}</span>
                    <span className="text-sm font-bold">{metric.value}%</span>
                  </div>
                  <Progress value={metric.value} className="h-2" />
                  <p className="text-xs text-muted-foreground">{metric.description}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Survey Type Performance */}
      <Card data-testid="card-survey-performance">
        <CardHeader>
          <CardTitle className="text-lg">Survey Type Performance</CardTitle>
          <CardDescription>Detailed metrics by survey category</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {surveyTypeData.map((survey, index) => (
              <div key={index} className="p-4 border rounded-lg bg-gradient-to-r from-card to-muted/20">
                <div className="grid grid-cols-1 md:grid-cols-6 gap-4 items-center">
                  <div className="md:col-span-2">
                    <h4 className="font-medium">{survey.type}</h4>
                    <p className="text-sm text-muted-foreground">{survey.responses} responses</p>
                  </div>
                  
                  <div className="text-center">
                    <p className="text-lg font-bold">{survey.completion.toFixed(1)}%</p>
                    <p className="text-xs text-muted-foreground">Completion</p>
                    <Badge className={`text-xs mt-1 ${getCompletionColor(survey.completion)}`}>
                      {survey.completion >= 90 ? 'Excellent' : survey.completion >= 80 ? 'Good' : 'Needs Improvement'}
                    </Badge>
                  </div>
                  
                  <div className="text-center">
                    <p className="text-lg font-bold">{survey.avgTime.toFixed(1)}m</p>
                    <p className="text-xs text-muted-foreground">Avg Time</p>
                  </div>
                  
                  <div className="text-center">
                    <p className="text-lg font-bold">{survey.satisfaction.toFixed(1)}</p>
                    <p className="text-xs text-muted-foreground">Satisfaction</p>
                  </div>
                  
                  <div className="text-center">
                    <div className="w-full bg-gray-200 rounded-full h-2 mb-1">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${survey.completion}%` }}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">Performance</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}