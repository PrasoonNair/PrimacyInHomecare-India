import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  AlertTriangle, 
  FileText, 
  Clock, 
  Plus,
  Search,
  Filter,
  Calendar,
  Users,
  Eye,
  CheckCircle,
  XCircle,
  AlertCircle,
  Bell,
  TrendingUp,
  BarChart3,
  Shield,
  Send
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface Incident {
  id: string;
  title: string;
  description: string;
  type: "patient_safety" | "medication_error" | "equipment_failure" | "data_breach" | "staff_injury" | "other";
  severity: "low" | "medium" | "high" | "critical";
  status: "reported" | "investigating" | "resolved" | "closed" | "escalated";
  priority: "low" | "medium" | "high" | "urgent";
  reportedBy: {
    id: string;
    name: string;
    role: string;
    department: string;
  };
  reportedDate: string;
  incidentDate: string;
  location: string;
  department: string;
  peopleInvolved: Array<{
    id: string;
    name: string;
    role: string;
    involvement: "reporter" | "witness" | "affected" | "involved";
  }>;
  immediateActions: string;
  rootCause?: string;
  correctiveActions?: Array<{
    action: string;
    responsible: string;
    dueDate: string;
    status: "pending" | "in_progress" | "completed";
  }>;
  assignedTo?: string;
  investigator?: string;
  resolutionDate?: string;
  followUpRequired: boolean;
  followUpDate?: string;
  attachments?: Array<{
    id: string;
    name: string;
    type: string;
    url: string;
    uploadDate: string;
  }>;
  relatedIncidents?: string[];
  tags: string[];
  regulatoryNotification?: {
    required: boolean;
    notified: boolean;
    authority: string;
    notificationDate?: string;
  };
}

interface IncidentCategory {
  id: string;
  name: string;
  description: string;
  severity: "low" | "medium" | "high" | "critical";
  requiresImmediateNotification: boolean;
  escalationRules: Array<{
    condition: string;
    action: string;
    responsible: string;
  }>;
  requiredFields: string[];
}

export default function IncidentReporting() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("incidents");
  const [showReportDialog, setShowReportDialog] = useState(false);
  const [showInvestigateDialog, setShowInvestigateDialog] = useState(false);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterSeverity, setFilterSeverity] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch incidents
  const { data: incidents = [], isLoading: incidentsLoading } = useQuery({
    queryKey: ["/api/compliance/incidents"],
    queryFn: () => apiRequest("GET", "/api/compliance/incidents").then(res => res.json())
  });

  // Fetch incident categories
  const { data: categories = [], isLoading: categoriesLoading } = useQuery({
    queryKey: ["/api/compliance/incident-categories"],
    queryFn: () => apiRequest("GET", "/api/compliance/incident-categories").then(res => res.json())
  });

  // Report incident mutation
  const reportIncidentMutation = useMutation({
    mutationFn: (incidentData: any) =>
      apiRequest("POST", "/api/compliance/incidents", incidentData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/compliance/incidents"] });
      setShowReportDialog(false);
      toast({
        title: "Incident Reported",
        description: "Incident has been reported successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to report incident. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Update incident mutation
  const updateIncidentMutation = useMutation({
    mutationFn: ({ id, updates }: { id: string; updates: any }) =>
      apiRequest("PATCH", `/api/compliance/incidents/${id}`, updates),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/compliance/incidents"] });
      setShowInvestigateDialog(false);
      toast({
        title: "Incident Updated",
        description: "Incident has been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update incident. Please try again.",
        variant: "destructive",
      });
    }
  });

  const mockIncidents: Incident[] = [
    {
      id: "1",
      title: "Patient Fall in Room 204",
      description: "Elderly patient slipped while getting up from bed without assistance",
      type: "patient_safety",
      severity: "medium",
      status: "investigating",
      priority: "high",
      reportedBy: {
        id: "1",
        name: "Nurse Anita Desai",
        role: "Registered Nurse",
        department: "General Ward"
      },
      reportedDate: "2025-01-10T14:30:00Z",
      incidentDate: "2025-01-10T13:45:00Z",
      location: "Room 204, General Ward",
      department: "General Ward",
      peopleInvolved: [
        {
          id: "1",
          name: "Ramesh Patel",
          role: "Patient",
          involvement: "affected"
        },
        {
          id: "2",
          name: "Nurse Anita Desai",
          role: "Registered Nurse",
          involvement: "reporter"
        }
      ],
      immediateActions: "Patient assessed for injuries, no fractures found. Bed rails raised, fall risk protocol initiated.",
      assignedTo: "Dr. Priya Sharma",
      investigator: "Safety Officer",
      followUpRequired: true,
      followUpDate: "2025-01-17T09:00:00Z",
      tags: ["fall", "patient_safety", "elderly"],
      regulatoryNotification: {
        required: false,
        notified: false,
        authority: ""
      }
    },
    {
      id: "2",
      title: "Medication Dosage Error",
      description: "Wrong dosage administered to patient due to similar medication names",
      type: "medication_error",
      severity: "high",
      status: "resolved",
      priority: "urgent",
      reportedBy: {
        id: "2",
        name: "Pharmacist Raj Patel",
        role: "Clinical Pharmacist",
        department: "Pharmacy"
      },
      reportedDate: "2025-01-08T10:15:00Z",
      incidentDate: "2025-01-08T09:30:00Z",
      location: "Pharmacy",
      department: "Pharmacy",
      peopleInvolved: [
        {
          id: "3",
          name: "Sushma Krishnan",
          role: "Patient",
          involvement: "affected"
        },
        {
          id: "4",
          name: "Nurse Priya Kumar",
          role: "Registered Nurse",
          involvement: "involved"
        }
      ],
      immediateActions: "Patient monitored, physician notified, medication reconciliation performed",
      rootCause: "Similar medication packaging and naming caused confusion during dispensing",
      correctiveActions: [
        {
          action: "Implement barcode scanning for medication verification",
          responsible: "IT Manager",
          dueDate: "2025-02-15",
          status: "in_progress"
        },
        {
          action: "Provide additional training on medication safety",
          responsible: "Pharmacy Manager",
          dueDate: "2025-01-30",
          status: "completed"
        }
      ],
      resolutionDate: "2025-01-09T16:00:00Z",
      followUpRequired: true,
      followUpDate: "2025-02-08T09:00:00Z",
      tags: ["medication", "dosage", "packaging"],
      regulatoryNotification: {
        required: true,
        notified: true,
        authority: "FDA",
        notificationDate: "2025-01-08T15:00:00Z"
      }
    }
  ];

  const mockCategories: IncidentCategory[] = [
    {
      id: "1",
      name: "Patient Safety",
      description: "Incidents related to patient safety and care",
      severity: "high",
      requiresImmediateNotification: true,
      escalationRules: [
        {
          condition: "Patient injury",
          action: "Notify Chief Medical Officer",
          responsible: "Safety Officer"
        }
      ],
      requiredFields: ["location", "people_involved", "immediate_actions"]
    },
    {
      id: "2",
      name: "Medication Error",
      description: "Errors in medication administration or dispensing",
      severity: "critical",
      requiresImmediateNotification: true,
      escalationRules: [
        {
          condition: "Wrong medication given",
          action: "Immediate physician notification",
          responsible: "Charge Nurse"
        }
      ],
      requiredFields: ["medication_details", "dosage", "patient_impact"]
    }
  ];

  const displayIncidents = incidents.length > 0 ? incidents : mockIncidents;
  const displayCategories = categories.length > 0 ? categories : mockCategories;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "reported": return "bg-blue-100 text-blue-800";
      case "investigating": return "bg-yellow-100 text-yellow-800";
      case "resolved": return "bg-green-100 text-green-800";
      case "closed": return "bg-gray-100 text-gray-800";
      case "escalated": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical": return "bg-red-100 text-red-800";
      case "high": return "bg-orange-100 text-orange-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "low": return "bg-blue-100 text-blue-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "patient_safety": return <Shield className="h-4 w-4" />;
      case "medication_error": return <AlertTriangle className="h-4 w-4" />;
      case "equipment_failure": return <AlertCircle className="h-4 w-4" />;
      case "data_breach": return <Eye className="h-4 w-4" />;
      case "staff_injury": return <Users className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const calculateIncidentStats = () => {
    const total = displayIncidents.length;
    const critical = displayIncidents.filter(i => i.severity === 'critical').length;
    const resolved = displayIncidents.filter(i => i.status === 'resolved').length;
    const investigating = displayIncidents.filter(i => i.status === 'investigating').length;
    
    return { total, critical, resolved, investigating };
  };

  const stats = calculateIncidentStats();

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Incident Reporting System</h3>
          <p className="text-gray-600 dark:text-gray-300">Report, track, and manage safety incidents</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showReportDialog} onOpenChange={setShowReportDialog}>
            <DialogTrigger asChild>
              <Button className="bg-red-600 hover:bg-red-700">
                <AlertTriangle className="h-4 w-4 mr-2" />
                Report Incident
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle className="text-red-600">Report New Incident</DialogTitle>
                <DialogDescription>
                  Report a safety incident or near-miss event
                </DialogDescription>
              </DialogHeader>
              
              <Alert className="border-red-200 bg-red-50">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <AlertTitle className="text-red-800">Important</AlertTitle>
                <AlertDescription className="text-red-700">
                  Report incidents immediately to ensure patient safety and compliance
                </AlertDescription>
              </Alert>
              
              <div className="space-y-4 max-h-96 overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="incident-type">Incident Type</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select incident type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="patient_safety">Patient Safety</SelectItem>
                        <SelectItem value="medication_error">Medication Error</SelectItem>
                        <SelectItem value="equipment_failure">Equipment Failure</SelectItem>
                        <SelectItem value="data_breach">Data Breach</SelectItem>
                        <SelectItem value="staff_injury">Staff Injury</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="severity">Severity</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select severity" />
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
                  <Label htmlFor="title">Incident Title</Label>
                  <Input placeholder="Brief description of the incident" />
                </div>
                
                <div>
                  <Label htmlFor="description">Detailed Description</Label>
                  <Textarea placeholder="Provide detailed description of what happened" rows={4} />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="incident-date">Incident Date & Time</Label>
                    <Input type="datetime-local" />
                  </div>
                  <div>
                    <Label htmlFor="location">Location</Label>
                    <Input placeholder="Where did the incident occur?" />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="department">Department</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general_ward">General Ward</SelectItem>
                        <SelectItem value="icu">ICU</SelectItem>
                        <SelectItem value="emergency">Emergency</SelectItem>
                        <SelectItem value="pharmacy">Pharmacy</SelectItem>
                        <SelectItem value="laboratory">Laboratory</SelectItem>
                        <SelectItem value="radiology">Radiology</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="priority">Priority</Label>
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
                </div>
                
                <div>
                  <Label htmlFor="people-involved">People Involved</Label>
                  <Textarea placeholder="List people involved (patients, staff, visitors)" rows={2} />
                </div>
                
                <div>
                  <Label htmlFor="immediate-actions">Immediate Actions Taken</Label>
                  <Textarea placeholder="Describe immediate actions taken to address the incident" rows={3} />
                </div>
                
                <div className="space-y-3">
                  <Label>Additional Options</Label>
                  <div className="space-y-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox id="anonymous" />
                      <Label htmlFor="anonymous" className="text-sm">Submit anonymously</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="near-miss" />
                      <Label htmlFor="near-miss" className="text-sm">This was a near-miss event</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="regulatory-notification" />
                      <Label htmlFor="regulatory-notification" className="text-sm">May require regulatory notification</Label>
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowReportDialog(false)}>
                  Save Draft
                </Button>
                <Button 
                  className="bg-red-600 hover:bg-red-700"
                  onClick={() => setShowReportDialog(false)}
                >
                  <Send className="h-4 w-4 mr-2" />
                  Submit Report
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button variant="outline">
            <BarChart3 className="h-4 w-4 mr-2" />
            Analytics
          </Button>
        </div>
      </div>

      {/* Incident Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Incidents</p>
                <p className="text-2xl font-bold text-blue-600">{stats.total}</p>
              </div>
              <FileText className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Critical Incidents</p>
                <p className="text-2xl font-bold text-red-600">{stats.critical}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Under Investigation</p>
                <p className="text-2xl font-bold text-yellow-600">{stats.investigating}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Resolved</p>
                <p className="text-2xl font-bold text-green-600">{stats.resolved}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Incident Management Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="incidents">All Incidents</TabsTrigger>
          <TabsTrigger value="investigation">Investigation</TabsTrigger>
          <TabsTrigger value="analytics">Reports & Analytics</TabsTrigger>
        </TabsList>

        {/* All Incidents */}
        <TabsContent value="incidents" className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input 
                placeholder="Search incidents..." 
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
                <SelectItem value="reported">Reported</SelectItem>
                <SelectItem value="investigating">Investigating</SelectItem>
                <SelectItem value="resolved">Resolved</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
                <SelectItem value="escalated">Escalated</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterSeverity} onValueChange={setFilterSeverity}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Severity</SelectItem>
                <SelectItem value="critical">Critical</SelectItem>
                <SelectItem value="high">High</SelectItem>
                <SelectItem value="medium">Medium</SelectItem>
                <SelectItem value="low">Low</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-4">
            {incidentsLoading ? (
              <div className="text-center py-8">Loading incidents...</div>
            ) : displayIncidents.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <AlertTriangle className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No incidents reported</h3>
                  <p className="text-gray-500 mb-4">Safety incidents will appear here when reported</p>
                  <Button onClick={() => setShowReportDialog(true)} className="bg-red-600 hover:bg-red-700">
                    <AlertTriangle className="h-4 w-4 mr-2" />
                    Report First Incident
                  </Button>
                </CardContent>
              </Card>
            ) : (
              displayIncidents.map((incident) => (
                <Card key={incident.id} className="cursor-pointer hover:shadow-md transition-shadow">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="flex items-center gap-2">
                          {getTypeIcon(incident.type)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h3 className="text-lg font-semibold">{incident.title}</h3>
                            <Badge className={getStatusColor(incident.status)}>
                              {incident.status}
                            </Badge>
                            <Badge className={getSeverityColor(incident.severity)}>
                              {incident.severity}
                            </Badge>
                            {incident.regulatoryNotification?.required && (
                              <Badge variant="outline" className="border-purple-200 text-purple-800">
                                Regulatory
                              </Badge>
                            )}
                          </div>
                          <p className="text-gray-700 dark:text-gray-300 mb-3">{incident.description}</p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600 mb-4">
                            <div>
                              <strong>Reported by:</strong> {incident.reportedBy.name}
                            </div>
                            <div>
                              <strong>Date:</strong> {new Date(incident.incidentDate).toLocaleDateString()}
                            </div>
                            <div>
                              <strong>Location:</strong> {incident.location}
                            </div>
                          </div>
                          
                          <div className="mb-4">
                            <h4 className="font-medium mb-2">Immediate Actions Taken</h4>
                            <p className="text-sm text-gray-600">{incident.immediateActions}</p>
                          </div>
                          
                          {incident.correctiveActions && incident.correctiveActions.length > 0 && (
                            <div className="mb-4">
                              <h4 className="font-medium mb-2">Corrective Actions</h4>
                              <div className="space-y-2">
                                {incident.correctiveActions.map((action, index) => (
                                  <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                                    <span className="text-sm">{action.action}</span>
                                    <div className="flex items-center gap-2">
                                      <Badge className={getStatusColor(action.status)}>
                                        {action.status.replace('_', ' ')}
                                      </Badge>
                                      <span className="text-xs text-gray-500">
                                        Due: {new Date(action.dueDate).toLocaleDateString()}
                                      </span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                          
                          <div className="flex flex-wrap gap-1">
                            {incident.tags.map((tag) => (
                              <Badge key={tag} variant="outline" className="text-xs">
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 pt-4 border-t">
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => {
                          setSelectedIncident(incident);
                          setShowInvestigateDialog(true);
                        }}
                      >
                        <Eye className="h-3 w-3 mr-1" />
                        Investigate
                      </Button>
                      <Button variant="outline" size="sm">
                        <FileText className="h-3 w-3 mr-1" />
                        View Report
                      </Button>
                      {incident.followUpRequired && (
                        <Button variant="outline" size="sm">
                          <Calendar className="h-3 w-3 mr-1" />
                          Schedule Follow-up
                        </Button>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Investigation */}
        <TabsContent value="investigation" className="space-y-4">
          <Card>
            <CardContent className="p-8 text-center">
              <Clock className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium mb-2">Investigation Dashboard</h3>
              <p className="text-gray-500">Manage incident investigations and root cause analysis</p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Reports & Analytics */}
        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardContent className="p-8 text-center">
              <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium mb-2">Incident Analytics</h3>
              <p className="text-gray-500">Comprehensive reporting and trend analysis for incidents</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Investigation Dialog */}
      <Dialog open={showInvestigateDialog} onOpenChange={setShowInvestigateDialog}>
        <DialogContent className="sm:max-w-3xl">
          <DialogHeader>
            <DialogTitle>Incident Investigation</DialogTitle>
            <DialogDescription>
              {selectedIncident ? `Investigating: ${selectedIncident.title}` : "Conduct incident investigation"}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 max-h-96 overflow-y-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label>Investigation Status</Label>
                <Select defaultValue={selectedIncident?.status}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="investigating">Investigating</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                    <SelectItem value="escalated">Escalated</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Assigned Investigator</Label>
                <Select>
                  <SelectTrigger>
                    <SelectValue placeholder="Select investigator" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="safety_officer">Safety Officer</SelectItem>
                    <SelectItem value="quality_manager">Quality Manager</SelectItem>
                    <SelectItem value="risk_manager">Risk Manager</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            
            <div>
              <Label>Root Cause Analysis</Label>
              <Textarea placeholder="Identify the root cause of the incident" rows={4} />
            </div>
            
            <div>
              <Label>Corrective Actions</Label>
              <div className="space-y-3">
                <div className="border rounded-lg p-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <Input placeholder="Corrective action" />
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Responsible person" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="nursing_manager">Nursing Manager</SelectItem>
                        <SelectItem value="pharmacy_manager">Pharmacy Manager</SelectItem>
                        <SelectItem value="it_manager">IT Manager</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-3">
                    <Input type="date" />
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <Button variant="outline" size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Action
                </Button>
              </div>
            </div>
            
            <div>
              <Label>Investigation Notes</Label>
              <Textarea placeholder="Add detailed investigation notes" rows={4} />
            </div>
            
            <div className="space-y-3">
              <Label>Follow-up Requirements</Label>
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Checkbox id="follow-up-required" defaultChecked={selectedIncident?.followUpRequired} />
                  <Label htmlFor="follow-up-required" className="text-sm">Follow-up required</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="regulatory-update" />
                  <Label htmlFor="regulatory-update" className="text-sm">Update regulatory authorities</Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox id="policy-review" />
                  <Label htmlFor="policy-review" className="text-sm">Review related policies</Label>
                </div>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowInvestigateDialog(false)}>
              Save Progress
            </Button>
            <Button onClick={() => setShowInvestigateDialog(false)}>
              Complete Investigation
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}