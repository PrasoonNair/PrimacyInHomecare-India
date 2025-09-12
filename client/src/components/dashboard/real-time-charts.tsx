import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area,
  BarChart, 
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Treemap,
  ComposedChart
} from 'recharts';
import { 
  TrendingUp, 
  TrendingDown, 
  Activity, 
  Users, 
  IndianRupee,
  Calendar,
  Download,
  RefreshCw,
  Maximize2,
  Filter
} from "lucide-react";
import { websocketService } from '@/services/websocket-service';
import { cn } from "@/lib/utils";

interface RealTimeChartsProps {
  timeRange?: '24h' | '7d' | '30d' | '90d';
  refreshInterval?: number;
  showLegend?: boolean;
  interactive?: boolean;
}

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7c7c', '#8dd1e1', '#d084d0', '#ffb347', '#67b7dc'];

interface RevenueDataPoint {
  month: string;
  revenue: number;
  target: number;
  lastYear: number;
}

interface GrowthDataPoint {
  week: string;
  newClients: number;
  churned: number;
  netGrowth: number;
}

export function RealTimeMetricsChart({ 
  timeRange = '24h',
  refreshInterval = 30000,
  showLegend = true,
  interactive = true 
}: RealTimeChartsProps) {
  const [data, setData] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedMetric, setSelectedMetric] = useState('all');

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, refreshInterval);
    
    // Subscribe to WebSocket updates
    const unsubscribe = websocketService.subscribe('metrics', (newData) => {
      updateDataWithWebSocket(newData);
    });

    return () => {
      clearInterval(interval);
      unsubscribe();
    };
  }, [timeRange, refreshInterval]);

  const loadData = () => {
    setIsLoading(true);
    // Generate sample data for demo
    const now = Date.now();
    const dataPoints = [];
    const intervals = timeRange === '24h' ? 24 : timeRange === '7d' ? 7 : timeRange === '30d' ? 30 : 90;
    
    for (let i = intervals; i >= 0; i--) {
      dataPoints.push({
        time: new Date(now - i * 3600000).toISOString(),
        visits: Math.floor(Math.random() * 100) + 50,
        revenue: Math.floor(Math.random() * 50000) + 100000,
        clients: Math.floor(Math.random() * 30) + 150,
        staff: Math.floor(Math.random() * 20) + 40,
        satisfaction: Math.random() * 20 + 80
      });
    }
    
    setData(dataPoints);
    setIsLoading(false);
  };

  const updateDataWithWebSocket = (newMetrics: any) => {
    setData(prevData => {
      const updated = [...prevData];
      if (updated.length > 0) {
        updated[updated.length - 1] = {
          ...updated[updated.length - 1],
          visits: newMetrics.scheduledVisits || updated[updated.length - 1].visits,
          revenue: newMetrics.revenue?.daily || updated[updated.length - 1].revenue,
          clients: newMetrics.totalClients || updated[updated.length - 1].clients,
          staff: newMetrics.activeStaff || updated[updated.length - 1].staff
        };
      }
      return updated;
    });
  };

  const formatTime = (time: string) => {
    const date = new Date(time);
    if (timeRange === '24h') {
      return date.getHours() + ':00';
    }
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const formatCurrency = (value: number) => {
    return `₹${(value / 1000).toFixed(0)}K`;
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Real-Time Performance Metrics</CardTitle>
            <CardDescription>Live data updates every {refreshInterval / 1000} seconds</CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            <Select value={selectedMetric} onValueChange={setSelectedMetric}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Metrics</SelectItem>
                <SelectItem value="revenue">Revenue</SelectItem>
                <SelectItem value="visits">Visits</SelectItem>
                <SelectItem value="clients">Clients</SelectItem>
                <SelectItem value="satisfaction">Satisfaction</SelectItem>
              </SelectContent>
            </Select>
            <Button variant="outline" size="sm" onClick={loadData} disabled={isLoading}>
              <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={350}>
          <ComposedChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="time" tickFormatter={formatTime} />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip 
              contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)', border: '1px solid #ccc' }}
              labelFormatter={(value) => `Time: ${formatTime(value as string)}`}
            />
            {showLegend && <Legend />}
            
            {(selectedMetric === 'all' || selectedMetric === 'revenue') && (
              <Area
                yAxisId="right"
                type="monotone"
                dataKey="revenue"
                stroke="#8884d8"
                fill="#8884d8"
                fillOpacity={0.3}
                name="Revenue"
                strokeWidth={2}
              />
            )}
            
            {(selectedMetric === 'all' || selectedMetric === 'visits') && (
              <Bar
                yAxisId="left"
                dataKey="visits"
                fill="#82ca9d"
                name="Visits"
              />
            )}
            
            {(selectedMetric === 'all' || selectedMetric === 'clients') && (
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="clients"
                stroke="#ffc658"
                name="Active Clients"
                strokeWidth={2}
                dot={{ r: 4 }}
              />
            )}
            
            {selectedMetric === 'satisfaction' && (
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="satisfaction"
                stroke="#ff7c7c"
                name="Satisfaction %"
                strokeWidth={2}
              />
            )}
          </ComposedChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export function StaffUtilizationChart() {
  const [data, setData] = useState<any[]>([]);

  useEffect(() => {
    // Generate sample data
    setData([
      { department: 'Nursing', utilization: 92, target: 85 },
      { department: 'Caregiving', utilization: 88, target: 85 },
      { department: 'Therapy', utilization: 75, target: 80 },
      { department: 'Admin', utilization: 95, target: 90 },
      { department: 'Support', utilization: 82, target: 85 },
      { department: 'Medical', utilization: 78, target: 75 }
    ]);
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Staff Utilization by Department</CardTitle>
        <CardDescription>Current vs target utilization rates</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <RadarChart data={data}>
            <PolarGrid />
            <PolarAngleAxis dataKey="department" />
            <PolarRadiusAxis angle={90} domain={[0, 100]} />
            <Radar
              name="Current"
              dataKey="utilization"
              stroke="#8884d8"
              fill="#8884d8"
              fillOpacity={0.6}
            />
            <Radar
              name="Target"
              dataKey="target"
              stroke="#82ca9d"
              fill="#82ca9d"
              fillOpacity={0.3}
            />
            <Legend />
          </RadarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export function RevenueTrendChart() {
  const [data, setData] = useState<RevenueDataPoint[]>([]);
  const [trend, setTrend] = useState<'up' | 'down'>('up');

  useEffect(() => {
    // Generate sample data
    const monthlyData: RevenueDataPoint[] = [];
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    let baseRevenue = 3500000;
    
    months.forEach(month => {
      const variance = Math.random() * 500000 - 250000;
      baseRevenue += variance;
      monthlyData.push({
        month,
        revenue: baseRevenue,
        target: 4000000,
        lastYear: baseRevenue - 500000
      });
    });
    
    setData(monthlyData);
    setTrend(monthlyData[monthlyData.length - 1].revenue > monthlyData[0].revenue ? 'up' : 'down');
  }, []);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Revenue Trend Analysis</CardTitle>
            <CardDescription>Monthly revenue comparison</CardDescription>
          </div>
          <Badge variant={trend === 'up' ? 'default' : 'destructive'}>
            {trend === 'up' ? <TrendingUp className="h-4 w-4 mr-1" /> : <TrendingDown className="h-4 w-4 mr-1" />}
            {trend === 'up' ? '+12.5%' : '-5.3%'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#8884d8" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#8884d8" stopOpacity={0.1}/>
              </linearGradient>
              <linearGradient id="colorTarget" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#82ca9d" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#82ca9d" stopOpacity={0.1}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="month" />
            <YAxis tickFormatter={(value) => `₹${(value / 1000000).toFixed(1)}M`} />
            <Tooltip 
              formatter={(value: number) => `₹${(value / 1000000).toFixed(2)}M`}
              contentStyle={{ backgroundColor: 'rgba(255, 255, 255, 0.95)' }}
            />
            <Legend />
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#8884d8"
              fillOpacity={1}
              fill="url(#colorRevenue)"
              strokeWidth={2}
              name="Actual Revenue"
            />
            <Area
              type="monotone"
              dataKey="target"
              stroke="#82ca9d"
              fillOpacity={1}
              fill="url(#colorTarget)"
              strokeWidth={2}
              strokeDasharray="5 5"
              name="Target"
            />
            <Area
              type="monotone"
              dataKey="lastYear"
              stroke="#ffc658"
              fill="transparent"
              strokeWidth={1}
              strokeDasharray="3 3"
              name="Last Year"
            />
          </AreaChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export function ServiceDistributionChart() {
  const data = [
    { name: 'Personal Care', value: 35, color: '#8884d8' },
    { name: 'Medical Care', value: 25, color: '#82ca9d' },
    { name: 'Therapy', value: 20, color: '#ffc658' },
    { name: 'Companionship', value: 12, color: '#ff7c7c' },
    { name: 'Specialized', value: 8, color: '#8dd1e1' }
  ];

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
        {`${(percent * 100).toFixed(0)}%`}
      </text>
    );
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Service Distribution</CardTitle>
        <CardDescription>Breakdown by service type</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              labelLine={false}
              label={renderCustomLabel}
              outerRadius={100}
              fill="#8884d8"
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip formatter={(value: number) => `${value}%`} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export function ClientGrowthChart() {
  const [data, setData] = useState<GrowthDataPoint[]>([]);

  useEffect(() => {
    // Generate growth data
    const growthData: GrowthDataPoint[] = [];
    const weeks = ['W1', 'W2', 'W3', 'W4'];
    
    weeks.forEach((week, index) => {
      growthData.push({
        week,
        newClients: Math.floor(Math.random() * 20) + 10,
        churned: Math.floor(Math.random() * 5) + 2,
        netGrowth: Math.floor(Math.random() * 15) + 5
      });
    });
    
    setData(growthData);
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Client Growth Analysis</CardTitle>
        <CardDescription>Weekly client acquisition and retention</CardDescription>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="week" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="newClients" fill="#82ca9d" name="New Clients" />
            <Bar dataKey="churned" fill="#ff7c7c" name="Churned" />
            <Bar dataKey="netGrowth" fill="#8884d8" name="Net Growth" />
          </BarChart>
        </ResponsiveContainer>
      </CardContent>
    </Card>
  );
}

export function FranchisePerformanceHeatmap() {
  const data = [
    { franchise: 'Mumbai', metric: 'Revenue', value: 95 },
    { franchise: 'Mumbai', metric: 'Client Satisfaction', value: 92 },
    { franchise: 'Mumbai', metric: 'Staff Utilization', value: 88 },
    { franchise: 'Mumbai', metric: 'Compliance', value: 98 },
    { franchise: 'Delhi', metric: 'Revenue', value: 88 },
    { franchise: 'Delhi', metric: 'Client Satisfaction', value: 90 },
    { franchise: 'Delhi', metric: 'Staff Utilization', value: 85 },
    { franchise: 'Delhi', metric: 'Compliance', value: 95 },
    { franchise: 'Bangalore', metric: 'Revenue', value: 92 },
    { franchise: 'Bangalore', metric: 'Client Satisfaction', value: 88 },
    { franchise: 'Bangalore', metric: 'Staff Utilization', value: 90 },
    { franchise: 'Bangalore', metric: 'Compliance', value: 93 },
    { franchise: 'Chennai', metric: 'Revenue', value: 85 },
    { franchise: 'Chennai', metric: 'Client Satisfaction', value: 87 },
    { franchise: 'Chennai', metric: 'Staff Utilization', value: 82 },
    { franchise: 'Chennai', metric: 'Compliance', value: 90 }
  ];

  const getColor = (value: number) => {
    if (value >= 95) return '#22c55e';
    if (value >= 90) return '#84cc16';
    if (value >= 85) return '#eab308';
    if (value >= 80) return '#f97316';
    return '#ef4444';
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Franchise Performance Matrix</CardTitle>
        <CardDescription>Key metrics across all franchises</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-5 gap-1">
          <div className="col-span-1"></div>
          {['Revenue', 'Satisfaction', 'Utilization', 'Compliance'].map(metric => (
            <div key={metric} className="text-xs font-medium text-center p-2">
              {metric}
            </div>
          ))}
          {['Mumbai', 'Delhi', 'Bangalore', 'Chennai'].map(franchise => (
            <>
              <div key={`${franchise}-label`} className="text-xs font-medium p-2">
                {franchise}
              </div>
              {data
                .filter(d => d.franchise === franchise)
                .map(d => (
                  <div
                    key={`${d.franchise}-${d.metric}`}
                    className="p-2 text-center text-xs font-medium text-white rounded"
                    style={{ backgroundColor: getColor(d.value) }}
                  >
                    {d.value}%
                  </div>
                ))}
            </>
          ))}
        </div>
        <div className="flex items-center justify-center space-x-4 mt-4">
          <div className="flex items-center space-x-1">
            <div className="w-4 h-4 bg-green-500 rounded" />
            <span className="text-xs">Excellent (95+)</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-4 h-4 bg-lime-500 rounded" />
            <span className="text-xs">Good (90-94)</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-4 h-4 bg-yellow-500 rounded" />
            <span className="text-xs">Fair (85-89)</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-4 h-4 bg-orange-500 rounded" />
            <span className="text-xs">Needs Improvement (80-84)</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}