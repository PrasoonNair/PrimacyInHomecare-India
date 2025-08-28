import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ModernDashboardLayout } from "@/components/dashboard/modern-dashboard-layout";
import { CareWorkerAllocation } from "@/components/care-packages/CareWorkerAllocation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, 
  Calendar, 
  CheckCircle,
  Clock,
  AlertTriangle,
  Activity,
  Target,
  MapPin,
  Zap,
  BarChart3,
  Plus,
  Settings,
  Heart,
  Shield,
  Award
} from "lucide-react";

export default function EnhancedImplementorDashboardModern() {
  const [selectedView, setSelectedView] = useState("overview");

  // Fetch implementor-specific data
  const { data: assessmentQueue } = useQuery({
    queryKey: ["/api/implementor/assessment-queue"],
  });

  const { data: activeClients } = useQuery({
    queryKey: ["/api/implementor/active-clients"],
  });

  const { data: performanceMetrics } = useQuery({
    queryKey: ["/api/implementor/performance"],
  });

  // Implementor metrics with care-focused design
  const implementorMetrics = [
    {
      title: "Assessments Today",
      value: performanceMetrics?.todayAssessments || "6",
      change: 20,
      changeType: "increase" as const,
      icon: <Activity className="h-5 w-5" />,
      color: "blue" as const,
      description: "Completed and scheduled"
    },
    {
      title: "Active Care Plans",
      value: performanceMetrics?.activePlans || "38",
      change: 5,
      changeType: "increase" as const,
      icon: <Heart className="h-5 w-5" />,
      color: "green" as const,
      description: "Under supervision"
    },
    {
      title: "Quality Score",
      value: performanceMetrics?.qualityScore || "4.8/5",
      change: 3,
      changeType: "increase" as const,
      icon: <Award className="h-5 w-5" />,
      color: "purple" as const,
      description: "Client satisfaction"
    },
    {
      title: "Response Time",
      value: performanceMetrics?.responseTime || "8min",
      change: -15,
      changeType: "decrease" as const,
      icon: <Clock className="h-5 w-5" />,
      color: "orange" as const,
      description: "Average response"
    }
  ];

  // Implementor-specific alerts
  const implementorAlerts = [
    {
      id: "urgent-assessment",
      type: "warning" as const,
      title: "Urgent Assessment Required",
      message: "High-priority client assessment due today at 2:00 PM",
      action: "View Details",
      onAction: () => console.log("Navigate to assessment")
    },
    {
      id: "follow-up",
      type: "info" as const,
      title: "Follow-up Scheduled",
      message: "3 clients require follow-up assessments this week",
      action: "Schedule",
      onAction: () => console.log("Schedule follow-ups")
    }
  ];

  const quickActions = [
    {
      label: "New Assessment",
      icon: <Plus className="h-4 w-4" />,
      onClick: () => console.log("New assessment"),
      variant: "default" as const
    },
    {
      label: "Smart Allocation",
      icon: <Zap className="h-4 w-4" />,
      onClick: () => console.log("Smart allocation"),
      variant: "secondary" as const
    },
    {
      label: "Generate Report",
      icon: <BarChart3 className="h-4 w-4" />,
      onClick: () => console.log("Generate report"),
      variant: "outline" as const
    }
  ];

  return (
    <ModernDashboardLayout
      title="Care Implementor Dashboard"
      subtitle="Intelligent care coordination and assessment management"
      role="implementor"
      allowedRoles={['implementor', 'administrator', 'general_manager']}
      metrics={implementorMetrics}
      alerts={implementorAlerts}
      quickActions={quickActions}
    >
      <div className="space-y-6">
        {/* Assessment Queue Overview */}
        <Card className="health-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-blue-600" />
              Assessment Queue Management
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-gradient-to-br from-red-50 to-red-100 rounded-lg border border-red-200">
                <div className="text-2xl font-bold text-red-600">3</div>
                <div className="text-sm text-red-700">Urgent Today</div>
                <div className="text-xs text-red-600 mt-1">Within 2 hours</div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg border border-orange-200">
                <div className="text-2xl font-bold text-orange-600">8</div>
                <div className="text-sm text-orange-700">Due Today</div>
                <div className="text-xs text-orange-600 mt-1">Regular priority</div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border border-blue-200">
                <div className="text-2xl font-bold text-blue-600">12</div>
                <div className="text-sm text-blue-700">This Week</div>
                <div className="text-xs text-blue-600 mt-1">Scheduled ahead</div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg border border-green-200">
                <div className="text-2xl font-bold text-green-600">15</div>
                <div className="text-sm text-green-700">Completed</div>
                <div className="text-xs text-green-600 mt-1">This week</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Content Tabs */}
        <Tabs defaultValue="assessments" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="assessments" data-testid="tab-assessments">
              Assessments
            </TabsTrigger>
            <TabsTrigger value="allocation" data-testid="tab-allocation">
              Care Allocation
            </TabsTrigger>
            <TabsTrigger value="monitoring" data-testid="tab-monitoring">
              Care Monitoring
            </TabsTrigger>
            <TabsTrigger value="performance" data-testid="tab-performance">
              Performance
            </TabsTrigger>
          </TabsList>

          <TabsContent value="assessments" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Today's Assessment Schedule */}
              <Card className="health-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calendar className="h-5 w-5 text-blue-600" />
                    Today's Assessment Schedule
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3 p-3 border-l-4 border-l-red-500 bg-red-50 rounded-r-lg">
                      <AlertTriangle className="h-4 w-4 text-red-600 mt-1" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <div className="font-medium text-red-900">Rajesh Kumar</div>
                          <Badge variant="destructive" className="text-xs">URGENT</Badge>
                        </div>
                        <div className="text-sm text-red-700">Geriatric Assessment - Home Visit</div>
                        <div className="text-xs text-red-600 flex items-center gap-1 mt-1">
                          <Clock className="h-3 w-3" />
                          2:00 PM - 3:30 PM
                          <MapPin className="h-3 w-3 ml-2" />
                          Andheri West, Mumbai
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-3 border-l-4 border-l-orange-500 bg-orange-50 rounded-r-lg">
                      <Clock className="h-4 w-4 text-orange-600 mt-1" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <div className="font-medium text-orange-900">Priya Sharma</div>
                          <Badge className="bg-orange-100 text-orange-800 text-xs">HIGH</Badge>
                        </div>
                        <div className="text-sm text-orange-700">Follow-up Assessment</div>
                        <div className="text-xs text-orange-600 flex items-center gap-1 mt-1">
                          <Clock className="h-3 w-3" />
                          4:00 PM - 5:00 PM
                          <MapPin className="h-3 w-3 ml-2" />
                          Bandra East, Mumbai
                        </div>
                      </div>
                    </div>

                    <div className="flex items-start gap-3 p-3 border-l-4 border-l-blue-500 bg-blue-50 rounded-r-lg">
                      <Users className="h-4 w-4 text-blue-600 mt-1" />
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <div className="font-medium text-blue-900">Sunita Devi</div>
                          <Badge className="bg-blue-100 text-blue-800 text-xs">ROUTINE</Badge>
                        </div>
                        <div className="text-sm text-blue-700">Initial Assessment</div>
                        <div className="text-xs text-blue-600 flex items-center gap-1 mt-1">
                          <Clock className="h-3 w-3" />
                          6:00 PM - 7:00 PM
                          <MapPin className="h-3 w-3 ml-2" />
                          Powai, Mumbai
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Assessment Performance */}
              <Card className="health-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-purple-600" />
                    Assessment Performance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                      <div>
                        <div className="font-medium text-green-900">Assessments Completed</div>
                        <div className="text-sm text-green-700">This month</div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-green-600">47</div>
                        <div className="text-sm text-green-600">Target: 40</div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">On-time Rate</span>
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-2 bg-gray-200 rounded-full">
                            <div className="w-5/6 h-2 bg-green-500 rounded-full"></div>
                          </div>
                          <span className="text-sm text-green-600 font-medium">96%</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">Quality Score</span>
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-2 bg-gray-200 rounded-full">
                            <div className="w-11/12 h-2 bg-blue-500 rounded-full"></div>
                          </div>
                          <span className="text-sm text-blue-600 font-medium">4.8/5</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">Efficiency Rate</span>
                        <div className="flex items-center gap-2">
                          <div className="w-20 h-2 bg-gray-200 rounded-full">
                            <div className="w-4/5 h-2 bg-purple-500 rounded-full"></div>
                          </div>
                          <span className="text-sm text-purple-600 font-medium">87%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="allocation" className="space-y-4">
            <CareWorkerAllocation />
          </TabsContent>

          <TabsContent value="monitoring" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Active Care Plans */}
              <Card className="health-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Heart className="h-5 w-5 text-green-600" />
                    Active Care Plans Under Supervision
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      { name: "Raj Patel", condition: "Post-surgery rehabilitation", status: "progressing", lastUpdate: "2 hours ago" },
                      { name: "Maya Singh", condition: "Diabetes management", status: "stable", lastUpdate: "4 hours ago" },
                      { name: "Kumar Gupta", condition: "Physiotherapy", status: "excellent", lastUpdate: "1 day ago" },
                      { name: "Anita Joshi", condition: "Elderly care", status: "needs_attention", lastUpdate: "30 min ago" }
                    ].map((client, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors">
                        <div className="flex-1">
                          <div className="font-medium text-gray-900">{client.name}</div>
                          <div className="text-sm text-gray-600">{client.condition}</div>
                          <div className="text-xs text-gray-500">{client.lastUpdate}</div>
                        </div>
                        <Badge 
                          className={
                            client.status === "excellent" ? "bg-green-100 text-green-800" :
                            client.status === "progressing" ? "bg-blue-100 text-blue-800" :
                            client.status === "stable" ? "bg-purple-100 text-purple-800" :
                            "bg-orange-100 text-orange-800"
                          }
                        >
                          {client.status.replace('_', ' ')}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Quality Indicators */}
              <Card className="health-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Shield className="h-5 w-5 text-blue-600" />
                    Quality Indicators
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-3 bg-green-50 rounded-lg">
                        <div className="text-xl font-bold text-green-600">98%</div>
                        <div className="text-sm text-green-700">Care Plan Adherence</div>
                      </div>
                      <div className="text-center p-3 bg-blue-50 rounded-lg">
                        <div className="text-xl font-bold text-blue-600">4.9/5</div>
                        <div className="text-sm text-blue-700">Client Satisfaction</div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Documentation Quality</span>
                        <Badge className="bg-green-100 text-green-800">Excellent</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Response Timeliness</span>
                        <Badge className="bg-blue-100 text-blue-800">Very Good</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Care Coordination</span>
                        <Badge className="bg-purple-100 text-purple-800">Outstanding</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Family Communication</span>
                        <Badge className="bg-green-100 text-green-800">Excellent</Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="performance" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Monthly Statistics */}
              <Card className="health-card">
                <CardHeader>
                  <CardTitle>Monthly Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">47</div>
                      <div className="text-sm text-blue-700">Assessments Completed</div>
                      <div className="text-xs text-green-600 mt-1">↗ +18% vs last month</div>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">38</div>
                      <div className="text-sm text-green-700">Care Plans Active</div>
                      <div className="text-xs text-green-600 mt-1">↗ +5% growth</div>
                    </div>
                    <div className="text-center p-3 bg-purple-50 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">95%</div>
                      <div className="text-sm text-purple-700">Client Retention</div>
                      <div className="text-xs text-green-600 mt-1">↗ +2% improvement</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* KPI Tracking */}
              <Card className="health-card">
                <CardHeader>
                  <CardTitle>KPI Tracking</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Assessment Target</span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-gray-200 rounded-full">
                          <div className="w-full h-2 bg-green-500 rounded-full"></div>
                        </div>
                        <span className="text-xs text-green-600">118%</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Quality Score</span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-gray-200 rounded-full">
                          <div className="w-11/12 h-2 bg-blue-500 rounded-full"></div>
                        </div>
                        <span className="text-xs text-blue-600">96%</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Response Time</span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-gray-200 rounded-full">
                          <div className="w-5/6 h-2 bg-purple-500 rounded-full"></div>
                        </div>
                        <span className="text-xs text-purple-600">91%</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Recognition & Achievements */}
              <Card className="health-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="h-5 w-5 text-orange-600" />
                    Achievements
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                      <Award className="h-5 w-5 text-yellow-600" />
                      <div>
                        <div className="font-medium text-yellow-900">Top Performer</div>
                        <div className="text-sm text-yellow-700">August 2025</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <CheckCircle className="h-5 w-5 text-blue-600" />
                      <div>
                        <div className="font-medium text-blue-900">Quality Excellence</div>
                        <div className="text-sm text-blue-700">6 months streak</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
                      <Target className="h-5 w-5 text-green-600" />
                      <div>
                        <div className="font-medium text-green-900">Target Achiever</div>
                        <div className="text-sm text-green-700">Q3 2025</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </ModernDashboardLayout>
  );
}