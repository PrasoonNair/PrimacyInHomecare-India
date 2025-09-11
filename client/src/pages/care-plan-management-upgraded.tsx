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
import { 
  Heart, Plus, Search, Filter, Calendar, Users, Clock, CheckCircle, 
  AlertTriangle, Target, TrendingUp, Activity, FileText, Eye, Edit, 
  Download, Upload, Star, BarChart3, PieChart, Workflow, Stethoscope,
  User, Home, Baby, Utensils, Car, Phone, MapPin, Shield, Brain, 
  Settings, BookOpen, ClipboardCheck, Timer, Award, Flag, Bell,
  Clipboard, ChevronRight, UserCheck, Zap, Globe, Lightbulb
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { format, addDays, addWeeks } from 'date-fns';

interface CarePlan {
  id: string;
  clientId: string;
  assessmentId?: string;
  client: {
    id: string;
    name: string;
    age: number;
    address: string;
    phone: string;
    primaryDiagnosis: string;
    riskLevel: 'low' | 'medium' | 'high' | 'critical';
    independenceLevel: number;
    mobilityStatus: string;
    cognitiveStatus: string;
  };
  planType: 'initial' | 'review' | 'update' | 'emergency' | 'discharge' | 'maintenance';
  status: 'draft' | 'pending-approval' | 'approved' | 'active' | 'completed' | 'suspended' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  version: number;
  title: string;
  description: string;
  startDate: string;
  endDate?: string;
  nextReviewDate: string;
  duration: number; // weeks
  totalHours: number;
  approvalStatus: 'pending' | 'approved' | 'rejected';
  approvedBy?: string;
  approvedAt?: string;
  rejectedReason?: string;
  familyApproval: boolean;
  familyApprovedBy?: string;
  familyApprovedAt?: string;
  createdBy: string;
  coordinator: {
    id: string;
    name: string;
    role: string;
    phone: string;
    email: string;
  };
  primaryCarer?: {
    id: string;
    name: string;
    role: string;
    qualifications: string[];
    experience: number;
  };
  goals: Array<{
    id: string;
    category: string;
    description: string;
    priority: 'low' | 'medium' | 'high';
    targetDate: string;
    progress: number;
    status: 'not-started' | 'in-progress' | 'completed' | 'paused';
    measurableOutcomes: string[];
    interventions: string[];
    responsibleParty: string;
    reviewNotes?: string;
  }>;
  interventions: Array<{
    id: string;
    type: string;
    category: string;
    description: string;
    frequency: string;
    duration: number; // minutes
    priority: 'low' | 'medium' | 'high';
    requiredSkills: string[];
    equipment: string[];
    safety: string[];
    instructions: string;
    outcomes: string[];
    assignedStaff?: string[];
    completionRate?: number;
  }>;
  serviceSchedule: {
    frequency: string;
    hoursPerWeek: number;
    preferredTimes: string[];
    flexibleScheduling: boolean;
    weekendCare: boolean;
    overnightCare: boolean;
    splitVisits: boolean;
    blackoutDates: string[];
  };
  staffRequirements: {
    minimumQualifications: string[];
    preferredQualifications: string[];
    languageRequirements: string[];
    genderPreference?: 'male' | 'female' | 'no-preference';
    culturalRequirements: string[];
    continuityOfCare: boolean;
    maxCarers: number;
  };
  riskManagement: Array<{
    id: string;
    riskType: string;
    description: string;
    likelihood: number;
    impact: number;
    riskScore: number;
    level: 'low' | 'medium' | 'high' | 'critical';
    mitigation: string[];
    monitoring: string;
    escalation: string;
    responsibleParty: string;
    reviewDate: string;
  }>;
  contingencyPlans: Array<{
    id: string;
    scenario: string;
    triggerConditions: string[];
    actions: string[];
    contacts: Array<{
      name: string;
      role: string;
      phone: string;
      priority: number;
    }>;
    resources: string[];
    timeframe: string;
  }>;
  equipment: Array<{
    id: string;
    name: string;
    type: string;
    supplier: string;
    cost: number;
    maintenanceSchedule: string;
    safetyRequirements: string[];
    trainingRequired: boolean;
    deliveryDate?: string;
    status: 'ordered' | 'delivered' | 'installed' | 'maintenance' | 'replaced';
  }>;
  budgetAllocation: {
    totalBudget: number;
    staffCosts: number;
    equipmentCosts: number;
    transportCosts: number;
    additionalCosts: number;
    fundingSource: string;
    approvalRequired: boolean;
    costCenter: string;
  };
  qualityMetrics: {
    clientSatisfaction: number;
    familySatisfaction: number;
    goalAchievement: number;
    serviceDelivery: number;
    safetyRecord: number;
    staffFeedback: number;
    overallScore: number;
    lastReview: string;
    nextReview: string;
  };
  documentation: Array<{
    id: string;
    type: string;
    name: string;
    url: string;
    uploadedBy: string;
    uploadedAt: string;
    version: number;
    category: string;
  }>;
  communicationPlan: {
    familyUpdateFrequency: string;
    reportingSchedule: string;
    emergencyContacts: Array<{
      name: string;
      relationship: string;
      phone: string;
      priority: number;
      notificationMethods: string[];
    }>;
    preferredCommunicationMethods: string[];
    languagePreferences: string[];
  };
  outcomes: Array<{
    id: string;
    date: string;
    type: string;
    description: string;
    measuredValue?: number;
    targetValue?: number;
    achievementPercentage?: number;
    notes: string;
    recordedBy: string;
  }>;
  createdAt: string;
  updatedAt: string;
  lastModifiedBy: string;
}

interface CarePlanMetrics {
  totalPlans: number;
  activePlans: number;
  pendingApproval: number;
  avgGoalCompletion: number;
  highRiskPlans: number;
  onTimeReviews: number;
  qualityScore: number;
  clientSatisfaction: number;
  costPerHour: number;
}

export default function CarePlanManagementUpgraded() {
  const [selectedPlan, setSelectedPlan] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState('overview');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showNewPlan, setShowNewPlan] = useState(false);
  const [viewMode, setViewMode] = useState<'cards' | 'list' | 'calendar' | 'analytics'>('cards');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch care plan metrics
  const { data: metrics = {
    totalPlans: 0,
    activePlans: 0,
    pendingApproval: 0,
    avgGoalCompletion: 0,
    highRiskPlans: 0,
    onTimeReviews: 0,
    qualityScore: 0,
    clientSatisfaction: 0,
    costPerHour: 0
  } } = useQuery<CarePlanMetrics>({
    queryKey: ["/api/care-plans/metrics"],
  });

  // Fetch care plans
  const { data: carePlans = [], isLoading } = useQuery<CarePlan[]>({
    queryKey: ["/api/care-plans/enhanced", statusFilter, typeFilter, priorityFilter, searchTerm],
    queryFn: () => {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (typeFilter !== 'all') params.append('type', typeFilter);
      if (priorityFilter !== 'all') params.append('priority', priorityFilter);
      if (searchTerm) params.append('search', searchTerm);
      return fetch(`/api/care-plans/enhanced?${params.toString()}`).then(res => res.json());
    }
  });

  // Fetch care plan detail
  const { data: planDetail } = useQuery<CarePlan | null>({
    queryKey: ["/api/care-plans/detail", selectedPlan],
    queryFn: async () => {
      if (!selectedPlan) return null;
      const response = await fetch(`/api/care-plans/${selectedPlan}/detail`);
      return response.json();
    },
    enabled: !!selectedPlan
  });

  // Care plan mutations
  const approvePlanMutation = useMutation({
    mutationFn: async (planId: string) => {
      const response = await fetch(`/api/care-plans/${planId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/care-plans/enhanced"] });
      queryClient.invalidateQueries({ queryKey: ["/api/care-plans/metrics"] });
      toast({
        title: "Care Plan Approved",
        description: "Care plan has been approved successfully."
      });
    }
  });

  const activatePlanMutation = useMutation({
    mutationFn: async (planId: string) => {
      const response = await fetch(`/api/care-plans/${planId}/activate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/care-plans/enhanced"] });
      toast({
        title: "Care Plan Activated",
        description: "Care plan has been activated and is now in effect."
      });
    }
  });

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      'draft': { label: 'Draft', className: 'bg-gray-100 text-gray-800' },
      'pending-approval': { label: 'Pending Approval', className: 'bg-yellow-100 text-yellow-800' },
      'approved': { label: 'Approved', className: 'bg-blue-100 text-blue-800' },
      'active': { label: 'Active', className: 'bg-green-100 text-green-800' },
      'completed': { label: 'Completed', className: 'bg-emerald-100 text-emerald-800' },
      'suspended': { label: 'Suspended', className: 'bg-orange-100 text-orange-800' },
      'cancelled': { label: 'Cancelled', className: 'bg-red-100 text-red-800' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig];
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  const getPriorityBadge = (priority: string) => {
    const priorityConfig = {
      'low': { label: 'Low', className: 'bg-green-100 text-green-800' },
      'medium': { label: 'Medium', className: 'bg-yellow-100 text-yellow-800' },
      'high': { label: 'High', className: 'bg-orange-100 text-orange-800' },
      'urgent': { label: 'Urgent', className: 'bg-red-100 text-red-800' }
    };
    
    const config = priorityConfig[priority as keyof typeof priorityConfig];
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  const getRiskBadge = (level: string) => {
    const riskConfig = {
      'low': { label: 'Low Risk', className: 'bg-green-100 text-green-800', icon: CheckCircle },
      'medium': { label: 'Medium Risk', className: 'bg-yellow-100 text-yellow-800', icon: AlertTriangle },
      'high': { label: 'High Risk', className: 'bg-orange-100 text-orange-800', icon: AlertTriangle },
      'critical': { label: 'Critical Risk', className: 'bg-red-100 text-red-800', icon: AlertTriangle }
    };
    
    const config = riskConfig[level as keyof typeof riskConfig];
    const Icon = config.icon;
    return (
      <Badge className={config.className}>
        <Icon className="h-3 w-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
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
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Care Plan Management</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Comprehensive care planning and management system
          </p>
        </div>
        <div className="flex gap-3">
          <Button onClick={() => setShowNewPlan(true)} data-testid="button-new-care-plan">
            <Plus className="h-4 w-4 mr-2" />
            New Care Plan
          </Button>
          <Button variant="outline" data-testid="button-care-plan-templates">
            <FileText className="h-4 w-4 mr-2" />
            Templates
          </Button>
          <Button variant="outline" data-testid="button-export-care-plans">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Care Plan Metrics Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-9 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Total Plans</p>
                <p className="text-2xl font-bold">{metrics.totalPlans}</p>
              </div>
              <Heart className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Active Plans</p>
                <p className="text-2xl font-bold text-green-600">{metrics.activePlans}</p>
              </div>
              <Activity className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Pending Approval</p>
                <p className="text-2xl font-bold text-yellow-600">{metrics.pendingApproval}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Goal Completion</p>
                <p className={`text-2xl font-bold ${getScoreColor(metrics.avgGoalCompletion)}`}>{metrics.avgGoalCompletion}%</p>
              </div>
              <Target className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">High Risk Plans</p>
                <p className="text-2xl font-bold text-red-600">{metrics.highRiskPlans}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">On-Time Reviews</p>
                <p className="text-2xl font-bold text-emerald-600">{metrics.onTimeReviews}%</p>
              </div>
              <CheckCircle className="h-8 w-8 text-emerald-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Quality Score</p>
                <p className="text-2xl font-bold text-indigo-600">{metrics.qualityScore}%</p>
              </div>
              <Star className="h-8 w-8 text-indigo-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Client Satisfaction</p>
                <p className="text-2xl font-bold text-teal-600">{metrics.clientSatisfaction}%</p>
              </div>
              <Heart className="h-8 w-8 text-teal-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Cost/Hour</p>
                <p className="text-2xl font-bold text-orange-600">₹{metrics.costPerHour}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-orange-500" />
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
                variant={viewMode === 'cards' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('cards')}
                data-testid="button-view-cards"
              >
                Cards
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
                variant={viewMode === 'calendar' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('calendar')}
                data-testid="button-view-calendar"
              >
                Calendar
              </Button>
              <Button
                variant={viewMode === 'analytics' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('analytics')}
                data-testid="button-view-analytics"
              >
                Analytics
              </Button>
            </div>
            
            <div className="flex gap-3 items-center">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search care plans..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64"
                  data-testid="input-search-care-plans"
                />
              </div>
              
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40" data-testid="select-status-filter">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="pending-approval">Pending Approval</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                </SelectContent>
              </Select>

              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-40" data-testid="select-type-filter">
                  <Heart className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="initial">Initial</SelectItem>
                  <SelectItem value="review">Review</SelectItem>
                  <SelectItem value="update">Update</SelectItem>
                  <SelectItem value="emergency">Emergency</SelectItem>
                  <SelectItem value="discharge">Discharge</SelectItem>
                  <SelectItem value="maintenance">Maintenance</SelectItem>
                </SelectContent>
              </Select>

              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-40" data-testid="select-priority-filter">
                  <Flag className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Priority" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priority</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Area */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Care Plan Cards */}
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
            {carePlans.map((plan: CarePlan) => (
              <Card 
                key={plan.id} 
                className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setSelectedPlan(plan.id)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold">{plan.client.name}</h3>
                      <p className="text-sm text-gray-500">Age {plan.client.age} • {plan.client.address}</p>
                      <p className="text-sm font-medium text-blue-600 mt-1">{plan.title}</p>
                    </div>
                    <div className="flex flex-col gap-1">
                      {getStatusBadge(plan.status)}
                      {getPriorityBadge(plan.priority)}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">Plan Type</p>
                      <p className="font-medium capitalize">{plan.planType}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Coordinator</p>
                      <p className="font-medium">{plan.coordinator.name}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Start Date</p>
                      <p className="font-medium">{format(new Date(plan.startDate), 'MMM dd, yyyy')}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Duration</p>
                      <p className="font-medium">{plan.duration} weeks</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">Goals Progress</p>
                      <div className="flex items-center space-x-2">
                        <Progress value={plan.goals?.reduce((acc, goal) => acc + goal.progress, 0) / (plan.goals?.length || 1)} className="flex-1 h-2" />
                        <span className="text-xs">{Math.round((plan.goals?.reduce((acc, goal) => acc + goal.progress, 0) / (plan.goals?.length || 1)) || 0)}%</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-gray-500">Risk Level</p>
                      {getRiskBadge(plan.client.riskLevel)}
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div className="text-center">
                      <p className="text-gray-500">Goals</p>
                      <p className="font-medium">{plan.goals?.length || 0}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-gray-500">Interventions</p>
                      <p className="font-medium">{plan.interventions?.length || 0}</p>
                    </div>
                    <div className="text-center">
                      <p className="text-gray-500">Hours/Week</p>
                      <p className="font-medium">{plan.serviceSchedule?.hoursPerWeek || 0}</p>
                    </div>
                  </div>

                  <div className="pt-2 border-t">
                    <p className="text-xs text-gray-600 truncate">{plan.description}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Care Plan Detail Panel */}
          <div className="lg:col-span-1">
            {selectedPlan && planDetail ? (
              <Card className="sticky top-4">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Heart className="h-5 w-5" />
                    Care Plan Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Tabs value={selectedTab} onValueChange={setSelectedTab}>
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="overview">Overview</TabsTrigger>
                      <TabsTrigger value="goals">Goals</TabsTrigger>
                      <TabsTrigger value="actions">Actions</TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="space-y-4">
                      <div>
                        <h4 className="font-semibold mb-2">Client Information</h4>
                        <div className="space-y-2 text-sm">
                          <p><span className="font-medium">Name:</span> {planDetail.client.name}</p>
                          <p><span className="font-medium">Age:</span> {planDetail.client.age}</p>
                          <p><span className="font-medium">Phone:</span> {planDetail.client.phone}</p>
                          <p><span className="font-medium">Diagnosis:</span> {planDetail.client.primaryDiagnosis}</p>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold mb-2">Plan Summary</h4>
                        <p className="text-sm text-gray-600">{planDetail.description}</p>
                      </div>

                      <div>
                        <h4 className="font-semibold mb-2">Service Schedule</h4>
                        <div className="space-y-1 text-sm">
                          <p>Frequency: {planDetail.serviceSchedule?.frequency}</p>
                          <p>Hours/Week: {planDetail.serviceSchedule?.hoursPerWeek}</p>
                          <p>Duration: {planDetail.duration} weeks</p>
                        </div>
                      </div>

                      <div>
                        <h4 className="font-semibold mb-2">Quality Metrics</h4>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>Client Satisfaction</span>
                            <span className={getScoreColor(planDetail.qualityMetrics?.clientSatisfaction || 0)}>{planDetail.qualityMetrics?.clientSatisfaction || 0}%</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span>Goal Achievement</span>
                            <span className={getScoreColor(planDetail.qualityMetrics?.goalAchievement || 0)}>{planDetail.qualityMetrics?.goalAchievement || 0}%</span>
                          </div>
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="goals" className="space-y-4">
                      <div className="space-y-3">
                        {planDetail.goals?.slice(0, 3).map((goal, index) => (
                          <div key={index} className="border rounded-lg p-3">
                            <div className="flex justify-between items-start mb-2">
                              <h5 className="font-medium text-sm">{goal.category}</h5>
                              <Badge variant="outline">{goal.priority}</Badge>
                            </div>
                            <p className="text-xs text-gray-600 mb-2">{goal.description}</p>
                            <div className="flex items-center space-x-2">
                              <Progress value={goal.progress} className="flex-1 h-1" />
                              <span className="text-xs">{goal.progress}%</span>
                            </div>
                          </div>
                        ))}
                      </div>

                      <div>
                        <h4 className="font-semibold mb-2">Risk Management</h4>
                        <div className="space-y-2">
                          {planDetail.riskManagement?.slice(0, 2).map((risk, index) => (
                            <div key={index} className="text-sm">
                              <div className="flex justify-between items-center">
                                <span>{risk.riskType}</span>
                                <Badge variant="outline">{risk.level}</Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="actions" className="space-y-3">
                      <Button 
                        className="w-full" 
                        onClick={() => setSelectedPlan(planDetail.id)}
                        data-testid="button-view-full-plan"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View Full Plan
                      </Button>
                      
                      <Button 
                        variant="outline" 
                        className="w-full"
                        data-testid="button-edit-plan"
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit Plan
                      </Button>

                      {planDetail.status === 'pending-approval' && (
                        <Button 
                          variant="outline" 
                          className="w-full"
                          onClick={() => approvePlanMutation.mutate(planDetail.id)}
                          data-testid="button-approve-plan"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Approve Plan
                        </Button>
                      )}

                      {planDetail.status === 'approved' && (
                        <Button 
                          variant="outline" 
                          className="w-full"
                          onClick={() => activatePlanMutation.mutate(planDetail.id)}
                          data-testid="button-activate-plan"
                        >
                          <Zap className="h-4 w-4 mr-2" />
                          Activate Plan
                        </Button>
                      )}

                      <Button 
                        variant="outline" 
                        className="w-full"
                        data-testid="button-generate-schedule"
                      >
                        <Calendar className="h-4 w-4 mr-2" />
                        Generate Schedule
                      </Button>

                      <Button 
                        variant="outline" 
                        className="w-full"
                        data-testid="button-progress-report"
                      >
                        <BarChart3 className="h-4 w-4 mr-2" />
                        Progress Report
                      </Button>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <Heart className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="font-semibold mb-2">Select a Care Plan</h3>
                  <p className="text-gray-600 text-sm">Choose a care plan from the list to view details</p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* Analytics View */}
      {viewMode === 'analytics' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Plan Performance Trends
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <BarChart3 className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">Performance trends chart will be displayed here</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                Goal Achievement Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <PieChart className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">Goal achievement distribution will be displayed here</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Service Delivery Metrics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Activity className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">Service delivery metrics will be displayed here</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* New Care Plan Modal */}
      <Dialog open={showNewPlan} onOpenChange={setShowNewPlan}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Create New Care Plan</DialogTitle>
          </DialogHeader>
          
          <div className="text-center py-8">
            <Heart className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">Care plan creation wizard will be implemented here</p>
            <Button className="mt-4" onClick={() => setShowNewPlan(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}