import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { CopyrightFooter } from "@/components/ui/copyright-footer";
import { 
  DashboardHeader, 
  MetricCard, 
  ActionButton,
  QuickStats 
} from "@/components/ui/enhanced-dashboard";
import { 
  MobileHeader, 
  LocationCheckin, 
  TaskChecklist, 
  IncidentReport,
  ClientFeedback 
} from "@/components/ui/mobile-interface";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import DemoVideoModal from "@/components/demo/DemoVideoModal";
import AIInsightsEngine from "@/components/ai/AIInsightsEngine";
import AutomatedSuggestions from "@/components/ai/AutomatedSuggestions";
import UnifiedWorkflowEngine from "@/components/workflow/UnifiedWorkflowEngine";
import { 
  Heart, 
  MapPin, 
  Clock, 
  CheckCircle,
  Calendar,
  Star,
  Users,
  Activity,
  Plus,
  Eye,
  Phone,
  Navigation,
  Camera,
  FileText,
  AlertTriangle,
  Timer
} from "lucide-react";

export default function EnhancedCareTeamMemberDashboard() {
  const { user } = useAuth();
  const [isCheckedIn, setIsCheckedIn] = useState(false);
  const [activeClient, setActiveClient] = useState("mrs-sharma");

  const mockMetrics = {
    todaySchedule: {
      totalVisits: 6,
      completedVisits: 3,
      upcomingVisits: 3,
      averageVisitTime: 45
    },
    performance: {
      clientSatisfactionRating: 4.8,
      onTimeArrivalRate: 96.5,
      taskCompletionRate: 98.2,
      incidentReports: 0
    },
    currentWeek: {
      totalHours: 32,
      scheduledHours: 35,
      overtimeHours: 0,
      clientsServed: 18
    }
  };

  const quickStats = [
    { label: "Today's Visits", value: `${mockMetrics.todaySchedule.completedVisits}/${mockMetrics.todaySchedule.totalVisits}`, icon: <Users className="w-4 h-4" />, color: 'bg-blue-100 text-blue-600' },
    { label: 'Client Rating', value: mockMetrics.performance.clientSatisfactionRating, icon: <Star className="w-4 h-4" />, color: 'bg-green-100 text-green-600' },
    { label: 'On-Time Rate', value: `${mockMetrics.performance.onTimeArrivalRate}%`, icon: <Clock className="w-4 h-4" />, color: 'bg-purple-100 text-purple-600' },
    { label: 'This Week Hours', value: `${mockMetrics.currentWeek.totalHours}h`, icon: <Activity className="w-4 h-4" />, color: 'bg-orange-100 text-orange-600' }
  ];

  const mockTasks = [
    {
      id: 'task1',
      title: 'Medication Administration',
      description: 'Morning medications - Diabetes and BP',
      completed: true,
      required: true,
      timeSpent: 15
    },
    {
      id: 'task2',
      title: 'Vital Signs Check',
      description: 'Blood pressure, temperature, pulse',
      completed: true,
      required: true,
      timeSpent: 10
    },
    {
      id: 'task3',
      title: 'Personal Care Assistance',
      description: 'Bathing and grooming support',
      completed: false,
      required: true
    },
    {
      id: 'task4',
      title: 'Light Exercise Session',
      description: 'Mobility and strength exercises',
      completed: false,
      required: false
    },
    {
      id: 'task5',
      title: 'Meal Preparation',
      description: 'Prepare healthy lunch',
      completed: false,
      required: true
    }
  ];

  const upcomingVisits = [
    {
      id: '1',
      clientName: 'Mrs. Priya Sharma',
      address: '123 Rose Garden, Andheri West, Mumbai',
      time: '10:00 AM',
      duration: '60 min',
      services: ['Personal Care', 'Medication', 'Companionship'],
      priority: 'high' as const,
      notes: 'Diabetes management, mobility assistance required'
    },
    {
      id: '2',
      clientName: 'Mr. Rajesh Patel',
      address: '456 Mira Road, Thane, Mumbai',
      time: '2:00 PM',
      duration: '45 min',
      services: ['Physical Therapy', 'Vital Signs'],
      priority: 'medium' as const,
      notes: 'Post-surgery rehabilitation, knee exercises'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Mobile-First Header */}
      <MobileHeader
        title="Care Team Mobile"
        subtitle="Field Care Delivery App"
        showLocationStatus={true}
        batteryLevel={87}
      />

      {/* Desktop Header - Hidden on mobile */}
      <div className="hidden lg:block">
        <DashboardHeader
          title="Field Care Station"
          subtitle="Mobile Care Delivery Interface"
          roleIcon={<Heart className="w-5 h-5" />}
          user={{
            name: user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : user?.email,
            email: user?.email,
            profileImage: user?.profileImageUrl
          }}
          notifications={mockMetrics.todaySchedule.upcomingVisits}
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 lg:py-6">
        {/* Welcome Section - Mobile Optimized */}
        <div className="mb-6">
          <div className="bg-white rounded-lg border p-4 lg:p-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
              <div className="mb-4 lg:mb-0">
                <h2 className="text-xl lg:text-2xl font-bold text-gray-900 mb-2">
                  Hello, {user?.firstName || 'Care Worker'}
                </h2>
                <p className="text-gray-600 text-sm lg:text-base">
                  You have {mockMetrics.todaySchedule.upcomingVisits} upcoming visits today. Stay safe and provide excellent care!
                </p>
              </div>
              <div className="flex space-x-3">
                <DemoVideoModal 
                  role="care_team_member"
                  triggerButton={
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4 mr-2" />
                      Demo
                    </Button>
                  }
                />
                <Button className="bg-green-600 hover:bg-green-700" size="sm">
                  <Phone className="w-4 h-4 mr-2" />
                  Emergency
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Stats - Mobile Friendly */}
        <div className="mb-6">
          <QuickStats stats={quickStats} />
        </div>

        {/* Location Check-in Component */}
        {upcomingVisits.length > 0 && (
          <LocationCheckin
            clientName={upcomingVisits[0].clientName}
            clientAddress={upcomingVisits[0].address}
            isCheckedIn={isCheckedIn}
            onCheckIn={() => setIsCheckedIn(true)}
            onCheckOut={() => setIsCheckedIn(false)}
            distance={12}
            accuracy={3}
          />
        )}

        {/* Care Tasks Checklist */}
        {isCheckedIn && (
          <TaskChecklist
            tasks={mockTasks}
            onTaskToggle={(taskId) => {
              // Handle task toggle
            }}
            onAddNote={(taskId, note) => {
              // Handle note addition
            }}
          />
        )}

        <Tabs defaultValue="schedule" className="space-y-4 lg:space-y-6">
          <TabsList className="grid grid-cols-4 w-full">
            <TabsTrigger value="schedule" className="text-xs lg:text-sm">Schedule</TabsTrigger>
            <TabsTrigger value="performance" className="text-xs lg:text-sm">Performance</TabsTrigger>
            <TabsTrigger value="incident" className="text-xs lg:text-sm">Incident</TabsTrigger>
            <TabsTrigger value="feedback" className="text-xs lg:text-sm">Feedback</TabsTrigger>
          </TabsList>

          {/* Schedule Tab */}
          <TabsContent value="schedule" className="space-y-4">
            {/* Performance Metrics */}
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
              <MetricCard
                title="Client Satisfaction"
                value={mockMetrics.performance.clientSatisfactionRating}
                description="Average rating (5.0 scale)"
                icon={<Star className="w-4 h-4" />}
                color="green"
                progress={(mockMetrics.performance.clientSatisfactionRating / 5) * 100}
                trend={{ value: 0.2, isPositive: true }}
              />
              
              <MetricCard
                title="On-Time Arrivals"
                value={`${mockMetrics.performance.onTimeArrivalRate}%`}
                description="Punctuality score"
                icon={<Clock className="w-4 h-4" />}
                color="blue"
                progress={mockMetrics.performance.onTimeArrivalRate}
                target={95}
                trend={{ value: 1.5, isPositive: true }}
              />
              
              <MetricCard
                title="Task Completion"
                value={`${mockMetrics.performance.taskCompletionRate}%`}
                description="Care task completion rate"
                icon={<CheckCircle className="w-4 h-4" />}
                color="purple"
                progress={mockMetrics.performance.taskCompletionRate}
                target={95}
                trend={{ value: 0.8, isPositive: true }}
              />
              
              <MetricCard
                title="Safety Record"
                value={mockMetrics.performance.incidentReports}
                description="Incidents this month"
                icon={<AlertTriangle className="w-4 h-4" />}
                color="green"
                trend={{ value: 0, isPositive: true }}
              />
            </div>

            {/* Upcoming Visits */}
            <Card>
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center">
                  <Calendar className="w-5 h-5 mr-2" />
                  Upcoming Visits
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {upcomingVisits.map((visit) => (
                  <div key={visit.id} className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">{visit.clientName}</h4>
                        <div className="flex items-center text-sm text-gray-600 mt-1">
                          <MapPin className="w-3 h-3 mr-1" />
                          {visit.address}
                        </div>
                      </div>
                      <Badge className={visit.priority === 'high' ? 'bg-red-100 text-red-700' : 'bg-blue-100 text-blue-700'}>
                        {visit.priority}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm mb-3">
                      <div className="flex items-center space-x-4">
                        <span className="flex items-center text-gray-600">
                          <Clock className="w-3 h-3 mr-1" />
                          {visit.time}
                        </span>
                        <span className="flex items-center text-gray-600">
                          <Timer className="w-3 h-3 mr-1" />
                          {visit.duration}
                        </span>
                      </div>
                    </div>
                    
                    <div className="mb-3">
                      <div className="flex flex-wrap gap-1">
                        {visit.services.map((service, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {service}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    {visit.notes && (
                      <p className="text-sm text-gray-600 bg-white p-2 rounded border">
                        <strong>Notes:</strong> {visit.notes}
                      </p>
                    )}
                    
                    <div className="flex space-x-2 mt-4">
                      <Button size="sm" className="flex-1">
                        <Navigation className="w-3 h-3 mr-1" />
                        Navigate
                      </Button>
                      <Button variant="outline" size="sm">
                        <Phone className="w-3 h-3 mr-1" />
                        Call
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Incident Report Tab */}
          <TabsContent value="incident" className="space-y-4">
            <IncidentReport
              onSubmit={(incident) => {
                console.log('Incident reported:', incident);
                // Handle incident submission
              }}
            />
          </TabsContent>

          {/* Client Feedback Tab */}
          <TabsContent value="feedback" className="space-y-4">
            <ClientFeedback
              clientName="Mrs. Priya Sharma"
              onSubmit={(feedback) => {
                console.log('Feedback submitted:', feedback);
                // Handle feedback submission
              }}
            />
          </TabsContent>
        </Tabs>
      </div>
      <CopyrightFooter className="px-4 py-8" />
    </div>
  );
}