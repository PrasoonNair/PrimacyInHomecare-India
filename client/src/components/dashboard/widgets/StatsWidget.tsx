import React from 'react';
import { CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Activity } from 'lucide-react';
import { WidgetProps } from '../WidgetSystem';
import { useQuery } from '@tanstack/react-query';

const StatsWidget: React.FC<WidgetProps> = ({ widget }) => {
  const { data: stats } = useQuery({
    queryKey: ['/api/widgets/stats', widget.settings?.type],
    refetchInterval: 30000, // Refresh every 30 seconds
  });

  const defaultStats = {
    activeClients: 156,
    totalVisits: 1234,
    pendingTasks: 23,
    revenue: 45678
  };

  const displayStats = (stats && typeof stats === 'object') ? stats : defaultStats;

  return (
    <>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-gray-600">
          Key Statistics
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">Active Clients</span>
            <div className="flex items-center gap-1">
              <span className="text-lg font-bold">{displayStats.activeClients || 0}</span>
              <TrendingUp className="h-4 w-4 text-green-500" />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">Total Visits</span>
            <div className="flex items-center gap-1">
              <span className="text-lg font-bold">{displayStats.totalVisits || 0}</span>
              <Activity className="h-4 w-4 text-blue-500" />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-500">Pending Tasks</span>
            <div className="flex items-center gap-1">
              <span className="text-lg font-bold">{displayStats.pendingTasks || 0}</span>
              <TrendingDown className="h-4 w-4 text-orange-500" />
            </div>
          </div>
        </div>
      </CardContent>
    </>
  );
};

export default StatsWidget;