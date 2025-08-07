import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  TrendingUp, 
  TrendingDown, 
  Minus,
  Users,
  Clock,
  CheckCircle,
  AlertTriangle,
  Activity,
  Target,
  Award
} from "lucide-react";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface MetricCard {
  title: string;
  value: number | string;
  target: number | string;
  progress: number;
  trend: 'up' | 'down' | 'stable';
  trendValue: string;
  status: 'good' | 'warning' | 'critical';
}

export function PerformanceMetrics() {
  // Sample performance data - in production, this would come from API
  const metrics: MetricCard[] = [
    {
      title: "Client Satisfaction",
      value: "4.6/5.0",
      target: "4.5/5.0",
      progress: 92,
      trend: 'up',
      trendValue: "+0.2",
      status: 'good'
    },
    {
      title: "SLA Compliance",
      value: "94%",
      target: "95%",
      progress: 94,
      trend: 'down',
      trendValue: "-1%",
      status: 'warning'
    },
    {
      title: "Staff Utilization",
      value: "87%",
      target: "85%",
      progress: 87,
      trend: 'up',
      trendValue: "+3%",
      status: 'good'
    },
    {
      title: "Assessment TAT",
      value: "18 hrs",
      target: "24 hrs",
      progress: 75,
      trend: 'up',
      trendValue: "-2 hrs",
      status: 'good'
    },
    {
      title: "Visit Completion",
      value: "96%",
      target: "95%",
      progress: 96,
      trend: 'stable',
      trendValue: "0%",
      status: 'good'
    },
    {
      title: "Incident Rate",
      value: "0.8%",
      target: "<1%",
      progress: 20,
      trend: 'down',
      trendValue: "-0.2%",
      status: 'good'
    }
  ];

  const monthlyTrend = [
    { month: 'Jan', satisfaction: 4.2, sla: 92, utilization: 82 },
    { month: 'Feb', satisfaction: 4.3, sla: 93, utilization: 84 },
    { month: 'Mar', satisfaction: 4.4, sla: 94, utilization: 85 },
    { month: 'Apr', satisfaction: 4.5, sla: 95, utilization: 86 },
    { month: 'May', satisfaction: 4.5, sla: 94, utilization: 88 },
    { month: 'Jun', satisfaction: 4.6, sla: 94, utilization: 87 },
    { month: 'Jul', satisfaction: 4.6, sla: 94, utilization: 87 },
    { month: 'Aug', satisfaction: 4.6, sla: 94, utilization: 87 }
  ];

  const departmentPerformance = [
    { department: 'Care Team', score: 92, color: '#10b981' },
    { department: 'Implementors', score: 88, color: '#3b82f6' },
    { department: 'Administration', score: 85, color: '#8b5cf6' },
    { department: 'Support', score: 90, color: '#f59e0b' }
  ];

  const topPerformers = [
    { name: 'Anjali Patel', role: 'Care Team', score: 98, visits: 145 },
    { name: 'Rahul Sharma', role: 'Implementor', score: 96, assessments: 42 },
    { name: 'Priya Verma', role: 'Care Team', score: 95, visits: 138 },
    { name: 'Suresh Kumar', role: 'Implementor', score: 94, assessments: 38 },
    { name: 'Meera Singh', role: 'Care Team', score: 93, visits: 132 }
  ];

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="h-4 w-4 text-green-600" />;
      case 'down': return <TrendingDown className="h-4 w-4 text-red-600" />;
      default: return <Minus className="h-4 w-4 text-gray-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'good': return 'text-green-600';
      case 'warning': return 'text-orange-600';
      case 'critical': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="space-y-6">
      {/* Key Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {metrics.map((metric, index) => (
          <Card key={index}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center justify-between">
                {metric.title}
                {getTrendIcon(metric.trend)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-end justify-between mb-3">
                <div>
                  <div className={`text-2xl font-bold ${getStatusColor(metric.status)}`}>
                    {metric.value}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">
                    Target: {metric.target}
                  </p>
                </div>
                <div className="text-right">
                  <Badge variant={metric.status === 'good' ? 'default' : metric.status === 'warning' ? 'secondary' : 'destructive'}>
                    {metric.trendValue}
                  </Badge>
                </div>
              </div>
              <Progress value={metric.progress} className="h-2" />
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Performance Trends */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Activity className="h-5 w-5 mr-2" />
            Performance Trends (8 Months)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={monthlyTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="satisfaction" 
                stroke="#10b981" 
                name="Client Satisfaction"
                strokeWidth={2}
              />
              <Line 
                type="monotone" 
                dataKey="sla" 
                stroke="#3b82f6" 
                name="SLA Compliance %"
                strokeWidth={2}
              />
              <Line 
                type="monotone" 
                dataKey="utilization" 
                stroke="#f59e0b" 
                name="Staff Utilization %"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Department Performance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Target className="h-5 w-5 mr-2" />
              Department Performance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={departmentPerformance}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="department" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="score" fill="#3b82f6">
                  {departmentPerformance.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Top Performers */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Award className="h-5 w-5 mr-2" />
              Top Performers (This Month)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {topPerformers.map((performer, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className={`w-8 h-8 rounded-full ${index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-orange-600' : 'bg-blue-500'} text-white flex items-center justify-center text-sm font-bold`}>
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium">{performer.name}</p>
                      <p className="text-sm text-gray-500">{performer.role}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-semibold">{performer.score}%</p>
                    <p className="text-xs text-gray-500">
                      {performer.visits ? `${performer.visits} visits` : `${performer.assessments} assessments`}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alert Section */}
      <Card className="border-orange-200 bg-orange-50">
        <CardHeader>
          <CardTitle className="flex items-center text-orange-800">
            <AlertTriangle className="h-5 w-5 mr-2" />
            Performance Alerts
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            <div className="flex items-center justify-between p-2 bg-white rounded">
              <span className="text-sm">SLA Compliance below target in Mumbai district</span>
              <Badge variant="secondary">Action Required</Badge>
            </div>
            <div className="flex items-center justify-between p-2 bg-white rounded">
              <span className="text-sm">3 care team members with utilization below 70%</span>
              <Badge variant="secondary">Review</Badge>
            </div>
            <div className="flex items-center justify-between p-2 bg-white rounded">
              <span className="text-sm">Client satisfaction dropped in Pune region</span>
              <Badge variant="destructive">Urgent</Badge>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default PerformanceMetrics;