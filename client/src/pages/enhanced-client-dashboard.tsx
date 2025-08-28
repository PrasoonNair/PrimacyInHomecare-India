import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { CopyrightFooter } from "@/components/ui/copyright-footer";
import { useI18n } from "@/lib/i18n";
import LanguageSelector from "@/components/common/language-selector";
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
import DemoVideoModal from "@/components/demo/DemoVideoModal";
import EmotionTracking from "@/components/client/emotion-tracking";
import EmotionTrends from "@/components/client/emotion-trends";
import EmotionDashboard from "@/components/emotion/EmotionDashboard";
import { 
  User, 
  Heart, 
  Calendar, 
  Clock, 
  CheckCircle,
  Star,
  Users,
  FileText,
  Phone,
  MessageCircle,
  Activity,
  Shield,
  Target,
  TrendingUp,
  Eye,
  AlertTriangle
} from "lucide-react";

export default function EnhancedClientDashboard() {
  const { user } = useAuth();
  const { t } = useI18n();

  const mockMetrics = {
    careOverview: {
      totalCareHours: 168,
      activeCareWorkers: 3,
      upcomingAppointments: 5,
      completedGoals: 12
    },
    healthProgress: {
      overallWellnessScore: 87,
      medicationAdherence: 95,
      exerciseGoalsComplete: 78,
      nutritionScore: 82
    },
    serviceTracking: {
      weeklyVisits: 6,
      missedAppointments: 0,
      careWorkerRating: 4.9,
      familyNotifications: 8
    }
  };

  const quickStats = [
    { label: t('careHours'), value: `${mockMetrics.careOverview.totalCareHours}h`, icon: <Clock className="w-4 h-4" />, color: 'bg-blue-100 text-blue-600' },
    { label: t('careTeamSize'), value: mockMetrics.careOverview.activeCareWorkers, icon: <Users className="w-4 h-4" />, color: 'bg-green-100 text-green-600' },
    { label: t('wellnessScore'), value: `${mockMetrics.healthProgress.overallWellnessScore}%`, icon: <Heart className="w-4 h-4" />, color: 'bg-red-100 text-red-600' },
    { label: t('nextVisit'), value: `${t('today')} 2PM`, icon: <Calendar className="w-4 h-4" />, color: 'bg-purple-100 text-purple-600' }
  ];

  const upcomingAppointments = [
    {
      id: '1',
      type: t('personalCare'),
      careWorker: 'Sarah Johnson',
      date: '2025-08-05',
      time: '2:00 PM',
      duration: '60 min',
      status: t('confirmed'),
      services: [t('medicationManagement'), t('mobilityAssistance'), t('companionship')]
    },
    {
      id: '2',
      type: t('healthCheck'),
      careWorker: 'Dr. Priya Patel',
      date: '2025-08-06',
      time: '10:00 AM',
      duration: '45 min',
      status: t('confirmed'),
      services: [t('vitalSigns'), t('healthAssessment'), t('carePlanReview')]
    }
  ];

  const healthGoals = [
    { id: '1', title: t('dailyMedicationAdherence'), target: 100, current: 95, unit: '%' },
    { id: '2', title: t('weeklyExerciseSessions'), target: 5, current: 4, unit: t('sessions') },
    { id: '3', title: t('bloodPressureManagement'), target: 120, current: 118, unit: t('mmHg') },
    { id: '4', title: t('weightMaintenance'), target: 70, current: 69.5, unit: t('kg') }
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      <DashboardHeader
        title={t('myCarePortal')}
        subtitle={t('personalHealthCareManagement')}
        roleIcon={<User className="w-5 h-5" />}
        user={{
          name: user?.firstName && user?.lastName ? `${user.firstName} ${user.lastName}` : user?.email,
          email: user?.email,
          profileImage: user?.profileImageUrl
        }}
        notifications={mockMetrics.careOverview.upcomingAppointments}
      >
        <LanguageSelector />
      </DashboardHeader>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Welcome Section */}
        <div className="mb-8">
          <div className="bg-white rounded-lg border p-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-gray-900 mb-2">
                  {t('welcomeClient')}, {user?.firstName || t('dearClient')}
                </h2>
                <p className="text-gray-600">
                  {t('yourNextCareVisit')} {t('today')} {t('at')} 2:00 PM {t('with')} Sarah Johnson. {t('yourWellnessScoreIs')} {mockMetrics.healthProgress.overallWellnessScore}% - {t('greatProgress')}!
                </p>
              </div>
              <div className="flex space-x-3">
                <DemoVideoModal 
                  role="client"
                  triggerButton={
                    <Button variant="outline" size="sm">
                      <Eye className="w-4 h-4 mr-2" />
                      {t('viewDemoVideo')}
                    </Button>
                  }
                />
                <Button className="bg-red-500 hover:bg-red-600" size="sm">
                  <Phone className="w-4 h-4 mr-2" />
                  {t('emergencyContact')}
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
          <TabsList className="grid grid-cols-6 w-full">
            <TabsTrigger value="overview">{t('careOverview')}</TabsTrigger>
            <TabsTrigger value="appointments">{t('upcomingAppointments')}</TabsTrigger>
            <TabsTrigger value="health">{t('healthGoals')}</TabsTrigger>
            <TabsTrigger value="emotions">{t('emotionTracking')}</TabsTrigger>
            <TabsTrigger value="team">{t('myCareTeam')}</TabsTrigger>
            <TabsTrigger value="documents">{t('serviceAgreements')}</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
              <MetricCard
                title="Wellness Score"
                value={`${mockMetrics.healthProgress.overallWellnessScore}%`}
                description="Overall health status"
                icon={<Heart className="w-4 h-4" />}
                color="red"
                progress={mockMetrics.healthProgress.overallWellnessScore}
                target={85}
                trend={{ value: 3.2, isPositive: true }}
              />
              
              <MetricCard
                title="Medication Adherence"
                value={`${mockMetrics.healthProgress.medicationAdherence}%`}
                description="Daily medication compliance"
                icon={<Shield className="w-4 h-4" />}
                color="green"
                progress={mockMetrics.healthProgress.medicationAdherence}
                target={95}
                trend={{ value: 2.1, isPositive: true }}
              />
              
              <MetricCard
                title="Exercise Goals"
                value={`${mockMetrics.healthProgress.exerciseGoalsComplete}%`}
                description="Weekly exercise completion"
                icon={<Activity className="w-4 h-4" />}
                color="blue"
                progress={mockMetrics.healthProgress.exerciseGoalsComplete}
                target={80}
                trend={{ value: 5.3, isPositive: true }}
              />
              
              <MetricCard
                title="Care Team Rating"
                value={mockMetrics.serviceTracking.careWorkerRating}
                description="Your satisfaction rating"
                icon={<Star className="w-4 h-4" />}
                color="purple"
                progress={(mockMetrics.serviceTracking.careWorkerRating / 5) * 100}
                trend={{ value: 0.2, isPositive: true }}
              />
            </div>

            {/* Today's Care Summary */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <Calendar className="w-5 h-5 mr-2" />
                    Today's Care Schedule
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {upcomingAppointments.slice(0, 1).map((appointment) => (
                    <div key={appointment.id} className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="font-semibold text-gray-900">{appointment.type}</h4>
                          <p className="text-sm text-gray-600">with {appointment.careWorker}</p>
                        </div>
                        <Badge className="bg-green-100 text-green-700">
                          {appointment.status}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center text-sm text-gray-600 mb-3">
                        <Clock className="w-4 h-4 mr-1" />
                        {appointment.time} • {appointment.duration}
                      </div>
                      
                      <div className="mb-3">
                        <div className="flex flex-wrap gap-1">
                          {appointment.services.map((service, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {service}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex space-x-2">
                        <Button size="sm" className="flex-1">
                          <MessageCircle className="w-3 h-3 mr-1" />
                          Message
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

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center">
                    <Target className="w-5 h-5 mr-2" />
                    Health Goals Progress
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {healthGoals.map((goal) => (
                    <div key={goal.id} className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="font-medium text-gray-900">{goal.title}</span>
                        <span className="text-gray-600">
                          {goal.current}/{goal.target} {goal.unit}
                        </span>
                      </div>
                      <Progress value={(goal.current / goal.target) * 100} className="h-2" />
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Appointments Tab */}
          <TabsContent value="appointments" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">Upcoming Appointments</CardTitle>
                <CardDescription>
                  Your scheduled care visits and health check-ups
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {upcomingAppointments.map((appointment) => (
                  <div key={appointment.id} className="bg-gray-50 rounded-lg p-4 border">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h4 className="font-semibold text-gray-900">{appointment.type}</h4>
                        <p className="text-sm text-gray-600">with {appointment.careWorker}</p>
                      </div>
                      <Badge className={appointment.status === 'confirmed' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'}>
                        {appointment.status}
                      </Badge>
                    </div>
                    
                    <div className="flex items-center text-sm text-gray-600 mb-3">
                      <Calendar className="w-4 h-4 mr-1" />
                      {new Date(appointment.date).toLocaleDateString()} at {appointment.time}
                      <Clock className="w-4 h-4 ml-4 mr-1" />
                      {appointment.duration}
                    </div>
                    
                    <div className="mb-3">
                      <p className="text-sm font-medium text-gray-700 mb-1">Services:</p>
                      <div className="flex flex-wrap gap-1">
                        {appointment.services.map((service, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {service}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline">
                        <MessageCircle className="w-3 h-3 mr-1" />
                        Message Care Worker
                      </Button>
                      <Button size="sm" variant="outline">
                        <Calendar className="w-3 h-3 mr-1" />
                        Reschedule
                      </Button>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Emotion Tracking Tab */}
          <TabsContent value="emotions" className="space-y-6">
            <EmotionDashboard role="client" district={null} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <EmotionTracking
                clientId={user?.id || ""}
                onEmotionSubmit={(emotion) => {
                  console.log("Emotion submitted:", emotion);
                  // Here you would typically save to your backend
                }}
              />
              <Card>
                <CardHeader>
                  <CardTitle>{t('emotionTrends')}</CardTitle>
                </CardHeader>
                <CardContent>
                  <EmotionTrends clientId={user?.id || ""} />
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Care Team Tab */}
          <TabsContent value="team" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-xl flex items-center">
                  <Users className="w-6 h-6 mr-2" />
                  Your Care Team
                </CardTitle>
                <CardDescription>
                  Meet the dedicated professionals caring for you
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <ActionButton
                    icon={<MessageCircle className="w-4 h-4" />}
                    label="Message Care Team"
                    description="Send messages to your care workers"
                    onClick={() => {}}
                    variant="primary"
                  />
                  <ActionButton
                    icon={<Star className="w-4 h-4" />}
                    label="Rate Your Care"
                    description="Provide feedback on care quality"
                    onClick={() => {}}
                    variant="secondary"
                  />
                  <ActionButton
                    icon={<FileText className="w-4 h-4" />}
                    label="Care Plan Review"
                    description="View and discuss your care plan"
                    onClick={() => {}}
                    variant="secondary"
                  />
                  <ActionButton
                    icon={<AlertTriangle className="w-4 h-4" />}
                    label="Report Concerns"
                    description="Share any care-related concerns"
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