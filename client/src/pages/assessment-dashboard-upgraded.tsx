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
import { 
  ClipboardList, Users, Calendar, CheckCircle, AlertTriangle, Plus, Search, Filter,
  TrendingUp, Activity, FileText, Eye, Edit, Download, Upload, Clock, 
  Heart, Brain, Shield, Target, BarChart3, PieChart, MapPin, Star,
  Workflow, Stethoscope, User, Home, Baby, Utensils, Car, Phone
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { format, subDays } from 'date-fns';

interface Assessment {
  id: string;
  clientId: string;
  client: {
    id: string;
    name: string;
    age: number;
    address: string;
    phone: string;
    emergencyContact?: string;
    primaryDiagnosis?: string;
    riskLevel: 'low' | 'medium' | 'high';
  };
  assessmentDate: string;
  assessedBy: string;
  assessor: {
    id: string;
    name: string;
    role: string;
    qualifications: string[];
    licenseNumber?: string;
  };
  assessmentType: 'initial' | 'review' | 'update' | 'emergency' | 'discharge';
  careNeedsSummary: string;
  status: 'draft' | 'in-progress' | 'pending-review' | 'completed' | 'approved' | 'rejected';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  completionPercentage: number;
  estimatedDuration: number;
  actualDuration?: number;
  approvedBy?: string;
  approvedAt?: string;
  rejectionReason?: string;
  nextReviewDate?: string;
  careScore: number;
  riskScore: number;
  independenceScore: number;
  qualityScore: number;
  createdAt: string;
  updatedAt: string;
  version: number;
  previousVersionId?: string;
}

interface AssessmentDetail extends Assessment {
  medicalConditions: Array<{
    condition: string;
    isPresent: boolean;
    severity: 'mild' | 'moderate' | 'severe';
    onsetDate?: string;
    diagnosis?: string;
    comments: string;
    medications: Array<{
      name: string;
      dosage: string;
      frequency: string;
      prescribedBy: string;
    }>;
    lastReview: string;
  }>;
  functionalADLs: Array<{
    activity: string;
    dependencyLevel: 'independent' | 'needs_assistance' | 'fully_dependent';
    assistanceType: string;
    equipmentNeeded: string[];
    comments: string;
    score: number;
    lastAssessed: string;
  }>;
  functionalIADLs: Array<{
    activity: string;
    dependencyLevel: 'independent' | 'needs_assistance' | 'fully_dependent';
    assistanceType: string;
    adaptations: string[];
    comments: string;
    score: number;
    lastAssessed: string;
  }>;
  riskAssessments: Array<{
    riskArea: string;
    riskLevel: 'low' | 'medium' | 'high';
    riskScore: number;
    likelihood: number;
    impact: number;
    comments: string;
    mitigationPlan: string;
    responsiblePerson: string;
    reviewDate: string;
    interventions: string[];
  }>;
  cognitiveAssessment: {
    overallScore: number;
    memory: number;
    orientation: number;
    attention: number;
    language: number;
    executiveFunction: number;
    recommendations: string[];
    testDate: string;
    nextTestDue: string;
  };
  socialAssessment: {
    livingArrangement: string;
    familySupport: number;
    socialConnections: number;
    communityEngagement: number;
    isolationRisk: number;
    culturalConsiderations: string[];
    supportNetwork: Array<{
      name: string;
      relationship: string;
      contactFrequency: string;
      supportType: string[];
    }>;
  };
  environmentalAssessment: {
    homeType: string;
    accessibility: number;
    safetyHazards: string[];
    modifications: string[];
    equipment: string[];
    fallRisk: number;
    recommendations: string[];
  };
  careGoals: Array<{
    id: string;
    category: string;
    description: string;
    targetDate: string;
    priority: 'low' | 'medium' | 'high';
    progress: number;
    measurableOutcomes: string[];
    interventions: string[];
    responsibleParty: string;
  }>;
  recommendations: Array<{
    id: string;
    category: string;
    recommendation: string;
    priority: 'low' | 'medium' | 'high';
    implementationDate: string;
    cost?: number;
    provider?: string;
    outcome?: string;
  }>;
  attachments: Array<{
    id: string;
    name: string;
    type: string;
    url: string;
    uploadedBy: string;
    uploadedAt: string;
  }>;
}

interface AssessmentMetrics {
  totalAssessments: number;
  pendingReview: number;
  completedToday: number;
  averageScore: number;
  highRiskClients: number;
  onTimeCompletion: number;
  qualityIndex: number;
  reassessmentDue: number;
  avgCompletionTime: number;
}

export default function AssessmentDashboardUpgraded() {
  const [selectedAssessment, setSelectedAssessment] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState('overview');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showNewAssessment, setShowNewAssessment] = useState(false);
  const [viewMode, setViewMode] = useState<'list' | 'cards' | 'analytics'>('cards');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch assessment metrics
  const { data: metrics = {
    totalAssessments: 0,
    pendingReview: 0,
    completedToday: 0,
    averageScore: 0,
    highRiskClients: 0,
    onTimeCompletion: 0,
    qualityIndex: 0,
    reassessmentDue: 0,
    avgCompletionTime: 0
  } } = useQuery<AssessmentMetrics>({
    queryKey: ["/api/assessments/metrics"],
  });

  // Fetch assessments
  const { data: assessments = [], isLoading } = useQuery<Assessment[]>({
    queryKey: ["/api/assessments/enhanced", statusFilter, typeFilter, priorityFilter, searchTerm],
    queryFn: () => {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (typeFilter !== 'all') params.append('type', typeFilter);
      if (priorityFilter !== 'all') params.append('priority', priorityFilter);
      if (searchTerm) params.append('search', searchTerm);
      return fetch(`/api/assessments/enhanced?${params.toString()}`).then(res => res.json());
    }
  });

  // Fetch assessment detail
  const { data: assessmentDetail } = useQuery<AssessmentDetail>({
    queryKey: ["/api/assessments/detail", selectedAssessment],
    queryFn: () => {
      if (!selectedAssessment) return null;
      return fetch(`/api/assessments/${selectedAssessment}/detail`).then(res => res.json());
    },
    enabled: !!selectedAssessment
  });

  // Assessment mutations
  const approveAssessmentMutation = useMutation({
    mutationFn: async (assessmentId: string) => {
      const response = await fetch(`/api/assessments/${assessmentId}/approve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/assessments/enhanced"] });
      queryClient.invalidateQueries({ queryKey: ["/api/assessments/metrics"] });
      toast({
        title: "Assessment Approved",
        description: "Assessment has been approved successfully."
      });
    }
  });

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      'draft': { label: 'Draft', className: 'bg-gray-100 text-gray-800' },
      'in-progress': { label: 'In Progress', className: 'bg-blue-100 text-blue-800' },
      'pending-review': { label: 'Pending Review', className: 'bg-yellow-100 text-yellow-800' },
      'completed': { label: 'Completed', className: 'bg-green-100 text-green-800' },
      'approved': { label: 'Approved', className: 'bg-emerald-100 text-emerald-800' },
      'rejected': { label: 'Rejected', className: 'bg-red-100 text-red-800' }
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
      'high': { label: 'High Risk', className: 'bg-red-100 text-red-800', icon: AlertTriangle }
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
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Assessment Management</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Comprehensive client assessment and care evaluation system
          </p>
        </div>
        <div className="flex gap-3">
          <Button onClick={() => setShowNewAssessment(true)} data-testid="button-new-assessment">
            <Plus className="h-4 w-4 mr-2" />
            New Assessment
          </Button>
          <Button variant="outline" data-testid="button-assessment-templates">
            <ClipboardList className="h-4 w-4 mr-2" />
            Templates
          </Button>
          <Button variant="outline" data-testid="button-export-assessments">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Assessment Metrics Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-9 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Total Assessments</p>
                <p className="text-2xl font-bold">{metrics.totalAssessments}</p>
              </div>
              <ClipboardList className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Pending Review</p>
                <p className="text-2xl font-bold text-yellow-600">{metrics.pendingReview}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Completed Today</p>
                <p className="text-2xl font-bold text-green-600">{metrics.completedToday}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Average Score</p>
                <p className={`text-2xl font-bold ${getScoreColor(metrics.averageScore)}`}>{metrics.averageScore}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">High Risk Clients</p>
                <p className="text-2xl font-bold text-red-600">{metrics.highRiskClients}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">On-Time Rate</p>
                <p className="text-2xl font-bold text-emerald-600">{metrics.onTimeCompletion}%</p>
              </div>
              <Target className="h-8 w-8 text-emerald-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Quality Index</p>
                <p className="text-2xl font-bold text-indigo-600">{metrics.qualityIndex}%</p>
              </div>
              <Star className="h-8 w-8 text-indigo-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Due for Review</p>
                <p className="text-2xl font-bold text-orange-600">{metrics.reassessmentDue}</p>
              </div>
              <Calendar className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Avg Time</p>
                <p className="text-2xl font-bold text-teal-600">{metrics.avgCompletionTime}h</p>
              </div>
              <Activity className="h-8 w-8 text-teal-500" />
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
                  placeholder="Search assessments..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64"
                  data-testid="input-search-assessments"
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
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="pending-review">Pending Review</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                </SelectContent>
              </Select>

              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-40" data-testid="select-type-filter">
                  <ClipboardList className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="initial">Initial</SelectItem>
                  <SelectItem value="review">Review</SelectItem>
                  <SelectItem value="update">Update</SelectItem>
                  <SelectItem value="emergency">Emergency</SelectItem>
                  <SelectItem value="discharge">Discharge</SelectItem>
                </SelectContent>
              </Select>

              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-40" data-testid="select-priority-filter">
                  <AlertTriangle className="h-4 w-4 mr-2" />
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
          {/* Assessment Cards */}
          <div className="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4">
            {assessments.map((assessment: Assessment) => (
              <Card 
                key={assessment.id} 
                className="hover:shadow-lg transition-shadow cursor-pointer"
                onClick={() => setSelectedAssessment(assessment.id)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-semibold">{assessment.client.name}</h3>
                      <p className="text-sm text-gray-500">Age {assessment.client.age} • {assessment.client.address}</p>
                    </div>
                    <div className="flex flex-col gap-1">
                      {getStatusBadge(assessment.status)}
                      {getPriorityBadge(assessment.priority)}
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">Assessment Type</p>
                      <p className="font-medium capitalize">{assessment.assessmentType}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Assessor</p>
                      <p className="font-medium">{assessment.assessor.name}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Date</p>
                      <p className="font-medium">{format(new Date(assessment.assessmentDate), 'MMM dd, yyyy')}</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Progress</p>
                      <div className="flex items-center space-x-2">
                        <Progress value={assessment.completionPercentage} className="flex-1 h-2" />
                        <span className="text-xs">{assessment.completionPercentage}%</span>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <p className="text-gray-500">Care Score</p>
                      <p className={`font-medium ${getScoreColor(assessment.careScore)}`}>{assessment.careScore}/100</p>
                    </div>
                    <div>
                      <p className="text-gray-500">Risk Level</p>
                      {getRiskBadge(assessment.client.riskLevel)}
                    </div>
                  </div>

                  <div className="pt-2 border-t">
                    <p className="text-xs text-gray-600 truncate">{assessment.careNeedsSummary}</p>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Assessment Detail Panel */}
          <div className="lg:col-span-1">
            {selectedAssessment && assessmentDetail ? (
              <Card className="sticky top-4">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Stethoscope className="h-5 w-5" />
                    Assessment Details
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Tabs value={selectedTab} onValueChange={setSelectedTab}>
                    <TabsList className="grid w-full grid-cols-3">
                      <TabsTrigger value="overview">Overview</TabsTrigger>
                      <TabsTrigger value="scores">Scores</TabsTrigger>
                      <TabsTrigger value="actions">Actions</TabsTrigger>
                    </TabsList>

                    <TabsContent value="overview" className="space-y-4">
                      <div>
                        <h4 className="font-semibold mb-2">Client Information</h4>
                        <div className="space-y-2 text-sm">
                          <p><span className="font-medium">Name:</span> {assessmentDetail.client.name}</p>
                          <p><span className="font-medium">Age:</span> {assessmentDetail.client.age}</p>
                          <p><span className="font-medium">Phone:</span> {assessmentDetail.client.phone}</p>
                        </div>
                      </div>
                      
                      <div>
                        <h4 className="font-semibold mb-2">Assessment Summary</h4>
                        <p className="text-sm text-gray-600">{assessmentDetail.careNeedsSummary}</p>
                      </div>

                      <div>
                        <h4 className="font-semibold mb-2">Key Findings</h4>
                        <div className="space-y-2">
                          {assessmentDetail.medicalConditions
                            .filter(condition => condition.isPresent)
                            .slice(0, 3)
                            .map((condition, index) => (
                              <div key={index} className="flex justify-between items-center text-xs">
                                <span>{condition.condition.replace('_', ' ')}</span>
                                <Badge variant="outline">{condition.severity}</Badge>
                              </div>
                            ))}
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="scores" className="space-y-4">
                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span>Care Score</span>
                            <span className={getScoreColor(assessmentDetail.careScore)}>{assessmentDetail.careScore}/100</span>
                          </div>
                          <Progress value={assessmentDetail.careScore} className="h-2" />
                        </div>
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span>Independence Score</span>
                            <span className={getScoreColor(assessmentDetail.independenceScore)}>{assessmentDetail.independenceScore}/100</span>
                          </div>
                          <Progress value={assessmentDetail.independenceScore} className="h-2" />
                        </div>
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span>Quality Score</span>
                            <span className={getScoreColor(assessmentDetail.qualityScore)}>{assessmentDetail.qualityScore}/100</span>
                          </div>
                          <Progress value={assessmentDetail.qualityScore} className="h-2" />
                        </div>
                        <div>
                          <div className="flex justify-between text-sm mb-1">
                            <span>Risk Score</span>
                            <span className="text-red-600">{assessmentDetail.riskScore}/100</span>
                          </div>
                          <Progress value={assessmentDetail.riskScore} className="h-2" />
                        </div>
                      </div>

                      <div>
                        <h4 className="font-semibold mb-2">Cognitive Assessment</h4>
                        <div className="text-sm space-y-1">
                          <p>Overall Score: <span className={getScoreColor(assessmentDetail.cognitiveAssessment.overallScore)}>{assessmentDetail.cognitiveAssessment.overallScore}/100</span></p>
                          <p>Memory: {assessmentDetail.cognitiveAssessment.memory}/100</p>
                          <p>Orientation: {assessmentDetail.cognitiveAssessment.orientation}/100</p>
                        </div>
                      </div>
                    </TabsContent>

                    <TabsContent value="actions" className="space-y-3">
                      <Button 
                        className="w-full" 
                        onClick={() => setSelectedAssessment(assessmentDetail.id)}
                        data-testid="button-view-full-assessment"
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View Full Assessment
                      </Button>
                      
                      <Button 
                        variant="outline" 
                        className="w-full"
                        data-testid="button-edit-assessment"
                      >
                        <Edit className="h-4 w-4 mr-2" />
                        Edit Assessment
                      </Button>

                      {assessmentDetail.status === 'completed' && (
                        <Button 
                          variant="outline" 
                          className="w-full"
                          onClick={() => approveAssessmentMutation.mutate(assessmentDetail.id)}
                          data-testid="button-approve-assessment"
                        >
                          <CheckCircle className="h-4 w-4 mr-2" />
                          Approve Assessment
                        </Button>
                      )}

                      <Button 
                        variant="outline" 
                        className="w-full"
                        data-testid="button-generate-care-plan"
                      >
                        <Heart className="h-4 w-4 mr-2" />
                        Generate Care Plan
                      </Button>
                    </TabsContent>
                  </Tabs>
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="p-8 text-center">
                  <ClipboardList className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="font-semibold mb-2">Select an Assessment</h3>
                  <p className="text-gray-600 text-sm">Choose an assessment from the list to view details</p>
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
                Assessment Trends
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <BarChart3 className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">Assessment trends chart will be displayed here</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                Risk Distribution
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <PieChart className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">Risk distribution chart will be displayed here</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Activity className="h-5 w-5" />
                Quality Metrics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8">
                <Activity className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <p className="text-gray-600">Quality metrics will be displayed here</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* New Assessment Modal */}
      <Dialog open={showNewAssessment} onOpenChange={setShowNewAssessment}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Create New Assessment</DialogTitle>
          </DialogHeader>
          
          <div className="text-center py-8">
            <ClipboardList className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">Assessment creation form will be implemented here</p>
            <Button className="mt-4" onClick={() => setShowNewAssessment(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}