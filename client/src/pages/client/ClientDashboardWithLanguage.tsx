import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Calendar, 
  Heart, 
  Clock, 
  Users, 
  FileText, 
  Phone,
  Activity,
  Star,
  Settings,
  Bell
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSelector } from "@/components/common/LanguageSelector";
import { SmartScheduler } from "@/components/client/SmartScheduler";
import { useLocation } from "wouter";

export default function ClientDashboardWithLanguage() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();

  const upcomingVisits = [
    {
      date: "2025-08-08",
      time: "09:00 AM",
      service: t('services.personalCare'),
      caregiver: "Nurse Anjali"
    },
    {
      date: "2025-08-10",
      time: "02:00 PM",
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
            <h1 className="text-3xl font-bold text-gray-900">
              {t('common.welcome')}, Mrs. Sharma!
            </h1>
            <p className="text-gray-600">{t('client.howAreYouFeeling')}</p>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSelector />
            <Button variant="outline" size="sm">
              <Bell className="h-4 w-4" />
            </Button>
            <Button variant="outline" size="sm">
              <Settings className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="cursor-pointer hover:shadow-md transition-shadow" 
                onClick={() => setLocation('/emotion-tracking')}
                data-testid="quick-action-mood">
            <CardContent className="pt-6 text-center">
              <Heart className="h-8 w-8 mx-auto mb-2 text-pink-500" />
              <p className="font-medium">{t('client.trackMood')}</p>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow"
                data-testid="quick-action-help">
            <CardContent className="pt-6 text-center">
              <Phone className="h-8 w-8 mx-auto mb-2 text-blue-500" />
              <p className="font-medium">{t('client.requestHelp')}</p>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow"
                data-testid="quick-action-schedule">
            <CardContent className="pt-6 text-center">
              <Calendar className="h-8 w-8 mx-auto mb-2 text-green-500" />
              <p className="font-medium">{t('client.scheduleVisit')}</p>
            </CardContent>
          </Card>

          <Card className="cursor-pointer hover:shadow-md transition-shadow"
                data-testid="quick-action-contact">
            <CardContent className="pt-6 text-center">
              <Users className="h-8 w-8 mx-auto mb-2 text-purple-500" />
              <p className="font-medium">{t('client.contactCaregiver')}</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="schedule" className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="schedule" data-testid="tab-schedule">
              {t('navigation.schedule')}
            </TabsTrigger>
            <TabsTrigger value="careplan" data-testid="tab-careplan">
              {t('client.myCarePlan')}
            </TabsTrigger>
            <TabsTrigger value="health" data-testid="tab-health">
              {t('client.healthRecords')}
            </TabsTrigger>
            <TabsTrigger value="team" data-testid="tab-team">
              {t('client.careTeam')}
            </TabsTrigger>
          </TabsList>

          {/* Schedule Tab */}
          <TabsContent value="schedule">
            <SmartScheduler />
          </TabsContent>

          {/* Care Plan Tab */}
          <TabsContent value="careplan">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="h-5 w-5 mr-2" />
                  {t('client.myCarePlan')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">{t('services.personalCare')}</h4>
                    <p className="text-sm text-gray-600">
                      Daily assistance with bathing, dressing, and grooming
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">{t('services.medicationManagement')}</h4>
                    <p className="text-sm text-gray-600">
                      Morning: Diabetes medication, Blood pressure medication
                    </p>
                  </div>
                  <div>
                    <h4 className="font-medium mb-2">{t('services.physiotherapy')}</h4>
                    <p className="text-sm text-gray-600">
                      Twice weekly sessions for mobility improvement
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Health Records Tab */}
          <TabsContent value="health">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Activity className="h-5 w-5 mr-2" />
                  {t('client.healthRecords')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">{t('careTeam.bloodPressure')}</p>
                      <p className="text-xl font-bold">130/85</p>
                      <p className="text-xs text-gray-500">Last checked: Today</p>
                    </div>
                    <div className="bg-green-50 p-4 rounded-lg">
                      <p className="text-sm text-gray-600">Blood Sugar</p>
                      <p className="text-xl font-bold">120 mg/dl</p>
                      <p className="text-xs text-gray-500">Last checked: Today</p>
                    </div>
                  </div>
                  <Button variant="outline" className="w-full">
                    {t('family.viewReports')}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Care Team Tab */}
          <TabsContent value="team">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="h-5 w-5 mr-2" />
                  {t('client.careTeam')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    { name: "Nurse Anjali Patel", role: "Primary Caregiver", rating: 4.8 },
                    { name: "Dr. Rahul Sharma", role: "Physiotherapist", rating: 4.9 },
                    { name: "Priya Verma", role: "Care Assistant", rating: 4.7 }
                  ].map((member, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div>
                        <p className="font-medium">{member.name}</p>
                        <p className="text-sm text-gray-600">{member.role}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 text-yellow-500" />
                        <span className="text-sm">{member.rating}</span>
                        <Button size="sm" variant="outline">
                          <Phone className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Mood Tracking Widget */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Heart className="h-5 w-5 mr-2" />
              {t('client.howAreYouFeeling')}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex justify-around">
              {[
                { emoji: "😊", label: t('client.happy'), color: "bg-green-100" },
                { emoji: "😔", label: t('client.sad'), color: "bg-blue-100" },
                { emoji: "😰", label: t('client.anxious'), color: "bg-orange-100" },
                { emoji: "😌", label: t('client.calm'), color: "bg-purple-100" },
                { emoji: "😕", label: t('client.confused'), color: "bg-gray-100" }
              ].map((mood, index) => (
                <Button
                  key={index}
                  variant="outline"
                  className={`flex flex-col items-center p-4 hover:${mood.color}`}
                  data-testid={`mood-${mood.label.toLowerCase()}`}
                >
                  <span className="text-2xl mb-1">{mood.emoji}</span>
                  <span className="text-xs">{mood.label}</span>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}