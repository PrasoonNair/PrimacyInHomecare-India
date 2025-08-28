import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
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
  Camera,
  FileText,
  Bell,
  MapPin,
  Activity,
  TrendingUp
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useUser } from "@/hooks/use-user";
import { useToast } from "@/hooks/use-toast";
import { useMobileDetect } from "@/hooks/useMobileDetect";
import { TouchButton } from "@/components/mobile/TouchOptimized";
import { apiRequest } from "@/lib/queryClient";

export default function FamilyShiftCalendar() {
  const { user } = useUser();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isMobile } = useMobileDetect();
  const [selectedClientId, setSelectedClientId] = useState<string>("");
  const [concernText, setConcernText] = useState("");

  // Fetch family members/clients
  const { data: familyMembers = [] } = useQuery({
    queryKey: ["/api/family/members", { familyId: user?.id }],
  });

  // Set default client if not selected and we have family members
  const clientId = selectedClientId || familyMembers[0]?.id;

  // Fetch today's care visits for selected family member
  const { data: todaysVisits = [] } = useQuery({
    queryKey: ["/api/shifts/today", { clientId }],
    enabled: !!clientId,
  });

  // Fetch upcoming visits
  const { data: upcomingVisits = [] } = useQuery({
    queryKey: ["/api/shifts/upcoming", { clientId, days: 7 }],
    enabled: !!clientId,
  });

  // Fetch current caregiver
  const { data: currentCaregiver } = useQuery({
    queryKey: ["/api/shifts/current-caregiver", { clientId }],
    enabled: !!clientId,
  });

  // Fetch care updates/notes
  const { data: careUpdates = [] } = useQuery({
    queryKey: ["/api/care/updates", { clientId, days: 3 }],
    enabled: !!clientId,
  });

  // Fetch family notifications
  const { data: notifications = [] } = useQuery({
    queryKey: ["/api/family/notifications", { familyId: user?.id }],
  });

  // Submit concern mutation
  const concernMutation = useMutation({
    mutationFn: async ({ concern, urgency }: { concern: string; urgency: string }) => {
      return await apiRequest('/api/family/concerns', 'POST', { 
        concern, 
        urgency, 
        clientId, 
        familyMemberId: user?.id 
      });
    },
    onSuccess: () => {
      toast({
        title: "Concern Submitted",
        description: "Your concern has been sent to the care team",
      });
      setConcernText("");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to submit concern",
        variant: "destructive",
      });
    },
  });

  // Request update mutation  
  const updateRequestMutation = useMutation({
    mutationFn: async ({ type }: { type: string }) => {
      return await apiRequest('/api/family/update-requests', 'POST', { 
        type, 
        clientId, 
        requestedBy: user?.id 
      });
    },
    onSuccess: () => {
      toast({
        title: "Update Requested",
        description: "The care team will provide an update shortly",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error", 
        description: error.message || "Failed to request update",
        variant: "destructive",
      });
    },
  });

  const selectedClient = familyMembers.find((member: any) => member.id === clientId);
  
  const getCurrentVisit = () => {
    const now = new Date();
    return todaysVisits.find((visit: any) => {
      const startTime = new Date(`${visit.date}T${visit.startTime}`);
      const endTime = new Date(`${visit.date}T${visit.endTime}`);
      return now >= startTime && now <= endTime && visit.status === 'started';
    });
  };

  const getNextVisit = () => {
    const now = new Date();
    const upcoming = todaysVisits
      .filter((visit: any) => new Date(`${visit.date}T${visit.startTime}`) > now)
      .sort((a: any, b: any) => 
        new Date(`${a.date}T${a.startTime}`).getTime() - new Date(`${b.date}T${b.startTime}`).getTime()
      );
    return upcoming[0];
  };

  const currentVisit = getCurrentVisit();
  const nextVisit = getNextVisit();

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">Family Care Dashboard</h1>
          <p className="text-gray-600">
            Monitor and stay connected with your loved one's care
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          {/* Family Member Selector */}
          {familyMembers.length > 1 && (
            <Select value={selectedClientId} onValueChange={setSelectedClientId}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Select family member" />
              </SelectTrigger>
              <SelectContent>
                {familyMembers.map((member: any) => (
                  <SelectItem key={member.id} value={member.id}>
                    {member.firstName} {member.lastName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {/* Report Concern */}
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="outline">
                <AlertCircle className="h-4 w-4 mr-2" />
                Report Concern
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Report a Concern</DialogTitle>
                <DialogDescription>
                  Let the care team know about any concerns or observations.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Urgency Level</label>
                  <Select defaultValue="medium">
                    <SelectTrigger className="mt-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low - General observation</SelectItem>
                      <SelectItem value="medium">Medium - Requires attention</SelectItem>
                      <SelectItem value="high">High - Urgent concern</SelectItem>
                      <SelectItem value="emergency">Emergency - Immediate action needed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium">Describe your concern</label>
                  <Textarea 
                    placeholder="Please provide details about what you've observed or your concerns..."
                    value={concernText}
                    onChange={(e) => setConcernText(e.target.value)}
                    className="mt-1"
                    rows={4}
                  />
                </div>

                <Button 
                  className="w-full"
                  onClick={() => concernMutation.mutate({ concern: concernText, urgency: "medium" })}
                  disabled={!concernText.trim() || concernMutation.isPending}
                >
                  Submit Concern
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Family Member Info */}
      {selectedClient && (
        <Card className="bg-gradient-to-r from-blue-50 to-purple-50">
          <CardContent className="p-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
                <User className="h-8 w-8 text-gray-600" />
              </div>
              <div className="flex-1">
                <h2 className="text-xl font-semibold">
                  {selectedClient.firstName} {selectedClient.lastName}
                </h2>
                <p className="text-gray-600">Age: {selectedClient.age} • {selectedClient.careLevel} Care</p>
                <p className="text-sm text-gray-600">{selectedClient.medicalConditions}</p>
              </div>
              <div className="text-right">
                <div className="text-sm text-gray-600">Emergency Contact</div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => window.open(`tel:${selectedClient.emergencyContact}`, '_self')}
                >
                  <Phone className="h-3 w-3 mr-1" />
                  {selectedClient.emergencyContact}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Active Notifications */}
      {notifications.length > 0 && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-800">
              <Bell className="h-5 w-5" />
              Recent Updates
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {notifications.slice(0, 3).map((notification: any) => (
                <div key={notification.id} className="flex items-start gap-3 p-2 bg-white rounded border">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm">{notification.message}</p>
                    <p className="text-xs text-gray-600">{notification.timestamp}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Current Care Status */}
      {currentVisit && (
        <Alert className="border-green-200 bg-green-50">
          <Activity className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            <div className="flex items-center justify-between">
              <span>
                <strong>{currentVisit.caregiverName}</strong> is currently providing care
                <br />
                <span className="text-sm">
                  Started at {currentVisit.actualStartTime} • {currentVisit.shiftType} care
                </span>
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => updateRequestMutation.mutate({ type: "current_status" })}
                >
                  Request Update
                </Button>
                {currentVisit.caregiverPhone && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.open(`tel:${currentVisit.caregiverPhone}`, '_self')}
                  >
                    <Phone className="h-3 w-3" />
                  </Button>
                )}
              </div>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Next Visit Info */}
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
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const address = encodeURIComponent(nextVisit.location || '');
                  window.open(`https://maps.google.com/?q=${address}`, '_blank');
                }}
              >
                <MapPin className="h-3 w-3 mr-1" />
                Location
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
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
                <Heart className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">4.9</div>
                <div className="text-sm text-gray-600">Care Rating</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <User className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">3</div>
                <div className="text-sm text-gray-600">Care Team</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-100 rounded-lg">
                <TrendingUp className="h-5 w-5 text-yellow-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">98%</div>
                <div className="text-sm text-gray-600">Attendance</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Care Updates */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Recent Care Updates
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {careUpdates.map((update: any) => (
              <div key={update.id} className="flex items-start gap-3 p-3 bg-gray-50 rounded-lg">
                <div className="w-2 h-2 bg-blue-500 rounded-full mt-2 flex-shrink-0" />
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-medium text-sm">{update.caregiverName}</h4>
                    <span className="text-xs text-gray-600">{update.timestamp}</span>
                  </div>
                  <p className="text-sm text-gray-700">{update.notes}</p>
                  {update.photos && update.photos.length > 0 && (
                    <div className="flex gap-2 mt-2">
                      {update.photos.map((photo: string, index: number) => (
                        <div key={index} className="w-16 h-16 bg-gray-200 rounded border flex items-center justify-center">
                          <Camera className="h-4 w-4 text-gray-600" />
                        </div>
                      ))}
                    </div>
                  )}
                  {update.rating && (
                    <div className="flex items-center gap-1 mt-2">
                      <span className="text-xs text-gray-600">Visit rating:</span>
                      {[1,2,3,4,5].map((star) => (
                        <Star
                          key={star}
                          className={`h-3 w-3 ${
                            star <= update.rating 
                              ? 'text-yellow-400 fill-current' 
                              : 'text-gray-300'
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {careUpdates.length === 0 && (
              <p className="text-center text-gray-600 py-4">
                No recent updates. The care team will share updates after each visit.
              </p>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Main Calendar */}
      <Tabs defaultValue="calendar" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="calendar">Calendar View</TabsTrigger>
          <TabsTrigger value="updates">Care Updates</TabsTrigger>
          <TabsTrigger value="team">Care Team</TabsTrigger>
        </TabsList>

        <TabsContent value="calendar">
          <RoleSpecificShiftCalendar 
            userRole="family_member" 
            clientId={clientId}
          />
        </TabsContent>

        <TabsContent value="updates">
          <Card>
            <CardHeader>
              <CardTitle>Detailed Care History</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {careUpdates.map((update: any) => (
                  <div key={update.id} className="border-l-4 border-blue-500 pl-4 py-2">
                    <div className="flex items-center justify-between mb-2">
                      <h3 className="font-medium">{update.caregiverName}</h3>
                      <span className="text-sm text-gray-600">{update.date}</span>
                    </div>
                    <p className="text-sm text-gray-700 mb-2">{update.notes}</p>
                    <div className="text-xs text-gray-600">
                      {update.startTime} - {update.endTime} • {update.duration}h
                    </div>
                    {update.vitals && (
                      <div className="text-xs text-gray-600 mt-1">
                        Vitals: BP {update.vitals.bloodPressure}, HR {update.vitals.heartRate}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="team">
          <Card>
            <CardHeader>
              <CardTitle>Care Team Members</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Primary Caregiver */}
                <div className="p-4 border rounded-lg bg-blue-50">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 bg-blue-200 rounded-full flex items-center justify-center">
                      <User className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="font-medium">Primary Caregiver</h3>
                      <p className="text-sm text-gray-600">Sarah Johnson, RN</p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Specialization:</span>
                      <span>Geriatric Care</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Experience:</span>
                      <span>8 years</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Rating:</span>
                      <div className="flex items-center gap-1">
                        <Star className="h-3 w-3 text-yellow-400 fill-current" />
                        <span>4.9/5</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <Button variant="outline" size="sm" className="flex-1">
                      <Phone className="h-3 w-3 mr-1" />
                      Call
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      <MessageCircle className="h-3 w-3 mr-1" />
                      Message
                    </Button>
                  </div>
                </div>

                {/* Care Coordinator */}
                <div className="p-4 border rounded-lg">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                      <User className="h-6 w-6 text-gray-600" />
                    </div>
                    <div>
                      <h3 className="font-medium">Care Coordinator</h3>
                      <p className="text-sm text-gray-600">Michael Chen</p>
                    </div>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Role:</span>
                      <span>Supervisor</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Availability:</span>
                      <span>Mon-Fri 9AM-6PM</span>
                    </div>
                  </div>
                  <div className="flex gap-2 mt-3">
                    <Button variant="outline" size="sm" className="flex-1">
                      <Phone className="h-3 w-3 mr-1" />
                      Call
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                      <MessageCircle className="h-3 w-3 mr-1" />
                      Message
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}