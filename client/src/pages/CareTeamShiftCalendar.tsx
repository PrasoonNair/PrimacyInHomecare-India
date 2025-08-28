import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import RoleSpecificShiftCalendar from "@/components/calendar/RoleSpecificShiftCalendar";
import { 
  Calendar,
  Clock, 
  MapPin,
  Phone,
  AlertTriangle,
  CheckCircle,
  Navigation,
  Camera,
  Mic,
  FileText,
  Heart,
  Star
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useUser } from "@/hooks/use-user";
import { useToast } from "@/hooks/use-toast";
import { useMobileDetect } from "@/hooks/useMobileDetect";
import { TouchButton } from "@/components/mobile/TouchOptimized";
import { apiRequest } from "@/lib/queryClient";

export default function CareTeamShiftCalendar() {
  const { user } = useUser();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isMobile } = useMobileDetect();
  const [currentLocation, setCurrentLocation] = useState<{lat: number; lng: number} | null>(null);

  // Get current location for check-in/out
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setCurrentLocation({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
        },
        (error) => {
          console.warn("Location access denied:", error);
        }
      );
    }
  }, []);

  // Fetch today's shifts
  const { data: todaysShifts = [] } = useQuery<any[]>({
    queryKey: ["/api/shifts/today", { caregiverId: user?.id }],
  });

  // Fetch current active shift
  const { data: activeShift } = useQuery<any>({
    queryKey: ["/api/shifts/active", { caregiverId: user?.id }],
  });

  // Fetch weekly stats
  const { data: weeklyStats = {} } = useQuery<any>({
    queryKey: ["/api/shifts/stats/weekly", { caregiverId: user?.id }],
  });

  // Check-in mutation
  const checkInMutation = useMutation({
    mutationFn: async ({ shiftId, location, photo }: { shiftId: string; location?: string; photo?: string }) => {
      return await apiRequest(`/api/shifts/${shiftId}/checkin`, 'POST', { 
        location,
        photo,
        timestamp: new Date().toISOString()
      });
    },
    onSuccess: () => {
      toast({
        title: "Checked In Successfully",
        description: "Your shift has started. Have a great day!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/shifts"] });
    },
    onError: (error: any) => {
      toast({
        title: "Check-in Failed",
        description: error.message || "Please try again or contact support",
        variant: "destructive",
      });
    },
  });

  // Check-out mutation
  const checkOutMutation = useMutation({
    mutationFn: async ({ 
      shiftId, 
      location, 
      notes, 
      rating, 
      photo 
    }: { 
      shiftId: string; 
      location?: string; 
      notes?: string; 
      rating?: number; 
      photo?: string 
    }) => {
      return await apiRequest(`/api/shifts/${shiftId}/checkout`, 'POST', { 
        location,
        notes,
        rating,
        photo,
        timestamp: new Date().toISOString()
      });
    },
    onSuccess: () => {
      toast({
        title: "Checked Out Successfully", 
        description: "Thank you for your excellent care!",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/shifts"] });
    },
    onError: (error: any) => {
      toast({
        title: "Check-out Failed",
        description: error.message || "Please try again or contact support",
        variant: "destructive",
      });
    },
  });

  const handleQuickCheckIn = (shiftId: string) => {
    const location = currentLocation 
      ? `${currentLocation.lat},${currentLocation.lng}` 
      : undefined;
    
    checkInMutation.mutate({ shiftId, location });
  };

  const handleQuickCheckOut = (shiftId: string) => {
    const location = currentLocation 
      ? `${currentLocation.lat},${currentLocation.lng}` 
      : undefined;
    
    checkOutMutation.mutate({ shiftId, location });
  };

  const getNextShift = () => {
    const now = new Date();
    const upcoming = (todaysShifts as any[])
      .filter((shift: any) => new Date(`${shift.date}T${shift.startTime}`) > now)
      .sort((a: any, b: any) => 
        new Date(`${a.date}T${a.startTime}`).getTime() - new Date(`${b.date}T${b.startTime}`).getTime()
      );
    return upcoming[0];
  };

  const nextShift = getNextShift();

  return (
    <div className="space-y-6 p-4 md:p-6">
      {/* Mobile Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold">My Schedule</h1>
          <p className="text-gray-600">
            {user?.firstName || 'Care Team Member'} • {new Date().toLocaleDateString()}
          </p>
        </div>
        {currentLocation && (
          <Badge variant="outline" className="bg-green-50 text-green-700">
            Location Active
          </Badge>
        )}
      </div>

      {/* Current Shift Alert */}
      {activeShift && (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertDescription className="text-green-800">
            <div className="flex items-center justify-between">
              <span>
                Currently caring for <strong>{activeShift.clientName}</strong>
                <br />
                <span className="text-sm">
                  Started at {activeShift.actualStartTime} • {activeShift.location}
                </span>
              </span>
              <TouchButton
                onClick={() => handleQuickCheckOut(activeShift.id)}
                disabled={checkOutMutation.isPending}
                className="bg-red-600 hover:bg-red-700 text-white"
                hapticFeedback={true}
              >
                Check Out
              </TouchButton>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Next Shift Alert */}
      {nextShift && !activeShift && (
        <Alert className="border-blue-200 bg-blue-50">
          <Clock className="h-4 w-4 text-blue-600" />
          <AlertDescription className="text-blue-800">
            <div className="flex items-center justify-between">
              <span>
                Next: <strong>{nextShift.clientName}</strong> at {nextShift.startTime}
                <br />
                <span className="text-sm">{nextShift.location}</span>
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    const address = encodeURIComponent(nextShift.location);
                    window.open(`https://maps.google.com/?q=${address}`, '_blank');
                  }}
                >
                  <Navigation className="h-3 w-3" />
                </Button>
                <TouchButton
                  onClick={() => handleQuickCheckIn(nextShift.id)}
                  disabled={checkInMutation.isPending}
                  className="bg-green-600 hover:bg-green-700 text-white"
                  hapticFeedback={true}
                >
                  Check In
                </TouchButton>
              </div>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">
                {todaysShifts.length}
              </div>
              <div className="text-sm text-gray-600">Today's Shifts</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">
                {weeklyStats?.completed || 0}
              </div>
              <div className="text-sm text-gray-600">This Week</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-yellow-600">
                {weeklyStats?.totalHours || 0}h
              </div>
              <div className="text-sm text-gray-600">Hours Worked</div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="text-center">
              <div className="flex items-center justify-center gap-1">
                <Star className="h-5 w-5 text-yellow-400 fill-current" />
                <span className="text-2xl font-bold text-yellow-600">
                  {weeklyStats?.averageRating || 4.8}
                </span>
              </div>
              <div className="text-sm text-gray-600">Avg Rating</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Today's Schedule (Mobile Optimized) */}
      {isMobile && (todaysShifts as any[]).length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              Today's Schedule
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {todaysShifts.map((shift: any) => (
                <div 
                  key={shift.id} 
                  className="p-4 border rounded-lg space-y-3"
                >
                  {/* Shift Header */}
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-medium">{shift.clientName}</h3>
                      <p className="text-sm text-gray-600">
                        {shift.startTime} - {shift.endTime} • {shift.shiftType}
                      </p>
                    </div>
                    <Badge className={
                      shift.status === 'completed' ? 'bg-green-500 text-white' :
                      shift.status === 'started' ? 'bg-blue-500 text-white' :
                      'bg-gray-500 text-white'
                    }>
                      {shift.status}
                    </Badge>
                  </div>

                  {/* Location */}
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <MapPin className="h-4 w-4" />
                    <span className="flex-1">{shift.location}</span>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        const address = encodeURIComponent(shift.location);
                        window.open(`https://maps.google.com/?q=${address}`, '_blank');
                      }}
                    >
                      <Navigation className="h-3 w-3" />
                    </Button>
                  </div>

                  {/* Emergency Contact */}
                  {shift.clientEmergencyContact && (
                    <div className="flex items-center gap-2 text-sm">
                      <Phone className="h-4 w-4 text-red-600" />
                      <span className="flex-1">Emergency: {shift.clientEmergencyContact}</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => window.open(`tel:${shift.clientEmergencyContact}`, '_self')}
                      >
                        Call
                      </Button>
                    </div>
                  )}

                  {/* Special Instructions */}
                  {shift.specialInstructions && (
                    <div className="bg-yellow-50 p-2 rounded border text-sm">
                      <strong>Special Instructions:</strong> {shift.specialInstructions}
                    </div>
                  )}

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    {shift.status === 'scheduled' && (
                      <TouchButton
                        onClick={() => handleQuickCheckIn(shift.id)}
                        disabled={checkInMutation.isPending}
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white"
                        hapticFeedback={true}
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Check In
                      </TouchButton>
                    )}
                    {shift.status === 'started' && (
                      <TouchButton
                        onClick={() => handleQuickCheckOut(shift.id)}
                        disabled={checkOutMutation.isPending}
                        className="flex-1 bg-red-600 hover:bg-red-700 text-white"
                        hapticFeedback={true}
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Check Out
                      </TouchButton>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Calendar */}
      <Tabs defaultValue="calendar" className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="calendar">Calendar View</TabsTrigger>
          <TabsTrigger value="list">List View</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
        </TabsList>

        <TabsContent value="calendar">
          <RoleSpecificShiftCalendar 
            userRole="care_team_member" 
            userId={user?.id}
          />
        </TabsContent>

        <TabsContent value="list">
          <Card>
            <CardHeader>
              <CardTitle>Upcoming Shifts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {todaysShifts.map((shift: any) => (
                  <div key={shift.id} className="flex items-center gap-4 p-4 border rounded-lg">
                    <div className="flex-1">
                      <h3 className="font-medium">{shift.clientName}</h3>
                      <p className="text-sm text-gray-600">
                        {new Date(shift.date).toLocaleDateString()} • {shift.startTime} - {shift.endTime}
                      </p>
                      <p className="text-sm text-gray-600">{shift.location}</p>
                    </div>
                    <Badge className={
                      shift.status === 'completed' ? 'bg-green-500 text-white' :
                      shift.status === 'started' ? 'bg-blue-500 text-white' :
                      'bg-gray-500 text-white'
                    }>
                      {shift.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Weekly Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Shifts Completed</span>
                    <span className="font-medium">{weeklyStats?.completed || 0}/{weeklyStats?.scheduled || 0}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-green-600 h-2 rounded-full" 
                      style={{ 
                        width: `${(weeklyStats?.completed / weeklyStats?.scheduled * 100) || 0}%` 
                      }}
                    />
                  </div>

                  <div className="flex justify-between items-center">
                    <span>On-Time Rate</span>
                    <span className="font-medium">{weeklyStats?.onTimeRate || 95}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full" 
                      style={{ width: `${weeklyStats?.onTimeRate || 95}%` }}
                    />
                  </div>

                  <div className="flex justify-between items-center">
                    <span>Client Satisfaction</span>
                    <div className="flex items-center gap-2">
                      <Star className="h-4 w-4 text-yellow-400 fill-current" />
                      <span className="font-medium">{weeklyStats?.averageRating || 4.8}/5</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Feedback</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {weeklyStats?.recentFeedback?.map((feedback: any, index: number) => (
                    <div key={index} className="p-3 bg-gray-50 rounded border">
                      <div className="flex items-center gap-2 mb-1">
                        <div className="flex items-center gap-1">
                          {[1,2,3,4,5].map((star) => (
                            <Star
                              key={star}
                              className={`h-3 w-3 ${
                                star <= feedback.rating 
                                  ? 'text-yellow-400 fill-current' 
                                  : 'text-gray-300'
                              }`}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-gray-600">
                          {feedback.clientName}
                        </span>
                      </div>
                      <p className="text-sm">{feedback.comment}</p>
                    </div>
                  )) || (
                    <p className="text-sm text-gray-600">No recent feedback available.</p>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}