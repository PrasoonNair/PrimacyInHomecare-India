import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  LineChart, Line, AreaChart, Area, ComposedChart, Bar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { 
  TrendingUp, TrendingDown, Activity, Star, Target, 
  Calendar, ArrowUpRight, ArrowDownRight 
} from "lucide-react";
import { useState } from "react";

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

interface SatisfactionTrendChartsProps {
  data: TrendsData;
  timeRange: string;
  detailed?: boolean;
}

export function SatisfactionTrendCharts({ data, timeRange, detailed = false }: SatisfactionTrendChartsProps) {
  const [chartView, setChartView] = useState<'satisfaction' | 'nps' | 'combined'>('combined');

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

  // Mock extended data for detailed view
  const extendedData = detailed ? [
    ...data.weeklyData,
    { week: 'Week 5', satisfaction: 4.2, responses: 156, nps: 38 },
    { week: 'Week 6', satisfaction: 4.4, responses: 172, nps: 41 },
    { week: 'Week 7', satisfaction: 4.3, responses: 168, nps: 43 },
    { week: 'Week 8', satisfaction: 4.5, responses: 184, nps: 47 }
  ] : data.weeklyData;

  const forecastData = [
    ...extendedData,
    { week: 'Next', satisfaction: 4.6, responses: 190, nps: 48, forecast: true },
    { week: 'Next+1', satisfaction: 4.7, responses: 195, nps: 50, forecast: true }
  ];

  const formatTooltip = (value: number, name: string) => {
    if (name === 'satisfaction') return [value.toFixed(1), 'Satisfaction Score'];
    if (name === 'nps') return [value.toString(), 'NPS Score'];
    if (name === 'responses') return [value.toString(), 'Responses'];
    return [value.toString(), name];
  };

  return (
    <div className="space-y-6">
      <Card data-testid="card-satisfaction-trends">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Star className="h-5 w-5" />
                Satisfaction Trends
                {detailed && <Badge variant="outline">Detailed View</Badge>}
              </CardTitle>
              <CardDescription>
                {detailed ? 'Comprehensive trend analysis with forecasting' : 'Weekly satisfaction and NPS tracking'}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                {getTrendIcon(data.satisfactionTrend)}
                <span className={`text-sm font-medium ${getTrendColor(data.satisfactionTrend)}`}>
                  {data.trendPercentage > 0 ? '+' : ''}{data.trendPercentage.toFixed(1)}%
                </span>
              </div>
              {detailed && (
                <div className="flex gap-1">
                  <Button 
                    variant={chartView === 'satisfaction' ? 'default' : 'outline'} 
                    size="sm"
                    onClick={() => setChartView('satisfaction')}
                    data-testid="button-view-satisfaction"
                  >
                    Satisfaction
                  </Button>
                  <Button 
                    variant={chartView === 'nps' ? 'default' : 'outline'} 
                    size="sm"
                    onClick={() => setChartView('nps')}
                    data-testid="button-view-nps"
                  >
                    NPS
                  </Button>
                  <Button 
                    variant={chartView === 'combined' ? 'default' : 'outline'} 
                    size="sm"
                    onClick={() => setChartView('combined')}
                    data-testid="button-view-combined"
                  >
                    Combined
                  </Button>
                </div>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              {chartView === 'combined' ? (
                <ComposedChart data={detailed ? forecastData : extendedData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis 
                    dataKey="week" 
                    axisLine={false}
                    tickLine={false}
                    className="text-xs"
                  />
                  <YAxis 
                    yAxisId="satisfaction"
                    axisLine={false}
                    tickLine={false}
                    className="text-xs"
                    domain={[0, 5]}
                    tickFormatter={(value) => value.toFixed(1)}
                  />
                  <YAxis 
                    yAxisId="nps"
                    orientation="right"
                    axisLine={false}
                    tickLine={false}
                    className="text-xs"
                    domain={[0, 100]}
                  />
                  <Tooltip 
                    formatter={formatTooltip}
                    labelStyle={{ color: '#666' }}
                    contentStyle={{ 
                      backgroundColor: 'rgba(255, 255, 255, 0.95)', 
                      border: '1px solid #e2e8f0',
                      borderRadius: '6px'
                    }}
                  />
                  <Legend />
                  
                  {/* Satisfaction area chart */}
                  <Area
                    yAxisId="satisfaction"
                    type="monotone"
                    dataKey="satisfaction"
                    fill="#3b82f6"
                    stroke="#3b82f6"
                    fillOpacity={0.1}
                    strokeWidth={3}
                    name="satisfaction"
                    dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
                  />
                  
                  {/* NPS line chart */}
                  <Line
                    yAxisId="nps"
                    type="monotone"
                    dataKey="nps"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={{ fill: '#10b981', strokeWidth: 2, r: 3 }}
                    name="nps"
                  />
                  
                  {/* Response volume bars */}
                  <Bar
                    yAxisId="satisfaction"
                    dataKey="responses"
                    fill="#f59e0b"
                    opacity={0.3}
                    name="responses"
                  />
                </ComposedChart>
              ) : chartView === 'satisfaction' ? (
                <AreaChart data={detailed ? forecastData : extendedData}>
                  <defs>
                    <linearGradient id="satisfactionGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis 
                    dataKey="week" 
                    axisLine={false}
                    tickLine={false}
                    className="text-xs"
                  />
                  <YAxis 
                    axisLine={false}
                    tickLine={false}
                    className="text-xs"
                    domain={[0, 5]}
                    tickFormatter={(value) => value.toFixed(1)}
                  />
                  <Tooltip formatter={formatTooltip} />
                  <Area
                    type="monotone"
                    dataKey="satisfaction"
                    stroke="#3b82f6"
                    fillOpacity={1}
                    fill="url(#satisfactionGradient)"
                    strokeWidth={3}
                    dot={{ fill: '#3b82f6', strokeWidth: 2, r: 5 }}
                  />
                </AreaChart>
              ) : (
                <LineChart data={detailed ? forecastData : extendedData}>
                  <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                  <XAxis 
                    dataKey="week" 
                    axisLine={false}
                    tickLine={false}
                    className="text-xs"
                  />
                  <YAxis 
                    axisLine={false}
                    tickLine={false}
                    className="text-xs"
                    domain={[0, 100]}
                  />
                  <Tooltip formatter={formatTooltip} />
                  <Line
                    type="monotone"
                    dataKey="nps"
                    stroke="#10b981"
                    strokeWidth={3}
                    dot={{ fill: '#10b981', strokeWidth: 2, r: 5 }}
                  />
                </LineChart>
              )}
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {detailed && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Trend Analysis */}
          <Card data-testid="card-trend-analysis">
            <CardHeader>
              <CardTitle className="text-sm">Trend Analysis</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Overall Direction</span>
                  <div className="flex items-center gap-1">
                    {getTrendIcon(data.satisfactionTrend)}
                    <span className={`text-sm font-medium ${getTrendColor(data.satisfactionTrend)}`}>
                      {data.satisfactionTrend.charAt(0).toUpperCase() + data.satisfactionTrend.slice(1)}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Growth Rate</span>
                  <span className="text-sm font-medium">+{data.trendPercentage.toFixed(1)}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Volatility</span>
                  <Badge variant="outline" className="text-xs">Low</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Forecast Confidence</span>
                  <span className="text-sm font-medium">87%</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Key Insights */}
          <Card data-testid="card-key-insights">
            <CardHeader>
              <CardTitle className="text-sm">Key Insights</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                  <div className="flex items-start gap-2">
                    <ArrowUpRight className="h-4 w-4 text-green-600 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-green-800">Strong Performance</p>
                      <p className="text-xs text-green-700">Client satisfaction consistently above 4.2</p>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                  <div className="flex items-start gap-2">
                    <Target className="h-4 w-4 text-blue-600 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-blue-800">NPS Improvement</p>
                      <p className="text-xs text-blue-700">NPS score trending toward industry benchmark</p>
                    </div>
                  </div>
                </div>
                <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                  <div className="flex items-start gap-2">
                    <Calendar className="h-4 w-4 text-yellow-600 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-yellow-800">Response Volume</p>
                      <p className="text-xs text-yellow-700">Increasing participation rates across all surveys</p>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Performance Targets */}
          <Card data-testid="card-performance-targets">
            <CardHeader>
              <CardTitle className="text-sm">Performance vs. Targets</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Satisfaction Target</span>
                    <span className="font-medium">4.5/5.0</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(4.3 / 4.5) * 100}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Current: 4.3 (96% of target)</p>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">NPS Target</span>
                    <span className="font-medium">50</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(42 / 50) * 100}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Current: 42 (84% of target)</p>
                </div>
                
                <div>
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-muted-foreground">Response Rate Target</span>
                    <span className="font-medium">80%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-yellow-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(73.2 / 80) * 100}%` }}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Current: 73.2% (91% of target)</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}