import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { ArrowLeft, Calendar, Clock, MapPin, Phone, CheckCircle, AlertCircle } from "lucide-react";

export default function TodaySchedule() {
  const [, setLocation] = useLocation();

  const todayVisits = [
    { 
      id: 1, 
      client: "Mrs. Priya Sharma", 
      time: "09:00 AM", 
      duration: "60 min", 
      address: "123 MG Road, Mumbai", 
      type: "Medication Assist", 
      status: "Completed",
      phone: "+91 98765 43210"
    },
    { 
      id: 2, 
      client: "Mr. Rajesh Kumar", 
      time: "11:30 AM", 
      duration: "90 min", 
      address: "456 Park Street, Mumbai", 
      type: "Physical Therapy", 
      status: "In Progress",
      phone: "+91 98765 43211"
    },
    { 
      id: 3, 
      client: "Mrs. Sunita Devi", 
      time: "02:00 PM", 
      duration: "45 min", 
      address: "789 Hill Road, Mumbai", 
      type: "Personal Care", 
      status: "Upcoming",
      phone: "+91 98765 43212"
    },
    { 
      id: 4, 
      client: "Mr. Amit Patel", 
      time: "04:30 PM", 
      duration: "30 min", 
      address: "321 Beach Road, Mumbai", 
      type: "Medication Check", 
      status: "Upcoming",
      phone: "+91 98765 43213"
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'default';
      case 'In Progress': return 'secondary';
      case 'Upcoming': return 'outline';
      default: return 'outline';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Completed': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'In Progress': return <Clock className="h-4 w-4 text-blue-600" />;
      case 'Upcoming': return <AlertCircle className="h-4 w-4 text-orange-600" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button 
              variant="outline" 
              onClick={() => setLocation("/?role=care_team_member&quick=true")}
              data-testid="button-back-dashboard"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Today's Schedule</h1>
              <p className="text-gray-600">Your scheduled client visits for today</p>
            </div>
          </div>
          <Badge variant="outline" className="px-3 py-1">
            {new Date().toLocaleDateString('en-IN')}
          </Badge>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-blue-600">4</p>
              <p className="text-sm text-gray-600">Total Visits</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-green-600">1</p>
              <p className="text-sm text-gray-600">Completed</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-blue-600">1</p>
              <p className="text-sm text-gray-600">In Progress</p>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4 text-center">
              <p className="text-2xl font-bold text-orange-600">2</p>
              <p className="text-sm text-gray-600">Upcoming</p>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-4">
          {todayVisits.map((visit) => (
            <Card key={visit.id} className={visit.status === 'In Progress' ? 'border-blue-500 shadow-lg' : ''}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {getStatusIcon(visit.status)}
                    <div>
                      <h3 className="text-lg font-semibold">{visit.client}</h3>
                      <p className="text-sm text-gray-600">{visit.type}</p>
                    </div>
                  </div>
                  <Badge variant={getStatusColor(visit.status)}>
                    {visit.status}
                  </Badge>
                </div>

                <div className="mt-4 grid grid-cols-1 md:grid-cols-4 gap-4 text-sm">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-4 w-4 text-gray-500" />
                    <span>{visit.time} ({visit.duration})</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MapPin className="h-4 w-4 text-gray-500" />
                    <span className="truncate">{visit.address}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Phone className="h-4 w-4 text-gray-500" />
                    <span>{visit.phone}</span>
                  </div>
                  <div className="flex space-x-2">
                    {visit.status === 'Upcoming' && (
                      <Button size="sm" data-testid={`button-start-${visit.id}`}>
                        Start Visit
                      </Button>
                    )}
                    {visit.status === 'In Progress' && (
                      <Button size="sm" data-testid={`button-complete-${visit.id}`}>
                        Complete Visit
                      </Button>
                    )}
                    <Button size="sm" variant="outline" data-testid={`button-navigate-${visit.id}`}>
                      <MapPin className="h-4 w-4 mr-1" />
                      Navigate
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-3">
            <Button data-testid="button-emergency-contact">
              Emergency Contact
            </Button>
            <Button variant="outline" data-testid="button-report-issue">
              Report Issue
            </Button>
            <Button variant="outline" data-testid="button-request-backup">
              Request Backup
            </Button>
            <Button variant="outline" data-testid="button-update-availability">
              Update Availability
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}