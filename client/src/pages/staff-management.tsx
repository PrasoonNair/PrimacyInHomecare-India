import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { insertStaffSchema } from '@shared/schema';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { 
  Users, UserPlus, UserCheck, Search, Filter, Plus, Calendar,
  Phone, Mail, Eye, Edit, Clock, TrendingUp, Award, AlertTriangle,
  Shield, Heart, Activity, Target, BarChart3, Download, Upload,
  Briefcase, GraduationCap, Star, MapPin, UserX, RefreshCw,
  Settings, ChevronRight, CheckCircle, XCircle, Stethoscope,
  Brain, Sparkles, Trophy, Gift, HeartHandshake, FileCheck,
  DollarSign, PieChart, LineChart, Zap, MessageSquare
} from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';

interface StaffMember {
  id: string;
  employeeId: string;
  firstName: string;
  lastName: string;
  fullName: string;
  role: string;
  department: string;
  email: string;
  phone: string;
  address: string;
  dateOfJoining: string;
  status: 'active' | 'inactive' | 'on-leave' | 'terminated';
  specializations: string[];
  certifications: string[];
  performanceScore: number;
  attendanceRate: number;
  clientSatisfaction: number;
  completedTrainings: number;
  upcomingShifts: number;
  completedShifts: number;
  medicalFitness: 'valid' | 'expiring' | 'expired';
  medicalExpiryDate: string;
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
}

interface StaffMetrics {
  totalStaff: number;
  activeStaff: number;
  onLeave: number;
  newHires: number;
  avgPerformance: number;
  avgAttendance: number;
  avgSatisfaction: number;
  trainingCompliance: number;
  medicalCompliance: number;
  turnoverRate: number;
  utilizationRate: number;
  overtimeHours: number;
  segments?: {
    highPerformers: number;
    standard: number;
    needsImprovement: number;
    probation: number;
  };
  predictions?: {
    attritionRisk: number;
    trainingNeeds: number;
    capacityForecast: number;
  };
}

interface PerformanceData {
  staffId: string;
  month: string;
  kpi: string;
  score: number;
  target: number;
}

// Create staff form schema for validation
const staffFormSchema = z.object({
  firstName: z.string().min(1, "First name is required"),
  lastName: z.string().min(1, "Last name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().regex(/^[\+]?[0-9\s\-]{10,15}$/, "Invalid phone number"),
  address: z.string().min(1, "Address is required"),
  dateOfJoining: z.string().min(1, "Date of joining is required"),
  role: z.string().min(1, "Role is required"),
  roleType: z.string().min(1, "Role type is required"),
  department: z.string().min(1, "Department is required"),
  skills: z.array(z.string()).optional(),
  languages: z.array(z.string()).optional(),
  specializations: z.string().optional(),
  certifications: z.string().optional(),
  emergencyContactName: z.string().min(1, "Emergency contact name is required"),
  emergencyContactPhone: z.string().regex(/^[\+]?[0-9\s\-]{10,15}$/, "Invalid emergency phone"),
  emergencyContactRelation: z.string().optional(),
  medicalExpiryDate: z.string().optional(),
  branchId: z.string().default('branch-1'),
  maxHoursPerWeek: z.number().min(1).max(60).default(40)
});

type StaffFormData = z.infer<typeof staffFormSchema>;

export default function StaffManagement() {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [performanceFilter, setPerformanceFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [selectedStaff, setSelectedStaff] = useState<StaffMember | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showPerformanceModal, setShowPerformanceModal] = useState(false);
  const [showTrainingModal, setShowTrainingModal] = useState(false);
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [dateRange, setDateRange] = useState('30days');
  const { toast } = useToast();
  
  // Form hook for new staff member with validation
  const form = useForm<StaffFormData>({
    resolver: zodResolver(staffFormSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      address: '',
      dateOfJoining: '',
      role: '',
      roleType: '',
      department: '',
      specializations: '',
      certifications: '',
      emergencyContactName: '',
      emergencyContactPhone: '',
      emergencyContactRelation: '',
      medicalExpiryDate: '',
      branchId: 'branch-1',
      maxHoursPerWeek: 40,
      skills: [],
      languages: []
    }
  });

  // Fetch staff metrics
  const { data: metrics = {
    totalStaff: 156,
    activeStaff: 142,
    onLeave: 8,
    newHires: 12,
    avgPerformance: 4.2,
    avgAttendance: 92,
    avgSatisfaction: 4.5,
    trainingCompliance: 88,
    medicalCompliance: 95,
    turnoverRate: 8,
    utilizationRate: 78,
    overtimeHours: 245,
    segments: {
      highPerformers: 42,
      standard: 86,
      needsImprovement: 22,
      probation: 6
    },
    predictions: {
      attritionRisk: 5,
      trainingNeeds: 18,
      capacityForecast: 92
    }
  } } = useQuery<StaffMetrics>({
    queryKey: ["/api/staff/metrics", dateRange],
  });

  // Fetch staff performance analytics
  const { data: performanceAnalytics } = useQuery({
    queryKey: ["/api/staff/performance-analytics"],
    enabled: showAnalytics
  });

  // Fetch staff list with filtering
  const { data: staff = [], isLoading: isLoadingStaff, error: staffError } = useQuery<StaffMember[]>({
    queryKey: ["/api/staff/advanced", statusFilter, departmentFilter, performanceFilter, searchTerm],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (departmentFilter !== 'all') params.append('department', departmentFilter);
      if (performanceFilter !== 'all') params.append('performance', performanceFilter);
      if (searchTerm) params.append('search', searchTerm);
      
      try {
        const response = await fetch(`/api/staff/advanced?${params.toString()}`);
        const data = await response.json();
        
        // If we get an error response, return empty array
        if (!response.ok || data.error) {
          console.warn('Failed to fetch staff:', data.error || response.statusText);
          return [];
        }
        
        // Ensure we return an array
        return Array.isArray(data) ? data : [];
      } catch (error) {
        console.error('Error fetching staff:', error);
        return [];
      }
    }
  });

  // Staff mutations using apiRequest
  const updateStaffMutation = useMutation({
    mutationFn: async ({ staffId, updates }: { staffId: string; updates: any }) => {
      return apiRequest('PUT', `/api/staff/${staffId}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/staff/advanced"] });
      queryClient.invalidateQueries({ queryKey: ["/api/staff/metrics"] });
      toast({
        title: "Staff Updated",
        description: "Staff information has been updated successfully."
      });
    }
  });

  // Create staff mutation using apiRequest
  const createStaffMutation = useMutation({
    mutationFn: async (staffData: StaffFormData) => {
      return apiRequest('POST', '/api/staff', staffData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/staff/advanced"] });
      queryClient.invalidateQueries({ queryKey: ["/api/staff/metrics"] });
      toast({
        title: "Success",
        description: "New staff member has been successfully added."
      });
      setShowAddModal(false);
      form.reset(); // Reset form using react-hook-form
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add staff member. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Handle form submission with validation
  const handleAddStaff = async (data: StaffFormData) => {
    try {
      // Format data for submission
      const formattedData = {
        ...data,
        fullName: `${data.firstName} ${data.lastName}`,
        skills: data.specializations ? data.specializations.split(',').map(s => s.trim()).filter(Boolean) : [],
        languages: data.languages || [],
        specializations: data.specializations ? data.specializations.split(',').map(s => s.trim()).filter(Boolean) : [],
        certifications: data.certifications ? data.certifications.split(',').map(c => c.trim()).filter(Boolean) : [],
        status: 'active',
        employeeCode: `EMP-${Date.now()}` // Generate employee code
      };

      await createStaffMutation.mutateAsync(formattedData);
    } catch (error) {
      console.error('Failed to add staff:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { label: 'Active', className: 'bg-green-100 text-green-800', icon: CheckCircle },
      inactive: { label: 'Inactive', className: 'bg-gray-100 text-gray-800', icon: XCircle },
      'on-leave': { label: 'On Leave', className: 'bg-yellow-100 text-yellow-800', icon: Clock },
      terminated: { label: 'Terminated', className: 'bg-red-100 text-red-800', icon: UserX }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig];
    const Icon = config.icon;
    return (
      <Badge className={config.className}>
        <Icon className="h-3 w-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  const getMedicalBadge = (status: string) => {
    const statusConfig = {
      valid: { label: 'Valid', className: 'bg-green-100 text-green-800', icon: Heart },
      expiring: { label: 'Expiring Soon', className: 'bg-yellow-100 text-yellow-800', icon: AlertTriangle },
      expired: { label: 'Expired', className: 'bg-red-100 text-red-800', icon: XCircle }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig];
    const Icon = config.icon;
    return (
      <Badge className={config.className}>
        <Icon className="h-3 w-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  const getPerformanceBadge = (score: number) => {
    if (score >= 4.5) return <Badge className="bg-emerald-100 text-emerald-800">Excellent</Badge>;
    if (score >= 3.5) return <Badge className="bg-green-100 text-green-800">Good</Badge>;
    if (score >= 2.5) return <Badge className="bg-yellow-100 text-yellow-800">Average</Badge>;
    return <Badge className="bg-red-100 text-red-800">Needs Improvement</Badge>;
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
      />
    ));
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Staff Management</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Comprehensive workforce management with performance tracking and analytics
          </p>
        </div>
        <div className="flex gap-3">
          <Button onClick={() => setShowAddModal(true)} data-testid="button-add-staff">
            <UserPlus className="h-4 w-4 mr-2" />
            Add Staff Member
          </Button>
          <Button variant="outline" data-testid="button-import-staff">
            <Upload className="h-4 w-4 mr-2" />
            Import Staff
          </Button>
        </div>
      </div>

      {/* Enhanced Staff Metrics Dashboard */}
      <div className="space-y-4">
        {/* Primary Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">Total Staff</p>
                  <p className="text-2xl font-bold">{metrics.totalStaff}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    +{metrics.newHires} new hires
                  </p>
                </div>
                <Users className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">Active Now</p>
                  <p className="text-2xl font-bold text-green-600">{metrics.activeStaff}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {((metrics.activeStaff / metrics.totalStaff) * 100).toFixed(0)}% available
                  </p>
                </div>
                <UserCheck className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">Avg Performance</p>
                  <p className="text-2xl font-bold text-purple-600">{metrics.avgPerformance}</p>
                  <div className="flex mt-1">
                    {renderStars(metrics.avgPerformance)}
                  </div>
                </div>
                <Trophy className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">Attendance Rate</p>
                  <p className="text-2xl font-bold text-indigo-600">{metrics.avgAttendance}%</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    <span className={metrics.avgAttendance > 90 ? 'text-green-500' : 'text-orange-500'}>
                      {metrics.avgAttendance > 90 ? '↑' : '↓'} vs target
                    </span>
                  </p>
                </div>
                <Calendar className="h-8 w-8 text-indigo-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">Training Compliance</p>
                  <p className="text-2xl font-bold text-cyan-600">{metrics.trainingCompliance}%</p>
                  <Progress value={metrics.trainingCompliance} className="h-2 mt-2" />
                </div>
                <GraduationCap className="h-8 w-8 text-cyan-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">Medical Fitness</p>
                  <p className="text-2xl font-bold text-green-600">{metrics.medicalCompliance}%</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Compliant staff
                  </p>
                </div>
                <Stethoscope className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Workforce Analytics */}
        {showAnalytics && (
          <Card className="bg-gradient-to-r from-blue-50 to-cyan-50 dark:from-blue-900/20 dark:to-cyan-900/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                Workforce Intelligence & Predictions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-3 bg-white dark:bg-gray-800 rounded-lg">
                  <p className="text-sm text-gray-500">Attrition Risk Alert</p>
                  <p className="text-xl font-bold text-red-600">{metrics.predictions?.attritionRisk} staff</p>
                  <p className="text-xs text-muted-foreground">May leave in next 3 months</p>
                </div>
                <div className="p-3 bg-white dark:bg-gray-800 rounded-lg">
                  <p className="text-sm text-gray-500">Training Needs</p>
                  <p className="text-xl font-bold text-orange-600">{metrics.predictions?.trainingNeeds} staff</p>
                  <p className="text-xs text-muted-foreground">Require skill upgrades</p>
                </div>
                <div className="p-3 bg-white dark:bg-gray-800 rounded-lg">
                  <p className="text-sm text-gray-500">Capacity Forecast</p>
                  <p className="text-xl font-bold text-green-600">{metrics.predictions?.capacityForecast}%</p>
                  <p className="text-xs text-muted-foreground">Next month utilization</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
        
        {/* Performance Segments */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                Performance Segments
              </span>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowAnalytics(!showAnalytics)}
                data-testid="toggle-workforce-analytics"
              >
                <Sparkles className="h-4 w-4 mr-2" />
                {showAnalytics ? 'Hide' : 'Show'} Analytics
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-3 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">High Performers</span>
                  <Badge variant="default">{metrics.segments?.highPerformers}</Badge>
                </div>
                <Progress value={((metrics.segments?.highPerformers || 0) / metrics.totalStaff) * 100} className="h-2" />
                <p className="text-xs text-muted-foreground mt-1">Top 25% performers</p>
              </div>
              
              <div className="p-3 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Standard</span>
                  <Badge variant="secondary">{metrics.segments?.standard}</Badge>
                </div>
                <Progress value={((metrics.segments?.standard || 0) / metrics.totalStaff) * 100} className="h-2" />
                <p className="text-xs text-muted-foreground mt-1">Meeting expectations</p>
              </div>
              
              <div className="p-3 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Needs Improvement</span>
                  <Badge variant="destructive">{metrics.segments?.needsImprovement}</Badge>
                </div>
                <Progress value={((metrics.segments?.needsImprovement || 0) / metrics.totalStaff) * 100} className="h-2 bg-orange-100" />
                <p className="text-xs text-muted-foreground mt-1">Below expectations</p>
              </div>
              
              <div className="p-3 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Probation</span>
                  <Badge variant="outline">{metrics.segments?.probation}</Badge>
                </div>
                <Progress value={((metrics.segments?.probation || 0) / metrics.totalStaff) * 100} className="h-2" />
                <p className="text-xs text-muted-foreground mt-1">Under evaluation</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Action Bar */}
      <div className="flex justify-between items-center gap-4">
        <div className="flex gap-2">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[140px]" data-testid="select-date-range">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Last 7 Days</SelectItem>
              <SelectItem value="30days">Last 30 Days</SelectItem>
              <SelectItem value="90days">Last 90 Days</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={performanceFilter} onValueChange={setPerformanceFilter}>
            <SelectTrigger className="w-[160px]" data-testid="select-performance">
              <SelectValue placeholder="All Performance" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Performance</SelectItem>
              <SelectItem value="high">High Performers</SelectItem>
              <SelectItem value="standard">Standard</SelectItem>
              <SelectItem value="improvement">Needs Improvement</SelectItem>
              <SelectItem value="probation">Probation</SelectItem>
            </SelectContent>
          </Select>
          
          <Button variant="outline" size="icon" data-testid="refresh-data">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowPerformanceModal(true)} data-testid="performance-review">
            <BarChart3 className="h-4 w-4 mr-2" />
            Performance Review
          </Button>
          <Button variant="outline" onClick={() => setShowTrainingModal(true)} data-testid="training-management">
            <GraduationCap className="h-4 w-4 mr-2" />
            Training
          </Button>
          <Button variant="outline" data-testid="export-data">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search staff by name, ID, role, or specialization..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-staff"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-32" data-testid="select-status-filter">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="on-leave">On Leave</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="terminated">Terminated</SelectItem>
                </SelectContent>
              </Select>
              <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                <SelectTrigger className="w-32" data-testid="select-department-filter">
                  <Briefcase className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Departments</SelectItem>
                  <SelectItem value="nursing">Nursing</SelectItem>
                  <SelectItem value="therapy">Therapy</SelectItem>
                  <SelectItem value="caregiving">Caregiving</SelectItem>
                  <SelectItem value="admin">Administration</SelectItem>
                  <SelectItem value="support">Support</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant={viewMode === 'cards' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('cards')}
                data-testid="button-view-cards"
              >
                Cards
              </Button>
              <Button
                variant={viewMode === 'table' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('table')}
                data-testid="button-view-table"
              >
                Table
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Staff List - Cards View */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {isLoadingStaff ? (
            <div className="col-span-full text-center py-8">
              <div className="inline-flex items-center gap-2">
                <RefreshCw className="h-4 w-4 animate-spin" />
                Loading staff...
              </div>
            </div>
          ) : staffError ? (
            <div className="col-span-full text-center py-8 text-red-600">
              Error loading staff. Please try again.
            </div>
          ) : Array.isArray(staff) && staff.length > 0 ? (
            staff.map((member: StaffMember) => (
            <Card key={member.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-full flex items-center justify-center text-white font-bold">
                      {member.firstName[0]}{member.lastName[0]}
                    </div>
                    <div>
                      <h3 className="font-semibold">{member.fullName}</h3>
                      <p className="text-sm text-gray-500">{member.employeeId}</p>
                    </div>
                  </div>
                  {getStatusBadge(member.status)}
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Role:</span>
                    <span className="font-medium">{member.role}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Department:</span>
                    <Badge variant="outline">{member.department}</Badge>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Performance:</span>
                    <div className="flex items-center gap-1">
                      {renderStars(member.performanceScore)}
                      {getPerformanceBadge(member.performanceScore)}
                    </div>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Attendance:</span>
                    <span className={`font-medium ${member.attendanceRate > 90 ? 'text-green-600' : member.attendanceRate > 80 ? 'text-yellow-600' : 'text-red-600'}`}>
                      {member.attendanceRate}%
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-500">Medical Status:</span>
                    {getMedicalBadge(member.medicalFitness)}
                  </div>
                  {member.specializations && member.specializations.length > 0 && (
                    <div className="pt-2">
                      <p className="text-xs text-gray-500 mb-1">Specializations:</p>
                      <div className="flex flex-wrap gap-1">
                        {member.specializations.map((spec, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {spec}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
                
                <Separator />
                
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center text-gray-500">
                    <Calendar className="h-4 w-4 mr-1" />
                    Joined {format(new Date(member.dateOfJoining), 'MMM yyyy')}
                  </div>
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="ghost"
                      onClick={() => setSelectedStaff(member)}
                      data-testid={`view-staff-${member.id}`}
                    >
                      <Eye className="h-4 w-4" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="ghost"
                      data-testid={`edit-staff-${member.id}`}
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button 
                      size="sm" 
                      variant="ghost"
                      data-testid={`contact-staff-${member.id}`}
                    >
                      <Phone className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
          ) : (
            <div className="col-span-full text-center py-12">
              <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">No Staff Found</h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                No staff members match your current filters.
              </p>
              <Button 
                variant="outline" 
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('all');
                  setDepartmentFilter('all');
                  setPerformanceFilter('all');
                }}
                data-testid="button-clear-filters"
              >
                Clear Filters
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Staff Details Dialog */}
      {selectedStaff && (
        <Dialog open={!!selectedStaff} onOpenChange={() => setSelectedStaff(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between">
                <span>Staff Profile: {selectedStaff.fullName}</span>
                {getStatusBadge(selectedStaff.status)}
              </DialogTitle>
            </DialogHeader>
            
            <Tabs defaultValue="overview" className="mt-4">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="performance">Performance</TabsTrigger>
                <TabsTrigger value="attendance">Attendance</TabsTrigger>
                <TabsTrigger value="training">Training</TabsTrigger>
                <TabsTrigger value="documents">Documents</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-4">
                <Card>
                  <CardHeader>
                    <CardTitle>Personal Information</CardTitle>
                  </CardHeader>
                  <CardContent className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Employee ID</Label>
                      <p className="font-medium">{selectedStaff.employeeId}</p>
                    </div>
                    <div>
                      <Label>Full Name</Label>
                      <p className="font-medium">{selectedStaff.fullName}</p>
                    </div>
                    <div>
                      <Label>Email</Label>
                      <p className="font-medium">{selectedStaff.email}</p>
                    </div>
                    <div>
                      <Label>Phone</Label>
                      <p className="font-medium">{selectedStaff.phone}</p>
                    </div>
                    <div>
                      <Label>Address</Label>
                      <p className="font-medium">{selectedStaff.address}</p>
                    </div>
                    <div>
                      <Label>Date of Joining</Label>
                      <p className="font-medium">{format(new Date(selectedStaff.dateOfJoining), 'dd MMM yyyy')}</p>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Professional Details</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label>Role</Label>
                        <p className="font-medium">{selectedStaff.role}</p>
                      </div>
                      <div>
                        <Label>Department</Label>
                        <p className="font-medium">{selectedStaff.department}</p>
                      </div>
                    </div>
                    <div>
                      <Label>Specializations</Label>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {selectedStaff.specializations.map((spec, idx) => (
                          <Badge key={idx} variant="secondary">{spec}</Badge>
                        ))}
                      </div>
                    </div>
                    <div>
                      <Label>Certifications</Label>
                      <div className="flex flex-wrap gap-2 mt-1">
                        {selectedStaff.certifications.map((cert, idx) => (
                          <Badge key={idx} variant="outline">{cert}</Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Medical Fitness</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="flex items-center justify-between">
                      <div>
                        <Label>Status</Label>
                        <div className="mt-1">{getMedicalBadge(selectedStaff.medicalFitness)}</div>
                      </div>
                      <div>
                        <Label>Expiry Date</Label>
                        <p className="font-medium">{format(new Date(selectedStaff.medicalExpiryDate), 'dd MMM yyyy')}</p>
                      </div>
                      <Button variant="outline" size="sm">
                        <FileCheck className="h-4 w-4 mr-2" />
                        Update Medical
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="performance">
                <Card>
                  <CardHeader>
                    <CardTitle>Performance Metrics</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between mb-2">
                          <span>Overall Performance</span>
                          <span className="font-bold">{selectedStaff.performanceScore}/5</span>
                        </div>
                        <Progress value={selectedStaff.performanceScore * 20} className="h-3" />
                      </div>
                      <div>
                        <div className="flex justify-between mb-2">
                          <span>Client Satisfaction</span>
                          <span className="font-bold">{selectedStaff.clientSatisfaction}/5</span>
                        </div>
                        <Progress value={selectedStaff.clientSatisfaction * 20} className="h-3" />
                      </div>
                      <div>
                        <div className="flex justify-between mb-2">
                          <span>Attendance Rate</span>
                          <span className="font-bold">{selectedStaff.attendanceRate}%</span>
                        </div>
                        <Progress value={selectedStaff.attendanceRate} className="h-3" />
                      </div>
                      <div>
                        <div className="flex justify-between mb-2">
                          <span>Completed Shifts</span>
                          <span className="font-bold">{selectedStaff.completedShifts}</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="attendance">
                <Card>
                  <CardHeader>
                    <CardTitle>Attendance Record</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8">
                      <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">Attendance records will be displayed here</p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="training">
                <Card>
                  <CardHeader>
                    <CardTitle>Training & Development</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex justify-between items-center p-3 border rounded">
                        <div>
                          <p className="font-medium">Completed Trainings</p>
                          <p className="text-sm text-gray-500">Total training programs completed</p>
                        </div>
                        <Badge variant="default" className="text-lg px-3 py-1">
                          {selectedStaff.completedTrainings}
                        </Badge>
                      </div>
                      <Button className="w-full">
                        <Plus className="h-4 w-4 mr-2" />
                        Assign New Training
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="documents">
                <Card>
                  <CardHeader>
                    <CardTitle>Documents</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8">
                      <Briefcase className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">Staff documents will be displayed here</p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      )}

      {/* Add Staff Modal */}
      <Dialog open={showAddModal} onOpenChange={(open) => {
        setShowAddModal(open);
        if (!open) form.reset();
      }}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Add New Staff Member</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleAddStaff)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>First Name *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="First name" 
                          {...field}
                          data-testid="input-staff-first-name" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Last Name *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Last name" 
                          {...field}
                          data-testid="input-staff-last-name" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email *</FormLabel>
                      <FormControl>
                        <Input 
                          type="email"
                          placeholder="staff@example.com" 
                          {...field}
                          data-testid="input-staff-email" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="+91 98765 43210" 
                          {...field}
                          data-testid="input-staff-phone" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address *</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Street address, City, State" 
                        {...field}
                        data-testid="textarea-staff-address" 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="dateOfJoining"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date of Joining *</FormLabel>
                      <FormControl>
                        <Input 
                          type="date" 
                          {...field}
                          data-testid="input-staff-doj" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="role"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Role *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-staff-role">
                            <SelectValue placeholder="Select role" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="nurse">Nurse</SelectItem>
                          <SelectItem value="caregiver">Caregiver</SelectItem>
                          <SelectItem value="coordinator">Care Coordinator</SelectItem>
                          <SelectItem value="doctor">Doctor</SelectItem>
                          <SelectItem value="therapist">Therapist</SelectItem>
                          <SelectItem value="admin">Administrator</SelectItem>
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
                  name="department"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Department *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-staff-department">
                            <SelectValue placeholder="Select department" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="nursing">Nursing</SelectItem>
                          <SelectItem value="care">Care Services</SelectItem>
                          <SelectItem value="therapy">Therapy</SelectItem>
                          <SelectItem value="medical">Medical</SelectItem>
                          <SelectItem value="operations">Operations</SelectItem>
                          <SelectItem value="admin">Administration</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="roleType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Role Type *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-role-type">
                            <SelectValue placeholder="Select role type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="nurse">Nurse</SelectItem>
                          <SelectItem value="physio">Physiotherapist</SelectItem>
                          <SelectItem value="carer">Carer</SelectItem>
                          <SelectItem value="doctor">Doctor</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={form.control}
                name="specializations"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Specializations</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Geriatric care, Dementia care, Wound care (comma-separated)" 
                        {...field}
                        value={field.value || ''}
                        data-testid="textarea-specializations" 
                      />
                    </FormControl>
                    <FormDescription>
                      Enter specializations separated by commas
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <FormField
                control={form.control}
                name="certifications"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Certifications</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="RN, BLS, ACLS (comma-separated)" 
                        {...field}
                        value={field.value || ''}
                        data-testid="textarea-certifications" 
                      />
                    </FormControl>
                    <FormDescription>
                      Enter certifications separated by commas
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <Separator />
              
              <h3 className="font-semibold">Emergency Contact</h3>
              <div className="grid grid-cols-3 gap-4">
                <FormField
                  control={form.control}
                  name="emergencyContactName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contact Name *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Emergency contact name" 
                          {...field}
                          data-testid="input-emergency-name" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="emergencyContactPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Contact Phone *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="+91 98765 43210" 
                          {...field}
                          data-testid="input-emergency-phone" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="emergencyContactRelation"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Relationship</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Spouse, Parent, etc." 
                          {...field}
                          value={field.value || ''}
                          data-testid="input-emergency-relation" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={form.control}
                name="medicalExpiryDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Medical Certificate Expiry</FormLabel>
                    <FormControl>
                      <Input 
                        type="date" 
                        {...field}
                        value={field.value || ''}
                        data-testid="input-medical-expiry" 
                      />
                    </FormControl>
                    <FormDescription>
                      Date when medical certificate expires
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="flex justify-end space-x-2 pt-4">
                <Button 
                  type="button"
                  variant="outline" 
                  onClick={() => {
                    setShowAddModal(false);
                    form.reset();
                  }} 
                  data-testid="button-cancel-add-staff"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  disabled={createStaffMutation.isPending}
                  data-testid="button-submit-add-staff"
                >
                  {createStaffMutation.isPending ? 'Adding...' : 'Add Staff Member'}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}