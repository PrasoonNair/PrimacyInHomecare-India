import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  PieChart, Pie, Cell, BarChart, Bar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { 
  Users, Heart, UserCheck, Building2, 
  TrendingUp, TrendingDown, ArrowUpRight, ArrowDownRight 
} from "lucide-react";

interface StakeholderData {
  clients: { satisfaction: number; responses: number; trend: number };
  family: { satisfaction: number; responses: number; trend: number };
  staff: { satisfaction: number; responses: number; trend: number };
  stakeholders: { satisfaction: number; responses: number; trend: number };
}

interface StakeholderBreakdownProps {
  data: StakeholderData;
  timeRange: string;
}

export function StakeholderBreakdown({ data, timeRange }: StakeholderBreakdownProps) {
  
  // Convert data to chart format
  const stakeholderChartData = [
    { 
      name: 'Clients', 
      satisfaction: data.clients.satisfaction, 
      responses: data.clients.responses,
      trend: data.clients.trend,
      icon: Heart,
      color: '#3b82f6',
      description: 'Care recipients and their direct feedback'
    },
    { 
      name: 'Family', 
      satisfaction: data.family.satisfaction, 
      responses: data.family.responses,
      trend: data.family.trend,
      icon: Users,
      color: '#10b981',
      description: 'Family members and primary contacts'
    },
    { 
      name: 'Staff', 
      satisfaction: data.staff.satisfaction, 
      responses: data.staff.responses,
      trend: data.staff.trend,
      icon: UserCheck,
      color: '#f59e0b',
      description: 'Care team and administrative staff'
    },
    { 
      name: 'External', 
      satisfaction: data.stakeholders.satisfaction, 
      responses: data.stakeholders.responses,
      trend: data.stakeholders.trend,
      icon: Building2,
      color: '#8b5cf6',
      description: 'Partners, vendors, and external stakeholders'
    }
  ];

  // Response volume pie chart data
  const responseVolumeData = stakeholderChartData.map(item => ({
    name: item.name,
    value: item.responses,
    color: item.color
  }));

  // Radar chart data for satisfaction comparison
  const radarData = [
    {
      stakeholder: 'Communication',
      Clients: 4.2,
      Family: 4.1,
      Staff: 3.9,
      External: 4.0
    },
    {
      stakeholder: 'Service Quality',
      Clients: 4.5,
      Family: 4.3,
      Staff: 4.0,
      External: 4.2
    },
    {
      stakeholder: 'Responsiveness',
      Clients: 4.1,
      Family: 4.0,
      Staff: 3.8,
      External: 4.1
    },
    {
      stakeholder: 'Professional Care',
      Clients: 4.6,
      Family: 4.4,
      Staff: 4.2,
      External: 4.3
    },
    {
      stakeholder: 'Overall Experience',
      Clients: 4.3,
      Family: 4.2,
      Staff: 4.1,
      External: 4.2
    }
  ];

  // Satisfaction trends over time (mock data)
  const trendData = [
    { period: 'Week 1', Clients: 4.1, Family: 4.0, Staff: 4.2, External: 4.1 },
    { period: 'Week 2', Clients: 4.2, Family: 4.1, Staff: 4.0, External: 4.2 },
    { period: 'Week 3', Clients: 4.4, Family: 4.2, Staff: 3.9, External: 4.1 },
    { period: 'Week 4', Clients: 4.5, Family: 4.2, Staff: 4.1, External: 4.3 }
  ];

  const getTrendIcon = (trend: number) => {
    if (trend > 0) return <TrendingUp className="h-4 w-4 text-green-600" />;
    if (trend < 0) return <TrendingDown className="h-4 w-4 text-red-600" />;
    return <ArrowUpRight className="h-4 w-4 text-gray-600" />;
  };

  const getTrendColor = (trend: number) => {
    if (trend > 0) return 'text-green-600';
    if (trend < 0) return 'text-red-600';
    return 'text-gray-600';
  };

  const getSatisfactionColor = (satisfaction: number) => {
    if (satisfaction >= 4.5) return 'bg-green-500';
    if (satisfaction >= 4.0) return 'bg-blue-500';
    if (satisfaction >= 3.5) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getSatisfactionLabel = (satisfaction: number) => {
    if (satisfaction >= 4.5) return 'Excellent';
    if (satisfaction >= 4.0) return 'Very Good';
    if (satisfaction >= 3.5) return 'Good';
    return 'Needs Improvement';
  };

  return (
    <div className="space-y-6">
      {/* Stakeholder Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stakeholderChartData.map((stakeholder, index) => {
          const Icon = stakeholder.icon;
          return (
            <Card key={stakeholder.name} data-testid={`card-${stakeholder.name.toLowerCase()}`}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div 
                      className="p-3 rounded-full"
                      style={{ backgroundColor: `${stakeholder.color}20`, color: stakeholder.color }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="font-medium">{stakeholder.name}</h3>
                      <p className="text-xs text-muted-foreground">{stakeholder.responses} responses</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="flex items-center gap-1 mb-1">
                      {getTrendIcon(stakeholder.trend)}
                      <span className={`text-xs font-medium ${getTrendColor(stakeholder.trend)}`}>
                        {stakeholder.trend > 0 ? '+' : ''}{stakeholder.trend.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted-foreground">Satisfaction</span>
                    <span className="text-lg font-bold">{stakeholder.satisfaction.toFixed(1)}</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <div className="flex-1">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full transition-all duration-300 ${getSatisfactionColor(stakeholder.satisfaction)}`}
                          style={{ width: `${(stakeholder.satisfaction / 5) * 100}%` }}
                        />
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {getSatisfactionLabel(stakeholder.satisfaction)}
                    </Badge>
                  </div>
                  
                  <p className="text-xs text-muted-foreground pt-2">{stakeholder.description}</p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Response Volume Distribution */}
        <Card data-testid="card-response-volume">
          <CardHeader>
            <CardTitle>Response Volume Distribution</CardTitle>
            <CardDescription>Survey participation by stakeholder group</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={responseVolumeData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {responseVolumeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    formatter={(value: number) => [value.toLocaleString(), 'Responses']}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Satisfaction Comparison */}
        <Card data-testid="card-satisfaction-comparison">
          <CardHeader>
            <CardTitle>Satisfaction Comparison</CardTitle>
            <CardDescription>Performance across different metrics</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="stakeholder" className="text-xs" />
                  <PolarRadiusAxis 
                    angle={90} 
                    domain={[0, 5]} 
                    className="text-xs"
                    tickFormatter={(value) => value.toFixed(1)}
                  />
                  <Radar
                    name="Clients"
                    dataKey="Clients"
                    stroke="#3b82f6"
                    fill="#3b82f6"
                    fillOpacity={0.1}
                    strokeWidth={2}
                  />
                  <Radar
                    name="Family"
                    dataKey="Family"
                    stroke="#10b981"
                    fill="#10b981"
                    fillOpacity={0.1}
                    strokeWidth={2}
                  />
                  <Radar
                    name="Staff"
                    dataKey="Staff"
                    stroke="#f59e0b"
                    fill="#f59e0b"
                    fillOpacity={0.1}
                    strokeWidth={2}
                  />
                  <Radar
                    name="External"
                    dataKey="External"
                    stroke="#8b5cf6"
                    fill="#8b5cf6"
                    fillOpacity={0.1}
                    strokeWidth={2}
                  />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Satisfaction Trends Over Time */}
      <Card data-testid="card-satisfaction-trends">
        <CardHeader>
          <CardTitle>Satisfaction Trends Over Time</CardTitle>
          <CardDescription>Weekly satisfaction trends by stakeholder group</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" className="opacity-30" />
                <XAxis 
                  dataKey="period" 
                  axisLine={false}
                  tickLine={false}
                  className="text-xs"
                />
                <YAxis 
                  axisLine={false}
                  tickLine={false}
                  className="text-xs"
                  domain={[0, 5]}
                  tickFormatter={(value) => value.toFixed(1)}
                />
                <Tooltip 
                  formatter={(value: number, name: string) => [
                    value.toFixed(1), 
                    name
                  ]}
                />
                <Legend />
                <Bar dataKey="Clients" fill="#3b82f6" radius={[2, 2, 0, 0]} />
                <Bar dataKey="Family" fill="#10b981" radius={[2, 2, 0, 0]} />
                <Bar dataKey="Staff" fill="#f59e0b" radius={[2, 2, 0, 0]} />
                <Bar dataKey="External" fill="#8b5cf6" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Stakeholder Insights */}
      <Card data-testid="card-stakeholder-insights">
        <CardHeader>
          <CardTitle>Key Stakeholder Insights</CardTitle>
          <CardDescription>Important findings and recommendations by group</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div className="p-4 bg-blue-50 rounded-lg border border-blue-200">
                <div className="flex items-start gap-3">
                  <Heart className="h-5 w-5 text-blue-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-blue-800">Client Feedback</h4>
                    <p className="text-sm text-blue-700 mt-1">
                      Highest satisfaction in service quality (4.6/5.0). Clients appreciate personalized care plans and responsive communication.
                    </p>
                    <Badge className="bg-blue-100 text-blue-800 mt-2">Strength Area</Badge>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="flex items-start gap-3">
                  <Users className="h-5 w-5 text-green-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-green-800">Family Satisfaction</h4>
                    <p className="text-sm text-green-700 mt-1">
                      Strong improvement in communication (4.2/5.0). Families value regular updates and transparency in care delivery.
                    </p>
                    <Badge className="bg-green-100 text-green-800 mt-2">Improving</Badge>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="p-4 bg-yellow-50 rounded-lg border border-yellow-200">
                <div className="flex items-start gap-3">
                  <UserCheck className="h-5 w-5 text-yellow-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-yellow-800">Staff Concerns</h4>
                    <p className="text-sm text-yellow-700 mt-1">
                      Responsiveness scores below target (3.8/5.0). Staff feedback indicates need for better workload management and support tools.
                    </p>
                    <Badge className="bg-yellow-100 text-yellow-800 mt-2">Action Needed</Badge>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                <div className="flex items-start gap-3">
                  <Building2 className="h-5 w-5 text-purple-600 mt-0.5" />
                  <div>
                    <h4 className="font-medium text-purple-800">External Partnerships</h4>
                    <p className="text-sm text-purple-700 mt-1">
                      Steady partnership satisfaction (4.3/5.0). External stakeholders value collaboration and professional service delivery.
                    </p>
                    <Badge className="bg-purple-100 text-purple-800 mt-2">Stable</Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}