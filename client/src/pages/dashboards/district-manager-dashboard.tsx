import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Users, MapPin, Clock, CheckCircle, AlertTriangle, Calendar } from "lucide-react";

export default function DistrictManagerDashboard() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">District Operations</h1>
          <p className="text-muted-foreground">Mumbai North District - Multi-branch coordination</p>
        </div>
      </div>

      {/* District Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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

      {/* Operational Status */}
      <Card data-testid="card-operational-status">
        <CardHeader>
          <CardTitle>District Operational Status</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-3">
              <h4 className="font-medium text-sm">Service Delivery</h4>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Completed Visits</span>
                  <span className="text-green-600">87%</span>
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
            <div className="space-y-3">
              <h4 className="font-medium text-sm">Staff Performance</h4>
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
            <div className="space-y-3">
              <h4 className="font-medium text-sm">Client Satisfaction</h4>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Overall Rating</span>
                  <span className="text-green-600">4.7/5</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Complaints</span>
                  <span className="text-green-600">2 this week</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Retention Rate</span>
                  <span className="text-green-600">98%</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}