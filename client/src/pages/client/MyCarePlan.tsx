import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useLocation } from "wouter";
import { ArrowLeft, Heart, Calendar, User, CheckCircle, Clock, Phone } from "lucide-react";

export default function MyCarePlan() {
  const [, setLocation] = useLocation();

  const carePlan = {
    title: "Comprehensive Elderly Care Plan",
    startDate: "2025-01-15",
    duration: "6 months",
    progress: 75,
    careTeam: [
      { name: "Nurse Anita Sharma", role: "Primary Caregiver", phone: "+91 98765 43210" },
      { name: "Dr. Meera Joshi", role: "Medical Consultant", phone: "+91 98765 43211" }
    ],
    goals: [
      { title: "Medication Management", status: "Completed", progress: 100 },
      { title: "Physical Therapy", status: "In Progress", progress: 80 },
      { title: "Nutrition Support", status: "In Progress", progress: 60 },
      { title: "Social Engagement", status: "Upcoming", progress: 30 }
    ],
    services: [
      { name: "Daily Medication Assistance", frequency: "2x daily", status: "Active" },
      { name: "Physical Therapy Sessions", frequency: "3x weekly", status: "Active" },
      { name: "Nutritional Counseling", frequency: "Weekly", status: "Active" },
      { name: "Companionship Visits", frequency: "Daily", status: "Active" }
    ]
  };

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button 
              variant="outline" 
              onClick={() => setLocation("/?role=client&quick=true")}
              data-testid="button-back-dashboard"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">My Care Plan</h1>
              <p className="text-gray-600">Your personalized healthcare journey</p>
            </div>
          </div>
          <Button data-testid="button-contact-team">
            <Phone className="h-4 w-4 mr-2" />
            Contact Care Team
          </Button>
        </div>

        {/* Plan Overview */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Heart className="h-5 w-5 mr-2" />
              {carePlan.title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <p className="text-sm text-gray-600">Start Date</p>
                <p className="font-semibold">{new Date(carePlan.startDate).toLocaleDateString('en-IN')}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Duration</p>
                <p className="font-semibold">{carePlan.duration}</p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Overall Progress</p>
                <div className="mt-2">
                  <Progress value={carePlan.progress} className="h-2" />
                  <p className="text-sm text-gray-600 mt-1">{carePlan.progress}% Complete</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Care Goals */}
          <Card>
            <CardHeader>
              <CardTitle>Care Goals & Progress</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {carePlan.goals.map((goal, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold">{goal.title}</h3>
                    <Badge variant={
                      goal.status === 'Completed' ? 'default' :
                      goal.status === 'In Progress' ? 'secondary' : 'outline'
                    }>
                      {goal.status}
                    </Badge>
                  </div>
                  <Progress value={goal.progress} className="h-2" />
                  <p className="text-sm text-gray-600 mt-1">{goal.progress}% Complete</p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Care Team */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <User className="h-5 w-5 mr-2" />
                Your Care Team
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {carePlan.careTeam.map((member, index) => (
                <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <span className="text-blue-600 font-semibold">
                        {member.name.split(' ').map(n => n[0]).join('')}
                      </span>
                    </div>
                    <div>
                      <h3 className="font-semibold">{member.name}</h3>
                      <p className="text-sm text-gray-600">{member.role}</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" data-testid={`button-contact-${index}`}>
                    <Phone className="h-4 w-4 mr-1" />
                    Call
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Active Services */}
        <Card>
          <CardHeader>
            <CardTitle>Active Care Services</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {carePlan.services.map((service, index) => (
                <div key={index} className="border rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold">{service.name}</h3>
                    <Badge variant="default">{service.status}</Badge>
                  </div>
                  <p className="text-sm text-gray-600">Frequency: {service.frequency}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Next Appointments */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Calendar className="h-5 w-5 mr-2" />
              Upcoming Appointments
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-semibold">Physical Therapy Session</p>
                  <p className="text-sm text-gray-600">Tomorrow, 10:00 AM</p>
                </div>
                <Button size="sm" variant="outline" data-testid="button-reschedule-1">
                  Reschedule
                </Button>
              </div>
              <div className="flex items-center justify-between p-3 border rounded-lg">
                <div>
                  <p className="font-semibold">Nutritional Counseling</p>
                  <p className="text-sm text-gray-600">Friday, 2:00 PM</p>
                </div>
                <Button size="sm" variant="outline" data-testid="button-reschedule-2">
                  Reschedule
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}