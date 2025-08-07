import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  User, 
  Calendar, 
  Heart, 
  FileText, 
  Phone,
  AlertTriangle,
  Activity,
  Bell,
  MessageSquare,
  Clock
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSelector } from "@/components/common/LanguageSelector";
import { useLocation } from "wouter";

export default function FamilyDashboardWithLanguage() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();

  const clientInfo = {
    name: "Mrs. Priya Sharma",
    age: 72,
    condition: "Diabetes, Hypertension",
    careLevel: "Medium",
    lastUpdate: "2 hours ago"
  };

  const recentVisits = [
    {
      date: "Today",
      time: "9:00 AM - 11:00 AM",
      caregiver: "Nurse Anjali Patel",
      services: [t('services.personalCare'), t('services.medicationManagement')],
      notes: "Client in good spirits. Blood sugar stable.",
      status: "completed"
    },
    {
      date: "Yesterday",
      time: "2:00 PM - 4:00 PM",
      caregiver: "Dr. Rahul Sharma",
      services: [t('services.physiotherapy')],
      notes: "Good progress with mobility exercises.",
      status: "completed"
    }
  ];

  const upcomingVisits = [
    {
      date: "Tomorrow",
      time: "9:00 AM",
      service: t('services.personalCare'),
      caregiver: "Nurse Anjali"
    },
    {
      date: "Aug 10",
      time: "2:00 PM",
      service: t('services.physiotherapy'),
      caregiver: "Dr. Rahul"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header with Language Selector */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{t('family.familyDashboard')}</h1>
            <p className="text-gray-600">Monitoring care for {clientInfo.name}</p>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSelector />
            <Button variant="outline" size="sm">
              <Bell className="h-4 w-4" />
            </Button>
            <Button 
              onClick={() => setLocation("/")}
              data-testid="button-main-dashboard"
            >
              {t('common.dashboard')}
            </Button>
          </div>
        </div>

        {/* Client Status Overview */}
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <User className="h-5 w-5 mr-2" />
                {t('family.clientStatus')}
              </div>
              <Badge variant="default">Last updated: {clientInfo.lastUpdate}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-gray-600">Name</p>
                <p className="font-semibold">{clientInfo.name}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Age</p>
                <p className="font-semibold">{clientInfo.age} years</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Conditions</p>
                <p className="font-semibold">{clientInfo.condition}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Care Level</p>
                <Badge variant="secondary">{clientInfo.careLevel}</Badge>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-3">
              <Card className="bg-white">
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">{t('careTeam.mood')}</p>
                      <p className="font-semibold">😊 {t('client.happy')}</p>
                    </div>
                    <Heart className="h-5 w-5 text-pink-500" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white">
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">{t('careTeam.bloodPressure')}</p>
                      <p className="font-semibold">130/85</p>
                    </div>
                    <Activity className="h-5 w-5 text-red-500" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white">
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">Blood Sugar</p>
                      <p className="font-semibold">120 mg/dl</p>
                    </div>
                    <Activity className="h-5 w-5 text-blue-500" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-white">
                <CardContent className="pt-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-gray-600">{t('careTeam.mobility')}</p>
                      <p className="font-semibold">Stable</p>
                    </div>
                    <Activity className="h-5 w-5 text-green-500" />
                  </div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>

        {/* Main Content Tabs */}
        <Tabs defaultValue="recent" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="recent" data-testid="tab-recent">
              {t('family.recentVisits')}
            </TabsTrigger>
            <TabsTrigger value="upcoming" data-testid="tab-upcoming">
              {t('family.upcomingSchedule')}
            </TabsTrigger>
            <TabsTrigger value="health" data-testid="tab-health">
              {t('family.healthUpdates')}
            </TabsTrigger>
            <TabsTrigger value="contact" data-testid="tab-contact">
              {t('family.contactCareTeam')}
            </TabsTrigger>
          </TabsList>

          {/* Recent Visits Tab */}
          <TabsContent value="recent">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Clock className="h-5 w-5 mr-2" />
                  {t('family.recentVisits')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentVisits.map((visit, index) => (
                    <div key={index} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <div className="flex items-center gap-3 mb-2">
                            <Badge variant="default">{visit.date}</Badge>
                            <span className="text-sm text-gray-600">{visit.time}</span>
                            <Badge variant="outline">
                              {visit.status === 'completed' ? t('visits.completed') : t('visits.scheduled')}
                            </Badge>
                          </div>
                          <p className="font-medium">{visit.caregiver}</p>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div>
                          <p className="text-sm text-gray-600">{t('visits.services')}:</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {visit.services.map((service, idx) => (
                              <Badge key={idx} variant="secondary" className="text-xs">
                                {service}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        
                        {visit.notes && (
                          <div>
                            <p className="text-sm text-gray-600">{t('family.caregiverNotes')}:</p>
                            <p className="text-sm mt-1 bg-gray-50 p-2 rounded">{visit.notes}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Upcoming Schedule Tab */}
          <TabsContent value="upcoming">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="h-5 w-5 mr-2" />
                  {t('family.upcomingSchedule')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {upcomingVisits.map((visit, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <div className="flex items-center gap-3 mb-1">
                          <Badge variant="outline">{visit.date}</Badge>
                          <span className="font-medium">{visit.time}</span>
                        </div>
                        <p className="text-sm text-gray-600">{visit.service}</p>
                        <p className="text-sm text-gray-500">Provider: {visit.caregiver}</p>
                      </div>
                      <Button variant="outline" size="sm">
                        {t('visits.reschedule')}
                      </Button>
                    </div>
                  ))}
                </div>
                <div className="mt-4">
                  <Button className="w-full">
                    {t('family.requestUpdate')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Health Updates Tab */}
          <TabsContent value="health">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Activity className="h-5 w-5 mr-2" />
                  {t('family.healthUpdates')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="border-l-4 border-green-500 pl-4">
                    <p className="font-medium">Improvement in Mobility</p>
                    <p className="text-sm text-gray-600 mt-1">
                      Client showing good progress with physiotherapy. Able to walk with minimal support.
                    </p>
                    <p className="text-xs text-gray-500 mt-2">Updated 1 day ago</p>
                  </div>

                  <div className="border-l-4 border-yellow-500 pl-4">
                    <p className="font-medium">Medication Adjustment</p>
                    <p className="text-sm text-gray-600 mt-1">
                      Blood pressure medication dosage adjusted as per doctor's recommendation.
                    </p>
                    <p className="text-xs text-gray-500 mt-2">Updated 3 days ago</p>
                  </div>

                  <div className="border-l-4 border-blue-500 pl-4">
                    <p className="font-medium">Regular Monitoring</p>
                    <p className="text-sm text-gray-600 mt-1">
                      Vital signs stable. Continuing with current care plan.
                    </p>
                    <p className="text-xs text-gray-500 mt-2">Updated 5 days ago</p>
                  </div>
                </div>

                <div className="mt-4 flex gap-2">
                  <Button variant="outline" className="flex-1">
                    <FileText className="h-4 w-4 mr-2" />
                    {t('family.viewReports')}
                  </Button>
                  <Button variant="outline" className="flex-1">
                    <MessageSquare className="h-4 w-4 mr-2" />
                    {t('family.feedback')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Contact Care Team Tab */}
          <TabsContent value="contact">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Phone className="h-5 w-5 mr-2" />
                  {t('family.contactCareTeam')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="border rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Nurse Anjali Patel</p>
                        <p className="text-sm text-gray-600">Primary Caregiver</p>
                        <p className="text-sm text-gray-500">Available: Mon-Sat, 9 AM - 6 PM</p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm">
                          <Phone className="h-4 w-4 mr-1" />
                          Call
                        </Button>
                        <Button size="sm" variant="outline">
                          <MessageSquare className="h-4 w-4 mr-1" />
                          Message
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="border rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium">Care Coordinator</p>
                        <p className="text-sm text-gray-600">Administrative Support</p>
                        <p className="text-sm text-gray-500">24/7 Support Line</p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm">
                          <Phone className="h-4 w-4 mr-1" />
                          Call
                        </Button>
                      </div>
                    </div>
                  </div>

                  <div className="border border-red-200 bg-red-50 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-medium text-red-800">{t('client.emergency')}</p>
                        <p className="text-sm text-red-600">For urgent medical assistance</p>
                        <p className="text-sm font-mono text-red-800">108</p>
                      </div>
                      <AlertTriangle className="h-6 w-6 text-red-600" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Alerts Section */}
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center text-orange-800">
              <Bell className="h-5 w-5 mr-2" />
              {t('family.alerts')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-2 bg-white rounded">
                <span className="text-sm">Next visit tomorrow at 9:00 AM</span>
                <Badge variant="secondary">Reminder</Badge>
              </div>
              <div className="flex items-center justify-between p-2 bg-white rounded">
                <span className="text-sm">Monthly care review scheduled for Aug 15</span>
                <Badge variant="outline">Upcoming</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}