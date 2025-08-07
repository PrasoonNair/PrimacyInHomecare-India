import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { 
  Calendar as CalendarIcon,
  Clock,
  User,
  MapPin,
  Phone,
  Star,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  CheckCircle
} from "lucide-react";
import { useState } from "react";
import { format, addDays, isSameDay } from "date-fns";

interface Visit {
  id: string;
  date: Date;
  time: string;
  duration: string;
  careProvider: string;
  services: string[];
  status: 'scheduled' | 'confirmed' | 'completed' | 'cancelled';
  notes?: string;
}

interface Preference {
  id: string;
  type: 'time' | 'provider' | 'day';
  value: string;
  reason?: string;
}

export function SmartScheduler() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [viewMode, setViewMode] = useState<'week' | 'month'>('week');

  // Sample data - in production, this would come from API
  const upcomingVisits: Visit[] = [
    {
      id: "V001",
      date: new Date(),
      time: "09:00 AM",
      duration: "2 hours",
      careProvider: "Nurse Anjali Patel",
      services: ["Personal Care", "Medication Management"],
      status: "confirmed"
    },
    {
      id: "V002",
      date: addDays(new Date(), 1),
      time: "02:00 PM",
      duration: "1.5 hours",
      careProvider: "Physiotherapist Dr. Rahul",
      services: ["Physiotherapy", "Exercise Training"],
      status: "scheduled"
    },
    {
      id: "V003",
      date: addDays(new Date(), 2),
      time: "10:00 AM",
      duration: "2 hours",
      careProvider: "Nurse Meera Singh",
      services: ["Health Monitoring", "Personal Care"],
      status: "scheduled"
    },
    {
      id: "V004",
      date: addDays(new Date(), 3),
      time: "04:00 PM",
      duration: "1 hour",
      careProvider: "Care Worker Priya Verma",
      services: ["Companionship", "Meal Preparation"],
      status: "scheduled"
    }
  ];

  const preferences: Preference[] = [
    {
      id: "P001",
      type: "time",
      value: "Morning visits preferred (9 AM - 12 PM)",
      reason: "More alert and energetic in mornings"
    },
    {
      id: "P002",
      type: "provider",
      value: "Prefers female care providers",
      reason: "Cultural preference"
    },
    {
      id: "P003",
      type: "day",
      value: "No visits on Sundays",
      reason: "Family visiting day"
    }
  ];

  const todayVisit = upcomingVisits.find(v => isSameDay(v.date, new Date()));
  const nextVisit = upcomingVisits.find(v => v.date > new Date());

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return 'default';
      case 'scheduled': return 'secondary';
      case 'completed': return 'outline';
      case 'cancelled': return 'destructive';
      default: return 'outline';
    }
  };

  const handleReschedule = (visitId: string) => {
    console.log('Rescheduling visit:', visitId);
    // In production, this would open a rescheduling modal
  };

  const handleConfirm = (visitId: string) => {
    console.log('Confirming visit:', visitId);
    // In production, this would update the visit status
  };

  return (
    <div className="space-y-6">
      {/* Today's Visit Highlight */}
      {todayVisit && (
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <AlertCircle className="h-5 w-5 mr-2 text-blue-600" />
                Today's Visit
              </div>
              <Badge variant={getStatusColor(todayVisit.status)}>
                {todayVisit.status}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center text-sm">
                  <Clock className="h-4 w-4 mr-2 text-gray-600" />
                  <span>{todayVisit.time} ({todayVisit.duration})</span>
                </div>
                <div className="flex items-center text-sm">
                  <User className="h-4 w-4 mr-2 text-gray-600" />
                  <span>{todayVisit.careProvider}</span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="text-sm">
                  <strong>Services:</strong>
                  <div className="flex flex-wrap gap-1 mt-1">
                    {todayVisit.services.map((service, index) => (
                      <Badge key={index} variant="outline" className="text-xs">
                        {service}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="flex gap-2 mt-4">
              <Button size="sm" variant="outline">
                <Phone className="h-4 w-4 mr-1" />
                Contact Provider
              </Button>
              {todayVisit.status === 'scheduled' && (
                <Button size="sm" onClick={() => handleConfirm(todayVisit.id)}>
                  <CheckCircle className="h-4 w-4 mr-1" />
                  Confirm Visit
                </Button>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Calendar View */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <div className="flex items-center">
                <CalendarIcon className="h-5 w-5 mr-2" />
                Schedule Calendar
              </div>
              <div className="flex gap-1">
                <Button 
                  size="sm" 
                  variant={viewMode === 'week' ? 'default' : 'outline'}
                  onClick={() => setViewMode('week')}
                >
                  Week
                </Button>
                <Button 
                  size="sm" 
                  variant={viewMode === 'month' ? 'default' : 'outline'}
                  onClick={() => setViewMode('month')}
                >
                  Month
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              className="rounded-md border"
              modifiers={{
                hasVisit: upcomingVisits.map(v => v.date)
              }}
              modifiersStyles={{
                hasVisit: {
                  backgroundColor: '#3b82f6',
                  color: 'white',
                  fontWeight: 'bold'
                }
              }}
            />
          </CardContent>
        </Card>

        {/* Upcoming Visits List */}
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Visits</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {upcomingVisits.map((visit) => (
                <div key={visit.id} className="border rounded-lg p-3 hover:shadow-md transition-shadow">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <CalendarIcon className="h-4 w-4 text-gray-600" />
                        <span className="font-medium">
                          {format(visit.date, 'EEEE, MMM dd')}
                        </span>
                        <Badge variant={getStatusColor(visit.status)} className="text-xs">
                          {visit.status}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                        <div className="flex items-center">
                          <Clock className="h-3 w-3 mr-1" />
                          {visit.time}
                        </div>
                        <div className="flex items-center">
                          <User className="h-3 w-3 mr-1" />
                          {visit.careProvider}
                        </div>
                      </div>
                      <div className="mt-2">
                        <div className="flex flex-wrap gap-1">
                          {visit.services.map((service, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {service}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                    <div className="ml-2">
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => handleReschedule(visit.id)}
                        data-testid={`button-reschedule-${visit.id}`}
                      >
                        Reschedule
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Preferences Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Star className="h-5 w-5 mr-2" />
            Your Scheduling Preferences
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {preferences.map((pref) => (
              <div key={pref.id} className="bg-gray-50 rounded-lg p-3">
                <div className="flex items-start">
                  <div className={`p-2 rounded-lg mr-3 ${
                    pref.type === 'time' ? 'bg-blue-100' : 
                    pref.type === 'provider' ? 'bg-green-100' : 
                    'bg-purple-100'
                  }`}>
                    {pref.type === 'time' ? <Clock className="h-4 w-4" /> :
                     pref.type === 'provider' ? <User className="h-4 w-4" /> :
                     <CalendarIcon className="h-4 w-4" />}
                  </div>
                  <div className="flex-1">
                    <p className="font-medium text-sm">{pref.value}</p>
                    {pref.reason && (
                      <p className="text-xs text-gray-500 mt-1">{pref.reason}</p>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-4 flex justify-end">
            <Button variant="outline" size="sm">
              Update Preferences
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">{upcomingVisits.length}</div>
            <p className="text-sm text-gray-600">Visits this week</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">3</div>
            <p className="text-sm text-gray-600">Regular providers</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">98%</div>
            <p className="text-sm text-gray-600">Attendance rate</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="pt-6">
            <div className="text-2xl font-bold">4.8</div>
            <p className="text-sm text-gray-600">Satisfaction score</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default SmartScheduler;