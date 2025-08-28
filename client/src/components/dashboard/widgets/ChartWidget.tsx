import React from 'react';
import { CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { WidgetProps } from '../WidgetSystem';
import { useQuery } from '@tanstack/react-query';

const ChartWidget: React.FC<WidgetProps> = ({ widget }) => {
  const { data: chartData } = useQuery({
    queryKey: ['/api/widgets/chart', widget.settings?.chartType],
    refetchInterval: 60000, // Refresh every minute
  });

  const defaultData = [
    { name: 'Mon', value: 40, visits: 24, revenue: 2400 },
    { name: 'Tue', value: 30, visits: 18, revenue: 1800 },
    { name: 'Wed', value: 50, visits: 32, revenue: 3200 },
    { name: 'Thu', value: 45, visits: 28, revenue: 2800 },
    { name: 'Fri', value: 60, visits: 38, revenue: 3800 },
    { name: 'Sat', value: 35, visits: 22, revenue: 2200 },
    { name: 'Sun', value: 25, visits: 15, revenue: 1500 },
  ];

  const data = chartData || defaultData;
  const chartType = widget.settings?.chartType || 'line';

  const renderChart = () => {
    switch (chartType) {
      case 'area':
        return (
          <AreaChart data={data}>
            <defs>
              <linearGradient id="colorValue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" stroke="#888" fontSize={12} />
            <YAxis stroke="#888" fontSize={12} />
            <Tooltip />
            <Area 
              type="monotone" 
              dataKey="value" 
              stroke="#3b82f6" 
              fillOpacity={1} 
              fill="url(#colorValue)" 
            />
          </AreaChart>
        );
      case 'bar':
        return (
          <BarChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" stroke="#888" fontSize={12} />
            <YAxis stroke="#888" fontSize={12} />
            <Tooltip />
            <Bar dataKey="visits" fill="#10b981" radius={[4, 4, 0, 0]} />
            <Bar dataKey="value" fill="#3b82f6" radius={[4, 4, 0, 0]} />
          </BarChart>
        );
      default:
        return (
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
            <XAxis dataKey="name" stroke="#888" fontSize={12} />
            <YAxis stroke="#888" fontSize={12} />
            <Tooltip />
            <Line 
              type="monotone" 
              dataKey="value" 
              stroke="#3b82f6" 
              strokeWidth={2}
              dot={{ fill: '#3b82f6', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6 }}
            />
            <Line 
              type="monotone" 
              dataKey="visits" 
              stroke="#10b981" 
              strokeWidth={2}
              dot={{ fill: '#10b981', strokeWidth: 2, r: 4 }}
              activeDot={{ r: 6 }}
            />
          </LineChart>
        );
    }
  };

  return (
    <>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-gray-600">
          Weekly Performance
        </CardTitle>
      </CardHeader>
      <CardContent>
        <ResponsiveContainer width="100%" height={200}>
          {renderChart()}
        </ResponsiveContainer>
      </CardContent>
    </>
  );
};

export default ChartWidget;