import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { BrandedHeader } from "@/components/branded-header";
import { Users, MapPin, Clock, CheckCircle, AlertTriangle, Calendar, BarChart3, UserPlus, Settings, MessageSquare, Phone, Building } from "lucide-react";
import { MetricCard } from "@/components/ui/metric-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { ProgressRing } from "@/components/ui/progress-ring";
import { Skeleton } from "@/components/ui/skeleton";

export default function DistrictManagerDashboard() {
  const { data: districtMetrics, isLoading: metricsLoading } = useQuery({
    queryKey: ['/api/district/metrics'],
    queryFn: async () => {
      const res = await fetch('/api/district/metrics', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      return res.json();
    }
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <BrandedHeader 
          title="District Operations" 
          subtitle="Mumbai North District - Multi-branch coordination" 
        />
        <div className="space-x-2">
          <Button variant="outline" data-testid="button-branch-overview">
            <Building className="h-4 w-4 mr-2" />
            Branch Overview
          </Button>
          <Button variant="outline" data-testid="button-staff-roster">
            <Users className="h-4 w-4 mr-2" />
            Staff Roster
          </Button>
          <Button data-testid="button-district-settings">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* District Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        <Card data-testid="card-active-branches">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Branches</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">All operational</p>
          </CardContent>
        </Card>

        <Card data-testid="card-district-staff">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">District Staff</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">89</div>
            <p className="text-xs text-muted-foreground">82 field, 7 admin</p>
          </CardContent>
        </Card>

        <Card data-testid="card-todays-visits">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Visits</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">127</div>
            <p className="text-xs text-muted-foreground">95% completion rate</p>
          </CardContent>
        </Card>

        <Card data-testid="card-urgent-cases">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Urgent Cases</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">Require immediate attention</p>
          </CardContent>
        </Card>
      </div>

      {/* Branch Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-branch-performance">
          <CardHeader>
            <CardTitle>Branch Performance Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-2 bg-green-50 rounded">
                <span className="text-sm">Andheri West</span>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm font-medium">18/18</span>
                </div>
              </div>
              <div className="flex justify-between items-center p-2 bg-green-50 rounded">
                <span className="text-sm">Malad East</span>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="h-4 w-4 text-green-500" />
                  <span className="text-sm font-medium">15/15</span>
                </div>
              </div>
              <div className="flex justify-between items-center p-2 bg-amber-50 rounded">
                <span className="text-sm">Borivali</span>
                <div className="flex items-center space-x-2">
                  <Clock className="h-4 w-4 text-amber-500" />
                  <span className="text-sm font-medium">12/14</span>
                </div>
              </div>
              <div className="flex justify-between items-center p-2 bg-red-50 rounded">
                <span className="text-sm">Kandivali</span>
                <div className="flex items-center space-x-2">
                  <AlertTriangle className="h-4 w-4 text-red-500" />
                  <span className="text-sm font-medium">8/12</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-staff-availability">
          <CardHeader>
            <CardTitle>Staff Availability</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm">Nurses Available</span>
                <span className="text-sm font-medium text-green-600">12/15</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Physiotherapists</span>
                <span className="text-sm font-medium text-green-600">6/8</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Carers Available</span>
                <span className="text-sm font-medium text-amber-600">28/35</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">On Leave/Sick</span>
                <span className="text-sm font-medium text-gray-600">8</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* District KPIs & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-district-kpis">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5" />
              <span>District KPIs</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm">Service Delivery Rate</span>
                <span className="text-sm font-medium text-green-600">95%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Staff Utilization</span>
                <span className="text-sm font-medium text-green-600">92%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Client Satisfaction</span>
                <span className="text-sm font-medium text-green-600">4.7/5</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Branch Performance Average</span>
                <span className="text-sm font-medium text-amber-600">88%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-quick-actions">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-add-branch">
                <Building className="w-5 h-5 mb-1" />
                <span className="text-xs">Add Branch</span>
              </Button>
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-staff-allocation">
                <UserPlus className="w-5 h-5 mb-1" />
                <span className="text-xs">Staff Allocation</span>
              </Button>
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-performance-review">
                <BarChart3 className="w-5 h-5 mb-1" />
                <span className="text-xs">Performance Review</span>
              </Button>
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-emergency-response">
                <AlertTriangle className="w-5 h-5 mb-1" />
                <span className="text-xs">Emergency Response</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Communications & Operational Status */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-district-communications">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MessageSquare className="h-5 w-5" />
              <span>District Communications</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-3 bg-red-50 rounded border-l-4 border-red-500">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-red-800">Staff Shortage - Kandivali</p>
                    <p className="text-xs text-red-600">2 nurses on sick leave, affecting schedule</p>
                  </div>
                  <Button variant="outline" size="sm" data-testid="button-address-shortage">
                    <Phone className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="p-3 bg-amber-50 rounded border-l-4 border-amber-500">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-amber-800">Training Reminder</p>
                    <p className="text-xs text-amber-600">Monthly compliance training due this week</p>
                  </div>
                  <Button variant="outline" size="sm" data-testid="button-schedule-training">
                    <Calendar className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="p-3 bg-blue-50 rounded border-l-4 border-blue-500">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-blue-800">District Review Meeting</p>
                    <p className="text-xs text-blue-600">Weekly coordination meeting tomorrow</p>
                  </div>
                  <Button variant="outline" size="sm" data-testid="button-join-meeting">
                    <MessageSquare className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-operational-status">
          <CardHeader>
            <CardTitle>Operational Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-sm mb-2">Service Delivery</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Completed Visits</span>
                    <span className="text-green-600">95%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>On-time Arrivals</span>
                    <span className="text-green-600">92%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Quality Score</span>
                    <span className="text-green-600">94%</span>
                  </div>
                </div>
              </div>
              <div>
                <h4 className="font-medium text-sm mb-2">Staff Performance</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Attendance Rate</span>
                    <span className="text-green-600">96%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Training Current</span>
                    <span className="text-amber-600">89%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Compliance Score</span>
                    <span className="text-green-600">94%</span>
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}