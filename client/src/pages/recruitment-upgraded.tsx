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
import { 
  Users, FileText, Calendar, CheckCircle, Clock, RefreshCw, Filter, Search, 
  Plus, Edit, Trash2, Eye, BarChart3, TrendingUp, AlertTriangle, Target,
  UserPlus, Briefcase, Phone, Video, Star, Award, MessageSquare, MapPin,
  Building, Globe, Shield, Zap, Bell, Download, Upload, Share2, Coffee,
  Navigation, Clipboard, Flag, Bookmark, Tag, Link, Lightbulb, Activity, Send
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { format, subDays, subWeeks, subMonths } from 'date-fns';

interface RecruitmentMetrics {
  totalCandidates: number;
  activePositions: number;
  interviewsScheduled: number;
  offersPending: number;
  hiredThisMonth: number;
  timeToHire: number;
  sourceEffectiveness: number;
  candidateSatisfaction: number;
  costPerHire: number;
}

interface JobPosition {
  id: string;
  title: string;
  department: string;
  location: string;
  type: 'full-time' | 'part-time' | 'contract' | 'casual' | 'temporary';
  status: 'draft' | 'active' | 'paused' | 'filled' | 'cancelled';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  description: string;
  requirements: string;
  skills: string[];
  experience: {
    minimum: number;
    preferred: number;
    level: 'entry' | 'mid' | 'senior' | 'executive';
  };
  salary: {
    currency: 'INR' | 'USD' | 'EUR';
    min: number;
    max: number;
    type: 'hourly' | 'monthly' | 'annual';
  };
  openings: number;
  applications: number;
  shortlisted: number;
  interviewed: number;
  offered: number;
  hired: number;
  postedDate: string;
  closingDate?: string;
  hiringManager: string;
  recruiter: string;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface Candidate {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  location: string;
  currentRole?: string;
  currentCompany?: string;
  experience: number;
  skills: string[];
  education: Array<{
    degree: string;
    institution: string;
    year: number;
    grade?: string;
  }>;
  certifications: Array<{
    name: string;
    issuer: string;
    date: string;
    expiryDate?: string;
  }>;
  languages: Array<{
    language: string;
    proficiency: 'basic' | 'intermediate' | 'advanced' | 'native';
  }>;
  portfolio?: {
    website?: string;
    linkedin?: string;
    github?: string;
    resume?: string;
  };
  applicationDate: string;
  source: 'website' | 'linkedin' | 'referral' | 'agency' | 'job-board' | 'social-media';
  status: 'applied' | 'screening' | 'interview' | 'assessment' | 'offer' | 'hired' | 'rejected' | 'withdrawn';
  rating: number;
  notes: string;
  appliedPositions: string[];
  interviews: Array<{
    id: string;
    positionId: string;
    type: 'phone' | 'video' | 'in-person' | 'technical' | 'panel';
    scheduledDate: string;
    interviewer: string;
    status: 'scheduled' | 'completed' | 'cancelled' | 'rescheduled';
    feedback?: string;
    score?: number;
    recommendation?: 'hire' | 'no-hire' | 'maybe';
  }>;
  offers: Array<{
    id: string;
    positionId: string;
    salary: number;
    startDate: string;
    status: 'pending' | 'accepted' | 'declined' | 'expired';
    expiryDate: string;
    terms?: string;
  }>;
  onboarding?: {
    status: 'not-started' | 'in-progress' | 'completed';
    startDate?: string;
    completionDate?: string;
    tasks: Array<{
      task: string;
      status: 'pending' | 'completed';
      dueDate: string;
    }>;
  };
  createdAt: string;
  updatedAt: string;
}

interface RecruitmentWorkflow {
  id: string;
  name: string;
  description: string;
  stages: Array<{
    id: string;
    name: string;
    type: 'application' | 'screening' | 'interview' | 'assessment' | 'reference' | 'offer' | 'onboarding';
    order: number;
    required: boolean;
    automated: boolean;
    duration: number; // days
    criteria: any;
    actions: Array<{
      type: 'email' | 'task' | 'notification' | 'assessment';
      trigger: 'on-enter' | 'on-complete' | 'on-delay';
      config: any;
    }>;
  }>;
  isActive: boolean;
  applicablePositions: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface RecruitmentAnalytics {
  sourceAnalytics: Array<{
    source: string;
    applications: number;
    hires: number;
    conversionRate: number;
    cost: number;
    quality: number;
  }>;
  pipelineAnalytics: {
    stages: Array<{
      stage: string;
      candidates: number;
      dropoffRate: number;
      averageTime: number;
    }>;
  };
  hiringManagerPerformance: Array<{
    managerId: string;
    managerName: string;
    positions: number;
    timeFilled: number;
    qualityScore: number;
    feedback: number;
  }>;
  monthlyTrends: Array<{
    month: string;
    applications: number;
    hires: number;
    rejections: number;
    timeToHire: number;
    costPerHire: number;
  }>;
}

export default function RecruitmentUpgraded() {
  const [selectedPosition, setSelectedPosition] = useState<string | null>(null);
  const [selectedCandidate, setSelectedCandidate] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState('overview');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [departmentFilter, setDepartmentFilter] = useState<string>('all');
  const [sourceFilter, setSourceFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showNewPosition, setShowNewPosition] = useState(false);
  const [showNewCandidate, setShowNewCandidate] = useState(false);
  const [viewMode, setViewMode] = useState<'cards' | 'list' | 'pipeline' | 'analytics'>('cards');
  const [dateRange, setDateRange] = useState({
    start: format(subDays(new Date(), 30), 'yyyy-MM-dd'),
    end: format(new Date(), 'yyyy-MM-dd')
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch recruitment metrics
  const { data: metrics = {
    totalCandidates: 0,
    activePositions: 0,
    interviewsScheduled: 0,
    offersPending: 0,
    hiredThisMonth: 0,
    timeToHire: 0,
    sourceEffectiveness: 0,
    candidateSatisfaction: 0,
    costPerHire: 0
  } } = useQuery<RecruitmentMetrics>({
    queryKey: ["/api/recruitment/metrics"],
  });

  // Fetch job positions
  const { data: positions = [], isLoading: positionsLoading } = useQuery<JobPosition[]>({
    queryKey: ["/api/recruitment/positions", statusFilter, typeFilter, departmentFilter, searchTerm],
    queryFn: () => {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (typeFilter !== 'all') params.append('type', typeFilter);
      if (departmentFilter !== 'all') params.append('department', departmentFilter);
      if (searchTerm) params.append('search', searchTerm);
      return fetch(`/api/recruitment/positions?${params.toString()}`).then(res => res.json());
    }
  });

  // Fetch candidates
  const { data: candidates = [] } = useQuery<Candidate[]>({
    queryKey: ["/api/recruitment/candidates", sourceFilter, statusFilter],
    queryFn: () => {
      const params = new URLSearchParams();
      if (sourceFilter !== 'all') params.append('source', sourceFilter);
      if (statusFilter !== 'all') params.append('status', statusFilter);
      return fetch(`/api/recruitment/candidates?${params.toString()}`).then(res => res.json());
    }
  });

  // Fetch workflows
  const { data: workflows = [] } = useQuery<RecruitmentWorkflow[]>({
    queryKey: ["/api/recruitment/workflows"],
  });

  // Fetch analytics
  const { data: analytics } = useQuery<RecruitmentAnalytics>({
    queryKey: ["/api/recruitment/analytics", dateRange.start, dateRange.end],
  });

  // Recruitment mutations
  const scheduleInterviewMutation = useMutation({
    mutationFn: async ({ candidateId, positionId, interviewData }: { candidateId: string; positionId: string; interviewData: any }) => {
      const response = await fetch(`/api/recruitment/candidates/${candidateId}/interviews`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ positionId, ...interviewData })
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/recruitment/candidates"] });
      toast({
        title: "Interview Scheduled",
        description: "Interview has been scheduled successfully."
      });
    }
  });

  const makeOfferMutation = useMutation({
    mutationFn: async ({ candidateId, positionId, offerData }: { candidateId: string; positionId: string; offerData: any }) => {
      const response = await fetch(`/api/recruitment/candidates/${candidateId}/offers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ positionId, ...offerData })
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/recruitment/candidates"] });
      toast({
        title: "Offer Made",
        description: "Job offer has been sent to the candidate."
      });
    }
  });

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      'active': { label: 'Active', className: 'bg-green-100 text-green-800' },
      'draft': { label: 'Draft', className: 'bg-gray-100 text-gray-800' },
      'paused': { label: 'Paused', className: 'bg-yellow-100 text-yellow-800' },
      'filled': { label: 'Filled', className: 'bg-blue-100 text-blue-800' },
      'cancelled': { label: 'Cancelled', className: 'bg-red-100 text-red-800' },
      'applied': { label: 'Applied', className: 'bg-purple-100 text-purple-800' },
      'screening': { label: 'Screening', className: 'bg-yellow-100 text-yellow-800' },
      'interview': { label: 'Interview', className: 'bg-orange-100 text-orange-800' },
      'assessment': { label: 'Assessment', className: 'bg-cyan-100 text-cyan-800' },
      'offer': { label: 'Offer', className: 'bg-green-100 text-green-800' },
      'hired': { label: 'Hired', className: 'bg-emerald-100 text-emerald-800' },
      'rejected': { label: 'Rejected', className: 'bg-red-100 text-red-800' }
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

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 75) return 'text-yellow-600';
    if (score >= 60) return 'text-orange-600';
    return 'text-red-600';
  };

  const formatCurrency = (amount: number, currency: string = 'INR') => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatPercentage = (value: number) => `${value.toFixed(1)}%`;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Recruitment Management System</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Comprehensive talent acquisition and hiring management platform
          </p>
        </div>
        <div className="flex gap-3">
          <Button onClick={() => setShowNewPosition(true)} data-testid="button-new-position">
            <Plus className="h-4 w-4 mr-2" />
            New Position
          </Button>
          <Button onClick={() => setShowNewCandidate(true)} data-testid="button-add-candidate">
            <UserPlus className="h-4 w-4 mr-2" />
            Add Candidate
          </Button>
          <Button variant="outline" data-testid="button-recruitment-settings">
            <Shield className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Recruitment Metrics Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-9 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Total Candidates</p>
                <p className="text-2xl font-bold">{metrics.totalCandidates}</p>
              </div>
              <Users className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Active Positions</p>
                <p className="text-2xl font-bold text-green-600">{metrics.activePositions}</p>
              </div>
              <Briefcase className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Interviews Scheduled</p>
                <p className="text-2xl font-bold text-orange-600">{metrics.interviewsScheduled}</p>
              </div>
              <Calendar className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Offers Pending</p>
                <p className="text-2xl font-bold text-purple-600">{metrics.offersPending}</p>
              </div>
              <Clock className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Hired This Month</p>
                <p className="text-2xl font-bold text-emerald-600">{metrics.hiredThisMonth}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-emerald-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Time to Hire</p>
                <p className={`text-2xl font-bold ${getScoreColor(100 - metrics.timeToHire)}`}>{metrics.timeToHire} days</p>
              </div>
              <TrendingUp className="h-8 w-8 text-indigo-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Source Effectiveness</p>
                <p className={`text-2xl font-bold ${getScoreColor(metrics.sourceEffectiveness)}`}>{formatPercentage(metrics.sourceEffectiveness)}</p>
              </div>
              <Target className="h-8 w-8 text-cyan-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Candidate Satisfaction</p>
                <p className={`text-2xl font-bold ${getScoreColor(metrics.candidateSatisfaction)}`}>{formatPercentage(metrics.candidateSatisfaction)}</p>
              </div>
              <Star className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Cost Per Hire</p>
                <p className="text-2xl font-bold text-red-600">{formatCurrency(metrics.costPerHire)}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-red-500" />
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
                variant={viewMode === 'pipeline' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('pipeline')}
                data-testid="button-view-pipeline"
              >
                Pipeline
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
                  placeholder="Search positions, candidates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64"
                  data-testid="input-search-recruitment"
                />
              </div>
              
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40" data-testid="select-status-filter">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="paused">Paused</SelectItem>
                  <SelectItem value="filled">Filled</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>

              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-40" data-testid="select-type-filter">
                  <Briefcase className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="full-time">Full Time</SelectItem>
                  <SelectItem value="part-time">Part Time</SelectItem>
                  <SelectItem value="contract">Contract</SelectItem>
                  <SelectItem value="casual">Casual</SelectItem>
                  <SelectItem value="temporary">Temporary</SelectItem>
                </SelectContent>
              </Select>

              <Button variant="outline" size="sm" data-testid="button-refresh-recruitment">
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Area */}
      {viewMode === 'cards' && (
        <Tabs defaultValue="positions" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="positions">Job Positions</TabsTrigger>
            <TabsTrigger value="candidates">Candidates</TabsTrigger>
            <TabsTrigger value="interviews">Interviews</TabsTrigger>
            <TabsTrigger value="offers">Offers</TabsTrigger>
            <TabsTrigger value="workflows">Workflows</TabsTrigger>
          </TabsList>

          <TabsContent value="positions" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {positions.map((position: JobPosition) => (
                <Card key={position.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold">{position.title}</h3>
                        <p className="text-sm text-gray-500">{position.department} • {position.location}</p>
                      </div>
                      <div className="flex flex-col gap-1">
                        {getStatusBadge(position.status)}
                        {getPriorityBadge(position.priority)}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Type</p>
                        <p className="font-medium capitalize">{position.type.replace('-', ' ')}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Openings</p>
                        <p className="font-medium">{position.openings}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500 mb-2">Salary Range</p>
                      <p className="font-medium">
                        {formatCurrency(position.salary.min, position.salary.currency)} - {formatCurrency(position.salary.max, position.salary.currency)}
                        <span className="text-xs text-gray-500 ml-1">/{position.salary.type}</span>
                      </p>
                    </div>

                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Hiring Progress</span>
                        <span>{position.hired}/{position.openings}</span>
                      </div>
                      <Progress value={(position.hired / position.openings) * 100} className="h-2" />
                    </div>

                    <div className="grid grid-cols-4 gap-2 text-xs">
                      <div className="text-center">
                        <p className="text-gray-500">Applied</p>
                        <p className="font-medium">{position.applications}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-gray-500">Shortlisted</p>
                        <p className="font-medium">{position.shortlisted}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-gray-500">Interviewed</p>
                        <p className="font-medium">{position.interviewed}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-gray-500">Offered</p>
                        <p className="font-medium">{position.offered}</p>
                      </div>
                    </div>

                    <div className="pt-2 border-t flex justify-between items-center">
                      <span className="text-xs text-gray-500">
                        Posted: {format(new Date(position.postedDate), 'MMM dd')}
                      </span>
                      <div className="flex gap-1">
                        <Button size="sm" variant="outline" data-testid="button-view-position">
                          <Eye className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="outline" data-testid="button-edit-position">
                          <Edit className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="candidates" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {candidates.map((candidate: Candidate) => (
                <Card key={candidate.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-medium">
                          {candidate.firstName.charAt(0)}{candidate.lastName.charAt(0)}
                        </div>
                        <div>
                          <h3 className="font-semibold">{candidate.firstName} {candidate.lastName}</h3>
                          <p className="text-sm text-gray-500">{candidate.currentRole}</p>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1">
                        {getStatusBadge(candidate.status)}
                        <div className="flex items-center gap-1">
                          <Star className="h-3 w-3 text-yellow-500" />
                          <span className="text-xs">{candidate.rating.toFixed(1)}</span>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Experience</p>
                        <p className="font-medium">{candidate.experience} years</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Location</p>
                        <p className="font-medium">{candidate.location}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500 mb-2">Skills</p>
                      <div className="flex flex-wrap gap-1">
                        {candidate.skills.slice(0, 3).map((skill, index) => (
                          <Badge key={index} variant="outline" className="text-xs">{skill}</Badge>
                        ))}
                        {candidate.skills.length > 3 && (
                          <Badge variant="outline" className="text-xs">+{candidate.skills.length - 3}</Badge>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Source</p>
                        <p className="font-medium capitalize">{candidate.source.replace('-', ' ')}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Applied</p>
                        <p className="font-medium">{format(new Date(candidate.applicationDate), 'MMM dd')}</p>
                      </div>
                    </div>

                    <div className="pt-2 border-t flex justify-between items-center">
                      <span className="text-xs text-gray-500">
                        {candidate.interviews.length} interviews, {candidate.offers.length} offers
                      </span>
                      <div className="flex gap-1">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => scheduleInterviewMutation.mutate({ 
                            candidateId: candidate.id, 
                            positionId: candidate.appliedPositions[0], 
                            interviewData: { type: 'phone', scheduledDate: new Date().toISOString() }
                          })}
                          data-testid="button-schedule-interview"
                        >
                          <Calendar className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="outline" data-testid="button-view-candidate">
                          <Eye className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="interviews" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {candidates.flatMap(candidate => 
                candidate.interviews.map(interview => (
                  <Card key={interview.id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-medium">{candidate.firstName} {candidate.lastName}</h4>
                          <p className="text-sm text-gray-500">{positions.find(p => p.id === interview.positionId)?.title}</p>
                        </div>
                        {getStatusBadge(interview.status)}
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                        <div>
                          <p className="text-gray-500">Type</p>
                          <p className="font-medium capitalize">{interview.type}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Interviewer</p>
                          <p className="font-medium">{interview.interviewer}</p>
                        </div>
                      </div>

                      <div className="text-sm mb-3">
                        <p className="text-gray-500">Scheduled</p>
                        <p className="font-medium">{format(new Date(interview.scheduledDate), 'MMM dd, yyyy HH:mm')}</p>
                      </div>

                      {interview.score && (
                        <div className="text-sm mb-3">
                          <div className="flex justify-between">
                            <span>Score</span>
                            <span className={`font-medium ${getScoreColor(interview.score)}`}>{interview.score}/100</span>
                          </div>
                          <Progress value={interview.score} className="h-2 mt-1" />
                        </div>
                      )}

                      <div className="pt-2 border-t flex justify-between items-center">
                        <span className="text-xs text-gray-500">
                          {interview.recommendation || 'No recommendation'}
                        </span>
                        <div className="flex gap-1">
                          <Button size="sm" variant="outline" data-testid="button-reschedule-interview">
                            <Calendar className="h-3 w-3" />
                          </Button>
                          <Button size="sm" variant="outline" data-testid="button-view-interview">
                            <Eye className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="offers" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {candidates.flatMap(candidate => 
                candidate.offers.map(offer => (
                  <Card key={offer.id} className="hover:shadow-lg transition-shadow">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-3">
                        <div>
                          <h4 className="font-medium">{candidate.firstName} {candidate.lastName}</h4>
                          <p className="text-sm text-gray-500">{positions.find(p => p.id === offer.positionId)?.title}</p>
                        </div>
                        {getStatusBadge(offer.status)}
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                        <div>
                          <p className="text-gray-500">Salary</p>
                          <p className="font-medium">{formatCurrency(offer.salary)}</p>
                        </div>
                        <div>
                          <p className="text-gray-500">Start Date</p>
                          <p className="font-medium">{format(new Date(offer.startDate), 'MMM dd, yyyy')}</p>
                        </div>
                      </div>

                      <div className="text-sm mb-3">
                        <p className="text-gray-500">Expires</p>
                        <p className="font-medium">{format(new Date(offer.expiryDate), 'MMM dd, yyyy')}</p>
                      </div>

                      <div className="pt-2 border-t flex justify-between items-center">
                        <span className="text-xs text-gray-500">
                          {Math.ceil((new Date(offer.expiryDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24))} days remaining
                        </span>
                        <div className="flex gap-1">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => makeOfferMutation.mutate({ 
                              candidateId: candidate.id, 
                              positionId: offer.positionId, 
                              offerData: { salary: offer.salary, startDate: offer.startDate }
                            })}
                            data-testid="button-resend-offer"
                          >
                            <Send className="h-3 w-3" />
                          </Button>
                          <Button size="sm" variant="outline" data-testid="button-view-offer">
                            <Eye className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="workflows" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {workflows.map((workflow: RecruitmentWorkflow) => (
                <Card key={workflow.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex justify-between items-start">
                      <div>
                        <h4 className="font-medium">{workflow.name}</h4>
                        <p className="text-sm text-gray-500">{workflow.description}</p>
                      </div>
                      <Switch checked={workflow.isActive} />
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Stages</p>
                        <p className="font-medium">{workflow.stages.length}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Positions</p>
                        <p className="font-medium">{workflow.applicablePositions.length}</p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm text-gray-500 mb-2">Workflow Stages</p>
                      <div className="space-y-1">
                        {workflow.stages.slice(0, 3).map((stage, index) => (
                          <div key={stage.id} className="flex items-center text-xs">
                            <span className="w-4 h-4 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mr-2 text-xs">
                              {index + 1}
                            </span>
                            <span>{stage.name}</span>
                            {stage.automated && <Zap className="h-3 w-3 text-yellow-500 ml-1" />}
                          </div>
                        ))}
                        {workflow.stages.length > 3 && (
                          <p className="text-xs text-gray-500">+{workflow.stages.length - 3} more stages</p>
                        )}
                      </div>
                    </div>

                    <div className="pt-2 border-t flex justify-between items-center">
                      <span className="text-xs text-gray-500">
                        Created: {format(new Date(workflow.createdAt), 'MMM dd')}
                      </span>
                      <div className="flex gap-1">
                        <Button size="sm" variant="outline" data-testid="button-view-workflow">
                          <Eye className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="outline" data-testid="button-edit-workflow">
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

      {/* Pipeline View */}
      {viewMode === 'pipeline' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Recruitment Pipeline
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">Pipeline visualization will be displayed here</p>
                <p className="text-sm text-gray-400 mt-2">
                  Showing candidate flow through different recruitment stages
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
                  Hiring Trends
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <TrendingUp className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">Hiring trends chart will be displayed here</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BarChart3 className="h-5 w-5" />
                  Source Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <BarChart3 className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">Source analytics will be displayed here</p>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Conversion Rates
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Target className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <p className="text-gray-600">Conversion metrics will be displayed here</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* New Position Modal */}
      <Dialog open={showNewPosition} onOpenChange={setShowNewPosition}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Create New Job Position</DialogTitle>
          </DialogHeader>
          
          <div className="text-center py-8">
            <Briefcase className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">Position creation form will be implemented here</p>
            <Button className="mt-4" onClick={() => setShowNewPosition(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* Add Candidate Modal */}
      <Dialog open={showNewCandidate} onOpenChange={setShowNewCandidate}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Add New Candidate</DialogTitle>
          </DialogHeader>
          
          <div className="text-center py-8">
            <UserPlus className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">Candidate registration form will be implemented here</p>
            <Button className="mt-4" onClick={() => setShowNewCandidate(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}