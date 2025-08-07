import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  MapPin, 
  Clock, 
  User, 
  CheckCircle, 
  AlertTriangle, 
  Calendar,
  FileText,
  Phone,
  Navigation,
  Activity
} from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { LanguageSelector } from "@/components/common/LanguageSelector";
import { useState } from "react";
import { useLocation } from "wouter";
import VisitNotesForm from "@/components/care-team/VisitNotesForm";

export default function CareTeamDashboardWithLanguage() {
  const { t } = useLanguage();
  const [, setLocation] = useLocation();
  const [currentVisit, setCurrentVisit] = useState<any>(null);

  const todaySchedule = [
    {
      id: 1,
      clientName: "Mrs. Priya Sharma",
      time: "9:00 AM - 11:00 AM",
      address: "Block A-101, Andheri East, Mumbai",
      services: [t('services.personalCare'), t('services.medicationManagement')],
      priority: "high",
      status: "completed"
    },
    {
      id: 2,
      clientName: "Mr. Rajesh Kumar",
      time: "12:30 PM - 2:30 PM",
      address: "Flat 204, Bandra West, Mumbai",
      services: [t('services.physiotherapy'), t('services.nursingCare')],
      priority: "medium",
      status: "in-progress"
    },
    {
      id: 3,
      clientName: "Mrs. Sunita Devi",
      time: "3:30 PM - 5:30 PM",
      address: "House 15, Dadar, Mumbai",
      services: [t('services.personalCare'), t('services.companionship')],
      priority: "normal",
      status: "pending"
    }
  ];

  const handleStartVisit = (visit: any) => {
    setCurrentVisit(visit);
  };

  const handleCompleteVisit = (visitData: any) => {
    console.log('Visit completed:', visitData);
    setCurrentVisit(null);
  };

  if (currentVisit) {
    return (
      <div className="min-h-screen bg-gray-50 p-4">
        <div className="max-w-6xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold">{t('careTeam.visitNotes')}</h1>
              <p className="text-gray-600">{currentVisit.clientName} - {currentVisit.time}</p>
            </div>
            <div className="flex items-center gap-3">
              <LanguageSelector />
              <Button 
                variant="outline" 
                onClick={() => setCurrentVisit(null)}
                data-testid="button-back-schedule"
              >
                {t('navigation.schedule')}
              </Button>
            </div>
          </div>
          
          <VisitNotesForm
            clientName={currentVisit.clientName}
            clientId={currentVisit.id}
            onSave={handleCompleteVisit}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header with Language Selector */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{t('careTeam.title')}</h1>
            <p className="text-gray-600">{t('careTeam.todaySchedule')}</p>
          </div>
          <div className="flex items-center gap-3">
            <LanguageSelector />
            <Button 
              onClick={() => setLocation("/")}
              data-testid="button-main-dashboard"
            >
              {t('common.dashboard')}
            </Button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t('navigation.visits')}</CardTitle>
              <Calendar className="h-4 w-4 text-blue-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">1/3</div>
              <p className="text-xs text-gray-500">{t('careTeam.completedVisits')}</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{t('careTeam.nextVisit')}</CardTitle>
              <Clock className="h-4 w-4 text-green-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">12:30 PM</div>
              <p className="text-sm text-gray-600">Mr. Rajesh Kumar</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Distance</CardTitle>
              <Navigation className="h-4 w-4 text-purple-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">2.1 km</div>
              <p className="text-sm text-gray-600">Travel time: 8 min</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Alerts</CardTitle>
              <AlertTriangle className="h-4 w-4 text-orange-600" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">1</div>
              <p className="text-sm text-gray-600">High priority</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="schedule" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="schedule" data-testid="tab-schedule">
              {t('navigation.schedule')}
            </TabsTrigger>
            <TabsTrigger value="clients" data-testid="tab-clients">
              {t('navigation.clients')}
            </TabsTrigger>
            <TabsTrigger value="notes" data-testid="tab-notes">
              {t('careTeam.visitNotes')}
            </TabsTrigger>
            <TabsTrigger value="resources" data-testid="tab-resources">
              Resources
            </TabsTrigger>
          </TabsList>

          {/* Schedule Tab */}
          <TabsContent value="schedule" className="space-y-4">
            <div className="grid gap-4">
              {todaySchedule.map((visit) => (
                <Card key={visit.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-4 mb-2">
                          <h3 className="text-lg font-semibold">{visit.clientName}</h3>
                          <Badge 
                            variant={visit.status === 'completed' ? 'default' : visit.status === 'in-progress' ? 'secondary' : 'outline'}
                            data-testid={`badge-status-${visit.id}`}
                          >
                            {visit.status === 'completed' ? t('visits.completed') : 
                             visit.status === 'in-progress' ? t('visits.inProgress') : t('visits.scheduled')}
                          </Badge>
                          <Badge 
                            variant={visit.priority === 'high' ? 'destructive' : visit.priority === 'medium' ? 'secondary' : 'outline'}
                          >
                            {visit.priority} priority
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                          <div className="flex items-center">
                            <Clock className="h-4 w-4 mr-2" />
                            {visit.time}
                          </div>
                          <div className="flex items-center">
                            <MapPin className="h-4 w-4 mr-2" />
                            {visit.address}
                          </div>
                          <div className="flex items-center">
                            <Activity className="h-4 w-4 mr-2" />
                            {visit.services.join(", ")}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        {visit.status === 'pending' && (
                          <Button 
                            onClick={() => handleStartVisit(visit)}
                            data-testid={`button-start-visit-${visit.id}`}
                          >
                            {t('careTeam.startVisit')}
                          </Button>
                        )}
                        {visit.status === 'in-progress' && (
                          <Button 
                            variant="secondary"
                            onClick={() => handleStartVisit(visit)}
                            data-testid={`button-continue-visit-${visit.id}`}
                          >
                            Continue
                          </Button>
                        )}
                        {visit.status === 'completed' && (
                          <Button variant="outline" disabled>
                            <CheckCircle className="h-4 w-4 mr-2" />
                            {t('visits.completed')}
                          </Button>
                        )}
                        <Button variant="outline" size="sm">
                          <Phone className="h-4 w-4 mr-1" />
                          Call
                        </Button>
                        <Button variant="outline" size="sm">
                          <Navigation className="h-4 w-4 mr-1" />
                          Navigate
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Clients Tab */}
          <TabsContent value="clients" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {[
                {
                  name: "Mrs. Priya Sharma",
                  age: 72,
                  condition: "Diabetes, Hypertension",
                  lastVisit: "Today 11:00 AM",
                  status: "Stable"
                },
                {
                  name: "Mr. Rajesh Kumar",
                  age: 68,
                  condition: "Post-stroke Recovery",
                  lastVisit: "In Progress",
                  status: "Improving"
                },
                {
                  name: "Mrs. Sunita Devi",
                  age: 75,
                  condition: "Dementia, Mobility Issues",
                  lastVisit: "Yesterday 4:30 PM",
                  status: "Monitoring Required"
                }
              ].map((client, index) => (
                <Card key={index} className="hover:shadow-md transition-shadow">
                  <CardHeader>
                    <CardTitle className="flex items-center">
                      <User className="h-5 w-5 mr-2" />
                      {client.name}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-2">
                    <p className="text-sm"><strong>Age:</strong> {client.age}</p>
                    <p className="text-sm"><strong>Condition:</strong> {client.condition}</p>
                    <p className="text-sm"><strong>Last Visit:</strong> {client.lastVisit}</p>
                    <p className="text-sm"><strong>Status:</strong> {client.status}</p>
                    <div className="flex gap-2 pt-2">
                      <Button variant="outline" size="sm">
                        <FileText className="h-4 w-4 mr-1" />
                        {t('client.myCarePlan')}
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Visit Notes Tab */}
          <TabsContent value="notes" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>{t('family.recentVisits')}</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {[
                    {
                      client: "Mrs. Priya Sharma",
                      date: "Today 11:00 AM",
                      notes: "Client in good spirits. Blood sugar levels stable at 120 mg/dl. Assisted with morning medication routine.",
                      status: "Normal"
                    },
                    {
                      client: "Mrs. Sunita Devi",
                      date: "Yesterday 4:30 PM",
                      notes: "Client showed increased confusion during evening hours. Family informed about behavioral changes.",
                      status: "Attention Required"
                    }
                  ].map((note, index) => (
                    <div key={index} className="border-l-4 border-blue-500 pl-4 py-2">
                      <div className="flex items-center justify-between mb-1">
                        <h4 className="font-semibold">{note.client}</h4>
                        <span className="text-sm text-gray-500">{note.date}</span>
                      </div>
                      <p className="text-sm text-gray-700 mb-2">{note.notes}</p>
                      <Badge variant={note.status === 'Normal' ? 'outline' : 'secondary'}>
                        {note.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Resources Tab */}
          <TabsContent value="resources" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>{t('careTeam.emergencyContact')}</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span>Care Coordinator</span>
                    <span className="font-mono">+91 98765 43210</span>
                  </div>
                  <div className="flex justify-between">
                    <span>{t('client.emergency')}</span>
                    <span className="font-mono">108</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Nursing Supervisor</span>
                    <span className="font-mono">+91 98765 43211</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Performance Stats</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="flex justify-between">
                    <span>Visits Completed (Week)</span>
                    <span className="font-semibold">24/25</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Client Satisfaction</span>
                    <span className="font-semibold">4.8/5.0</span>
                  </div>
                  <div className="flex justify-between">
                    <span>On-Time Performance</span>
                    <span className="font-semibold">96%</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}