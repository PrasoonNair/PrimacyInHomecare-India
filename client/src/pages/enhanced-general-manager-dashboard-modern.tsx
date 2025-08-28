import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ModernDashboardLayout } from "@/components/dashboard/modern-dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  TrendingUp, 
  TrendingDown,
  Users, 
  Building, 
  Target,
  DollarSign,
  Globe,
  BarChart3,
  Zap,
  AlertTriangle,
  CheckCircle,
  Award,
  Briefcase,
  Calendar,
  Activity
} from "lucide-react";

export default function EnhancedGeneralManagerDashboardModern() {
  const [selectedTimeframe, setSelectedTimeframe] = useState("month");
  const [selectedRegion, setSelectedRegion] = useState("all");

  // Fetch GM-level analytics
  const { data: orgMetrics } = useQuery({
    queryKey: ["/api/gm/organization-metrics", selectedTimeframe],
  });

  const { data: businessMetrics } = useQuery({
    queryKey: ["/api/gm/business-metrics", selectedRegion],
  });

  const { data: strategicAlerts } = useQuery({
    queryKey: ["/api/gm/strategic-alerts"],
  });

  // Executive-level metrics with business focus
  const executiveMetrics = [
    {
      title: "Total Revenue",
      value: orgMetrics?.totalRevenue || "₹42.5L",
      change: 15,
      changeType: "increase" as const,
      icon: <DollarSign className="h-5 w-5" />,
      color: "green" as const,
      description: "Quarterly growth"
    },
    {
      title: "Active Districts",
      value: orgMetrics?.activeDistricts || "8",
      change: 2,
      changeType: "increase" as const,
      icon: <Building className="h-5 w-5" />,
      color: "blue" as const,
      description: "Operational coverage"
    },
    {
      title: "Client Base",
      value: orgMetrics?.totalClients || "2,845",
      change: 18,
      changeType: "increase" as const,
      icon: <Users className="h-5 w-5" />,
      color: "purple" as const,
      description: "Active subscribers"
    },
    {
      title: "Market Share",
      value: orgMetrics?.marketShare || "23.4%",
      change: 3,
      changeType: "increase" as const,
      icon: <Target className="h-5 w-5" />,
      color: "orange" as const,
      description: "In major metros"
    }
  ];

  // Strategic alerts for GM level
  const strategicAlerts = [
    {
      id: "expansion-1",
      type: "info" as const,
      title: "Market Opportunity",
      message: "Pune market shows 40% demand growth - consider expansion strategy",
      action: "Review Expansion",
      onAction: () => console.log("Navigate to expansion planning")
    },
    {
      id: "performance-1",
      type: "warning" as const,
      title: "Performance Dip",
      message: "Delhi district satisfaction score dropped to 4.2/5 this month",
      action: "Investigate",
      onAction: () => console.log("Navigate to Delhi performance")
    },
    {
      id: "compliance-1",
      type: "success" as const,
      title: "Compliance Achievement",
      message: "All districts achieved 100% regulatory compliance this quarter",
      action: "View Report",
      onAction: () => console.log("View compliance report")
    }
  ];

  const executiveActions = [
    {
      label: "Strategic Planning",
      icon: <Target className="h-4 w-4" />,
      onClick: () => console.log("Strategic planning"),
      variant: "default" as const
    },
    {
      label: "Market Analysis",
      icon: <BarChart3 className="h-4 w-4" />,
      onClick: () => console.log("Market analysis"),
      variant: "secondary" as const
    },
    {
      label: "Optimize Operations",
      icon: <Zap className="h-4 w-4" />,
      onClick: () => console.log("Optimize operations"),
      variant: "outline" as const
    }
  ];

  return (
    <ModernDashboardLayout
      title="General Manager Dashboard"
      subtitle="Strategic overview and business intelligence for healthcare operations"
      role="general_manager"
      allowedRoles={['general_manager']}
      metrics={executiveMetrics}
      alerts={strategicAlerts}
      quickActions={executiveActions}
    >
      <div className="space-y-6">
        {/* Executive Controls */}
        <Card className="health-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-5 w-5 text-blue-600" />
              Executive Command Center
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4 mb-6">
              <div className="flex-1">
                <label className="text-sm font-medium text-gray-700 mb-2 block">Time Period</label>
                <div className="flex gap-2">
                  {["week", "month", "quarter", "year"].map((period) => (
                    <Button
                      key={period}
                      variant={selectedTimeframe === period ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedTimeframe(period)}
                      className="capitalize"
                      data-testid={`timeframe-${period}`}
                    >
                      {period}
                    </Button>
                  ))}
                </div>
              </div>
              <div className="flex-1">
                <label className="text-sm font-medium text-gray-700 mb-2 block">Region Focus</label>
                <div className="flex flex-wrap gap-2">
                  {["all", "north", "west", "south"].map((region) => (
                    <Button
                      key={region}
                      variant={selectedRegion === region ? "default" : "outline"}
                      size="sm"
                      onClick={() => setSelectedRegion(region)}
                      className="capitalize"
                      data-testid={`region-${region}`}
                    >
                      {region}
                    </Button>
                  ))}
                </div>
              </div>
            </div>

            {/* Key Business Indicators */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="text-center p-4 bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg border border-blue-200">
                <div className="text-2xl font-bold text-blue-600">₹42.5L</div>
                <div className="text-sm text-blue-700">Monthly Revenue</div>
                <div className="text-xs text-green-600 mt-1">↗ +15% growth</div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-green-50 to-green-100 rounded-lg border border-green-200">
                <div className="text-2xl font-bold text-green-600">2,845</div>
                <div className="text-sm text-green-700">Active Clients</div>
                <div className="text-xs text-green-600 mt-1">↗ +18% growth</div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg border border-purple-200">
                <div className="text-2xl font-bold text-purple-600">96.8%</div>
                <div className="text-sm text-purple-700">Service Quality</div>
                <div className="text-xs text-green-600 mt-1">↗ +2% improvement</div>
              </div>
              <div className="text-center p-4 bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg border border-orange-200">
                <div className="text-2xl font-bold text-orange-600">23.4%</div>
                <div className="text-sm text-orange-700">Market Share</div>
                <div className="text-xs text-green-600 mt-1">↗ +3% expansion</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Strategic Insights Tabs */}
        <Tabs defaultValue="business" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="business" data-testid="tab-business">
              Business Intelligence
            </TabsTrigger>
            <TabsTrigger value="operations" data-testid="tab-operations">
              Operations
            </TabsTrigger>
            <TabsTrigger value="growth" data-testid="tab-growth">
              Growth Strategy
            </TabsTrigger>
            <TabsTrigger value="workforce" data-testid="tab-workforce">
              Workforce Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="business" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Revenue Analytics */}
              <Card className="health-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 text-green-600" />
                    Revenue Performance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
                      <div>
                        <div className="font-medium text-green-900">Q3 2025 Revenue</div>
                        <div className="text-sm text-green-700">Quarterly performance</div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-green-600">₹12.8Cr</div>
                        <div className="text-sm text-green-600">+22% YoY</div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Service Revenue</span>
                        <span className="font-medium">₹10.2Cr (80%)</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-green-500 h-2 rounded-full" style={{width: '80%'}}></div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Insurance Claims</span>
                        <span className="font-medium">₹2.1Cr (16%)</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-blue-500 h-2 rounded-full" style={{width: '16%'}}></div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Other Income</span>
                        <span className="font-medium">₹0.5Cr (4%)</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-purple-500 h-2 rounded-full" style={{width: '4%'}}></div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Market Position */}
              <Card className="health-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-purple-600" />
                    Market Position
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-center p-4 bg-purple-50 rounded-lg">
                      <div className="text-3xl font-bold text-purple-600">23.4%</div>
                      <div className="text-sm text-purple-700">Market Share</div>
                      <div className="text-xs text-green-600 mt-1">+3% growth this quarter</div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-3 bg-blue-50 rounded-lg">
                        <div className="text-xl font-bold text-blue-600">8</div>
                        <div className="text-sm text-blue-700">Cities</div>
                      </div>
                      <div className="text-center p-3 bg-green-50 rounded-lg">
                        <div className="text-xl font-bold text-green-600">2,845</div>
                        <div className="text-sm text-green-700">Clients</div>
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Brand Recognition</span>
                        <Badge className="bg-green-100 text-green-800">High (78%)</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Customer Retention</span>
                        <Badge className="bg-blue-100 text-blue-800">Excellent (94%)</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">NPS Score</span>
                        <Badge className="bg-purple-100 text-purple-800">Outstanding (72)</Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="operations" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* District Performance */}
              <Card className="health-card">
                <CardHeader>
                  <CardTitle>District Performance</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {[
                      { name: "Mumbai", score: 4.9, trend: "up", revenue: "₹12.5L" },
                      { name: "Delhi", score: 4.2, trend: "down", revenue: "₹8.7L" },
                      { name: "Bangalore", score: 4.8, trend: "up", revenue: "₹9.2L" },
                      { name: "Pune", score: 4.6, trend: "up", revenue: "₹6.1L" }
                    ].map((district, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <div className="font-medium">{district.name}</div>
                          <div className="text-sm text-gray-600">{district.revenue}</div>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{district.score}/5</span>
                          {district.trend === "up" ? (
                            <TrendingUp className="h-4 w-4 text-green-600" />
                          ) : (
                            <TrendingDown className="h-4 w-4 text-red-600" />
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Operational Efficiency */}
              <Card className="health-card">
                <CardHeader>
                  <CardTitle>Operational Efficiency</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">87%</div>
                      <div className="text-sm text-green-700">Resource Utilization</div>
                    </div>
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">95%</div>
                      <div className="text-sm text-blue-700">Service Completion</div>
                    </div>
                    <div className="text-center p-3 bg-purple-50 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">4.2min</div>
                      <div className="text-sm text-purple-700">Avg. Response Time</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Cost Management */}
              <Card className="health-card">
                <CardHeader>
                  <CardTitle>Cost Management</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Operational Costs</span>
                      <Badge variant="outline">₹28.5L (67%)</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Staff Costs</span>
                      <Badge variant="outline">₹18.2L (43%)</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Technology</span>
                      <Badge variant="outline">₹3.8L (9%)</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Overhead</span>
                      <Badge variant="outline">₹6.5L (15%)</Badge>
                    </div>
                    <div className="pt-3 border-t">
                      <div className="flex justify-between items-center font-medium">
                        <span>Cost Efficiency</span>
                        <Badge className="bg-green-100 text-green-800">+12% Improved</Badge>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="growth" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Growth Opportunities */}
              <Card className="health-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Briefcase className="h-5 w-5 text-blue-600" />
                    Growth Opportunities
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-4 bg-blue-50 rounded-lg border-l-4 border-l-blue-500">
                      <div className="font-medium text-blue-900">Market Expansion</div>
                      <div className="text-sm text-blue-700 mt-1">Pune and Hyderabad show 40%+ demand growth</div>
                      <div className="text-xs text-blue-600 mt-2">Potential: ₹15L monthly revenue</div>
                    </div>
                    
                    <div className="p-4 bg-green-50 rounded-lg border-l-4 border-l-green-500">
                      <div className="font-medium text-green-900">Service Diversification</div>
                      <div className="text-sm text-green-700 mt-1">Specialized care services in high demand</div>
                      <div className="text-xs text-green-600 mt-2">Potential: +25% revenue per client</div>
                    </div>
                    
                    <div className="p-4 bg-purple-50 rounded-lg border-l-4 border-l-purple-500">
                      <div className="font-medium text-purple-900">Technology Integration</div>
                      <div className="text-sm text-purple-700 mt-1">AI-powered care optimization</div>
                      <div className="text-xs text-purple-600 mt-2">Potential: 30% efficiency gain</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Strategic Initiatives */}
              <Card className="health-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="h-5 w-5 text-orange-600" />
                    Strategic Initiatives
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                      <div>
                        <div className="font-medium text-green-900">Quality Certification</div>
                        <div className="text-sm text-green-700">ISO 9001:2015 Implementation</div>
                      </div>
                      <Badge className="bg-green-100 text-green-800">In Progress</Badge>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                      <div>
                        <div className="font-medium text-blue-900">Digital Transformation</div>
                        <div className="text-sm text-blue-700">AI-powered care matching</div>
                      </div>
                      <Badge className="bg-blue-100 text-blue-800">Planning</Badge>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                      <div>
                        <div className="font-medium text-purple-900">Partnership Program</div>
                        <div className="text-sm text-purple-700">Hospital network integration</div>
                      </div>
                      <Badge className="bg-purple-100 text-purple-800">Initiated</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="workforce" className="space-y-4">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Workforce Overview */}
              <Card className="health-card">
                <CardHeader>
                  <CardTitle>Workforce Analytics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-center p-3 bg-blue-50 rounded-lg">
                      <div className="text-2xl font-bold text-blue-600">285</div>
                      <div className="text-sm text-blue-700">Total Employees</div>
                    </div>
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">94%</div>
                      <div className="text-sm text-green-700">Retention Rate</div>
                    </div>
                    <div className="text-center p-3 bg-purple-50 rounded-lg">
                      <div className="text-2xl font-bold text-purple-600">4.6/5</div>
                      <div className="text-sm text-purple-700">Employee Satisfaction</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Performance Distribution */}
              <Card className="health-card">
                <CardHeader>
                  <CardTitle>Performance Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Exceptional (4.5-5.0)</span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-gray-200 rounded-full">
                          <div className="w-3/5 h-2 bg-green-500 rounded-full"></div>
                        </div>
                        <span className="text-xs">60%</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Good (4.0-4.4)</span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-gray-200 rounded-full">
                          <div className="w-1/3 h-2 bg-blue-500 rounded-full"></div>
                        </div>
                        <span className="text-xs">33%</span>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Needs Improvement</span>
                      <div className="flex items-center gap-2">
                        <div className="w-16 h-2 bg-gray-200 rounded-full">
                          <div className="w-1/12 h-2 bg-orange-500 rounded-full"></div>
                        </div>
                        <span className="text-xs">7%</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Training & Development */}
              <Card className="health-card">
                <CardHeader>
                  <CardTitle>Training & Development</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Certified Staff</span>
                      <Badge className="bg-green-100 text-green-800">78%</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Training Hours/Month</span>
                      <Badge variant="outline">16.5 hrs</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Skill Development</span>
                      <Badge className="bg-blue-100 text-blue-800">Active</Badge>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm">Career Progression</span>
                      <Badge className="bg-purple-100 text-purple-800">45% Promoted</Badge>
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