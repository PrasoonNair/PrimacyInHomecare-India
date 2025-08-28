import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import RoleSpecificShiftCalendar from "@/components/calendar/RoleSpecificShiftCalendar";
import { 
  Calendar,
  Clock, 
  User,
  Phone,
  MessageCircle,
  Heart,
  Star,
  AlertCircle,
  CheckCircle,
  Plus,
  Edit,
  Camera
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useUser } from "@/hooks/use-user";
import { useToast } from "@/hooks/use-toast";
import { useMobileDetect } from "@/hooks/useMobileDetect";
import { TouchButton } from "@/components/mobile/TouchOptimized";
import { apiRequest } from "@/lib/queryClient";

export default function ClientShiftCalendar() {
  const { user } = useUser();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isMobile } = useMobileDetect();
  const [feedbackText, setFeedbackText] = useState("");
  const [selectedRating, setSelectedRating] = useState<number>(5);

  // Fetch today's care visits
  const { data: todaysVisits = [] } = useQuery({
    queryKey: ["/api/shifts/today", { clientId: user?.id }],
  });

  // Fetch upcoming visits
  const { data: upcomingVisits = [] } = useQuery({
    queryKey: ["/api/shifts/upcoming", { clientId: user?.id, days: 7 }],
  });

  // Fetch current caregiver
  const { data: currentCaregiver } = useQuery({
    queryKey: ["/api/shifts/current-caregiver", { clientId: user?.id }],
  });

  // Fetch care team information
  const { data: careTeam = [] } = useQuery({
    queryKey: ["/api/clients/care-team", { clientId: user?.id }],
  });

  // Submit feedback mutation
  const feedbackMutation = useMutation({
    mutationFn: async ({ shiftId, rating, comment }: { shiftId: string; rating: number; comment: string }) => {
      return await apiRequest(`/api/shifts/${shiftId}/feedback`, 'POST', { rating, comment });
    },
    onSuccess: () => {
      toast({
        title: "Feedback Submitted",
        description: "Thank you for your feedback!",
      });
      setFeedbackText("");
      setSelectedRating(5);
      queryClient.invalidateQueries({ queryKey: ["/api/shifts"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit feedback",
        variant: "destructive",
      });
    },
  });

  // Request service mutation
  const requestServiceMutation = useMutation({
    mutationFn: async ({ type, urgency, description }: { type: string; urgency: string; description: string }) => {
      return await apiRequest('/api/service-requests', 'POST', { type, urgency, description, clientId: user?.id });
    },
    onSuccess: () => {
      toast({
        title: "Service Request Submitted",
        description: "Your request has been sent to the care team",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit request",
        variant: "destructive",
      });
    },
  });

  const getNextVisit = () => {
    const now = new Date();
    const upcoming = todaysVisits
      .filter((visit: any) => new Date(`${visit.date}T${visit.startTime}`) > now)
      .sort((a: any, b: any) => 
        new Date(`${a.date}T${a.startTime}`).getTime() - new Date(`${b.date}T${b.startTime}`).getTime()
      );
    return upcoming[0];
  };

  const getCurrentVisit = () => {
    const now = new Date();
    return todaysVisits.find((visit: any) => {
      const startTime = new Date(`${visit.date}T${visit.startTime}`);
      const endTime = new Date(`${visit.date}T${visit.endTime}`);
      return now >= startTime && now <= endTime && visit.status === 'started';
    });
  };

  const nextVisit = getNextVisit();
  const currentVisit = getCurrentVisit();

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">My Care Schedule</h1>
          <p className="text-gray-600">
            Welcome, {user?.firstName || 'Client'} • {new Date().toLocaleDateString()}
          </p>
        </div>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline" className="bg-primary text-primary-foreground hover:bg-primary/90">
              <Plus className="h-4 w-4 mr-2" />
              Request Service
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Request Additional Service</DialogTitle>
              <DialogDescription>
                Let us know what you need and we'll arrange it for you.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Service Type</label>
                <select 
                  className="w-full p-2 border rounded-md mt-1"
                  defaultValue=""
                >
                  <option value="">Select service type</option>
                  <option value="medical">Medical Care</option>
                  <option value="personal">Personal Care</option>
                  <option value="companionship">Companionship</option>
                  <option value="household">Household Help</option>
                  <option value="emergency">Emergency</option>
                </select>
              </div>
              
              <div>
                <label className="text-sm font-medium">Urgency</label>
                <select 
                  className="w-full p-2 border rounded-md mt-1"
                  defaultValue="medium"
                >
                  <option value="low">Low - Within a week</option>
                  <option value="medium">Medium - Within 2-3 days</option>
                  <option value="high">High - Today</option>
                  <option value="urgent">Urgent - Right now</option>
                </select>
              </div>

              <div>
                <label className="text-sm font-medium">Description</label>
                <Textarea 
                  placeholder="Please describe what you need..."
                  className="mt-1"
                />
              </div>

              <Button className="w-full">
                Submit Request
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Current Visit Alert */}
      {currentVisit && (
        <Alert className="border-green-200 bg-green-50">
          <Heart className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            <div className="flex items-center justify-between">
              <span>
                <strong>{currentVisit.caregiverName}</strong> is currently providing care
                <br />
                <span className="text-sm">
                  Started at {currentVisit.actualStartTime} • Until {currentVisit.endTime}
                </span>
              </span>
              {currentVisit.caregiverPhone && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(`tel:${currentVisit.caregiverPhone}`, '_self')}
                >
                  <Phone className="h-3 w-3 mr-1" />
                  Call
                </Button>
              )}
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Next Visit Alert */}
      {nextVisit && !currentVisit && (
        <Alert className="border-blue-200 bg-blue-50">
          <Clock className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            <div className="flex items-center justify-between">
              <span>
                Next visit: <strong>{nextVisit.caregiverName}</strong> at {nextVisit.startTime}
                <br />
                <span className="text-sm">{nextVisit.shiftType} care • {nextVisit.estimatedHours}h</span>
              </span>
              <div className="flex gap-2">
                {nextVisit.caregiverPhone && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(`tel:${nextVisit.caregiverPhone}`, '_self')}
                  >
                    <Phone className="h-3 w-3" />
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(`sms:${nextVisit.caregiverPhone}`, '_self')}
                >
                  <MessageCircle className="h-3 w-3" />
                </Button>
              </div>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Today's Care Summary */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Calendar className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{todaysVisits.length}</div>
                <div className="text-sm text-gray-600">Today's Visits</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <User className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{careTeam.length}</div>
                <div className="text-sm text-gray-600">Care Team</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <Heart className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">4.9</div>
                <div className="text-sm text-gray-600">Care Rating</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Today's Schedule (Mobile Optimized) */}
      {isMobile && todaysVisits.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Today's Care Visits
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {todaysVisits.map((visit: any) => (
                <div key={visit.id} className="p-4 border rounded-lg space-y-3">
                  {/* Visit Header */}
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">{visit.caregiverName}</h3>
                      <p className="text-sm text-gray-600">
                        {visit.startTime} - {visit.endTime} • {visit.shiftType}
                      </p>
                    </div>
                    <Badge className={
                      visit.status === 'completed' ? 'bg-green-500 text-white' :
                      visit.status === 'started' ? 'bg-blue-500 text-white' :
                      'bg-gray-500 text-white'
                    }>
                      {visit.status}
                    </Badge>
                  </div>

                  {/* Contact Buttons */}
                  <div className="flex gap-2">
                    {visit.caregiverPhone && (
                      <>
                        <TouchButton
                          variant="outline"
                          size="sm"
                          onClick={() => window.open(`tel:${visit.caregiverPhone}`, '_self')}
                          className="flex-1"
                          hapticFeedback={true}
                        >
                          <Phone className="h-3 w-3 mr-1" />
                          Call
                        </TouchButton>
                        <TouchButton
                          variant="outline"
                          size="sm"
                          onClick={() => window.open(`sms:${visit.caregiverPhone}`, '_self')}
                          className="flex-1"
                          hapticFeedback={true}
                        >
                          <MessageCircle className="h-3 w-3 mr-1" />
                          Text
                        </TouchButton>
                      </>
                    )}
                  </div>

                  {/* Feedback Section for Completed Visits */}
                  {visit.status === 'completed' && !visit.clientFeedback && (
                    <div className="bg-yellow-50 p-3 rounded border">
                      <h4 className="font-medium text-sm mb-2">Rate this visit</h4>
                      <div className="flex items-center gap-2 mb-2">
                        {[1,2,3,4,5].map((star) => (
                          <button
                            key={star}
                            onClick={() => setSelectedRating(star)}
                            className="focus:outline-none"
                          >
                            <Star
                              className={`h-5 w-5 ${
                                star <= selectedRating 
                                  ? 'text-yellow-400 fill-current' 
                                  : 'text-gray-300'
                              }`}
                            />
                          </button>
                        ))}
                      </div>
                      <Textarea
                        placeholder="How was your care today? (optional)"
                        value={feedbackText}
                        onChange={(e) => setFeedbackText(e.target.value)}
                        className="mb-2"
                        rows={2}
                      />
                      <Button
                        size="sm"
                        onClick={() => {
                          feedbackMutation.mutate({
                            shiftId: visit.id,
                            rating: selectedRating,
                            comment: feedbackText
                          });
                        }}
                        disabled={feedbackMutation.isPending}
                        className="w-full"
                      >
                        Submit Feedback
                      </Button>
                    </div>
                  )}

                  {/* Special Instructions */}
                  {visit.specialInstructions && (
                    <div className="bg-blue-50 p-2 rounded border text-sm">
                      <strong>Care Notes:</strong> {visit.specialInstructions}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Emergency Contact */}
      <Card className="border-red-200 bg-red-50">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-red-100 rounded-lg">
                <AlertCircle className="h-5 w-5 text-red-600" />
              </div>
              <div>
                <h3 className="font-medium text-red-800">24/7 Emergency Support</h3>
                <p className="text-sm text-red-700">Available anytime you need immediate help</p>
              </div>
            </div>
            <Button
              onClick={() => window.open('tel:+911234567890', '_self')}
              className="bg-red-600 hover:bg-red-700 text-white"
            >
              <Phone className="h-4 w-4 mr-2" />
              Call Now
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Care Team */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Your Care Team
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {careTeam.map((member: any) => (
              <div key={member.id} className="flex items-center gap-3 p-3 border rounded-lg">
                <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                  <User className="h-6 w-6 text-gray-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-medium">{member.name}</h3>
                  <p className="text-sm text-gray-600">{member.role}</p>
                  <p className="text-sm text-gray-600">{member.specialization}</p>
                </div>
                {member.phone && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(`tel:${member.phone}`, '_self')}
                  >
                    <Phone className="h-3 w-3" />
                  </Button>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Main Calendar */}
      <Tabs defaultValue="calendar" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="calendar">Calendar View</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming Visits</TabsTrigger>
        </TabsList>

        <TabsContent value="calendar">
          <RoleSpecificShiftCalendar 
            userRole="client" 
            clientId={user?.id}
          />
        </TabsContent>

        <TabsContent value="upcoming">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Care Visits</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {upcomingVisits.map((visit: any) => (
                  <div key={visit.id} className="flex items-center gap-4 p-4 border rounded-lg">
                    <div className="flex-1">
                      <h3 className="font-medium">{visit.caregiverName}</h3>
                      <p className="text-sm text-gray-600">
                        {new Date(visit.date).toLocaleDateString()} • {visit.startTime} - {visit.endTime}
                      </p>
                      <p className="text-sm text-gray-600">{visit.shiftType} Care • {visit.estimatedHours}h</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{visit.status}</Badge>
                      {visit.caregiverPhone && (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => window.open(`tel:${visit.caregiverPhone}`, '_self')}
                        >
                          <Phone className="h-3 w-3" />
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
                {upcomingVisits.length === 0 && (
                  <p className="text-center text-gray-600 py-8">
                    No upcoming visits scheduled. Contact your care coordinator if you need to schedule care.
                  </p>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}