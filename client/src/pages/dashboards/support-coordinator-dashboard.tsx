import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { BrandedHeader } from "@/components/branded-header";
import { FileText, Users, Clock, CheckCircle, AlertTriangle, Calendar, BarChart3, UserPlus, Settings, MessageSquare, Phone, ClipboardCheck, Heart } from "lucide-react";
import { MetricCard } from "@/components/ui/metric-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { ProgressRing } from "@/components/ui/progress-ring";
import { Skeleton } from "@/components/ui/skeleton";

export default function SupportCoordinatorDashboard() {
  const { data: coordinatorMetrics, isLoading: metricsLoading } = useQuery({
    queryKey: ['/api/coordinator/metrics'],
    queryFn: async () => {
      const res = await fetch('/api/coordinator/metrics', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      return res.json();
    }
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <BrandedHeader 
          title="Care Coordination" 
          subtitle="Client care planning and service coordination" 
        />
        <div className="space-x-2">
          <Button variant="outline" data-testid="button-create-care-plan">
            <FileText className="h-4 w-4 mr-2" />
            Create Care Plan
          </Button>
          <Button variant="outline" data-testid="button-pending-approvals">
            <ClipboardCheck className="h-4 w-4 mr-2" />
            Pending Approvals
          </Button>
          <Button data-testid="button-coordinator-settings">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Care Coordination Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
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

      {/* Coordinator KPIs & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-coordinator-kpis">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5" />
              <span>Coordination KPIs</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm">Care Plan Success Rate</span>
                <span className="text-sm font-medium text-green-600">89%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Family Satisfaction</span>
                <span className="text-sm font-medium text-green-600">4.8/5</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Review Timeliness</span>
                <span className="text-sm font-medium text-green-600">94%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Response Time</span>
                <span className="text-sm font-medium text-amber-600">2.1hrs</span>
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
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-new-assessment">
                <ClipboardCheck className="w-5 h-5 mb-1" />
                <span className="text-xs">New Assessment</span>
              </Button>
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-family-meeting">
                <Users className="w-5 h-5 mb-1" />
                <span className="text-xs">Family Meeting</span>
              </Button>
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-review-plans">
                <FileText className="w-5 h-5 mb-1" />
                <span className="text-xs">Review Plans</span>
              </Button>
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-client-contact">
                <Phone className="w-5 h-5 mb-1" />
                <span className="text-xs">Client Contact</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Workflow Communications & Statistics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-workflow-communications">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MessageSquare className="h-5 w-5" />
              <span>Workflow Updates</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-3 bg-red-50 rounded border-l-4 border-red-500">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-red-800">Urgent Approval Needed</p>
                    <p className="text-xs text-red-600">Mrs. Sharma's care plan modification</p>
                  </div>
                  <Button variant="outline" size="sm" data-testid="button-approve-urgent">
                    <ClipboardCheck className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="p-3 bg-amber-50 rounded border-l-4 border-amber-500">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-amber-800">Family Feedback</p>
                    <p className="text-xs text-amber-600">New concerns raised about service quality</p>
                  </div>
                  <Button variant="outline" size="sm" data-testid="button-review-feedback">
                    <MessageSquare className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="p-3 bg-blue-50 rounded border-l-4 border-blue-500">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-blue-800">Care Team Update</p>
                    <p className="text-xs text-blue-600">Weekly coordination meeting scheduled</p>
                  </div>
                  <Button variant="outline" size="sm" data-testid="button-join-care-meeting">
                    <Calendar className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-care-plan-stats">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Heart className="h-5 w-5" />
              <span>Care Plan Statistics</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-green-50 rounded cursor-pointer hover:bg-green-100 transition-colors" data-testid="stat-goals-achieved">
                <div className="text-xl font-bold text-green-600">89%</div>
                <div className="text-sm text-green-800">Goals Achieved</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded cursor-pointer hover:bg-blue-100 transition-colors" data-testid="stat-on-time-reviews">
                <div className="text-xl font-bold text-blue-600">94%</div>
                <div className="text-sm text-blue-800">On-time Reviews</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded cursor-pointer hover:bg-purple-100 transition-colors" data-testid="stat-family-satisfaction">
                <div className="text-xl font-bold text-purple-600">4.8</div>
                <div className="text-sm text-purple-800">Family Satisfaction</div>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded cursor-pointer hover:bg-orange-100 transition-colors" data-testid="stat-response-time">
                <div className="text-xl font-bold text-orange-600">2.1</div>
                <div className="text-sm text-orange-800">Avg Response (hrs)</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}