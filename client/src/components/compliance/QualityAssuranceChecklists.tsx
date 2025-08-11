import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  CheckCircle, 
  FileText, 
  Users, 
  Clock, 
  Plus,
  Search,
  Filter,
  Calendar,
  AlertTriangle,
  Star,
  Award,
  TrendingUp,
  BarChart3,
  Clipboard,
  RefreshCw
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface QAChecklist {
  id: string;
  title: string;
  description: string;
  category: "patient_care" | "safety" | "documentation" | "medication" | "infection_control" | "equipment";
  department: string;
  version: string;
  status: "active" | "draft" | "retired" | "under_review";
  frequency: "daily" | "weekly" | "monthly" | "quarterly" | "annual" | "as_needed";
  items: QAChecklistItem[];
  assignedTo: string[];
  createdBy: string;
  createdDate: string;
  lastUpdated: string;
  nextDueDate: string;
  completionRate: number;
  criticalItems: number;
  tags: string[];
}

interface QAChecklistItem {
  id: string;
  title: string;
  description: string;
  category: string;
  isCritical: boolean;
  isRequired: boolean;
  weight: number;
  acceptanceCriteria: string;
  evidence?: {
    type: "photo" | "document" | "signature" | "measurement";
    required: boolean;
    description: string;
  };
  references?: string[];
}

interface QAExecution {
  id: string;
  checklistId: string;
  checklistTitle: string;
  executedBy: string;
  executedByName: string;
  executionDate: string;
  status: "completed" | "in_progress" | "overdue" | "cancelled";
  overallScore: number;
  itemResults: Array<{
    itemId: string;
    status: "pass" | "fail" | "not_applicable" | "pending";
    notes?: string;
    evidence?: string[];
    corrective_action?: string;
  }>;
  findings: string[];
  recommendations: string[];
  approvedBy?: string;
  approvalDate?: string;
  nextExecutionDate?: string;
}

interface QATemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  standardItems: QAChecklistItem[];
  usageCount: number;
  rating: number;
  createdBy: string;
  isPublic: boolean;
}

export default function QualityAssuranceChecklists() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("checklists");
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showExecuteDialog, setShowExecuteDialog] = useState(false);
  const [selectedChecklist, setSelectedChecklist] = useState<QAChecklist | null>(null);
  const [filterCategory, setFilterCategory] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch QA checklists
  const { data: checklists = [], isLoading: checklistsLoading } = useQuery({
    queryKey: ["/api/qa/checklists"],
    queryFn: () => apiRequest("GET", "/api/qa/checklists").then(res => res.json())
  });

  // Fetch QA executions
  const { data: executions = [], isLoading: executionsLoading } = useQuery({
    queryKey: ["/api/qa/executions"],
    queryFn: () => apiRequest("GET", "/api/qa/executions").then(res => res.json())
  });

  // Fetch QA templates
  const { data: templates = [], isLoading: templatesLoading } = useQuery({
    queryKey: ["/api/qa/templates"],
    queryFn: () => apiRequest("GET", "/api/qa/templates").then(res => res.json())
  });

  // Create checklist mutation
  const createChecklistMutation = useMutation({
    mutationFn: (checklistData: any) =>
      apiRequest("POST", "/api/qa/checklists", checklistData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/qa/checklists"] });
      setShowCreateDialog(false);
      toast({
        title: "Checklist Created",
        description: "QA checklist has been created successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create QA checklist. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Execute checklist mutation
  const executeChecklistMutation = useMutation({
    mutationFn: (executionData: any) =>
      apiRequest("POST", "/api/qa/executions", executionData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/qa/executions"] });
      setShowExecuteDialog(false);
      toast({
        title: "Checklist Executed",
        description: "QA checklist has been executed successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to execute QA checklist. Please try again.",
        variant: "destructive",
      });
    }
  });

  const mockChecklists: QAChecklist[] = [
    {
      id: "1",
      title: "Daily Patient Safety Rounds",
      description: "Comprehensive safety assessment for patient care areas",
      category: "patient_care",
      department: "Nursing",
      version: "v2.1",
      status: "active",
      frequency: "daily",
      items: [
        {
          id: "1",
          title: "Patient Identification Verification",
          description: "Verify patient identification bands and accuracy",
          category: "Safety",
          isCritical: true,
          isRequired: true,
          weight: 10,
          acceptanceCriteria: "All patients have legible, accurate ID bands",
          evidence: {
            type: "photo",
            required: true,
            description: "Photo of patient ID band"
          }
        },
        {
          id: "2",
          title: "Fall Risk Assessment",
          description: "Assess and document fall risk for all patients",
          category: "Safety",
          isCritical: true,
          isRequired: true,
          weight: 8,
          acceptanceCriteria: "Fall risk assessment completed and documented"
        }
      ],
      assignedTo: ["Nurse Team Lead", "Safety Officer"],
      createdBy: "Dr. Priya Sharma",
      createdDate: "2024-11-15",
      lastUpdated: "2024-12-10",
      nextDueDate: "2025-01-11",
      completionRate: 95,
      criticalItems: 2,
      tags: ["daily", "safety", "critical"]
    },
    {
      id: "2",
      title: "Monthly Infection Control Audit",
      description: "Comprehensive infection prevention and control assessment",
      category: "infection_control",
      department: "Infection Control",
      version: "v1.5",
      status: "active",
      frequency: "monthly",
      items: [
        {
          id: "3",
          title: "Hand Hygiene Compliance",
          description: "Observe and assess hand hygiene practices",
          category: "Infection Control",
          isCritical: true,
          isRequired: true,
          weight: 15,
          acceptanceCriteria: "95% compliance with hand hygiene protocol"
        }
      ],
      assignedTo: ["Infection Control Officer"],
      createdBy: "Dr. Rajesh Kumar",
      createdDate: "2024-10-01",
      lastUpdated: "2024-11-20",
      nextDueDate: "2025-02-01",
      completionRate: 88,
      criticalItems: 1,
      tags: ["monthly", "infection", "hygiene"]
    }
  ];

  const mockExecutions: QAExecution[] = [
    {
      id: "1",
      checklistId: "1",
      checklistTitle: "Daily Patient Safety Rounds",
      executedBy: "nurse_001",
      executedByName: "Nurse Anita Desai",
      executionDate: "2025-01-10T08:00:00Z",
      status: "completed",
      overallScore: 92,
      itemResults: [
        {
          itemId: "1",
          status: "pass",
          notes: "All patient ID bands verified and accurate",
          evidence: ["photo_001.jpg"]
        },
        {
          itemId: "2",
          status: "pass",
          notes: "Fall risk assessments completed for all patients"
        }
      ],
      findings: ["Minor issue with one ID band readability - replaced"],
      recommendations: ["Continue current practices", "Monitor ID band quality"],
      approvedBy: "Head Nurse",
      approvalDate: "2025-01-10T10:00:00Z",
      nextExecutionDate: "2025-01-11T08:00:00Z"
    }
  ];

  const mockTemplates: QATemplate[] = [
    {
      id: "1",
      name: "Basic Patient Safety Checklist",
      description: "Standard patient safety assessment template",
      category: "patient_care",
      standardItems: [
        {
          id: "t1",
          title: "Patient Identification",
          description: "Verify patient identification",
          category: "Safety",
          isCritical: true,
          isRequired: true,
          weight: 10,
          acceptanceCriteria: "Accurate patient identification verified"
        }
      ],
      usageCount: 25,
      rating: 4.8,
      createdBy: "Quality Team",
      isPublic: true
    }
  ];

  const displayChecklists = checklists.length > 0 ? checklists : mockChecklists;
  const displayExecutions = executions.length > 0 ? executions : mockExecutions;
  const displayTemplates = templates.length > 0 ? templates : mockTemplates;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-800";
      case "completed": return "bg-blue-100 text-blue-800";
      case "in_progress": return "bg-yellow-100 text-yellow-800";
      case "overdue": return "bg-red-100 text-red-800";
      case "draft": return "bg-gray-100 text-gray-800";
      case "retired": return "bg-purple-100 text-purple-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "patient_care": return "bg-blue-100 text-blue-800";
      case "safety": return "bg-red-100 text-red-800";
      case "documentation": return "bg-purple-100 text-purple-800";
      case "medication": return "bg-orange-100 text-orange-800";
      case "infection_control": return "bg-green-100 text-green-800";
      case "equipment": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const calculateOverallQAScore = () => {
    if (displayExecutions.length === 0) return 0;
    return Math.round(
      displayExecutions.reduce((acc, execution) => acc + execution.overallScore, 0) / 
      displayExecutions.length
    );
  };

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Quality Assurance Checklists</h3>
          <p className="text-gray-600 dark:text-gray-300">Manage and execute quality assurance checklists</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Create Checklist
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create QA Checklist</DialogTitle>
                <DialogDescription>
                  Create a new quality assurance checklist
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="title">Checklist Title</Label>
                    <Input placeholder="Enter checklist title" />
                  </div>
                  <div>
                    <Label htmlFor="category">Category</Label>
                    <Select defaultValue="patient_care">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="patient_care">Patient Care</SelectItem>
                        <SelectItem value="safety">Safety</SelectItem>
                        <SelectItem value="documentation">Documentation</SelectItem>
                        <SelectItem value="medication">Medication</SelectItem>
                        <SelectItem value="infection_control">Infection Control</SelectItem>
                        <SelectItem value="equipment">Equipment</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea placeholder="Enter checklist description" rows={3} />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="department">Department</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="nursing">Nursing</SelectItem>
                        <SelectItem value="pharmacy">Pharmacy</SelectItem>
                        <SelectItem value="lab">Laboratory</SelectItem>
                        <SelectItem value="radiology">Radiology</SelectItem>
                        <SelectItem value="administration">Administration</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="frequency">Frequency</Label>
                    <Select defaultValue="daily">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                        <SelectItem value="quarterly">Quarterly</SelectItem>
                        <SelectItem value="annual">Annual</SelectItem>
                        <SelectItem value="as_needed">As Needed</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <Label>Checklist Items</Label>
                  <div className="space-y-3 mt-2">
                    <div className="border rounded-lg p-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <Input placeholder="Item title" />
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder="Category" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="safety">Safety</SelectItem>
                            <SelectItem value="quality">Quality</SelectItem>
                            <SelectItem value="compliance">Compliance</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Textarea placeholder="Item description" className="mt-3" rows={2} />
                      <div className="flex items-center gap-4 mt-3">
                        <div className="flex items-center space-x-2">
                          <Checkbox id="critical" />
                          <Label htmlFor="critical" className="text-sm">Critical Item</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Checkbox id="required" defaultChecked />
                          <Label htmlFor="required" className="text-sm">Required</Label>
                        </div>
                      </div>
                    </div>
                    <Button variant="outline" size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Item
                    </Button>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => setShowCreateDialog(false)}>
                  Create Checklist
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button variant="outline">
            <BarChart3 className="h-4 w-4 mr-2" />
            QA Dashboard
          </Button>
        </div>
      </div>

      {/* QA Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Overall QA Score</p>
                <p className="text-2xl font-bold text-green-600">{calculateOverallQAScore()}%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Checklists</p>
                <p className="text-2xl font-bold text-blue-600">{displayChecklists.filter(c => c.status === 'active').length}</p>
              </div>
              <Clipboard className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Executions Today</p>
                <p className="text-2xl font-bold text-purple-600">{displayExecutions.filter(e => e.status === 'completed').length}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Overdue Items</p>
                <p className="text-2xl font-bold text-red-600">{displayExecutions.filter(e => e.status === 'overdue').length}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* QA Management Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="checklists">Checklists</TabsTrigger>
          <TabsTrigger value="executions">Executions</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* QA Checklists */}
        <TabsContent value="checklists" className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input 
                placeholder="Search checklists..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterCategory} onValueChange={setFilterCategory}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                <SelectItem value="patient_care">Patient Care</SelectItem>
                <SelectItem value="safety">Safety</SelectItem>
                <SelectItem value="documentation">Documentation</SelectItem>
                <SelectItem value="medication">Medication</SelectItem>
                <SelectItem value="infection_control">Infection Control</SelectItem>
                <SelectItem value="equipment">Equipment</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="retired">Retired</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {checklistsLoading ? (
              <div className="col-span-2 text-center py-8">Loading checklists...</div>
            ) : displayChecklists.length === 0 ? (
              <div className="col-span-2 text-center py-8">
                <Clipboard className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium mb-2">No QA checklists</h3>
                <p className="text-gray-500 mb-4">Create your first quality assurance checklist</p>
                <Button onClick={() => setShowCreateDialog(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Checklist
                </Button>
              </div>
            ) : (
              displayChecklists.map((checklist) => (
                <Card key={checklist.id} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold">{checklist.title}</h3>
                          <Badge className={getStatusColor(checklist.status)}>
                            {checklist.status}
                          </Badge>
                          <Badge className={getCategoryColor(checklist.category)}>
                            {checklist.category.replace('_', ' ')}
                          </Badge>
                        </div>
                        <p className="text-gray-600 mb-3">{checklist.description}</p>
                        
                        <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                          <div>
                            <span className="text-gray-600">Department:</span>
                            <span className="ml-2 font-medium">{checklist.department}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Frequency:</span>
                            <span className="ml-2 font-medium capitalize">{checklist.frequency}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Items:</span>
                            <span className="ml-2 font-medium">{checklist.items.length}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Critical Items:</span>
                            <span className="ml-2 font-medium text-red-600">{checklist.criticalItems}</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4 mb-4">
                          <div className="flex-1">
                            <div className="flex items-center justify-between text-sm mb-1">
                              <span>Completion Rate</span>
                              <span className="font-medium">{checklist.completionRate}%</span>
                            </div>
                            <Progress value={checklist.completionRate} className="h-2" />
                          </div>
                        </div>
                        
                        <div className="flex flex-wrap gap-1 mb-4">
                          {checklist.tags.map((tag) => (
                            <Badge key={tag} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button 
                        size="sm"
                        onClick={() => {
                          setSelectedChecklist(checklist);
                          setShowExecuteDialog(true);
                        }}
                      >
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Execute
                      </Button>
                      <Button variant="outline" size="sm">
                        <FileText className="h-3 w-3 mr-1" />
                        View Details
                      </Button>
                      <Button variant="outline" size="sm">
                        <Clock className="h-3 w-3 mr-1" />
                        History
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* QA Executions */}
        <TabsContent value="executions" className="space-y-4">
          <div className="space-y-4">
            {executionsLoading ? (
              <div className="text-center py-8">Loading executions...</div>
            ) : displayExecutions.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <CheckCircle className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No executions found</h3>
                  <p className="text-gray-500">Execute checklists to see results here</p>
                </CardContent>
              </Card>
            ) : (
              displayExecutions.map((execution) => (
                <Card key={execution.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold">{execution.checklistTitle}</h3>
                          <Badge className={getStatusColor(execution.status)}>
                            {execution.status}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm mb-4">
                          <div>
                            <span className="text-gray-600">Executed By:</span>
                            <span className="ml-2 font-medium">{execution.executedByName}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Date:</span>
                            <span className="ml-2 font-medium">
                              {new Date(execution.executionDate).toLocaleDateString()}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-600">Score:</span>
                            <span className="ml-2 font-medium text-green-600">{execution.overallScore}%</span>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-4 mb-4">
                          <Progress value={execution.overallScore} className="flex-1 h-3" />
                          <span className="text-2xl font-bold text-green-600">{execution.overallScore}%</span>
                        </div>
                        
                        {execution.findings.length > 0 && (
                          <div className="mb-4">
                            <h4 className="font-medium mb-2">Key Findings</h4>
                            <ul className="space-y-1">
                              {execution.findings.map((finding, index) => (
                                <li key={index} className="text-sm text-gray-600 flex items-start gap-2">
                                  <span className="text-orange-500">•</span>
                                  {finding}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                        
                        {execution.recommendations.length > 0 && (
                          <div className="mb-4">
                            <h4 className="font-medium mb-2">Recommendations</h4>
                            <ul className="space-y-1">
                              {execution.recommendations.map((recommendation, index) => (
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
                        <RefreshCw className="h-3 w-3 mr-1" />
                        Re-execute
                      </Button>
                      {execution.approvedBy && (
                        <Badge variant="outline" className="ml-auto">
                          Approved by {execution.approvedBy}
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* QA Templates */}
        <TabsContent value="templates" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {templatesLoading ? (
              <div className="col-span-3 text-center py-8">Loading templates...</div>
            ) : displayTemplates.length === 0 ? (
              <div className="col-span-3 text-center py-8">
                <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium mb-2">No templates available</h3>
                <p className="text-gray-500">Create reusable checklist templates</p>
              </div>
            ) : (
              displayTemplates.map((template) => (
                <Card key={template.id} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold">{template.name}</h3>
                          {template.isPublic && (
                            <Badge variant="outline">Public</Badge>
                          )}
                        </div>
                        <p className="text-gray-600 mb-3">{template.description}</p>
                        
                        <div className="flex items-center gap-4 mb-4">
                          <div className="flex items-center gap-1">
                            <Star className="h-4 w-4 text-yellow-500 fill-current" />
                            <span className="text-sm font-medium">{template.rating}</span>
                          </div>
                          <div className="flex items-center gap-1">
                            <Users className="h-4 w-4 text-gray-500" />
                            <span className="text-sm">{template.usageCount} uses</span>
                          </div>
                        </div>
                        
                        <Badge className={getCategoryColor(template.category)}>
                          {template.category.replace('_', ' ')}
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button size="sm">
                        <Plus className="h-3 w-3 mr-1" />
                        Use Template
                      </Button>
                      <Button variant="outline" size="sm">
                        <FileText className="h-3 w-3 mr-1" />
                        Preview
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* QA Analytics */}
        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardContent className="p-8 text-center">
              <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium mb-2">QA Analytics Dashboard</h3>
              <p className="text-gray-500">Comprehensive analytics and reporting for quality assurance</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Execute Checklist Dialog */}
      <Dialog open={showExecuteDialog} onOpenChange={setShowExecuteDialog}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Execute QA Checklist</DialogTitle>
            <DialogDescription>
              {selectedChecklist ? `Execute: ${selectedChecklist.title}` : "Execute quality assurance checklist"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            <div className="space-y-4">
              <div>
                <Label>Execution Notes</Label>
                <Textarea placeholder="Enter any preliminary notes or observations" rows={3} />
              </div>
              
              {selectedChecklist?.items.map((item, index) => (
                <div key={item.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-medium">{item.title}</h4>
                        {item.isCritical && (
                          <Badge className="bg-red-100 text-red-800">Critical</Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600">{item.description}</p>
                      <p className="text-sm text-gray-500 mt-1">
                        <strong>Acceptance Criteria:</strong> {item.acceptanceCriteria}
                      </p>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div>
                      <Label className="text-sm">Result</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select result" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="pass">Pass</SelectItem>
                          <SelectItem value="fail">Fail</SelectItem>
                          <SelectItem value="not_applicable">Not Applicable</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    
                    <div>
                      <Label className="text-sm">Notes</Label>
                      <Textarea placeholder="Enter observations or notes" rows={2} />
                    </div>
                    
                    {item.evidence && (
                      <div>
                        <Label className="text-sm">
                          Evidence {item.evidence.required && <span className="text-red-500">*</span>}
                        </Label>
                        <p className="text-xs text-gray-500 mb-2">{item.evidence.description}</p>
                        <Button variant="outline" size="sm">
                          <Plus className="h-3 w-3 mr-1" />
                          Upload {item.evidence.type}
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowExecuteDialog(false)}>
              Save Draft
            </Button>
            <Button onClick={() => setShowExecuteDialog(false)}>
              Complete Execution
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}