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
  Eye, 
  EyeOff, 
  Shield, 
  Lock, 
  Trash2, 
  Download, 
  Share2,
  UserX,
  Clock,
  Database,
  Settings,
  FileText,
  AlertTriangle,
  CheckCircle,
  Plus,
  Search,
  Filter,
  Calendar,
  Users,
  Key,
  Fingerprint,
  Globe
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface DataSubject {
  id: string;
  name: string;
  email: string;
  phone?: string;
  status: "active" | "inactive" | "deleted";
  consentStatus: "given" | "withdrawn" | "pending";
  dataCategories: string[];
  retentionPeriod: number;
  lastActivity: string;
  consentDate?: string;
  withdrawalDate?: string;
  requests: Array<{
    id: string;
    type: "access" | "rectification" | "erasure" | "portability" | "restriction";
    status: "pending" | "processing" | "completed" | "rejected";
    requestDate: string;
    completionDate?: string;
    notes?: string;
  }>;
}

interface ConsentRecord {
  id: string;
  subjectId: string;
  subjectName: string;
  purpose: string;
  dataCategories: string[];
  processingBasis: "consent" | "contract" | "legal_obligation" | "vital_interests" | "public_task" | "legitimate_interests";
  consentGiven: boolean;
  consentDate?: string;
  withdrawalDate?: string;
  source: string;
  expiryDate?: string;
  isActive: boolean;
  metadata: {
    ipAddress?: string;
    userAgent?: string;
    location?: string;
    consentMethod: "explicit" | "implicit" | "opt_in" | "opt_out";
  };
}

interface DataProcessingActivity {
  id: string;
  name: string;
  description: string;
  category: "marketing" | "analytics" | "healthcare" | "financial" | "administrative";
  dataController: string;
  dataProcessor?: string;
  dataCategories: string[];
  subjectCategories: string[];
  purposes: string[];
  processingBasis: string;
  retentionPeriod: number;
  technicalMeasures: string[];
  organizationalMeasures: string[];
  transfers: Array<{
    recipient: string;
    country: string;
    safeguards: string;
  }>;
  riskLevel: "low" | "medium" | "high" | "very_high";
  lastReview: string;
  nextReview: string;
}

interface PrivacyRequest {
  id: string;
  type: "access" | "rectification" | "erasure" | "portability" | "restriction" | "objection";
  subjectId: string;
  subjectName: string;
  subjectEmail: string;
  requestDate: string;
  dueDate: string;
  status: "received" | "processing" | "completed" | "rejected" | "partially_completed";
  priority: "low" | "medium" | "high" | "urgent";
  assignedTo?: string;
  description: string;
  response?: string;
  completionDate?: string;
  documentsProvided?: Array<{
    name: string;
    type: string;
    size: number;
    downloadUrl: string;
  }>;
  verificationStatus: "pending" | "verified" | "failed";
  communicationLog: Array<{
    date: string;
    type: "email" | "phone" | "letter";
    direction: "inbound" | "outbound";
    summary: string;
  }>;
}

export default function DataPrivacyControls() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("subjects");
  const [showRequestDialog, setShowRequestDialog] = useState(false);
  const [showConsentDialog, setShowConsentDialog] = useState(false);
  const [selectedSubject, setSelectedSubject] = useState<DataSubject | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  // Fetch data subjects
  const { data: dataSubjects = [], isLoading: subjectsLoading } = useQuery({
    queryKey: ["/api/privacy/data-subjects"],
    queryFn: () => apiRequest("GET", "/api/privacy/data-subjects").then(res => res.json())
  });

  // Fetch consent records
  const { data: consentRecords = [], isLoading: consentLoading } = useQuery({
    queryKey: ["/api/privacy/consent-records"],
    queryFn: () => apiRequest("GET", "/api/privacy/consent-records").then(res => res.json())
  });

  // Fetch privacy requests
  const { data: privacyRequests = [], isLoading: requestsLoading } = useQuery({
    queryKey: ["/api/privacy/requests"],
    queryFn: () => apiRequest("GET", "/api/privacy/requests").then(res => res.json())
  });

  // Fetch processing activities
  const { data: processingActivities = [], isLoading: activitiesLoading } = useQuery({
    queryKey: ["/api/privacy/processing-activities"],
    queryFn: () => apiRequest("GET", "/api/privacy/processing-activities").then(res => res.json())
  });

  // Create privacy request mutation
  const createRequestMutation = useMutation({
    mutationFn: (requestData: any) =>
      apiRequest("POST", "/api/privacy/requests", requestData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/privacy/requests"] });
      setShowRequestDialog(false);
      toast({
        title: "Request Created",
        description: "Privacy request has been created successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create privacy request. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Update consent mutation
  const updateConsentMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: any }) =>
      apiRequest("PATCH", `/api/privacy/consent/${id}`, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/privacy/consent-records"] });
      setShowConsentDialog(false);
      toast({
        title: "Consent Updated",
        description: "Consent record has been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update consent record. Please try again.",
        variant: "destructive",
      });
    }
  });

  const mockDataSubjects: DataSubject[] = [
    {
      id: "1",
      name: "Ramesh Patel",
      email: "ramesh.patel@email.com",
      phone: "+91 98765 43210",
      status: "active",
      consentStatus: "given",
      dataCategories: ["medical_records", "contact_info", "billing_info"],
      retentionPeriod: 7,
      lastActivity: "2025-01-10T14:30:00Z",
      consentDate: "2024-01-15T10:00:00Z",
      requests: [
        {
          id: "1",
          type: "access",
          status: "completed",
          requestDate: "2024-12-15T09:00:00Z",
          completionDate: "2024-12-20T16:00:00Z",
          notes: "Provided medical records summary and contact information"
        }
      ]
    },
    {
      id: "2",
      name: "Sushma Krishnan",
      email: "sushma.krishnan@email.com",
      phone: "+91 87654 32109",
      status: "active",
      consentStatus: "withdrawn",
      dataCategories: ["contact_info", "appointment_history"],
      retentionPeriod: 5,
      lastActivity: "2025-01-08T11:20:00Z",
      consentDate: "2024-02-10T14:30:00Z",
      withdrawalDate: "2024-12-01T09:15:00Z",
      requests: []
    }
  ];

  const mockConsentRecords: ConsentRecord[] = [
    {
      id: "1",
      subjectId: "1",
      subjectName: "Ramesh Patel",
      purpose: "Healthcare service delivery and care coordination",
      dataCategories: ["medical_records", "contact_info", "billing_info"],
      processingBasis: "consent",
      consentGiven: true,
      consentDate: "2024-01-15T10:00:00Z",
      source: "Patient Registration Form",
      isActive: true,
      metadata: {
        ipAddress: "192.168.1.100",
        userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
        location: "Mumbai, India",
        consentMethod: "explicit"
      }
    },
    {
      id: "2",
      subjectId: "2",
      subjectName: "Sushma Krishnan",
      purpose: "Marketing communications and service updates",
      dataCategories: ["contact_info"],
      processingBasis: "consent",
      consentGiven: false,
      consentDate: "2024-02-10T14:30:00Z",
      withdrawalDate: "2024-12-01T09:15:00Z",
      source: "Email Subscription",
      isActive: false,
      metadata: {
        ipAddress: "192.168.1.105",
        userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 14_0)",
        location: "Bangalore, India",
        consentMethod: "opt_out"
      }
    }
  ];

  const mockPrivacyRequests: PrivacyRequest[] = [
    {
      id: "1",
      type: "access",
      subjectId: "1",
      subjectName: "Ramesh Patel",
      subjectEmail: "ramesh.patel@email.com",
      requestDate: "2024-12-15T09:00:00Z",
      dueDate: "2025-01-14T23:59:59Z",
      status: "completed",
      priority: "medium",
      assignedTo: "Privacy Officer",
      description: "Request for all personal data held by the organization",
      response: "Provided comprehensive data export including medical records, appointments, and contact information",
      completionDate: "2024-12-20T16:00:00Z",
      documentsProvided: [
        {
          name: "personal_data_export.pdf",
          type: "application/pdf",
          size: 2048576,
          downloadUrl: "/downloads/personal_data_export.pdf"
        }
      ],
      verificationStatus: "verified",
      communicationLog: [
        {
          date: "2024-12-15T09:15:00Z",
          type: "email",
          direction: "inbound",
          summary: "Initial request received via email"
        },
        {
          date: "2024-12-16T10:00:00Z",
          type: "email",
          direction: "outbound",
          summary: "Acknowledgment sent with estimated completion date"
        }
      ]
    },
    {
      id: "2",
      type: "erasure",
      subjectId: "2",
      subjectName: "Sushma Krishnan",
      subjectEmail: "sushma.krishnan@email.com",
      requestDate: "2025-01-10T14:30:00Z",
      dueDate: "2025-02-09T23:59:59Z",
      status: "processing",
      priority: "high",
      assignedTo: "Data Protection Team",
      description: "Request to delete all personal data as no longer receiving services",
      verificationStatus: "verified",
      communicationLog: [
        {
          date: "2025-01-10T14:45:00Z",
          type: "email",
          direction: "outbound",
          summary: "Verification request sent"
        }
      ]
    }
  ];

  const mockProcessingActivities: DataProcessingActivity[] = [
    {
      id: "1",
      name: "Patient Care Management",
      description: "Processing of patient health information for care delivery",
      category: "healthcare",
      dataController: "MyCareTeam India Pvt Ltd",
      dataCategories: ["health_data", "contact_info", "identification_data"],
      subjectCategories: ["patients", "emergency_contacts"],
      purposes: ["healthcare_delivery", "care_coordination", "medical_treatment"],
      processingBasis: "consent",
      retentionPeriod: 7,
      technicalMeasures: ["encryption", "access_controls", "audit_logging"],
      organizationalMeasures: ["staff_training", "data_protection_policies", "incident_response"],
      transfers: [],
      riskLevel: "high",
      lastReview: "2024-11-30",
      nextReview: "2025-05-30"
    }
  ];

  const displaySubjects = dataSubjects.length > 0 ? dataSubjects : mockDataSubjects;
  const displayConsent = consentRecords.length > 0 ? consentRecords : mockConsentRecords;
  const displayRequests = privacyRequests.length > 0 ? privacyRequests : mockPrivacyRequests;
  const displayActivities = processingActivities.length > 0 ? processingActivities : mockProcessingActivities;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-800";
      case "inactive": return "bg-gray-100 text-gray-800";
      case "deleted": return "bg-red-100 text-red-800";
      case "given": return "bg-green-100 text-green-800";
      case "withdrawn": return "bg-red-100 text-red-800";
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "completed": return "bg-green-100 text-green-800";
      case "processing": return "bg-blue-100 text-blue-800";
      case "rejected": return "bg-red-100 text-red-800";
      case "received": return "bg-blue-100 text-blue-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "bg-red-100 text-red-800";
      case "high": return "bg-orange-100 text-orange-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "low": return "bg-blue-100 text-blue-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getRequestTypeIcon = (type: string) => {
    switch (type) {
      case "access": return <Eye className="h-4 w-4" />;
      case "rectification": return <Settings className="h-4 w-4" />;
      case "erasure": return <Trash2 className="h-4 w-4" />;
      case "portability": return <Download className="h-4 w-4" />;
      case "restriction": return <Lock className="h-4 w-4" />;
      case "objection": return <UserX className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const calculateDaysRemaining = (dueDate: string) => {
    const due = new Date(dueDate);
    const now = new Date();
    const diffTime = due.getTime() - now.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getPrivacyStats = () => {
    return {
      totalSubjects: displaySubjects.length,
      activeConsents: displayConsent.filter(c => c.isActive).length,
      pendingRequests: displayRequests.filter(r => r.status === 'received' || r.status === 'processing').length,
      overdueRequests: displayRequests.filter(r => calculateDaysRemaining(r.dueDate) < 0).length
    };
  };

  const stats = getPrivacyStats();

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Data Privacy Controls</h3>
          <p className="text-gray-600 dark:text-gray-300">Manage data subject rights, consent, and privacy compliance</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showRequestDialog} onOpenChange={setShowRequestDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                New Request
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Create Privacy Request</DialogTitle>
                <DialogDescription>
                  Create a new data subject rights request
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Request Type</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select request type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="access">Data Access Request</SelectItem>
                      <SelectItem value="rectification">Data Rectification</SelectItem>
                      <SelectItem value="erasure">Data Erasure (Right to be Forgotten)</SelectItem>
                      <SelectItem value="portability">Data Portability</SelectItem>
                      <SelectItem value="restriction">Restriction of Processing</SelectItem>
                      <SelectItem value="objection">Object to Processing</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Data Subject</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select data subject" />
                    </SelectTrigger>
                    <SelectContent>
                      {displaySubjects.map((subject) => (
                        <SelectItem key={subject.id} value={subject.id}>
                          {subject.name} ({subject.email})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Priority</Label>
                  <Select defaultValue="medium">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Description</Label>
                  <Textarea placeholder="Describe the request details" rows={3} />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => setShowRequestDialog(false)}>
                  Create Request
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button variant="outline">
            <Shield className="h-4 w-4 mr-2" />
            Privacy Dashboard
          </Button>
        </div>
      </div>

      {/* Privacy Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Data Subjects</p>
                <p className="text-2xl font-bold text-blue-600">{stats.totalSubjects}</p>
              </div>
              <Users className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Consents</p>
                <p className="text-2xl font-bold text-green-600">{stats.activeConsents}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Pending Requests</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.pendingRequests}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Overdue Requests</p>
                <p className="text-2xl font-bold text-red-600">{stats.overdueRequests}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Data Privacy Alert */}
      {stats.overdueRequests > 0 && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertTitle className="text-red-800">Urgent: Overdue Privacy Requests</AlertTitle>
          <AlertDescription className="text-red-700">
            You have {stats.overdueRequests} overdue privacy request(s) that require immediate attention to maintain compliance.
          </AlertDescription>
        </Alert>
      )}

      {/* Privacy Management Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="subjects">Data Subjects</TabsTrigger>
          <TabsTrigger value="requests">Privacy Requests</TabsTrigger>
          <TabsTrigger value="consent">Consent Management</TabsTrigger>
          <TabsTrigger value="processing">Processing Activities</TabsTrigger>
        </TabsList>

        {/* Data Subjects */}
        <TabsContent value="subjects" className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input 
                placeholder="Search data subjects..." 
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
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="inactive">Inactive</SelectItem>
                <SelectItem value="deleted">Deleted</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-4">
            {subjectsLoading ? (
              <div className="text-center py-8">Loading data subjects...</div>
            ) : displaySubjects.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Users className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No data subjects found</h3>
                  <p className="text-gray-500">Data subjects will appear here when they interact with the system</p>
                </CardContent>
              </Card>
            ) : (
              displaySubjects.map((subject) => (
                <Card key={subject.id} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold">{subject.name}</h3>
                          <Badge className={getStatusColor(subject.status)}>
                            {subject.status}
                          </Badge>
                          <Badge className={getStatusColor(subject.consentStatus)}>
                            Consent: {subject.consentStatus}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600 mb-4">
                          <div>
                            <strong>Email:</strong> {subject.email}
                          </div>
                          {subject.phone && (
                            <div>
                              <strong>Phone:</strong> {subject.phone}
                            </div>
                          )}
                          <div>
                            <strong>Retention:</strong> {subject.retentionPeriod} years
                          </div>
                        </div>
                        
                        <div className="mb-4">
                          <h4 className="font-medium mb-2">Data Categories</h4>
                          <div className="flex flex-wrap gap-2">
                            {subject.dataCategories.map((category) => (
                              <Badge key={category} variant="outline">
                                {category.replace('_', ' ')}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        
                        {subject.requests.length > 0 && (
                          <div className="mb-4">
                            <h4 className="font-medium mb-2">Recent Requests</h4>
                            <div className="space-y-2">
                              {subject.requests.slice(0, 3).map((request) => (
                                <div key={request.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                  <div className="flex items-center gap-2">
                                    {getRequestTypeIcon(request.type)}
                                    <span className="text-sm capitalize">{request.type}</span>
                                  </div>
                                  <Badge className={getStatusColor(request.status)}>
                                    {request.status}
                                  </Badge>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        <div className="text-sm text-gray-500">
                          Last Activity: {new Date(subject.lastActivity).toLocaleDateString()}
                          {subject.consentDate && (
                            <span> | Consent Given: {new Date(subject.consentDate).toLocaleDateString()}</span>
                          )}
                          {subject.withdrawalDate && (
                            <span> | Withdrawn: {new Date(subject.withdrawalDate).toLocaleDateString()}</span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 pt-4 border-t">
                      <Button size="sm">
                        <Eye className="h-3 w-3 mr-1" />
                        View Profile
                      </Button>
                      <Button variant="outline" size="sm">
                        <Download className="h-3 w-3 mr-1" />
                        Export Data
                      </Button>
                      <Button variant="outline" size="sm">
                        <Settings className="h-3 w-3 mr-1" />
                        Manage Consent
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Privacy Requests */}
        <TabsContent value="requests" className="space-y-4">
          <div className="space-y-4">
            {requestsLoading ? (
              <div className="text-center py-8">Loading privacy requests...</div>
            ) : displayRequests.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No privacy requests</h3>
                  <p className="text-gray-500 mb-4">Data subject rights requests will appear here</p>
                  <Button onClick={() => setShowRequestDialog(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Request
                  </Button>
                </CardContent>
              </Card>
            ) : (
              displayRequests.map((request) => (
                <Card key={request.id} className={`${calculateDaysRemaining(request.dueDate) < 0 ? 'border-red-200 bg-red-50' : ''}`}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {getRequestTypeIcon(request.type)}
                          <h3 className="text-lg font-semibold capitalize">{request.type} Request</h3>
                          <Badge className={getStatusColor(request.status)}>
                            {request.status.replace('_', ' ')}
                          </Badge>
                          <Badge className={getPriorityColor(request.priority)}>
                            {request.priority}
                          </Badge>
                          {calculateDaysRemaining(request.dueDate) < 0 && (
                            <Badge className="bg-red-100 text-red-800">Overdue</Badge>
                          )}
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600 mb-4">
                          <div>
                            <strong>Subject:</strong> {request.subjectName}
                          </div>
                          <div>
                            <strong>Email:</strong> {request.subjectEmail}
                          </div>
                          <div>
                            <strong>Due Date:</strong> {new Date(request.dueDate).toLocaleDateString()}
                            {calculateDaysRemaining(request.dueDate) >= 0 ? (
                              <span className="text-blue-600 ml-1">({calculateDaysRemaining(request.dueDate)} days left)</span>
                            ) : (
                              <span className="text-red-600 ml-1">({Math.abs(calculateDaysRemaining(request.dueDate))} days overdue)</span>
                            )}
                          </div>
                        </div>
                        
                        <p className="text-gray-700 mb-4">{request.description}</p>
                        
                        {request.response && (
                          <div className="mb-4 p-3 bg-green-50 border border-green-200 rounded-lg">
                            <h4 className="font-medium text-green-800 mb-2">Response</h4>
                            <p className="text-sm text-green-700">{request.response}</p>
                          </div>
                        )}
                        
                        {request.documentsProvided && request.documentsProvided.length > 0 && (
                          <div className="mb-4">
                            <h4 className="font-medium mb-2">Documents Provided</h4>
                            <div className="space-y-2">
                              {request.documentsProvided.map((doc, index) => (
                                <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                  <span className="text-sm">{doc.name} ({(doc.size / 1024 / 1024).toFixed(2)} MB)</span>
                                  <Button variant="ghost" size="sm">
                                    <Download className="h-3 w-3" />
                                  </Button>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        <div className="text-sm text-gray-500">
                          Request Date: {new Date(request.requestDate).toLocaleDateString()}
                          {request.assignedTo && <span> | Assigned to: {request.assignedTo}</span>}
                          {request.completionDate && (
                            <span> | Completed: {new Date(request.completionDate).toLocaleDateString()}</span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 pt-4 border-t">
                      <Button size="sm">
                        <Settings className="h-3 w-3 mr-1" />
                        Process
                      </Button>
                      <Button variant="outline" size="sm">
                        <FileText className="h-3 w-3 mr-1" />
                        View Details
                      </Button>
                      {request.status === 'completed' && (
                        <Button variant="outline" size="sm">
                          <Download className="h-3 w-3 mr-1" />
                          Download Response
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Consent Management */}
        <TabsContent value="consent" className="space-y-4">
          <div className="space-y-4">
            {consentLoading ? (
              <div className="text-center py-8">Loading consent records...</div>
            ) : displayConsent.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <CheckCircle className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No consent records</h3>
                  <p className="text-gray-500">Consent records will appear here when collected</p>
                </CardContent>
              </Card>
            ) : (
              displayConsent.map((consent) => (
                <Card key={consent.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold">{consent.subjectName}</h3>
                          <Badge className={consent.consentGiven ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                            {consent.consentGiven ? 'Consent Given' : 'Consent Withdrawn'}
                          </Badge>
                          <Badge className={consent.isActive ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}>
                            {consent.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                        
                        <p className="text-gray-600 mb-3">{consent.purpose}</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div>
                            <h4 className="font-medium mb-2">Data Categories</h4>
                            <div className="flex flex-wrap gap-1">
                              {consent.dataCategories.map((category) => (
                                <Badge key={category} variant="outline" className="text-xs">
                                  {category.replace('_', ' ')}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <div>
                            <h4 className="font-medium mb-2">Processing Basis</h4>
                            <Badge variant="outline">{consent.processingBasis.replace('_', ' ')}</Badge>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600 mb-4">
                          <div>
                            <strong>Source:</strong> {consent.source}
                          </div>
                          <div>
                            <strong>Method:</strong> {consent.metadata.consentMethod.replace('_', ' ')}
                          </div>
                          <div>
                            <strong>Location:</strong> {consent.metadata.location}
                          </div>
                        </div>
                        
                        <div className="text-sm text-gray-500">
                          {consent.consentDate && (
                            <span>Consent Date: {new Date(consent.consentDate).toLocaleDateString()}</span>
                          )}
                          {consent.withdrawalDate && (
                            <span> | Withdrawn: {new Date(consent.withdrawalDate).toLocaleDateString()}</span>
                          )}
                          {consent.expiryDate && (
                            <span> | Expires: {new Date(consent.expiryDate).toLocaleDateString()}</span>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 pt-4 border-t">
                      <Button size="sm">
                        <Settings className="h-3 w-3 mr-1" />
                        Update Consent
                      </Button>
                      <Button variant="outline" size="sm">
                        <FileText className="h-3 w-3 mr-1" />
                        View Record
                      </Button>
                      <Button variant="outline" size="sm">
                        <Download className="h-3 w-3 mr-1" />
                        Export Proof
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Processing Activities */}
        <TabsContent value="processing" className="space-y-4">
          <div className="space-y-4">
            {activitiesLoading ? (
              <div className="text-center py-8">Loading processing activities...</div>
            ) : displayActivities.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Database className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No processing activities</h3>
                  <p className="text-gray-500">Data processing activities will appear here</p>
                </CardContent>
              </Card>
            ) : (
              displayActivities.map((activity) => (
                <Card key={activity.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h3 className="text-lg font-semibold">{activity.name}</h3>
                          <Badge variant="outline">{activity.category}</Badge>
                          <Badge className={getRiskColor(activity.riskLevel)}>
                            {activity.riskLevel.replace('_', ' ')} risk
                          </Badge>
                        </div>
                        
                        <p className="text-gray-600 mb-4">{activity.description}</p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                          <div>
                            <h4 className="font-medium mb-2">Data Categories</h4>
                            <div className="flex flex-wrap gap-1">
                              {activity.dataCategories.map((category) => (
                                <Badge key={category} variant="outline" className="text-xs">
                                  {category.replace('_', ' ')}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <div>
                            <h4 className="font-medium mb-2">Purposes</h4>
                            <div className="flex flex-wrap gap-1">
                              {activity.purposes.map((purpose) => (
                                <Badge key={purpose} variant="outline" className="text-xs">
                                  {purpose.replace('_', ' ')}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                          <div>
                            <strong>Controller:</strong> {activity.dataController}
                          </div>
                          <div>
                            <strong>Retention:</strong> {activity.retentionPeriod} years
                          </div>
                          <div>
                            <strong>Legal Basis:</strong> {activity.processingBasis.replace('_', ' ')}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 pt-4 border-t">
                      <Button size="sm">
                        <Settings className="h-3 w-3 mr-1" />
                        Update Activity
                      </Button>
                      <Button variant="outline" size="sm">
                        <Shield className="h-3 w-3 mr-1" />
                        Risk Assessment
                      </Button>
                      <Button variant="outline" size="sm">
                        <FileText className="h-3 w-3 mr-1" />
                        ROPA Entry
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