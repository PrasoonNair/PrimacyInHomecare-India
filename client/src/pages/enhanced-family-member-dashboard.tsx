import { useAuth } from "@/hooks/useAuth";
import { 
  DashboardHeader, 
  MetricCard, 
  ActionButton,
  QuickStats 
} from "@/components/ui/enhanced-dashboard";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CopyrightFooter } from "@/components/ui/copyright-footer";
import DemoVideoModal from "@/components/demo/DemoVideoModal";
import { 
  Users, 
  Heart, 
  Bell, 
  DollarSign, 
  FileText,
  Phone,
  MessageCircle,
  Calendar,
  Activity,
  Shield,
  Eye,
  AlertTriangle,
  CheckCircle,
  Clock,
  Star
} from "lucide-react";

export default function EnhancedFamilyMemberDashboard() {
  const { user } = useAuth();

  const mockMetrics = {
    lovedOneStatus: {
      overallWellness: 89,
      lastVisitRating: 4.8,
      medicationCompliance: 96,
      recentAlerts: 2
    },
    careOversight: {
      weeklyVisits: 6,
      missedAppointments: 0,
      careWorkerChanges: 1,
      familyNotifications: 12
    },
    financialTracking: {
      monthlyInvoiceAmount: 15600,
      pendingPayments: 0,
      insuranceCoverage: 78,
      outOfPocketCosts: 3432
    }
  };

  const quickStats = [
    { label: 'Wellness Score', value: `${mockMetrics.lovedOneStatus.overallWellness}%`, icon: <Heart className="w-4 h-4" />, color: 'bg-green-100 text-green-600' },
    { label: 'Active Alerts', value: mockMetrics.lovedOneStatus.recentAlerts, icon: <Bell className="w-4 h-4" />, color: 'bg-orange-100 text-orange-600' },
    { label: 'Monthly Cost', value: `₹${(mockMetrics.financialTracking.monthlyInvoiceAmount / 1000).toFixed(1)}K`, icon: <DollarSign className="w-4 h-4" />, color: 'bg-blue-100 text-blue-600' },
    { label: 'Care Rating', value: mockMetrics.lovedOneStatus.lastVisitRating, icon: <Star className="w-4 h-4" />, color: 'bg-purple-100 text-purple-600' }
  ];

  const recentAlerts = [
    {
      id: '1',
      type: 'care_update',
      priority: 'medium',
      title: 'Medication Schedule Changed',
      message: 'Dr. Patel has adjusted the morning medication timing from 8 AM to 7:30 AM',
      timestamp: '2025-08-05T09:30:00Z',
      acknowledged: false
    },
    {
      id: '2',
      type: 'appointment',
      priority: 'high',
      title: 'Upcoming Health Check',
      message: 'Quarterly health assessment scheduled for tomorrow at 10 AM with Dr. Sarah Johnson',
      timestamp: '2025-08-05T08:15:00Z',
      acknowledged: true
    }
  ];

  const careActivities = [
    {
      date: '2025-08-05',
      time: '2:00 PM',
      activity: 'Personal Care Visit',
      careWorker: 'Sarah Johnson',
      duration: '60 min',
      status: 'completed',
      notes: 'All care tasks completed successfully. Patient in good spirits.'
    },
    {
      date: '2025-08-05',
      time: '10:00 AM',
      activity: 'Medication Administration',
      careWorker: 'Sarah Johnson',
      duration: '15 min',
      status: 'completed',
      notes: 'Morning medications taken as prescribed.'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader
        title="Family Care Monitor"
        subtitle="Caring Oversight & Communication Hub"
        roleIcon={<Users className="w-5 h-5" />}
        user={{
          name: user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : user?.email,
          email: user?.email,
          profileImage: user?.profileImageUrl
        }}
        notifications={mockMetrics.lovedOneStatus.recentAlerts}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="bg-white rounded-lg border p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Hello, {user?.firstName || 'Family Member'}
                </h2>
                <p className="text-gray-600">
                  Your loved one's care is going well. Wellness score is {mockMetrics.lovedOneStatus.overallWellness}% with {mockMetrics.lovedOneStatus.recentAlerts} new updates to review.
                </p>
              </div>
              <div className="flex space-x-3">
                <DemoVideoModal 
                  role="family_member"
                  triggerButton={
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4 mr-2" />
                      Watch Demo
                    </Button>
                  }
                />
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Message Care Team
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="mb-8">
          <QuickStats stats={quickStats} />
        </div>

        <Tabs defaultValue="overview" className="space-y-6">
          <TabsList className="grid grid-cols-5 w-full">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="alerts">Alerts & Updates</TabsTrigger>
            <TabsTrigger value="activities">Care Activities</TabsTrigger>
            <TabsTrigger value="finances">Finances</TabsTrigger>
            <TabsTrigger value="communication">Communication</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <MetricCard
                title="Overall Wellness"
                value={`${mockMetrics.lovedOneStatus.overallWellness}%`}
                description="Comprehensive health status"
                icon={<Heart className="w-4 h-4" />}
                color="green"
                progress={mockMetrics.lovedOneStatus.overallWellness}
                target={85}
                trend={{ value: 2.1, isPositive: true }}
              />
              
              <MetricCard
                title="Medication Compliance"
                value={`${mockMetrics.lovedOneStatus.medicationCompliance}%`}
                description="Daily medication adherence"
                icon={<Shield className="w-4 h-4" />}
                color="blue"
                progress={mockMetrics.lovedOneStatus.medicationCompliance}
                target={95}
                trend={{ value: 1.5, isPositive: true }}
              />
              
              <MetricCard
                title="Care Satisfaction"
                value={mockMetrics.lovedOneStatus.lastVisitRating}
                description="Latest care visit rating"
                icon={<Star className="w-4 h-4" />}
                color="purple"
                progress={(mockMetrics.lovedOneStatus.lastVisitRating / 5) * 100}
                trend={{ value: 0.3, isPositive: true }}
              />
              
              <MetricCard
                title="Weekly Visits"
                value={mockMetrics.careOversight.weeklyVisits}
                description="Completed care visits"
                icon={<CheckCircle className="w-4 h-4" />}
                color="green"
                trend={{ value: 0, isPositive: true }}
              />
            </div>

            {/* Recent Care Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <Activity className="w-5 h-5 mr-2" />
                    Today's Care Summary
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {careActivities.slice(0, 2).map((activity, index) => (
                    <div key={index} className="bg-green-50 rounded-lg p-4 border border-green-200">
                      <div className="flex items-start justify-between mb-2">
                        <div>
                          <h4 className="font-semibold text-gray-900">{activity.activity}</h4>
                          <p className="text-sm text-gray-600">with {activity.careWorker}</p>
                        </div>
                        <Badge className="bg-green-100 text-green-700">
                          {activity.status}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center text-sm text-gray-600 mb-2">
                        <Clock className="w-4 h-4 mr-1" />
                        {activity.time} • {activity.duration}
                      </div>
                      
                      <p className="text-sm text-gray-700 bg-white p-2 rounded border">
                        {activity.notes}
                      </p>
                    </div>
                  ))}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <DollarSign className="w-5 h-5 mr-2" />
                    Financial Overview
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Monthly Care Cost</span>
                      <span className="font-semibold">₹{mockMetrics.financialTracking.monthlyInvoiceAmount.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Insurance Coverage</span>
                      <span className="font-semibold text-green-600">{mockMetrics.financialTracking.insuranceCoverage}%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Out-of-Pocket</span>
                      <span className="font-semibold">₹{mockMetrics.financialTracking.outOfPocketCosts.toLocaleString()}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Pending Payments</span>
                      <span className="font-semibold text-green-600">₹0</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Alerts & Updates Tab */}
          <TabsContent value="alerts" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl flex items-center">
                  <Bell className="w-6 h-6 mr-2" />
                  Recent Alerts & Updates
                </CardTitle>
                <CardDescription>
                  Important notifications about your loved one's care
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {recentAlerts.map((alert) => (
                  <div 
                    key={alert.id} 
                    className={`p-4 rounded-lg border-l-4 ${
                      alert.priority === 'high' ? 'border-red-500 bg-red-50' :
                      alert.priority === 'medium' ? 'border-yellow-500 bg-yellow-50' :
                      'border-blue-500 bg-blue-50'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-1">
                          <Badge className={
                            alert.priority === 'high' ? 'bg-red-500' :
                            alert.priority === 'medium' ? 'bg-yellow-500' :
                            'bg-blue-500'
                          }>
                            {alert.priority.toUpperCase()}
                          </Badge>
                          {alert.acknowledged && (
                            <Badge variant="outline" className="text-green-600 border-green-200">
                              Acknowledged
                            </Badge>
                          )}
                        </div>
                        <h4 className="font-semibold text-gray-900 mb-1">{alert.title}</h4>
                        <p className="text-sm text-gray-700 mb-2">{alert.message}</p>
                        <p className="text-xs text-gray-500">
                          {new Date(alert.timestamp).toLocaleString()}
                        </p>
                      </div>
                      {!alert.acknowledged && (
                        <Button variant="outline" size="sm">
                          Acknowledge
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Communication Tab */}
          <TabsContent value="communication" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl flex items-center">
                  <MessageCircle className="w-6 h-6 mr-2" />
                  Communication Center
                </CardTitle>
                <CardDescription>
                  Connect with the care team and manage communications
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <ActionButton
                    icon={<MessageCircle className="w-4 h-4" />}
                    label="Message Care Team"
                    description="Send messages to care workers"
                    onClick={() => {}}
                    variant="primary"
                  />
                  <ActionButton
                    icon={<Phone className="w-4 h-4" />}
                    label="Emergency Contact"
                    description="24/7 emergency care line"
                    onClick={() => {}}
                    variant="danger"
                  />
                  <ActionButton
                    icon={<Calendar className="w-4 h-4" />}
                    label="Schedule Family Call"
                    description="Arrange care team discussion"
                    onClick={() => {}}
                    variant="secondary"
                  />
                  <ActionButton
                    icon={<FileText className="w-4 h-4" />}
                    label="Care Reports"
                    description="Download care summaries"
                    onClick={() => {}}
                    variant="secondary"
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
      
      <CopyrightFooter className="px-4 py-8" />
    </div>
  );
}