import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { BrandedHeader } from "@/components/branded-header";
import { Heart, Clock, CheckCircle, MapPin, MessageCircle, Star, BarChart3, UserPlus, Settings, MessageSquare, Phone, Navigation, Users, Calendar, AlertCircle } from "lucide-react";
import { ShiftHandoverModule } from "@/components/operational/shift-handover";
import { QuickActionsWidget } from "@/components/operational/quick-actions";

export default function CarerDashboard() {
  const { data: carerMetrics } = useQuery({
    queryKey: ['/api/carer/metrics'],
    queryFn: async () => {
      const res = await fetch('/api/carer/metrics', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      return res.json();
    }
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <BrandedHeader 
          title="Care Delivery" 
          subtitle="Direct care delivery and client interaction" 
        />
        <div className="space-x-2">
          <Button variant="outline" data-testid="button-my-schedule">
            <Calendar className="h-4 w-4 mr-2" />
            My Schedule
          </Button>
          <Button variant="outline" data-testid="button-navigation">
            <Navigation className="h-4 w-4 mr-2" />
            Navigation
          </Button>
          <Button data-testid="button-carer-settings">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Carer Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card data-testid="card-todays-clients">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Clients</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{carerMetrics?.todayVisits || 0}</div>
            <p className="text-xs text-muted-foreground">{carerMetrics?.completedTasks || 0} completed, {carerMetrics?.pendingTasks || 0} remaining</p>
          </CardContent>
        </Card>

        <Card data-testid="card-total-hours">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Hours Today</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{((carerMetrics?.hoursWorked || 0) / 20).toFixed(1)}</div>
            <p className="text-xs text-muted-foreground">Out of 8 scheduled</p>
          </CardContent>
        </Card>

        <Card data-testid="card-travel-distance">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Travel Distance</CardTitle>
            <MapPin className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12 km</div>
            <p className="text-xs text-muted-foreground">Optimized route</p>
          </CardContent>
        </Card>

        <Card data-testid="card-client-feedback">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Client Rating</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{carerMetrics?.clientSatisfaction || 0}</div>
            <p className="text-xs text-muted-foreground">Average this month</p>
          </CardContent>
        </Card>
      </div>

      {/* Today's Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-care-schedule">
          <CardHeader>
            <CardTitle>Today's Care Schedule</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-green-50 rounded border-l-4 border-green-500">
                <div>
                  <p className="text-sm font-medium">Mrs. Sharma - Personal Care</p>
                  <p className="text-xs text-muted-foreground">8:00 AM - 9:30 AM</p>
                  <p className="text-xs text-green-600">✓ Bath, medication, breakfast</p>
                </div>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </div>
              <div className="flex justify-between items-center p-3 bg-green-50 rounded border-l-4 border-green-500">
                <div>
                  <p className="text-sm font-medium">Mr. Patel - Companionship</p>
                  <p className="text-xs text-muted-foreground">11:00 AM - 12:00 PM</p>
                  <p className="text-xs text-green-600">✓ Conversation, light exercise</p>
                </div>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </div>
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded border-l-4 border-blue-500">
                <div>
                  <p className="text-sm font-medium">Mrs. Khan - Household Support</p>
                  <p className="text-xs text-muted-foreground">2:00 PM - 3:30 PM</p>
                  <p className="text-xs text-blue-600">→ Meal prep, light cleaning</p>
                </div>
                <Clock className="h-4 w-4 text-blue-500" />
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded border-l-4 border-gray-500">
                <div>
                  <p className="text-sm font-medium">Mr. Singh - Evening Care</p>
                  <p className="text-xs text-muted-foreground">6:00 PM - 7:30 PM</p>
                  <p className="text-xs text-gray-600">Dinner, medication, bedtime prep</p>
                </div>
                <Clock className="h-4 w-4 text-gray-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-care-notes">
          <CardHeader>
            <CardTitle>Recent Care Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-3 bg-blue-50 rounded">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium">Mrs. Sharma</p>
                    <p className="text-xs text-blue-600">Morning care completed</p>
                  </div>
                  <span className="text-xs text-muted-foreground">2 hours ago</span>
                </div>
                <p className="text-xs mt-1">Good appetite, stable mood. Enjoyed discussing her grandchildren during breakfast.</p>
              </div>
              <div className="p-3 bg-green-50 rounded">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium">Mr. Patel</p>
                    <p className="text-xs text-green-600">Companionship session</p>
                  </div>
                  <span className="text-xs text-muted-foreground">1 hour ago</span>
                </div>
                <p className="text-xs mt-1">Completed 10-minute walk in garden. Spirits high, no concerns reported.</p>
              </div>
              <div className="p-3 bg-amber-50 rounded">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium">Mrs. Joshi</p>
                    <p className="text-xs text-amber-600">Note for team</p>
                  </div>
                  <span className="text-xs text-muted-foreground">Yesterday</span>
                </div>
                <p className="text-xs mt-1">Family mentioned increased confusion in evenings. Recommend clinical review.</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Carer KPIs & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-carer-kpis">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5" />
              <span>Care Delivery KPIs</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm">Punctuality Rate</span>
                <span className="text-sm font-medium text-green-600">98%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Client Satisfaction</span>
                <span className="text-sm font-medium text-green-600">4.9/5</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Task Completion</span>
                <span className="text-sm font-medium text-green-600">100%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Documentation Rate</span>
                <span className="text-sm font-medium text-amber-600">97%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-quick-actions">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-check-in">
                <CheckCircle className="w-5 h-5 mb-1" />
                <span className="text-xs">Check In</span>
              </Button>
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-add-note">
                <MessageCircle className="w-5 h-5 mb-1" />
                <span className="text-xs">Add Note</span>
              </Button>
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-emergency-call">
                <Phone className="w-5 h-5 mb-1" />
                <span className="text-xs">Emergency Call</span>
              </Button>
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-report-concern">
                <AlertCircle className="w-5 h-5 mb-1" />
                <span className="text-xs">Report Concern</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Communications & Care Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-carer-communications">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MessageSquare className="h-5 w-5" />
              <span>Care Updates</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-3 bg-red-50 rounded border-l-4 border-red-500">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-red-800">Urgent: Client Concern</p>
                    <p className="text-xs text-red-600">Mrs. Joshi showing increased confusion</p>
                  </div>
                  <Button variant="outline" size="sm" data-testid="button-report-urgent">
                    <Phone className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="p-3 bg-amber-50 rounded border-l-4 border-amber-500">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-amber-800">Schedule Change</p>
                    <p className="text-xs text-amber-600">Tomorrow's 3 PM appointment moved to 4 PM</p>
                  </div>
                  <Button variant="outline" size="sm" data-testid="button-acknowledge-change">
                    <CheckCircle className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="p-3 bg-blue-50 rounded border-l-4 border-blue-500">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-blue-800">Team Message</p>
                    <p className="text-xs text-blue-600">Weekly team meeting tomorrow at 9 AM</p>
                  </div>
                  <Button variant="outline" size="sm" data-testid="button-respond-message">
                    <MessageSquare className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-care-tasks">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Heart className="h-5 w-5" />
              <span>Care Task Checklist</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-2 bg-green-50 rounded">
                <span className="text-sm">Personal hygiene assistance</span>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </div>
              <div className="flex justify-between items-center p-2 bg-green-50 rounded">
                <span className="text-sm">Medication reminders</span>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </div>
              <div className="flex justify-between items-center p-2 bg-green-50 rounded">
                <span className="text-sm">Meal preparation</span>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </div>
              <div className="flex justify-between items-center p-2 bg-blue-50 rounded">
                <span className="text-sm">Light housekeeping</span>
                <Clock className="h-4 w-4 text-blue-500" />
              </div>
              <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                <span className="text-sm">Companionship activities</span>
                <Clock className="h-4 w-4 text-gray-500" />
              </div>
              <div className="flex justify-between items-center p-2 bg-gray-50 rounded">
                <span className="text-sm">Safety checks</span>
                <Clock className="h-4 w-4 text-gray-500" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions for Daily Operations */}
      <QuickActionsWidget />

      {/* Shift Handover */}
      <ShiftHandoverModule />
    </div>
  );
}