import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { BrandedHeader } from "@/components/branded-header";
import { UserPlus, Calendar, Clock, CheckCircle, Phone, FileText, BarChart3, Settings, MessageSquare, Search, CalendarPlus, AlertCircle, Users } from "lucide-react";
import { MetricCard } from "@/components/ui/metric-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { ProgressRing } from "@/components/ui/progress-ring";
import { Skeleton } from "@/components/ui/skeleton";

export default function AdminDashboard() {
  const { data: adminMetrics, isLoading: metricsLoading } = useQuery({
    queryKey: ['/api/admin/metrics'],
    queryFn: async () => {
      const res = await fetch('/api/admin/metrics', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      return res.json();
    }
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <BrandedHeader 
          title="Administration" 
          subtitle="Client management and operational oversight" 
        />
        <div className="space-x-2">
          <Button variant="outline" data-testid="button-client-search">
            <Search className="h-4 w-4 mr-2" />
            Client Search
          </Button>
          <Button variant="outline" data-testid="button-schedule-appointment">
            <CalendarPlus className="h-4 w-4 mr-2" />
            Schedule Appointment
          </Button>
          <Button data-testid="button-admin-settings">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Admin Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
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

      {/* Admin KPIs & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-admin-kpis">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5" />
              <span>Administrative KPIs</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm">Processing Accuracy</span>
                <span className="text-sm font-medium text-green-600">94%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Conversion Rate</span>
                <span className="text-sm font-medium text-green-600">89%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Documentation Score</span>
                <span className="text-sm font-medium text-green-600">96%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Response Time</span>
                <span className="text-sm font-medium text-amber-600">2.3hrs</span>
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
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-process-documents">
                <FileText className="w-5 h-5 mb-1" />
                <span className="text-xs">Process Documents</span>
              </Button>
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-verify-insurance">
                <CheckCircle className="w-5 h-5 mb-1" />
                <span className="text-xs">Verify Insurance</span>
              </Button>
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-follow-up-call">
                <Phone className="w-5 h-5 mb-1" />
                <span className="text-xs">Follow-up Call</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Communications & Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-admin-communications">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MessageSquare className="h-5 w-5" />
              <span>Administrative Updates</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-3 bg-red-50 rounded border-l-4 border-red-500">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-red-800">Urgent: Documentation Overdue</p>
                    <p className="text-xs text-red-600">3 client assessments need immediate completion</p>
                  </div>
                  <Button variant="outline" size="sm" data-testid="button-process-urgent-docs">
                    <FileText className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="p-3 bg-amber-50 rounded border-l-4 border-amber-500">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-amber-800">Insurance Verification</p>
                    <p className="text-xs text-amber-600">5 pending verifications need follow-up</p>
                  </div>
                  <Button variant="outline" size="sm" data-testid="button-verify-insurance-urgent">
                    <CheckCircle className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="p-3 bg-blue-50 rounded border-l-4 border-blue-500">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-blue-800">Client Feedback</p>
                    <p className="text-xs text-blue-600">New testimonials and service reviews</p>
                  </div>
                  <Button variant="outline" size="sm" data-testid="button-review-feedback">
                    <MessageSquare className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-performance-metrics">
          <CardHeader>
            <CardTitle>Performance Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-green-50 rounded cursor-pointer hover:bg-green-100 transition-colors" data-testid="stat-processing-accuracy">
                <div className="text-xl font-bold text-green-600">94%</div>
                <div className="text-sm text-green-800">Processing Accuracy</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded cursor-pointer hover:bg-blue-100 transition-colors" data-testid="stat-response-time">
                <div className="text-xl font-bold text-blue-600">2.3h</div>
                <div className="text-sm text-blue-800">Response Time</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded cursor-pointer hover:bg-purple-100 transition-colors" data-testid="stat-conversion-rate">
                <div className="text-xl font-bold text-purple-600">89%</div>
                <div className="text-sm text-purple-800">Conversion Rate</div>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded cursor-pointer hover:bg-orange-100 transition-colors" data-testid="stat-documentation-score">
                <div className="text-xl font-bold text-orange-600">96%</div>
                <div className="text-sm text-orange-800">Documentation Score</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}