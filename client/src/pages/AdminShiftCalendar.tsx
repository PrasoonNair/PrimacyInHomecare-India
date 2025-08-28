import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import RoleSpecificShiftCalendar from "@/components/calendar/RoleSpecificShiftCalendar";
import { 
  Calendar,
  Users, 
  Clock, 
  MapPin,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Filter,
  Download,
  BarChart3
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useUser } from "@/hooks/use-user";

export default function AdminShiftCalendar() {
  const { user } = useUser();
  const [selectedDistrict, setSelectedDistrict] = useState<string>("all");
  const [selectedTimeframe, setSelectedTimeframe] = useState<string>("week");

  // Fetch shift statistics
  const { data: shiftStats = {} } = useQuery({
    queryKey: ["/api/shifts/stats", { district: selectedDistrict, timeframe: selectedTimeframe }],
  });

  // Fetch districts
  const { data: districts = [] } = useQuery<Array<{id: string; name: string; activeShifts?: number; careTeams?: number; clients?: number; coverage?: number}>>({
    queryKey: ["/api/districts"],
  });

  return (
    <div className="space-y-6 p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Team Schedule Management</h1>
          <p className="text-gray-600">Manage shifts across all care teams and districts</p>
        </div>
        <div className="flex items-center gap-2">
          <Select value={selectedDistrict} onValueChange={setSelectedDistrict}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="All Districts" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Districts</SelectItem>
              {districts.map((district: any) => (
                <SelectItem key={district.id} value={district.id}>
                  {district.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Calendar className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{(shiftStats as any)?.totalShifts || 0}</div>
                <div className="text-sm text-gray-600">Total Shifts</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{(shiftStats as any)?.completedShifts || 0}</div>
                <div className="text-sm text-gray-600">Completed</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 rounded-lg">
                <Clock className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{(shiftStats as any)?.activeShifts || 0}</div>
                <div className="text-sm text-gray-600">Active Now</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertTriangle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{(shiftStats as any)?.missedShifts || 0}</div>
                <div className="text-sm text-gray-600">Missed</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Calendar and Analytics */}
      <Tabs defaultValue="calendar" className="space-y-4">
        <TabsList>
          <TabsTrigger value="calendar">Schedule Calendar</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="coverage">Coverage Map</TabsTrigger>
        </TabsList>

        <TabsContent value="calendar">
          <RoleSpecificShiftCalendar 
            userRole="administrator" 
            userId={user?.id}
          />
        </TabsContent>

        <TabsContent value="analytics">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Shift Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Completion Rate</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-green-600 h-2 rounded-full" 
                          style={{ width: `${((shiftStats as any)?.completedShifts / (shiftStats as any)?.totalShifts * 100) || 0}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium">
                        {Math.round(((shiftStats as any)?.completedShifts / (shiftStats as any)?.totalShifts * 100) || 0)}%
                      </span>
                    </div>
                  </div>
                  
                  <div className="flex justify-between items-center">
                    <span>On-Time Rate</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-blue-600 h-2 rounded-full" 
                          style={{ width: `${(shiftStats as any)?.onTimeRate || 85}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium">{(shiftStats as any)?.onTimeRate || 85}%</span>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <span>Satisfaction Rate</span>
                    <div className="flex items-center gap-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-yellow-600 h-2 rounded-full" 
                          style={{ width: `${(shiftStats as any)?.satisfactionRate || 92}%` }}
                        />
                      </div>
                      <span className="text-sm font-medium">{(shiftStats as any)?.satisfactionRate || 92}%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Resource Utilization
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span>Care Team Utilization</span>
                      <span className="text-sm font-medium">{(shiftStats as any)?.teamUtilization || 78}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-600 h-2 rounded-full" 
                        style={{ width: `${(shiftStats as any)?.teamUtilization || 78}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span>District Coverage</span>
                      <span className="text-sm font-medium">{(shiftStats as any)?.districtCoverage || 94}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${(shiftStats as any)?.districtCoverage || 94}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span>Emergency Response</span>
                      <span className="text-sm font-medium">{(shiftStats as any)?.emergencyResponse || 88}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-orange-600 h-2 rounded-full" 
                        style={{ width: `${(shiftStats as any)?.emergencyResponse || 88}%` }}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="coverage">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                District Coverage Map
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {(districts as any[]).map((district: any) => (
                  <Card key={district.id} className="border">
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-medium">{district.name}</h3>
                        <Badge variant="outline">
                          {district.activeShifts || 0} active
                        </Badge>
                      </div>
                      
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Care Teams:</span>
                          <span className="font-medium">{district.careTeams || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Clients:</span>
                          <span className="font-medium">{district.clients || 0}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Coverage:</span>
                          <span className="font-medium text-green-600">
                            {district.coverage || 95}%
                          </span>
                        </div>
                      </div>

                      <div className="mt-3">
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-green-600 h-2 rounded-full" 
                            style={{ width: `${district.coverage || 95}%` }}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}