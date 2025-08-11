import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { 
  FileText, 
  Search, 
  Filter, 
  Calendar, 
  User, 
  Activity, 
  Eye, 
  Download,
  Shield,
  Lock,
  AlertTriangle,
  Clock,
  Database,
  Settings,
  UserX,
  Plus,
  Minus,
  Edit,
  Trash2,
  RefreshCw,
  BarChart3
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface AuditLogEntry {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  userRole: string;
  action: string;
  actionType: "create" | "read" | "update" | "delete" | "login" | "logout" | "access" | "export" | "import";
  resourceType: "patient" | "user" | "document" | "care_plan" | "medication" | "appointment" | "system" | "configuration";
  resourceId?: string;
  resourceName?: string;
  description: string;
  ipAddress: string;
  userAgent: string;
  location?: string;
  sessionId: string;
  success: boolean;
  errorMessage?: string;
  changes?: Array<{
    field: string;
    oldValue: any;
    newValue: any;
  }>;
  severity: "low" | "medium" | "high" | "critical";
  category: "security" | "data_access" | "configuration" | "compliance" | "system";
  metadata?: Record<string, any>;
  relatedEntries?: string[];
}

interface AuditFilter {
  dateRange: {
    start: string;
    end: string;
  };
  userId?: string;
  actionType?: string;
  resourceType?: string;
  severity?: string;
  category?: string;
  success?: boolean;
}

interface DataAccessLog {
  id: string;
  timestamp: string;
  userId: string;
  userName: string;
  patientId: string;
  patientName: string;
  dataType: "medical_record" | "care_plan" | "medication" | "appointment" | "document" | "demographics";
  accessType: "view" | "edit" | "create" | "delete" | "export";
  purpose: string;
  duration: number; // in minutes
  ipAddress: string;
  justification?: string;
  approved: boolean;
  approvedBy?: string;
}

export default function AuditTrail() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("all_activities");
  const [showFilterDialog, setShowFilterDialog] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  const [selectedEntry, setSelectedEntry] = useState<AuditLogEntry | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [dateFilter, setDateFilter] = useState("today");
  const [actionFilter, setActionFilter] = useState("all");
  const [severityFilter, setSeverityFilter] = useState("all");

  // Fetch audit logs
  const { data: auditLogs = [], isLoading: logsLoading } = useQuery({
    queryKey: ["/api/compliance/audit-logs"],
    queryFn: () => apiRequest("GET", "/api/compliance/audit-logs").then(res => res.json())
  });

  // Fetch data access logs
  const { data: dataAccessLogs = [], isLoading: accessLogsLoading } = useQuery({
    queryKey: ["/api/compliance/data-access-logs"],
    queryFn: () => apiRequest("GET", "/api/compliance/data-access-logs").then(res => res.json())
  });

  // Export audit logs mutation
  const exportLogsMutation = useMutation({
    mutationFn: (filters: any) =>
      apiRequest("POST", "/api/compliance/audit-logs/export", filters),
    onSuccess: () => {
      toast({
        title: "Export Started",
        description: "Audit logs export has been initiated.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to export audit logs. Please try again.",
        variant: "destructive",
      });
    }
  });

  const mockAuditLogs: AuditLogEntry[] = [
    {
      id: "1",
      timestamp: "2025-01-11T09:15:23Z",
      userId: "user_001",
      userName: "Dr. Priya Sharma",
      userRole: "General Manager",
      action: "Updated patient care plan",
      actionType: "update",
      resourceType: "care_plan",
      resourceId: "cp_123",
      resourceName: "Ramesh Patel Care Plan",
      description: "Modified medication dosage in care plan",
      ipAddress: "192.168.1.100",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36",
      location: "Mumbai, India",
      sessionId: "sess_abc123",
      success: true,
      changes: [
        {
          field: "medication_dosage",
          oldValue: "10mg",
          newValue: "15mg"
        },
        {
          field: "frequency",
          oldValue: "twice daily",
          newValue: "three times daily"
        }
      ],
      severity: "medium",
      category: "data_access",
      metadata: {
        clientId: "client_001",
        department: "Clinical Care"
      }
    },
    {
      id: "2",
      timestamp: "2025-01-11T08:45:12Z",
      userId: "user_002",
      userName: "Nurse Anita Desai",
      userRole: "Care Team Member",
      action: "Accessed patient medical record",
      actionType: "read",
      resourceType: "patient",
      resourceId: "patient_456",
      resourceName: "Sushma Krishnan",
      description: "Viewed patient medical history for care assessment",
      ipAddress: "192.168.1.102",
      userAgent: "Mozilla/5.0 (iPad; CPU OS 14_0 like Mac OS X)",
      location: "Mumbai, India",
      sessionId: "sess_def456",
      success: true,
      severity: "low",
      category: "data_access",
      metadata: {
        accessDuration: "15 minutes",
        purpose: "Care assessment"
      }
    },
    {
      id: "3",
      timestamp: "2025-01-11T07:30:45Z",
      userId: "user_003",
      userName: "Admin Rajesh",
      userRole: "Administrator",
      action: "Failed login attempt",
      actionType: "login",
      resourceType: "system",
      description: "Failed authentication attempt - incorrect password",
      ipAddress: "203.45.67.89",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)",
      location: "Unknown",
      sessionId: "",
      success: false,
      errorMessage: "Invalid credentials",
      severity: "high",
      category: "security",
      metadata: {
        attemptCount: 3,
        lockoutTriggered: false
      }
    },
    {
      id: "4",
      timestamp: "2025-01-11T06:20:15Z",
      userId: "user_004",
      userName: "IT Support",
      userRole: "Administrator",
      action: "Modified system configuration",
      actionType: "update",
      resourceType: "configuration",
      resourceId: "config_security",
      resourceName: "Security Settings",
      description: "Updated password policy requirements",
      ipAddress: "192.168.1.10",
      userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
      location: "Mumbai, India",
      sessionId: "sess_ghi789",
      success: true,
      changes: [
        {
          field: "minimum_password_length",
          oldValue: 8,
          newValue: 12
        },
        {
          field: "require_special_characters",
          oldValue: false,
          newValue: true
        }
      ],
      severity: "high",
      category: "configuration",
      metadata: {
        configSection: "authentication",
        approvedBy: "CTO"
      }
    }
  ];

  const mockDataAccessLogs: DataAccessLog[] = [
    {
      id: "1",
      timestamp: "2025-01-11T09:15:23Z",
      userId: "user_001",
      userName: "Dr. Priya Sharma",
      patientId: "patient_123",
      patientName: "Ramesh Patel",
      dataType: "medical_record",
      accessType: "view",
      purpose: "Care plan review",
      duration: 25,
      ipAddress: "192.168.1.100",
      justification: "Regular care plan assessment and medication review",
      approved: true,
      approvedBy: "Auto-approved for assigned patient"
    },
    {
      id: "2",
      timestamp: "2025-01-11T08:30:45Z",
      userId: "user_002",
      userName: "Nurse Anita Desai",
      patientId: "patient_456",
      patientName: "Sushma Krishnan",
      dataType: "medication",
      accessType: "edit",
      purpose: "Medication administration",
      duration: 10,
      ipAddress: "192.168.1.102",
      justification: "Updating medication administration record",
      approved: true,
      approvedBy: "Care Team Lead"
    }
  ];

  const displayAuditLogs = auditLogs.length > 0 ? auditLogs : mockAuditLogs;
  const displayDataAccessLogs = dataAccessLogs.length > 0 ? dataAccessLogs : mockDataAccessLogs;

  const getActionColor = (actionType: string) => {
    switch (actionType) {
      case "create": return "bg-green-100 text-green-800";
      case "read": return "bg-blue-100 text-blue-800";
      case "update": return "bg-yellow-100 text-yellow-800";
      case "delete": return "bg-red-100 text-red-800";
      case "login": return "bg-purple-100 text-purple-800";
      case "logout": return "bg-gray-100 text-gray-800";
      case "access": return "bg-indigo-100 text-indigo-800";
      case "export": return "bg-orange-100 text-orange-800";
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

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "security": return <Shield className="h-4 w-4" />;
      case "data_access": return <Database className="h-4 w-4" />;
      case "configuration": return <Settings className="h-4 w-4" />;
      case "compliance": return <FileText className="h-4 w-4" />;
      case "system": return <Activity className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const getActionIcon = (actionType: string) => {
    switch (actionType) {
      case "create": return <Plus className="h-4 w-4" />;
      case "read": return <Eye className="h-4 w-4" />;
      case "update": return <Edit className="h-4 w-4" />;
      case "delete": return <Trash2 className="h-4 w-4" />;
      case "login": return <User className="h-4 w-4" />;
      case "logout": return <UserX className="h-4 w-4" />;
      case "access": return <Lock className="h-4 w-4" />;
      case "export": return <Download className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return {
      date: date.toLocaleDateString(),
      time: date.toLocaleTimeString()
    };
  };

  const calculateAuditStats = () => {
    const total = displayAuditLogs.length;
    const security = displayAuditLogs.filter(log => log.category === 'security').length;
    const failed = displayAuditLogs.filter(log => !log.success).length;
    const critical = displayAuditLogs.filter(log => log.severity === 'critical').length;
    
    return { total, security, failed, critical };
  };

  const stats = calculateAuditStats();

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Audit Trail</h3>
          <p className="text-gray-600 dark:text-gray-300">Complete audit log of all system activities and data access</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showFilterDialog} onOpenChange={setShowFilterDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Filter className="h-4 w-4 mr-2" />
                Advanced Filter
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Filter Audit Logs</DialogTitle>
                <DialogDescription>
                  Apply advanced filters to audit trail data
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Start Date</Label>
                    <Input type="date" />
                  </div>
                  <div>
                    <Label>End Date</Label>
                    <Input type="date" />
                  </div>
                </div>
                
                <div>
                  <Label>User</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="All users" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Users</SelectItem>
                      <SelectItem value="dr_priya">Dr. Priya Sharma</SelectItem>
                      <SelectItem value="nurse_anita">Nurse Anita Desai</SelectItem>
                      <SelectItem value="admin_rajesh">Admin Rajesh</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Resource Type</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="All resources" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Resources</SelectItem>
                      <SelectItem value="patient">Patient</SelectItem>
                      <SelectItem value="care_plan">Care Plan</SelectItem>
                      <SelectItem value="document">Document</SelectItem>
                      <SelectItem value="medication">Medication</SelectItem>
                      <SelectItem value="system">System</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>IP Address</Label>
                  <Input placeholder="e.g., 192.168.1.100" />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => setShowFilterDialog(false)}>
                  Apply Filters
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button 
            variant="outline"
            onClick={() => exportLogsMutation.mutate({})}
            disabled={exportLogsMutation.isPending}
          >
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="outline">
            <BarChart3 className="h-4 w-4 mr-2" />
            Analytics
          </Button>
        </div>
      </div>

      {/* Audit Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Activities</p>
                <p className="text-2xl font-bold text-blue-600">{stats.total}</p>
              </div>
              <Activity className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Security Events</p>
                <p className="text-2xl font-bold text-purple-600">{stats.security}</p>
              </div>
              <Shield className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Failed Actions</p>
                <p className="text-2xl font-bold text-red-600">{stats.failed}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Critical Events</p>
                <p className="text-2xl font-bold text-orange-600">{stats.critical}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Audit Trail Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="all_activities">All Activities</TabsTrigger>
          <TabsTrigger value="data_access">Data Access</TabsTrigger>
          <TabsTrigger value="security_events">Security Events</TabsTrigger>
          <TabsTrigger value="system_changes">System Changes</TabsTrigger>
        </TabsList>

        {/* All Activities */}
        <TabsContent value="all_activities" className="space-y-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input 
                placeholder="Search audit logs..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={dateFilter} onValueChange={setDateFilter}>
              <SelectTrigger className="w-40">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="yesterday">Yesterday</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="custom">Custom Range</SelectItem>
              </SelectContent>
            </Select>
            <Select value={actionFilter} onValueChange={setActionFilter}>
              <SelectTrigger className="w-32">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Actions</SelectItem>
                <SelectItem value="create">Create</SelectItem>
                <SelectItem value="read">Read</SelectItem>
                <SelectItem value="update">Update</SelectItem>
                <SelectItem value="delete">Delete</SelectItem>
                <SelectItem value="login">Login</SelectItem>
                <SelectItem value="access">Access</SelectItem>
              </SelectContent>
            </Select>
            <Select value={severityFilter} onValueChange={setSeverityFilter}>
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

          <div className="space-y-2">
            {logsLoading ? (
              <div className="text-center py-8">Loading audit logs...</div>
            ) : displayAuditLogs.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No audit logs found</h3>
                  <p className="text-gray-500">System activities will appear here</p>
                </CardContent>
              </Card>
            ) : (
              displayAuditLogs.map((log) => (
                <Card 
                  key={log.id} 
                  className={`cursor-pointer hover:shadow-sm transition-shadow ${!log.success ? 'border-red-200 bg-red-50' : ''}`}
                  onClick={() => {
                    setSelectedEntry(log);
                    setShowDetailDialog(true);
                  }}
                >
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        <div className="flex items-center gap-2">
                          {getCategoryIcon(log.category)}
                          {getActionIcon(log.actionType)}
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-medium">{log.action}</h4>
                            <Badge className={getActionColor(log.actionType)}>
                              {log.actionType}
                            </Badge>
                            <Badge className={getSeverityColor(log.severity)}>
                              {log.severity}
                            </Badge>
                            {!log.success && (
                              <Badge className="bg-red-100 text-red-800">Failed</Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{log.description}</p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-xs text-gray-500">
                            <div className="flex items-center gap-1">
                              <User className="h-3 w-3" />
                              <span>{log.userName} ({log.userRole})</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              <span>{formatTimestamp(log.timestamp).time}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              <span>{formatTimestamp(log.timestamp).date}</span>
                            </div>
                            <div>
                              <span>IP: {log.ipAddress}</span>
                            </div>
                          </div>
                          
                          {log.resourceName && (
                            <div className="mt-2">
                              <Badge variant="outline" className="text-xs">
                                {log.resourceType}: {log.resourceName}
                              </Badge>
                            </div>
                          )}
                          
                          {log.changes && log.changes.length > 0 && (
                            <div className="mt-2 text-xs text-gray-600">
                              <span className="font-medium">Changes:</span> {log.changes.length} field(s) modified
                            </div>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        <Avatar className="h-8 w-8">
                          <AvatarFallback className="text-xs">{log.userName.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <Button variant="ghost" size="sm">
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

        {/* Data Access Logs */}
        <TabsContent value="data_access" className="space-y-4">
          <div className="space-y-4">
            {accessLogsLoading ? (
              <div className="text-center py-8">Loading data access logs...</div>
            ) : displayDataAccessLogs.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Database className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No data access logs</h3>
                  <p className="text-gray-500">Patient data access will be tracked here</p>
                </CardContent>
              </Card>
            ) : (
              displayDataAccessLogs.map((log) => (
                <Card key={log.id}>
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-medium">{log.userName} accessed {log.dataType}</h4>
                          <Badge className={getActionColor(log.accessType)}>
                            {log.accessType}
                          </Badge>
                          {log.approved ? (
                            <Badge className="bg-green-100 text-green-800">Approved</Badge>
                          ) : (
                            <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
                          )}
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600 mb-3">
                          <div>
                            <strong>Patient:</strong> {log.patientName}
                          </div>
                          <div>
                            <strong>Purpose:</strong> {log.purpose}
                          </div>
                          <div>
                            <strong>Duration:</strong> {log.duration} minutes
                          </div>
                        </div>
                        
                        {log.justification && (
                          <div className="mb-3">
                            <p className="text-sm text-gray-600">
                              <strong>Justification:</strong> {log.justification}
                            </p>
                          </div>
                        )}
                        
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <span>{formatTimestamp(log.timestamp).date} at {formatTimestamp(log.timestamp).time}</span>
                          <span>IP: {log.ipAddress}</span>
                          {log.approvedBy && <span>Approved by: {log.approvedBy}</span>}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Security Events */}
        <TabsContent value="security_events" className="space-y-4">
          <div className="space-y-4">
            {displayAuditLogs.filter(log => log.category === 'security').map((log) => (
              <Card key={log.id} className="border-red-200">
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <Shield className="h-5 w-5 text-red-500 mt-1" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-medium text-red-800">{log.action}</h4>
                        <Badge className={getSeverityColor(log.severity)}>
                          {log.severity}
                        </Badge>
                        {!log.success && (
                          <Badge className="bg-red-100 text-red-800">Failed</Badge>
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{log.description}</p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-gray-500">
                        <span>User: {log.userName}</span>
                        <span>IP: {log.ipAddress}</span>
                        <span>{formatTimestamp(log.timestamp).date} {formatTimestamp(log.timestamp).time}</span>
                      </div>
                      
                      {log.errorMessage && (
                        <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                          <strong>Error:</strong> {log.errorMessage}
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        {/* System Changes */}
        <TabsContent value="system_changes" className="space-y-4">
          <div className="space-y-4">
            {displayAuditLogs.filter(log => log.category === 'configuration' || log.category === 'system').map((log) => (
              <Card key={log.id}>
                <CardContent className="p-4">
                  <div className="flex items-start gap-4">
                    <Settings className="h-5 w-5 text-blue-500 mt-1" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-medium">{log.action}</h4>
                        <Badge className={getActionColor(log.actionType)}>
                          {log.actionType}
                        </Badge>
                        <Badge className={getSeverityColor(log.severity)}>
                          {log.severity}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{log.description}</p>
                      
                      {log.changes && log.changes.length > 0 && (
                        <div className="mb-3">
                          <h5 className="font-medium text-sm mb-2">Configuration Changes:</h5>
                          <div className="space-y-2">
                            {log.changes.map((change, index) => (
                              <div key={index} className="text-sm bg-gray-50 p-2 rounded">
                                <strong>{change.field}:</strong> {JSON.stringify(change.oldValue)} → {JSON.stringify(change.newValue)}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs text-gray-500">
                        <span>User: {log.userName} ({log.userRole})</span>
                        <span>IP: {log.ipAddress}</span>
                        <span>{formatTimestamp(log.timestamp).date} {formatTimestamp(log.timestamp).time}</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Detail Dialog */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>Audit Log Details</DialogTitle>
            <DialogDescription>
              Detailed information about the selected audit entry
            </DialogDescription>
          </DialogHeader>
          {selectedEntry && (
            <div className="space-y-4 max-h-96 overflow-y-auto">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Action</Label>
                  <p className="text-sm">{selectedEntry.action}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">User</Label>
                  <p className="text-sm">{selectedEntry.userName} ({selectedEntry.userRole})</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Timestamp</Label>
                  <p className="text-sm">{new Date(selectedEntry.timestamp).toLocaleString()}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">IP Address</Label>
                  <p className="text-sm">{selectedEntry.ipAddress}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Session ID</Label>
                  <p className="text-sm font-mono">{selectedEntry.sessionId}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Success</Label>
                  <p className="text-sm">{selectedEntry.success ? "Yes" : "No"}</p>
                </div>
              </div>
              
              <div>
                <Label className="text-sm font-medium">Description</Label>
                <p className="text-sm">{selectedEntry.description}</p>
              </div>
              
              {selectedEntry.resourceName && (
                <div>
                  <Label className="text-sm font-medium">Resource</Label>
                  <p className="text-sm">{selectedEntry.resourceType}: {selectedEntry.resourceName}</p>
                </div>
              )}
              
              {selectedEntry.changes && selectedEntry.changes.length > 0 && (
                <div>
                  <Label className="text-sm font-medium">Changes Made</Label>
                  <div className="space-y-2 mt-2">
                    {selectedEntry.changes.map((change, index) => (
                      <div key={index} className="bg-gray-50 p-2 rounded text-sm">
                        <strong>{change.field}:</strong>
                        <br />
                        <span className="text-red-600">From: {JSON.stringify(change.oldValue)}</span>
                        <br />
                        <span className="text-green-600">To: {JSON.stringify(change.newValue)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              
              {selectedEntry.userAgent && (
                <div>
                  <Label className="text-sm font-medium">User Agent</Label>
                  <p className="text-xs font-mono break-all">{selectedEntry.userAgent}</p>
                </div>
              )}
              
              {selectedEntry.metadata && (
                <div>
                  <Label className="text-sm font-medium">Additional Metadata</Label>
                  <pre className="text-xs bg-gray-50 p-2 rounded overflow-auto">
                    {JSON.stringify(selectedEntry.metadata, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}
          <DialogFooter>
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export Entry
            </Button>
            <Button onClick={() => setShowDetailDialog(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}