import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  Lock, 
  Shield, 
  Eye, 
  EyeOff, 
  FileText, 
  Users, 
  Clock, 
  CheckCircle,
  AlertTriangle,
  Plus,
  Settings,
  Download,
  Upload,
  RefreshCw,
  Key,
  Database,
  Monitor,
  UserCheck,
  FileShield,
  BarChart3
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface HIPAAControl {
  id: string;
  section: string;
  requirement: string;
  description: string;
  implementationStatus: "implemented" | "partial" | "not_implemented" | "not_applicable";
  complianceScore: number;
  lastAssessment: string;
  nextReview: string;
  responsible: string;
  evidenceDocuments: Array<{
    id: string;
    title: string;
    type: string;
    uploadDate: string;
    url: string;
  }>;
  riskLevel: "low" | "medium" | "high" | "critical";
  remediation?: {
    plan: string;
    targetDate: string;
    status: "not_started" | "in_progress" | "completed";
    responsible: string;
  };
}

interface PHIAccessControl {
  id: string;
  dataType: string;
  accessLevel: "restricted" | "confidential" | "internal" | "public";
  authorizedRoles: string[];
  encryptionRequired: boolean;
  auditRequired: boolean;
  retentionPeriod: number; // in years
  accessControls: {
    requiresApproval: boolean;
    approver?: string;
    businessJustification: boolean;
    timeBasedAccess: boolean;
    locationRestrictions: string[];
  };
  technicalSafeguards: {
    encryption: boolean;
    accessLogging: boolean;
    sessionTimeout: number;
    dataLossPrevention: boolean;
  };
}

interface RiskAssessment {
  id: string;
  title: string;
  description: string;
  category: "administrative" | "physical" | "technical";
  riskLevel: "low" | "medium" | "high" | "critical";
  likelihood: number; // 1-5 scale
  impact: number; // 1-5 scale
  inherentRisk: number;
  residualRisk: number;
  mitigation: Array<{
    control: string;
    effectiveness: "low" | "medium" | "high";
    status: "implemented" | "planned" | "in_progress";
  }>;
  owner: string;
  lastReview: string;
  nextReview: string;
}

export default function HIPAACompliance() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("safeguards");
  const [showControlDialog, setShowControlDialog] = useState(false);
  const [showRiskDialog, setShowRiskDialog] = useState(false);
  const [selectedControl, setSelectedControl] = useState<HIPAAControl | null>(null);

  // Fetch HIPAA controls
  const { data: hipaaControls = [], isLoading: controlsLoading } = useQuery({
    queryKey: ["/api/compliance/hipaa-controls"],
    queryFn: () => apiRequest("GET", "/api/compliance/hipaa-controls").then(res => res.json())
  });

  // Fetch PHI access controls
  const { data: phiControls = [], isLoading: phiLoading } = useQuery({
    queryKey: ["/api/compliance/phi-controls"],
    queryFn: () => apiRequest("GET", "/api/compliance/phi-controls").then(res => res.json())
  });

  // Fetch risk assessments
  const { data: riskAssessments = [], isLoading: riskLoading } = useQuery({
    queryKey: ["/api/compliance/risk-assessments"],
    queryFn: () => apiRequest("GET", "/api/compliance/risk-assessments").then(res => res.json())
  });

  // Update HIPAA control mutation
  const updateControlMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: any }) =>
      apiRequest("PATCH", `/api/compliance/hipaa-controls/${id}`, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/compliance/hipaa-controls"] });
      setShowControlDialog(false);
      toast({
        title: "Control Updated",
        description: "HIPAA control has been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update HIPAA control. Please try again.",
        variant: "destructive",
      });
    }
  });

  const mockHIPAAControls: HIPAAControl[] = [
    {
      id: "1",
      section: "164.312(a)(1)",
      requirement: "Access Control",
      description: "Assign a unique name and/or number for identifying and tracking user identity",
      implementationStatus: "implemented",
      complianceScore: 95,
      lastAssessment: "2024-12-01",
      nextReview: "2025-06-01",
      responsible: "IT Security Manager",
      evidenceDocuments: [
        {
          id: "1",
          title: "User Access Control Policy",
          type: "policy",
          uploadDate: "2024-11-15",
          url: "/documents/access-control-policy.pdf"
        }
      ],
      riskLevel: "low"
    },
    {
      id: "2",
      section: "164.312(e)(1)",
      requirement: "Transmission Security",
      description: "Implement technical safeguards to guard against unauthorized access to PHI being transmitted",
      implementationStatus: "partial",
      complianceScore: 78,
      lastAssessment: "2024-11-20",
      nextReview: "2025-05-20",
      responsible: "Network Administrator",
      evidenceDocuments: [
        {
          id: "2",
          title: "Encryption Standards Document",
          type: "procedure",
          uploadDate: "2024-10-30",
          url: "/documents/encryption-standards.pdf"
        }
      ],
      riskLevel: "medium",
      remediation: {
        plan: "Implement end-to-end encryption for all PHI transmissions",
        targetDate: "2025-03-31",
        status: "in_progress",
        responsible: "IT Security Team"
      }
    },
    {
      id: "3",
      section: "164.308(a)(5)",
      requirement: "Assigned Security Responsibilities",
      description: "Identify the security official who is responsible for the development and implementation of security policies",
      implementationStatus: "implemented",
      complianceScore: 100,
      lastAssessment: "2024-12-10",
      nextReview: "2025-12-10",
      responsible: "Chief Security Officer",
      evidenceDocuments: [
        {
          id: "3",
          title: "Security Officer Appointment Letter",
          type: "document",
          uploadDate: "2024-01-15",
          url: "/documents/security-officer-appointment.pdf"
        }
      ],
      riskLevel: "low"
    }
  ];

  const mockPHIControls: PHIAccessControl[] = [
    {
      id: "1",
      dataType: "Patient Medical Records",
      accessLevel: "restricted",
      authorizedRoles: ["physician", "nurse", "care_coordinator"],
      encryptionRequired: true,
      auditRequired: true,
      retentionPeriod: 7,
      accessControls: {
        requiresApproval: false,
        businessJustification: true,
        timeBasedAccess: true,
        locationRestrictions: ["facility_premises"]
      },
      technicalSafeguards: {
        encryption: true,
        accessLogging: true,
        sessionTimeout: 30,
        dataLossPrevention: true
      }
    },
    {
      id: "2",
      dataType: "Payment Information",
      accessLevel: "confidential",
      authorizedRoles: ["billing_staff", "finance_manager"],
      encryptionRequired: true,
      auditRequired: true,
      retentionPeriod: 5,
      accessControls: {
        requiresApproval: true,
        approver: "Finance Manager",
        businessJustification: true,
        timeBasedAccess: false,
        locationRestrictions: ["secure_workstation"]
      },
      technicalSafeguards: {
        encryption: true,
        accessLogging: true,
        sessionTimeout: 15,
        dataLossPrevention: true
      }
    }
  ];

  const mockRiskAssessments: RiskAssessment[] = [
    {
      id: "1",
      title: "Unauthorized PHI Access",
      description: "Risk of unauthorized personnel accessing patient health information",
      category: "technical",
      riskLevel: "high",
      likelihood: 3,
      impact: 4,
      inherentRisk: 12,
      residualRisk: 6,
      mitigation: [
        {
          control: "Role-based access control",
          effectiveness: "high",
          status: "implemented"
        },
        {
          control: "Multi-factor authentication",
          effectiveness: "high",
          status: "implemented"
        }
      ],
      owner: "IT Security Manager",
      lastReview: "2024-11-30",
      nextReview: "2025-05-30"
    },
    {
      id: "2",
      title: "Data Breach via Email",
      description: "Risk of PHI being transmitted via unsecured email",
      category: "technical",
      riskLevel: "medium",
      likelihood: 2,
      impact: 4,
      inherentRisk: 8,
      residualRisk: 4,
      mitigation: [
        {
          control: "Email encryption",
          effectiveness: "high",
          status: "implemented"
        },
        {
          control: "DLP policies",
          effectiveness: "medium",
          status: "in_progress"
        }
      ],
      owner: "Compliance Officer",
      lastReview: "2024-12-05",
      nextReview: "2025-06-05"
    }
  ];

  const displayControls = hipaaControls.length > 0 ? hipaaControls : mockHIPAAControls;
  const displayPHIControls = phiControls.length > 0 ? phiControls : mockPHIControls;
  const displayRiskAssessments = riskAssessments.length > 0 ? riskAssessments : mockRiskAssessments;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "implemented": return "bg-green-100 text-green-800";
      case "partial": return "bg-yellow-100 text-yellow-800";
      case "not_implemented": return "bg-red-100 text-red-800";
      case "not_applicable": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case "critical": return "bg-red-100 text-red-800";
      case "high": return "bg-orange-100 text-orange-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "low": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getAccessLevelColor = (level: string) => {
    switch (level) {
      case "restricted": return "bg-red-100 text-red-800";
      case "confidential": return "bg-orange-100 text-orange-800";
      case "internal": return "bg-yellow-100 text-yellow-800";
      case "public": return "bg-green-100 text-green-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const calculateOverallCompliance = () => {
    if (displayControls.length === 0) return 0;
    return Math.round(
      displayControls.reduce((acc, control) => acc + control.complianceScore, 0) / 
      displayControls.length
    );
  };

  const calculateRiskScore = () => {
    if (displayRiskAssessments.length === 0) return 0;
    const totalRisk = displayRiskAssessments.reduce((acc, risk) => acc + risk.residualRisk, 0);
    const maxRisk = displayRiskAssessments.length * 25; // Max risk is 5x5=25 per assessment
    return Math.round((1 - (totalRisk / maxRisk)) * 100);
  };

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">HIPAA Compliance</h3>
          <p className="text-gray-600 dark:text-gray-300">Healthcare data protection and privacy compliance management</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Compliance Report
          </Button>
          <Button variant="outline">
            <BarChart3 className="h-4 w-4 mr-2" />
            Risk Dashboard
          </Button>
          <Button>
            <RefreshCw className="h-4 w-4 mr-2" />
            Run Assessment
          </Button>
        </div>
      </div>

      {/* Compliance Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Overall Compliance</p>
                <p className="text-2xl font-bold text-green-600">{calculateOverallCompliance()}%</p>
              </div>
              <Shield className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Risk Score</p>
                <p className="text-2xl font-bold text-blue-600">{calculateRiskScore()}%</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Controls Implemented</p>
                <p className="text-2xl font-bold text-purple-600">
                  {displayControls.filter(c => c.implementationStatus === 'implemented').length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending Reviews</p>
                <p className="text-2xl font-bold text-orange-600">
                  {displayControls.filter(c => new Date(c.nextReview) < new Date(Date.now() + 30*24*60*60*1000)).length}
                </p>
              </div>
              <Clock className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* HIPAA Compliance Alert */}
      <Alert className="border-blue-200 bg-blue-50">
        <Shield className="h-4 w-4 text-blue-600" />
        <AlertTitle className="text-blue-800">HIPAA Compliance Status</AlertTitle>
        <AlertDescription className="text-blue-700">
          Your organization maintains {calculateOverallCompliance()}% HIPAA compliance with {displayControls.filter(c => c.implementationStatus === 'implemented').length} controls implemented. 
          Regular assessments ensure continued protection of protected health information (PHI).
        </AlertDescription>
      </Alert>

      {/* HIPAA Management Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="safeguards">Safeguards</TabsTrigger>
          <TabsTrigger value="phi_controls">PHI Controls</TabsTrigger>
          <TabsTrigger value="risk_assessment">Risk Assessment</TabsTrigger>
          <TabsTrigger value="breach_management">Breach Management</TabsTrigger>
        </TabsList>

        {/* HIPAA Safeguards */}
        <TabsContent value="safeguards" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {controlsLoading ? (
              <div className="col-span-2 text-center py-8">Loading HIPAA controls...</div>
            ) : displayControls.length === 0 ? (
              <div className="col-span-2 text-center py-8">
                <Shield className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium mb-2">No HIPAA controls configured</h3>
                <p className="text-gray-500 mb-4">Set up HIPAA safeguards to ensure compliance</p>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Control
                </Button>
              </div>
            ) : (
              displayControls.map((control) => (
                <Card key={control.id} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold">{control.requirement}</h3>
                          <Badge variant="outline">{control.section}</Badge>
                          <Badge className={getStatusColor(control.implementationStatus)}>
                            {control.implementationStatus.replace('_', ' ')}
                          </Badge>
                          <Badge className={getRiskColor(control.riskLevel)}>
                            {control.riskLevel} risk
                          </Badge>
                        </div>
                        <p className="text-gray-600 mb-3">{control.description}</p>
                        
                        <div className="flex items-center gap-4 mb-4">
                          <div className="flex-1">
                            <div className="flex items-center justify-between text-sm mb-1">
                              <span>Compliance Score</span>
                              <span className="font-medium">{control.complianceScore}%</span>
                            </div>
                            <Progress value={control.complianceScore} className="h-2" />
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 text-sm mb-4">
                          <div>
                            <span className="text-gray-600">Responsible:</span>
                            <span className="ml-2 font-medium">{control.responsible}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Last Assessment:</span>
                            <span className="ml-2 font-medium">
                              {new Date(control.lastAssessment).toLocaleDateString()}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-600">Next Review:</span>
                            <span className="ml-2 font-medium">
                              {new Date(control.nextReview).toLocaleDateString()}
                            </span>
                          </div>
                          <div>
                            <span className="text-gray-600">Evidence:</span>
                            <span className="ml-2 font-medium">{control.evidenceDocuments.length} docs</span>
                          </div>
                        </div>
                        
                        {control.remediation && (
                          <div className="mt-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
                            <h4 className="font-medium text-yellow-800 mb-2">Remediation Required</h4>
                            <p className="text-sm text-yellow-700">{control.remediation.plan}</p>
                            <div className="flex items-center gap-4 mt-2 text-sm">
                              <span>Target: {new Date(control.remediation.targetDate).toLocaleDateString()}</span>
                              <Badge className={getStatusColor(control.remediation.status)}>
                                {control.remediation.status.replace('_', ' ')}
                              </Badge>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button 
                        size="sm"
                        onClick={() => {
                          setSelectedControl(control);
                          setShowControlDialog(true);
                        }}
                      >
                        <Settings className="h-3 w-3 mr-1" />
                        Update
                      </Button>
                      <Button variant="outline" size="sm">
                        <FileText className="h-3 w-3 mr-1" />
                        Evidence
                      </Button>
                      <Button variant="outline" size="sm">
                        <Eye className="h-3 w-3 mr-1" />
                        Assess
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* PHI Access Controls */}
        <TabsContent value="phi_controls" className="space-y-4">
          <div className="space-y-4">
            {phiLoading ? (
              <div className="text-center py-8">Loading PHI controls...</div>
            ) : displayPHIControls.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Database className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No PHI controls configured</h3>
                  <p className="text-gray-500">Configure protected health information access controls</p>
                </CardContent>
              </Card>
            ) : (
              displayPHIControls.map((control) => (
                <Card key={control.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold">{control.dataType}</h3>
                          <Badge className={getAccessLevelColor(control.accessLevel)}>
                            {control.accessLevel}
                          </Badge>
                          {control.encryptionRequired && (
                            <Badge className="bg-blue-100 text-blue-800">
                              <Lock className="h-3 w-3 mr-1" />
                              Encrypted
                            </Badge>
                          )}
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                          <div>
                            <h4 className="font-medium mb-2">Access Controls</h4>
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span>Requires Approval:</span>
                                <span>{control.accessControls.requiresApproval ? "Yes" : "No"}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Business Justification:</span>
                                <span>{control.accessControls.businessJustification ? "Yes" : "No"}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Time-based Access:</span>
                                <span>{control.accessControls.timeBasedAccess ? "Yes" : "No"}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Retention Period:</span>
                                <span>{control.retentionPeriod} years</span>
                              </div>
                            </div>
                          </div>
                          
                          <div>
                            <h4 className="font-medium mb-2">Technical Safeguards</h4>
                            <div className="space-y-2 text-sm">
                              <div className="flex justify-between">
                                <span>Encryption:</span>
                                <span>{control.technicalSafeguards.encryption ? "Enabled" : "Disabled"}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Access Logging:</span>
                                <span>{control.technicalSafeguards.accessLogging ? "Enabled" : "Disabled"}</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Session Timeout:</span>
                                <span>{control.technicalSafeguards.sessionTimeout} minutes</span>
                              </div>
                              <div className="flex justify-between">
                                <span>DLP:</span>
                                <span>{control.technicalSafeguards.dataLossPrevention ? "Enabled" : "Disabled"}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <div>
                          <h4 className="font-medium mb-2">Authorized Roles</h4>
                          <div className="flex flex-wrap gap-2">
                            {control.authorizedRoles.map((role) => (
                              <Badge key={role} variant="outline">
                                {role.replace('_', ' ')}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 pt-4 border-t">
                      <Button size="sm">
                        <Settings className="h-3 w-3 mr-1" />
                        Configure
                      </Button>
                      <Button variant="outline" size="sm">
                        <UserCheck className="h-3 w-3 mr-1" />
                        Permissions
                      </Button>
                      <Button variant="outline" size="sm">
                        <Monitor className="h-3 w-3 mr-1" />
                        Audit Log
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Risk Assessment */}
        <TabsContent value="risk_assessment" className="space-y-4">
          <div className="space-y-4">
            {riskLoading ? (
              <div className="text-center py-8">Loading risk assessments...</div>
            ) : displayRiskAssessments.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No risk assessments found</h3>
                  <p className="text-gray-500 mb-4">Conduct HIPAA risk assessments to identify vulnerabilities</p>
                  <Button onClick={() => setShowRiskDialog(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Assessment
                  </Button>
                </CardContent>
              </Card>
            ) : (
              displayRiskAssessments.map((risk) => (
                <Card key={risk.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold">{risk.title}</h3>
                          <Badge className={getRiskColor(risk.riskLevel)}>
                            {risk.riskLevel} risk
                          </Badge>
                          <Badge variant="outline">{risk.category}</Badge>
                        </div>
                        <p className="text-gray-600 mb-3">{risk.description}</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                          <div className="text-center">
                            <p className="text-sm text-gray-600">Likelihood</p>
                            <p className="text-2xl font-bold text-blue-600">{risk.likelihood}/5</p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm text-gray-600">Impact</p>
                            <p className="text-2xl font-bold text-orange-600">{risk.impact}/5</p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm text-gray-600">Inherent Risk</p>
                            <p className="text-2xl font-bold text-red-600">{risk.inherentRisk}</p>
                          </div>
                          <div className="text-center">
                            <p className="text-sm text-gray-600">Residual Risk</p>
                            <p className="text-2xl font-bold text-green-600">{risk.residualRisk}</p>
                          </div>
                        </div>
                        
                        <div className="mb-4">
                          <h4 className="font-medium mb-2">Mitigation Controls</h4>
                          <div className="space-y-2">
                            {risk.mitigation.map((control, index) => (
                              <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                <span className="text-sm">{control.control}</span>
                                <div className="flex items-center gap-2">
                                  <Badge variant="outline" className="text-xs">
                                    {control.effectiveness} effectiveness
                                  </Badge>
                                  <Badge className={getStatusColor(control.status)}>
                                    {control.status}
                                  </Badge>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div>
                            <span className="text-gray-600">Owner:</span>
                            <span className="ml-2 font-medium">{risk.owner}</span>
                          </div>
                          <div>
                            <span className="text-gray-600">Last Review:</span>
                            <span className="ml-2 font-medium">
                              {new Date(risk.lastReview).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 pt-4 border-t">
                      <Button size="sm">
                        <Settings className="h-3 w-3 mr-1" />
                        Update Assessment
                      </Button>
                      <Button variant="outline" size="sm">
                        <FileShield className="h-3 w-3 mr-1" />
                        Mitigation Plan
                      </Button>
                      <Button variant="outline" size="sm">
                        <BarChart3 className="h-3 w-3 mr-1" />
                        Risk Report
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Breach Management */}
        <TabsContent value="breach_management" className="space-y-4">
          <Card>
            <CardContent className="p-8 text-center">
              <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium mb-2">Breach Management</h3>
              <p className="text-gray-500">Incident response and breach notification procedures</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Update Control Dialog */}
      <Dialog open={showControlDialog} onOpenChange={setShowControlDialog}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Update HIPAA Control</DialogTitle>
            <DialogDescription>
              {selectedControl ? `Update: ${selectedControl.requirement}` : "Update HIPAA safeguard control"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Implementation Status</Label>
                <Select defaultValue={selectedControl?.implementationStatus}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="implemented">Implemented</SelectItem>
                    <SelectItem value="partial">Partially Implemented</SelectItem>
                    <SelectItem value="not_implemented">Not Implemented</SelectItem>
                    <SelectItem value="not_applicable">Not Applicable</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Risk Level</Label>
                <Select defaultValue={selectedControl?.riskLevel}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">Low</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div>
              <Label>Assessment Notes</Label>
              <Textarea placeholder="Enter assessment findings and recommendations" rows={4} />
            </div>
            
            <div>
              <Label>Evidence Documents</Label>
              <div className="space-y-2">
                {selectedControl?.evidenceDocuments.map((doc) => (
                  <div key={doc.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <span className="text-sm">{doc.title}</span>
                    <Badge variant="outline" className="text-xs">{doc.type}</Badge>
                  </div>
                ))}
                <Button variant="outline" size="sm">
                  <Upload className="h-3 w-3 mr-1" />
                  Upload Evidence
                </Button>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Next Review Date</Label>
                <Input type="date" defaultValue={selectedControl?.nextReview} />
              </div>
              <div>
                <Label>Responsible Person</Label>
                <Select defaultValue={selectedControl?.responsible}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="cso">Chief Security Officer</SelectItem>
                    <SelectItem value="it_manager">IT Security Manager</SelectItem>
                    <SelectItem value="compliance_officer">Compliance Officer</SelectItem>
                    <SelectItem value="privacy_officer">Privacy Officer</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            {selectedControl?.remediation && (
              <div className="border rounded-lg p-4 bg-yellow-50">
                <h4 className="font-medium mb-3">Remediation Plan</h4>
                <div className="space-y-3">
                  <div>
                    <Label>Plan Description</Label>
                    <Textarea defaultValue={selectedControl.remediation.plan} rows={2} />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Target Date</Label>
                      <Input type="date" defaultValue={selectedControl.remediation.targetDate} />
                    </div>
                    <div>
                      <Label>Status</Label>
                      <Select defaultValue={selectedControl.remediation.status}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="not_started">Not Started</SelectItem>
                          <SelectItem value="in_progress">In Progress</SelectItem>
                          <SelectItem value="completed">Completed</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowControlDialog(false)}>
              Cancel
            </Button>
            <Button onClick={() => setShowControlDialog(false)}>
              Update Control
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}