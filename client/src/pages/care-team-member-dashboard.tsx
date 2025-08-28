import EnhancedCareTeamMemberDashboard from "./enhanced-care-team-member-dashboard";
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
  UserCheck, 
  MapPin, 
  Clock, 
  Clipboard, 
  AlertTriangle, 
  MessageSquare,
  Camera,
  Mic,
  Shield,
  CheckCircle,
  XCircle,
  Calendar,
  Home,
  Star,
  Activity,
  FileText,
  Phone,
  Upload,
  Award
} from "lucide-react";
import DemoVideoModal from "@/components/demo/DemoVideoModal";
import { CopyrightFooter } from "@/components/ui/copyright-footer";
import primacyLogo from "@/assets/primacy-logo-new.jpeg";

interface CareTeamMemberStats {
  todaySchedule: {
    assignedClients: number;
    scheduledVisits: number;
    completedVisits: number;
    currentLocation: string;
    nextVisit: {
      clientName: string;
      address: string;
      time: string;
      tasks: string[];
    } | null;
  };
  taskCompletion: {
    totalTasks: number;
    completedTasks: number;
    accuracyRate: number;
    flaggedIncidents: number;
  };
  attendanceTracking: {
    clockedInToday: boolean;
    totalHoursToday: number;
    clockInTime: string;
    locationAccuracy: number;
  };
  trainingCompliance: {
    certificationsValid: number;
    expiringWithin30Days: number;
    trainingHoursThisMonth: number;
    complianceRate: number;
  };
  clientFeedback: {
    averageRating: number;
    totalFeedback: number;
    positiveRatingPercentage: number;
    recentComments: string[];
  };
  kpiMetrics: {
    onTimeClockIn: number; // Target: ≥95%
    taskCompletionAccuracy: number; // Target: ≥98%
    incidentReporting30min: number; // Target: 100%
    certificationCompliance: number; // Target: 100%
    shiftCoverage: number; // Target: ≥98%
    documentationAccuracy: number; // Target: ≥97%
    clientFeedbackScore: number; // Target: ≥90%
  };
}

export default function CareTeamMemberDashboard() {
  return <EnhancedCareTeamMemberDashboard />;
}

function OldCareTeamMemberDashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [, setLocation] = useLocation();
  const [isRecording, setIsRecording] = useState(false);

  // Redirect if not Care Team Member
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
    
    if (user && user.role !== 'care_team_member') {
      toast({
        title: "Access Denied",
        description: "Only Care Team Members can access this dashboard.",
        variant: "destructive",
      });
      setLocation("/");
      return;
    }
  }, [isAuthenticated, isLoading, user, toast, setLocation]);

  const { data: careStats, isLoading: statsLoading } = useQuery<CareTeamMemberStats>({
    queryKey: ["/api/care-team-member/stats"],
    enabled: isAuthenticated && user?.role === 'care_team_member',
    refetchInterval: 60000, // Refresh every minute for real-time updates
  });

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-indigo-500"></div>
      </div>
    );
  }

  const handleClockIn = () => {
    // GPS-based clock-in functionality
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          toast({
            title: "Clocked In Successfully",
            description: `Location verified: ${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`,
          });
        },
        () => {
          toast({
            title: "Location Required",
            description: "Please enable location services to clock in.",
            variant: "destructive",
          });
        }
      );
    }
  };

  const handleIncidentReport = () => {
    toast({
      title: "Incident Report",
      description: "Opening incident reporting form...",
    });
    setLocation("/incidents/report");
  };

  const handleVoiceNote = () => {
    setIsRecording(!isRecording);
    if (!isRecording) {
      toast({
        title: "Voice Recording Started",
        description: "Recording case notes...",
      });
    } else {
      toast({
        title: "Voice Recording Saved",
        description: "Case notes have been saved successfully.",
      });
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50">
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
                  <UserCheck className="w-6 h-6 text-indigo-600" />
                  <h1 className="text-2xl font-bold text-gray-900">Care Team Dashboard</h1>
                </div>
                <p className="text-gray-600">Mobile Care Delivery & Client Support</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant={careStats?.attendanceTracking?.clockedInToday ? "default" : "destructive"} className="px-3 py-1">
                <Clock className="w-4 h-4 mr-2" />
                {careStats?.attendanceTracking?.clockedInToday ? 'Clocked In' : 'Not Clocked In'}
              </Badge>
              <DemoVideoModal role="care_team_member" />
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
        {/* Quick Actions Bar */}
        <Card className="mb-8 shadow-lg border-l-4 border-l-indigo-500">
          <CardContent className="p-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <Button 
                onClick={handleClockIn}
                className={`h-16 ${careStats?.attendanceTracking?.clockedInToday ? 'bg-green-600 hover:bg-green-700' : 'bg-indigo-600 hover:bg-indigo-700'}`}
                data-testid="button-clock-in"
              >
                <MapPin className="w-5 h-5 mr-2" />
                {careStats?.attendanceTracking?.clockedInToday ? 'Clock Out' : 'Clock In'}
              </Button>
              <Button 
                variant="outline" 
                onClick={handleIncidentReport}
                className="h-16 border-red-200 text-red-600 hover:bg-red-50"
                data-testid="button-incident-report"
              >
                <AlertTriangle className="w-5 h-5 mr-2" />
                Report Incident
              </Button>
              <Button 
                variant="outline" 
                onClick={handleVoiceNote}
                className={`h-16 ${isRecording ? 'border-red-200 text-red-600 bg-red-50' : 'border-blue-200 text-blue-600 hover:bg-blue-50'}`}
                data-testid="button-voice-notes"
              >
                <Mic className={`w-5 h-5 mr-2 ${isRecording ? 'animate-pulse' : ''}`} />
                {isRecording ? 'Recording...' : 'Voice Notes'}
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setLocation("/communication/team")}
                className="h-16 border-green-200 text-green-600 hover:bg-green-50"
                data-testid="button-team-chat"
              >
                <MessageSquare className="w-5 h-5 mr-2" />
                Team Chat
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Today's Schedule */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-600" />
                Today's Assigned Clients & Tasks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div className="p-3 bg-indigo-50 rounded-lg">
                    <p className="text-2xl font-bold text-indigo-600">{careStats?.todaySchedule?.assignedClients || 0}</p>
                    <p className="text-xs text-gray-600">Assigned Clients</p>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-lg">
                    <p className="text-2xl font-bold text-blue-600">{careStats?.todaySchedule?.scheduledVisits || 0}</p>
                    <p className="text-xs text-gray-600">Scheduled Visits</p>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg">
                    <p className="text-2xl font-bold text-green-600">{careStats?.todaySchedule?.completedVisits || 0}</p>
                    <p className="text-xs text-gray-600">Completed</p>
                  </div>
                </div>

                {/* Next Visit */}
                {careStats?.todaySchedule?.nextVisit && (
                  <div className="border rounded-lg p-4 bg-gradient-to-r from-blue-50 to-indigo-50">
                    <h4 className="font-semibold text-gray-900 mb-2">Next Visit</h4>
                    <div className="space-y-2">
                      <p className="font-medium text-indigo-900">{careStats.todaySchedule.nextVisit.clientName}</p>
                      <p className="text-sm text-gray-600 flex items-center">
                        <MapPin className="w-3 h-3 mr-1" />
                        {careStats.todaySchedule.nextVisit.address}
                      </p>
                      <p className="text-sm text-gray-600 flex items-center">
                        <Clock className="w-3 h-3 mr-1" />
                        {careStats.todaySchedule.nextVisit.time}
                      </p>
                      <div className="mt-3">
                        <p className="text-xs font-medium text-gray-700 mb-1">Tasks:</p>
                        <div className="flex flex-wrap gap-1">
                          {careStats.todaySchedule.nextVisit.tasks.map((task, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {task}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <Button className="w-full" onClick={() => setLocation("/schedule/mobile")} data-testid="button-view-full-schedule">
                  <Calendar className="w-4 h-4 mr-2" />
                  View Full Schedule
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clipboard className="w-5 h-5 text-green-600" />
                Task Completion & Performance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-sm font-medium">Completed Tasks</span>
                  </div>
                  <span className="text-lg font-bold text-green-600">
                    {careStats?.taskCompletion?.completedTasks || 0}/{careStats?.taskCompletion?.totalTasks || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Star className="w-5 h-5 text-blue-600" />
                    <span className="text-sm font-medium">Accuracy Rate</span>
                  </div>
                  <span className="text-lg font-bold text-blue-600">{careStats?.taskCompletion?.accuracyRate || 0}%</span>
                </div>
                <div className={`flex items-center justify-between p-3 rounded-lg ${(careStats?.taskCompletion?.flaggedIncidents || 0) > 0 ? 'bg-red-50' : 'bg-gray-50'}`}>
                  <div className="flex items-center gap-3">
                    <AlertTriangle className={`w-5 h-5 ${(careStats?.taskCompletion?.flaggedIncidents || 0) > 0 ? 'text-red-600' : 'text-gray-600'}`} />
                    <span className="text-sm font-medium">Flagged Incidents</span>
                  </div>
                  <span className={`text-lg font-bold ${(careStats?.taskCompletion?.flaggedIncidents || 0) > 0 ? 'text-red-600' : 'text-gray-600'}`}>
                    {careStats?.taskCompletion?.flaggedIncidents || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-purple-600" />
                    <span className="text-sm font-medium">Hours Today</span>
                  </div>
                  <span className="text-lg font-bold text-purple-600">{careStats?.attendanceTracking?.totalHoursToday || 0}h</span>
                </div>
              </div>
              <Button variant="outline" className="w-full mt-4" onClick={() => setLocation("/tasks/checklist")} data-testid="button-task-checklist">
                <Clipboard className="w-4 h-4 mr-2" />
                Task Checklist
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Training & Compliance */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-purple-600" />
                Training & Certification Status
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Award className="w-5 h-5 text-green-600" />
                    <span className="text-sm font-medium">Valid Certifications</span>
                  </div>
                  <span className="text-lg font-bold text-green-600">{careStats?.trainingCompliance?.certificationsValid || 0}</span>
                </div>
                <div className={`flex items-center justify-between p-3 rounded-lg ${(careStats?.trainingCompliance?.expiringWithin30Days || 0) > 0 ? 'bg-orange-50' : 'bg-gray-50'}`}>
                  <div className="flex items-center gap-3">
                    <Clock className={`w-5 h-5 ${(careStats?.trainingCompliance?.expiringWithin30Days || 0) > 0 ? 'text-orange-600' : 'text-gray-600'}`} />
                    <span className="text-sm font-medium">Expiring Within 30 Days</span>
                  </div>
                  <span className={`text-lg font-bold ${(careStats?.trainingCompliance?.expiringWithin30Days || 0) > 0 ? 'text-orange-600' : 'text-gray-600'}`}>
                    {careStats?.trainingCompliance?.expiringWithin30Days || 0}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Activity className="w-5 h-5 text-blue-600" />
                    <span className="text-sm font-medium">Training Hours (Month)</span>
                  </div>
                  <span className="text-lg font-bold text-blue-600">{careStats?.trainingCompliance?.trainingHoursThisMonth || 0}h</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-purple-600" />
                    <span className="text-sm font-medium">Compliance Rate</span>
                  </div>
                  <span className="text-lg font-bold text-purple-600">{careStats?.trainingCompliance?.complianceRate || 0}%</span>
                </div>
              </div>
              <div className="flex gap-3 mt-4">
                <Button variant="outline" className="flex-1" onClick={() => setLocation("/training/upload")} data-testid="button-upload-certificates">
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Certificates
                </Button>
                <Button variant="outline" onClick={() => setLocation("/training/courses")} data-testid="button-training-courses">
                  <Award className="w-4 h-4 mr-2" />
                  Training
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-600" />
                Client Feedback & Ratings
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="text-center p-4 bg-gradient-to-r from-yellow-50 to-orange-50 rounded-lg">
                  <div className="flex items-center justify-center gap-2 mb-2">
                    <Star className="w-6 h-6 text-yellow-500" />
                    <span className="text-3xl font-bold text-yellow-600">{careStats?.clientFeedback?.averageRating || 0}/5</span>
                  </div>
                  <p className="text-sm text-gray-600">Average Rating</p>
                  <p className="text-xs text-gray-500 mt-1">
                    Based on {careStats?.clientFeedback?.totalFeedback || 0} reviews
                  </p>
                </div>
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-green-600" />
                    <span className="text-sm font-medium">Positive Ratings</span>
                  </div>
                  <span className="text-lg font-bold text-green-600">{careStats?.clientFeedback?.positiveRatingPercentage || 0}%</span>
                </div>
                
                {/* Recent Comments */}
                <div className="space-y-2">
                  <h4 className="text-sm font-medium text-gray-700">Recent Comments:</h4>
                  {careStats?.clientFeedback?.recentComments?.map((comment, index) => (
                    <div key={index} className="p-2 bg-gray-50 rounded text-xs text-gray-600 italic">
                      "{comment}"
                    </div>
                  )) || (
                    <p className="text-xs text-gray-500 italic">No recent comments</p>
                  )}
                </div>
              </div>
              <Button variant="outline" className="w-full mt-4" onClick={() => setLocation("/feedback/view")} data-testid="button-view-all-feedback">
                <Star className="w-4 h-4 mr-2" />
                View All Feedback
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* KPI Performance Scorecard */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-600" />
              Individual Performance Scorecard
            </CardTitle>
            <CardDescription>Personal KPI metrics and performance targets</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="text-center p-4 border rounded-lg">
                <p className="text-sm font-medium text-gray-600">On-Time Clock-In</p>
                <p className={`text-2xl font-bold ${(careStats?.kpiMetrics?.onTimeClockIn || 0) >= 95 ? 'text-green-600' : 'text-red-600'}`}>
                  {careStats?.kpiMetrics?.onTimeClockIn || 0}%
                </p>
                <Badge className={`mt-2 ${(careStats?.kpiMetrics?.onTimeClockIn || 0) >= 95 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  Target: ≥95%
                </Badge>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-sm font-medium text-gray-600">Task Accuracy</p>
                <p className={`text-2xl font-bold ${(careStats?.kpiMetrics?.taskCompletionAccuracy || 0) >= 98 ? 'text-green-600' : 'text-red-600'}`}>
                  {careStats?.kpiMetrics?.taskCompletionAccuracy || 0}%
                </p>
                <Badge className={`mt-2 ${(careStats?.kpiMetrics?.taskCompletionAccuracy || 0) >= 98 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  Target: ≥98%
                </Badge>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-sm font-medium text-gray-600">Incident Reporting</p>
                <p className={`text-2xl font-bold ${(careStats?.kpiMetrics?.incidentReporting30min || 0) >= 100 ? 'text-green-600' : 'text-red-600'}`}>
                  {careStats?.kpiMetrics?.incidentReporting30min || 0}%
                </p>
                <Badge className={`mt-2 ${(careStats?.kpiMetrics?.incidentReporting30min || 0) >= 100 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  Target: 100%
                </Badge>
              </div>
              <div className="text-center p-4 border rounded-lg">
                <p className="text-sm font-medium text-gray-600">Client Feedback</p>
                <p className={`text-2xl font-bold ${(careStats?.kpiMetrics?.clientFeedbackScore || 0) >= 90 ? 'text-green-600' : 'text-red-600'}`}>
                  {careStats?.kpiMetrics?.clientFeedbackScore || 0}%
                </p>
                <Badge className={`mt-2 ${(careStats?.kpiMetrics?.clientFeedbackScore || 0) >= 90 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                  Target: ≥90%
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