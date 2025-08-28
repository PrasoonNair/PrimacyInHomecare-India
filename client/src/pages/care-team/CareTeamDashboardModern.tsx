import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ModernDashboardLayout } from "@/components/dashboard/modern-dashboard-layout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Calendar, 
  MapPin,
  Clock,
  CheckCircle,
  AlertTriangle,
  Heart,
  Activity,
  Navigation,
  Smartphone,
  Star,
  Users,
  Target,
  Award,
  Zap,
  Plus,
  Camera
} from "lucide-react";

export default function CareTeamDashboardModern() {
  const [currentLocation, setCurrentLocation] = useState("En route to client");

  // Fetch care team member data
  const { data: todaySchedule } = useQuery({
    queryKey: ["/api/care-team/today-schedule"],
  });

  const { data: activeVisits } = useQuery({
    queryKey: ["/api/care-team/active-visits"],
  });

  const { data: performance } = useQuery({
    queryKey: ["/api/care-team/performance"],
  });

  // Care team metrics with mobile-first design
  const careTeamMetrics = [
    {
      title: "Today's Visits",
      value: todaySchedule?.totalVisits || "8",
      change: 0,
      changeType: "neutral" as const,
      icon: <Calendar className="h-5 w-5" />,
      color: "blue" as const,
      description: "Scheduled appointments"
    },
    {
      title: "Completed",
      value: todaySchedule?.completed || "5",
      change: 0,
      changeType: "neutral" as const,
      icon: <CheckCircle className="h-5 w-5" />,
      color: "green" as const,
      description: "Successfully finished"
    },
    {
      title: "Current Rating",
      value: performance?.rating || "4.9/5",
      change: 2,
      changeType: "increase" as const,
      icon: <Star className="h-5 w-5" />,
      color: "orange" as const,
      description: "Client feedback"
    },
    {
      title: "Travel Time",
      value: performance?.avgTravel || "12min",
      change: -8,
      changeType: "decrease" as const,
      icon: <Navigation className="h-5 w-5" />,
      color: "purple" as const,
      description: "Average between visits"
    }
  ];

  // Mobile-optimized alerts for care team
  const careTeamAlerts = [
    {
      id: "next-visit",
      type: "info" as const,
      title: "Next Visit in 15 minutes",
      message: "Mrs. Sharma - Physiotherapy session at Andheri West",
      action: "Navigate",
      onAction: () => console.log("Open navigation")
    },
    {
      id: "visit-update",
      type: "success" as const,
      title: "Visit Documentation Required",
      message: "Please complete notes for Mr. Kumar's visit",
      action: "Complete",
      onAction: () => console.log("Complete documentation")
    }
  ];

  const mobileActions = [
    {
      label: "Start Visit",
      icon: <Plus className="h-4 w-4" />,
      onClick: () => console.log("Start visit"),
      variant: "default" as const
    },
    {
      label: "Quick Photo",
      icon: <Camera className="h-4 w-4" />,
      onClick: () => console.log("Take photo"),
      variant: "secondary" as const
    },
    {
      label: "Emergency",
      icon: <AlertTriangle className="h-4 w-4" />,
      onClick: () => console.log("Emergency contact"),
      variant: "destructive" as const
    }
  ];

  return (
    <ModernDashboardLayout
      title="Care Team Dashboard"
      subtitle="Mobile-optimized healthcare delivery interface"
      role="care_team_member"
      allowedRoles={['care_team_member', 'implementor', 'administrator']}
      metrics={careTeamMetrics}
      alerts={careTeamAlerts}
      quickActions={mobileActions}
    >
      <div className="space-y-6">
        {/* Current Status & Location */}
        <Card className="health-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Smartphone className="h-5 w-5 text-green-600" />
              Mobile Care Center
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-3 p-4 bg-green-50 rounded-lg border border-green-200">
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
                <div>
                  <div className="font-medium text-green-900">Online & Available</div>
                  <div className="text-sm text-green-700">Ready for next visit</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <MapPin className="h-5 w-5 text-blue-600" />
                <div>
                  <div className="font-medium text-blue-900">Current Location</div>
                  <div className="text-sm text-blue-700">Andheri West, Mumbai</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-4 bg-purple-50 rounded-lg border border-purple-200">
                <Clock className="h-5 w-5 text-purple-600" />
                <div>
                  <div className="font-medium text-purple-900">Next Visit</div>
                  <div className="text-sm text-purple-700">15 minutes</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Mobile-optimized Tabs */}
        <Tabs defaultValue="schedule" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="schedule" data-testid="tab-schedule">
              Today
            </TabsTrigger>
            <TabsTrigger value="visits" data-testid="tab-visits">
              Visits
            </TabsTrigger>
            <TabsTrigger value="clients" data-testid="tab-clients">
              Clients
            </TabsTrigger>
            <TabsTrigger value="performance" data-testid="tab-performance">
              Stats
            </TabsTrigger>
          </TabsList>

          <TabsContent value="schedule" className="space-y-4">
            <Card className="health-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-blue-600" />
                  Today's Schedule
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {/* Completed Visit */}
                  <div className="flex items-start gap-3 p-4 border border-green-200 bg-green-50 rounded-lg">
                    <CheckCircle className="h-5 w-5 text-green-600 mt-1" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <div className="font-medium text-green-900">Rajesh Kumar</div>
                        <Badge className="bg-green-100 text-green-800 text-xs">COMPLETED</Badge>
                      </div>
                      <div className="text-sm text-green-700">Post-surgery physiotherapy</div>
                      <div className="text-xs text-green-600 flex items-center gap-3 mt-2">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          9:00 - 10:30 AM
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          Bandra East
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Current/Next Visit */}
                  <div className="flex items-start gap-3 p-4 border border-blue-200 bg-blue-50 rounded-lg">
                    <Activity className="h-5 w-5 text-blue-600 mt-1 animate-pulse" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <div className="font-medium text-blue-900">Priya Sharma</div>
                        <Badge className="bg-blue-100 text-blue-800 text-xs">NEXT</Badge>
                      </div>
                      <div className="text-sm text-blue-700">Diabetes management consultation</div>
                      <div className="text-xs text-blue-600 flex items-center gap-3 mt-2">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          11:00 AM - 12:00 PM
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          Andheri West (8 min away)
                        </span>
                      </div>
                      <div className="flex gap-2 mt-3">
                        <Button size="sm" className="text-xs">
                          <Navigation className="h-3 w-3 mr-1" />
                          Navigate
                        </Button>
                        <Button size="sm" variant="outline" className="text-xs">
                          Call Client
                        </Button>
                      </div>
                    </div>
                  </div>

                  {/* Upcoming Visits */}
                  <div className="flex items-start gap-3 p-4 border border-gray-200 bg-gray-50 rounded-lg">
                    <Clock className="h-5 w-5 text-gray-600 mt-1" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <div className="font-medium text-gray-900">Sunita Devi</div>
                        <Badge variant="outline" className="text-xs">SCHEDULED</Badge>
                      </div>
                      <div className="text-sm text-gray-700">Elderly care assessment</div>
                      <div className="text-xs text-gray-600 flex items-center gap-3 mt-2">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          2:00 - 3:00 PM
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          Powai
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-3 p-4 border border-gray-200 bg-gray-50 rounded-lg">
                    <Clock className="h-5 w-5 text-gray-600 mt-1" />
                    <div className="flex-1">
                      <div className="flex items-center justify-between mb-1">
                        <div className="font-medium text-gray-900">Amit Patel</div>
                        <Badge variant="outline" className="text-xs">SCHEDULED</Badge>
                      </div>
                      <div className="text-sm text-gray-700">Nursing care - wound dressing</div>
                      <div className="text-xs text-gray-600 flex items-center gap-3 mt-2">
                        <span className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          4:00 - 5:00 PM
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          Malad West
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="visits" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Visit Documentation */}
              <Card className="health-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Heart className="h-5 w-5 text-red-600" />
                    Visit Documentation
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="p-3 bg-orange-50 rounded-lg border border-orange-200">
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-medium text-orange-900">Pending Documentation</div>
                        <Badge className="bg-orange-100 text-orange-800">2 visits</Badge>
                      </div>
                      <div className="text-sm text-orange-700">Complete visit notes and care updates</div>
                      <Button size="sm" className="mt-2 w-full">
                        Complete Documentation
                      </Button>
                    </div>

                    <div className="p-3 bg-green-50 rounded-lg border border-green-200">
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-medium text-green-900">This Week Completed</div>
                        <Badge className="bg-green-100 text-green-800">18 visits</Badge>
                      </div>
                      <div className="text-sm text-green-700">All documentation up to date</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card className="health-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="h-5 w-5 text-purple-600" />
                    Quick Actions
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-3">
                    <Button variant="outline" size="sm" className="h-16 flex flex-col gap-1">
                      <Camera className="h-5 w-5" />
                      <span className="text-xs">Photo Report</span>
                    </Button>
                    <Button variant="outline" size="sm" className="h-16 flex flex-col gap-1">
                      <Heart className="h-5 w-5" />
                      <span className="text-xs">Vital Signs</span>
                    </Button>
                    <Button variant="outline" size="sm" className="h-16 flex flex-col gap-1">
                      <AlertTriangle className="h-5 w-5" />
                      <span className="text-xs">Report Issue</span>
                    </Button>
                    <Button variant="outline" size="sm" className="h-16 flex flex-col gap-1">
                      <Users className="h-5 w-5" />
                      <span className="text-xs">Family Update</span>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="clients" className="space-y-4">
            <Card className="health-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-600" />
                  My Assigned Clients
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { name: "Rajesh Kumar", condition: "Post-surgery recovery", priority: "high", lastVisit: "Today" },
                    { name: "Priya Sharma", condition: "Diabetes management", priority: "medium", lastVisit: "2 days ago" },
                    { name: "Sunita Devi", condition: "Elderly care", priority: "medium", lastVisit: "1 week ago" },
                    { name: "Amit Patel", condition: "Wound care", priority: "high", lastVisit: "3 days ago" }
                  ].map((client, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                      <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-blue-600">
                          {client.name.split(' ').map(n => n[0]).join('')}
                        </span>
                      </div>
                      <div className="flex-1">
                        <div className="font-medium text-gray-900">{client.name}</div>
                        <div className="text-sm text-gray-600">{client.condition}</div>
                        <div className="text-xs text-gray-500">Last visit: {client.lastVisit}</div>
                      </div>
                      <Badge 
                        className={
                          client.priority === "high" ? "bg-red-100 text-red-800" : "bg-blue-100 text-blue-800"
                        }
                      >
                        {client.priority}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="performance" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Performance Metrics */}
              <Card className="health-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5 text-green-600" />
                    Performance This Month
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="text-center p-3 bg-green-50 rounded-lg">
                      <div className="text-2xl font-bold text-green-600">67</div>
                      <div className="text-sm text-green-700">Visits Completed</div>
                      <div className="text-xs text-green-600 mt-1">Target: 60</div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between items-center">
                        <span className="text-sm">On-time Performance</span>
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-2 bg-gray-200 rounded-full">
                            <div className="w-11/12 h-2 bg-green-500 rounded-full"></div>
                          </div>
                          <span className="text-sm text-green-600 font-medium">98%</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Client Satisfaction</span>
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-2 bg-gray-200 rounded-full">
                            <div className="w-full h-2 bg-blue-500 rounded-full"></div>
                          </div>
                          <span className="text-sm text-blue-600 font-medium">4.9/5</span>
                        </div>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm">Documentation Rate</span>
                        <div className="flex items-center gap-2">
                          <div className="w-16 h-2 bg-gray-200 rounded-full">
                            <div className="w-5/6 h-2 bg-purple-500 rounded-full"></div>
                          </div>
                          <span className="text-sm text-purple-600 font-medium">95%</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Achievements */}
              <Card className="health-card">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Award className="h-5 w-5 text-orange-600" />
                    Recent Achievements
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                      <Star className="h-5 w-5 text-yellow-600" />
                      <div>
                        <div className="font-medium text-yellow-900">5-Star Rating</div>
                        <div className="text-sm text-yellow-700">Perfect score this week</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg border border-green-200">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                      <div>
                        <div className="font-medium text-green-900">Target Exceeded</div>
                        <div className="text-sm text-green-700">112% of monthly goal</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg border border-blue-200">
                      <Heart className="h-5 w-5 text-blue-600" />
                      <div>
                        <div className="font-medium text-blue-900">Client Favorite</div>
                        <div className="text-sm text-blue-700">Top-rated care provider</div>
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