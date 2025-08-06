import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  TrendingUp, 
  TrendingDown, 
  Target, 
  BarChart3, 
  Clock,
  CheckCircle,
  AlertTriangle,
  Activity,
  Award,
  DollarSign
} from "lucide-react";

interface KPIMetric {
  id: string;
  title: string;
  value: number;
  target: number;
  unit: string;
  period: string;
  trend: {
    direction: 'up' | 'down' | 'stable';
    percentage: number;
    period: string;
  };
  status: 'excellent' | 'good' | 'warning' | 'critical';
  category: 'operational' | 'financial' | 'quality' | 'efficiency';
  description: string;
}

interface KPIDashboardProps {
  role: 'general_manager' | 'administrator' | 'implementor';
  metrics: KPIMetric[];
  title?: string;
  showTrends?: boolean;
  compact?: boolean;
}

export default function KPIDashboard({ 
  role, 
  metrics, 
  title = "Key Performance Indicators",
  showTrends = true,
  compact = false 
}: KPIDashboardProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [timeRange, setTimeRange] = useState<string>('month');

  const getStatusColor = (status: KPIMetric['status']) => {
    switch (status) {
      case 'excellent': return 'text-green-600 bg-green-50 border-green-200';
      case 'good': return 'text-blue-600 bg-blue-50 border-blue-200';
      case 'warning': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusBadgeVariant = (status: KPIMetric['status']) => {
    switch (status) {
      case 'excellent': return 'default';
      case 'good': return 'secondary';
      case 'warning': return 'outline';
      case 'critical': return 'destructive';
      default: return 'outline';
    }
  };

  const getTrendIcon = (direction: 'up' | 'down' | 'stable') => {
    switch (direction) {
      case 'up': return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'down': return <TrendingDown className="w-4 h-4 text-red-600" />;
      case 'stable': return <Activity className="w-4 h-4 text-gray-600" />;
    }
  };

  const getCategoryIcon = (category: KPIMetric['category']) => {
    switch (category) {
      case 'operational': return <BarChart3 className="w-4 h-4" />;
      case 'financial': return <DollarSign className="w-4 h-4" />;
      case 'quality': return <Award className="w-4 h-4" />;
      case 'efficiency': return <Clock className="w-4 h-4" />;
      default: return <Target className="w-4 h-4" />;
    }
  };

  const calculateAchievementPercentage = (value: number, target: number) => {
    return Math.min((value / target) * 100, 100);
  };

  const filteredMetrics = selectedCategory === 'all' 
    ? metrics 
    : metrics.filter(metric => metric.category === selectedCategory);

  const categories = ['all', ...Array.from(new Set(metrics.map(m => m.category)))];

  if (compact) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {filteredMetrics.slice(0, 4).map((metric) => (
          <Card key={metric.id} className={`border-l-4 ${getStatusColor(metric.status)}`}>
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium text-gray-600">{metric.title}</span>
                {getTrendIcon(metric.trend.direction)}
              </div>
              <div className="flex items-baseline gap-2">
                <span className="text-2xl font-bold">{metric.value}</span>
                <span className="text-sm text-gray-500">{metric.unit}</span>
              </div>
              <Progress 
                value={calculateAchievementPercentage(metric.value, metric.target)} 
                className="h-2 mt-2" 
              />
              <div className="flex justify-between items-center mt-2">
                <span className="text-xs text-gray-500">Target: {metric.target}{metric.unit}</span>
                <Badge variant={getStatusBadgeVariant(metric.status)} className="text-xs">
                  {metric.status.toUpperCase()}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header with filters */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h3 className="text-lg font-semibold text-gray-900">{title}</h3>
          <p className="text-sm text-gray-600">Monitor key performance indicators for {role.replace('_', ' ')}</p>
        </div>
        <div className="flex gap-2">
          <select 
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="text-sm border rounded-md px-3 py-1"
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>
                {cat === 'all' ? 'All Categories' : cat.charAt(0).toUpperCase() + cat.slice(1)}
              </option>
            ))}
          </select>
          <select 
            value={timeRange}
            onChange={(e) => setTimeRange(e.target.value)}
            className="text-sm border rounded-md px-3 py-1"
          >
            <option value="week">This Week</option>
            <option value="month">This Month</option>
            <option value="quarter">This Quarter</option>
            <option value="year">This Year</option>
          </select>
        </div>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredMetrics.map((metric) => {
          const achievementPercentage = calculateAchievementPercentage(metric.value, metric.target);
          
          return (
            <Card key={metric.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    {getCategoryIcon(metric.category)}
                    <CardTitle className="text-base">{metric.title}</CardTitle>
                  </div>
                  <Badge variant={getStatusBadgeVariant(metric.status)}>
                    {metric.status.toUpperCase()}
                  </Badge>
                </div>
                <CardDescription className="text-sm">
                  {metric.description}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Value and Target */}
                <div className="flex items-baseline justify-between">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold text-gray-900">
                      {metric.value}
                    </span>
                    <span className="text-sm text-gray-500">{metric.unit}</span>
                  </div>
                  <div className="text-right">
                    <div className="text-sm text-gray-500">Target</div>
                    <div className="text-lg font-semibold">{metric.target}{metric.unit}</div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Achievement</span>
                    <span className="font-medium">{achievementPercentage.toFixed(1)}%</span>
                  </div>
                  <Progress value={achievementPercentage} className="h-3" />
                </div>

                {/* Trend Information */}
                {showTrends && (
                  <div className="flex items-center justify-between pt-2 border-t">
                    <div className="flex items-center gap-2">
                      {getTrendIcon(metric.trend.direction)}
                      <span className="text-sm text-gray-600">
                        {metric.trend.percentage}% vs {metric.trend.period}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">
                      Period: {metric.period}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Summary Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Performance Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {filteredMetrics.filter(m => m.status === 'excellent').length}
              </div>
              <div className="text-sm text-gray-600">Excellent</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {filteredMetrics.filter(m => m.status === 'good').length}
              </div>
              <div className="text-sm text-gray-600">Good</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {filteredMetrics.filter(m => m.status === 'warning').length}
              </div>
              <div className="text-sm text-gray-600">Warning</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-red-600">
                {filteredMetrics.filter(m => m.status === 'critical').length}
              </div>
              <div className="text-sm text-gray-600">Critical</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}