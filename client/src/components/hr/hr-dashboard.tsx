import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { StatCard } from "@/components/dashboard/dashboard-stats";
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
  XCircle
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
            {districts.map((district: any) => (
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
        <Tabs defaultValue="recommendations" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="recommendations" data-testid="tab-recommendations">
              <AlertTriangle className="w-4 h-4 mr-2" />
              Hiring Recommendations
            </TabsTrigger>
            <TabsTrigger value="utilization" data-testid="tab-utilization">
              <TrendingUp className="w-4 h-4 mr-2" />
              Staff Utilization
            </TabsTrigger>
            <TabsTrigger value="demand" data-testid="tab-demand">
              <Target className="w-4 h-4 mr-2" />
              Referral Demand
            </TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">
              <BarChart3 className="w-4 h-4 mr-2" />
              HR Analytics
            </TabsTrigger>
          </TabsList>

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
        </Tabs>
      </div>
    </DashboardLayout>
  );
}