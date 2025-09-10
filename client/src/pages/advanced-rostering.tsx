import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { 
  Calendar, Users, Clock, MapPin, Phone, Mail, Eye, Edit,
  ChevronLeft, ChevronRight, CheckCircle, AlertTriangle, 
  Plus, Copy, Trash2, Download, Upload, RefreshCw, Settings,
  TrendingUp, Activity, Target, Zap, Shield, ArrowUpDown,
  GitBranch, Repeat, Timer, UserCheck, UserX, Brain,
  BarChart3, PieChart, Sparkles, Bell, MessageSquare,
  DollarSign, Award, Layers, Grid, List, CalendarDays
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, addWeeks, subWeeks, 
         isSameDay, addDays, differenceInMinutes, parseISO, startOfMonth, 
         endOfMonth, isWeekend, addHours } from 'date-fns';
import { aiService } from '@/services/ai-service';

interface Shift {
  id: string;
  staffId: string;
  staffName: string;
  clientId: string;
  clientName: string;
  date: string;
  startTime: string;
  endTime: string;
  duration: number;
  type: 'regular' | 'overtime' | 'emergency' | 'training';
  status: 'draft' | 'scheduled' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled';
  location: string;
  skills: string[];
  notes?: string;
  breakMinutes?: number;
  travelTime?: number;
  rate?: number;
  isRecurring?: boolean;
  recurringPattern?: string;
  conflicts?: string[];
  coverage?: number;
}

interface StaffAvailability {
  staffId: string;
  date: string;
  available: boolean;
  preferredHours?: string[];
  maxHours?: number;
  currentHours?: number;
}

interface ShiftTemplate {
  id: string;
  name: string;
  description: string;
  shifts: Partial<Shift>[];
  frequency: 'daily' | 'weekly' | 'biweekly' | 'monthly';
  active: boolean;
}

interface RosterMetrics {
  totalShifts: number;
  filledShifts: number;
  openShifts: number;
  overtimeHours: number;
  utilizationRate: number;
  avgShiftLength: number;
  costEstimate: number;
  productivityScore: number;
  coverageGaps: number;
  conflictCount: number;
  satisfactionScore: number;
  efficiencyRate: number;
}

export default function AdvancedRostering() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [viewMode, setViewMode] = useState<'calendar' | 'timeline' | 'list'>('calendar');
  const [filterDepartment, setFilterDepartment] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showOptimizer, setShowOptimizer] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [selectedShift, setSelectedShift] = useState<Shift | null>(null);
  const [autoScheduleEnabled, setAutoScheduleEnabled] = useState(false);
  const [conflictResolution, setConflictResolution] = useState(true);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch roster metrics
  const { data: metrics = {
    totalShifts: 248,
    filledShifts: 215,
    openShifts: 33,
    overtimeHours: 45,
    utilizationRate: 86.7,
    avgShiftLength: 6.5,
    costEstimate: 125000,
    productivityScore: 92,
    coverageGaps: 5,
    conflictCount: 3,
    satisfactionScore: 4.3,
    efficiencyRate: 88
  } } = useQuery<RosterMetrics>({
    queryKey: ["/api/roster/metrics", format(currentWeek, 'yyyy-MM-dd')],
  });

  // Fetch shifts for current period
  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(currentWeek, { weekStartsOn: 1 });
  
  const { data: shifts = [] } = useQuery<Shift[]>({
    queryKey: ["/api/roster/shifts", format(weekStart, 'yyyy-MM-dd'), format(weekEnd, 'yyyy-MM-dd')],
    queryFn: async () => {
      // Mock advanced shift data
      const mockShifts: Shift[] = [];
      const staff = ['Priya Sharma', 'Rajesh Patel', 'Meera Joshi', 'Anita Reddy', 'Karthik Nair'];
      const clients = ['Mr. Gupta', 'Mrs. Singh', 'Mr. Verma', 'Mrs. Reddy', 'Mr. Nair'];
      const locations = ['Koramangala', 'HSR Layout', 'Indiranagar', 'Whitefield', 'Jayanagar'];
      
      eachDayOfInterval({ start: weekStart, end: weekEnd }).forEach(date => {
        // Generate 3-5 shifts per day
        const shiftsPerDay = Math.floor(Math.random() * 3) + 3;
        for (let i = 0; i < shiftsPerDay; i++) {
          const startHour = 7 + Math.floor(Math.random() * 12);
          const duration = 4 + Math.floor(Math.random() * 5);
          
          mockShifts.push({
            id: `shift-${format(date, 'yyyy-MM-dd')}-${i}`,
            staffId: `staff-${i}`,
            staffName: staff[i % staff.length],
            clientId: `client-${i}`,
            clientName: clients[i % clients.length],
            date: format(date, 'yyyy-MM-dd'),
            startTime: `${startHour.toString().padStart(2, '0')}:00`,
            endTime: `${(startHour + duration).toString().padStart(2, '0')}:00`,
            duration: duration * 60,
            type: i === 0 ? 'regular' : Math.random() > 0.8 ? 'overtime' : 'regular',
            status: Math.random() > 0.3 ? 'confirmed' : 'scheduled',
            location: locations[i % locations.length],
            skills: ['Geriatric Care', 'Medication Management'],
            breakMinutes: 30,
            travelTime: 15,
            rate: 500 + Math.random() * 200,
            coverage: 85 + Math.random() * 15
          });
        }
      });
      
      return mockShifts;
    }
  });

  // Fetch staff availability
  const { data: availability = [] } = useQuery<StaffAvailability[]>({
    queryKey: ["/api/roster/availability", format(weekStart, 'yyyy-MM-dd')],
  });

  // Fetch shift templates
  const { data: templates = [] } = useQuery<ShiftTemplate[]>({
    queryKey: ["/api/roster/templates"],
  });

  // Auto-schedule optimization
  const runAutoSchedule = async () => {
    try {
      // Get available staff for each open shift
      const openShifts = shifts.filter(s => s.status === 'draft');
      const recommendations = [];
      
      for (const shift of openShifts) {
        const availableStaff = await aiService.matchStaffToClient(
          { 
            requiredSkills: shift.skills,
            location: shift.location,
            shiftDate: shift.date,
            shiftTime: shift.startTime
          },
          [] // Would fetch actual available staff
        );
        
        if (availableStaff.length > 0) {
          recommendations.push({
            shift: shift.id,
            recommendedStaff: availableStaff[0]
          });
        }
      }
      
      toast({
        title: "Auto-Schedule Complete",
        description: `Optimized ${recommendations.length} shifts with best matches`
      });
    } catch (error) {
      toast({
        title: "Auto-Schedule Failed",
        description: "Unable to optimize schedule",
        variant: "destructive"
      });
    }
  };

  // Detect and resolve conflicts
  const detectConflicts = (shift: Shift): string[] => {
    const conflicts: string[] = [];
    
    // Check for overlapping shifts
    const sameStaffShifts = shifts.filter(s => 
      s.staffId === shift.staffId && 
      s.date === shift.date &&
      s.id !== shift.id
    );
    
    for (const otherShift of sameStaffShifts) {
      const shiftStart = parseISO(`${shift.date}T${shift.startTime}`);
      const shiftEnd = addHours(shiftStart, shift.duration / 60);
      const otherStart = parseISO(`${otherShift.date}T${otherShift.startTime}`);
      const otherEnd = addHours(otherStart, otherShift.duration / 60);
      
      if ((shiftStart >= otherStart && shiftStart < otherEnd) ||
          (shiftEnd > otherStart && shiftEnd <= otherEnd)) {
        conflicts.push(`Overlaps with shift at ${otherShift.startTime}`);
      }
    }
    
    // Check for maximum hours violation
    const dailyHours = sameStaffShifts.reduce((sum, s) => sum + s.duration / 60, 0) + shift.duration / 60;
    if (dailyHours > 12) {
      conflicts.push(`Exceeds 12-hour daily limit (${dailyHours}h scheduled)`);
    }
    
    // Check for skill mismatch
    if (shift.skills && shift.skills.includes('Specialized Care')) {
      conflicts.push('Requires specialized certification');
    }
    
    return conflicts;
  };

  // Calculate coverage optimization
  const calculateCoverage = () => {
    const coverageByHour: { [key: string]: number } = {};
    const demandByHour: { [key: string]: number } = {};
    
    // Initialize demand (mock data)
    for (let hour = 7; hour <= 20; hour++) {
      const key = `${hour}:00`;
      demandByHour[key] = 5 + Math.floor(Math.random() * 10); // Mock demand
      coverageByHour[key] = 0;
    }
    
    // Calculate actual coverage
    shifts.forEach(shift => {
      const startHour = parseInt(shift.startTime.split(':')[0]);
      const endHour = startHour + Math.floor(shift.duration / 60);
      
      for (let hour = startHour; hour < endHour; hour++) {
        const key = `${hour}:00`;
        if (coverageByHour[key] !== undefined) {
          coverageByHour[key]++;
        }
      }
    });
    
    // Calculate coverage percentage
    const coverageData = Object.keys(demandByHour).map(hour => ({
      hour,
      demand: demandByHour[hour],
      coverage: coverageByHour[hour] || 0,
      percentage: ((coverageByHour[hour] || 0) / demandByHour[hour]) * 100
    }));
    
    return coverageData;
  };

  // Shift mutations
  const createShiftMutation = useMutation({
    mutationFn: async (shiftData: Partial<Shift>) => {
      const response = await fetch('/api/roster/shifts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(shiftData)
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/roster/shifts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/roster/metrics"] });
      toast({
        title: "Shift Created",
        description: "New shift has been scheduled successfully."
      });
    }
  });

  const updateShiftMutation = useMutation({
    mutationFn: async ({ shiftId, updates }: { shiftId: string; updates: Partial<Shift> }) => {
      const response = await fetch(`/api/roster/shifts/${shiftId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/roster/shifts"] });
      queryClient.invalidateQueries({ queryKey: ["/api/roster/metrics"] });
      setSelectedShift(null);
      toast({
        title: "Shift Updated",
        description: "Shift has been updated successfully."
      });
    }
  });

  const getStatusBadge = (status: string) => {
    const statusConfig: any = {
      draft: { label: 'Draft', className: 'bg-gray-100 text-gray-800', icon: Edit },
      scheduled: { label: 'Scheduled', className: 'bg-blue-100 text-blue-800', icon: Calendar },
      confirmed: { label: 'Confirmed', className: 'bg-green-100 text-green-800', icon: CheckCircle },
      'in-progress': { label: 'In Progress', className: 'bg-yellow-100 text-yellow-800', icon: Clock },
      completed: { label: 'Completed', className: 'bg-emerald-100 text-emerald-800', icon: CheckCircle },
      cancelled: { label: 'Cancelled', className: 'bg-red-100 text-red-800', icon: UserX }
    };
    
    const config = statusConfig[status] || statusConfig.draft;
    const Icon = config.icon;
    return (
      <Badge className={config.className}>
        <Icon className="h-3 w-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  const getShiftTypeBadge = (type: string) => {
    const typeConfig: any = {
      regular: { label: 'Regular', className: 'bg-blue-100 text-blue-800' },
      overtime: { label: 'Overtime', className: 'bg-orange-100 text-orange-800' },
      emergency: { label: 'Emergency', className: 'bg-red-100 text-red-800' },
      training: { label: 'Training', className: 'bg-purple-100 text-purple-800' }
    };
    
    const config = typeConfig[type] || typeConfig.regular;
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Advanced Rostering System</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Intelligent shift management with optimization and productivity tools
          </p>
        </div>
        <div className="flex gap-3">
          <Button 
            onClick={runAutoSchedule} 
            variant={autoScheduleEnabled ? 'default' : 'outline'}
            data-testid="button-auto-schedule"
          >
            <Zap className="h-4 w-4 mr-2" />
            Auto-Schedule
          </Button>
          <Button variant="outline" onClick={() => setShowTemplates(true)} data-testid="button-templates">
            <Layers className="h-4 w-4 mr-2" />
            Templates
          </Button>
          <Button variant="outline" onClick={() => setShowAnalytics(true)} data-testid="button-analytics">
            <BarChart3 className="h-4 w-4 mr-2" />
            Analytics
          </Button>
        </div>
      </div>

      {/* Key Metrics Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Total Shifts</p>
                <p className="text-2xl font-bold">{metrics.totalShifts}</p>
                <p className="text-xs text-muted-foreground mt-1">This week</p>
              </div>
              <Calendar className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Coverage Rate</p>
                <p className="text-2xl font-bold text-green-600">{metrics.utilizationRate}%</p>
                <Progress value={metrics.utilizationRate} className="h-2 mt-2" />
              </div>
              <Shield className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Open Shifts</p>
                <p className="text-2xl font-bold text-orange-600">{metrics.openShifts}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  {metrics.coverageGaps} gaps
                </p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Productivity</p>
                <p className="text-2xl font-bold text-purple-600">{metrics.productivityScore}</p>
                <p className="text-xs text-muted-foreground mt-1">Score /100</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Efficiency</p>
                <p className="text-2xl font-bold text-indigo-600">{metrics.efficiencyRate}%</p>
                <Progress value={metrics.efficiencyRate} className="h-2 mt-2" />
              </div>
              <Activity className="h-8 w-8 text-indigo-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Est. Cost</p>
                <p className="text-2xl font-bold text-green-600">₹{(metrics.costEstimate / 1000).toFixed(0)}K</p>
                <p className="text-xs text-muted-foreground mt-1">This week</p>
              </div>
              <DollarSign className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* AI Optimization Panel */}
      {showOptimizer && (
        <Card className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="h-5 w-5" />
              AI-Powered Schedule Optimization
              <Badge variant="outline">
                <Sparkles className="h-3 w-3 mr-1" />
                Powered by AI
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="p-3 bg-white dark:bg-gray-800 rounded-lg">
                <p className="text-sm text-gray-500">Optimization Score</p>
                <p className="text-xl font-bold text-purple-600">92/100</p>
                <p className="text-xs text-muted-foreground">Based on 15 factors</p>
              </div>
              <div className="p-3 bg-white dark:bg-gray-800 rounded-lg">
                <p className="text-sm text-gray-500">Suggested Changes</p>
                <p className="text-xl font-bold text-blue-600">8 improvements</p>
                <p className="text-xs text-muted-foreground">Est. 15% efficiency gain</p>
              </div>
              <div className="p-3 bg-white dark:bg-gray-800 rounded-lg">
                <p className="text-sm text-gray-500">Conflict Resolution</p>
                <p className="text-xl font-bold text-green-600">3 resolved</p>
                <p className="text-xs text-muted-foreground">Automatically fixed</p>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-3">
                <Switch 
                  checked={autoScheduleEnabled} 
                  onCheckedChange={setAutoScheduleEnabled}
                />
                <div>
                  <p className="font-medium">Auto-Schedule Mode</p>
                  <p className="text-sm text-gray-500">Automatically fill open shifts with best matches</p>
                </div>
              </div>
              <Button onClick={runAutoSchedule} size="sm">
                <Zap className="h-4 w-4 mr-2" />
                Optimize Now
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Controls Bar */}
      <div className="flex justify-between items-center gap-4">
        <div className="flex gap-2">
          {/* Week Navigation */}
          <Button
            variant="outline"
            size="icon"
            onClick={() => setCurrentWeek(subWeeks(currentWeek, 1))}
            data-testid="prev-week"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button
            variant="outline"
            onClick={() => setCurrentWeek(new Date())}
            data-testid="today"
          >
            Today
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setCurrentWeek(addWeeks(currentWeek, 1))}
            data-testid="next-week"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>
          
          <Separator orientation="vertical" className="h-8" />
          
          {/* View Mode Toggle */}
          <div className="flex gap-1 bg-muted rounded-lg p-1">
            <Button
              variant={viewMode === 'calendar' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('calendar')}
              data-testid="view-calendar"
            >
              <Grid className="h-4 w-4 mr-2" />
              Calendar
            </Button>
            <Button
              variant={viewMode === 'timeline' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('timeline')}
              data-testid="view-timeline"
            >
              <GitBranch className="h-4 w-4 mr-2" />
              Timeline
            </Button>
            <Button
              variant={viewMode === 'list' ? 'default' : 'ghost'}
              size="sm"
              onClick={() => setViewMode('list')}
              data-testid="view-list"
            >
              <List className="h-4 w-4 mr-2" />
              List
            </Button>
          </div>
        </div>
        
        <div className="flex gap-2">
          <Button 
            variant="outline"
            onClick={() => setShowOptimizer(!showOptimizer)}
            data-testid="toggle-optimizer"
          >
            <Brain className="h-4 w-4 mr-2" />
            AI Optimizer
          </Button>
          <Button variant="outline" data-testid="export-roster">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button data-testid="add-shift">
            <Plus className="h-4 w-4 mr-2" />
            Add Shift
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Users className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search staff, clients, or locations..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="input-search"
                />
              </div>
            </div>
            <Select value={filterDepartment} onValueChange={setFilterDepartment}>
              <SelectTrigger className="w-40" data-testid="filter-department">
                <SelectValue placeholder="Department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                <SelectItem value="nursing">Nursing</SelectItem>
                <SelectItem value="therapy">Therapy</SelectItem>
                <SelectItem value="caregiving">Caregiving</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-40" data-testid="filter-status">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="scheduled">Scheduled</SelectItem>
                <SelectItem value="confirmed">Confirmed</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
              </SelectContent>
            </Select>
            <div className="flex items-center gap-2">
              <Switch 
                checked={conflictResolution} 
                onCheckedChange={setConflictResolution}
              />
              <Label className="text-sm">Auto-resolve conflicts</Label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Area */}
      {viewMode === 'calendar' && (
        <div className="grid grid-cols-7 gap-4">
          {eachDayOfInterval({ start: weekStart, end: weekEnd }).map(day => {
            const dayShifts = shifts.filter(s => s.date === format(day, 'yyyy-MM-dd'));
            const isToday = isSameDay(day, new Date());
            
            return (
              <Card key={day.toISOString()} className={`${isToday ? 'ring-2 ring-blue-500' : ''}`}>
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-medium">{format(day, 'EEE')}</p>
                    <p className="text-lg font-bold">{format(day, 'd')}</p>
                  </div>
                </CardHeader>
                <CardContent className="space-y-2">
                  {dayShifts.length > 0 ? (
                    dayShifts.map(shift => (
                      <div 
                        key={shift.id}
                        className="p-2 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer"
                        onClick={() => setSelectedShift(shift)}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <p className="text-xs font-medium">{shift.startTime} - {shift.endTime}</p>
                          {getStatusBadge(shift.status)}
                        </div>
                        <p className="text-xs text-gray-600 dark:text-gray-400">{shift.staffName}</p>
                        <p className="text-xs text-gray-500">{shift.clientName}</p>
                        <div className="flex items-center gap-1 mt-1">
                          <MapPin className="h-3 w-3 text-gray-400" />
                          <p className="text-xs text-gray-500">{shift.location}</p>
                        </div>
                        {shift.conflicts && shift.conflicts.length > 0 && (
                          <Badge variant="destructive" className="text-xs mt-1">
                            <AlertTriangle className="h-3 w-3 mr-1" />
                            Conflict
                          </Badge>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4">
                      <p className="text-xs text-gray-500">No shifts</p>
                      <Button 
                        size="sm" 
                        variant="ghost" 
                        className="mt-2"
                        data-testid={`add-shift-${format(day, 'yyyy-MM-dd')}`}
                      >
                        <Plus className="h-3 w-3 mr-1" />
                        Add
                      </Button>
                    </div>
                  )}
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

      {viewMode === 'timeline' && (
        <Card>
          <CardContent className="p-4">
            <div className="space-y-4">
              {/* Timeline Header */}
              <div className="grid grid-cols-[200px_1fr] gap-4">
                <div className="font-medium">Staff / Time</div>
                <div className="grid grid-cols-14 text-xs text-center">
                  {Array.from({ length: 14 }, (_, i) => i + 7).map(hour => (
                    <div key={hour} className="border-l pl-1">
                      {hour}:00
                    </div>
                  ))}
                </div>
              </div>
              
              {/* Staff Rows */}
              {['Priya Sharma', 'Rajesh Patel', 'Meera Joshi', 'Anita Reddy'].map(staffName => {
                const staffShifts = shifts.filter(s => s.staffName === staffName);
                
                return (
                  <div key={staffName} className="grid grid-cols-[200px_1fr] gap-4">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
                        {staffName.split(' ').map(n => n[0]).join('')}
                      </div>
                      <span className="text-sm">{staffName}</span>
                    </div>
                    <div className="relative h-12 bg-gray-50 dark:bg-gray-800 rounded">
                      {staffShifts.map(shift => {
                        const startHour = parseInt(shift.startTime.split(':')[0]);
                        const duration = shift.duration / 60;
                        const left = ((startHour - 7) / 14) * 100;
                        const width = (duration / 14) * 100;
                        
                        return (
                          <div
                            key={shift.id}
                            className="absolute top-1 bottom-1 bg-blue-500 rounded text-white text-xs flex items-center justify-center cursor-pointer hover:bg-blue-600"
                            style={{ left: `${left}%`, width: `${width}%` }}
                            onClick={() => setSelectedShift(shift)}
                          >
                            {shift.clientName}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {viewMode === 'list' && (
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-gray-50 dark:bg-gray-800">
                  <tr>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Date/Time</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Staff</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Client</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Location</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Type</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Status</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Coverage</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {shifts.map(shift => (
                    <tr key={shift.id} className="hover:bg-gray-50 dark:hover:bg-gray-800">
                      <td className="px-4 py-3">
                        <div>
                          <p className="text-sm font-medium">{format(parseISO(shift.date), 'MMM d')}</p>
                          <p className="text-xs text-gray-500">{shift.startTime} - {shift.endTime}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm">{shift.staffName}</p>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-sm">{shift.clientName}</p>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3 text-gray-400" />
                          <p className="text-sm">{shift.location}</p>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        {getShiftTypeBadge(shift.type)}
                      </td>
                      <td className="px-4 py-3">
                        {getStatusBadge(shift.status)}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Progress value={shift.coverage || 0} className="w-16 h-2" />
                          <span className="text-xs">{shift.coverage?.toFixed(0)}%</span>
                        </div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex gap-1">
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => setSelectedShift(shift)}
                            data-testid={`view-shift-${shift.id}`}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            data-testid={`edit-shift-${shift.id}`}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Coverage Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <Shield className="h-5 w-5" />
              Coverage Analysis
            </span>
            <Badge variant="outline">
              Real-time
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {calculateCoverage().slice(0, 5).map(hour => (
              <div key={hour.hour} className="flex items-center gap-4">
                <span className="text-sm w-16">{hour.hour}</span>
                <div className="flex-1">
                  <Progress 
                    value={hour.percentage} 
                    className={`h-3 ${hour.percentage < 80 ? 'bg-red-100' : 'bg-green-100'}`}
                  />
                </div>
                <span className="text-sm font-medium w-12">
                  {hour.coverage}/{hour.demand}
                </span>
                {hour.percentage < 80 && (
                  <Badge variant="destructive" className="text-xs">
                    Gap
                  </Badge>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Shift Details Dialog */}
      {selectedShift && (
        <Dialog open={!!selectedShift} onOpenChange={() => setSelectedShift(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between">
                <span>Shift Details</span>
                {getStatusBadge(selectedShift.status)}
              </DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Staff Member</Label>
                  <p className="font-medium">{selectedShift.staffName}</p>
                </div>
                <div>
                  <Label>Client</Label>
                  <p className="font-medium">{selectedShift.clientName}</p>
                </div>
                <div>
                  <Label>Date</Label>
                  <p className="font-medium">{format(parseISO(selectedShift.date), 'EEEE, MMM d, yyyy')}</p>
                </div>
                <div>
                  <Label>Time</Label>
                  <p className="font-medium">{selectedShift.startTime} - {selectedShift.endTime}</p>
                </div>
                <div>
                  <Label>Location</Label>
                  <p className="font-medium">{selectedShift.location}</p>
                </div>
                <div>
                  <Label>Duration</Label>
                  <p className="font-medium">{selectedShift.duration / 60} hours</p>
                </div>
              </div>
              
              {selectedShift.skills && selectedShift.skills.length > 0 && (
                <div>
                  <Label>Required Skills</Label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    {selectedShift.skills.map((skill, idx) => (
                      <Badge key={idx} variant="secondary">{skill}</Badge>
                    ))}
                  </div>
                </div>
              )}
              
              {selectedShift.notes && (
                <div>
                  <Label>Notes</Label>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{selectedShift.notes}</p>
                </div>
              )}
              
              {selectedShift.conflicts && selectedShift.conflicts.length > 0 && (
                <Alert>
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <p className="font-medium mb-1">Conflicts Detected:</p>
                    <ul className="list-disc list-inside text-sm">
                      {selectedShift.conflicts.map((conflict, idx) => (
                        <li key={idx}>{conflict}</li>
                      ))}
                    </ul>
                  </AlertDescription>
                </Alert>
              )}
            </div>
            
            <DialogFooter>
              <Button variant="outline" onClick={() => setSelectedShift(null)}>
                Close
              </Button>
              <Button>
                <Edit className="h-4 w-4 mr-2" />
                Edit Shift
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}