import EnhancedFamilyMemberDashboard from "./enhanced-family-member-dashboard";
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
  Users, 
  Calendar, 
  Heart, 
  Bell, 
  FileText, 
  IndianRupee, 
  AlertTriangle, 
  CheckCircle,
  MessageSquare,
  Phone,
  Shield,
  Star,
  Clock,
  Eye,
  Home,
  Activity,
  Settings,
  CreditCard,
  Download,
  Upload
} from "lucide-react";
import DemoVideoModal from "@/components/demo/DemoVideoModal";
import { CopyrightFooter } from "@/components/ui/copyright-footer";
import primacyLogo from "@/assets/primacy-logo-new.jpeg";

interface FamilyMemberStats {
  clientInfo: {
    name: string;
    relationship: string;
    lastVisit: string;
    nextVisit: string;
    currentStatus: 'stable' | 'needs-attention' | 'improving';
  };
  careOverview: {
    upcomingVisits: {
      date: string;
      time: string;
      serviceType: string;
      caregiver: string;
    }[];
    missedVisits: number;
    careHoursThisMonth: number;
    satisfactionRating: number;
  };
  alerts: {
    critical: {
      message: string;
      timestamp: string;
      type: 'health' | 'missed-visit' | 'incident';
    }[];
    routine: {
      message: string;
      timestamp: string;
      type: 'visit-complete' | 'document-ready' | 'payment-due';
    }[];
  };
  financialManagement: {
    pendingInvoices: {
      invoiceNumber: string;
      amount: number;
      dueDate: string;
      description: string;
    }[];
    paidThisMonth: number;
    upcomingPayments: number;
    paymentMethod: string;
  };
  communications: {
    unreadMessages: number;
    lastCommunication: string;
    emergencyContactActive: boolean;
    recentActivities: string[];
  };
  documentApprovals: {
    pendingApprovals: {
      documentType: string;
      submittedDate: string;
      urgency: 'high' | 'medium' | 'low';
    }[];
    approvedThisMonth: number;
    expiringDocuments: number;
  };
  accessManagement: {
    role: 'view-only' | 'financial' | 'decision-maker';
    permissions: string[];
    lastLogin: string;
    otherFamilyMembers: number;
  };
}

export default function FamilyMemberDashboard() {
  return <EnhancedFamilyMemberDashboard />;
}

function OldFamilyMemberDashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading, user } = useAuth();
  const [, setLocation] = useLocation();

  // Redirect if not Family Member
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
    
    if (user && user.role !== 'family_member') {
      toast({
        title: "Access Denied",
        description: "Only Family Members can access this dashboard.",
        variant: "destructive",
      });
      setLocation("/");
      return;
    }
  }, [isAuthenticated, isLoading, user, toast, setLocation]);

  const { data: familyStats, isLoading: statsLoading } = useQuery<FamilyMemberStats>({
    queryKey: ["/api/family-member/stats"],
    enabled: isAuthenticated && user?.role === 'family_member',
    refetchInterval: 300000, // Refresh every 5 minutes for real-time alerts
  });

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-teal-500"></div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'stable': return 'bg-green-100 text-green-800';
      case 'improving': return 'bg-blue-100 text-blue-800';
      case 'needs-attention': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getUrgencyColor = (urgency: string) => {
    switch (urgency) {
      case 'high': return 'bg-red-100 text-red-800 border-red-200';
      case 'medium': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'health': return <Heart className="w-4 h-4" />;
      case 'missed-visit': return <Calendar className="w-4 h-4" />;
      case 'incident': return <AlertTriangle className="w-4 h-4" />;
      case 'visit-complete': return <CheckCircle className="w-4 h-4" />;
      case 'document-ready': return <FileText className="w-4 h-4" />;
      case 'payment-due': return <IndianRupee className="w-4 h-4" />;
      default: return <Bell className="w-4 h-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-teal-50 via-white to-cyan-50">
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
                  <Users className="w-6 h-6 text-teal-600" />
                  <h1 className="text-2xl font-bold text-gray-900">Family Care Dashboard</h1>
                </div>
                <p className="text-gray-600">Care Oversight & Communication Hub</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <Badge variant="outline" className="px-3 py-1">
                <Shield className="w-4 h-4 mr-2" />
                {familyStats?.accessManagement?.role || 'Family Member'}
              </Badge>
              <DemoVideoModal role="family_member" />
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
        {/* Client Status Overview */}
        <Card className="mb-8 shadow-lg border-l-4 border-l-teal-500">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-teal-600" />
                Care Status Overview
              </div>
              <Badge className={getStatusColor(familyStats?.clientInfo?.currentStatus || 'stable')}>
                {familyStats?.clientInfo?.currentStatus || 'Stable'}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="text-center p-4 bg-gradient-to-r from-teal-50 to-teal-100 rounded-lg">
                <p className="text-sm font-medium text-gray-600">Client</p>
                <p className="text-lg font-bold text-teal-600">{familyStats?.clientInfo?.name || 'Not specified'}</p>
                <p className="text-xs text-gray-500">{familyStats?.clientInfo?.relationship || 'Family Member'}</p>
              </div>
              <div className="text-center p-4 bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg">
                <p className="text-sm font-medium text-gray-600">Last Visit</p>
                <p className="text-lg font-bold text-blue-600">{familyStats?.clientInfo?.lastVisit || 'Not available'}</p>
                <p className="text-xs text-gray-500">Completed</p>
              </div>
              <div className="text-center p-4 bg-gradient-to-r from-green-50 to-green-100 rounded-lg">
                <p className="text-sm font-medium text-gray-600">Next Visit</p>
                <p className="text-lg font-bold text-green-600">{familyStats?.clientInfo?.nextVisit || 'Not scheduled'}</p>
                <p className="text-xs text-gray-500">Upcoming</p>
              </div>
              <div className="text-center p-4 bg-gradient-to-r from-yellow-50 to-yellow-100 rounded-lg">
                <p className="text-sm font-medium text-gray-600">Satisfaction</p>
                <div className="flex items-center justify-center gap-1">
                  <Star className="w-4 h-4 text-yellow-500" />
                  <p className="text-lg font-bold text-yellow-600">{familyStats?.careOverview?.satisfactionRating || 0}/5</p>
                </div>
                <p className="text-xs text-gray-500">Overall Rating</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Critical Alerts & Real-time Updates */}
        <Card className="mb-8 shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell className="w-5 h-5 text-red-600" />
              Alerts & Real-time Updates
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Critical Alerts */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-red-600" />
                  Critical Alerts
                </h4>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {familyStats?.alerts?.critical?.map((alert, index) => (
                    <div key={index} className="p-3 bg-red-50 border border-red-200 rounded-lg">
                      <div className="flex items-start gap-3">
                        <div className="text-red-600">
                          {getAlertIcon(alert.type)}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-red-900">{alert.message}</p>
                          <p className="text-xs text-red-600">{alert.timestamp}</p>
                        </div>
                      </div>
                    </div>
                  )) || (
                    <div className="text-center py-4 text-gray-500">
                      <CheckCircle className="w-8 h-8 mx-auto mb-2 text-green-400" />
                      <p>No critical alerts</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Routine Updates */}
              <div>
                <h4 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-blue-600" />
                  Routine Updates
                </h4>
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {familyStats?.alerts?.routine?.map((alert, index) => (
                    <div key={index} className="p-3 bg-blue-50 border border-blue-200 rounded-lg">
                      <div className="flex items-start gap-3">
                        <div className="text-blue-600">
                          {getAlertIcon(alert.type)}
                        </div>
                        <div className="flex-1">
                          <p className="text-sm font-medium text-blue-900">{alert.message}</p>
                          <p className="text-xs text-blue-600">{alert.timestamp}</p>
                        </div>
                      </div>
                    </div>
                  )) || (
                    <div className="text-center py-4 text-gray-500">
                      <Activity className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                      <p>No recent updates</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
            <Button className="w-full mt-4" onClick={() => setLocation("/alerts/all")} data-testid="button-view-all-alerts">
              <Eye className="w-4 h-4 mr-2" />
              View All Alerts & History
            </Button>
          </CardContent>
        </Card>

        {/* Financial Management & Document Approvals */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <IndianRupee className="w-5 h-5 text-green-600" />
                Financial Management
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Financial Summary */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <p className="text-sm font-medium text-gray-600">Paid This Month</p>
                    <p className="text-lg font-bold text-green-600">₹{(familyStats?.financialManagement?.paidThisMonth || 0).toLocaleString()}</p>
                  </div>
                  <div className="text-center p-3 bg-orange-50 rounded-lg">
                    <p className="text-sm font-medium text-gray-600">Upcoming</p>
                    <p className="text-lg font-bold text-orange-600">₹{(familyStats?.financialManagement?.upcomingPayments || 0).toLocaleString()}</p>
                  </div>
                </div>

                {/* Pending Invoices */}
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Pending Invoices</h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {familyStats?.financialManagement?.pendingInvoices?.map((invoice, index) => (
                      <div key={index} className="p-3 border rounded-lg">
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-medium text-gray-900">#{invoice.invoiceNumber}</p>
                          <p className="font-bold text-green-600">₹{invoice.amount.toLocaleString()}</p>
                        </div>
                        <p className="text-sm text-gray-600">{invoice.description}</p>
                        <p className="text-xs text-red-600">Due: {invoice.dueDate}</p>
                      </div>
                    )) || (
                      <p className="text-sm text-gray-500 italic">No pending invoices</p>
                    )}
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1" onClick={() => setLocation("/invoices/pay")} data-testid="button-pay-invoices">
                    <CreditCard className="w-4 h-4 mr-2" />
                    Pay Invoices
                  </Button>
                  <Button variant="outline" onClick={() => setLocation("/invoices/history")} data-testid="button-invoice-history">
                    <Download className="w-4 h-4 mr-2" />
                    History
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5 text-purple-600" />
                Document Approvals
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Approval Summary */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <p className="text-sm font-medium text-gray-600">Approved This Month</p>
                    <p className="text-lg font-bold text-purple-600">{familyStats?.documentApprovals?.approvedThisMonth || 0}</p>
                  </div>
                  <div className={`text-center p-3 rounded-lg ${(familyStats?.documentApprovals?.expiringDocuments || 0) > 0 ? 'bg-red-50' : 'bg-gray-50'}`}>
                    <p className="text-sm font-medium text-gray-600">Expiring Soon</p>
                    <p className={`text-lg font-bold ${(familyStats?.documentApprovals?.expiringDocuments || 0) > 0 ? 'text-red-600' : 'text-gray-600'}`}>
                      {familyStats?.documentApprovals?.expiringDocuments || 0}
                    </p>
                  </div>
                </div>

                {/* Pending Approvals */}
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Pending Approvals</h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {familyStats?.documentApprovals?.pendingApprovals?.map((doc, index) => (
                      <div key={index} className={`p-3 border rounded-lg ${getUrgencyColor(doc.urgency)}`}>
                        <div className="flex items-center justify-between mb-1">
                          <p className="font-medium text-gray-900">{doc.documentType}</p>
                          <Badge className={getUrgencyColor(doc.urgency)}>{doc.urgency}</Badge>
                        </div>
                        <p className="text-xs text-gray-600">Submitted: {doc.submittedDate}</p>
                      </div>
                    )) || (
                      <p className="text-sm text-gray-500 italic">No pending approvals</p>
                    )}
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button variant="outline" className="flex-1" onClick={() => setLocation("/documents/approve")} data-testid="button-approve-documents">
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Review & Approve
                  </Button>
                  <Button variant="outline" onClick={() => setLocation("/documents/upload")} data-testid="button-upload-documents">
                    <Upload className="w-4 h-4 mr-2" />
                    Upload
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Care Monitoring & Communication */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-blue-600" />
                Care Monitoring & Visit Schedule
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Care Statistics */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm font-medium text-gray-600">Care Hours</p>
                    <p className="text-lg font-bold text-blue-600">{familyStats?.careOverview?.careHoursThisMonth || 0}h</p>
                    <p className="text-xs text-gray-500">This Month</p>
                  </div>
                  <div className={`text-center p-3 rounded-lg ${(familyStats?.careOverview?.missedVisits || 0) > 0 ? 'bg-red-50' : 'bg-gray-50'}`}>
                    <p className="text-sm font-medium text-gray-600">Missed Visits</p>
                    <p className={`text-lg font-bold ${(familyStats?.careOverview?.missedVisits || 0) > 0 ? 'text-red-600' : 'text-gray-600'}`}>
                      {familyStats?.careOverview?.missedVisits || 0}
                    </p>
                    <p className="text-xs text-gray-500">This Month</p>
                  </div>
                </div>

                {/* Upcoming Visits */}
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Upcoming Visits</h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {familyStats?.careOverview?.upcomingVisits?.map((visit, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                        <div>
                          <p className="font-medium text-blue-900">{visit.serviceType}</p>
                          <p className="text-sm text-gray-600">with {visit.caregiver}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium text-blue-900">{visit.date}</p>
                          <p className="text-xs text-blue-600">{visit.time}</p>
                        </div>
                      </div>
                    )) || (
                      <p className="text-sm text-gray-500 italic">No upcoming visits</p>
                    )}
                  </div>
                </div>

                <Button variant="outline" className="w-full" onClick={() => setLocation("/visits/monitor")} data-testid="button-monitor-visits">
                  <Eye className="w-4 h-4 mr-2" />
                  Monitor All Visits
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card className="shadow-lg">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-teal-600" />
                Communication Hub
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {/* Communication Stats */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="text-center p-3 bg-teal-50 rounded-lg">
                    <p className="text-sm font-medium text-gray-600">Unread Messages</p>
                    <p className="text-lg font-bold text-teal-600">{familyStats?.communications?.unreadMessages || 0}</p>
                  </div>
                  <div className="text-center p-3 bg-green-50 rounded-lg">
                    <p className="text-sm font-medium text-gray-600">Emergency Contact</p>
                    <p className={`text-lg font-bold ${familyStats?.communications?.emergencyContactActive ? 'text-green-600' : 'text-red-600'}`}>
                      {familyStats?.communications?.emergencyContactActive ? 'Active' : 'Inactive'}
                    </p>
                  </div>
                </div>

                {/* Recent Activities */}
                <div>
                  <h4 className="font-semibold text-gray-900 mb-3">Recent Communications</h4>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {familyStats?.communications?.recentActivities?.map((activity, index) => (
                      <div key={index} className="p-2 bg-gray-50 rounded text-sm text-gray-700">
                        {activity}
                      </div>
                    )) || (
                      <p className="text-sm text-gray-500 italic">No recent communications</p>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <Button className="w-full" onClick={() => setLocation("/communication/chat")} data-testid="button-team-chat">
                    <MessageSquare className="w-4 h-4 mr-2" />
                    Chat with Care Team
                  </Button>
                  <div className="flex gap-3">
                    <Button variant="outline" className="flex-1" onClick={() => setLocation("/communication/emergency")} data-testid="button-emergency-contact">
                      <Phone className="w-4 h-4 mr-2" />
                      Emergency
                    </Button>
                    <Button variant="outline" onClick={() => setLocation("/family/access")} data-testid="button-manage-access">
                      <Settings className="w-4 h-4 mr-2" />
                      Access
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
        
        <CopyrightFooter />
      </main>
    </div>
  );
}