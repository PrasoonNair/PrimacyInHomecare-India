import EnhancedClientDashboard from "./enhanced-client-dashboard";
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
  User, 
  Calendar, 
  Heart, 
  Users, 
  FileText, 
  Clock, 
  Star, 
  CheckCircle,
  MessageSquare,
  Phone,
  Settings,
  Eye,
  Shield,
  Bell,
  Home,
  Activity,
  Clipboard,
  Upload
} from "lucide-react";
import DemoVideoModal from "@/components/demo/DemoVideoModal";
import { CopyrightFooter } from "@/components/ui/copyright-footer";
import primacyLogo from "@/assets/primacy-logo-new.jpeg";

interface ClientStats {
  careSchedule: {
    upcomingVisits: {
      date: string;
      time: string;
      caregiverName: string;
      serviceType: string;
      duration: string;
    }[];
    lastVisit: {
      date: string;
      caregiver: string;
      rating: number;
      notes: string;
    } | null;
    thisWeekVisits: number;
    missedVisits: number;
  };
  careTeam: {
    primaryCaregiver: {
      name: string;
      role: string;
      contact: string;
      rating: number;
    };
    supportStaff: {
      name: string;
      role: string;
      contact: string;
    }[];
    implementor: {
      name: string;
      contact: string;
      nextReview: string;
    };
  };
  serviceAgreements: {
    active: {
      packageName: string;
      startDate: string;
      nextReview: string;
      status: string;
    }[];
    pendingApproval: number;
    documentsToSign: number;
  };
  healthProgress: {
    careGoals: {
      goal: string;
      progress: number;
      status: 'on-track' | 'behind' | 'achieved';
    }[];
    milestones: {
      title: string;
      achieved: boolean;
      date: string;
    }[];
  };
  familyAccess: {
    sharedMembers: number;
    lastActivity: string;
    pendingInvites: number;
  };
  engagement: {
    weeklyLogins: number;
    feedbackSubmitted: number;
    documentsApproved: number;
    utilizedCareHours: number;
    allocatedCareHours: number;
  };
}

export default function ClientDashboard() {
  return <EnhancedClientDashboard />;
}

function OldClientDashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [, setLocation] = useLocation();

  // Redirect if not Client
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
    
    if (user && user.role !== 'client') {
      toast({
        title: "Access Denied",
        description: "Only Clients can access this dashboard.",
        variant: "destructive",
      });
      setLocation("/");
      return;
    }
  }, [isAuthenticated, isLoading, user, toast, setLocation]);

  const { data: clientStats, isLoading: statsLoading } = useQuery<ClientStats>({
    queryKey: ["/api/client/stats"],
    enabled: isAuthenticated && user?.role === 'client',
  });

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-orange-500"></div>
      </div>
    );
  }

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'text-green-600 bg-green-100';
    if (progress >= 50) return 'text-yellow-600 bg-yellow-100';
    return 'text-red-600 bg-red-100';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'on-track': return 'bg-green-100 text-green-800';
      case 'achieved': return 'bg-blue-100 text-blue-800';
      case 'behind': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50">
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
                  <User className="w-6 h-6 text-orange-600" />
                  <h1 className="text-2xl font-bold text-gray-900">My Care Dashboard</h1>
                </div>
                <p className="text-gray-600">Personal Care Management & Health Tracking</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="px-3 py-1">
                <Heart className="w-4 h-4 mr-2" />
                Care Package Active
              </Badge>
              <DemoVideoModal role="client" />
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
        {/* Care Schedule Overview */}
        <Card className="mb-8 shadow-lg border-l-4 border-l-orange-500">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-orange-600" />
              My Care Schedule & Upcoming Visits
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
              <div className="text-center p-4 bg-gradient-to-r from-orange-50 to-orange-100 rounded-lg">
                <p className="text-2xl font-bold text-orange-600">{clientStats?.careSchedule?.thisWeekVisits || 0}</p>
                <p className="text-sm text-gray-600">This Week's Visits</p>
              </div>
              <div className="text-center p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-lg">
                <p className="text-2xl font-bold text-green-600">{clientStats?.careSchedule?.upcomingVisits?.length || 0}</p>
                <p className="text-sm text-gray-600">Upcoming Visits</p>
              </div>
              <div className="text-center p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg">
                <p className="text-2xl font-bold text-blue-600">
                  {Math.round((clientStats?.engagement?.utilizedCareHours || 0) / (clientStats?.engagement?.allocatedCareHours || 1) * 100)}%
                </p>
                <p className="text-sm text-gray-600">Care Hours Used</p>
              </div>
              <div className={`text-center p-4 rounded-lg ${(clientStats?.careSchedule?.missedVisits || 0) > 0 ? 'bg-gradient-to-r from-red-50 to-red-100' : 'bg-gradient-to-r from-gray-50 to-gray-100'}`}>
                <p className={`text-2xl font-bold ${(clientStats?.careSchedule?.missedVisits || 0) > 0 ? 'text-red-600' : 'text-gray-600'}`}>
                  {clientStats?.careSchedule?.missedVisits || 0}
                </p>
                <p className="text-sm text-gray-600">Missed Visits</p>
              </div>
            </div>

            {/* Upcoming Visits */}
            <div className="space-y-3">
              <h4 className="font-semibold text-gray-900">Next Scheduled Visits</h4>
              {clientStats?.careSchedule?.upcomingVisits?.map((visit, index) => (
                <div key={index} className="flex items-center justify-between p-4 bg-white border rounded-lg">
                  <div className="flex items-center gap-4">
                    <div className="p-2 bg-orange-100 rounded-lg">
                      <Home className="w-5 h-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{visit.serviceType}</p>
                      <p className="text-sm text-gray-600">with {visit.caregiverName}</p>
                      <p className="text-xs text-gray-500">Duration: {visit.duration}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-gray-900">{visit.date}</p>
                    <p className="text-sm text-orange-600">{visit.time}</p>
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
              <Button className="flex-1" onClick={() => setLocation("/schedule/view")} data-testid="button-view-full-schedule">
                <Calendar className="w-4 h-4 mr-2" />
                View Full Schedule
              </Button>
              <Button variant="outline" onClick={() => setLocation("/visits/reschedule")} data-testid="button-reschedule-visit">
                <Clock className="w-4 h-4 mr-2" />
                Reschedule Visit
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Care Team & Service Agreements */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-blue-600" />
                My Care Team
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Primary Caregiver */}
                <div className="p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-semibold text-blue-900">Primary Caregiver</h4>
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-yellow-500" />
                      <span className="text-sm text-gray-600">{clientStats?.careTeam?.primaryCaregiver?.rating || 0}/5</span>
                    </div>
                  </div>
                  <p className="font-medium text-gray-900">{clientStats?.careTeam?.primaryCaregiver?.name || 'Not assigned'}</p>
                  <p className="text-sm text-gray-600">{clientStats?.careTeam?.primaryCaregiver?.role || ''}</p>
                  <Button variant="outline" size="sm" className="mt-2" onClick={() => setLocation("/team/contact")} data-testid="button-contact-caregiver">
                    <Phone className="w-3 h-3 mr-1" />
                    Contact
                  </Button>
                </div>

                {/* Support Staff */}
                <div>
                  <h4 className="font-semibold text-gray-900 mb-2">Support Staff</h4>
                  <div className="space-y-2">
                    {clientStats?.careTeam?.supportStaff?.map((staff, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="font-medium text-gray-900">{staff.name}</p>
                          <p className="text-sm text-gray-600">{staff.role}</p>
                        </div>
                        <Button variant="ghost" size="sm" onClick={() => setLocation(`/team/contact/${staff.name}`)} data-testid={`button-contact-${staff.name}`}>
                          <MessageSquare className="w-3 h-3" />
                        </Button>
                      </div>
                    )) || (
                      <p className="text-sm text-gray-500 italic">No support staff assigned</p>
                    )}
                  </div>
                </div>

                {/* Implementor */}
                <div className="p-4 bg-green-50 rounded-lg">
                  <h4 className="font-semibold text-green-900 mb-2">Care Coordinator</h4>
                  <p className="font-medium text-gray-900">{clientStats?.careTeam?.implementor?.name || 'Not assigned'}</p>
                  <p className="text-sm text-gray-600">Next Review: {clientStats?.careTeam?.implementor?.nextReview || 'Not scheduled'}</p>
                  <Button variant="outline" size="sm" className="mt-2" onClick={() => setLocation("/coordinator/contact")} data-testid="button-contact-coordinator">
                    <Phone className="w-3 h-3 mr-1" />
                    Contact Coordinator
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-green-600" />
                Service Agreements & Documents
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Active Agreements */}
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Active Care Packages</h4>
                  {clientStats?.serviceAgreements?.active?.map((agreement, index) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-medium text-gray-900">{agreement.packageName}</p>
                        <Badge className="bg-green-100 text-green-800">{agreement.status}</Badge>
                      </div>
                      <p className="text-sm text-gray-600">Started: {agreement.startDate}</p>
                      <p className="text-sm text-gray-600">Next Review: {agreement.nextReview}</p>
                    </div>
                  )) || (
                    <p className="text-sm text-gray-500 italic">No active care packages</p>
                  )}
                </div>

                {/* Pending Documents */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <Clock className="w-5 h-5 text-orange-600" />
                      <span className="text-sm font-medium">Pending Approvals</span>
                    </div>
                    <span className="text-lg font-bold text-orange-600">{clientStats?.serviceAgreements?.pendingApproval || 0}</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-blue-600" />
                      <span className="text-sm font-medium">Documents to Sign</span>
                    </div>
                    <span className="text-lg font-bold text-blue-600">{clientStats?.serviceAgreements?.documentsToSign || 0}</span>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1" onClick={() => setLocation("/documents/review")} data-testid="button-review-documents">
                    <Eye className="w-4 h-4 mr-2" />
                    Review Documents
                  </Button>
                  <Button variant="outline" onClick={() => setLocation("/documents/sign")} data-testid="button-sign-documents">
                    <Upload className="w-4 h-4 mr-2" />
                    Sign Documents
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Health Progress & Goals */}
        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="w-5 h-5 text-purple-600" />
              My Health Progress & Care Goals
            </CardTitle>
            <CardDescription>Track your progress towards health and wellness goals</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Care Goals */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-4">Current Care Goals</h4>
                <div className="space-y-3">
                  {clientStats?.healthProgress?.careGoals?.map((goal, index) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <p className="font-medium text-gray-900">{goal.goal}</p>
                        <Badge className={getStatusColor(goal.status)}>{goal.status}</Badge>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                        <div 
                          className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${goal.progress}%` }}
                        ></div>
                      </div>
                      <p className="text-sm text-gray-600">{goal.progress}% complete</p>
                    </div>
                  )) || (
                    <p className="text-sm text-gray-500 italic">No active care goals</p>
                  )}
                </div>
              </div>

              {/* Milestones */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-4">Health Milestones</h4>
                <div className="space-y-3">
                  {clientStats?.healthProgress?.milestones?.map((milestone, index) => (
                    <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                      {milestone.achieved ? (
                        <CheckCircle className="w-5 h-5 text-green-600" />
                      ) : (
                        <Clock className="w-5 h-5 text-gray-400" />
                      )}
                      <div className="flex-1">
                        <p className={`font-medium ${milestone.achieved ? 'text-green-900' : 'text-gray-900'}`}>
                          {milestone.title}
                        </p>
                        <p className="text-sm text-gray-600">{milestone.date}</p>
                      </div>
                    </div>
                  )) || (
                    <p className="text-sm text-gray-500 italic">No milestones recorded</p>
                  )}
                </div>
              </div>
            </div>
            <Button className="w-full mt-6" onClick={() => setLocation("/health/goals")} data-testid="button-update-goals">
              <Activity className="w-4 h-4 mr-2" />
              Update Health Goals
            </Button>
          </CardContent>
        </Card>

        {/* Family Access & Engagement */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5 text-teal-600" />
                Family Access & Sharing
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-teal-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Users className="w-5 h-5 text-teal-600" />
                    <span className="text-sm font-medium">Shared Members</span>
                  </div>
                  <span className="text-lg font-bold text-teal-600">{clientStats?.familyAccess?.sharedMembers || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Activity className="w-5 h-5 text-blue-600" />
                    <span className="text-sm font-medium">Last Family Activity</span>
                  </div>
                  <span className="text-sm text-blue-600">{clientStats?.familyAccess?.lastActivity || 'Never'}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-orange-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Bell className="w-5 h-5 text-orange-600" />
                    <span className="text-sm font-medium">Pending Invites</span>
                  </div>
                  <span className="text-lg font-bold text-orange-600">{clientStats?.familyAccess?.pendingInvites || 0}</span>
                </div>
              </div>
              <div className="flex gap-3 mt-4">
                <Button variant="outline" className="flex-1" onClick={() => setLocation("/family/manage")} data-testid="button-manage-family-access">
                  <Users className="w-4 h-4 mr-2" />
                  Manage Access
                </Button>
                <Button variant="outline" onClick={() => setLocation("/family/invite")} data-testid="button-invite-family">
                  <Bell className="w-4 h-4 mr-2" />
                  Invite Family
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Star className="w-5 h-5 text-yellow-600" />
                Engagement & Feedback
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Eye className="w-5 h-5 text-blue-600" />
                    <span className="text-sm font-medium">Weekly Logins</span>
                  </div>
                  <span className="text-lg font-bold text-blue-600">{clientStats?.engagement?.weeklyLogins || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <MessageSquare className="w-5 h-5 text-green-600" />
                    <span className="text-sm font-medium">Feedback Submitted</span>
                  </div>
                  <span className="text-lg font-bold text-green-600">{clientStats?.engagement?.feedbackSubmitted || 0}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <CheckCircle className="w-5 h-5 text-purple-600" />
                    <span className="text-sm font-medium">Documents Approved</span>
                  </div>
                  <span className="text-lg font-bold text-purple-600">{clientStats?.engagement?.documentsApproved || 0}</span>
                </div>
              </div>
              <div className="flex gap-3 mt-4">
                <Button variant="outline" className="flex-1" onClick={() => setLocation("/feedback/submit")} data-testid="button-submit-feedback">
                  <Star className="w-4 h-4 mr-2" />
                  Give Feedback
                </Button>
                <Button variant="outline" onClick={() => setLocation("/preferences/update")} data-testid="button-update-preferences">
                  <Settings className="w-4 h-4 mr-2" />
                  Preferences
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
        
        <CopyrightFooter />
      </main>
    </div>
  );
}