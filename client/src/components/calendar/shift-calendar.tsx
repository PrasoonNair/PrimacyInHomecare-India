import { useState, useEffect } from "react";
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
import { 
  Calendar,
  ChevronLeft, 
  ChevronRight, 
  Plus, 
  Clock, 
  User, 
  MapPin,
  AlertCircle,
  CheckCircle
} from "lucide-react";
import { cn } from "@/lib/utils";

// Shift form schema
const shiftSchema = z.object({
  clientId: z.string().min(1, "Client is required"),
  caregiverId: z.string().min(1, "Caregiver is required"),
  shiftType: z.enum(["Morning", "Afternoon", "Evening", "Night", "Emergency"]),
  startTime: z.string().min(1, "Start time is required"),
  endTime: z.string().min(1, "End time is required"),
  date: z.string().min(1, "Date is required"),
  location: z.string().min(1, "Location is required"),
  specialInstructions: z.string().optional(),
  estimatedHours: z.number().min(0.5, "Minimum 0.5 hours required").max(24, "Maximum 24 hours allowed"),
});

type ShiftForm = z.infer<typeof shiftSchema>;

interface Shift {
  id: string;
  clientName: string;
  caregiverName: string;
  shiftType: string;
  startTime: string;
  endTime: string;
  date: string;
  location: string;
  status: 'scheduled' | 'confirmed' | 'in_progress' | 'completed' | 'cancelled' | 'missed';
  estimatedHours: number;
  specialInstructions?: string;
}

interface ShiftCalendarProps {
  userRole: 'administrator' | 'implementor';
}

export default function ShiftCalendar({ userRole }: ShiftCalendarProps) {
  const { toast } = useToast();
  const { t } = useI18n();
  const queryClient = useQueryClient();
  
  const [currentDate, setCurrentDate] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [isAddShiftOpen, setIsAddShiftOpen] = useState(false);
  const [selectedShift, setSelectedShift] = useState<Shift | null>(null);
  const [viewMode, setViewMode] = useState<'month' | 'week' | 'day'>('month');

  // Form setup
  const form = useForm<ShiftForm>({
    resolver: zodResolver(shiftSchema),
    defaultValues: {
      clientId: "",
      caregiverId: "",
      shiftType: "Morning",
      startTime: "",
      endTime: "",
      date: selectedDate,
      location: "",
      specialInstructions: "",
      estimatedHours: 8,
    },
  });

  // Update form date when selectedDate changes
  useEffect(() => {
    if (selectedDate) {
      form.setValue('date', selectedDate);
    }
  }, [selectedDate, form]);

  // Fetch shifts for current month
  const { data: shifts = [], isLoading: shiftsLoading } = useQuery<Shift[]>({
    queryKey: ["/api/shifts", { 
      month: currentDate.getMonth() + 1, 
      year: currentDate.getFullYear() 
    }],
  });

  // Fetch available clients
  const { data: clients = [] } = useQuery<any[]>({
    queryKey: ["/api/clients"],
  });

  // Fetch available caregivers
  const { data: caregivers = [] } = useQuery<any[]>({
    queryKey: ["/api/caregivers", { available: true }],
  });

  // Add shift mutation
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

  const handleAddShift = (data: ShiftForm) => {
    addShiftMutation.mutate(data);
  };

  // Calendar navigation
  const navigateMonth = (direction: 'prev' | 'next') => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      if (direction === 'prev') {
        newDate.setMonth(prev.getMonth() - 1);
      } else {
        newDate.setMonth(prev.getMonth() + 1);
      }
      return newDate;
    });
  };

  // Get calendar days
  const getCalendarDays = () => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const startDate = new Date(firstDay);
    startDate.setDate(startDate.getDate() - firstDay.getDay());
    
    const days = [];
    const currentDay = new Date(startDate);
    
    for (let i = 0; i < 42; i++) {
      days.push(new Date(currentDay));
      currentDay.setDate(currentDay.getDate() + 1);
    }
    
    return days;
  };

  // Get shifts for a specific date
  const getShiftsForDate = (date: Date) => {
    const dateString = date.toISOString().split('T')[0];
    return shifts.filter(shift => shift.date === dateString);
  };

  // Get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'confirmed': return 'bg-green-100 text-green-800 border-green-200';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'completed': return 'bg-emerald-100 text-emerald-800 border-emerald-200';
      case 'cancelled': return 'bg-red-100 text-red-800 border-red-200';
      case 'missed': return 'bg-orange-100 text-orange-800 border-orange-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  // Get shift type color
  const getShiftTypeColor = (shiftType: string) => {
    switch (shiftType) {
      case 'Morning': return 'bg-amber-50 border-l-amber-400';
      case 'Afternoon': return 'bg-blue-50 border-l-blue-400';
      case 'Evening': return 'bg-purple-50 border-l-purple-400';
      case 'Night': return 'bg-indigo-50 border-l-indigo-400';
      case 'Emergency': return 'bg-red-50 border-l-red-400';
      default: return 'bg-gray-50 border-l-gray-400';
    }
  };

  const calendarDays = getCalendarDays();
  const monthNames = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
  ];

  return (
    <div className="space-y-6">
      {/* Calendar Header */}
      <Card className="shadow-material-1">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Calendar className="w-6 h-6 text-primary-600" />
              <CardTitle className="text-xl">Shift Calendar</CardTitle>
            </div>
            <div className="flex items-center space-x-4">
              {/* View Mode Toggle */}
              <div className="flex border rounded-lg overflow-hidden">
                {(['month', 'week', 'day'] as const).map((mode) => (
                  <Button
                    key={mode}
                    variant={viewMode === mode ? "default" : "ghost"}
                    size="sm"
                    onClick={() => setViewMode(mode)}
                    className="rounded-none border-0"
                  >
                    {mode.charAt(0).toUpperCase() + mode.slice(1)}
                  </Button>
                ))}
              </div>
              
              {/* Add Shift Button */}
              <Dialog open={isAddShiftOpen} onOpenChange={setIsAddShiftOpen}>
                <DialogTrigger asChild>
                  <Button className="bg-primary-500 hover:bg-primary-600 text-white">
                    <Plus className="w-4 h-4 mr-2" />
                    Add Shift
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl">
                  <DialogHeader>
                    <DialogTitle>Schedule New Shift</DialogTitle>
                    <DialogDescription>
                      Assign a caregiver to a client for a specific time slot
                    </DialogDescription>
                  </DialogHeader>
                  <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleAddShift)} className="space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="clientId"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Client</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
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
                              <FormLabel>Caregiver</FormLabel>
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue placeholder="Select caregiver" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {caregivers.map((caregiver) => (
                                    <SelectItem key={caregiver.id} value={caregiver.id}>
                                      {caregiver.firstName} {caregiver.lastName} - {caregiver.specialization}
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
                              <Select onValueChange={field.onChange} defaultValue={field.value}>
                                <FormControl>
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  <SelectItem value="Morning">Morning (6AM - 12PM)</SelectItem>
                                  <SelectItem value="Afternoon">Afternoon (12PM - 6PM)</SelectItem>
                                  <SelectItem value="Evening">Evening (6PM - 10PM)</SelectItem>
                                  <SelectItem value="Night">Night (10PM - 6AM)</SelectItem>
                                  <SelectItem value="Emergency">Emergency (Any Time)</SelectItem>
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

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

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <FormField
                          control={form.control}
                          name="location"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Location</FormLabel>
                              <FormControl>
                                <Input placeholder="Client's address or care facility" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={form.control}
                          name="estimatedHours"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Estimated Hours</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  step="0.5"
                                  min="0.5"
                                  max="24"
                                  {...field} 
                                  onChange={(e) => field.onChange(parseFloat(e.target.value))}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      </div>

                      <FormField
                        control={form.control}
                        name="specialInstructions"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Special Instructions</FormLabel>
                            <FormControl>
                              <Textarea 
                                placeholder="Any specific care instructions or notes..."
                                className="resize-none"
                                rows={3}
                                {...field} 
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="flex justify-end space-x-2 pt-4">
                        <Button type="button" variant="outline" onClick={() => setIsAddShiftOpen(false)}>
                          Cancel
                        </Button>
                        <Button type="submit" disabled={addShiftMutation.isPending}>
                          {addShiftMutation.isPending ? "Scheduling..." : "Schedule Shift"}
                        </Button>
                      </div>
                    </form>
                  </Form>
                </DialogContent>
              </Dialog>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Calendar Navigation */}
      <Card className="shadow-material-1">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm" onClick={() => navigateMonth('prev')}>
                <ChevronLeft className="w-4 h-4" />
              </Button>
              <h2 className="text-lg font-semibold">
                {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
              </h2>
              <Button variant="outline" size="sm" onClick={() => navigateMonth('next')}>
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              onClick={() => setCurrentDate(new Date())}
            >
              Today
            </Button>
          </div>
        </CardHeader>

        <CardContent>
          {shiftsLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Calendar Grid */}
              <div className="grid grid-cols-7 gap-1">
                {/* Day Headers */}
                {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
                  <div key={day} className="p-2 text-center text-sm font-medium text-gray-500 border-b">
                    {day}
                  </div>
                ))}

                {/* Calendar Days */}
                {calendarDays.map((day, index) => {
                  const dayShifts = getShiftsForDate(day);
                  const isCurrentMonth = day.getMonth() === currentDate.getMonth();
                  const isToday = day.toDateString() === new Date().toDateString();
                  const dateString = day.toISOString().split('T')[0];

                  return (
                    <div
                      key={index}
                      className={cn(
                        "min-h-[120px] p-2 border border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors",
                        !isCurrentMonth && "bg-gray-50 text-gray-400",
                        isToday && "bg-blue-50 border-blue-200"
                      )}
                      onClick={() => setSelectedDate(dateString)}
                    >
                      <div className={cn(
                        "text-sm font-medium mb-1",
                        isToday && "text-blue-600"
                      )}>
                        {day.getDate()}
                      </div>
                      
                      {/* Shifts for this day */}
                      <div className="space-y-1">
                        {dayShifts.slice(0, 3).map((shift) => (
                          <div
                            key={shift.id}
                            className={cn(
                              "text-xs p-1 rounded border-l-2 cursor-pointer hover:shadow-sm transition-shadow",
                              getShiftTypeColor(shift.shiftType)
                            )}
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedShift(shift);
                            }}
                          >
                            <div className="font-medium truncate">{shift.clientName}</div>
                            <div className="text-gray-600 truncate">{shift.caregiverName}</div>
                            <div className="flex items-center space-x-1">
                              <Clock className="w-3 h-3" />
                              <span>{shift.startTime}</span>
                            </div>
                          </div>
                        ))}
                        {dayShifts.length > 3 && (
                          <div className="text-xs text-gray-500 text-center py-1">
                            +{dayShifts.length - 3} more
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Shift Details Modal */}
      {selectedShift && (
        <Dialog open={!!selectedShift} onOpenChange={() => setSelectedShift(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Shift Details</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-medium">Status:</span>
                <Badge className={getStatusColor(selectedShift.status)}>
                  {selectedShift.status.replace('_', ' ')}
                </Badge>
              </div>
              
              <div className="space-y-3">
                <div className="flex items-center space-x-2">
                  <User className="w-4 h-4 text-gray-500" />
                  <div>
                    <div className="font-medium">Client: {selectedShift.clientName}</div>
                    <div className="text-sm text-gray-600">Caregiver: {selectedShift.caregiverName}</div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <Clock className="w-4 h-4 text-gray-500" />
                  <div>
                    <div>{selectedShift.shiftType} Shift</div>
                    <div className="text-sm text-gray-600">
                      {selectedShift.startTime} - {selectedShift.endTime} ({selectedShift.estimatedHours}h)
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center space-x-2">
                  <MapPin className="w-4 h-4 text-gray-500" />
                  <div className="text-sm">{selectedShift.location}</div>
                </div>
                
                {selectedShift.specialInstructions && (
                  <div className="space-y-1">
                    <div className="font-medium text-sm">Special Instructions:</div>
                    <div className="text-sm text-gray-600 bg-gray-50 p-2 rounded">
                      {selectedShift.specialInstructions}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}