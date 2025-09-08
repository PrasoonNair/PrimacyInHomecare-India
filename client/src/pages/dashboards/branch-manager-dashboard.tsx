import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { BrandedHeader } from "@/components/branded-header";
import { Users, Calendar, CheckCircle, Clock, AlertCircle, UserCheck, BarChart3, UserPlus, Settings, MessageSquare, Phone, FileText, ClipboardList } from "lucide-react";
import { MetricCard } from "@/components/ui/metric-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { ProgressRing } from "@/components/ui/progress-ring";
import { Skeleton } from "@/components/ui/skeleton";

export default function BranchManagerDashboard() {
  const { data: todaysRosters } = useQuery({
    queryKey: ['/api/rosters/today'],
    queryFn: async () => {
      const res = await fetch('/api/rosters/today', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      return res.json();
    }
  });

  const { data: branchMetrics, isLoading: branchMetricsLoading } = useQuery({
    queryKey: ['/api/branch/metrics'],
    queryFn: async () => {
      const res = await fetch('/api/branch/metrics', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      return res.json();
    }
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <BrandedHeader 
          title="Branch Operations" 
          subtitle="Andheri West Branch - Local client management" 
        />
        <div className="space-x-2">
          <Button variant="outline" data-testid="button-client-roster">
            <ClipboardList className="h-4 w-4 mr-2" />
            Client Roster
          </Button>
          <Button variant="outline" data-testid="button-staff-schedule">
            <Calendar className="h-4 w-4 mr-2" />
            Staff Schedule
          </Button>
          <Button data-testid="button-branch-settings">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Branch Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        <Card data-testid="card-active-clients">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Clients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">68</div>
            <p className="text-xs text-muted-foreground">+3 this week</p>
          </CardContent>
        </Card>

        <Card data-testid="card-todays-visits">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Visits</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">18</div>
            <p className="text-xs text-muted-foreground">16 completed, 2 pending</p>
          </CardContent>
        </Card>

        <Card data-testid="card-staff-on-duty">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Staff on Duty</CardTitle>
            <UserCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">2 nurses, 6 carers, 4 admin</p>
          </CardContent>
        </Card>

        <Card data-testid="card-pending-tasks">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Tasks</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">7</div>
            <p className="text-xs text-muted-foreground">3 urgent, 4 routine</p>
          </CardContent>
        </Card>
      </div>

      {/* Today's Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-todays-schedule">
          <CardHeader>
            <CardTitle>Today's Schedule</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-green-50 rounded border-l-4 border-green-500">
                <div>
                  <p className="text-sm font-medium">Mrs. Sharma - Physiotherapy</p>
                  <p className="text-xs text-muted-foreground">9:00 AM - Completed</p>
                </div>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </div>
              <div className="flex justify-between items-center p-3 bg-green-50 rounded border-l-4 border-green-500">
                <div>
                  <p className="text-sm font-medium">Mr. Patel - Nursing Care</p>
                  <p className="text-xs text-muted-foreground">11:30 AM - Completed</p>
                </div>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </div>
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded border-l-4 border-blue-500">
                <div>
                  <p className="text-sm font-medium">Mrs. Khan - Personal Care</p>
                  <p className="text-xs text-muted-foreground">2:00 PM - In Progress</p>
                </div>
                <Clock className="h-4 w-4 text-blue-500" />
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded border-l-4 border-gray-500">
                <div>
                  <p className="text-sm font-medium">Mr. Singh - Medication</p>
                  <p className="text-xs text-muted-foreground">4:30 PM - Scheduled</p>
                </div>
                <Clock className="h-4 w-4 text-gray-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-staff-status">
          <CardHeader>
            <CardTitle>Staff Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-2 bg-green-50 rounded">
                <span className="text-sm">Priya Sharma (Nurse)</span>
                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">Available</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                <span className="text-sm">Rajesh Kumar (Carer)</span>
                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">On Visit</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                <span className="text-sm">Sunita Rao (Carer)</span>
                <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">On Visit</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-amber-50 rounded">
                <span className="text-sm">Dr. Mehta (Consultant)</span>
                <span className="text-xs bg-amber-100 text-amber-800 px-2 py-1 rounded">Break</span>
              </div>
              <div className="flex justify-between items-center p-2 bg-red-50 rounded">
                <span className="text-sm">Neha Gupta (Carer)</span>
                <span className="text-xs bg-red-100 text-red-800 px-2 py-1 rounded">Sick Leave</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Branch KPIs & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-branch-kpis">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5" />
              <span>Branch KPIs</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm">Service Quality Score</span>
                <span className="text-sm font-medium text-green-600">96%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Client Retention Rate</span>
                <span className="text-sm font-medium text-green-600">98%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Staff Productivity</span>
                <span className="text-sm font-medium text-green-600">94%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">On-time Delivery</span>
                <span className="text-sm font-medium text-amber-600">92%</span>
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
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-add-client">
                <UserPlus className="w-5 h-5 mb-1" />
                <span className="text-xs">Add Client</span>
              </Button>
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-schedule-visit">
                <Calendar className="w-5 h-5 mb-1" />
                <span className="text-xs">Schedule Visit</span>
              </Button>
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-staff-report">
                <FileText className="w-5 h-5 mb-1" />
                <span className="text-xs">Staff Report</span>
              </Button>
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-emergency-contact">
                <Phone className="w-5 h-5 mb-1" />
                <span className="text-xs">Emergency Contact</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Communications & Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-branch-communications">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MessageSquare className="h-5 w-5" />
              <span>Branch Communications</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-3 bg-red-50 rounded border-l-4 border-red-500">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-red-800">Urgent: Staff Cover Needed</p>
                    <p className="text-xs text-red-600">Neha on sick leave, need carer for evening shift</p>
                  </div>
                  <Button variant="outline" size="sm" data-testid="button-find-cover">
                    <Phone className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="p-3 bg-amber-50 rounded border-l-4 border-amber-500">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-amber-800">Documentation Update</p>
                    <p className="text-xs text-amber-600">3 care plans need review by end of week</p>
                  </div>
                  <Button variant="outline" size="sm" data-testid="button-review-plans">
                    <FileText className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="p-3 bg-blue-50 rounded border-l-4 border-blue-500">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-blue-800">Team Meeting</p>
                    <p className="text-xs text-blue-600">Weekly team meeting tomorrow at 10 AM</p>
                  </div>
                  <Button variant="outline" size="sm" data-testid="button-join-team-meeting">
                    <MessageSquare className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-branch-performance">
          <CardHeader>
            <CardTitle>Performance Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-sm mb-2">This Week</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Visits Completed</span>
                    <span className="text-green-600">124/128</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>On-time Rate</span>
                    <span className="text-green-600">94%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Client Satisfaction</span>
                    <span className="text-green-600">4.8/5</span>
                  </div>
                </div>
              </div>
              <div>
                <h4 className="font-medium text-sm mb-2">Staff Performance</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Attendance Rate</span>
                    <span className="text-green-600">97%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Training Current</span>
                    <span className="text-green-600">92%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Performance Score</span>
                    <span className="text-green-600">4.6/5</span>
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