import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { StatCard } from "@/components/dashboard/dashboard-stats";
import HRMatrixTest from "./hr-matrix-test";
import {
  Users,
  Clock,
  TrendingUp,
  AlertTriangle,
  UserPlus,
  BarChart3,
  Target,
  MapPin,
  Calendar,
  Star,
  CheckCircle,
  XCircle,
  Zap,
  Eye,
  DollarSign,
  Calculator,
  FileText
} from "lucide-react";

interface StaffUtilization {
  totalStaff: number;
  activeStaff: number;
  totalAvailableHours: number;
  totalBookedHours: number;
  utilizationRate: number;
}

interface HiringRecommendation {
  id: string;
  district: string;
  role: string;
  urgencyLevel: number;
  estimatedHoursGap: number;
  recommendedHires: number;
  justification: string;
  locationPreference?: string;
  status: string;
  createdAt: string;
}

interface ReferralDemand {
  id: string;
  district: string;
  period: string;
  totalReferrals: number;
  hoursRequired: number;
  hoursAvailable: number;
  utilizationRate: string;
  urgentReferrals: number;
}

interface HrMetric {
  id: string;
  district?: string;
  metricType: string;
  period: string;
  value: string;
  target?: string;
}

export default function HRDashboard() {
  const [selectedDistrict, setSelectedDistrict] = useState<string>("all");

  // Fetch districts for filter
  const { data: districts = [] } = useQuery({
    queryKey: ['/api/admin/districts'],
  });

  // Fetch staff utilization data
  const { data: staffUtilization, isLoading: utilizationLoading } = useQuery<StaffUtilization>({
    queryKey: ['/api/hr/staff-utilization', selectedDistrict],
    enabled: selectedDistrict !== "all",
  });

  // Fetch hiring recommendations
  const { data: hiringRecommendations = [], isLoading: recommendationsLoading } = useQuery<HiringRecommendation[]>({
    queryKey: ['/api/hr/hiring-recommendations', selectedDistrict],
  });

  // Fetch referral demand data
  const { data: referralDemand = [], isLoading: demandLoading } = useQuery<ReferralDemand[]>({
    queryKey: ['/api/hr/referral-demand', selectedDistrict],
  });

  // Fetch HR metrics
  const { data: hrMetrics = [], isLoading: metricsLoading } = useQuery<HrMetric[]>({
    queryKey: ['/api/hr/metrics', selectedDistrict],
  });

  const getUrgencyColor = (level: number) => {
    if (level >= 4) return "red";
    if (level >= 3) return "orange";
    return "yellow";
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "planning": return "blue";
      case "open": return "green";
      case "interviewing": return "purple";
      case "offer_made": return "orange";
      case "hired": return "green";
      case "cancelled": return "red";
      default: return "gray";
    }
  };

  // Generate summary stats
  const totalStaffAcrossDistricts = staffUtilization?.totalStaff || 0;
  const activeHiringRequests = hiringRecommendations.filter(r => ['open', 'interviewing'].includes(r.status)).length;
  const totalHoursGap = hiringRecommendations.reduce((sum, r) => sum + r.estimatedHoursGap, 0);
  const avgUtilization = staffUtilization?.utilizationRate || 0;

  return (
    <DashboardLayout
      title="HR Management Dashboard"
      subtitle="Proactive hiring based on staff availability vs referral demand"
      maxWidth="full"
    >
      <div className="space-y-6">
        {/* District Filter */}
        <div className="flex items-center gap-4">
          <label className="text-sm font-medium">District:</label>
          <select
            value={selectedDistrict}
            onChange={(e) => setSelectedDistrict(e.target.value)}
            className="px-3 py-2 border rounded-md"
            data-testid="district-filter"
          >
            <option value="all">All Districts</option>
            {(districts as any[]).map((district: any) => (
              <option key={district.code} value={district.code}>
                {district.name}
              </option>
            ))}
          </select>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatCard
            title="Total Staff"
            value={totalStaffAcrossDistricts}
            icon={<Users />}
            color="blue"
            change={{
              value: staffUtilization?.activeStaff ? `${staffUtilization.activeStaff} active` : "0 active",
              trend: "neutral"
            }}
          />
          <StatCard
            title="Utilization Rate"
            value={`${Math.round(avgUtilization)}%`}
            icon={<BarChart3 />}
            color={avgUtilization > 80 ? "red" : avgUtilization > 60 ? "orange" : "green"}
            change={{
              value: avgUtilization > 75 ? "High capacity" : "Optimal",
              trend: avgUtilization > 75 ? "up" : "neutral"
            }}
          />
          <StatCard
            title="Active Hiring"
            value={activeHiringRequests}
            icon={<UserPlus />}
            color="purple"
            change={{
              value: `${hiringRecommendations.length} total requests`,
              trend: "neutral"
            }}
          />
          <StatCard
            title="Hours Gap"
            value={totalHoursGap}
            icon={<Clock />}
            color={totalHoursGap > 100 ? "red" : totalHoursGap > 50 ? "orange" : "green"}
            change={{
              value: totalHoursGap > 50 ? "Urgent hiring needed" : "Manageable",
              trend: totalHoursGap > 50 ? "up" : "neutral"
            }}
          />
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="matrix-test" className="space-y-6">
          <TabsList className="grid w-full grid-cols-7">
            <TabsTrigger value="matrix-test" data-testid="tab-matrix-test">
              <Eye className="w-4 h-4 mr-2" />
              Matrix Test
            </TabsTrigger>
            <TabsTrigger value="quick-view" data-testid="tab-quick-view">
              <Zap className="w-4 h-4 mr-2" />
              Quick View
            </TabsTrigger>
            <TabsTrigger value="salary-management" data-testid="tab-salary-management">
              <DollarSign className="w-4 h-4 mr-2" />
              Salary
            </TabsTrigger>
            <TabsTrigger value="recommendations" data-testid="tab-recommendations">
              <AlertTriangle className="w-4 h-4 mr-2" />
              Hiring
            </TabsTrigger>
            <TabsTrigger value="utilization" data-testid="tab-utilization">
              <TrendingUp className="w-4 h-4 mr-2" />
              Utilization
            </TabsTrigger>
            <TabsTrigger value="demand" data-testid="tab-demand">
              <Target className="w-4 h-4 mr-2" />
              Demand
            </TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">
              <BarChart3 className="w-4 h-4 mr-2" />
              Analytics
            </TabsTrigger>
          </TabsList>

          {/* Matrix Test Tab - Shows working matrix without API dependency */}
          <TabsContent value="matrix-test">
            <HRMatrixTest />
          </TabsContent>

          {/* Salary Management Tab - Embedded workflow */}
          <TabsContent value="salary-management" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Quick Salary Actions */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Calculator className="w-5 h-5" />
                    Quick Salary Calculator
                  </CardTitle>
                  <CardDescription>
                    Calculate wages based on Primacy's ₹24,000 annual cap policy
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-lg">
                    <h4 className="font-semibold text-blue-700 dark:text-blue-300 mb-2">Standard Rates</h4>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div>Care Worker: ₹9.62/hr</div>
                      <div>Nurse: ₹19.23/hr</div>
                      <div>Supervisor: ₹13.46/hr</div>
                      <div>Weekly Cap: 48 hours</div>
                    </div>
                  </div>
                  <div className="space-y-3">
                    <Button 
                      className="w-full" 
                      onClick={() => window.open('/salary-management', '_blank')}
                      data-testid="button-full-salary-management"
                    >
                      <DollarSign className="w-4 h-4 mr-2" />
                      Open Full Salary Management
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full"
                      data-testid="button-wage-calculator"
                    >
                      <Calculator className="w-4 h-4 mr-2" />
                      Quick Wage Calculator
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Recent Salary Recommendations */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <FileText className="w-5 h-5" />
                    Recent Recommendations
                  </CardTitle>
                  <CardDescription>
                    Latest salary adjustments and approvals
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div>
                        <div className="font-medium">Sunita Yadav</div>
                        <div className="text-sm text-gray-600">Care Team Member</div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-green-600">₹20,000</div>
                        <Badge variant="default">Approved</Badge>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div>
                        <div className="font-medium">Ravi Sharma</div>
                        <div className="text-sm text-gray-600">Care Team Member</div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-orange-600">₹22,000</div>
                        <Badge variant="secondary">Pending</Badge>
                      </div>
                    </div>
                    <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <div>
                        <div className="font-medium">Neha Gupta</div>
                        <div className="text-sm text-gray-600">Implementor</div>
                      </div>
                      <div className="text-right">
                        <div className="font-semibold text-blue-600">₹35,000</div>
                        <Badge variant="outline">Review</Badge>
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t">
                    <Button 
                      variant="outline" 
                      className="w-full" 
                      data-testid="button-view-all-recommendations"
                    >
                      View All Recommendations
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Salary Overview Statistics */}
            <Card>
              <CardHeader>
                <CardTitle>Salary Management Overview</CardTitle>
                <CardDescription>
                  Current salary distribution and compliance metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="text-center p-4 bg-blue-50 dark:bg-blue-950/20 rounded-lg">
                    <div className="text-2xl font-bold text-blue-600">₹18,500</div>
                    <div className="text-sm text-blue-700">Average Salary</div>
                  </div>
                  <div className="text-center p-4 bg-green-50 dark:bg-green-950/20 rounded-lg">
                    <div className="text-2xl font-bold text-green-600">95%</div>
                    <div className="text-sm text-green-700">Compliance Rate</div>
                  </div>
                  <div className="text-center p-4 bg-orange-50 dark:bg-orange-950/20 rounded-lg">
                    <div className="text-2xl font-bold text-orange-600">3</div>
                    <div className="text-sm text-orange-700">Pending Reviews</div>
                  </div>
                  <div className="text-center p-4 bg-purple-50 dark:bg-purple-950/20 rounded-lg">
                    <div className="text-2xl font-bold text-purple-600">₹24,000</div>
                    <div className="text-sm text-purple-700">Annual Cap</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Quick View Tab - Metrics Matrix */}
          <TabsContent value="quick-view" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column - Critical Metrics */}
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Eye className="w-5 h-5" />
                      Critical Metrics Matrix
                    </CardTitle>
                    <CardDescription>
                      Real-time overview of staff vs referral demand
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {/* Staff vs Referral Hours Summary */}
                      <div className="grid grid-cols-2 gap-4">
                        <div className="bg-blue-50 dark:bg-blue-950/20 p-4 rounded-lg">
                          <div className="text-sm text-blue-600 dark:text-blue-400 font-medium">Total Available Hours</div>
                          <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                            {staffUtilization?.totalAvailableHours || 0}
                          </div>
                          <div className="text-xs text-blue-500">This week</div>
                        </div>
                        <div className="bg-orange-50 dark:bg-orange-950/20 p-4 rounded-lg">
                          <div className="text-sm text-orange-600 dark:text-orange-400 font-medium">Required Hours</div>
                          <div className="text-2xl font-bold text-orange-700 dark:text-orange-300">
                            {referralDemand.reduce((sum, demand) => sum + demand.hoursRequired, 0)}
                          </div>
                          <div className="text-xs text-orange-500">From referrals</div>
                        </div>
                      </div>

                      {/* District-wise Quick Matrix */}
                      <div className="space-y-2">
                        <h4 className="font-medium text-sm">District Status</h4>
                        {referralDemand.length > 0 ? referralDemand.map((demand) => {
                          const utilizationNum = parseInt(demand.utilizationRate.replace('%', ''));
                          const isOverCapacity = utilizationNum > 100;
                          return (
                            <div key={demand.district} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                              <div className="flex items-center gap-2">
                                <MapPin className="w-4 h-4 text-gray-500" />
                                <span className="font-medium">{demand.district}</span>
                                <Badge variant={isOverCapacity ? "destructive" : utilizationNum > 80 ? "secondary" : "default"}>
                                  {demand.utilizationRate}
                                </Badge>
                              </div>
                              <div className="text-right">
                                <div className="text-sm font-medium">
                                  {demand.hoursRequired}h req / {demand.hoursAvailable}h avail
                                </div>
                                {demand.urgentReferrals > 0 && (
                                  <div className="text-xs text-red-600 dark:text-red-400">
                                    {demand.urgentReferrals} urgent
                                  </div>
                                )}
                              </div>
                            </div>
                          );
                        }) : (
                          <div className="text-center py-4 text-gray-500">No demand data available</div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Right Column - Immediate Actions */}
              <div className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5" />
                      Immediate Actions Required
                    </CardTitle>
                    <CardDescription>
                      Priority hiring and resource allocation
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {/* Urgent Hiring Alerts */}
                      {hiringRecommendations.filter(rec => rec.urgencyLevel >= 4).length > 0 ? (
                        hiringRecommendations
                          .filter(rec => rec.urgencyLevel >= 4)
                          .slice(0, 3)
                          .map((rec) => (
                            <div key={rec.id} className="bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-800 p-4 rounded-lg">
                              <div className="flex items-start justify-between">
                                <div>
                                  <div className="font-medium text-red-800 dark:text-red-200">
                                    {rec.district} - {rec.role}
                                  </div>
                                  <div className="text-sm text-red-600 dark:text-red-400 mt-1">
                                    {rec.estimatedHoursGap}h gap, {rec.recommendedHires} hires needed
                                  </div>
                                  <div className="text-xs text-red-500 mt-2 line-clamp-2">
                                    {rec.justification}
                                  </div>
                                </div>
                                <Badge variant="destructive">
                                  Urgent
                                </Badge>
                              </div>
                              <Button 
                                size="sm" 
                                className="mt-3 w-full"
                                data-testid={`start-hiring-${rec.district}`}
                              >
                                Start Hiring Process
                              </Button>
                            </div>
                          ))
                      ) : (
                        <div className="bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800 p-4 rounded-lg">
                          <div className="flex items-center gap-2 text-green-800 dark:text-green-200">
                            <CheckCircle className="w-5 h-5" />
                            <span className="font-medium">No urgent hiring needed</span>
                          </div>
                          <div className="text-sm text-green-600 dark:text-green-400 mt-1">
                            All districts are within capacity limits
                          </div>
                        </div>
                      )}

                      {/* Quick Stats */}
                      <div className="grid grid-cols-2 gap-3">
                        <div className="bg-purple-50 dark:bg-purple-950/20 p-3 rounded-lg text-center">
                          <div className="text-lg font-bold text-purple-700 dark:text-purple-300">
                            {hiringRecommendations.filter(r => ['urgent', 'approved'].includes(r.status)).length}
                          </div>
                          <div className="text-xs text-purple-600 dark:text-purple-400">Active Hirings</div>
                        </div>
                        <div className="bg-indigo-50 dark:bg-indigo-950/20 p-3 rounded-lg text-center">
                          <div className="text-lg font-bold text-indigo-700 dark:text-indigo-300">
                            {Math.round((staffUtilization?.totalBookedHours || 0) / (staffUtilization?.totalAvailableHours || 1) * 100)}%
                          </div>
                          <div className="text-xs text-indigo-600 dark:text-indigo-400">Overall Utilization</div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Hiring Recommendations Tab */}
          <TabsContent value="recommendations" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Proactive Hiring Recommendations</CardTitle>
                <CardDescription>
                  AI-generated hiring suggestions based on referral demand vs staff availability
                </CardDescription>
              </CardHeader>
              <CardContent>
                {recommendationsLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                  </div>
                ) : hiringRecommendations.length > 0 ? (
                  <div className="space-y-4">
                    {hiringRecommendations.map((rec) => (
                      <Card key={rec.id} className="border-l-4 border-l-blue-500">
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between">
                            <div className="space-y-2">
                              <div className="flex items-center gap-3">
                                <Badge color={getUrgencyColor(rec.urgencyLevel)}>
                                  Urgency Level {rec.urgencyLevel}
                                </Badge>
                                <Badge color={getStatusColor(rec.status)}>
                                  {rec.status.replace('_', ' ').toUpperCase()}
                                </Badge>
                                <span className="text-sm text-gray-600">
                                  <MapPin className="w-4 h-4 inline mr-1" />
                                  {rec.district}
                                </span>
                              </div>
                              <h4 className="font-semibold">
                                Hire {rec.recommendedHires} {rec.role.replace('_', ' ')}(s)
                              </h4>
                              <p className="text-sm text-gray-600">{rec.justification}</p>
                              <div className="text-xs text-gray-500">
                                Hours Gap: {rec.estimatedHoursGap} | Created: {new Date(rec.createdAt).toLocaleDateString()}
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <Button size="sm" data-testid={`approve-recommendation-${rec.id}`}>
                                Approve
                              </Button>
                              <Button variant="outline" size="sm" data-testid={`view-details-${rec.id}`}>
                                Details
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    No hiring recommendations at this time. System will generate recommendations based on demand patterns.
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Staff Utilization Tab */}
          <TabsContent value="utilization" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Current Capacity</CardTitle>
                  <CardDescription>Staff availability and booking status</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {utilizationLoading ? (
                    <div className="animate-pulse space-y-3">
                      <div className="h-4 bg-gray-200 rounded w-3/4"></div>
                      <div className="h-8 bg-gray-200 rounded"></div>
                    </div>
                  ) : staffUtilization ? (
                    <>
                      <div className="space-y-3">
                        <div className="flex justify-between text-sm">
                          <span>Available Hours</span>
                          <span>{staffUtilization.totalAvailableHours - staffUtilization.totalBookedHours}</span>
                        </div>
                        <Progress 
                          value={staffUtilization.utilizationRate} 
                          className="w-full" 
                          data-testid="utilization-progress"
                        />
                        <div className="flex justify-between text-xs text-gray-500">
                          <span>Booked: {staffUtilization.totalBookedHours}h</span>
                          <span>Total: {staffUtilization.totalAvailableHours}h</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-4 pt-4">
                        <div className="text-center">
                          <div className="text-2xl font-bold text-blue-600">{staffUtilization.totalStaff}</div>
                          <div className="text-sm text-gray-600">Total Staff</div>
                        </div>
                        <div className="text-center">
                          <div className="text-2xl font-bold text-green-600">{staffUtilization.activeStaff}</div>
                          <div className="text-sm text-gray-600">Active Staff</div>
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="text-center py-4 text-gray-500">
                      Select a district to view utilization data
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Efficiency Metrics</CardTitle>
                  <CardDescription>Location-based optimization insights</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {staffUtilization ? (
                      <>
                        <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                          <div className="flex items-center gap-2">
                            <Target className="w-5 h-5 text-blue-600" />
                            <span className="font-medium">Capacity Target</span>
                          </div>
                          <span className="text-lg font-bold">75%</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                          <div className="flex items-center gap-2">
                            <BarChart3 className="w-5 h-5 text-green-600" />
                            <span className="font-medium">Current Rate</span>
                          </div>
                          <span className="text-lg font-bold">{Math.round(staffUtilization.utilizationRate)}%</span>
                        </div>
                        <div className="pt-3 border-t">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            {staffUtilization.utilizationRate > 75 ? (
                              <>
                                <AlertTriangle className="w-4 h-4 text-orange-500" />
                                High utilization - Consider hiring
                              </>
                            ) : (
                              <>
                                <CheckCircle className="w-4 h-4 text-green-500" />
                                Optimal utilization level
                              </>
                            )}
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        Select a district to view metrics
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Referral Demand Tab */}
          <TabsContent value="demand" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Referral Demand Analysis</CardTitle>
                <CardDescription>Hours required vs available capacity by period</CardDescription>
              </CardHeader>
              <CardContent>
                {demandLoading ? (
                  <div className="flex items-center justify-center py-8">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
                  </div>
                ) : referralDemand.length > 0 ? (
                  <div className="space-y-4">
                    {referralDemand.map((demand) => (
                      <Card key={demand.id} className="border">
                        <CardContent className="p-4">
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                              <div className="text-sm text-gray-600">Period</div>
                              <div className="font-semibold">{demand.period}</div>
                            </div>
                            <div>
                              <div className="text-sm text-gray-600">Total Referrals</div>
                              <div className="font-semibold">{demand.totalReferrals}</div>
                            </div>
                            <div>
                              <div className="text-sm text-gray-600">Hours Required</div>
                              <div className="font-semibold text-red-600">{demand.hoursRequired}</div>
                            </div>
                            <div>
                              <div className="text-sm text-gray-600">Hours Available</div>
                              <div className="font-semibold text-green-600">{demand.hoursAvailable}</div>
                            </div>
                          </div>
                          <div className="mt-3 pt-3 border-t flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              <AlertTriangle className="w-4 h-4 text-orange-500" />
                              <span className="text-sm">Urgent: {demand.urgentReferrals}</span>
                            </div>
                            <Badge color={parseFloat(demand.utilizationRate) > 75 ? "red" : "green"}>
                              {parseFloat(demand.utilizationRate).toFixed(1)}% utilization
                            </Badge>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    No referral demand data available for the selected period.
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* HR Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Performance Metrics</CardTitle>
                  <CardDescription>Key HR indicators and trends</CardDescription>
                </CardHeader>
                <CardContent>
                  {metricsLoading ? (
                    <div className="animate-pulse space-y-4">
                      <div className="h-4 bg-gray-200 rounded w-1/2"></div>
                      <div className="h-8 bg-gray-200 rounded"></div>
                    </div>
                  ) : hrMetrics.length > 0 ? (
                    <div className="space-y-4">
                      {hrMetrics.slice(0, 5).map((metric) => (
                        <div key={metric.id} className="flex items-center justify-between p-3 border rounded-lg">
                          <div>
                            <div className="font-medium">{metric.metricType.replace('_', ' ').toUpperCase()}</div>
                            <div className="text-sm text-gray-600">{metric.period}</div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold">{metric.value}</div>
                            {metric.target && (
                              <div className="text-sm text-gray-500">Target: {metric.target}</div>
                            )}
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="text-center py-8 text-gray-500">
                      No analytics data available yet.
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>Streamlined HR management tasks</CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button className="w-full justify-start" data-testid="button-generate-recommendations">
                    <UserPlus className="w-4 h-4 mr-2" />
                    Generate Hiring Recommendations
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="button-staff-report">
                    <BarChart3 className="w-4 h-4 mr-2" />
                    Generate Staff Report
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="button-capacity-planning">
                    <Calendar className="w-4 h-4 mr-2" />
                    Capacity Planning
                  </Button>
                  <Button variant="outline" className="w-full justify-start" data-testid="button-performance-review">
                    <Star className="w-4 h-4 mr-2" />
                    Performance Reviews
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Matrix Test Tab - Shows working matrix without API dependency */}
          <TabsContent value="matrix-test">
            <HRMatrixTest />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}