import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar
} from 'recharts';
import {
  TrendingUp,
  TrendingDown,
  Users,
  Clock,
  AlertTriangle,
  CheckCircle,
  Calendar,
  Target,
  Activity,
  BarChart3
} from 'lucide-react';

// Mock data for forecasting - in real implementation, this would come from API
const forecastData = [
  { month: 'Jan 2025', actualHours: 2400, forecastHours: 2450, currentStaff: 12, requiredStaff: 12, capacity: 95 },
  { month: 'Feb 2025', actualHours: 2600, forecastHours: 2680, currentStaff: 12, requiredStaff: 13, capacity: 98 },
  { month: 'Mar 2025', actualHours: 2800, forecastHours: 2850, currentStaff: 13, requiredStaff: 14, capacity: 92 },
  { month: 'Apr 2025', actualHours: null, forecastHours: 3100, currentStaff: 14, requiredStaff: 15, capacity: 88 },
  { month: 'May 2025', actualHours: null, forecastHours: 3350, currentStaff: 15, requiredStaff: 17, capacity: 85 },
  { month: 'Jun 2025', actualHours: null, forecastHours: 3600, currentStaff: 17, requiredStaff: 18, capacity: 92 },
  { month: 'Jul 2025', actualHours: null, forecastHours: 3800, currentStaff: 18, requiredStaff: 19, capacity: 95 },
  { month: 'Aug 2025', actualHours: null, forecastHours: 3950, currentStaff: 19, requiredStaff: 20, capacity: 97 },
];

const staffingGaps = [
  { period: 'Mar 2025', gap: 1, severity: 'low', impact: 'Minimal overtime expected' },
  { period: 'Apr 2025', gap: 1, severity: 'medium', impact: '8% capacity reduction' },
  { period: 'May 2025', gap: 2, severity: 'high', impact: '15% capacity reduction, client delays possible' },
];

const kpiTargets = [
  { metric: 'Staff Utilization', current: 92, target: 85, status: 'warning' },
  { metric: 'Response Time', current: 2.3, target: 2.0, status: 'good', unit: 'hours' },
  { metric: 'Client Satisfaction', current: 94, target: 95, status: 'good', unit: '%' },
  { metric: 'Overtime Hours', current: 180, target: 120, status: 'alert', unit: 'hrs/month' },
];

export default function ResourceForecastingDashboard() {
  const [timeframe, setTimeframe] = useState('6months');
  const [district, setDistrict] = useState('all');

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return 'bg-yellow-100 text-yellow-800 border-yellow-300';
      case 'medium': return 'bg-orange-100 text-orange-800 border-orange-300';
      case 'high': return 'bg-red-100 text-red-800 border-red-300';
      default: return 'bg-gray-100 text-gray-800 border-gray-300';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'good': return 'text-green-600';
      case 'warning': return 'text-yellow-600';
      case 'alert': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="space-y-6" data-testid="resource-forecasting-dashboard">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Resource Forecasting</h2>
          <p className="text-gray-600">Support hours demand vs staffing capacity planning</p>
        </div>
        <div className="flex space-x-3">
          <Select value={district} onValueChange={setDistrict}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Districts</SelectItem>
              <SelectItem value="mumbai">Mumbai</SelectItem>
              <SelectItem value="delhi">Delhi</SelectItem>
              <SelectItem value="bangalore">Bangalore</SelectItem>
            </SelectContent>
          </Select>
          <Select value={timeframe} onValueChange={setTimeframe}>
            <SelectTrigger className="w-36">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3months">3 Months</SelectItem>
              <SelectItem value="6months">6 Months</SelectItem>
              <SelectItem value="12months">12 Months</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Clock className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Forecasted Hours</p>
                <p className="text-2xl font-bold text-gray-900">3,950</p>
                <p className="text-xs text-green-600 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  +18% vs current
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <Users className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Staff Required</p>
                <p className="text-2xl font-bold text-gray-900">20</p>
                <p className="text-xs text-orange-600 flex items-center">
                  <TrendingUp className="w-3 h-3 mr-1" />
                  +5 vs current
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-yellow-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Staffing Gaps</p>
                <p className="text-2xl font-bold text-gray-900">3</p>
                <p className="text-xs text-red-600">Next 6 months</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Target className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Capacity</p>
                <p className="text-2xl font-bold text-gray-900">97%</p>
                <p className="text-xs text-green-600">Target: 85%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="forecast" className="space-y-4">
        <TabsList>
          <TabsTrigger value="forecast" data-testid="tab-forecast">Demand Forecast</TabsTrigger>
          <TabsTrigger value="staffing" data-testid="tab-staffing">Staffing Analysis</TabsTrigger>
          <TabsTrigger value="gaps" data-testid="tab-gaps">Resource Gaps</TabsTrigger>
          <TabsTrigger value="kpis" data-testid="tab-kpis">Performance KPIs</TabsTrigger>
        </TabsList>

        <TabsContent value="forecast">
          <Card>
            <CardHeader>
              <CardTitle>Support Hours Demand Forecast</CardTitle>
              <CardDescription>
                Projected support hours vs current staffing capacity
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={forecastData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="actualHours"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      name="Actual Hours"
                      connectNulls={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="forecastHours"
                      stroke="#10b981"
                      strokeWidth={2}
                      strokeDasharray="5 5"
                      name="Forecasted Hours"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="staffing">
          <Card>
            <CardHeader>
              <CardTitle>Staffing Requirements Analysis</CardTitle>
              <CardDescription>
                Current vs required staff levels over time
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={forecastData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Bar dataKey="currentStaff" fill="#3b82f6" name="Current Staff" />
                    <Bar dataKey="requiredStaff" fill="#10b981" name="Required Staff" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="gaps">
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Identified Resource Gaps</CardTitle>
                <CardDescription>
                  Periods where staffing may be insufficient
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {staffingGaps.map((gap, index) => (
                    <div
                      key={index}
                      className={`p-4 rounded-lg border-2 ${getSeverityColor(gap.severity)}`}
                      data-testid={`gap-${gap.period.toLowerCase().replace(' ', '-')}`}
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="flex items-center space-x-2 mb-2">
                            <h4 className="font-semibold">{gap.period}</h4>
                            <Badge variant={gap.severity === 'high' ? 'destructive' : gap.severity === 'medium' ? 'default' : 'secondary'}>
                              {gap.severity} priority
                            </Badge>
                          </div>
                          <p className="text-sm mb-1">
                            <strong>Staff Gap:</strong> {gap.gap} {gap.gap === 1 ? 'person' : 'people'}
                          </p>
                          <p className="text-sm">{gap.impact}</p>
                        </div>
                        <div className="text-right">
                          <Button size="sm" variant="outline" data-testid={`action-${gap.period.toLowerCase().replace(' ', '-')}`}>
                            Plan Hiring
                          </Button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recommended Actions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-red-500 rounded-full mt-2"></div>
                    <div>
                      <p className="font-medium">Immediate: Start hiring process for May 2025</p>
                      <p className="text-sm text-gray-600">2 additional care team members needed</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                    <div>
                      <p className="font-medium">Short-term: Cross-training program</p>
                      <p className="text-sm text-gray-600">Improve staff flexibility across districts</p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                    <div>
                      <p className="font-medium">Long-term: Capacity planning review</p>
                      <p className="text-sm text-gray-600">Assess technology solutions for efficiency gains</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="kpis">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {kpiTargets.map((kpi, index) => (
              <Card key={index}>
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">{kpi.metric}</CardTitle>
                    <div className={`text-xl font-bold ${getStatusColor(kpi.status)}`}>
                      {kpi.current}{kpi.unit || '%'}
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Target: {kpi.target}{kpi.unit || '%'}</span>
                      <span className={getStatusColor(kpi.status)}>
                        {kpi.status === 'good' ? <CheckCircle className="w-4 h-4" /> : 
                         kpi.status === 'warning' ? <AlertTriangle className="w-4 h-4" /> :
                         <AlertTriangle className="w-4 h-4" />}
                      </span>
                    </div>
                    <Progress 
                      value={kpi.metric === 'Staff Utilization' ? 
                        Math.min((kpi.current / 100) * 100, 100) : 
                        Math.min((kpi.current / kpi.target) * 100, 100)} 
                      className="h-2"
                    />
                    <p className="text-xs text-gray-600">
                      {kpi.status === 'good' ? 'Meeting targets' :
                       kpi.status === 'warning' ? 'Attention needed' :
                       'Action required'}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}