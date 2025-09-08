import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { UserPlus, Calendar, Clock, CheckCircle, Phone, FileText } from "lucide-react";

export default function AdminDashboard() {
  const { data: metrics } = useQuery({
    queryKey: ['/api/dashboard/metrics'],
    queryFn: async () => {
      const res = await fetch('/api/dashboard/metrics', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      return res.json();
    }
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Administrative Dashboard</h1>
          <p className="text-muted-foreground">Client intake, scheduling, and administrative operations</p>
        </div>
      </div>

      {/* Admin Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card data-testid="card-new-enquiries">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">New Enquiries</CardTitle>
            <Phone className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">Today</p>
          </CardContent>
        </Card>

        <Card data-testid="card-pending-admissions">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Admissions</CardTitle>
            <UserPlus className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-muted-foreground">Awaiting documentation</p>
          </CardContent>
        </Card>

        <Card data-testid="card-scheduled-appointments">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Appointments</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24</div>
            <p className="text-xs text-muted-foreground">6 assessments, 18 visits</p>
          </CardContent>
        </Card>

        <Card data-testid="card-documents-pending">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Documents Pending</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">15</div>
            <p className="text-xs text-muted-foreground">Require processing</p>
          </CardContent>
        </Card>
      </div>

      {/* Intake Pipeline */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-intake-pipeline">
          <CardHeader>
            <CardTitle>Client Intake Pipeline</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded border-l-4 border-blue-500">
                <div>
                  <p className="text-sm font-medium">New Enquiry</p>
                  <p className="text-xs text-muted-foreground">Mrs. Mehta - Home nursing required</p>
                </div>
                <Clock className="h-4 w-4 text-blue-500" />
              </div>
              <div className="flex justify-between items-center p-3 bg-amber-50 rounded border-l-4 border-amber-500">
                <div>
                  <p className="text-sm font-medium">Assessment Scheduled</p>
                  <p className="text-xs text-muted-foreground">Mr. Kapoor - Tomorrow 2:00 PM</p>
                </div>
                <Calendar className="h-4 w-4 text-amber-500" />
              </div>
              <div className="flex justify-between items-center p-3 bg-purple-50 rounded border-l-4 border-purple-500">
                <div>
                  <p className="text-sm font-medium">Documentation Review</p>
                  <p className="text-xs text-muted-foreground">Mrs. Singh - Medical records</p>
                </div>
                <FileText className="h-4 w-4 text-purple-500" />
              </div>
              <div className="flex justify-between items-center p-3 bg-green-50 rounded border-l-4 border-green-500">
                <div>
                  <p className="text-sm font-medium">Onboarding Complete</p>
                  <p className="text-xs text-muted-foreground">Mr. Gupta - Services starting Monday</p>
                </div>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-todays-tasks">
          <CardHeader>
            <CardTitle>Today's Administrative Tasks</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm">Follow-up calls</span>
                <span className="text-sm font-medium text-green-600">8/12 completed</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Insurance verifications</span>
                <span className="text-sm font-medium text-amber-600">3/6 completed</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Document submissions</span>
                <span className="text-sm font-medium text-blue-600">5/8 completed</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Appointment confirmations</span>
                <span className="text-sm font-medium text-green-600">15/15 completed</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Care plan submissions</span>
                <span className="text-sm font-medium text-purple-600">2/3 completed</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Performance Metrics */}
      <Card data-testid="card-performance-metrics">
        <CardHeader>
          <CardTitle>Administrative Performance</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center p-4 bg-green-50 rounded">
              <div className="text-2xl font-bold text-green-600">94%</div>
              <div className="text-sm text-green-800">Processing Accuracy</div>
              <div className="text-xs text-muted-foreground mt-1">This month</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded">
              <div className="text-2xl font-bold text-blue-600">2.3h</div>
              <div className="text-sm text-blue-800">Avg Response Time</div>
              <div className="text-xs text-muted-foreground mt-1">Enquiry to contact</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded">
              <div className="text-2xl font-bold text-purple-600">89%</div>
              <div className="text-sm text-purple-800">Conversion Rate</div>
              <div className="text-xs text-muted-foreground mt-1">Enquiry to client</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded">
              <div className="text-2xl font-bold text-orange-600">96%</div>
              <div className="text-sm text-orange-800">Documentation Score</div>
              <div className="text-xs text-muted-foreground mt-1">Completeness rate</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}