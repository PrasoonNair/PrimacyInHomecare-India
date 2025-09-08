import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Heart, Clock, CheckCircle, MapPin, MessageCircle, Star } from "lucide-react";

export default function CarerDashboard() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Carer Dashboard</h1>
          <p className="text-muted-foreground">Direct care delivery and client interaction</p>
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
            <div className="text-2xl font-bold">6</div>
            <p className="text-xs text-muted-foreground">4 completed, 2 remaining</p>
          </CardContent>
        </Card>

        <Card data-testid="card-total-hours">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Hours Today</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">6.5</div>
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
            <div className="text-2xl font-bold">4.9</div>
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

      {/* Care Tasks & Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-care-tasks">
          <CardHeader>
            <CardTitle>Care Task Checklist</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center">
                <span className="text-sm">Personal hygiene assistance</span>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Medication reminders</span>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Meal preparation</span>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Light housekeeping</span>
                <Clock className="h-4 w-4 text-blue-500" />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Companionship activities</span>
                <Clock className="h-4 w-4 text-gray-500" />
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Safety checks</span>
                <Clock className="h-4 w-4 text-gray-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-performance-summary">
          <CardHeader>
            <CardTitle>Performance Summary</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-green-50 rounded">
                <div className="text-lg font-bold text-green-600">98%</div>
                <div className="text-xs text-green-800">Punctuality</div>
              </div>
              <div className="text-center p-3 bg-blue-50 rounded">
                <div className="text-lg font-bold text-blue-600">4.9</div>
                <div className="text-xs text-blue-800">Client Rating</div>
              </div>
              <div className="text-center p-3 bg-purple-50 rounded">
                <div className="text-lg font-bold text-purple-600">100%</div>
                <div className="text-xs text-purple-800">Task Completion</div>
              </div>
              <div className="text-center p-3 bg-orange-50 rounded">
                <div className="text-lg font-bold text-orange-600">97%</div>
                <div className="text-xs text-orange-800">Documentation</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}