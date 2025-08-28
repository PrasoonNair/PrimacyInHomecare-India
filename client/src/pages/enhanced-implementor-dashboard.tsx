import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { CopyrightFooter } from "@/components/ui/copyright-footer";
import { useLocation } from "wouter";
import { 
  DashboardHeader, 
  MetricCard, 
  ActionButton,
  QuickStats 
} from "@/components/ui/enhanced-dashboard";
import { WorkflowCard } from "@/components/ui/workflow-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DemoVideoModal from "@/components/demo/DemoVideoModal";
import KPIDashboard from "@/components/kpi/kpi-dashboard";
import KPIOverview from "@/components/kpi/kpi-overview";
import WorkflowDashboard from "@/components/workflow/workflow-dashboard";
import { getImplementorKPIs } from "@/components/kpi/role-specific-kpis";
import AIInsightsEngine from "@/components/ai/AIInsightsEngine";
import AutomatedSuggestions from "@/components/ai/AutomatedSuggestions";
import UnifiedWorkflowEngine from "@/components/workflow/UnifiedWorkflowEngine";
import QuickSearchButton from "@/components/search/QuickSearchButton";
import GlobalSearch from "@/components/search/GlobalSearch";
import { 
  Stethoscope, 
  Users, 
  FileText, 
  Clock, 
  CheckCircle,
  MapPin,
  Calendar,
  Star,
  Target,
  Plus,
  Eye,
  Search,
  Filter,
  Phone,
  MessageCircle,
  AlertTriangle,
  Activity,
  Package
} from "lucide-react";

export default function EnhancedImplementorDashboard() {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [activeTab, setActiveTab] = useState("assessments");
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  
  // Get Implementor-specific KPIs
  const implementorKPIs = getImplementorKPIs();

  const mockMetrics = {
    assessmentWorkload: {
      pendingAssessments: 8,
      inProgressAssessments: 3,
      completedThisWeek: 12,
      averageCompletionTime: 2.5
    },
    clientCaseload: {
      totalActiveClients: 25,
      newReferrals: 8,
      highPriorityClients: 4,
      followUpsDue: 6
    },
    performanceMetrics: {
      assessmentQualityScore: 94.5,
      clientSatisfactionRating: 4.7,
      onTimeCompletionRate: 96.2,
      carePackageAcceptanceRate: 89.3
    }
  };

  const quickStats = [
    { label: 'Pending Assessments', value: mockMetrics.assessmentWorkload.pendingAssessments, icon: <FileText className="w-4 h-4" />, color: 'bg-orange-100 text-orange-600' },
    { label: 'Active Clients', value: mockMetrics.clientCaseload.totalActiveClients, icon: <Users className="w-4 h-4" />, color: 'bg-blue-100 text-blue-600' },
    { label: 'Quality Score', value: `${mockMetrics.performanceMetrics.assessmentQualityScore}%`, icon: <Star className="w-4 h-4" />, color: 'bg-green-100 text-green-600' },
    { label: 'Follow-ups Due', value: mockMetrics.clientCaseload.followUpsDue, icon: <Clock className="w-4 h-4" />, color: 'bg-purple-100 text-purple-600' }
  ];

  const mockAssessments = [
    {
      id: 'ASSESS001',
      title: 'Comprehensive Care Assessment - Mrs. Kumar',
      description: 'Initial assessment for diabetes and mobility care',
      type: 'assessment' as const,
      status: 'new' as const,
      priority: 'high' as const,
      client: {
        name: 'Mrs. Sunita Kumar',
        age: 72,
        location: 'Koramangala, Bangalore',
        phone: '+91 99876 54321'
      },
      createdAt: '2025-08-05T08:00:00Z',
      dueDate: '2025-08-07T17:00:00Z',
      tags: ['diabetes', 'mobility', 'first-assessment'],
      steps: [
        { id: '1', title: 'Client Interview', status: 'pending' as const, duration: '60 min' },
        { id: '2', title: 'Medical History Review', status: 'pending' as const, duration: '30 min' },
        { id: '3', title: 'Home Environment Assessment', status: 'pending' as const, duration: '45 min' },
        { id: '4', title: 'Care Package Recommendation', status: 'pending' as const, duration: '30 min' }
      ]
    },
    {
      id: 'ASSESS002',
      title: 'Follow-up Assessment - Mr. Reddy',
      description: 'Quarterly review for ongoing cardiac care',
      type: 'assessment' as const,
      status: 'in_progress' as const,
      priority: 'medium' as const,
      client: {
        name: 'Mr. Ramesh Reddy',
        age: 65,
        location: 'Whitefield, Bangalore'
      },
      createdAt: '2025-08-04T10:30:00Z',
      progress: 75,
      tags: ['cardiac', 'follow-up', 'quarterly'],
      steps: [
        { id: '1', title: 'Vital Signs Check', status: 'completed' as const, duration: '15 min' },
        { id: '2', title: 'Medication Review', status: 'completed' as const, duration: '20 min' },
        { id: '3', title: 'Activity Assessment', status: 'in_progress' as const, duration: '30 min' },
        { id: '4', title: 'Care Plan Update', status: 'pending' as const, duration: '25 min' }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader
        title="Assessment Workstation"
        subtitle="In-home Care Assessment & Planning"
        roleIcon={<Stethoscope className="w-5 h-5" />}
        user={{
          name: user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : user?.email,
          email: user?.email,
          profileImage: user?.profileImageUrl
        }}
        notifications={mockMetrics.assessmentWorkload.pendingAssessments}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="bg-white rounded-lg border p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  Good morning, {user?.firstName || 'Support Coordinator'}
                </h2>
                <p className="text-gray-600">
                  You have {mockMetrics.assessmentWorkload.pendingAssessments} pending assessments and {mockMetrics.clientCaseload.followUpsDue} follow-ups due today.
                </p>
              </div>
              <div className="flex space-x-3">
                <DemoVideoModal 
                  role="implementor"
                  triggerButton={
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4 mr-2" />
                      Watch Demo
                    </Button>
                  }
                />
                <Button className="bg-blue-600 hover:bg-blue-700">
                  <Plus className="w-4 h-4 mr-2" />
                  Start Assessment
                </Button>
                <Button 
                  variant="default"
                  className="bg-green-600 hover:bg-green-700"
                  onClick={() => navigate("/care-package-selection")}
                >
                  <Package className="w-4 h-4 mr-2" />
                  Care Packages
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="mb-8">
          <QuickStats stats={quickStats} />
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid grid-cols-6 w-full">
            <TabsTrigger value="assessments">My Assessments</TabsTrigger>
            <TabsTrigger value="kpis">KPIs</TabsTrigger>
            <TabsTrigger value="workflow-automation">Workflow</TabsTrigger>
            <TabsTrigger value="clients">Client Caseload</TabsTrigger>
            <TabsTrigger value="workflow">Assessment Workflow</TabsTrigger>
            <TabsTrigger value="performance">Performance</TabsTrigger>
            <TabsTrigger value="resources">Resources</TabsTrigger>
          </TabsList>

          {/* My Assessments */}
          <TabsContent value="assessments" className="space-y-6">
            {/* Performance Overview */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <MetricCard
                title="Quality Score"
                value={`${mockMetrics.performanceMetrics.assessmentQualityScore}%`}
                description="Assessment accuracy & completeness"
                icon={<Star className="w-4 h-4" />}
                color="green"
                progress={mockMetrics.performanceMetrics.assessmentQualityScore}
                target={90}
                trend={{ value: 2.1, isPositive: true }}
              />
              
              <MetricCard
                title="Client Satisfaction"
                value={mockMetrics.performanceMetrics.clientSatisfactionRating}
                description="Average rating (5.0 scale)"
                icon={<CheckCircle className="w-4 h-4" />}
                color="blue"
                progress={(mockMetrics.performanceMetrics.clientSatisfactionRating / 5) * 100}
                trend={{ value: 0.3, isPositive: true }}
              />
              
              <MetricCard
                title="On-Time Completion"
                value={`${mockMetrics.performanceMetrics.onTimeCompletionRate}%`}
                description="Assessments completed on schedule"
                icon={<Clock className="w-4 h-4" />}
                color="purple"
                progress={mockMetrics.performanceMetrics.onTimeCompletionRate}
                target={95}
                trend={{ value: 1.5, isPositive: true }}
              />
              
              <MetricCard
                title="Care Package Acceptance"
                value={`${mockMetrics.performanceMetrics.carePackageAcceptanceRate}%`}
                description="Client acceptance rate"
                icon={<Target className="w-4 h-4" />}
                color="yellow"
                progress={mockMetrics.performanceMetrics.carePackageAcceptanceRate}
                target={85}
                trend={{ value: 3.2, isPositive: true }}
              />
            </div>

            {/* Assessment Cards */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xl font-semibold text-gray-900">Current Assessments</h3>
                <div className="flex space-x-2">
                  <Button variant="outline" size="sm">
                    <Filter className="w-4 h-4 mr-2" />
                    Filter
                  </Button>
                  <Button variant="outline" size="sm">
                    <Search className="w-4 h-4 mr-2" />
                    Search
                  </Button>
                </div>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {mockAssessments.map(assessment => (
                  <WorkflowCard
                    key={assessment.id}
                    {...assessment}
                    onView={() => {}}
                    onEdit={() => {}}
                  />
                ))}
              </div>
            </div>
          </TabsContent>

          {/* KPIs Tab */}
          <TabsContent value="kpis" className="space-y-6">
            <KPIDashboard 
              role="implementor"
              metrics={implementorKPIs}
              title="Implementor KPIs"
              showTrends={true}
              compact={false}
            />
          </TabsContent>

          {/* Workflow Automation Tab */}
          <TabsContent value="workflow-automation" className="space-y-6">
            <WorkflowDashboard userRole="implementor" />
          </TabsContent>

          {/* Client Caseload */}
          <TabsContent value="clients" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <MetricCard
                title="Total Active Clients"
                value={mockMetrics.clientCaseload.totalActiveClients}
                description="Ongoing care relationships"
                icon={<Users className="w-4 h-4" />}
                color="blue"
                trend={{ value: 8.3, isPositive: true }}
              />
              
              <MetricCard
                title="New Referrals"
                value={mockMetrics.clientCaseload.newReferrals}
                description="This week"
                icon={<Plus className="w-4 h-4" />}
                color="green"
                trend={{ value: 12.5, isPositive: true }}
              />
              
              <MetricCard
                title="High Priority Cases"
                value={mockMetrics.clientCaseload.highPriorityClients}
                description="Require immediate attention"
                icon={<AlertTriangle className="w-4 h-4" />}
                color="red"
                trend={{ value: -2.1, isPositive: true }}
              />
            </div>

            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Client Communication Hub</CardTitle>
                <CardDescription>
                  Manage client interactions and follow-up schedules
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <ActionButton
                    icon={<Phone className="w-4 h-4" />}
                    label="Client Calls"
                    description="Schedule & manage client calls"
                    onClick={() => navigate('/care-teams')}
                    variant="primary"
                  />
                  <ActionButton
                    icon={<MessageCircle className="w-4 h-4" />}
                    label="Follow-up Messages"
                    description="Send care updates & reminders"
                    onClick={() => navigate('/reports')}
                    variant="secondary"
                  />
                  <ActionButton
                    icon={<Calendar className="w-4 h-4" />}
                    label="Appointment Scheduler"
                    description="Book assessment visits"
                    onClick={() => navigate('/shift-calendar')}
                    variant="secondary"
                  />
                  <div className="flex flex-col items-center gap-2">
                    <QuickSearchButton 
                      variant="outline" 
                      className="w-full h-20 flex-col gap-2"
                    />
                    <p className="text-xs text-gray-500 text-center">Quick access to all features</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Assessment Workflow */}
          <TabsContent value="workflow" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <UnifiedWorkflowEngine role="implementor" showAutomation={true} />
                <Card>
              <CardHeader>
                <CardTitle className="text-xl flex items-center">
                  <Activity className="w-6 h-6 mr-2" />
                  Assessment Workflow Guide
                </CardTitle>
                <CardDescription>
                  Step-by-step process for comprehensive client assessments
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="text-lg font-semibold text-gray-900">Initial Assessment Steps</h4>
                    <div className="space-y-3">
                      {[
                        { step: 1, title: "Client Interview", time: "60 min", description: "Comprehensive health & care needs discussion" },
                        { step: 2, title: "Medical History", time: "30 min", description: "Review medical records & medications" },
                        { step: 3, title: "Home Environment", time: "45 min", description: "Safety & accessibility assessment" },
                        { step: 4, title: "Care Recommendations", time: "30 min", description: "Develop personalized care package" }
                      ].map((item) => (
                        <div key={item.step} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                          <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center text-white text-sm font-medium">
                            {item.step}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <h5 className="font-medium text-gray-900">{item.title}</h5>
                              <Badge variant="outline" className="text-xs">{item.time}</Badge>
                            </div>
                            <p className="text-sm text-gray-600 mt-1">{item.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-lg font-semibold text-gray-900">Assessment Tools & Resources</h4>
                    <div className="space-y-3">
                      <ActionButton
                        icon={<FileText className="w-4 h-4" />}
                        label="Assessment Forms"
                        description="Digital assessment templates"
                        onClick={() => navigate('/assessments/new')}
                        variant="secondary"
                      />
                      <ActionButton
                        icon={<CheckCircle className="w-4 h-4" />}
                        label="Quality Checklist"
                        description="Ensure assessment completeness"
                        onClick={() => navigate('/quality-assurance')}
                        variant="secondary"
                      />
                      <ActionButton
                        icon={<Star className="w-4 h-4" />}
                        label="Best Practices Guide"
                        description="Assessment quality standards"
                        onClick={() => navigate('/reports')}
                        variant="secondary"
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
              </div>
              <div className="space-y-6">
                <AIInsightsEngine role="implementor" compact={false} />
                <AutomatedSuggestions role="implementor" />
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Global Search Modal */}
      {isSearchOpen && (
        <GlobalSearch 
          isOpen={isSearchOpen}
          onClose={() => setIsSearchOpen(false)} 
          onNavigate={(path) => {
            setIsSearchOpen(false);
            // Handle navigation if needed
          }}
        />
      )}
      <CopyrightFooter className="px-4 py-8" />
    </div>
  );
}