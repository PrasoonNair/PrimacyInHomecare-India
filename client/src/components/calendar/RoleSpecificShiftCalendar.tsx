import { useState, useEffect, useMemo } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useI18n } from "@/lib/i18n";
import { useUser } from "@/hooks/use-user";
import { 
  Calendar,
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Clock, 
  User, 
  MapPin,
  AlertCircle,
  CheckCircle,
  Phone,
  MessageCircle,
  Heart,
  Star,
  Filter,
  Eye,
  Edit,
  Navigation,
  Home
} from "lucide-react";
import { cn } from "@/lib/utils";
import { TouchButton } from "@/components/mobile/TouchOptimized";
import { useMobileDetect } from "@/hooks/useMobileDetect";

// Enhanced shift schema for different roles
const shiftSchema = z.object({
  clientId: z.string().min(1, "Client is required"),
  caregiverId: z.string().min(1, "Caregiver is required"),
  shiftType: z.enum(["morning", "afternoon", "evening", "night", "overnight"]),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
  date: z.string().min(1, "Date is required"),
  location: z.string().min(1, "Location is required"),
  specialInstructions: z.string().optional(),
  estimatedHours: z.number().min(0.5, "Minimum 0.5 hours required").max(24, "Maximum 24 hours allowed"),
  priority: z.enum(["low", "medium", "high", "urgent"]).default("medium"),
});

type ShiftForm = z.infer<typeof shiftSchema>;

interface Shift {
  id: string;
  clientId: string;
  clientName: string;
  caregiverId: string;
  caregiverName: string;
  caregiverPhone?: string;
  shiftType: string;
  startTime: string;
  endTime: string;
  actualStartTime?: string;
  actualEndTime?: string;
  date: string;
  location: string;
  status: 'scheduled' | 'started' | 'completed' | 'missed' | 'cancelled';
  estimatedHours: number;
  actualHours?: number;
  specialInstructions?: string;
  notes?: string;
  supervisorId?: string;
  supervisorName?: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  tasks?: any[];
  rating?: number;
  clientEmergencyContact?: string;
}

interface RoleSpecificShiftCalendarProps {
  userRole: 'administrator' | 'care_team_member' | 'client' | 'family_member';
  userId?: string;
  clientId?: string; // For client/family member views
}

export default function RoleSpecificShiftCalendar({ 
  userRole, 
  userId, 
  clientId 
}: RoleSpecificShiftCalendarProps) {
  const { user } = useUser();
  const { toast } = useToast();
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const { isMobile } = useMobileDetect();
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [isAddShiftOpen, setIsAddShiftOpen] = useState(false);
  const [selectedShift, setSelectedShift] = useState<Shift | null>(null);
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [filterShiftType, setFilterShiftType] = useState<string>("all");

  // Form setup
  const form = useForm<ShiftForm>({
    resolver: zodResolver(shiftSchema),
    defaultValues: {
      clientId: clientId || "",
      caregiverId: userRole === 'care_team_member' ? (userId || "") : "",
      shiftType: "morning",
      startTime: "",
      endTime: "",
      date: selectedDate,
      location: "",
      specialInstructions: "",
      estimatedHours: 8,
      priority: "medium",
    },
  });

  // Update form date when selectedDate changes
  useEffect(() => {
    if (selectedDate) {
      form.setValue('date', selectedDate);
    }
  }, [selectedDate, form]);

  // Build query parameters based on role
  const buildQueryParams = () => {
    const params: any = {
      month: currentDate.getMonth() + 1,
      year: currentDate.getFullYear(),
    };

    switch (userRole) {
      case 'care_team_member':
        params.caregiverId = userId || user?.id;
        break;
      case 'client':
        params.clientId = clientId || user?.id;
        break;
      case 'family_member':
        params.clientId = clientId;
        break;
      case 'administrator':
        // Admin sees all shifts
        break;
    }

    if (filterStatus !== "all") {
      params.status = filterStatus;
    }
    if (filterShiftType !== "all") {
      params.shiftType = filterShiftType;
    }

    return params;
  };

  // Fetch shifts for current month
  const { data: shifts = [], isLoading: shiftsLoading } = useQuery<Shift[]>({
    queryKey: ["/api/shifts", buildQueryParams()],
  });

  // Fetch available clients (admin only)
  const { data: clients = [] } = useQuery<any[]>({
    queryKey: ["/api/clients"],
    enabled: userRole === 'administrator',
  });

  // Fetch available caregivers (admin only)
  const { data: caregivers = [] } = useQuery<any[]>({
    queryKey: ["/api/caregivers", { available: true }],
    enabled: userRole === 'administrator',
  });

  // Add shift mutation (admin only)
  const addShiftMutation = useMutation({
    mutationFn: async (data: ShiftForm) => {
      return await apiRequest('/api/shifts', 'POST', data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Shift scheduled successfully!",
      });
      setIsAddShiftOpen(false);
      form.reset();
      queryClient.invalidateQueries({ queryKey: ["/api/shifts"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to schedule shift",
        variant: "destructive",
      });
    },
  });

  // Check-in/Check-out mutation (care team only)
  const checkInOutMutation = useMutation({
    mutationFn: async ({ shiftId, action, location }: { shiftId: string; action: 'checkin' | 'checkout'; location?: string }) => {
      return await apiRequest(`/api/shifts/${shiftId}/${action}`, 'POST', { location });
    },
    onSuccess: (data, variables) => {
      toast({
        title: "Success",
        description: `Successfully ${variables.action === 'checkin' ? 'checked in' : 'checked out'}!`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/shifts"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update shift status",
        variant: "destructive",
      });
    },
  });

  const handleAddShift = (data: ShiftForm) => {
    addShiftMutation.mutate(data);
  };

  const handleCheckInOut = (shiftId: string, action: 'checkin' | 'checkout') => {
    // Get current location if available
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const location = `${position.coords.latitude},${position.coords.longitude}`;
          checkInOutMutation.mutate({ shiftId, action, location });
        },
        () => {
          // Fallback without location
          checkInOutMutation.mutate({ shiftId, action });
        }
      );
    } else {
      checkInOutMutation.mutate({ shiftId, action });
    }
  };

  // Calendar navigation
  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(newDate.getMonth() - 1);
      } else {
        newDate.setMonth(newDate.getMonth() + 1);
      }
      return newDate;
    });
  };

  // Generate calendar days
  const calendarDays = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days = [];
    for (let i = 0; i < 42; i++) {
      const day = new Date(startDate);
      day.setDate(startDate.getDate() + i);
      days.push(day);
    }
    return days;
  }, [currentDate]);

  // Get shifts for a specific date
  const getShiftsForDate = (date: Date) => {
    const dateStr = date.toISOString().split('T')[0];
    return shifts.filter(shift => shift.date === dateStr);
  };

  // Status color mapping
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-500 text-white';
      case 'started': return 'bg-green-500 text-white';
      case 'completed': return 'bg-gray-500 text-white';
      case 'missed': return 'bg-red-500 text-white';
      case 'cancelled': return 'bg-orange-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'border-l-4 border-red-500';
      case 'high': return 'border-l-4 border-orange-500';
      case 'medium': return 'border-l-4 border-blue-500';
      case 'low': return 'border-l-4 border-gray-500';
      default: return 'border-l-4 border-gray-500';
    }
  };

  // Role-specific features
  const canAddShifts = userRole === 'administrator';
  const canCheckInOut = userRole === 'care_team_member';
  const showContactInfo = userRole === 'care_team_member' || userRole === 'client' || userRole === 'family_member';
  const showDetailedInfo = userRole === 'administrator' || userRole === 'care_team_member';

  // Today's shifts for mobile quick access
  const todaysShifts = useMemo(() => {
    const today = new Date().toISOString().split('T')[0];
    return shifts.filter(shift => shift.date === today);
  }, [shifts]);

  return (
    <div className="space-y-6">
      {/* Mobile Quick Actions for Today's Shifts */}
      {isMobile && todaysShifts.length > 0 && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Today's Shifts
              <Badge variant="outline">{todaysShifts.length}</Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {todaysShifts.map((shift) => (
                <div key={shift.id} className={cn("p-3 rounded-lg border", getPriorityColor(shift.priority))}>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium text-sm">
                        {userRole === 'care_team_member' ? shift.clientName : shift.caregiverName}
                      </div>
                      <div className="text-xs text-gray-600">
                        {shift.startTime} - {shift.endTime} • {shift.shiftType}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getStatusColor(shift.status)}>{shift.status}</Badge>
                      {canCheckInOut && shift.status === 'scheduled' && (
                        <TouchButton
                          size="sm"
                          onClick={() => handleCheckInOut(shift.id, 'checkin')}
                          className="bg-green-600 hover:bg-green-700 text-white"
                          hapticFeedback={true}
                        >
                          Check In
                        </TouchButton>
                      )}
                      {canCheckInOut && shift.status === 'started' && (
                        <TouchButton
                          size="sm"
                          onClick={() => handleCheckInOut(shift.id, 'checkout')}
                          className="bg-red-600 hover:bg-red-700 text-white"
                          hapticFeedback={true}
                        >
                          Check Out
                        </TouchButton>
                      )}
                    </div>
                  </div>
                  {shift.location && (
                    <div className="flex items-center gap-1 mt-1 text-xs text-gray-600">
                      <MapPin className="h-3 w-3" />
                      {shift.location}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Calendar */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5" />
              {userRole === 'administrator' && 'Team Schedule'}
              {userRole === 'care_team_member' && 'My Schedule'}
              {userRole === 'client' && 'Care Schedule'}
              {userRole === 'family_member' && 'Family Care Schedule'}
            </CardTitle>
            <div className="flex items-center gap-2">
              {/* Filters */}
              <Select value={filterStatus} onValueChange={setFilterStatus}>
                <SelectTrigger className="w-32">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="started">Started</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="missed">Missed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>

              {/* Add Shift Button (Admin only) */}
              {canAddShifts && (
                <Dialog open={isAddShiftOpen} onOpenChange={setIsAddShiftOpen}>
                  <DialogTrigger asChild>
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      Add Shift
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md">
                    <DialogHeader>
                      <DialogTitle>Schedule New Shift</DialogTitle>
                      <DialogDescription>
                        Create a new shift assignment for the care team.
                      </DialogDescription>
                    </DialogHeader>
                    
                    <Form {...form}>
                      <form onSubmit={form.handleSubmit(handleAddShift)} className="space-y-4">
                        <FormField
                          control={form.control}
                          name="clientId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Client</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select client" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {clients.map((client) => (
                                    <SelectItem key={client.id} value={client.id}>
                                      {client.firstName} {client.lastName}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="caregiverId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Care Team Member</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select caregiver" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {caregivers.map((caregiver) => (
                                    <SelectItem key={caregiver.id} value={caregiver.id}>
                                      {caregiver.firstName} {caregiver.lastName}
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="date"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Date</FormLabel>
                                <FormControl>
                                  <Input type="date" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="shiftType"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Shift Type</FormLabel>
                                <Select onValueChange={field.onChange} value={field.value}>
                                  <FormControl>
                                    <SelectTrigger>
                                      <SelectValue />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    <SelectItem value="morning">Morning</SelectItem>
                                    <SelectItem value="afternoon">Afternoon</SelectItem>
                                    <SelectItem value="evening">Evening</SelectItem>
                                    <SelectItem value="night">Night</SelectItem>
                                    <SelectItem value="overnight">Overnight</SelectItem>
                                  </SelectContent>
                                </Select>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <FormField
                            control={form.control}
                            name="startTime"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>Start Time</FormLabel>
                                <FormControl>
                                  <Input type="time" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />

                          <FormField
                            control={form.control}
                            name="endTime"
                            render={({ field }) => (
                              <FormItem>
                                <FormLabel>End Time</FormLabel>
                                <FormControl>
                                  <Input type="time" {...field} />
                                </FormControl>
                                <FormMessage />
                              </FormItem>
                            )}
                          />
                        </div>

                        <FormField
                          control={form.control}
                          name="location"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Location</FormLabel>
                              <FormControl>
                                <Input placeholder="Client address or location" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="priority"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Priority</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="low">Low</SelectItem>
                                  <SelectItem value="medium">Medium</SelectItem>
                                  <SelectItem value="high">High</SelectItem>
                                  <SelectItem value="urgent">Urgent</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="specialInstructions"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Special Instructions</FormLabel>
                              <FormControl>
                                <Textarea 
                                  placeholder="Any special care instructions..."
                                  {...field} 
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <div className="flex justify-end gap-2">
                          <Button 
                            type="button" 
                            variant="outline" 
                            onClick={() => setIsAddShiftOpen(false)}
                          >
                            Cancel
                          </Button>
                          <Button 
                            type="submit" 
                            disabled={addShiftMutation.isPending}
                          >
                            {addShiftMutation.isPending ? "Scheduling..." : "Schedule Shift"}
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              )}
            </div>
          </div>

          {/* Calendar Navigation */}
          <div className="flex items-center justify-between">
            <Button variant="outline" size="sm" onClick={() => navigateMonth('prev')}>
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>
            <h3 className="text-lg font-semibold">
              {currentDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </h3>
            <Button variant="outline" size="sm" onClick={() => navigateMonth('next')}>
              Next
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          {shiftsLoading ? (
            <div className="flex items-center justify-center h-64">
              <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
            </div>
          ) : (
            <div className="grid grid-cols-7 gap-1">
              {/* Day headers */}
              {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                <div key={day} className="text-center text-sm font-medium text-gray-600 p-2">
                  {day}
                </div>
              ))}

              {/* Calendar days */}
              {calendarDays.map((day, index) => {
                const dayShifts = getShiftsForDate(day);
                const isCurrentMonth = day.getMonth() === currentDate.getMonth();
                const isToday = day.toDateString() === new Date().toDateString();

                return (
                  <div
                    key={index}
                    className={cn(
                      "min-h-[100px] p-1 border border-gray-200 cursor-pointer hover:bg-gray-50",
                      !isCurrentMonth && "bg-gray-100 text-gray-400",
                      isToday && "bg-blue-50 border-blue-300"
                    )}
                    onClick={() => setSelectedDate(day.toISOString().split('T')[0])}
                  >
                    <div className="text-sm font-medium mb-1">
                      {day.getDate()}
                    </div>
                    <div className="space-y-1">
                      {dayShifts.slice(0, 3).map((shift) => (
                        <div
                          key={shift.id}
                          className={cn(
                            "text-xs p-1 rounded cursor-pointer",
                            getPriorityColor(shift.priority),
                            getStatusColor(shift.status)
                          )}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedShift(shift);
                          }}
                        >
                          <div className="font-medium truncate">
                            {userRole === 'care_team_member' ? shift.clientName : shift.caregiverName}
                          </div>
                          <div className="text-xs opacity-90">
                            {shift.startTime.substring(0, 5)} - {shift.endTime.substring(0, 5)}
                          </div>
                        </div>
                      ))}
                      {dayShifts.length > 3 && (
                        <div className="text-xs text-gray-500 text-center">
                          +{dayShifts.length - 3} more
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Shift Details Modal */}
      {selectedShift && (
        <Dialog open={!!selectedShift} onOpenChange={() => setSelectedShift(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Shift Details
                <Badge className={getStatusColor(selectedShift.status)}>
                  {selectedShift.status}
                </Badge>
              </DialogTitle>
            </DialogHeader>

            <div className="space-y-4">
              {/* Basic Info */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">
                    {userRole === 'care_team_member' ? 'Client' : 'Caregiver'}
                  </label>
                  <div className="font-medium">
                    {userRole === 'care_team_member' ? selectedShift.clientName : selectedShift.caregiverName}
                  </div>
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">Shift Type</label>
                  <div className="font-medium capitalize">{selectedShift.shiftType}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-sm font-medium text-gray-600">Start Time</label>
                  <div className="font-medium">{selectedShift.startTime}</div>
                  {selectedShift.actualStartTime && (
                    <div className="text-sm text-gray-600">
                      Actual: {selectedShift.actualStartTime}
                    </div>
                  )}
                </div>
                <div>
                  <label className="text-sm font-medium text-gray-600">End Time</label>
                  <div className="font-medium">{selectedShift.endTime}</div>
                  {selectedShift.actualEndTime && (
                    <div className="text-sm text-gray-600">
                      Actual: {selectedShift.actualEndTime}
                    </div>
                  )}
                </div>
              </div>

              {selectedShift.location && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Location</label>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-gray-600" />
                    <span>{selectedShift.location}</span>
                    {isMobile && (
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          const address = encodeURIComponent(selectedShift.location || '');
                          window.open(`https://maps.google.com/?q=${address}`, '_blank');
                        }}
                      >
                        <Navigation className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>
              )}

              {/* Contact Information */}
              {showContactInfo && (
                <div className="space-y-2">
                  {selectedShift.caregiverPhone && userRole !== 'care_team_member' && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-gray-600" />
                      <span className="text-sm">Caregiver: {selectedShift.caregiverPhone}</span>
                      {isMobile && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(`tel:${selectedShift.caregiverPhone}`, '_self')}
                        >
                          Call
                        </Button>
                      )}
                    </div>
                  )}
                  {selectedShift.clientEmergencyContact && userRole === 'care_team_member' && (
                    <div className="flex items-center gap-2">
                      <Phone className="h-4 w-4 text-red-600" />
                      <span className="text-sm">Emergency: {selectedShift.clientEmergencyContact}</span>
                      {isMobile && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => window.open(`tel:${selectedShift.clientEmergencyContact}`, '_self')}
                        >
                          Call
                        </Button>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* Special Instructions */}
              {selectedShift.specialInstructions && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Special Instructions</label>
                  <div className="text-sm bg-yellow-50 p-2 rounded border">
                    {selectedShift.specialInstructions}
                  </div>
                </div>
              )}

              {/* Notes */}
              {selectedShift.notes && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Notes</label>
                  <div className="text-sm bg-gray-50 p-2 rounded border">
                    {selectedShift.notes}
                  </div>
                </div>
              )}

              {/* Rating */}
              {selectedShift.rating && selectedShift.status === 'completed' && (
                <div>
                  <label className="text-sm font-medium text-gray-600">Rating</label>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <Star
                        key={star}
                        className={cn(
                          "h-4 w-4",
                          star <= (selectedShift.rating || 0) ? "text-yellow-400 fill-current" : "text-gray-300"
                        )}
                      />
                    ))}
                    <span className="text-sm text-gray-600 ml-2">
                      {selectedShift.rating}/5
                    </span>
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              {canCheckInOut && selectedShift.status === 'scheduled' && (
                <div className="flex gap-2">
                  <Button
                    onClick={() => {
                      handleCheckInOut(selectedShift.id, 'checkin');
                      setSelectedShift(null);
                    }}
                    className="flex-1 bg-green-600 hover:bg-green-700"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Check In
                  </Button>
                </div>
              )}

              {canCheckInOut && selectedShift.status === 'started' && (
                <div className="flex gap-2">
                  <Button
                    onClick={() => {
                      handleCheckInOut(selectedShift.id, 'checkout');
                      setSelectedShift(null);
                    }}
                    className="flex-1 bg-red-600 hover:bg-red-700"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Check Out
                  </Button>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}