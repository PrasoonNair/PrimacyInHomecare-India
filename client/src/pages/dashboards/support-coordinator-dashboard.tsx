import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { FileText, Users, Clock, CheckCircle, AlertTriangle, Calendar } from "lucide-react";

export default function SupportCoordinatorDashboard() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Care Coordination</h1>
          <p className="text-muted-foreground">Client care planning and service coordination</p>
        </div>
      </div>

      {/* Care Coordination Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card data-testid="card-active-care-plans">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Care Plans</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">142</div>
            <p className="text-xs text-muted-foreground">18 new this month</p>
          </CardContent>
        </Card>

        <Card data-testid="card-pending-approvals">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-muted-foreground">3 urgent, 5 routine</p>
          </CardContent>
        </Card>

        <Card data-testid="card-reviews-due">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reviews Due</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">Within next 7 days</p>
          </CardContent>
        </Card>

        <Card data-testid="card-client-contacts">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Client Contacts</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">28</div>
            <p className="text-xs text-muted-foreground">Today</p>
          </CardContent>
        </Card>
      </div>

      {/* Priority Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-priority-tasks">
          <CardHeader>
            <CardTitle>Priority Tasks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-red-50 rounded border-l-4 border-red-500">
                <div>
                  <p className="text-sm font-medium">Urgent Care Plan Review</p>
                  <p className="text-xs text-muted-foreground">Mrs. Sharma - Health deterioration</p>
                </div>
                <AlertTriangle className="h-4 w-4 text-red-500" />
              </div>
              <div className="flex justify-between items-center p-3 bg-amber-50 rounded border-l-4 border-amber-500">
                <div>
                  <p className="text-sm font-medium">Family Meeting</p>
                  <p className="text-xs text-muted-foreground">Mr. Patel family - 3:00 PM today</p>
                </div>
                <Clock className="h-4 w-4 text-amber-500" />
              </div>
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded border-l-4 border-blue-500">
                <div>
                  <p className="text-sm font-medium">Assessment Follow-up</p>
                  <p className="text-xs text-muted-foreground">Mrs. Khan - Post-discharge review</p>
                </div>
                <Calendar className="h-4 w-4 text-blue-500" />
              </div>
              <div className="flex justify-between items-center p-3 bg-green-50 rounded border-l-4 border-green-500">
                <div>
                  <p className="text-sm font-medium">Care Plan Approved</p>
                  <p className="text-xs text-muted-foreground">Mr. Singh - Ready for implementation</p>
                </div>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-client-progress">
          <CardHeader>
            <CardTitle>Client Progress Updates</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-3 bg-green-50 rounded">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium">Mrs. Gupta</p>
                    <p className="text-xs text-green-600">Excellent progress</p>
                  </div>
                  <span className="text-xs text-muted-foreground">2 hours ago</span>
                </div>
                <p className="text-xs mt-1">Mobility improvements noted, able to walk 50m independently</p>
              </div>
              <div className="p-3 bg-blue-50 rounded">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium">Mr. Verma</p>
                    <p className="text-xs text-blue-600">Steady improvement</p>
                  </div>
                  <span className="text-xs text-muted-foreground">4 hours ago</span>
                </div>
                <p className="text-xs mt-1">Medication compliance improved, vitals stable</p>
              </div>
              <div className="p-3 bg-amber-50 rounded">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium">Mrs. Joshi</p>
                    <p className="text-xs text-amber-600">Requires attention</p>
                  </div>
                  <span className="text-xs text-muted-foreground">6 hours ago</span>
                </div>
                <p className="text-xs mt-1">Family reports increased confusion, care plan review needed</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Care Plan Statistics */}
      <Card data-testid="card-care-plan-stats">
        <CardHeader>
          <CardTitle>Care Plan Statistics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center p-4 bg-green-50 rounded">
              <div className="text-2xl font-bold text-green-600">89%</div>
              <div className="text-sm text-green-800">Goals Achieved</div>
              <div className="text-xs text-muted-foreground mt-1">This month</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded">
              <div className="text-2xl font-bold text-blue-600">94%</div>
              <div className="text-sm text-blue-800">On-time Reviews</div>
              <div className="text-xs text-muted-foreground mt-1">Last 30 days</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded">
              <div className="text-2xl font-bold text-purple-600">4.8</div>
              <div className="text-sm text-purple-800">Family Satisfaction</div>
              <div className="text-xs text-muted-foreground mt-1">Average rating</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded">
              <div className="text-2xl font-bold text-orange-600">2.1</div>
              <div className="text-sm text-orange-800">Avg Response Time</div>
              <div className="text-xs text-muted-foreground mt-1">Hours</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}