import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { Checkbox } from '@/components/ui/checkbox';
import { 
  Calendar, Users, Search, Filter, Plus, Clock, RefreshCw, MapPin, 
  Phone, Mail, Eye, Edit, ChevronLeft, ChevronRight, BarChart3,
  CheckCircle, AlertTriangle, UserPlus, Copy, Trash2, Settings,
  Target, TrendingUp, Activity, Bell, Download, Upload, Share2,
  Building, Globe, Shield, Zap, Coffee, Navigation, Clipboard,
  Flag, Bookmark, Tag, Link, Lightbulb, Star, Award, MessageSquare
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, addWeeks, subWeeks, isSameDay, addDays, addMonths, addYears, isWithinInterval } from 'date-fns';

interface SchedulingMetrics {
  totalShifts: number;
  activeStaff: number;
  scheduledToday: number;
  recurringShifts: number;
  coverageRate: number;
  utilizationRate: number;
  avgShiftDuration: number;
  clientsSatisfaction: number;
  shiftCompletionRate: number;
}

interface RecurringPattern {
  type: 'daily' | 'weekly' | 'monthly' | 'yearly' | 'custom';
  interval: number; // Every X days/weeks/months/years
  daysOfWeek?: number[]; // 0-6, Sunday-Saturday
  daysOfMonth?: number[]; // 1-31
  monthsOfYear?: number[]; // 1-12
  endType: 'never' | 'after' | 'until';
  endValue?: number | string; // Number of occurrences or end date
  exceptions?: string[]; // Dates to skip (ISO format)
  customRules?: {
    nthWeekday?: { n: number; weekday: number; month?: number }; // e.g., 2nd Tuesday of every month
    lastWeekday?: { weekday: number; month?: number }; // Last Friday of every month
  };
}

interface ShiftTemplate {
  id: string;
  name: string;
  description: string;
  serviceType: string;
  duration: number; // minutes
  defaultStaffRole: string;
  requiredSkills: string[];
  travelTime: number; // minutes
  priority: 'low' | 'medium' | 'high' | 'urgent';
  specialInstructions?: string;
  equipment?: string[];
  certificationRequired?: string[];
  isActive: boolean;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface ShiftInstance {
  id: string;
  templateId?: string;
  clientId: string;
  staffId?: string;
  startTime: string;
  endTime: string;
  status: 'scheduled' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled' | 'no-show' | 'rescheduled';
  recurringSeriesId?: string;
  isRecurring: boolean;
  actualStartTime?: string;
  actualEndTime?: string;
  breakDuration?: number;
  serviceType: string;
  notes?: string;
  privateNotes?: string;
  checkInLocation?: { lat: number; lng: number; address: string };
  checkOutLocation?: { lat: number; lng: number; address: string };
  documentsRequired?: string[];
  documentsCompleted?: string[];
  ratingByClient?: number;
  ratingByStaff?: number;
  feedbackByClient?: string;
  feedbackByStaff?: string;
  client: {
    id: string;
    fullName: string;
    address: string;
    phone: string;
    email?: string;
    emergencyContact: string;
    medicalConditions?: string[];
    preferences?: string;
    accessInstructions?: string;
  };
  staff?: {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    role: string;
    skills: string[];
    certifications: string[];
    preferredClients?: string[];
    availability?: string;
  };
  approvedBy?: string;
  approvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface RecurringSeries {
  id: string;
  name: string;
  description?: string;
  clientId: string;
  templateId?: string;
  pattern: RecurringPattern;
  startDate: string;
  endDate?: string;
  baseShift: {
    startTime: string; // Time only (HH:mm)
    duration: number; // minutes
    serviceType: string;
    notes?: string;
    preferredStaffId?: string;
    requiredSkills: string[];
  };
  isActive: boolean;
  generatedUntil?: string; // Latest date shifts have been generated
  totalInstances: number;
  completedInstances: number;
  cancelledInstances: number;
  nextInstanceDate?: string;
  lastInstanceDate?: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  client: {
    id: string;
    fullName: string;
    address: string;
    timezone: string;
  };
}

interface StaffSchedule {
  staffId: string;
  staffName: string;
  role: string;
  shifts: ShiftInstance[];
  totalHours: number;
  utilizationRate: number;
  preferredHours: number;
  maxHours: number;
  overtimeHours: number;
  breaksBetweenShifts: number;
  travelTime: number;
  availability: Array<{
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    available: boolean;
  }>;
}

interface ScheduleConflict {
  type: 'overlap' | 'no_staff' | 'over_capacity' | 'skill_mismatch' | 'travel_time' | 'availability';
  severity: 'low' | 'medium' | 'high' | 'critical';
  shiftId: string;
  message: string;
  suggestions: string[];
  autoResolvable: boolean;
}

export default function SchedulingUpgraded() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [viewMode, setViewMode] = useState<'list' | 'calendar' | 'timeline' | 'analytics'>('calendar');
  const [timeRange, setTimeRange] = useState<'week' | 'month' | 'quarter' | 'year'>('month');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [staffFilter, setStaffFilter] = useState<string>('all');
  const [clientFilter, setClientFilter] = useState<string>('all');
  const [serviceTypeFilter, setServiceTypeFilter] = useState<string>('all');
  const [showNewShift, setShowNewShift] = useState(false);
  const [showRecurringSeries, setShowRecurringSeries] = useState(false);
  const [showBulkScheduling, setShowBulkScheduling] = useState(false);
  const [selectedShift, setSelectedShift] = useState<ShiftInstance | null>(null);
  const [selectedSeries, setSelectedSeries] = useState<RecurringSeries | null>(null);
  const [showConflicts, setShowConflicts] = useState(false);
  const [autoResolveConflicts, setAutoResolveConflicts] = useState(false);
  const [dateRange, setDateRange] = useState({
    start: format(new Date(), 'yyyy-MM-dd'),
    end: format(addMonths(new Date(), 1), 'yyyy-MM-dd')
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch scheduling metrics
  const { data: metrics = {
    totalShifts: 0,
    activeStaff: 0,
    scheduledToday: 0,
    recurringShifts: 0,
    coverageRate: 0,
    utilizationRate: 0,
    avgShiftDuration: 0,
    clientsSatisfaction: 0,
    shiftCompletionRate: 0
  } } = useQuery<SchedulingMetrics>({
    queryKey: ["/api/scheduling/metrics"],
  });

  // Fetch shift instances
  const { data: shifts = [], isLoading: shiftsLoading } = useQuery<ShiftInstance[]>({
    queryKey: ["/api/scheduling/shifts", timeRange, dateRange.start, dateRange.end, statusFilter, staffFilter, clientFilter, serviceTypeFilter],
    queryFn: () => {
      const params = new URLSearchParams();
      params.append('timeRange', timeRange);
      params.append('start', dateRange.start);
      params.append('end', dateRange.end);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (staffFilter !== 'all') params.append('staff', staffFilter);
      if (clientFilter !== 'all') params.append('client', clientFilter);
      if (serviceTypeFilter !== 'all') params.append('serviceType', serviceTypeFilter);
      return fetch(`/api/scheduling/shifts?${params.toString()}`).then(res => res.json());
    }
  });

  // Fetch recurring series
  const { data: recurringSeries = [] } = useQuery<RecurringSeries[]>({
    queryKey: ["/api/scheduling/recurring-series", clientFilter],
    queryFn: () => {
      const params = new URLSearchParams();
      if (clientFilter !== 'all') params.append('client', clientFilter);
      return fetch(`/api/scheduling/recurring-series?${params.toString()}`).then(res => res.json());
    }
  });

  // Fetch staff schedules
  const { data: staffSchedules = [] } = useQuery<StaffSchedule[]>({
    queryKey: ["/api/scheduling/staff-schedules", dateRange.start, dateRange.end],
    queryFn: () => {
      const params = new URLSearchParams();
      params.append('start', dateRange.start);
      params.append('end', dateRange.end);
      return fetch(`/api/scheduling/staff-schedules?${params.toString()}`).then(res => res.json());
    }
  });

  // Fetch schedule conflicts
  const { data: conflicts = [] } = useQuery<ScheduleConflict[]>({
    queryKey: ["/api/scheduling/conflicts", dateRange.start, dateRange.end],
    queryFn: () => {
      const params = new URLSearchParams();
      params.append('start', dateRange.start);
      params.append('end', dateRange.end);
      return fetch(`/api/scheduling/conflicts?${params.toString()}`).then(res => res.json());
    },
    enabled: showConflicts
  });

  // Fetch shift templates
  const { data: templates = [] } = useQuery<ShiftTemplate[]>({
    queryKey: ["/api/scheduling/templates"],
  });

  // Scheduling mutations
  const createRecurringSeriesMutation = useMutation({
    mutationFn: async (seriesData: any) => {
      const response = await fetch('/api/scheduling/recurring-series', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(seriesData)
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scheduling/recurring-series"] });
      queryClient.invalidateQueries({ queryKey: ["/api/scheduling/shifts"] });
      toast({
        title: "Recurring Series Created",
        description: "Recurring shift series has been created and shifts generated."
      });
    }
  });

  const bulkScheduleMutation = useMutation({
    mutationFn: async (scheduleData: any) => {
      const response = await fetch('/api/scheduling/bulk-schedule', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(scheduleData)
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scheduling/shifts"] });
      toast({
        title: "Bulk Scheduling Complete",
        description: "Multiple shifts have been scheduled successfully."
      });
    }
  });

  const resolveConflictsMutation = useMutation({
    mutationFn: async (resolutionData: any) => {
      const response = await fetch('/api/scheduling/resolve-conflicts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(resolutionData)
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scheduling/conflicts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/scheduling/shifts"] });
      toast({
        title: "Conflicts Resolved",
        description: "Schedule conflicts have been automatically resolved."
      });
    }
  });

  const generateShiftsMutation = useMutation({
    mutationFn: async ({ seriesId, months }: { seriesId: string; months: number }) => {
      const response = await fetch(`/api/scheduling/recurring-series/${seriesId}/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ months })
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/scheduling/shifts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/scheduling/recurring-series"] });
      toast({
        title: "Shifts Generated",
        description: "New shifts have been generated for the selected period."
      });
    }
  });

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      'scheduled': { label: 'Scheduled', className: 'bg-blue-100 text-blue-800' },
      'confirmed': { label: 'Confirmed', className: 'bg-green-100 text-green-800' },
      'in-progress': { label: 'In Progress', className: 'bg-yellow-100 text-yellow-800' },
      'completed': { label: 'Completed', className: 'bg-emerald-100 text-emerald-800' },
      'cancelled': { label: 'Cancelled', className: 'bg-red-100 text-red-800' },
      'no-show': { label: 'No Show', className: 'bg-orange-100 text-orange-800' },
      'rescheduled': { label: 'Rescheduled', className: 'bg-purple-100 text-purple-800' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig];
    return <Badge className={config?.className || 'bg-gray-100 text-gray-800'}>{config?.label || status}</Badge>;
  };

  const getPriorityBadge = (priority: string) => {
    const priorityConfig = {
      'low': { label: 'Low', className: 'bg-gray-100 text-gray-800' },
      'medium': { label: 'Medium', className: 'bg-blue-100 text-blue-800' },
      'high': { label: 'High', className: 'bg-orange-100 text-orange-800' },
      'urgent': { label: 'Urgent', className: 'bg-red-100 text-red-800' }
    };
    
    const config = priorityConfig[priority as keyof typeof priorityConfig];
    return <Badge className={config?.className || 'bg-gray-100 text-gray-800'}>{config?.label || priority}</Badge>;
  };

  const getConflictSeverityBadge = (severity: string) => {
    const severityConfig = {
      'low': { label: 'Low', className: 'bg-yellow-100 text-yellow-800' },
      'medium': { label: 'Medium', className: 'bg-orange-100 text-orange-800' },
      'high': { label: 'High', className: 'bg-red-100 text-red-800' },
      'critical': { label: 'Critical', className: 'bg-red-200 text-red-900' }
    };
    
    const config = severityConfig[severity as keyof typeof severityConfig];
    return <Badge className={config?.className || 'bg-gray-100 text-gray-800'}>{config?.label || severity}</Badge>;
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 75) return 'text-yellow-600';
    if (score >= 60) return 'text-orange-600';
    return 'text-red-600';
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours}h ${mins}m`;
  };

  const formatPercentage = (value: number) => `${value.toFixed(1)}%`;

  const getRecurringPatternDescription = (pattern: RecurringPattern) => {
    switch (pattern.type) {
      case 'daily':
        return `Every ${pattern.interval} day${pattern.interval > 1 ? 's' : ''}`;
      case 'weekly':
        const days = pattern.daysOfWeek?.map(d => ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][d]).join(', ');
        return `Every ${pattern.interval} week${pattern.interval > 1 ? 's' : ''} on ${days}`;
      case 'monthly':
        return `Every ${pattern.interval} month${pattern.interval > 1 ? 's' : ''}`;
      case 'yearly':
        return `Every ${pattern.interval} year${pattern.interval > 1 ? 's' : ''}`;
      default:
        return 'Custom pattern';
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Advanced Scheduling System</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Comprehensive client-to-staff scheduling with recurring shifts and multi-year planning
          </p>
        </div>
        <div className="flex gap-3">
          <Button onClick={() => setShowNewShift(true)} data-testid="button-new-shift">
            <Plus className="h-4 w-4 mr-2" />
            New Shift
          </Button>
          <Button onClick={() => setShowRecurringSeries(true)} data-testid="button-recurring-series">
            <Calendar className="h-4 w-4 mr-2" />
            Recurring Series
          </Button>
          <Button onClick={() => setShowBulkScheduling(true)} data-testid="button-bulk-schedule">
            <Copy className="h-4 w-4 mr-2" />
            Bulk Schedule
          </Button>
          <Button variant="outline" data-testid="button-scheduling-settings">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Scheduling Metrics Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-9 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Total Shifts</p>
                <p className="text-2xl font-bold">{metrics.totalShifts}</p>
              </div>
              <Calendar className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Active Staff</p>
                <p className="text-2xl font-bold text-green-600">{metrics.activeStaff}</p>
              </div>
              <Users className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Today's Shifts</p>
                <p className="text-2xl font-bold text-orange-600">{metrics.scheduledToday}</p>
              </div>
              <Clock className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Recurring Shifts</p>
                <p className="text-2xl font-bold text-purple-600">{metrics.recurringShifts}</p>
              </div>
              <RefreshCw className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Coverage Rate</p>
                <p className={`text-2xl font-bold ${getScoreColor(metrics.coverageRate)}`}>{formatPercentage(metrics.coverageRate)}</p>
              </div>
              <Target className="h-8 w-8 text-indigo-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Utilization Rate</p>
                <p className={`text-2xl font-bold ${getScoreColor(metrics.utilizationRate)}`}>{formatPercentage(metrics.utilizationRate)}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-cyan-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Avg Duration</p>
                <p className="text-2xl font-bold text-teal-600">{formatDuration(metrics.avgShiftDuration)}</p>
              </div>
              <Clock className="h-8 w-8 text-teal-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Client Satisfaction</p>
                <p className={`text-2xl font-bold ${getScoreColor(metrics.clientsSatisfaction)}`}>{formatPercentage(metrics.clientsSatisfaction)}</p>
              </div>
              <Star className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Completion Rate</p>
                <p className={`text-2xl font-bold ${getScoreColor(metrics.shiftCompletionRate)}`}>{formatPercentage(metrics.shiftCompletionRate)}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-emerald-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* View Controls */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant={viewMode === 'calendar' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('calendar')}
                data-testid="button-view-calendar"
              >
                Calendar
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
                data-testid="button-view-list"
              >
                List
              </Button>
              <Button
                variant={viewMode === 'timeline' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('timeline')}
                data-testid="button-view-timeline"
              >
                Timeline
              </Button>
              <Button
                variant={viewMode === 'analytics' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('analytics')}
                data-testid="button-view-analytics"
              >
                Analytics
              </Button>
              
              <Separator orientation="vertical" className="h-6" />
              
              <Select value={timeRange} onValueChange={(value: any) => setTimeRange(value)}>
                <SelectTrigger className="w-32" data-testid="select-time-range">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="week">Week</SelectItem>
                  <SelectItem value="month">Month</SelectItem>
                  <SelectItem value="quarter">Quarter</SelectItem>
                  <SelectItem value="year">Year</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex gap-3 items-center">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search shifts, clients, staff..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64"
                  data-testid="input-search-shifts"
                />
              </div>
              
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40" data-testid="select-status-filter">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>

              <Button 
                variant={showConflicts ? 'default' : 'outline'} 
                size="sm"
                onClick={() => setShowConflicts(!showConflicts)}
                data-testid="button-toggle-conflicts"
              >
                <AlertTriangle className="h-4 w-4 mr-2" />
                Conflicts ({conflicts.length})
              </Button>

              <Button variant="outline" size="sm" data-testid="button-refresh-schedule">
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Conflicts Panel */}
      {showConflicts && conflicts.length > 0 && (
        <Card className="border-red-200 bg-red-50">
          <CardHeader className="pb-3">
            <div className="flex justify-between items-center">
              <CardTitle className="text-red-800 flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Schedule Conflicts ({conflicts.length})
              </CardTitle>
              <div className="flex gap-2">
                <div className="flex items-center gap-2">
                  <Checkbox 
                    checked={autoResolveConflicts}
                    onCheckedChange={(checked) => setAutoResolveConflicts(checked as boolean)}
                  />
                  <Label className="text-sm">Auto-resolve</Label>
                </div>
                <Button 
                  size="sm"
                  onClick={() => resolveConflictsMutation.mutate({ conflicts, autoResolve: autoResolveConflicts })}
                  data-testid="button-resolve-conflicts"
                >
                  Resolve All
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {conflicts.slice(0, 3).map((conflict, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-white rounded border">
                  <div className="flex items-center gap-3">
                    {getConflictSeverityBadge(conflict.severity)}
                    <div>
                      <p className="font-medium text-sm">{conflict.message}</p>
                      <p className="text-xs text-gray-600">{conflict.type.replace('_', ' ')}</p>
                    </div>
                  </div>
                  <Button size="sm" variant="outline" data-testid="button-resolve-conflict">
                    Resolve
                  </Button>
                </div>
              ))}
              {conflicts.length > 3 && (
                <p className="text-sm text-gray-600 text-center">
                  + {conflicts.length - 3} more conflicts
                </p>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content Area */}
      {viewMode === 'calendar' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Schedule Calendar
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Interactive calendar view will be displayed here</p>
                <p className="text-sm text-gray-400 mt-2">
                  Showing shifts in calendar format with drag-and-drop scheduling
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {viewMode === 'list' && (
        <Tabs defaultValue="shifts" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="shifts">All Shifts</TabsTrigger>
            <TabsTrigger value="recurring">Recurring Series</TabsTrigger>
            <TabsTrigger value="staff">Staff Schedules</TabsTrigger>
            <TabsTrigger value="templates">Templates</TabsTrigger>
          </TabsList>

          <TabsContent value="shifts" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {shifts.map((shift: ShiftInstance) => (
                <Card key={shift.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold">{shift.client.fullName}</h3>
                        <p className="text-sm text-gray-500">{shift.serviceType}</p>
                      </div>
                      <div className="flex flex-col gap-1">
                        {getStatusBadge(shift.status)}
                        {shift.isRecurring && <Badge variant="outline" className="text-xs">Recurring</Badge>}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Staff</p>
                        <p className="font-medium">{shift.staff ? `${shift.staff.firstName} ${shift.staff.lastName}` : 'Unassigned'}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Duration</p>
                        <p className="font-medium">{formatDuration((new Date(shift.endTime).getTime() - new Date(shift.startTime).getTime()) / 60000)}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500 mb-1">Schedule</p>
                      <p className="font-medium text-sm">
                        {format(new Date(shift.startTime), 'MMM dd, yyyy HH:mm')} - {format(new Date(shift.endTime), 'HH:mm')}
                      </p>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500 mb-1">Location</p>
                      <p className="text-sm">{shift.client.address}</p>
                    </div>

                    {shift.ratingByClient && (
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 text-yellow-500" />
                        <span className="text-sm font-medium">{shift.ratingByClient.toFixed(1)}</span>
                        <span className="text-xs text-gray-500">Client Rating</span>
                      </div>
                    )}

                    <div className="pt-2 border-t flex justify-between items-center">
                      <span className="text-xs text-gray-500">
                        {shift.isRecurring ? 'Recurring shift' : 'One-time shift'}
                      </span>
                      <div className="flex gap-1">
                        <Button size="sm" variant="outline" data-testid="button-view-shift">
                          <Eye className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="outline" data-testid="button-edit-shift">
                          <Edit className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="recurring" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recurringSeries.map((series: RecurringSeries) => (
                <Card key={series.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold">{series.name}</h3>
                        <p className="text-sm text-gray-500">{series.client.fullName}</p>
                      </div>
                      <div className="flex flex-col gap-1">
                        <Badge className={series.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                          {series.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div>
                      <p className="text-sm text-gray-500 mb-1">Pattern</p>
                      <p className="font-medium text-sm">{getRecurringPatternDescription(series.pattern)}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Service</p>
                        <p className="font-medium">{series.baseShift.serviceType}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Duration</p>
                        <p className="font-medium">{formatDuration(series.baseShift.duration)}</p>
                      </div>
                    </div>

                    <div className="grid grid-cols-3 gap-4 text-xs">
                      <div className="text-center">
                        <p className="text-gray-500">Total</p>
                        <p className="font-medium">{series.totalInstances}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-gray-500">Completed</p>
                        <p className="font-medium">{series.completedInstances}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-gray-500">Cancelled</p>
                        <p className="font-medium">{series.cancelledInstances}</p>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Completion Rate</span>
                        <span>{series.totalInstances > 0 ? formatPercentage((series.completedInstances / series.totalInstances) * 100) : '0%'}</span>
                      </div>
                      <Progress 
                        value={series.totalInstances > 0 ? (series.completedInstances / series.totalInstances) * 100 : 0} 
                        className="h-2" 
                      />
                    </div>

                    <div className="pt-2 border-t flex justify-between items-center">
                      <span className="text-xs text-gray-500">
                        Next: {series.nextInstanceDate ? format(new Date(series.nextInstanceDate), 'MMM dd') : 'None'}
                      </span>
                      <div className="flex gap-1">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => generateShiftsMutation.mutate({ seriesId: series.id, months: 6 })}
                          data-testid="button-generate-shifts"
                        >
                          <Plus className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="outline" data-testid="button-edit-series">
                          <Edit className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="staff" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {staffSchedules.map((schedule: StaffSchedule) => (
                <Card key={schedule.staffId} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold">{schedule.staffName}</h3>
                        <p className="text-sm text-gray-500">{schedule.role}</p>
                      </div>
                      <Badge variant="outline">{schedule.shifts.length} shifts</Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Total Hours</p>
                        <p className="font-medium">{formatDuration(schedule.totalHours * 60)}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Utilization</p>
                        <p className={`font-medium ${getScoreColor(schedule.utilizationRate)}`}>
                          {formatPercentage(schedule.utilizationRate)}
                        </p>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Hours vs Target</span>
                        <span>{schedule.totalHours}h / {schedule.preferredHours}h</span>
                      </div>
                      <Progress 
                        value={schedule.preferredHours > 0 ? (schedule.totalHours / schedule.preferredHours) * 100 : 0} 
                        className="h-2" 
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div>
                        <p className="text-gray-500">Travel Time</p>
                        <p className="font-medium">{formatDuration(schedule.travelTime)}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Overtime</p>
                        <p className="font-medium">{formatDuration(schedule.overtimeHours * 60)}</p>
                      </div>
                    </div>

                    <div className="pt-2 border-t flex justify-between items-center">
                      <span className="text-xs text-gray-500">
                        {schedule.shifts.filter(s => s.status === 'completed').length} completed
                      </span>
                      <div className="flex gap-1">
                        <Button size="sm" variant="outline" data-testid="button-view-staff-schedule">
                          <Eye className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="outline" data-testid="button-edit-staff-schedule">
                          <Edit className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="templates" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {templates.map((template: ShiftTemplate) => (
                <Card key={template.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold">{template.name}</h3>
                        <p className="text-sm text-gray-500">{template.serviceType}</p>
                      </div>
                      <div className="flex flex-col gap-1">
                        <Badge className={template.isActive ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}>
                          {template.isActive ? 'Active' : 'Inactive'}
                        </Badge>
                        {getPriorityBadge(template.priority)}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-gray-600 line-clamp-2">{template.description}</p>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Duration</p>
                        <p className="font-medium">{formatDuration(template.duration)}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Travel Time</p>
                        <p className="font-medium">{formatDuration(template.travelTime)}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500 mb-2">Required Skills</p>
                      <div className="flex flex-wrap gap-1">
                        {template.requiredSkills.slice(0, 3).map((skill, index) => (
                          <Badge key={index} variant="outline" className="text-xs">{skill}</Badge>
                        ))}
                        {template.requiredSkills.length > 3 && (
                          <Badge variant="outline" className="text-xs">+{template.requiredSkills.length - 3}</Badge>
                        )}
                      </div>
                    </div>

                    <div className="pt-2 border-t flex justify-between items-center">
                      <span className="text-xs text-gray-500">
                        For {template.defaultStaffRole}
                      </span>
                      <div className="flex gap-1">
                        <Button size="sm" variant="outline" data-testid="button-use-template">
                          <Copy className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="outline" data-testid="button-edit-template">
                          <Edit className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>
        </Tabs>
      )}

      {/* Timeline View */}
      {viewMode === 'timeline' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Schedule Timeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Timeline view will be displayed here</p>
                <p className="text-sm text-gray-400 mt-2">
                  Showing chronological schedule with staff assignments and conflicts
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Analytics View */}
      {viewMode === 'analytics' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Scheduling Trends
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <TrendingUp className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">Scheduling trends chart will be displayed here</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Staff Utilization
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <BarChart3 className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">Staff utilization analytics will be displayed here</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Coverage Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Target className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">Coverage analysis will be displayed here</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* New Shift Modal */}
      <Dialog open={showNewShift} onOpenChange={setShowNewShift}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Schedule New Shift</DialogTitle>
          </DialogHeader>
          
          <div className="text-center py-8">
            <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">Shift creation form will be implemented here</p>
            <Button className="mt-4" onClick={() => setShowNewShift(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Recurring Series Modal */}
      <Dialog open={showRecurringSeries} onOpenChange={setShowRecurringSeries}>
        <DialogContent className="max-w-6xl">
          <DialogHeader>
            <DialogTitle>Create Recurring Shift Series</DialogTitle>
          </DialogHeader>
          
          <div className="text-center py-8">
            <RefreshCw className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">Recurring series creation wizard will be implemented here</p>
            <p className="text-sm text-gray-400 mt-2">
              Configure complex recurring patterns for multiple months and years
            </p>
            <Button className="mt-4" onClick={() => setShowRecurringSeries(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Bulk Scheduling Modal */}
      <Dialog open={showBulkScheduling} onOpenChange={setShowBulkScheduling}>
        <DialogContent className="max-w-5xl">
          <DialogHeader>
            <DialogTitle>Bulk Scheduling Assistant</DialogTitle>
          </DialogHeader>
          
          <div className="text-center py-8">
            <Copy className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">Bulk scheduling interface will be implemented here</p>
            <p className="text-sm text-gray-400 mt-2">
              Schedule multiple shifts across different clients and time periods
            </p>
            <Button className="mt-4" onClick={() => setShowBulkScheduling(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}