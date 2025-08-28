import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ModernDashboardLayout } from "@/components/dashboard/modern-dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Users, 
  Calendar, 
  TrendingUp, 
  AlertTriangle,
  Clock,
  CheckCircle,
  BarChart3,
  Settings,
  Plus,
  Zap,
  Activity,
  DollarSign,
  Shield,
  Target
} from "lucide-react";

export default function EnhancedAdministratorDashboardModern() {
  const [selectedDistrict, setSelectedDistrict] = useState("mumbai");

  // Fetch dashboard data
  const { data: metrics } = useQuery({
    queryKey: ["/api/admin/metrics", selectedDistrict],
  });

  const { data: alerts } = useQuery({
    queryKey: ["/api/admin/alerts"],
  });

  const { data: recentActivity } = useQuery({
    queryKey: ["/api/admin/recent-activity"],
  });

  // Dashboard metrics with Indian healthcare context
  const dashboardMetrics = [
    {
      title: "Active Care Plans",
      value: metrics?.activePlans || "156",
      change: 12,
      changeType: "increase" as const,
      icon: <Activity className="h-5 w-5" />,
      color: "blue" as const,
      description: "Across all districts"
    },
    {
      title: "Care Workers",
      value: metrics?.activeWorkers || "42",
      change: 5,
      changeType: "increase" as const,
      icon: <Users className="h-5 w-5" />,
      color: "green" as const,
      description: "Currently active"
    },
    {
      title: "Monthly Revenue",
      value: metrics?.monthlyRevenue || "₹4.2L",
      change: 8,
      changeType: "increase" as const,
      icon: <DollarSign className="h-5 w-5" />,
      color: "purple" as const,
      description: "This month's earnings"
    },
    {
      title: "Client Satisfaction",
      value: metrics?.satisfaction || "4.8/5",
      change: 2,
      changeType: "increase" as const,
      icon: <Target className="h-5 w-5" />,
      color: "orange" as const,
      description: "Average rating"
    }
  ];

  // Smart alerts for administrators
  const smartAlerts = [
    {
      id: "staffing-1",
      type: "warning" as const,
      title: "Staff Shortage Alert",
      message: "Mumbai district needs 3 additional care workers for next week's demand",
      action: "View Staffing",
      onAction: () => console.log("Navigate to staffing")
    },
    {
      id: "billing-1", 
      type: "info" as const,
      title: "Monthly Reports Ready",
      message: "Financial and operational reports for August 2025 are available",
      action: "Download",
      onAction: () => console.log("Download reports")
    }
  ];

  const quickActions = [
    {
      label: "Add Care Worker",
      icon: <Plus className="h-4 w-4" />,
      onClick: () => console.log("Add care worker"),
      variant: "default" as const
    },
    {
      label: "Optimize Routes",
      icon: <Zap className="h-4 w-4" />,
      onClick: () => console.log("Optimize routes"),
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
      title="Administrator Dashboard"
      subtitle="Comprehensive healthcare operations management for Indian markets"
      role="administrator"
      allowedRoles={['administrator', 'general_manager']}
      metrics={dashboardMetrics}
      alerts={smartAlerts}
      quickActions={quickActions}
    >
      <div className="space-y-6">
        {/* District Selector */}
        <Card className="health-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Shield className="h-5 w-5 text-blue-600" />
              District Management
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2 mb-4">
              {["mumbai", "delhi", "bangalore", "pune", "ahmedabad"].map((district) => (
                <Button
                  key={district}
                  variant={selectedDistrict === district ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedDistrict(district)}
                  className="capitalize"
                  data-testid={`district-${district}`}
                >
                  {district}
                </Button>
              ))}
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">28</div>
                <div className="text-sm text-blue-700">Active Care Plans</div>
              </div>
              <div className="text-center p-4 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">12</div>
                <div className="text-sm text-green-700">Care Workers</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">96%</div>
                <div className="text-sm text-purple-700">Satisfaction Rate</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Main Content Tabs */}
        <Tabs defaultValue="operations" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="operations" data-testid="tab-operations">
              Operations
            </TabsTrigger>
            <TabsTrigger value="workforce" data-testid="tab-workforce">
              Workforce
            </TabsTrigger>
            <TabsTrigger value="financials" data-testid="tab-financials">
              Financials
            </TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">
              Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="operations" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Operations Center */}
              <Card className="health-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5 text-green-600" />
                    Live Operations Center
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                    <div>
                      <div className="font-medium text-green-900">Active Visits</div>
                      <div className="text-sm text-green-700">Currently in progress</div>
                    </div>
                    <div className="text-2xl font-bold text-green-600">8</div>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                    <div>
                      <div className="font-medium text-blue-900">Scheduled Today</div>
                      <div className="text-sm text-blue-700">Remaining appointments</div>
                    </div>
                    <div className="text-2xl font-bold text-blue-600">15</div>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                    <div>
                      <div className="font-medium text-orange-900">Pending Approvals</div>
                      <div className="text-sm text-orange-700">Care plans awaiting review</div>
                    </div>
                    <div className="text-2xl font-bold text-orange-600">3</div>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activities */}
              <Card className="health-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-purple-600" />
                    Recent Activities
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3 p-3 border-l-4 border-l-green-500 bg-green-50 rounded-r-lg">
                      <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                      <div className="flex-1">
                        <div className="font-medium text-green-900">Visit Completed</div>
                        <div className="text-sm text-green-700">Priya Sharma - Physiotherapy session</div>
                        <div className="text-xs text-green-600">5 minutes ago</div>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3 p-3 border-l-4 border-l-blue-500 bg-blue-50 rounded-r-lg">
                      <Users className="h-4 w-4 text-blue-600 mt-0.5" />
                      <div className="flex-1">
                        <div className="font-medium text-blue-900">New Care Worker Added</div>
                        <div className="text-sm text-blue-700">Rakesh Kumar joined Mumbai district</div>
                        <div className="text-xs text-blue-600">15 minutes ago</div>
                      </div>
                    </div>
                    
                    <div className="flex items-start gap-3 p-3 border-l-4 border-l-purple-500 bg-purple-50 rounded-r-lg">
                      <BarChart3 className="h-4 w-4 text-purple-600 mt-0.5" />
                      <div className="flex-1">
                        <div className="font-medium text-purple-900">Report Generated</div>
                        <div className="text-sm text-purple-700">Monthly quality assurance report</div>
                        <div className="text-xs text-purple-600">1 hour ago</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="workforce" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Card className="health-card">
                <CardHeader>
                  <CardTitle>Staff Overview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span>Total Staff</span>
                      <Badge className="bg-blue-100 text-blue-800">42</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>On Duty</span>
                      <Badge className="bg-green-100 text-green-800">38</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>On Leave</span>
                      <Badge className="bg-orange-100 text-orange-800">4</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Utilization</span>
                      <Badge className="bg-purple-100 text-purple-800">87%</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="health-card">
                <CardHeader>
                  <CardTitle>Skills Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Nursing Care</span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-gray-200 rounded-full">
                          <div className="w-3/4 h-2 bg-blue-500 rounded-full"></div>
                        </div>
                        <span className="text-xs text-gray-600">75%</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Physiotherapy</span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-gray-200 rounded-full">
                          <div className="w-1/2 h-2 bg-green-500 rounded-full"></div>
                        </div>
                        <span className="text-xs text-gray-600">50%</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Specialized Care</span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-gray-200 rounded-full">
                          <div className="w-1/3 h-2 bg-purple-500 rounded-full"></div>
                        </div>
                        <span className="text-xs text-gray-600">33%</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="health-card">
                <CardHeader>
                  <CardTitle>Performance Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">4.8/5</div>
                      <div className="text-sm text-gray-600">Avg. Rating</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">96%</div>
                      <div className="text-sm text-gray-600">Attendance</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">12min</div>
                      <div className="text-sm text-gray-600">Avg. Response</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="financials" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="health-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <DollarSign className="h-5 w-5 text-green-600" />
                    Revenue Overview
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                      <span className="font-medium">This Month</span>
                      <span className="text-xl font-bold text-green-600">₹4.2L</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
                      <span className="font-medium">Last Month</span>
                      <span className="text-xl font-bold text-blue-600">₹3.8L</span>
                    </div>
                    <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
                      <span className="font-medium">Growth</span>
                      <span className="text-xl font-bold text-purple-600">+10.5%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="health-card">
                <CardHeader>
                  <CardTitle>Payment Status</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span>Paid Invoices</span>
                      <Badge className="bg-green-100 text-green-800">₹3.8L (91%)</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Pending</span>
                      <Badge className="bg-orange-100 text-orange-800">₹0.3L (7%)</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span>Overdue</span>
                      <Badge className="bg-red-100 text-red-800">₹0.1L (2%)</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            <Card className="health-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-blue-600" />
                  Performance Analytics
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-blue-50 rounded-lg">
                    <div className="text-3xl font-bold text-blue-600">156</div>
                    <div className="text-sm text-blue-700">Active Care Plans</div>
                    <div className="text-xs text-blue-600 mt-1">+12% this month</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 rounded-lg">
                    <div className="text-3xl font-bold text-green-600">95%</div>
                    <div className="text-sm text-green-700">Visit Completion</div>
                    <div className="text-xs text-green-600 mt-1">+3% improvement</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <div className="text-3xl font-bold text-purple-600">4.8</div>
                    <div className="text-sm text-purple-700">Client Satisfaction</div>
                    <div className="text-xs text-purple-600 mt-1">Consistently high</div>
                  </div>
                  <div className="text-center p-4 bg-orange-50 rounded-lg">
                    <div className="text-3xl font-bold text-orange-600">87%</div>
                    <div className="text-sm text-orange-700">Resource Utilization</div>
                    <div className="text-xs text-orange-600 mt-1">Optimal range</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </ModernDashboardLayout>
  );
}