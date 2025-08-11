import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { MapPinIcon, ClockIcon, CheckCircleIcon, XCircleIcon, NavigationIcon, AlertTriangleIcon, UserIcon } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface Visit {
  id: string;
  clientId: string;
  caregiverId: string;
  scheduledDate: string;
  scheduledTime: string;
  duration: number;
  status: string;
  checkInTime?: string;
  checkOutTime?: string;
  gpsCoordinates?: {
    latitude: number;
    longitude: number;
    accuracy: number;
  };
  location: string;
  notes?: string;
}

interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  timestamp: number;
}

export function VisitCheckInOut() {
  const [selectedVisit, setSelectedVisit] = useState<Visit | null>(null);
  const [currentLocation, setCurrentLocation] = useState<LocationData | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [checkOutNotes, setCheckOutNotes] = useState("");
  const [completedTasks, setCompletedTasks] = useState("");
  const [incidentReport, setIncidentReport] = useState("");

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch today's visits for the current user
  const { data: todayVisits = [], isLoading } = useQuery({
    queryKey: ["/api/visits/today"],
  });

  // Check-in mutation
  const checkInMutation = useMutation({
    mutationFn: async ({ visitId, gpsCoordinates, verificationData }: {
      visitId: string;
      gpsCoordinates: LocationData;
      verificationData?: any;
    }) => {
      return await apiRequest(`/api/visits/${visitId}/checkin`, "PATCH", { gpsCoordinates, verificationData });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/visits"] });
      toast({
        title: "Check-in Successful",
        description: "You have successfully checked in to the visit.",
      });
      setSelectedVisit(null);
    },
    onError: (error: any) => {
      toast({
        title: "Check-in Failed",
        description: error.message || "Failed to check in",
        variant: "destructive",
      });
    },
  });

  // Check-out mutation
  const checkOutMutation = useMutation({
    mutationFn: async ({ visitId, gpsCoordinates, notes, completedTasks, incidentReport }: {
      visitId: string;
      gpsCoordinates: LocationData;
      notes: string;
      completedTasks: string;
      incidentReport: string;
    }) => {
      return await apiRequest(`/api/visits/${visitId}/checkout`, "PATCH", { gpsCoordinates, notes, completedTasks, incidentReport });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/visits"] });
      toast({
        title: "Check-out Successful",
        description: "You have successfully checked out of the visit.",
      });
      setSelectedVisit(null);
      setCheckOutNotes("");
      setCompletedTasks("");
      setIncidentReport("");
    },
    onError: (error: any) => {
      toast({
        title: "Check-out Failed",
        description: error.message || "Failed to check out",
        variant: "destructive",
      });
    },
  });

  // Get current location
  const getCurrentLocation = () => {
    setIsGettingLocation(true);
    setLocationError(null);

    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by this browser.");
      setIsGettingLocation(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const locationData: LocationData = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          timestamp: Date.now(),
        };
        setCurrentLocation(locationData);
        setIsGettingLocation(false);
      },
      (error) => {
        let errorMessage = "Unable to retrieve location.";
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "Location access denied by user.";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = "Location information is unavailable.";
            break;
          case error.TIMEOUT:
            errorMessage = "Location request timed out.";
            break;
        }
        setLocationError(errorMessage);
        setIsGettingLocation(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 60000, // 1 minute
      }
    );
  };

  // Auto-get location when component mounts
  useEffect(() => {
    getCurrentLocation();
  }, []);

  const handleCheckIn = () => {
    if (!selectedVisit || !currentLocation) return;

    checkInMutation.mutate({
      visitId: selectedVisit.id,
      gpsCoordinates: currentLocation,
    });
  };

  const handleCheckOut = () => {
    if (!selectedVisit || !currentLocation) return;

    checkOutMutation.mutate({
      visitId: selectedVisit.id,
      gpsCoordinates: currentLocation,
      notes: checkOutNotes,
      completedTasks,
      incidentReport,
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "scheduled":
        return "bg-blue-100 text-blue-800";
      case "in_progress":
        return "bg-yellow-100 text-yellow-800";
      case "completed":
        return "bg-green-100 text-green-800";
      case "missed":
        return "bg-red-100 text-red-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getLocationAccuracyLevel = (accuracy: number) => {
    if (accuracy <= 5) return { level: "Excellent", color: "text-green-600", percentage: 100 };
    if (accuracy <= 10) return { level: "Good", color: "text-blue-600", percentage: 80 };
    if (accuracy <= 20) return { level: "Fair", color: "text-yellow-600", percentage: 60 };
    return { level: "Poor", color: "text-red-600", percentage: 40 };
  };

  return (
    <div className="space-y-6" data-testid="visit-checkin-checkout">
      <div>
        <h2 className="text-2xl font-bold tracking-tight" data-testid="checkin-title">
          Visit Check-In/Check-Out
        </h2>
        <p className="text-muted-foreground" data-testid="checkin-description">
          GPS-verified check-in and check-out for scheduled visits
        </p>
      </div>

      {/* GPS Location Status */}
      <Card data-testid="gps-status-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <NavigationIcon className="h-5 w-5" />
            GPS Location Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {isGettingLocation && (
              <Alert data-testid="location-loading">
                <NavigationIcon className="h-4 w-4" />
                <AlertDescription>
                  Getting your current location...
                </AlertDescription>
              </Alert>
            )}

            {locationError && (
              <Alert variant="destructive" data-testid="location-error">
                <AlertTriangleIcon className="h-4 w-4" />
                <AlertDescription>
                  {locationError}
                  <Button
                    variant="link"
                    className="h-auto p-0 ml-2"
                    onClick={getCurrentLocation}
                    data-testid="button-retry-location"
                  >
                    Retry
                  </Button>
                </AlertDescription>
              </Alert>
            )}

            {currentLocation && (
              <div className="space-y-3" data-testid="location-info">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Location Accuracy</span>
                  <span className={`text-sm ${getLocationAccuracyLevel(currentLocation.accuracy).color}`}>
                    {getLocationAccuracyLevel(currentLocation.accuracy).level}
                  </span>
                </div>
                <Progress 
                  value={getLocationAccuracyLevel(currentLocation.accuracy).percentage} 
                  className="w-full"
                  data-testid="accuracy-progress"
                />
                <div className="grid grid-cols-2 gap-4 text-sm text-muted-foreground">
                  <div data-testid="coordinates">
                    Coordinates: {currentLocation.latitude.toFixed(6)}, {currentLocation.longitude.toFixed(6)}
                  </div>
                  <div data-testid="accuracy">
                    Accuracy: ±{currentLocation.accuracy.toFixed(1)}m
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={getCurrentLocation}
                  disabled={isGettingLocation}
                  data-testid="button-refresh-location"
                >
                  <NavigationIcon className="h-4 w-4 mr-2" />
                  Refresh Location
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Today's Visits */}
      <Card data-testid="todays-visits-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClockIcon className="h-5 w-5" />
            Today's Visits
          </CardTitle>
          <CardDescription>
            {todayVisits.length} visit(s) scheduled for today
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8" data-testid="loading-visits">
              Loading today's visits...
            </div>
          ) : todayVisits.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground" data-testid="no-visits">
              No visits scheduled for today
            </div>
          ) : (
            <div className="space-y-4" data-testid="visits-list">
              {todayVisits.map((visit: Visit) => (
                <Card 
                  key={visit.id} 
                  className={`cursor-pointer transition-colors ${
                    selectedVisit?.id === visit.id ? 'ring-2 ring-blue-500' : ''
                  }`}
                  onClick={() => setSelectedVisit(visit)}
                  data-testid={`visit-card-${visit.id}`}
                >
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2">
                          <Badge className={getStatusColor(visit.status)} data-testid={`status-${visit.id}`}>
                            {visit.status}
                          </Badge>
                          <span className="text-sm text-muted-foreground" data-testid={`time-${visit.id}`}>
                            {visit.scheduledTime} ({visit.duration} min)
                          </span>
                        </div>

                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <UserIcon className="h-4 w-4 text-muted-foreground" />
                            <span className="font-medium" data-testid={`client-${visit.id}`}>
                              Client ID: {visit.clientId}
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <MapPinIcon className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm text-muted-foreground" data-testid={`location-${visit.id}`}>
                              {visit.location}
                            </span>
                          </div>
                        </div>

                        {visit.checkInTime && (
                          <div className="text-sm text-muted-foreground" data-testid={`checkin-time-${visit.id}`}>
                            Checked in at: {format(new Date(visit.checkInTime), "HH:mm")}
                          </div>
                        )}

                        {visit.checkOutTime && (
                          <div className="text-sm text-muted-foreground" data-testid={`checkout-time-${visit.id}`}>
                            Checked out at: {format(new Date(visit.checkOutTime), "HH:mm")}
                          </div>
                        )}
                      </div>

                      <div className="flex gap-2 ml-4">
                        {visit.status === "scheduled" && (
                          <CheckCircleIcon className="h-5 w-5 text-green-500" data-testid={`checkin-available-${visit.id}`} />
                        )}
                        {visit.status === "in_progress" && (
                          <XCircleIcon className="h-5 w-5 text-red-500" data-testid={`checkout-available-${visit.id}`} />
                        )}
                        {visit.status === "completed" && (
                          <CheckCircleIcon className="h-5 w-5 text-gray-400" data-testid={`completed-${visit.id}`} />
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Check-in/Check-out Actions */}
      {selectedVisit && (
        <Card data-testid="action-card">
          <CardHeader>
            <CardTitle>
              {selectedVisit.status === "scheduled" ? "Check-In to Visit" : 
               selectedVisit.status === "in_progress" ? "Check-Out of Visit" : "Visit Action"}
            </CardTitle>
            <CardDescription>
              {selectedVisit.status === "scheduled" ? 
                "Verify your location and check in to start the visit" :
                "Complete visit documentation and check out"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-6">
              {/* Visit Details */}
              <div className="bg-muted p-4 rounded-lg" data-testid="visit-details">
                <h4 className="font-medium mb-2">Visit Details</h4>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>Time: {selectedVisit.scheduledTime}</div>
                  <div>Duration: {selectedVisit.duration} minutes</div>
                  <div>Client: {selectedVisit.clientId}</div>
                  <div>Status: {selectedVisit.status}</div>
                </div>
                <div className="mt-2 text-sm">
                  <MapPinIcon className="h-4 w-4 inline mr-1" />
                  {selectedVisit.location}
                </div>
              </div>

              {/* Check-out Form */}
              {selectedVisit.status === "in_progress" && (
                <div className="space-y-4" data-testid="checkout-form">
                  <div className="space-y-2">
                    <Label htmlFor="completed-tasks">Completed Tasks</Label>
                    <Textarea
                      id="completed-tasks"
                      value={completedTasks}
                      onChange={(e) => setCompletedTasks(e.target.value)}
                      placeholder="List tasks completed during this visit..."
                      data-testid="textarea-completed-tasks"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="visit-notes">Visit Notes</Label>
                    <Textarea
                      id="visit-notes"
                      value={checkOutNotes}
                      onChange={(e) => setCheckOutNotes(e.target.value)}
                      placeholder="Add notes about the visit, client condition, etc..."
                      data-testid="textarea-visit-notes"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="incident-report">Incident Report (if any)</Label>
                    <Textarea
                      id="incident-report"
                      value={incidentReport}
                      onChange={(e) => setIncidentReport(e.target.value)}
                      placeholder="Report any incidents, emergencies, or unusual situations..."
                      data-testid="textarea-incident-report"
                    />
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => setSelectedVisit(null)}
                  data-testid="button-cancel-action"
                >
                  Cancel
                </Button>

                {selectedVisit.status === "scheduled" && (
                  <Button
                    onClick={handleCheckIn}
                    disabled={!currentLocation || checkInMutation.isPending}
                    data-testid="button-checkin"
                  >
                    <CheckCircleIcon className="h-4 w-4 mr-2" />
                    {checkInMutation.isPending ? "Checking In..." : "Check In"}
                  </Button>
                )}

                {selectedVisit.status === "in_progress" && (
                  <Button
                    onClick={handleCheckOut}
                    disabled={!currentLocation || checkOutMutation.isPending}
                    data-testid="button-checkout"
                  >
                    <XCircleIcon className="h-4 w-4 mr-2" />
                    {checkOutMutation.isPending ? "Checking Out..." : "Check Out"}
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}