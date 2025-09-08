import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, TrendingDown, Target, Clock, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";

interface KPIDisplayProps {
  roleId?: string;
  userId?: string;
  compact?: boolean;
  className?: string;
}

interface KPIData {
  id: string;
  name: string;
  description: string;
  category: string;
  target: number;
  threshold: number;
  unit: string;
  frequency: string;
  currentValue?: number;
  previousValue?: number;
  trend?: 'up' | 'down' | 'stable';
  status?: 'excellent' | 'good' | 'warning' | 'critical';
  weight: number;
}

export function KPIDisplay({ roleId, userId, compact = false, className }: KPIDisplayProps) {
  const [selectedPeriod, setSelectedPeriod] = useState('current');

  // Fetch role KPIs
  const { data: roleKpis = [], isLoading: kpisLoading } = useQuery({
    queryKey: ['/api/roles', roleId, 'kpis'],
    enabled: !!roleId,
    queryFn: async () => {
      if (!roleId) return [];
      const res = await fetch(`/api/roles/${roleId}/kpis`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      return res.json();
    }
  });

  // Fetch KPI progress for user
  const { data: kpiProgress = [], isLoading: progressLoading } = useQuery({
    queryKey: ['/api/users', userId, 'kpi-progress'],
    enabled: !!userId,
    queryFn: async () => {
      if (!userId) return [];
      const res = await fetch(`/api/users/${userId}/kpi-progress?period=${selectedPeriod}`, {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      return res.json();
    }
  });

  // Combine KPI definitions with progress data
  const kpisWithProgress = roleKpis.map((roleKpi: any) => {
    const progress = kpiProgress.find((p: any) => p.kpiId === roleKpi.kpi.id);
    const currentValue = progress?.value || 0;
    const previousValue = progress?.previousValue || 0;
    
    let trend: 'up' | 'down' | 'stable' = 'stable';
    if (currentValue > previousValue) trend = 'up';
    else if (currentValue < previousValue) trend = 'down';

    let status: 'excellent' | 'good' | 'warning' | 'critical' = 'good';
    if (currentValue >= roleKpi.kpi.target) status = 'excellent';
    else if (currentValue >= roleKpi.kpi.threshold) status = 'good';
    else if (currentValue >= roleKpi.kpi.threshold * 0.8) status = 'warning';
    else status = 'critical';

    return {
      ...roleKpi.kpi,
      currentValue,
      previousValue,
      trend,
      status,
      weight: roleKpi.weight
    };
  });

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'operational': return 'bg-blue-500';
      case 'financial': return 'bg-green-500';
      case 'quality': return 'bg-purple-500';
      case 'compliance': return 'bg-orange-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-green-600 bg-green-50';
      case 'good': return 'text-blue-600 bg-blue-50';
      case 'warning': return 'text-yellow-600 bg-yellow-50';
      case 'critical': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const formatValue = (value: number, unit: string) => {
    if (unit === '%') return `${value.toFixed(1)}%`;
    if (unit === 'INR') return `₹${value.toLocaleString()}`;
    if (unit === 'hours') return `${value.toFixed(1)}h`;
    if (unit === 'minutes') return `${value.toFixed(0)}m`;
    if (unit === 'rating') return `${value.toFixed(1)}/5`;
    return `${value}`;
  };

  const calculateProgress = (current: number, target: number) => {
    return Math.min((current / target) * 100, 100);
  };

  if (kpisLoading || progressLoading) {
    return (
      <div className={cn("grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4", className)}>
        {Array.from({ length: 6 }).map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader className="pb-2">
              <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            </CardHeader>
            <CardContent>
              <div className="h-8 bg-gray-200 rounded w-1/2 mb-2"></div>
              <div className="h-2 bg-gray-200 rounded w-full"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (compact) {
    return (
      <div className={cn("grid grid-cols-2 md:grid-cols-4 gap-3", className)}>
        {kpisWithProgress.slice(0, 4).map((kpi: KPIData) => (
          <Card key={kpi.id} className="p-3" data-testid={`kpi-compact-${kpi.id}`}>
            <div className="text-center">
              <div className="text-lg font-bold" data-testid={`kpi-value-${kpi.id}`}>
                {formatValue(kpi.currentValue || 0, kpi.unit)}
              </div>
              <div className="text-xs text-muted-foreground truncate" data-testid={`kpi-name-${kpi.id}`}>
                {kpi.name}
              </div>
              <div className="flex items-center justify-center mt-1">
                {kpi.trend === 'up' && <TrendingUp className="w-3 h-3 text-green-500" />}
                {kpi.trend === 'down' && <TrendingDown className="w-3 h-3 text-red-500" />}
                <Badge variant="outline" className={cn("text-xs ml-1", getStatusColor(kpi.status))}>
                  {kpi.status}
                </Badge>
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className={cn("space-y-6", className)}>
      {/* Period Selector */}
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold" data-testid="kpi-section-title">Key Performance Indicators</h3>
        <select 
          value={selectedPeriod} 
          onChange={(e) => setSelectedPeriod(e.target.value)}
          className="border rounded px-3 py-1 text-sm"
          data-testid="kpi-period-selector"
        >
          <option value="current">Current Period</option>
          <option value="last-week">Last Week</option>
          <option value="last-month">Last Month</option>
          <option value="last-quarter">Last Quarter</option>
        </select>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {kpisWithProgress.map((kpi: KPIData) => (
          <Card key={kpi.id} className="hover:shadow-md transition-shadow" data-testid={`kpi-card-${kpi.id}`}>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm flex items-center justify-between">
                <span className="truncate" data-testid={`kpi-title-${kpi.id}`}>{kpi.name}</span>
                <div className="flex items-center space-x-1">
                  <div className={cn("w-2 h-2 rounded-full", getCategoryColor(kpi.category))}></div>
                  <Badge variant="outline" className={cn("text-xs", getStatusColor(kpi.status))}>
                    {kpi.status}
                  </Badge>
                </div>
              </CardTitle>
              <p className="text-xs text-muted-foreground" data-testid={`kpi-description-${kpi.id}`}>
                {kpi.description}
              </p>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {/* Current Value and Trend */}
                <div className="flex items-center justify-between">
                  <div className="text-2xl font-bold" data-testid={`kpi-current-value-${kpi.id}`}>
                    {formatValue(kpi.currentValue || 0, kpi.unit)}
                  </div>
                  <div className="flex items-center space-x-2">
                    {kpi.trend === 'up' && <TrendingUp className="w-4 h-4 text-green-500" />}
                    {kpi.trend === 'down' && <TrendingDown className="w-4 h-4 text-red-500" />}
                    {kpi.trend === 'stable' && <Target className="w-4 h-4 text-gray-500" />}
                    <span className="text-sm text-muted-foreground">
                      {kpi.previousValue ? formatValue(kpi.previousValue, kpi.unit) : 'N/A'}
                    </span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span>Progress to Target</span>
                    <span data-testid={`kpi-target-${kpi.id}`}>
                      Target: {formatValue(kpi.target, kpi.unit)}
                    </span>
                  </div>
                  <Progress 
                    value={calculateProgress(kpi.currentValue || 0, kpi.target)} 
                    className="h-2"
                    data-testid={`kpi-progress-${kpi.id}`}
                  />
                  <div className="flex justify-between text-xs text-muted-foreground">
                    <span>Threshold: {formatValue(kpi.threshold, kpi.unit)}</span>
                    <span>{calculateProgress(kpi.currentValue || 0, kpi.target).toFixed(0)}%</span>
                  </div>
                </div>

                {/* Metadata */}
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <div className="flex items-center space-x-1">
                    <Clock className="w-3 h-3" />
                    <span>{kpi.frequency}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <span>Weight: {kpi.weight.toFixed(1)}</span>
                  </div>
                </div>

                {/* Status Alerts */}
                {kpi.status === 'critical' && (
                  <div className="flex items-center space-x-1 text-red-600 text-xs bg-red-50 p-2 rounded">
                    <AlertTriangle className="w-3 h-3" />
                    <span>Requires immediate attention</span>
                  </div>
                )}
                {kpi.status === 'warning' && (
                  <div className="flex items-center space-x-1 text-yellow-600 text-xs bg-yellow-50 p-2 rounded">
                    <AlertTriangle className="w-3 h-3" />
                    <span>Below threshold - monitor closely</span>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {kpisWithProgress.length === 0 && (
        <Card className="p-8 text-center" data-testid="kpi-no-data">
          <div className="text-muted-foreground">
            <Target className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No KPIs Assigned</h3>
            <p className="text-sm">Contact your administrator to assign KPIs to your role.</p>
          </div>
        </Card>
      )}
    </div>
  );
}

export default KPIDisplay;