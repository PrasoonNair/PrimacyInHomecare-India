import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  TrendingUp, 
  TrendingDown, 
  Activity,
  Target,
  Award,
  AlertTriangle
} from "lucide-react";

interface KPIOverviewProps {
  role: 'general_manager' | 'administrator' | 'implementor';
  metrics: Array<{
    id: string;
    title: string;
    value: number;
    target: number;
    unit: string;
    status: 'excellent' | 'good' | 'warning' | 'critical';
    trend: {
      direction: 'up' | 'down' | 'stable';
      percentage: number;
    };
  }>;
}

export default function KPIOverview({ role, metrics }: KPIOverviewProps) {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'bg-green-100 text-green-700 border-green-200';
      case 'good': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'warning': return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'critical': return 'bg-red-100 text-red-700 border-red-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getTrendIcon = (direction: string) => {
    switch (direction) {
      case 'up': return <TrendingUp className="w-3 h-3 text-green-600" />;
      case 'down': return <TrendingDown className="w-3 h-3 text-red-600" />;
      case 'stable': return <Activity className="w-3 h-3 text-gray-600" />;
    }
  };

  const calculateAchievement = (value: number, target: number) => {
    return Math.min((value / target) * 100, 100);
  };

  const getOverallStatus = () => {
    const excellent = metrics.filter(m => m.status === 'excellent').length;
    const good = metrics.filter(m => m.status === 'good').length;
    const warning = metrics.filter(m => m.status === 'warning').length;
    const critical = metrics.filter(m => m.status === 'critical').length;

    if (critical > 0) return { status: 'critical', color: 'text-red-600' };
    if (warning > good + excellent) return { status: 'warning', color: 'text-yellow-600' };
    if (excellent >= good) return { status: 'excellent', color: 'text-green-600' };
    return { status: 'good', color: 'text-blue-600' };
  };

  const overallStatus = getOverallStatus();
  const topMetrics = metrics.slice(0, 4); // Show top 4 KPIs

  return (
    <Card className="bg-gradient-to-r from-emerald-50 to-blue-50 border-emerald-200">
      <CardContent className="p-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Target className="w-5 h-5 text-emerald-600" />
            <h3 className="font-semibold text-gray-900">KPI Overview</h3>
            <Badge variant="outline" className={overallStatus.color}>
              {overallStatus.status.toUpperCase()}
            </Badge>
          </div>
          <div className="flex items-center gap-1">
            <Award className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-600">
              {metrics.filter(m => m.status === 'excellent' || m.status === 'good').length}/{metrics.length} on target
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {topMetrics.map((metric) => {
            const achievement = calculateAchievement(metric.value, metric.target);
            
            return (
              <div key={metric.id} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-gray-600 truncate">
                    {metric.title}
                  </span>
                  {getTrendIcon(metric.trend.direction)}
                </div>
                
                <div className="flex items-baseline gap-1">
                  <span className="text-lg font-bold text-gray-900">
                    {metric.value}
                  </span>
                  <span className="text-xs text-gray-500">{metric.unit}</span>
                </div>
                
                <div className="space-y-1">
                  <Progress value={achievement} className="h-1.5" />
                  <div className="flex justify-between items-center">
                    <span className="text-xs text-gray-500">
                      Target: {metric.target}{metric.unit}
                    </span>
                    <Badge 
                      variant="outline" 
                      className={`text-xs ${getStatusColor(metric.status)}`}
                    >
                      {achievement.toFixed(0)}%
                    </Badge>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        {/* Critical Alerts */}
        {metrics.some(m => m.status === 'critical') && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-md">
            <div className="flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <span className="text-sm font-medium text-red-800">
                Critical KPIs requiring attention:
              </span>
            </div>
            <div className="mt-1 text-sm text-red-700">
              {metrics
                .filter(m => m.status === 'critical')
                .map(m => m.title)
                .join(', ')}
            </div>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-4 flex items-center justify-between text-xs text-gray-500">
          <span>Updated: {new Date().toLocaleTimeString()}</span>
          <span>Role: {role.replace('_', ' ').toUpperCase()}</span>
        </div>
      </CardContent>
    </Card>
  );
}