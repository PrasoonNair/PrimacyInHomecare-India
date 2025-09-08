import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Stethoscope, Users, Calendar, AlertTriangle, CheckCircle, Clock } from "lucide-react";

export default function NurseDashboard() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Clinical Care Dashboard</h1>
          <p className="text-muted-foreground">Nurse & Allied Health Professional interface</p>
        </div>
      </div>

      {/* Clinical Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card data-testid="card-assigned-clients">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Assigned Clients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24</div>
            <p className="text-xs text-muted-foreground">Active care plans</p>
          </CardContent>
        </Card>

        <Card data-testid="card-todays-visits">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Visits</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-muted-foreground">6 completed, 2 pending</p>
          </CardContent>
        </Card>

        <Card data-testid="card-clinical-alerts">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Clinical Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">Require attention</p>
          </CardContent>
        </Card>

        <Card data-testid="card-medication-reviews">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Med Reviews Due</CardTitle>
            <Stethoscope className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">5</div>
            <p className="text-xs text-muted-foreground">Within 7 days</p>
          </CardContent>
        </Card>
      </div>

      {/* Today's Clinical Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-clinical-schedule">
          <CardHeader>
            <CardTitle>Today's Clinical Schedule</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-green-50 rounded border-l-4 border-green-500">
                <div>
                  <p className="text-sm font-medium">Mrs. Sharma - Wound Care</p>
                  <p className="text-xs text-muted-foreground">9:00 AM - Completed</p>
                  <p className="text-xs text-green-600">Healing well, dressing changed</p>
                </div>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </div>
              <div className="flex justify-between items-center p-3 bg-green-50 rounded border-l-4 border-green-500">
                <div>
                  <p className="text-sm font-medium">Mr. Patel - Medication Review</p>
                  <p className="text-xs text-muted-foreground">11:30 AM - Completed</p>
                  <p className="text-xs text-green-600">Dosage adjusted, family informed</p>
                </div>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </div>
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded border-l-4 border-blue-500">
                <div>
                  <p className="text-sm font-medium">Mrs. Khan - Physiotherapy</p>
                  <p className="text-xs text-muted-foreground">2:00 PM - In Progress</p>
                  <p className="text-xs text-blue-600">Mobility exercises in progress</p>
                </div>
                <Clock className="h-4 w-4 text-blue-500" />
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded border-l-4 border-gray-500">
                <div>
                  <p className="text-sm font-medium">Mr. Singh - Health Assessment</p>
                  <p className="text-xs text-muted-foreground">4:30 PM - Scheduled</p>
                  <p className="text-xs text-gray-600">Monthly review appointment</p>
                </div>
                <Calendar className="h-4 w-4 text-gray-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-clinical-alerts-detail">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              <span>Clinical Alerts</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-3 bg-red-50 rounded border-l-4 border-red-500">
                <p className="text-sm font-medium text-red-800">High Blood Pressure</p>
                <p className="text-xs text-red-600">Mrs. Gupta - 180/110 mmHg recorded</p>
                <p className="text-xs text-muted-foreground">2 hours ago</p>
              </div>
              <div className="p-3 bg-amber-50 rounded border-l-4 border-amber-500">
                <p className="text-sm font-medium text-amber-800">Medication Non-compliance</p>
                <p className="text-xs text-amber-600">Mr. Verma - Missed 3 doses this week</p>
                <p className="text-xs text-muted-foreground">4 hours ago</p>
              </div>
              <div className="p-3 bg-blue-50 rounded border-l-4 border-blue-500">
                <p className="text-sm font-medium text-blue-800">Review Required</p>
                <p className="text-xs text-blue-600">Mrs. Joshi - Cognitive assessment needed</p>
                <p className="text-xs text-muted-foreground">6 hours ago</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Clinical Performance */}
      <Card data-testid="card-clinical-performance">
        <CardHeader>
          <CardTitle>Clinical Performance Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center p-4 bg-green-50 rounded">
              <div className="text-2xl font-bold text-green-600">98%</div>
              <div className="text-sm text-green-800">Clinical Compliance</div>
              <div className="text-xs text-muted-foreground mt-1">Protocol adherence</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded">
              <div className="text-2xl font-bold text-blue-600">4.9</div>
              <div className="text-sm text-blue-800">Client Satisfaction</div>
              <div className="text-xs text-muted-foreground mt-1">Clinical care rating</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded">
              <div className="text-2xl font-bold text-purple-600">96%</div>
              <div className="text-sm text-purple-800">Documentation Rate</div>
              <div className="text-xs text-muted-foreground mt-1">Clinical notes</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded">
              <div className="text-2xl font-bold text-orange-600">0</div>
              <div className="text-sm text-orange-800">Clinical Incidents</div>
              <div className="text-xs text-muted-foreground mt-1">This month</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}