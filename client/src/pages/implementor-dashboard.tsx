import EnhancedImplementorDashboard from "./enhanced-implementor-dashboard";
import { useEffect, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { 
  Briefcase, 
  Calendar, 
  MapPin, 
  User, 
  FileText, 
  Clock, 
  AlertTriangle, 
  CheckCircle,
  Star,
  TrendingUp,
  Home,
  Clipboard,
  MessageSquare,
  Phone,
  Activity,
  Target,
  BarChart3
} from "lucide-react";
import DemoVideoModal from "@/components/demo/DemoVideoModal";
import { CopyrightFooter } from "@/components/ui/copyright-footer";
import primacyLogo from "@/assets/primacy-logo-new.jpeg";

interface ImplementorStats {
  scheduledAssessments: {
    today: number;
    thisWeek: number;
    overdue: number;
    nextUpcoming: {
      clientName: string;
      time: string;
      location: string;
      type: string;
    }[];
  };
  assessmentQuality: {
    averageScore: number;
    completenessRate: number;
    accuracyRate: number;
    totalCompleted: number;
  };
  carePlanGeneration: {
    pendingPlans: number;
    generatedThisMonth: number;
    averageTimeToCreate: number;
    approvalRate: number;
  };
  followUpTracking: {
    dueToday: number;
    overdue: number;
    scheduledThisWeek: number;
    completionRate: number;
  };
  clientEngagement: {
    activeCaseload: number;
    satisfactionScore: number;
    familyEngagementRate: number;
    escalatedIssues: number;
  };
  kpiMetrics: {
    assessmentCompletion48h: number; // Target: 100%
    carePlanCreation1day: number; // Target: 100%
    assessmentAccuracy: number; // Target: ≥98%
    clientSatisfaction: number; // Target: ≥85%
    followUpOnSchedule: number; // Target: 100%
    escalationResolution2days: number; // Target: 100%
  };
}

export default function ImplementorDashboard() {
  return <EnhancedImplementorDashboard />;
}

function OldImplementorDashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [, setLocation] = useLocation();

  // Redirect if not Implementor
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
    
    if (user && user.role !== 'implementor') {
      toast({
        title: "Access Denied",
        description: "Only Implementors can access this dashboard.",
        variant: "destructive",
      });
      setLocation("/");
      return;
    }
  }, [isAuthenticated, isLoading, user, toast, setLocation]);

  const { data: implStats, isLoading: statsLoading } = useQuery<ImplementorStats>({
    queryKey: ["/api/implementor/stats"],
    enabled: isAuthenticated && user?.role === 'implementor',
  });

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-green-500"></div>
      </div>
    );
  }

  const getKPIColor = (value: number, target: number) => {
    if (value >= target) return 'text-green-600 bg-green-100';
    if (value >= target * 0.8) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 via-white to-teal-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center gap-4">
              <img 
                src={primacyLogo} 
                alt="Primacy In-Home Care" 
                className="h-16 w-auto"
              />
              <div className="border-l border-gray-300 pl-4">
                <div className="flex items-center gap-2">
                  <Briefcase className="w-6 h-6 text-green-600" />
                  <h1 className="text-2xl font-bold text-gray-900">Implementor Dashboard</h1>
                </div>
                <p className="text-gray-600">In-Home Assessments & Care Coordination</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="px-3 py-1">
                <Target className="w-4 h-4 mr-2" />
                Active Caseload: {implStats?.clientEngagement?.activeCaseload || 0}
              </Badge>
              <DemoVideoModal role="implementor" />
              <Button 
                variant="outline" 
                onClick={() => window.location.href = "/api/logout"}
                data-testid="button-logout"
              >
                Logout
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Today's Schedule Overview */}
        <Card className="mb-8 shadow-lg border-l-4 border-l-green-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-green-600" />
              Today's Scheduled Assessments & Home Visits
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div className="text-center p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-lg">
                <p className="text-sm font-medium text-gray-600">Scheduled Today</p>
                <p className="text-3xl font-bold text-green-600">{implStats?.scheduledAssessments?.today || 0}</p>
                <p className="text-xs text-gray-500">Home Visits</p>
              </div>
              <div className="text-center p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg">
                <p className="text-sm font-medium text-gray-600">This Week</p>
                <p className="text-3xl font-bold text-blue-600">{implStats?.scheduledAssessments?.thisWeek || 0}</p>
                <p className="text-xs text-gray-500">Planned Assessments</p>
              </div>
              <div className={`text-center p-4 rounded-lg ${(implStats?.scheduledAssessments?.overdue || 0) > 0 ? 'bg-gradient-to-r from-red-50 to-red-100' : 'bg-gradient-to-r from-gray-50 to-gray-100'}`}>
                <p className="text-sm font-medium text-gray-600">Overdue</p>
                <p className={`text-3xl font-bold ${(implStats?.scheduledAssessments?.overdue || 0) > 0 ? 'text-red-600' : 'text-gray-600'}`}>
                  {implStats?.scheduledAssessments?.overdue || 0}
                </p>
                <p className="text-xs text-gray-500">Require Attention</p>
              </div>
            </div>
            
            {/* Next Upcoming Visits */}
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-900">Next Upcoming Visits</h4>
              {implStats?.scheduledAssessments?.nextUpcoming?.map((visit, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-white border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Home className="w-5 h-5 text-green-600" />
                    <div>
                      <p className="font-medium text-gray-900">{visit.clientName}</p>
                      <p className="text-sm text-gray-600 flex items-center gap-2">
                        <MapPin className="w-3 h-3" />
                        {visit.location}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">{visit.time}</p>
                    <Badge variant="outline">{visit.type}</Badge>
                  </div>
                </div>
              )) || (
                <div className="text-center py-4 text-gray-500">
                  <Calendar className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                  <p>No upcoming visits scheduled</p>
                </div>
              )}
            </div>
            
            <div className="flex gap-4 mt-6">
              <Button className="flex-1" onClick={() => setLocation("/assessments/schedule")} data-testid="button-schedule-assessments">
                <Calendar className="w-4 h-4 mr-2" />
                Schedule Assessments
              </Button>
              <Button variant="outline" onClick={() => setLocation("/assessments/mobile")} data-testid="button-mobile-access">
                <Home className="w-4 h-4 mr-2" />
                Mobile Assessment Tools
              </Button>
              <Button variant="outline" onClick={() => setLocation("/shift-calendar")} data-testid="button-shift-calendar">
                <Calendar className="w-4 h-4 mr-2" />
                Shift Calendar
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Assessment Quality & Care Planning */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clipboard className="w-5 h-5 text-blue-600" />
                Assessment Quality Tracker
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Star className="w-5 h-5 text-blue-600" />
                    <span className="text-sm font-medium">Average Quality Score</span>
                  </div>
                  <span className="text-lg font-bold text-blue-600">{implStats?.assessmentQuality?.averageScore || 0}/5</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-sm font-medium">Completeness Rate</span>
                  </div>
                  <span className="text-lg font-bold text-green-600">{implStats?.assessmentQuality?.completenessRate || 0}%</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Target className="w-5 h-5 text-purple-600" />
                    <span className="text-sm font-medium">Accuracy Rate</span>
                  </div>
                  <span className="text-lg font-bold text-purple-600">{implStats?.assessmentQuality?.accuracyRate || 0}%</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Activity className="w-5 h-5 text-orange-600" />
                    <span className="text-sm font-medium">Total Completed</span>
                  </div>
                  <span className="text-lg font-bold text-orange-600">{implStats?.assessmentQuality?.totalCompleted || 0}</span>
                </div>
              </div>
              <Button variant="outline" className="w-full mt-4" onClick={() => setLocation("/assessments/quality-review")} data-testid="button-quality-review">
                <BarChart3 className="w-4 h-4 mr-2" />
                Review Assessment Quality
              </Button>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-green-600" />
                Care Plan Generation Queue
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-orange-600" />
                    <span className="text-sm font-medium">Pending Plans</span>
                  </div>
                  <span className="text-lg font-bold text-orange-600">{implStats?.carePlanGeneration?.pendingPlans || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-sm font-medium">Generated This Month</span>
                  </div>
                  <span className="text-lg font-bold text-green-600">{implStats?.carePlanGeneration?.generatedThisMonth || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <TrendingUp className="w-5 h-5 text-blue-600" />
                    <span className="text-sm font-medium">Avg Time to Create</span>
                  </div>
                  <span className="text-lg font-bold text-blue-600">{implStats?.carePlanGeneration?.averageTimeToCreate || 0}h</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Star className="w-5 h-5 text-purple-600" />
                    <span className="text-sm font-medium">Approval Rate</span>
                  </div>
                  <span className="text-lg font-bold text-purple-600">{implStats?.carePlanGeneration?.approvalRate || 0}%</span>
                </div>
              </div>
              <Button variant="outline" className="w-full mt-4" onClick={() => setLocation("/care-plans/create")} data-testid="button-create-care-plan">
                <FileText className="w-4 h-4 mr-2" />
                Create Care Plans
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Follow-up & Client Engagement */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-purple-600" />
                Follow-Up Reviews & Plan Updates
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                    <span className="text-sm font-medium">Due Today</span>
                  </div>
                  <span className="text-lg font-bold text-red-600">{implStats?.followUpTracking?.dueToday || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-orange-600" />
                    <span className="text-sm font-medium">Overdue</span>
                  </div>
                  <span className="text-lg font-bold text-orange-600">{implStats?.followUpTracking?.overdue || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-blue-600" />
                    <span className="text-sm font-medium">Scheduled This Week</span>
                  </div>
                  <span className="text-lg font-bold text-blue-600">{implStats?.followUpTracking?.scheduledThisWeek || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-sm font-medium">Completion Rate</span>
                  </div>
                  <span className="text-lg font-bold text-green-600">{implStats?.followUpTracking?.completionRate || 0}%</span>
                </div>
              </div>
              <Button variant="outline" className="w-full mt-4" onClick={() => setLocation("/follow-ups/schedule")} data-testid="button-schedule-followups">
                <Calendar className="w-4 h-4 mr-2" />
                Schedule Follow-ups
              </Button>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <User className="w-5 h-5 text-teal-600" />
                Client Engagement & Satisfaction
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-teal-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Target className="w-5 h-5 text-teal-600" />
                    <span className="text-sm font-medium">Active Caseload</span>
                  </div>
                  <span className="text-lg font-bold text-teal-600">{implStats?.clientEngagement?.activeCaseload || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Star className="w-5 h-5 text-green-600" />
                    <span className="text-sm font-medium">Satisfaction Score</span>
                  </div>
                  <span className="text-lg font-bold text-green-600">{implStats?.clientEngagement?.satisfactionScore || 0}%</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <MessageSquare className="w-5 h-5 text-blue-600" />
                    <span className="text-sm font-medium">Family Engagement</span>
                  </div>
                  <span className="text-lg font-bold text-blue-600">{implStats?.clientEngagement?.familyEngagementRate || 0}%</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-red-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <AlertTriangle className="w-5 h-5 text-red-600" />
                    <span className="text-sm font-medium">Escalated Issues</span>
                  </div>
                  <span className="text-lg font-bold text-red-600">{implStats?.clientEngagement?.escalatedIssues || 0}</span>
                </div>
              </div>
              <div className="flex gap-3 mt-4">
                <Button variant="outline" className="flex-1" onClick={() => setLocation("/clients/communication")} data-testid="button-client-communication">
                  <MessageSquare className="w-4 h-4 mr-2" />
                  Client Chat
                </Button>
                <Button variant="outline" onClick={() => setLocation("/escalations")} data-testid="button-manage-escalations">
                  <AlertTriangle className="w-4 h-4 mr-2" />
                  Escalations
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Implementor KPI Performance */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-green-600" />
              Performance KPI Scorecard
            </CardTitle>
            <CardDescription>Individual performance metrics against target goals</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <div className="text-center p-4 border rounded-lg">
                <p className="text-sm font-medium text-gray-600">Assessment Completion (48h)</p>
                <p className={`text-2xl font-bold ${getKPIColor(implStats?.kpiMetrics?.assessmentCompletion48h || 0, 100).split(' ')[0]}`}>
                  {implStats?.kpiMetrics?.assessmentCompletion48h || 0}%
                </p>
                <Badge className={`mt-2 ${getKPIColor(implStats?.kpiMetrics?.assessmentCompletion48h || 0, 100)}`}>
                  Target: 100%
                </Badge>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-sm font-medium text-gray-600">Care Plan Creation (1 day)</p>
                <p className={`text-2xl font-bold ${getKPIColor(implStats?.kpiMetrics?.carePlanCreation1day || 0, 100).split(' ')[0]}`}>
                  {implStats?.kpiMetrics?.carePlanCreation1day || 0}%
                </p>
                <Badge className={`mt-2 ${getKPIColor(implStats?.kpiMetrics?.carePlanCreation1day || 0, 100)}`}>
                  Target: 100%
                </Badge>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-sm font-medium text-gray-600">Assessment Accuracy</p>
                <p className={`text-2xl font-bold ${getKPIColor(implStats?.kpiMetrics?.assessmentAccuracy || 0, 98).split(' ')[0]}`}>
                  {implStats?.kpiMetrics?.assessmentAccuracy || 0}%
                </p>
                <Badge className={`mt-2 ${getKPIColor(implStats?.kpiMetrics?.assessmentAccuracy || 0, 98)}`}>
                  Target: ≥98%
                </Badge>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-sm font-medium text-gray-600">Client Satisfaction</p>
                <p className={`text-2xl font-bold ${getKPIColor(implStats?.kpiMetrics?.clientSatisfaction || 0, 85).split(' ')[0]}`}>
                  {implStats?.kpiMetrics?.clientSatisfaction || 0}%
                </p>
                <Badge className={`mt-2 ${getKPIColor(implStats?.kpiMetrics?.clientSatisfaction || 0, 85)}`}>
                  Target: ≥85%
                </Badge>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-sm font-medium text-gray-600">Follow-up On Schedule</p>
                <p className={`text-2xl font-bold ${getKPIColor(implStats?.kpiMetrics?.followUpOnSchedule || 0, 100).split(' ')[0]}`}>
                  {implStats?.kpiMetrics?.followUpOnSchedule || 0}%
                </p>
                <Badge className={`mt-2 ${getKPIColor(implStats?.kpiMetrics?.followUpOnSchedule || 0, 100)}`}>
                  Target: 100%
                </Badge>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-sm font-medium text-gray-600">Escalation Resolution (2 days)</p>
                <p className={`text-2xl font-bold ${getKPIColor(implStats?.kpiMetrics?.escalationResolution2days || 0, 100).split(' ')[0]}`}>
                  {implStats?.kpiMetrics?.escalationResolution2days || 0}%
                </p>
                <Badge className={`mt-2 ${getKPIColor(implStats?.kpiMetrics?.escalationResolution2days || 0, 100)}`}>
                  Target: 100%
                </Badge>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <CopyrightFooter />
      </main>
    </div>
  );
}