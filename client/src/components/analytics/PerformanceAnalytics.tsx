import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  TrendingUp, 
  TrendingDown, 
  Users, 
  Clock, 
  Target,
  Award,
  AlertCircle,
  Activity,
  BarChart3,
  PieChart as PieChartIcon
} from "lucide-react";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, AreaChart, Area } from 'recharts';

export function PerformanceAnalytics() {
  // Performance data
  const performanceMetrics = [
    { metric: "Service Delivery Rate", value: 94, target: 95, trend: "up" },
    { metric: "Client Retention", value: 89, target: 85, trend: "stable" },
    { metric: "Staff Utilization", value: 78, target: 80, trend: "down" },
    { metric: "Response Time", value: 92, target: 90, trend: "up" },
    { metric: "Cost Efficiency", value: 86, target: 85, trend: "up" },
    { metric: "Quality Score", value: 91, target: 90, trend: "stable" }
  ];

  // Monthly performance trends
  const monthlyTrends = [
    { month: 'Jan', efficiency: 82, quality: 88, satisfaction: 85, revenue: 450 },
    { month: 'Feb', efficiency: 84, quality: 89, satisfaction: 86, revenue: 480 },
    { month: 'Mar', efficiency: 85, quality: 90, satisfaction: 88, revenue: 520 },
    { month: 'Apr', efficiency: 87, quality: 91, satisfaction: 89, revenue: 550 },
    { month: 'May', efficiency: 88, quality: 92, satisfaction: 90, revenue: 580 },
    { month: 'Jun', efficiency: 89, quality: 93, satisfaction: 91, revenue: 610 },
    { month: 'Jul', efficiency: 90, quality: 93, satisfaction: 92, revenue: 640 },
    { month: 'Aug', efficiency: 91, quality: 94, satisfaction: 92, revenue: 670 }
  ];

  // Department performance
  const departmentPerformance = [
    { name: 'Clinical', score: 92, color: '#3b82f6' },
    { name: 'Operations', score: 88, color: '#10b981' },
    { name: 'Administration', score: 85, color: '#f59e0b' },
    { name: 'Finance', score: 90, color: '#8b5cf6' },
    { name: 'HR', score: 87, color: '#ef4444' }
  ];

  // Staff performance rankings
  const topPerformers = [
    { name: "Anjali Sharma", role: "Nurse", score: 98, visits: 142 },
    { name: "Rajesh Kumar", role: "Therapist", score: 96, visits: 128 },
    { name: "Priya Patel", role: "Caregiver", score: 95, visits: 156 },
    { name: "Amit Singh", role: "Nurse", score: 94, visits: 134 },
    { name: "Sunita Devi", role: "Caregiver", score: 93, visits: 148 }
  ];

  // Service category performance
  const servicePerformance = [
    { category: "Personal Care", completed: 342, pending: 18, efficiency: 95 },
    { category: "Medical Care", completed: 256, pending: 12, efficiency: 96 },
    { category: "Therapy", completed: 124, pending: 8, efficiency: 94 },
    { category: "Companionship", completed: 198, pending: 15, efficiency: 93 }
  ];

  const getTrendIcon = (trend: string) => {
    if (trend === 'up') return <TrendingUp className="h-4 w-4 text-green-600" />;
    if (trend === 'down') return <TrendingDown className="h-4 w-4 text-red-600" />;
    return <Activity className="h-4 w-4 text-gray-600" />;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Performance Analytics</h2>
          <p className="text-gray-600">Comprehensive performance metrics and insights</p>
        </div>
        <Button>
          Generate Report
        </Button>
      </div>

      {/* Key Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {performanceMetrics.map((metric, index) => (
          <Card key={index}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center justify-between">
                {metric.metric}
                {getTrendIcon(metric.trend)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl font-bold">{metric.value}%</span>
                <span className="text-sm text-gray-500">Target: {metric.target}%</span>
              </div>
              <Progress 
                value={metric.value} 
                className={`h-2 ${metric.value >= metric.target ? '' : 'bg-orange-100'}`}
              />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Performance Trends */}
      <Card>
        <CardHeader>
          <CardTitle>Performance Trends</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={monthlyTrends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="efficiency" stackId="1" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} />
              <Area type="monotone" dataKey="quality" stackId="1" stroke="#10b981" fill="#10b981" fillOpacity={0.6} />
              <Area type="monotone" dataKey="satisfaction" stackId="1" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.6} />
            </AreaChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Performance */}
        <Card>
          <CardHeader>
            <CardTitle>Department Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={departmentPerformance}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, score }) => `${name}: ${score}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="score"
                >
                  {departmentPerformance.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Performers */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="h-5 w-5 text-yellow-600" />
              Top Performers
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topPerformers.map((performer, index) => (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-white ${
                      index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-orange-600' : 'bg-blue-500'
                    }`}>
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium">{performer.name}</p>
                      <p className="text-sm text-gray-500">{performer.role}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold">{performer.score}%</p>
                    <p className="text-xs text-gray-500">{performer.visits} visits</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Service Performance */}
      <Card>
        <CardHeader>
          <CardTitle>Service Category Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {servicePerformance.map((service, index) => (
              <div key={index} className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-medium">{service.category}</span>
                  <div className="flex items-center gap-4">
                    <Badge variant="default">{service.completed} completed</Badge>
                    <Badge variant="secondary">{service.pending} pending</Badge>
                    <span className="text-sm font-semibold">{service.efficiency}% efficiency</span>
                  </div>
                </div>
                <Progress value={service.efficiency} className="h-2" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Revenue Trends */}
      <Card>
        <CardHeader>
          <CardTitle>Revenue Performance (in thousands)</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={monthlyTrends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="revenue" fill="#10b981" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}

export default PerformanceAnalytics;