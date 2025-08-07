import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Shield, 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  FileText,
  Clock,
  Calendar,
  TrendingUp,
  Download,
  RefreshCw
} from "lucide-react";
import { useState } from "react";
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

interface ComplianceItem {
  id: string;
  category: string;
  requirement: string;
  status: 'compliant' | 'non-compliant' | 'partial';
  lastChecked: string;
  nextDue: string;
  responsible: string;
  priority: 'high' | 'medium' | 'low';
  documentation?: string;
}

interface ComplianceCategory {
  name: string;
  score: number;
  items: number;
  compliant: number;
  nonCompliant: number;
  partial: number;
}

export function ComplianceMonitoring() {
  const [selectedCategory, setSelectedCategory] = useState('all');

  // Compliance requirements
  const complianceItems: ComplianceItem[] = [
    {
      id: "REG001",
      category: "Clinical Standards",
      requirement: "All care staff must have valid nursing licenses",
      status: 'compliant',
      lastChecked: "2025-08-01",
      nextDue: "2025-09-01",
      responsible: "HR Manager",
      priority: 'high'
    },
    {
      id: "REG002",
      category: "Documentation",
      requirement: "Visit notes must be completed within 24 hours",
      status: 'partial',
      lastChecked: "2025-08-05",
      nextDue: "2025-08-15",
      responsible: "Care Team Lead",
      priority: 'high'
    },
    {
      id: "REG003",
      category: "Safety",
      requirement: "Emergency procedures training completed annually",
      status: 'compliant',
      lastChecked: "2025-07-15",
      nextDue: "2026-07-15",
      responsible: "Safety Officer",
      priority: 'medium'
    },
    {
      id: "REG004",
      category: "Privacy",
      requirement: "HIPAA compliance training for all staff",
      status: 'compliant',
      lastChecked: "2025-06-01",
      nextDue: "2026-06-01",
      responsible: "Compliance Officer",
      priority: 'high'
    },
    {
      id: "REG005",
      category: "Medication",
      requirement: "Medication administration records properly maintained",
      status: 'compliant',
      lastChecked: "2025-08-06",
      nextDue: "2025-08-13",
      responsible: "Nursing Supervisor",
      priority: 'high'
    },
    {
      id: "REG006",
      category: "Training",
      requirement: "Infection control training completed",
      status: 'non-compliant',
      lastChecked: "2025-07-01",
      nextDue: "2025-08-01",
      responsible: "Training Coordinator",
      priority: 'high',
      documentation: "3 staff members overdue"
    }
  ];

  // Compliance categories summary
  const categories: ComplianceCategory[] = [
    {
      name: "Clinical Standards",
      score: 95,
      items: 12,
      compliant: 11,
      nonCompliant: 0,
      partial: 1
    },
    {
      name: "Documentation",
      score: 87,
      items: 8,
      compliant: 6,
      nonCompliant: 1,
      partial: 1
    },
    {
      name: "Safety",
      score: 98,
      items: 10,
      compliant: 10,
      nonCompliant: 0,
      partial: 0
    },
    {
      name: "Privacy",
      score: 100,
      items: 6,
      compliant: 6,
      nonCompliant: 0,
      partial: 0
    },
    {
      name: "Medication",
      score: 92,
      items: 9,
      compliant: 8,
      nonCompliant: 0,
      partial: 1
    },
    {
      name: "Training",
      score: 85,
      items: 7,
      compliant: 5,
      nonCompliant: 1,
      partial: 1
    }
  ];

  // Compliance trends data
  const complianceTrends = [
    { month: 'Jan', overall: 88, clinical: 90, safety: 95, documentation: 82 },
    { month: 'Feb', overall: 89, clinical: 91, safety: 96, documentation: 83 },
    { month: 'Mar', overall: 90, clinical: 92, safety: 97, documentation: 85 },
    { month: 'Apr', overall: 91, clinical: 93, safety: 98, documentation: 86 },
    { month: 'May', overall: 92, clinical: 94, safety: 98, documentation: 87 },
    { month: 'Jun', overall: 93, clinical: 95, safety: 98, documentation: 87 },
    { month: 'Jul', overall: 93, clinical: 95, safety: 98, documentation: 87 },
    { month: 'Aug', overall: 93, clinical: 95, safety: 98, documentation: 87 }
  ];

  // Upcoming deadlines
  const upcomingDeadlines = [
    { task: "Staff license renewal", due: "2025-08-10", priority: 'high' },
    { task: "Documentation audit", due: "2025-08-15", priority: 'medium' },
    { task: "Safety inspection", due: "2025-08-20", priority: 'high' },
    { task: "Policy review", due: "2025-08-25", priority: 'low' },
    { task: "Training completion deadline", due: "2025-08-30", priority: 'high' }
  ];

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'compliant':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'non-compliant':
        return <XCircle className="h-5 w-5 text-red-600" />;
      case 'partial':
        return <AlertTriangle className="h-5 w-5 text-orange-600" />;
      default:
        return null;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant': return 'default';
      case 'non-compliant': return 'destructive';
      case 'partial': return 'secondary';
      default: return 'outline';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  // Calculate overall compliance
  const totalItems = complianceItems.length;
  const compliantItems = complianceItems.filter(i => i.status === 'compliant').length;
  const overallCompliance = Math.round((compliantItems / totalItems) * 100);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Compliance Monitoring</h2>
          <p className="text-gray-600">Track regulatory compliance and requirements</p>
        </div>
        <div className="flex gap-3">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
          <Button>
            <RefreshCw className="h-4 w-4 mr-2" />
            Run Audit
          </Button>
        </div>
      </div>

      {/* Overall Compliance Score */}
      <Card className="border-green-200 bg-gradient-to-r from-green-50 to-emerald-50">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Overall Compliance Score</p>
              <div className="flex items-baseline gap-3 mt-2">
                <span className="text-4xl font-bold text-green-600">{overallCompliance}%</span>
                <Badge variant="default">
                  <TrendingUp className="h-3 w-3 mr-1" />
                  +2% from last month
                </Badge>
              </div>
              <p className="text-sm text-gray-500 mt-1">
                {compliantItems} of {totalItems} requirements met
              </p>
            </div>
            <Shield className="h-16 w-16 text-green-500 opacity-50" />
          </div>
          <Progress value={overallCompliance} className="mt-4 h-3" />
        </CardContent>
      </Card>

      {/* Compliance Categories */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {categories.map((category, index) => (
          <Card key={index} className="hover:shadow-md transition-shadow cursor-pointer">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-medium flex items-center justify-between">
                {category.name}
                <span className="text-lg font-bold">{category.score}%</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Progress value={category.score} className="mb-3 h-2" />
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div className="text-center">
                  <p className="font-semibold text-green-600">{category.compliant}</p>
                  <p className="text-gray-500">Compliant</p>
                </div>
                <div className="text-center">
                  <p className="font-semibold text-orange-600">{category.partial}</p>
                  <p className="text-gray-500">Partial</p>
                </div>
                <div className="text-center">
                  <p className="font-semibold text-red-600">{category.nonCompliant}</p>
                  <p className="text-gray-500">Non-Compliant</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Compliance Items List */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Compliance Requirements</span>
            <div className="flex gap-2">
              <Badge variant="outline">All Categories</Badge>
              <Badge variant="destructive">1 Non-Compliant</Badge>
              <Badge variant="secondary">2 Partial</Badge>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {complianceItems.map((item) => (
              <div key={item.id} className="border rounded-lg p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      {getStatusIcon(item.status)}
                      <span className="font-mono text-sm">{item.id}</span>
                      <Badge variant={getStatusColor(item.status)}>
                        {item.status}
                      </Badge>
                      <Badge variant={getPriorityColor(item.priority)}>
                        {item.priority} priority
                      </Badge>
                    </div>
                    <p className="font-medium mb-2">{item.requirement}</p>
                    {item.documentation && (
                      <Alert className="mb-2">
                        <AlertTriangle className="h-4 w-4" />
                        <AlertDescription>{item.documentation}</AlertDescription>
                      </Alert>
                    )}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-gray-600">
                      <div>
                        <span className="font-medium">Category:</span> {item.category}
                      </div>
                      <div>
                        <span className="font-medium">Last Checked:</span> {item.lastChecked}
                      </div>
                      <div>
                        <span className="font-medium">Next Due:</span> {item.nextDue}
                      </div>
                      <div>
                        <span className="font-medium">Responsible:</span> {item.responsible}
                      </div>
                    </div>
                  </div>
                  <Button size="sm" variant="outline">
                    <FileText className="h-4 w-4 mr-1" />
                    Details
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Compliance Trends */}
      <Card>
        <CardHeader>
          <CardTitle>Compliance Trends</CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={complianceTrends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="overall" 
                stroke="#3b82f6" 
                name="Overall"
                strokeWidth={2}
              />
              <Line 
                type="monotone" 
                dataKey="clinical" 
                stroke="#10b981" 
                name="Clinical"
                strokeWidth={2}
              />
              <Line 
                type="monotone" 
                dataKey="safety" 
                stroke="#8b5cf6" 
                name="Safety"
                strokeWidth={2}
              />
              <Line 
                type="monotone" 
                dataKey="documentation" 
                stroke="#f59e0b" 
                name="Documentation"
                strokeWidth={2}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Upcoming Deadlines */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="h-5 w-5 mr-2" />
            Upcoming Compliance Deadlines
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {upcomingDeadlines.map((deadline, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Clock className="h-4 w-4 text-gray-500" />
                  <div>
                    <p className="font-medium">{deadline.task}</p>
                    <p className="text-sm text-gray-500">Due: {deadline.due}</p>
                  </div>
                </div>
                <Badge variant={getPriorityColor(deadline.priority)}>
                  {deadline.priority}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default ComplianceMonitoring;