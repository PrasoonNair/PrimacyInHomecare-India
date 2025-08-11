import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Shield, 
  FileText, 
  Calendar, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Plus,
  Download,
  Upload,
  Filter,
  Search,
  TrendingUp,
  TrendingDown,
  RefreshCw,
  Building,
  Users,
  Gavel
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ComplianceFramework {
  id: string;
  name: string;
  description: string;
  category: "healthcare" | "data_protection" | "quality" | "safety" | "international";
  version: string;
  lastUpdated: string;
  requirements: number;
  complianceScore: number;
  status: "compliant" | "non_compliant" | "in_progress" | "not_assessed";
  nextReviewDate: string;
  certificationBody?: string;
  region: "india" | "global" | "us" | "eu";
}

interface ComplianceRequirement {
  id: string;
  frameworkId: string;
  frameworkName: string;
  requirementId: string;
  title: string;
  description: string;
  category: string;
  priority: "critical" | "high" | "medium" | "low";
  status: "compliant" | "non_compliant" | "partial" | "pending";
  evidence: Array<{
    id: string;
    type: "document" | "policy" | "procedure" | "training" | "audit";
    title: string;
    uploadDate: string;
    expiryDate?: string;
    url: string;
  }>;
  assignedTo: string;
  dueDate: string;
  lastAssessment: string;
  assessor: string;
  notes?: string;
  remediation?: {
    plan: string;
    targetDate: string;
    responsible: string;
    status: "not_started" | "in_progress" | "completed";
  };
}

interface ComplianceAssessment {
  id: string;
  frameworkId: string;
  assessmentDate: string;
  assessor: {
    id: string;
    name: string;
    role: string;
    certification?: string;
  };
  scope: string;
  findings: Array<{
    requirementId: string;
    status: "compliant" | "non_compliant" | "partial";
    evidence: string[];
    notes: string;
    recommendation?: string;
  }>;
  overallScore: number;
  recommendations: string[];
  nextAssessmentDate: string;
  reportUrl?: string;
}

export default function RegulatoryCompliance() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("frameworks");
  const [showAddFrameworkDialog, setShowAddFrameworkDialog] = useState(false);
  const [showAssessmentDialog, setShowAssessmentDialog] = useState(false);
  const [selectedFramework, setSelectedFramework] = useState<ComplianceFramework | null>(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch compliance frameworks
  const { data: frameworks = [], isLoading: frameworksLoading } = useQuery({
    queryKey: ["/api/compliance/frameworks"],
    queryFn: () => apiRequest("GET", "/api/compliance/frameworks").then(res => res.json())
  });

  // Fetch compliance requirements
  const { data: requirements = [], isLoading: requirementsLoading } = useQuery({
    queryKey: ["/api/compliance/requirements"],
    queryFn: () => apiRequest("GET", "/api/compliance/requirements").then(res => res.json())
  });

  // Fetch compliance assessments
  const { data: assessments = [], isLoading: assessmentsLoading } = useQuery({
    queryKey: ["/api/compliance/assessments"],
    queryFn: () => apiRequest("GET", "/api/compliance/assessments").then(res => res.json())
  });

  // Add framework mutation
  const addFrameworkMutation = useMutation({
    mutationFn: (frameworkData: any) =>
      apiRequest("POST", "/api/compliance/frameworks", frameworkData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/compliance/frameworks"] });
      setShowAddFrameworkDialog(false);
      toast({
        title: "Framework Added",
        description: "Compliance framework has been added successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add compliance framework. Please try again.",
        variant: "destructive",
      });
    }
  });

  const mockFrameworks: ComplianceFramework[] = [
    {
      id: "1",
      name: "Clinical Establishments Act 2010",
      description: "Indian healthcare regulatory framework for clinical establishments",
      category: "healthcare",
      version: "2023.1",
      lastUpdated: "2024-12-15",
      requirements: 45,
      complianceScore: 92,
      status: "compliant",
      nextReviewDate: "2025-06-15",
      certificationBody: "State Health Authority",
      region: "india"
    },
    {
      id: "2",
      name: "Digital Personal Data Protection Act 2023",
      description: "India's data protection and privacy regulations",
      category: "data_protection",
      version: "1.0",
      lastUpdated: "2024-11-20",
      requirements: 38,
      complianceScore: 87,
      status: "compliant",
      nextReviewDate: "2025-05-20",
      certificationBody: "Data Protection Board of India",
      region: "india"
    },
    {
      id: "3",
      name: "ISO 27001:2022",
      description: "Information security management systems",
      category: "data_protection",
      version: "2022",
      lastUpdated: "2024-10-01",
      requirements: 114,
      complianceScore: 78,
      status: "in_progress",
      nextReviewDate: "2025-04-01",
      certificationBody: "ISO",
      region: "global"
    },
    {
      id: "4",
      name: "NABH Standards",
      description: "National Accreditation Board for Hospitals & Healthcare Providers",
      category: "quality",
      version: "5th Edition",
      lastUpdated: "2024-09-10",
      requirements: 626,
      complianceScore: 94,
      status: "compliant",
      nextReviewDate: "2026-09-10",
      certificationBody: "NABH",
      region: "india"
    }
  ];

  const mockRequirements: ComplianceRequirement[] = [
    {
      id: "1",
      frameworkId: "1",
      frameworkName: "Clinical Establishments Act 2010",
      requirementId: "CEA-2010-01",
      title: "Medical Waste Management",
      description: "Proper segregation, collection, treatment and disposal of medical waste",
      category: "Waste Management",
      priority: "critical",
      status: "compliant",
      evidence: [
        {
          id: "1",
          type: "policy",
          title: "Medical Waste Management Policy",
          uploadDate: "2024-12-01",
          expiryDate: "2025-12-01",
          url: "/documents/waste-policy.pdf"
        }
      ],
      assignedTo: "Dr. Priya Sharma",
      dueDate: "2025-03-31",
      lastAssessment: "2024-12-15",
      assessor: "Compliance Officer",
      notes: "All medical waste procedures properly documented and implemented"
    },
    {
      id: "2",
      frameworkId: "2",
      frameworkName: "Digital Personal Data Protection Act 2023",
      requirementId: "DPDPA-03",
      title: "Data Minimization",
      description: "Collect only necessary personal data and retain for limited period",
      category: "Data Processing",
      priority: "high",
      status: "partial",
      evidence: [
        {
          id: "2",
          type: "procedure",
          title: "Data Collection Procedure",
          uploadDate: "2024-11-15",
          url: "/documents/data-collection.pdf"
        }
      ],
      assignedTo: "Data Protection Officer",
      dueDate: "2025-02-28",
      lastAssessment: "2024-12-10",
      assessor: "External Auditor",
      notes: "Data retention policies need review",
      remediation: {
        plan: "Update data retention policies and implement automated deletion",
        targetDate: "2025-01-31",
        responsible: "IT Security Team",
        status: "in_progress"
      }
    }
  ];

  const mockAssessments: ComplianceAssessment[] = [
    {
      id: "1",
      frameworkId: "1",
      assessmentDate: "2024-12-15",
      assessor: {
        id: "1",
        name: "Rajesh Kumar",
        role: "Compliance Auditor",
        certification: "Certified Healthcare Compliance Officer"
      },
      scope: "Full compliance assessment for Clinical Establishments Act 2010",
      findings: [
        {
          requirementId: "CEA-2010-01",
          status: "compliant",
          evidence: ["Medical waste policy", "Training records"],
          notes: "Excellent waste management procedures"
        }
      ],
      overallScore: 92,
      recommendations: [
        "Continue current waste management practices",
        "Conduct quarterly staff training updates"
      ],
      nextAssessmentDate: "2025-06-15",
      reportUrl: "/reports/cea-assessment-2024-12.pdf"
    }
  ];

  const displayFrameworks = frameworks.length > 0 ? frameworks : mockFrameworks;
  const displayRequirements = requirements.length > 0 ? requirements : mockRequirements;
  const displayAssessments = assessments.length > 0 ? assessments : mockAssessments;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "compliant": return "bg-green-100 text-green-800";
      case "non_compliant": return "bg-red-100 text-red-800";
      case "in_progress": return "bg-yellow-100 text-yellow-800";
      case "partial": return "bg-orange-100 text-orange-800";
      case "pending": return "bg-blue-100 text-blue-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical": return "bg-red-100 text-red-800";
      case "high": return "bg-orange-100 text-orange-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "low": return "bg-blue-100 text-blue-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "healthcare": return <Building className="h-4 w-4" />;
      case "data_protection": return <Shield className="h-4 w-4" />;
      case "quality": return <CheckCircle className="h-4 w-4" />;
      case "safety": return <AlertTriangle className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const calculateOverallCompliance = () => {
    if (displayFrameworks.length === 0) return 0;
    return Math.round(
      displayFrameworks.reduce((acc, framework) => acc + framework.complianceScore, 0) / 
      displayFrameworks.length
    );
  };

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Regulatory Compliance Tracking</h3>
          <p className="text-gray-600 dark:text-gray-300">Monitor and manage compliance with healthcare regulations</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showAddFrameworkDialog} onOpenChange={setShowAddFrameworkDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Framework
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Add Compliance Framework</DialogTitle>
                <DialogDescription>
                  Add a new regulatory compliance framework to track
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Framework Name</Label>
                  <Input placeholder="Enter framework name" />
                </div>
                <div>
                  <Label htmlFor="category">Category</Label>
                  <Select defaultValue="healthcare">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="healthcare">Healthcare</SelectItem>
                      <SelectItem value="data_protection">Data Protection</SelectItem>
                      <SelectItem value="quality">Quality</SelectItem>
                      <SelectItem value="safety">Safety</SelectItem>
                      <SelectItem value="international">International</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="region">Region</Label>
                  <Select defaultValue="india">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="india">India</SelectItem>
                      <SelectItem value="global">Global</SelectItem>
                      <SelectItem value="us">United States</SelectItem>
                      <SelectItem value="eu">European Union</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea placeholder="Enter framework description" rows={3} />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => setShowAddFrameworkDialog(false)}>
                  Add Framework
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Sync Updates
          </Button>
        </div>
      </div>

      {/* Overall Compliance Score */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-green-500" />
            Overall Compliance Score
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="text-4xl font-bold text-green-600">{calculateOverallCompliance()}%</div>
            <div className="flex-1">
              <Progress value={calculateOverallCompliance()} className="h-3" />
              <p className="text-sm text-gray-600 mt-2">
                Based on {displayFrameworks.length} active compliance frameworks
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Compliance Tracking Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="frameworks">Frameworks</TabsTrigger>
          <TabsTrigger value="requirements">Requirements</TabsTrigger>
          <TabsTrigger value="assessments">Assessments</TabsTrigger>
        </TabsList>

        {/* Compliance Frameworks */}
        <TabsContent value="frameworks" className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input 
                placeholder="Search frameworks..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="compliant">Compliant</SelectItem>
                <SelectItem value="non_compliant">Non-Compliant</SelectItem>
                <SelectItem value="in_progress">In Progress</SelectItem>
                <SelectItem value="not_assessed">Not Assessed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {frameworksLoading ? (
              <div className="col-span-2 text-center py-8">Loading frameworks...</div>
            ) : displayFrameworks.length === 0 ? (
              <div className="col-span-2 text-center py-8">
                <Shield className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium mb-2">No compliance frameworks</h3>
                <p className="text-gray-500 mb-4">Add your first compliance framework to get started</p>
                <Button onClick={() => setShowAddFrameworkDialog(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Framework
                </Button>
              </div>
            ) : (
              displayFrameworks.map((framework) => (
                <Card key={framework.id} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        {getCategoryIcon(framework.category)}
                        <div>
                          <h3 className="text-lg font-semibold">{framework.name}</h3>
                          <p className="text-sm text-gray-600">{framework.description}</p>
                        </div>
                      </div>
                      <Badge className={getStatusColor(framework.status)}>
                        {framework.status.replace('_', ' ')}
                      </Badge>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Compliance Score</span>
                        <div className="flex items-center gap-2">
                          <Progress value={framework.complianceScore} className="w-20 h-2" />
                          <span className="text-sm font-medium">{framework.complianceScore}%</span>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">Requirements:</span>
                          <span className="ml-2 font-medium">{framework.requirements}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Version:</span>
                          <span className="ml-2 font-medium">{framework.version}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Region:</span>
                          <span className="ml-2 font-medium capitalize">{framework.region}</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Next Review:</span>
                          <span className="ml-2 font-medium">
                            {new Date(framework.nextReviewDate).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      
                      <div className="flex gap-2 pt-2">
                        <Button variant="outline" size="sm">
                          <FileText className="h-3 w-3 mr-1" />
                          View Details
                        </Button>
                        <Button variant="outline" size="sm">
                          <Download className="h-3 w-3 mr-1" />
                          Report
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Requirements Management */}
        <TabsContent value="requirements" className="space-y-4">
          <div className="space-y-4">
            {requirementsLoading ? (
              <div className="text-center py-8">Loading requirements...</div>
            ) : displayRequirements.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <CheckCircle className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No requirements found</h3>
                  <p className="text-gray-500">Requirements will appear here when frameworks are added</p>
                </CardContent>
              </Card>
            ) : (
              displayRequirements.map((requirement) => (
                <Card key={requirement.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold">{requirement.title}</h3>
                          <Badge variant="outline">{requirement.requirementId}</Badge>
                          <Badge className={getPriorityColor(requirement.priority)}>
                            {requirement.priority}
                          </Badge>
                          <Badge className={getStatusColor(requirement.status)}>
                            {requirement.status}
                          </Badge>
                        </div>
                        <p className="text-gray-600 mb-3">{requirement.description}</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600">Framework:</span>
                            <span className="ml-2 font-medium">{requirement.frameworkName}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Assigned To:</span>
                            <span className="ml-2 font-medium">{requirement.assignedTo}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Due Date:</span>
                            <span className="ml-2 font-medium">
                              {new Date(requirement.dueDate).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        
                        {requirement.remediation && (
                          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <h4 className="font-medium text-yellow-800 mb-2">Remediation Plan</h4>
                            <p className="text-sm text-yellow-700">{requirement.remediation.plan}</p>
                            <div className="flex items-center gap-4 mt-2 text-sm">
                              <span>Target: {new Date(requirement.remediation.targetDate).toLocaleDateString()}</span>
                              <span>Responsible: {requirement.remediation.responsible}</span>
                              <Badge className={getStatusColor(requirement.remediation.status)}>
                                {requirement.remediation.status.replace('_', ' ')}
                              </Badge>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {requirement.evidence.length > 0 && (
                      <div className="border-t pt-4">
                        <h4 className="font-medium mb-2">Evidence</h4>
                        <div className="space-y-2">
                          {requirement.evidence.map((evidence) => (
                            <div key={evidence.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                              <div className="flex items-center gap-2">
                                <FileText className="h-4 w-4 text-gray-500" />
                                <span className="text-sm font-medium">{evidence.title}</span>
                                <Badge variant="outline" className="text-xs">
                                  {evidence.type}
                                </Badge>
                              </div>
                              <Button variant="ghost" size="sm">
                                <Download className="h-3 w-3" />
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Compliance Assessments */}
        <TabsContent value="assessments" className="space-y-4">
          <div className="space-y-4">
            {assessmentsLoading ? (
              <div className="text-center py-8">Loading assessments...</div>
            ) : displayAssessments.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No assessments found</h3>
                  <p className="text-gray-500 mb-4">Schedule your first compliance assessment</p>
                  <Button>
                    <Calendar className="h-4 w-4 mr-2" />
                    Schedule Assessment
                  </Button>
                </CardContent>
              </Card>
            ) : (
              displayAssessments.map((assessment) => (
                <Card key={assessment.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold">Compliance Assessment</h3>
                          <Badge variant="outline">
                            {new Date(assessment.assessmentDate).toLocaleDateString()}
                          </Badge>
                        </div>
                        <p className="text-gray-600 mb-3">{assessment.scope}</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm mb-4">
                          <div>
                            <span className="text-gray-600">Assessor:</span>
                            <span className="ml-2 font-medium">{assessment.assessor.name}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Role:</span>
                            <span className="ml-2 font-medium">{assessment.assessor.role}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Next Assessment:</span>
                            <span className="ml-2 font-medium">
                              {new Date(assessment.nextAssessmentDate).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4 mb-4">
                          <div className="text-3xl font-bold text-green-600">{assessment.overallScore}%</div>
                          <Progress value={assessment.overallScore} className="flex-1 h-3" />
                        </div>
                        
                        {assessment.recommendations.length > 0 && (
                          <div className="space-y-2">
                            <h4 className="font-medium">Recommendations</h4>
                            <ul className="space-y-1">
                              {assessment.recommendations.map((recommendation, index) => (
                                <li key={index} className="text-sm text-gray-600 flex items-start gap-2">
                                  <span className="text-blue-500">•</span>
                                  {recommendation}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex gap-2 pt-4 border-t">
                      <Button variant="outline" size="sm">
                        <FileText className="h-3 w-3 mr-1" />
                        View Report
                      </Button>
                      <Button variant="outline" size="sm">
                        <Download className="h-3 w-3 mr-1" />
                        Download
                      </Button>
                      <Button variant="outline" size="sm">
                        <Calendar className="h-3 w-3 mr-1" />
                        Schedule Follow-up
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}