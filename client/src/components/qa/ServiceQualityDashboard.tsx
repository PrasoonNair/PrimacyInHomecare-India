import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  TrendingUp,
  TrendingDown,
  Star,
  FileText,
  Users,
  Clock,
  Activity,
  Shield,
  Award
} from "lucide-react";
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar } from 'recharts';
import { useState } from "react";

interface QualityMetric {
  category: string;
  score: number;
  target: number;
  trend: 'up' | 'down' | 'stable';
  issues: number;
}

export function ServiceQualityDashboard() {
  const [selectedPeriod, setSelectedPeriod] = useState('month');

  // Quality metrics data
  const qualityMetrics: QualityMetric[] = [
    {
      category: "Service Delivery",
      score: 94,
      target: 95,
      trend: 'up',
      issues: 3
    },
    {
      category: "Clinical Standards",
      score: 97,
      target: 95,
      trend: 'stable',
      issues: 1
    },
    {
      category: "Documentation",
      score: 89,
      target: 90,
      trend: 'down',
      issues: 5
    },
    {
      category: "Client Satisfaction",
      score: 92,
      target: 90,
      trend: 'up',
      issues: 2
    },
    {
      category: "Safety Protocols",
      score: 98,
      target: 98,
      trend: 'stable',
      issues: 0
    },
    {
      category: "Timeliness",
      score: 91,
      target: 95,
      trend: 'down',
      issues: 4
    }
  ];

  // Service quality trends
  const qualityTrends = [
    { month: 'Jan', quality: 88, satisfaction: 85, compliance: 90 },
    { month: 'Feb', quality: 89, satisfaction: 87, compliance: 91 },
    { month: 'Mar', quality: 91, satisfaction: 89, compliance: 92 },
    { month: 'Apr', quality: 92, satisfaction: 90, compliance: 93 },
    { month: 'May', quality: 93, satisfaction: 91, compliance: 94 },
    { month: 'Jun', quality: 94, satisfaction: 92, compliance: 95 },
    { month: 'Jul', quality: 94, satisfaction: 92, compliance: 95 },
    { month: 'Aug', quality: 94, satisfaction: 92, compliance: 95 }
  ];

  // Compliance checklist
  const complianceItems = [
    { item: "Care Plan Adherence", status: 'pass', score: 98 },
    { item: "Medication Management", status: 'pass', score: 96 },
    { item: "Infection Control", status: 'pass', score: 99 },
    { item: "Documentation Standards", status: 'warning', score: 87 },
    { item: "Privacy & Confidentiality", status: 'pass', score: 100 },
    { item: "Emergency Procedures", status: 'pass', score: 95 },
    { item: "Equipment Maintenance", status: 'warning', score: 88 },
    { item: "Staff Training", status: 'pass', score: 92 }
  ];

  // Service performance by category
  const servicePerformance = [
    { service: 'Personal Care', quality: 95, volume: 342, satisfaction: 4.7 },
    { service: 'Medical Care', quality: 97, volume: 256, satisfaction: 4.8 },
    { service: 'Physiotherapy', quality: 93, volume: 124, satisfaction: 4.6 },
    { service: 'Companionship', quality: 91, volume: 198, satisfaction: 4.5 },
    { service: 'Meal Preparation', quality: 89, volume: 287, satisfaction: 4.4 }
  ];

  // Audit findings
  const recentAudits = [
    {
      date: "2025-08-05",
      type: "Clinical Audit",
      score: 95,
      findings: 2,
      status: "Completed",
      auditor: "Dr. Sarah Johnson"
    },
    {
      date: "2025-08-01",
      type: "Documentation Review",
      score: 88,
      findings: 5,
      status: "Action Required",
      auditor: "Quality Team"
    },
    {
      date: "2025-07-28",
      type: "Safety Inspection",
      score: 98,
      findings: 1,
      status: "Completed",
      auditor: "Safety Officer"
    }
  ];

  // Quality issues
  const qualityIssues = [
    {
      id: "QI001",
      issue: "Delayed medication administration",
      severity: "Medium",
      dateReported: "2025-08-06",
      status: "Under Investigation",
      assignedTo: "Nursing Supervisor"
    },
    {
      id: "QI002",
      issue: "Incomplete visit documentation",
      severity: "Low",
      dateReported: "2025-08-05",
      status: "Resolved",
      assignedTo: "Care Team Lead"
    },
    {
      id: "QI003",
      issue: "Client fall incident",
      severity: "High",
      dateReported: "2025-08-04",
      status: "Action Plan Created",
      assignedTo: "Clinical Director"
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pass': return 'text-green-600';
      case 'warning': return 'text-orange-600';
      case 'fail': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const getSeverityBadge = (severity: string): any => {
    switch (severity) {
      case 'High': return 'destructive';
      case 'Medium': return 'secondary';
      case 'Low': return 'outline';
      default: return 'outline';
    }
  };

  // Radar chart data for quality dimensions
  const radarData = qualityMetrics.map(metric => ({
    category: metric.category,
    score: metric.score,
    target: metric.target
  }));

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Service Quality Assurance</h2>
          <p className="text-gray-600">Monitor and ensure high-quality service delivery</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">
            <FileText className="h-4 w-4 mr-2" />
            Generate Report
          </Button>
          <Button>
            <Shield className="h-4 w-4 mr-2" />
            Start Audit
          </Button>
        </div>
      </div>

      {/* Overall Quality Score */}
      <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Overall Quality Score</p>
              <div className="flex items-baseline gap-2 mt-2">
                <span className="text-4xl font-bold text-blue-600">93.5%</span>
                <Badge variant="default" className="mb-2">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  +2.3%
                </Badge>
              </div>
              <p className="text-sm text-gray-500 mt-1">Target: 95% | Industry Avg: 89%</p>
            </div>
            <div className="text-right">
              <Award className="h-16 w-16 text-blue-500 opacity-50" />
            </div>
          </div>
          <Progress value={93.5} className="mt-4 h-3" />
        </CardContent>
      </Card>

      {/* Quality Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {qualityMetrics.map((metric, index) => (
          <Card key={index}>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center justify-between">
                {metric.category}
                {metric.trend === 'up' ? (
                  <TrendingUp className="h-4 w-4 text-green-600" />
                ) : metric.trend === 'down' ? (
                  <TrendingDown className="h-4 w-4 text-red-600" />
                ) : (
                  <Activity className="h-4 w-4 text-gray-600" />
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex items-center justify-between mb-2">
                <span className="text-2xl font-bold">{metric.score}%</span>
                <Badge variant={metric.issues > 0 ? 'secondary' : 'outline'}>
                  {metric.issues} issues
                </Badge>
              </div>
              <Progress 
                value={metric.score} 
                className="h-2"
              />
              <p className="text-xs text-gray-500 mt-2">Target: {metric.target}%</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Main Tabs */}
      <Tabs defaultValue="trends" className="space-y-4">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="trends">Trends</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
          <TabsTrigger value="audits">Audits</TabsTrigger>
          <TabsTrigger value="issues">Issues</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        {/* Trends Tab */}
        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Quality Trends Over Time</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={qualityTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="quality" 
                    stroke="#3b82f6" 
                    name="Overall Quality"
                    strokeWidth={2}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="satisfaction" 
                    stroke="#10b981" 
                    name="Client Satisfaction"
                    strokeWidth={2}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="compliance" 
                    stroke="#8b5cf6" 
                    name="Compliance Rate"
                    strokeWidth={2}
                  />
                </LineChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Quality Dimensions Radar</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <RadarChart data={radarData}>
                  <PolarGrid />
                  <PolarAngleAxis dataKey="category" />
                  <PolarRadiusAxis angle={90} domain={[0, 100]} />
                  <Radar 
                    name="Current Score" 
                    dataKey="score" 
                    stroke="#3b82f6" 
                    fill="#3b82f6" 
                    fillOpacity={0.6} 
                  />
                  <Radar 
                    name="Target" 
                    dataKey="target" 
                    stroke="#ef4444" 
                    fill="#ef4444" 
                    fillOpacity={0.3} 
                  />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Compliance Tab */}
        <TabsContent value="compliance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Compliance Checklist</span>
                <Badge variant="default">Last Updated: Today</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {complianceItems.map((item, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {item.status === 'pass' ? (
                        <CheckCircle className={`h-5 w-5 ${getStatusColor(item.status)}`} />
                      ) : item.status === 'warning' ? (
                        <AlertTriangle className={`h-5 w-5 ${getStatusColor(item.status)}`} />
                      ) : (
                        <XCircle className={`h-5 w-5 ${getStatusColor(item.status)}`} />
                      )}
                      <span className="font-medium">{item.item}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Progress value={item.score} className="w-24 h-2" />
                      <span className="text-sm font-semibold w-12 text-right">{item.score}%</span>
                    </div>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex gap-2">
                <Button variant="outline" className="flex-1">
                  View Details
                </Button>
                <Button className="flex-1">
                  Download Compliance Report
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Audits Tab */}
        <TabsContent value="audits" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Quality Audits</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {recentAudits.map((audit, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <div className="flex items-center gap-3 mb-2">
                          <h4 className="font-semibold">{audit.type}</h4>
                          <Badge variant={audit.status === 'Completed' ? 'default' : 'secondary'}>
                            {audit.status}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm text-gray-600">
                          <div>
                            <span className="font-medium">Date:</span> {audit.date}
                          </div>
                          <div>
                            <span className="font-medium">Auditor:</span> {audit.auditor}
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold">{audit.score}%</div>
                        <p className="text-sm text-gray-500">{audit.findings} findings</p>
                      </div>
                    </div>
                    {audit.status === 'Action Required' && (
                      <div className="mt-3 pt-3 border-t">
                        <Button size="sm" variant="outline">
                          View Action Plan
                        </Button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Issues Tab */}
        <TabsContent value="issues" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Quality Issues Tracker</span>
                <div className="flex gap-2">
                  <Badge variant="destructive">1 High</Badge>
                  <Badge variant="secondary">1 Medium</Badge>
                  <Badge variant="outline">1 Low</Badge>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {qualityIssues.map((issue) => (
                  <div key={issue.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <span className="font-mono text-sm">{issue.id}</span>
                          <Badge variant={getSeverityBadge(issue.severity)}>
                            {issue.severity}
                          </Badge>
                          <Badge variant="outline">
                            {issue.status}
                          </Badge>
                        </div>
                        <p className="font-medium">{issue.issue}</p>
                        <div className="flex gap-4 mt-2 text-sm text-gray-600">
                          <span>Reported: {issue.dateReported}</span>
                          <span>Assigned to: {issue.assignedTo}</span>
                        </div>
                      </div>
                      <Button size="sm" variant="outline">
                        View Details
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Performance Tab */}
        <TabsContent value="performance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Service Performance by Category</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {servicePerformance.map((service, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold">{service.service}</h4>
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 text-yellow-500" />
                        <span className="font-medium">{service.satisfaction}</span>
                      </div>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Quality Score</p>
                        <div className="flex items-center gap-2">
                          <Progress value={service.quality} className="flex-1 h-2" />
                          <span className="font-semibold">{service.quality}%</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-gray-600">Volume</p>
                        <p className="font-semibold">{service.volume} visits</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Satisfaction</p>
                        <p className="font-semibold">{service.satisfaction}/5.0</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

export default ServiceQualityDashboard;