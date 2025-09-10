import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { ClipboardList, Users, Calendar, CheckCircle, AlertTriangle, Plus, Search, Filter } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Assessment {
  id: string;
  clientId: string;
  client: {
    name: string;
    age: number;
    address: string;
  };
  assessmentDate: string;
  assessedBy: string;
  assessor: {
    name: string;
    role: string;
  };
  assessmentType: string;
  careNeedsSummary: string;
  status: string;
  approvedBy?: string;
  approvedAt?: string;
  createdAt: string;
  updatedAt: string;
}

interface AssessmentDetail extends Assessment {
  medicalConditions: Array<{
    condition: string;
    isPresent: boolean;
    severity: string;
    comments: string;
    medications: string[];
  }>;
  functionalADLs: Array<{
    activity: string;
    dependencyLevel: string;
    comments: string;
    assistanceRequired: string;
  }>;
  functionalIADLs: Array<{
    activity: string;
    dependencyLevel: string;
    comments: string;
    assistanceRequired: string;
  }>;
  riskAssessments: Array<{
    riskArea: string;
    riskLevel: string;
    riskScore: number;
    comments: string;
    mitigationPlan: string;
  }>;
}

const statusColors = {
  draft: "secondary",
  pending: "default",
  completed: "default",
  approved: "outline",
  rejected: "destructive"
} as const;

const severityColors = {
  low: "outline",
  mild: "secondary",
  moderate: "default",
  high: "destructive",
  severe: "destructive"
} as const;

const dependencyColors = {
  independent: "outline",
  needs_assistance: "secondary",
  fully_dependent: "destructive"
} as const;

const riskColors = {
  low: "outline",
  medium: "secondary",
  high: "destructive"
} as const;

export default function AssessmentDashboard() {
  const [selectedAssessment, setSelectedAssessment] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [typeFilter, setTypeFilter] = useState<string>("all");
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();

  // Fetch assessments list
  const { data: assessmentsData, isLoading } = useQuery({
    queryKey: ["/api/assessments", statusFilter, typeFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter) params.append("status", statusFilter);
      if (typeFilter) params.append("assessmentType", typeFilter);
      
      const response = await fetch(`/api/assessments?${params.toString()}`);
      if (!response.ok) throw new Error("Failed to fetch assessments");
      return response.json();
    }
  });

  // Fetch assessment detail
  const { data: assessmentDetail } = useQuery({
    queryKey: ["/api/assessments", selectedAssessment],
    queryFn: async () => {
      if (!selectedAssessment) return null;
      const response = await fetch(`/api/assessments/${selectedAssessment}`);
      if (!response.ok) throw new Error("Failed to fetch assessment detail");
      return response.json();
    },
    enabled: !!selectedAssessment
  });

  const approveAssessmentMutation = useMutation({
    mutationFn: async (assessmentId: string) => {
      const response = await fetch(`/api/assessments/${assessmentId}/approve`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        }
      });
      if (!response.ok) throw new Error("Failed to approve assessment");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/assessments"] });
      toast({
        title: "Assessment Approved",
        description: "The assessment has been approved successfully."
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to approve assessment.",
        variant: "destructive"
      });
    }
  });

  const assessments = assessmentsData?.assessments || [];

  // Filter assessments based on search term, status, and type
  const filteredAssessments = assessments.filter((assessment: Assessment) => {
    const matchesSearch = searchTerm === "" || 
      assessment.client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      assessment.assessor.name.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || assessment.status === statusFilter;
    const matchesType = typeFilter === "all" || assessment.assessmentType === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const stats = {
    total: assessments.length,
    pending: assessments.filter((a: Assessment) => a.status === "pending").length,
    completed: assessments.filter((a: Assessment) => a.status === "completed").length,
    approved: assessments.filter((a: Assessment) => a.status === "approved").length
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold" data-testid="page-title">Assessment Dashboard</h1>
          <p className="text-muted-foreground">
            Manage client assessments and care evaluations
          </p>
        </div>
        <Button data-testid="button-new-assessment">
          <Plus className="w-4 h-4 mr-2" />
          New Assessment
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Assessments</CardTitle>
            <ClipboardList className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="stat-total">{stats.total}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Review</CardTitle>
            <AlertTriangle className="h-4 w-4 text-yellow-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600" data-testid="stat-pending">{stats.pending}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600" data-testid="stat-completed">{stats.completed}</div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600" data-testid="stat-approved">{stats.approved}</div>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Assessments List */}
        <div className="lg:col-span-1 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Recent Assessments
              </CardTitle>
              <CardDescription>
                Click an assessment to view details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Filters */}
              <div className="space-y-3">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search by client or assessor..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                    data-testid="input-search"
                  />
                </div>
                <div className="flex gap-2">
                  <Select value={statusFilter} onValueChange={setStatusFilter}>
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Status</SelectItem>
                      <SelectItem value="draft">Draft</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="completed">Completed</SelectItem>
                      <SelectItem value="approved">Approved</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select value={typeFilter} onValueChange={setTypeFilter}>
                    <SelectTrigger className="flex-1">
                      <SelectValue placeholder="Type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Types</SelectItem>
                      <SelectItem value="initial">Initial</SelectItem>
                      <SelectItem value="review">Review</SelectItem>
                      <SelectItem value="update">Update</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Assessment List */}
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {isLoading ? (
                  <div className="text-center py-8 text-muted-foreground">Loading assessments...</div>
                ) : filteredAssessments.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">No assessments found</div>
                ) : (
                  filteredAssessments.map((assessment: Assessment) => (
                    <Card 
                      key={assessment.id}
                      className={`cursor-pointer transition-colors hover:bg-muted/50 ${
                        selectedAssessment === assessment.id ? "ring-2 ring-primary" : ""
                      }`}
                      onClick={() => setSelectedAssessment(assessment.id)}
                      data-testid={`card-assessment-${assessment.id}`}
                    >
                      <CardContent className="p-4">
                        <div className="space-y-2">
                          <div className="flex justify-between items-start">
                            <div className="space-y-1">
                              <p className="font-medium text-sm">{assessment.client.name}</p>
                              <p className="text-xs text-muted-foreground">Age: {assessment.client.age}</p>
                            </div>
                            <Badge variant={statusColors[assessment.status as keyof typeof statusColors]}>
                              {assessment.status}
                            </Badge>
                          </div>
                          <div className="space-y-1">
                            <p className="text-xs text-muted-foreground">
                              <Calendar className="w-3 h-3 inline mr-1" />
                              {new Date(assessment.assessmentDate).toLocaleDateString()}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              By: {assessment.assessor.name}
                            </p>
                            <Badge variant="outline" className="text-xs">
                              {assessment.assessmentType}
                            </Badge>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Assessment Detail */}
        <div className="lg:col-span-2">
          {selectedAssessment && assessmentDetail ? (
            <Card>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      <ClipboardList className="w-5 h-5" />
                      Assessment Details
                    </CardTitle>
                    <CardDescription>
                      {assessmentDetail.client.name} - {assessmentDetail.assessmentType} Assessment
                    </CardDescription>
                  </div>
                  {assessmentDetail.status === "completed" && (
                    <Button 
                      onClick={() => approveAssessmentMutation.mutate(assessmentDetail.id)}
                      disabled={approveAssessmentMutation.isPending}
                      data-testid="button-approve-assessment"
                    >
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Approve Assessment
                    </Button>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="overview" className="space-y-4">
                  <TabsList className="grid w-full grid-cols-5">
                    <TabsTrigger value="overview">Overview</TabsTrigger>
                    <TabsTrigger value="medical">Medical</TabsTrigger>
                    <TabsTrigger value="functional">Functional</TabsTrigger>
                    <TabsTrigger value="risks">Risks</TabsTrigger>
                    <TabsTrigger value="plan">Care Plan</TabsTrigger>
                  </TabsList>

                  <TabsContent value="overview" className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-3">
                        <h4 className="font-semibold">Client Information</h4>
                        <div className="space-y-2 text-sm">
                          <p><span className="font-medium">Name:</span> {assessmentDetail.client.name}</p>
                          <p><span className="font-medium">Age:</span> {assessmentDetail.client.age}</p>
                          <p><span className="font-medium">Address:</span> {assessmentDetail.client.address}</p>
                        </div>
                      </div>
                      <div className="space-y-3">
                        <h4 className="font-semibold">Assessment Info</h4>
                        <div className="space-y-2 text-sm">
                          <p><span className="font-medium">Date:</span> {new Date(assessmentDetail.assessmentDate).toLocaleDateString()}</p>
                          <p><span className="font-medium">Assessor:</span> {assessmentDetail.assessor.name}</p>
                          <p><span className="font-medium">Type:</span> {assessmentDetail.assessmentType}</p>
                          <p><span className="font-medium">Status:</span> 
                            <Badge variant={statusColors[assessmentDetail.status as keyof typeof statusColors]} className="ml-2">
                              {assessmentDetail.status}
                            </Badge>
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-3">
                      <h4 className="font-semibold">Care Needs Summary</h4>
                      <p className="text-sm text-muted-foreground bg-muted p-3 rounded">
                        {assessmentDetail.careNeedsSummary}
                      </p>
                    </div>
                  </TabsContent>

                  <TabsContent value="medical" className="space-y-4">
                    <h4 className="font-semibold">Medical Conditions</h4>
                    <div className="space-y-3">
                      {assessmentDetail.medicalConditions.map((condition: any, index: number) => (
                        condition.isPresent && (
                          <Card key={index}>
                            <CardContent className="p-4">
                              <div className="flex justify-between items-start mb-2">
                                <h5 className="font-medium capitalize">{condition.condition.replace('_', ' ')}</h5>
                                <Badge variant={severityColors[condition.severity as keyof typeof severityColors]}>
                                  {condition.severity}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground mb-2">{condition.comments}</p>
                              {condition.medications.length > 0 && (
                                <div className="space-y-1">
                                  <p className="text-xs font-medium">Medications:</p>
                                  <div className="flex flex-wrap gap-1">
                                    {condition.medications.map((med: string, medIndex: number) => (
                                      <Badge key={medIndex} variant="outline" className="text-xs">
                                        {med}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </CardContent>
                          </Card>
                        )
                      ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="functional" className="space-y-4">
                    <div className="space-y-6">
                      <div>
                        <h4 className="font-semibold mb-3">Activities of Daily Living (ADLs)</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {assessmentDetail.functionalADLs.map((adl: any, index: number) => (
                            <Card key={index}>
                              <CardContent className="p-3">
                                <div className="flex justify-between items-start mb-2">
                                  <h5 className="font-medium capitalize text-sm">{adl.activity.replace('_', ' ')}</h5>
                                  <Badge variant={dependencyColors[adl.dependencyLevel as keyof typeof dependencyColors]} className="text-xs">
                                    {adl.dependencyLevel.replace('_', ' ')}
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground">{adl.comments}</p>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </div>

                      <div>
                        <h4 className="font-semibold mb-3">Instrumental Activities of Daily Living (IADLs)</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {assessmentDetail.functionalIADLs.map((iadl: any, index: number) => (
                            <Card key={index}>
                              <CardContent className="p-3">
                                <div className="flex justify-between items-start mb-2">
                                  <h5 className="font-medium capitalize text-sm">{iadl.activity.replace('_', ' ')}</h5>
                                  <Badge variant={dependencyColors[iadl.dependencyLevel as keyof typeof dependencyColors]} className="text-xs">
                                    {iadl.dependencyLevel.replace('_', ' ')}
                                  </Badge>
                                </div>
                                <p className="text-xs text-muted-foreground">{iadl.comments}</p>
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      </div>
                    </div>
                  </TabsContent>

                  <TabsContent value="risks" className="space-y-4">
                    <h4 className="font-semibold">Risk Assessment</h4>
                    <div className="space-y-3">
                      {assessmentDetail.riskAssessments.map((risk: any, index: number) => (
                        <Card key={index}>
                          <CardContent className="p-4">
                            <div className="space-y-3">
                              <div className="flex justify-between items-start">
                                <h5 className="font-medium capitalize">{risk.riskArea.replace('_', ' ')}</h5>
                                <div className="flex items-center gap-2">
                                  <Badge variant={riskColors[risk.riskLevel as keyof typeof riskColors]}>
                                    {risk.riskLevel} Risk
                                  </Badge>
                                  <Badge variant="outline">
                                    Score: {risk.riskScore}
                                  </Badge>
                                </div>
                              </div>
                              <p className="text-sm text-muted-foreground">{risk.comments}</p>
                              <div className="bg-muted p-3 rounded">
                                <p className="text-xs font-medium mb-1">Mitigation Plan:</p>
                                <p className="text-xs text-muted-foreground">{risk.mitigationPlan}</p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </TabsContent>

                  <TabsContent value="plan" className="space-y-4">
                    <div className="text-center py-8 text-muted-foreground">
                      <ClipboardList className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>Care plan development in progress...</p>
                      <p className="text-sm">This section will show the detailed care plan based on the assessment results.</p>
                    </div>
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-8">
                <div className="text-center space-y-4">
                  <ClipboardList className="w-16 h-16 mx-auto text-muted-foreground opacity-50" />
                  <div>
                    <h3 className="text-lg font-semibold">No Assessment Selected</h3>
                    <p className="text-muted-foreground">
                      Select an assessment from the list to view details
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}