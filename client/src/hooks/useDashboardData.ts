import { useQuery } from '@tanstack/react-query';
import { queryClient } from '@/lib/queryClient';

// Generic dashboard data fetching hook
export function useDashboardData<T>(
  endpoint: string,
  queryKey: string | string[],
  options?: {
    refetchInterval?: number;
    enabled?: boolean;
    staleTime?: number;
  }
) {
  const key = Array.isArray(queryKey) ? queryKey : [queryKey];
  
  return useQuery<T>({
    queryKey: key,
    queryFn: async () => {
      const response = await fetch(endpoint, {
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to fetch data');
      return response.json();
    },
    refetchInterval: options?.refetchInterval || 30000,
    enabled: options?.enabled !== false,
    staleTime: options?.staleTime || 5000
  });
}

// Specific hooks for common dashboard data
export function useDashboardMetrics(type?: string) {
  const endpoint = type 
    ? `/api/dashboard/metrics?type=${type}`
    : '/api/dashboard/metrics';
    
  return useDashboardData<{
    activeClients: number;
    todaysVisits: number;
    pendingTasks: number;
    revenue: number;
    staffUtilization: number;
    clientSatisfaction: number;
    incidentRate: number;
    complianceScore: number;
  }>(endpoint, ['dashboard-metrics', type || 'default']);
}

export function useActivityFeed(limit: number = 10) {
  return useDashboardData<Array<{
    id: string;
    type: string;
    title: string;
    timestamp: string;
    user?: string;
  }>>(`/api/activity-feed?limit=${limit}`, ['activity-feed', String(limit)]);
}

export function useNotifications(unreadOnly: boolean = false) {
  const endpoint = unreadOnly 
    ? '/api/notifications?unread=true'
    : '/api/notifications';
    
  return useDashboardData<Array<{
    id: string;
    message: string;
    timestamp: string;
    read: boolean;
    type?: string;
  }>>(endpoint, ['notifications', String(unreadOnly)]);
}

export function useAnalytics(type: string, params?: Record<string, any>) {
  const queryParams = params 
    ? '?' + new URLSearchParams(params).toString()
    : '';
    
  return useDashboardData(
    `/api/analytics/${type}${queryParams}`,
    ['analytics', type, JSON.stringify(params || {})]
  );
}

// Helper to invalidate dashboard caches
export function invalidateDashboardData(keys?: string[]) {
  if (keys) {
    keys.forEach(key => {
      queryClient.invalidateQueries({ queryKey: [key] });
    });
  } else {
    // Invalidate all dashboard-related queries
    queryClient.invalidateQueries({ queryKey: ['dashboard'] });
    queryClient.invalidateQueries({ queryKey: ['analytics'] });
    queryClient.invalidateQueries({ queryKey: ['activity-feed'] });
    queryClient.invalidateQueries({ queryKey: ['notifications'] });
  }
}