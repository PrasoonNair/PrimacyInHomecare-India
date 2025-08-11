import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { 
  Database, 
  RefreshCcw as Sync, 
  Users, 
  FileText, 
  Settings,
  Plus,
  RefreshCw,
  AlertTriangle,
  CheckCircle,
  Clock,
  Filter,
  Search,
  Download,
  Upload,
  Eye,
  Edit,
  Shield
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface EHRSystem {
  id: string;
  name: string;
  vendor: string;
  version: string;
  type: "epic" | "cerner" | "allscripts" | "athenahealth" | "eclinicalworks" | "custom" | "other";
  status: "connected" | "disconnected" | "syncing" | "error";
  lastSync: string;
  syncFrequency: "real-time" | "hourly" | "daily" | "weekly" | "manual";
  connection: {
    protocol: "fhir" | "hl7" | "rest_api" | "database" | "file_transfer";
    endpoint: string;
    authenticated: boolean;
    certificateExpiry?: string;
  };
  dataTypes: Array<{
    type: "patients" | "appointments" | "medications" | "lab_results" | "allergies" | "vital_signs" | "diagnoses" | "procedures";
    enabled: boolean;
    lastSync: string;
    recordCount: number;
    syncDirection: "import" | "export" | "bidirectional";
  }>;
  mapping: {
    fieldMappings: Array<{
      source: string;
      target: string;
      transformation?: string;
      required: boolean;
    }>;
    customMappings: number;
  };
  compliance: {
    hipaaCompliant: boolean;
    fhirCompliant: boolean;
    hl7Compliant: boolean;
    certifications: string[];
  };
}

interface SyncOperation {
  id: string;
  ehrSystemId: string;
  ehrSystemName: string;
  operation: "import" | "export" | "sync";
  dataType: string;
  status: "pending" | "running" | "completed" | "failed" | "cancelled";
  startTime: string;
  endTime?: string;
  recordsProcessed: number;
  totalRecords: number;
  errorCount: number;
  errors?: Array<{
    recordId: string;
    message: string;
    severity: "warning" | "error";
  }>;
  progress: number;
}

interface DataMapping {
  id: string;
  ehrSystemId: string;
  sourceField: string;
  targetField: string;
  dataType: string;
  transformation?: {
    type: "format" | "lookup" | "calculation" | "validation";
    rule: string;
    parameters?: Record<string, any>;
  };
  required: boolean;
  validated: boolean;
  lastTested: string;
}

export default function EHRSystemIntegration() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showSyncDialog, setShowSyncDialog] = useState(false);
  const [showMappingDialog, setShowMappingDialog] = useState(false);
  const [selectedSystem, setSelectedSystem] = useState<EHRSystem | null>(null);
  const [syncDataType, setSyncDataType] = useState("");

  // Fetch EHR systems
  const { data: ehrSystems = [], isLoading: systemsLoading } = useQuery({
    queryKey: ["/api/integrations/ehr-systems"],
    queryFn: () => apiRequest("GET", "/api/integrations/ehr-systems").then(res => res.json())
  });

  // Fetch sync operations
  const { data: syncOperations = [], isLoading: syncLoading } = useQuery({
    queryKey: ["/api/integrations/ehr-sync"],
    queryFn: () => apiRequest("GET", "/api/integrations/ehr-sync").then(res => res.json())
  });

  // Add EHR system mutation
  const addSystemMutation = useMutation({
    mutationFn: (systemData: any) =>
      apiRequest("POST", "/api/integrations/ehr-systems", systemData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/integrations/ehr-systems"] });
      setShowAddDialog(false);
      toast({
        title: "EHR System Added",
        description: "EHR system integration has been configured successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add EHR system. Please check configuration.",
        variant: "destructive",
      });
    }
  });

  // Start sync mutation
  const startSyncMutation = useMutation({
    mutationFn: (syncData: any) =>
      apiRequest("POST", "/api/integrations/ehr-sync", syncData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/integrations/ehr-sync"] });
      setShowSyncDialog(false);
      toast({
        title: "Sync Started",
        description: "EHR data synchronization has been initiated.",
      });
    },
    onError: () => {
      toast({
        title: "Sync Failed",
        description: "Failed to start EHR synchronization. Please try again.",
        variant: "destructive",
      });
    }
  });

  const mockEHRSystems: EHRSystem[] = [
    {
      id: "1",
      name: "AIIMS Hospital EHR",
      vendor: "Epic",
      version: "2023.1",
      type: "epic",
      status: "connected",
      lastSync: "2025-01-11T14:30:00Z",
      syncFrequency: "hourly",
      connection: {
        protocol: "fhir",
        endpoint: "https://fhir.aiims.edu/R4",
        authenticated: true,
        certificateExpiry: "2025-12-31T23:59:59Z"
      },
      dataTypes: [
        {
          type: "patients",
          enabled: true,
          lastSync: "2025-01-11T14:30:00Z",
          recordCount: 12567,
          syncDirection: "bidirectional"
        },
        {
          type: "appointments",
          enabled: true,
          lastSync: "2025-01-11T14:00:00Z",
          recordCount: 3456,
          syncDirection: "import"
        },
        {
          type: "lab_results",
          enabled: true,
          lastSync: "2025-01-11T13:45:00Z",
          recordCount: 8923,
          syncDirection: "import"
        },
        {
          type: "medications",
          enabled: false,
          lastSync: "2025-01-10T14:30:00Z",
          recordCount: 0,
          syncDirection: "import"
        }
      ],
      mapping: {
        fieldMappings: [
          {
            source: "Patient.name.given",
            target: "firstName",
            required: true
          },
          {
            source: "Patient.name.family",
            target: "lastName",
            required: true
          },
          {
            source: "Patient.birthDate",
            target: "dateOfBirth",
            transformation: "date_format_conversion",
            required: true
          }
        ],
        customMappings: 24
      },
      compliance: {
        hipaaCompliant: true,
        fhirCompliant: true,
        hl7Compliant: true,
        certifications: ["HIPAA", "FHIR R4", "HL7 v2.8"]
      }
    },
    {
      id: "2",
      name: "Apollo Hospital EMR",
      vendor: "Cerner",
      version: "PowerChart 2024",
      type: "cerner",
      status: "syncing",
      lastSync: "2025-01-11T14:15:00Z",
      syncFrequency: "daily",
      connection: {
        protocol: "hl7",
        endpoint: "https://emr.apollohospitals.com/hl7",
        authenticated: true,
        certificateExpiry: "2025-06-30T23:59:59Z"
      },
      dataTypes: [
        {
          type: "patients",
          enabled: true,
          lastSync: "2025-01-11T14:15:00Z",
          recordCount: 8934,
          syncDirection: "import"
        },
        {
          type: "vital_signs",
          enabled: true,
          lastSync: "2025-01-11T14:00:00Z",
          recordCount: 15672,
          syncDirection: "import"
        },
        {
          type: "diagnoses",
          enabled: true,
          lastSync: "2025-01-11T13:30:00Z",
          recordCount: 4567,
          syncDirection: "import"
        }
      ],
      mapping: {
        fieldMappings: [
          {
            source: "PID.5.1",
            target: "lastName",
            required: true
          },
          {
            source: "PID.5.2",
            target: "firstName",
            required: true
          }
        ],
        customMappings: 18
      },
      compliance: {
        hipaaCompliant: true,
        fhirCompliant: false,
        hl7Compliant: true,
        certifications: ["HIPAA", "HL7 v2.8"]
      }
    },
    {
      id: "3",
      name: "Fortis Healthcare HIS",
      vendor: "AllScripts",
      version: "Sunrise 2023",
      type: "allscripts",
      status: "error",
      lastSync: "2025-01-10T08:30:00Z",
      syncFrequency: "real-time",
      connection: {
        protocol: "rest_api",
        endpoint: "https://api.fortishealthcare.com/v1",
        authenticated: false,
        certificateExpiry: "2025-01-15T23:59:59Z"
      },
      dataTypes: [
        {
          type: "patients",
          enabled: true,
          lastSync: "2025-01-10T08:30:00Z",
          recordCount: 0,
          syncDirection: "bidirectional"
        }
      ],
      mapping: {
        fieldMappings: [],
        customMappings: 0
      },
      compliance: {
        hipaaCompliant: true,
        fhirCompliant: false,
        hl7Compliant: false,
        certifications: ["HIPAA"]
      }
    }
  ];

  const mockSyncOperations: SyncOperation[] = [
    {
      id: "1",
      ehrSystemId: "1",
      ehrSystemName: "AIIMS Hospital EHR",
      operation: "import",
      dataType: "patients",
      status: "completed",
      startTime: "2025-01-11T14:00:00Z",
      endTime: "2025-01-11T14:05:00Z",
      recordsProcessed: 145,
      totalRecords: 145,
      errorCount: 0,
      progress: 100
    },
    {
      id: "2",
      ehrSystemId: "2",
      ehrSystemName: "Apollo Hospital EMR",
      operation: "sync",
      dataType: "vital_signs",
      status: "running",
      startTime: "2025-01-11T14:10:00Z",
      recordsProcessed: 1230,
      totalRecords: 1850,
      errorCount: 3,
      progress: 66
    },
    {
      id: "3",
      ehrSystemId: "3",
      ehrSystemName: "Fortis Healthcare HIS",
      operation: "import",
      dataType: "patients",
      status: "failed",
      startTime: "2025-01-10T08:30:00Z",
      endTime: "2025-01-10T08:32:00Z",
      recordsProcessed: 0,
      totalRecords: 500,
      errorCount: 1,
      progress: 0,
      errors: [
        {
          recordId: "auth_error",
          message: "Authentication failed - certificate expired",
          severity: "error"
        }
      ]
    }
  ];

  const displaySystems = ehrSystems.length > 0 ? ehrSystems : mockEHRSystems;
  const displayOperations = syncOperations.length > 0 ? syncOperations : mockSyncOperations;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "connected": return "bg-green-100 text-green-800";
      case "disconnected": return "bg-gray-100 text-gray-800";
      case "syncing": return "bg-blue-100 text-blue-800";
      case "error": return "bg-red-100 text-red-800";
      case "completed": return "bg-green-100 text-green-800";
      case "running": return "bg-blue-100 text-blue-800";
      case "failed": return "bg-red-100 text-red-800";
      case "pending": return "bg-yellow-100 text-yellow-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getVendorIcon = (vendor: string) => {
    switch (vendor.toLowerCase()) {
      case "epic": return "🏥";
      case "cerner": return "🔷";
      case "allscripts": return "📋";
      case "athenahealth": return "⚡";
      case "eclinicalworks": return "💊";
      default: return "🖥️";
    }
  };

  const calculateTotalRecords = () => {
    return displaySystems.reduce((total, system) => 
      total + system.dataTypes.reduce((sum, dt) => sum + dt.recordCount, 0), 0
    );
  };

  const calculateSyncHealth = () => {
    const connectedSystems = displaySystems.filter(s => s.status === 'connected').length;
    return Math.round((connectedSystems / displaySystems.length) * 100);
  };

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">EHR/EMR System Integration</h3>
          <p className="text-gray-600 dark:text-gray-300">Connect and synchronize with Electronic Health Record systems</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add EHR System
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add EHR System Integration</DialogTitle>
                <DialogDescription>
                  Configure connection to an Electronic Health Record system
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>System Name</Label>
                    <Input placeholder="e.g., AIIMS Hospital EHR" />
                  </div>
                  <div>
                    <Label>Vendor</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select vendor" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="epic">Epic</SelectItem>
                        <SelectItem value="cerner">Cerner</SelectItem>
                        <SelectItem value="allscripts">AllScripts</SelectItem>
                        <SelectItem value="athenahealth">athenahealth</SelectItem>
                        <SelectItem value="eclinicalworks">eClinicalWorks</SelectItem>
                        <SelectItem value="custom">Custom</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Version</Label>
                    <Input placeholder="e.g., 2023.1" />
                  </div>
                  <div>
                    <Label>Protocol</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select protocol" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fhir">FHIR</SelectItem>
                        <SelectItem value="hl7">HL7</SelectItem>
                        <SelectItem value="rest_api">REST API</SelectItem>
                        <SelectItem value="database">Database</SelectItem>
                        <SelectItem value="file_transfer">File Transfer</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <Label>Endpoint URL</Label>
                  <Input placeholder="https://fhir.hospital.com/R4" />
                </div>
                
                <div>
                  <Label>Sync Frequency</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select frequency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="real-time">Real-time</SelectItem>
                      <SelectItem value="hourly">Hourly</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="weekly">Weekly</SelectItem>
                      <SelectItem value="manual">Manual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-3">
                  <Label>Data Types to Sync</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {["patients", "appointments", "medications", "lab_results", "allergies", "vital_signs", "diagnoses", "procedures"].map((type) => (
                      <div key={type} className="flex items-center space-x-2">
                        <input type="checkbox" id={type} />
                        <Label htmlFor={type} className="text-sm capitalize">
                          {type.replace('_', ' ')}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setShowAddDialog(false)}>
                  Add System
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          
          <Dialog open={showSyncDialog} onOpenChange={setShowSyncDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Sync className="h-4 w-4 mr-2" />
                Start Sync
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Start EHR Synchronization</DialogTitle>
                <DialogDescription>
                  Initiate data synchronization with an EHR system
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>EHR System</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select EHR system" />
                    </SelectTrigger>
                    <SelectContent>
                      {displaySystems.filter(s => s.status === 'connected').map((system) => (
                        <SelectItem key={system.id} value={system.id}>
                          {system.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Data Type</Label>
                  <Select value={syncDataType} onValueChange={setSyncDataType}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select data type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="patients">Patients</SelectItem>
                      <SelectItem value="appointments">Appointments</SelectItem>
                      <SelectItem value="medications">Medications</SelectItem>
                      <SelectItem value="lab_results">Lab Results</SelectItem>
                      <SelectItem value="vital_signs">Vital Signs</SelectItem>
                      <SelectItem value="all">All Data Types</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Operation</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select operation" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="import">Import from EHR</SelectItem>
                      <SelectItem value="export">Export to EHR</SelectItem>
                      <SelectItem value="sync">Bidirectional Sync</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowSyncDialog(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={() => {
                    startSyncMutation.mutate({
                      dataType: syncDataType,
                      operation: 'sync'
                    });
                  }}
                  disabled={startSyncMutation.isPending}
                >
                  <Sync className="h-4 w-4 mr-2" />
                  Start Sync
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* EHR Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Connected Systems</p>
                <p className="text-2xl font-bold text-green-600">
                  {displaySystems.filter(s => s.status === 'connected').length}
                </p>
              </div>
              <Database className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Records</p>
                <p className="text-2xl font-bold text-blue-600">{calculateTotalRecords().toLocaleString()}</p>
              </div>
              <Users className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Sync Health</p>
                <p className="text-2xl font-bold text-purple-600">{calculateSyncHealth()}%</p>
              </div>
              <Sync className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Syncs</p>
                <p className="text-2xl font-bold text-orange-600">
                  {displayOperations.filter(op => op.status === 'running').length}
                </p>
              </div>
              <RefreshCw className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* EHR Integration Tabs */}
      <Tabs defaultValue="systems" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="systems">EHR Systems</TabsTrigger>
          <TabsTrigger value="sync-operations">Sync Operations</TabsTrigger>
          <TabsTrigger value="data-mapping">Data Mapping</TabsTrigger>
        </TabsList>

        {/* EHR Systems */}
        <TabsContent value="systems" className="space-y-4">
          <div className="space-y-4">
            {systemsLoading ? (
              <div className="text-center py-8">Loading EHR systems...</div>
            ) : displaySystems.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Database className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No EHR systems connected</h3>
                  <p className="text-gray-500 mb-4">Connect to Electronic Health Record systems to synchronize patient data</p>
                  <Button onClick={() => setShowAddDialog(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add EHR System
                  </Button>
                </CardContent>
              </Card>
            ) : (
              displaySystems.map((system) => (
                <Card key={system.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-4">
                        <div className="text-3xl">{getVendorIcon(system.vendor)}</div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="text-lg font-semibold">{system.name}</h4>
                            <Badge className={getStatusColor(system.status)}>
                              {system.status}
                            </Badge>
                            {system.compliance.hipaaCompliant && (
                              <Badge className="bg-blue-100 text-blue-800">
                                <Shield className="h-3 w-3 mr-1" />
                                HIPAA
                              </Badge>
                            )}
                            {system.compliance.fhirCompliant && (
                              <Badge className="bg-green-100 text-green-800">FHIR</Badge>
                            )}
                          </div>
                          <p className="text-gray-600 mb-2">
                            {system.vendor} {system.version} • {system.connection.protocol.toUpperCase()}
                          </p>
                          <div className="text-sm text-gray-500">
                            Last sync: {new Date(system.lastSync).toLocaleString()} • 
                            Frequency: {system.syncFrequency}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      {/* Connection Status */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${
                            system.connection.authenticated ? 'bg-green-500' : 'bg-red-500'
                          }`}></div>
                          <span className="text-sm">
                            {system.connection.authenticated ? 'Authenticated' : 'Authentication Failed'}
                          </span>
                        </div>
                        <div className="text-sm">
                          <span className="text-gray-600">Endpoint:</span>
                          <code className="ml-1 text-xs bg-gray-100 px-1 rounded">
                            {system.connection.endpoint}
                          </code>
                        </div>
                        {system.connection.certificateExpiry && (
                          <div className="text-sm">
                            <span className="text-gray-600">Cert expires:</span>
                            <span className="ml-1">
                              {new Date(system.connection.certificateExpiry).toLocaleDateString()}
                            </span>
                          </div>
                        )}
                      </div>
                      
                      {/* Data Types */}
                      <div>
                        <h5 className="font-medium mb-2">Synchronized Data Types</h5>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {system.dataTypes.map((dataType) => (
                            <div key={dataType.type} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                              <div className="flex items-center gap-2">
                                <div className={`w-2 h-2 rounded-full ${
                                  dataType.enabled ? 'bg-green-500' : 'bg-gray-400'
                                }`}></div>
                                <span className="text-sm capitalize">{dataType.type.replace('_', ' ')}</span>
                              </div>
                              <div className="flex items-center gap-2 text-sm text-gray-600">
                                <span>{dataType.recordCount.toLocaleString()} records</span>
                                <Badge variant="outline" className="text-xs">
                                  {dataType.syncDirection}
                                </Badge>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      {/* Field Mappings */}
                      <div>
                        <h5 className="font-medium mb-2">Field Mappings</h5>
                        <div className="text-sm text-gray-600">
                          {system.mapping.fieldMappings.length} standard mappings • 
                          {system.mapping.customMappings} custom mappings
                        </div>
                      </div>
                      
                      {/* Compliance Certifications */}
                      <div>
                        <h5 className="font-medium mb-2">Compliance & Certifications</h5>
                        <div className="flex flex-wrap gap-1">
                          {system.compliance.certifications.map((cert) => (
                            <Badge key={cert} variant="outline" className="text-xs">
                              {cert}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      
                      {system.status === 'error' && (
                        <Alert className="border-red-200 bg-red-50">
                          <AlertTriangle className="h-4 w-4 text-red-600" />
                          <AlertTitle className="text-red-800">Connection Error</AlertTitle>
                          <AlertDescription className="text-red-700">
                            Unable to connect to EHR system. Please check authentication credentials and network connectivity.
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>
                    
                    <div className="flex gap-2 mt-6 pt-4 border-t">
                      <Button size="sm">
                        <Settings className="h-3 w-3 mr-1" />
                        Configure
                      </Button>
                      <Button variant="outline" size="sm" disabled={system.status !== 'connected'}>
                        <Sync className="h-3 w-3 mr-1" />
                        Sync Now
                      </Button>
                      <Button variant="outline" size="sm">
                        <Eye className="h-3 w-3 mr-1" />
                        View Logs
                      </Button>
                      <Button variant="outline" size="sm">
                        <Edit className="h-3 w-3 mr-1" />
                        Edit Mapping
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Sync Operations */}
        <TabsContent value="sync-operations" className="space-y-4">
          <div className="space-y-4">
            {syncLoading ? (
              <div className="text-center py-8">Loading sync operations...</div>
            ) : displayOperations.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Sync className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No sync operations</h3>
                  <p className="text-gray-500 mb-4">EHR synchronization operations will appear here</p>
                  <Button onClick={() => setShowSyncDialog(true)}>
                    <Sync className="h-4 w-4 mr-2" />
                    Start First Sync
                  </Button>
                </CardContent>
              </Card>
            ) : (
              displayOperations.map((operation) => (
                <Card key={operation.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-medium">{operation.ehrSystemName}</h4>
                          <Badge className={getStatusColor(operation.status)}>
                            {operation.status}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {operation.operation}
                          </Badge>
                          <Badge variant="outline" className="text-xs capitalize">
                            {operation.dataType.replace('_', ' ')}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-4">
                          <div>
                            <strong>Started:</strong> {new Date(operation.startTime).toLocaleString()}
                          </div>
                          {operation.endTime && (
                            <div>
                              <strong>Completed:</strong> {new Date(operation.endTime).toLocaleString()}
                            </div>
                          )}
                          <div>
                            <strong>Records:</strong> {operation.recordsProcessed} / {operation.totalRecords}
                          </div>
                          <div>
                            <strong>Errors:</strong> {operation.errorCount}
                          </div>
                        </div>
                        
                        {operation.status === 'running' && (
                          <div className="mb-4">
                            <div className="flex items-center justify-between text-sm mb-1">
                              <span>Progress</span>
                              <span>{operation.progress}%</span>
                            </div>
                            <Progress value={operation.progress} className="h-2" />
                          </div>
                        )}
                        
                        {operation.errors && operation.errors.length > 0 && (
                          <div className="mt-4">
                            <h5 className="font-medium text-red-800 mb-2">Errors</h5>
                            <div className="space-y-2">
                              {operation.errors.map((error, index) => (
                                <div key={index} className="p-2 bg-red-50 border border-red-200 rounded text-sm">
                                  <div className="flex items-center gap-2">
                                    <Badge className={error.severity === 'error' ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'}>
                                      {error.severity}
                                    </Badge>
                                    <span className="font-medium">Record: {error.recordId}</span>
                                  </div>
                                  <p className="text-red-700 mt-1">{error.message}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex gap-2 pt-4 border-t">
                      <Button variant="outline" size="sm">
                        <Eye className="h-3 w-3 mr-1" />
                        View Details
                      </Button>
                      {operation.status === 'running' && (
                        <Button variant="outline" size="sm">
                          <Pause className="h-3 w-3 mr-1" />
                          Cancel
                        </Button>
                      )}
                      {operation.status === 'failed' && (
                        <Button variant="outline" size="sm">
                          <RefreshCw className="h-3 w-3 mr-1" />
                          Retry
                        </Button>
                      )}
                      <Button variant="outline" size="sm">
                        <Download className="h-3 w-3 mr-1" />
                        Export Log
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Data Mapping */}
        <TabsContent value="data-mapping" className="space-y-4">
          <Card>
            <CardContent className="p-8 text-center">
              <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium mb-2">Data Field Mapping</h3>
              <p className="text-gray-500">Configure field mappings between EHR systems and MyCareTeam</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}