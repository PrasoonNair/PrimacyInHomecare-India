import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  Plug, 
  Settings, 
  Play, 
  Pause, 
  Trash2,
  Edit,
  Eye,
  Plus,
  Key,
  RefreshCw,
  BarChart3,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Code,
  Globe,
  Shield
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface APIIntegration {
  id: string;
  name: string;
  description: string;
  provider: string;
  category: "healthcare" | "finance" | "communication" | "analytics" | "identity" | "other";
  status: "active" | "inactive" | "error" | "testing";
  version: string;
  baseUrl: string;
  authType: "api_key" | "oauth2" | "bearer_token" | "basic_auth";
  endpoints: Array<{
    id: string;
    name: string;
    method: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
    path: string;
    description: string;
    isActive: boolean;
    lastCalled: string;
    callCount: number;
    avgResponseTime: number;
  }>;
  rateLimit: {
    requestsPerMinute: number;
    requestsPerHour: number;
    requestsPerDay: number;
    currentUsage: {
      minute: number;
      hour: number;
      day: number;
    };
  };
  health: {
    status: "healthy" | "degraded" | "down";
    uptime: number;
    lastCheck: string;
    responseTime: number;
  };
  configuration: {
    timeout: number;
    retries: number;
    retryDelay: number;
    enableLogging: boolean;
    enableCaching: boolean;
    cacheExpiry: number;
  };
  credentials: {
    hasApiKey: boolean;
    hasOAuthToken: boolean;
    expiresAt?: string;
    lastRefreshed?: string;
  };
  webhooks?: Array<{
    id: string;
    url: string;
    events: string[];
    isActive: boolean;
    secret: string;
  }>;
}

interface APICall {
  id: string;
  integrationId: string;
  integrationName: string;
  endpoint: string;
  method: string;
  timestamp: string;
  duration: number;
  status: number;
  success: boolean;
  requestSize: number;
  responseSize: number;
  errorMessage?: string;
  userId?: string;
  userAgent?: string;
}

export default function ThirdPartyAPIIntegration() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showConfigDialog, setShowConfigDialog] = useState(false);
  const [showTestDialog, setShowTestDialog] = useState(false);
  const [selectedIntegration, setSelectedIntegration] = useState<APIIntegration | null>(null);
  const [testEndpoint, setTestEndpoint] = useState("");
  const [testMethod, setTestMethod] = useState("GET");
  const [testPayload, setTestPayload] = useState("");

  // Fetch API integrations
  const { data: integrations = [], isLoading: integrationsLoading } = useQuery({
    queryKey: ["/api/integrations/third-party"],
    queryFn: () => apiRequest("GET", "/api/integrations/third-party").then(res => res.json())
  });

  // Fetch API call logs
  const { data: apiCalls = [], isLoading: callsLoading } = useQuery({
    queryKey: ["/api/integrations/api-calls"],
    queryFn: () => apiRequest("GET", "/api/integrations/api-calls").then(res => res.json())
  });

  // Add integration mutation
  const addIntegrationMutation = useMutation({
    mutationFn: (integrationData: any) =>
      apiRequest("POST", "/api/integrations/third-party", integrationData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/integrations/third-party"] });
      setShowAddDialog(false);
      toast({
        title: "Integration Added",
        description: "API integration has been added successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add API integration. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Test API mutation
  const testAPIMutation = useMutation({
    mutationFn: (testData: any) =>
      apiRequest("POST", "/api/integrations/test-api", testData),
    onSuccess: (response) => {
      toast({
        title: "API Test Successful",
        description: "API endpoint responded successfully.",
      });
    },
    onError: () => {
      toast({
        title: "API Test Failed",
        description: "API endpoint test failed. Check configuration.",
        variant: "destructive",
      });
    }
  });

  const mockIntegrations: APIIntegration[] = [
    {
      id: "1",
      name: "FHIR Healthcare API",
      description: "HL7 FHIR compliant healthcare data exchange API",
      provider: "Healthcare Systems Inc",
      category: "healthcare",
      status: "active",
      version: "R4",
      baseUrl: "https://api.healthcaresys.com/fhir",
      authType: "oauth2",
      endpoints: [
        {
          id: "1",
          name: "Get Patient",
          method: "GET",
          path: "/Patient/{id}",
          description: "Retrieve patient information by ID",
          isActive: true,
          lastCalled: "2025-01-11T14:30:00Z",
          callCount: 145,
          avgResponseTime: 280
        },
        {
          id: "2",
          name: "Create Observation",
          method: "POST",
          path: "/Observation",
          description: "Create new clinical observation",
          isActive: true,
          lastCalled: "2025-01-11T13:45:00Z",
          callCount: 89,
          avgResponseTime: 350
        }
      ],
      rateLimit: {
        requestsPerMinute: 100,
        requestsPerHour: 1000,
        requestsPerDay: 10000,
        currentUsage: {
          minute: 12,
          hour: 245,
          day: 3456
        }
      },
      health: {
        status: "healthy",
        uptime: 99.9,
        lastCheck: "2025-01-11T14:35:00Z",
        responseTime: 285
      },
      configuration: {
        timeout: 30000,
        retries: 3,
        retryDelay: 1000,
        enableLogging: true,
        enableCaching: true,
        cacheExpiry: 300
      },
      credentials: {
        hasApiKey: false,
        hasOAuthToken: true,
        expiresAt: "2025-02-11T14:30:00Z",
        lastRefreshed: "2025-01-11T14:30:00Z"
      }
    },
    {
      id: "2",
      name: "Lab Results API",
      description: "Laboratory test results and reporting API",
      provider: "PathLab Services",
      category: "healthcare",
      status: "active",
      version: "v2.1",
      baseUrl: "https://api.pathlab.com/v2",
      authType: "api_key",
      endpoints: [
        {
          id: "3",
          name: "Get Lab Results",
          method: "GET",
          path: "/results/{patient_id}",
          description: "Retrieve lab results for patient",
          isActive: true,
          lastCalled: "2025-01-11T12:15:00Z",
          callCount: 67,
          avgResponseTime: 450
        }
      ],
      rateLimit: {
        requestsPerMinute: 50,
        requestsPerHour: 500,
        requestsPerDay: 5000,
        currentUsage: {
          minute: 3,
          hour: 89,
          day: 1234
        }
      },
      health: {
        status: "healthy",
        uptime: 98.7,
        lastCheck: "2025-01-11T14:30:00Z",
        responseTime: 425
      },
      configuration: {
        timeout: 15000,
        retries: 2,
        retryDelay: 500,
        enableLogging: true,
        enableCaching: false,
        cacheExpiry: 0
      },
      credentials: {
        hasApiKey: true,
        hasOAuthToken: false,
        lastRefreshed: "2025-01-10T09:00:00Z"
      }
    },
    {
      id: "3",
      name: "Identity Verification API",
      description: "Patient identity verification and KYC services",
      provider: "VerifyID Solutions",
      category: "identity",
      status: "error",
      version: "v1.3",
      baseUrl: "https://api.verifyid.com/v1",
      authType: "bearer_token",
      endpoints: [
        {
          id: "4",
          name: "Verify Identity",
          method: "POST",
          path: "/verify",
          description: "Verify patient identity documents",
          isActive: false,
          lastCalled: "2025-01-11T08:30:00Z",
          callCount: 23,
          avgResponseTime: 2500
        }
      ],
      rateLimit: {
        requestsPerMinute: 20,
        requestsPerHour: 200,
        requestsPerDay: 1000,
        currentUsage: {
          minute: 0,
          hour: 12,
          day: 156
        }
      },
      health: {
        status: "down",
        uptime: 85.3,
        lastCheck: "2025-01-11T14:30:00Z",
        responseTime: 0
      },
      configuration: {
        timeout: 60000,
        retries: 1,
        retryDelay: 2000,
        enableLogging: true,
        enableCaching: false,
        cacheExpiry: 0
      },
      credentials: {
        hasApiKey: false,
        hasOAuthToken: false,
        expiresAt: "2025-01-05T00:00:00Z"
      }
    }
  ];

  const mockAPICalls: APICall[] = [
    {
      id: "1",
      integrationId: "1",
      integrationName: "FHIR Healthcare API",
      endpoint: "/Patient/12345",
      method: "GET",
      timestamp: "2025-01-11T14:30:00Z",
      duration: 285,
      status: 200,
      success: true,
      requestSize: 0,
      responseSize: 2048,
      userId: "user_001"
    },
    {
      id: "2",
      integrationId: "2",
      integrationName: "Lab Results API",
      endpoint: "/results/patient_123",
      method: "GET",
      timestamp: "2025-01-11T12:15:00Z",
      duration: 450,
      status: 200,
      success: true,
      requestSize: 0,
      responseSize: 4096,
      userId: "user_002"
    },
    {
      id: "3",
      integrationId: "3",
      integrationName: "Identity Verification API",
      endpoint: "/verify",
      method: "POST",
      timestamp: "2025-01-11T08:30:00Z",
      duration: 0,
      status: 500,
      success: false,
      requestSize: 1024,
      responseSize: 256,
      errorMessage: "Internal server error",
      userId: "user_003"
    }
  ];

  const displayIntegrations = integrations.length > 0 ? integrations : mockIntegrations;
  const displayCalls = apiCalls.length > 0 ? apiCalls : mockAPICalls;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-800";
      case "inactive": return "bg-gray-100 text-gray-800";
      case "error": return "bg-red-100 text-red-800";
      case "testing": return "bg-yellow-100 text-yellow-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getHealthColor = (status: string) => {
    switch (status) {
      case "healthy": return "bg-green-100 text-green-800";
      case "degraded": return "bg-yellow-100 text-yellow-800";
      case "down": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case "healthcare": return "🏥";
      case "finance": return "💳";
      case "communication": return "💬";
      case "analytics": return "📊";
      case "identity": return "🆔";
      default: return "🔌";
    }
  };

  const calculateUsagePercentage = (current: number, limit: number) => {
    return Math.round((current / limit) * 100);
  };

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Third-Party API Integrations</h3>
          <p className="text-gray-600 dark:text-gray-300">Manage external API connections and monitor their health</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Integration
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add API Integration</DialogTitle>
                <DialogDescription>
                  Configure a new third-party API integration
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Integration Name</Label>
                    <Input placeholder="e.g., FHIR Healthcare API" />
                  </div>
                  <div>
                    <Label>Provider</Label>
                    <Input placeholder="e.g., Healthcare Systems Inc" />
                  </div>
                </div>
                
                <div>
                  <Label>Description</Label>
                  <Textarea placeholder="Brief description of the API integration" rows={2} />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Category</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="healthcare">Healthcare</SelectItem>
                        <SelectItem value="finance">Finance</SelectItem>
                        <SelectItem value="communication">Communication</SelectItem>
                        <SelectItem value="analytics">Analytics</SelectItem>
                        <SelectItem value="identity">Identity</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Authentication Type</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select auth type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="api_key">API Key</SelectItem>
                        <SelectItem value="oauth2">OAuth 2.0</SelectItem>
                        <SelectItem value="bearer_token">Bearer Token</SelectItem>
                        <SelectItem value="basic_auth">Basic Auth</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <Label>Base URL</Label>
                  <Input placeholder="https://api.example.com/v1" />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Version</Label>
                    <Input placeholder="v1.0" />
                  </div>
                  <div>
                    <Label>Timeout (ms)</Label>
                    <Input type="number" placeholder="30000" />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label>Rate Limit (per minute)</Label>
                    <Input type="number" placeholder="100" />
                  </div>
                  <div>
                    <Label>Rate Limit (per hour)</Label>
                    <Input type="number" placeholder="1000" />
                  </div>
                  <div>
                    <Label>Rate Limit (per day)</Label>
                    <Input type="number" placeholder="10000" />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setShowAddDialog(false)}>
                  Add Integration
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          
          <Dialog open={showTestDialog} onOpenChange={setShowTestDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Play className="h-4 w-4 mr-2" />
                Test API
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>Test API Endpoint</DialogTitle>
                <DialogDescription>
                  Test an API endpoint to verify connectivity and response
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Integration</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select integration" />
                    </SelectTrigger>
                    <SelectContent>
                      {displayIntegrations.map((integration) => (
                        <SelectItem key={integration.id} value={integration.id}>
                          {integration.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label>Method</Label>
                    <Select value={testMethod} onValueChange={setTestMethod}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="GET">GET</SelectItem>
                        <SelectItem value="POST">POST</SelectItem>
                        <SelectItem value="PUT">PUT</SelectItem>
                        <SelectItem value="DELETE">DELETE</SelectItem>
                        <SelectItem value="PATCH">PATCH</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="md:col-span-2">
                    <Label>Endpoint Path</Label>
                    <Input 
                      placeholder="/endpoint/path"
                      value={testEndpoint}
                      onChange={(e) => setTestEndpoint(e.target.value)}
                    />
                  </div>
                </div>
                
                {(testMethod === "POST" || testMethod === "PUT" || testMethod === "PATCH") && (
                  <div>
                    <Label>Request Payload (JSON)</Label>
                    <Textarea 
                      placeholder='{"key": "value"}'
                      value={testPayload}
                      onChange={(e) => setTestPayload(e.target.value)}
                      rows={4}
                    />
                  </div>
                )}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowTestDialog(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={() => {
                    testAPIMutation.mutate({
                      method: testMethod,
                      endpoint: testEndpoint,
                      payload: testPayload
                    });
                  }}
                  disabled={testAPIMutation.isPending}
                >
                  <Play className="h-4 w-4 mr-2" />
                  Test API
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

      {/* API Integration Tabs */}
      <Tabs defaultValue="integrations" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="integrations">Active Integrations</TabsTrigger>
          <TabsTrigger value="logs">API Call Logs</TabsTrigger>
          <TabsTrigger value="monitoring">Health Monitoring</TabsTrigger>
        </TabsList>

        {/* Active Integrations */}
        <TabsContent value="integrations" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {integrationsLoading ? (
              <div className="col-span-2 text-center py-8">Loading integrations...</div>
            ) : displayIntegrations.length === 0 ? (
              <div className="col-span-2 text-center py-8">
                <Plug className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium mb-2">No API integrations</h3>
                <p className="text-gray-500 mb-4">Add third-party API integrations to extend functionality</p>
                <Button onClick={() => setShowAddDialog(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add First Integration
                </Button>
              </div>
            ) : (
              displayIntegrations.map((integration) => (
                <Card key={integration.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-3">
                        <div className="text-2xl">{getCategoryIcon(integration.category)}</div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-semibold">{integration.name}</h4>
                            <Badge className={getStatusColor(integration.status)}>
                              {integration.status}
                            </Badge>
                            <Badge className={getHealthColor(integration.health.status)}>
                              {integration.health.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">{integration.description}</p>
                          <div className="text-sm text-gray-500">
                            {integration.provider} • {integration.version}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      {/* Health Metrics */}
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div className="text-center">
                          <div className="font-semibold text-green-600">{integration.health.uptime}%</div>
                          <div className="text-gray-600">Uptime</div>
                        </div>
                        <div className="text-center">
                          <div className="font-semibold text-blue-600">{integration.health.responseTime}ms</div>
                          <div className="text-gray-600">Response Time</div>
                        </div>
                        <div className="text-center">
                          <div className="font-semibold text-purple-600">{integration.endpoints.length}</div>
                          <div className="text-gray-600">Endpoints</div>
                        </div>
                      </div>
                      
                      {/* Rate Limit Usage */}
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span>Daily Usage</span>
                          <span>{integration.rateLimit.currentUsage.day} / {integration.rateLimit.requestsPerDay}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ 
                              width: `${calculateUsagePercentage(
                                integration.rateLimit.currentUsage.day,
                                integration.rateLimit.requestsPerDay
                              )}%` 
                            }}
                          ></div>
                        </div>
                      </div>
                      
                      {/* Authentication Status */}
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <Key className="h-4 w-4" />
                          <span>Auth: {integration.authType}</span>
                        </div>
                        <div className="flex items-center gap-1">
                          {integration.credentials.hasApiKey || integration.credentials.hasOAuthToken ? (
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-500" />
                          )}
                          <span>Configured</span>
                        </div>
                      </div>
                      
                      {/* Endpoints */}
                      <div>
                        <h5 className="font-medium mb-2">Active Endpoints</h5>
                        <div className="space-y-2">
                          {integration.endpoints.slice(0, 3).map((endpoint) => (
                            <div key={endpoint.id} className="flex items-center justify-between p-2 bg-gray-50 rounded text-sm">
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" className="text-xs">
                                  {endpoint.method}
                                </Badge>
                                <span>{endpoint.path}</span>
                              </div>
                              <div className="text-gray-600">
                                {endpoint.callCount} calls
                              </div>
                            </div>
                          ))}
                          {integration.endpoints.length > 3 && (
                            <div className="text-sm text-gray-500 text-center">
                              +{integration.endpoints.length - 3} more endpoints
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 mt-6 pt-4 border-t">
                      <Button size="sm">
                        <Settings className="h-3 w-3 mr-1" />
                        Configure
                      </Button>
                      <Button variant="outline" size="sm">
                        <Play className="h-3 w-3 mr-1" />
                        Test
                      </Button>
                      <Button variant="outline" size="sm">
                        <Eye className="h-3 w-3 mr-1" />
                        Logs
                      </Button>
                      <Button variant="outline" size="sm">
                        <RefreshCw className="h-3 w-3 mr-1" />
                        Refresh
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* API Call Logs */}
        <TabsContent value="logs" className="space-y-4">
          <div className="space-y-4">
            {callsLoading ? (
              <div className="text-center py-8">Loading API call logs...</div>
            ) : displayCalls.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Code className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No API calls logged</h3>
                  <p className="text-gray-500">API call logs will appear here when integrations are used</p>
                </CardContent>
              </Card>
            ) : (
              displayCalls.map((call) => (
                <Card key={call.id}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <Badge variant="outline" className="text-xs">
                            {call.method}
                          </Badge>
                          <code className="text-sm bg-gray-100 px-2 py-1 rounded">
                            {call.endpoint}
                          </code>
                        </div>
                        <div className="text-sm text-gray-600">
                          {call.integrationName}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-1">
                          {call.success ? (
                            <CheckCircle className="h-4 w-4 text-green-500" />
                          ) : (
                            <XCircle className="h-4 w-4 text-red-500" />
                          )}
                          <span className={call.success ? "text-green-600" : "text-red-600"}>
                            {call.status}
                          </span>
                        </div>
                        <div className="text-gray-600">
                          {call.duration}ms
                        </div>
                        <div className="text-gray-500">
                          {new Date(call.timestamp).toLocaleTimeString()}
                        </div>
                      </div>
                    </div>
                    
                    {call.errorMessage && (
                      <div className="mt-2 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                        <strong>Error:</strong> {call.errorMessage}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Health Monitoring */}
        <TabsContent value="monitoring" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayIntegrations.map((integration) => (
              <Card key={integration.id}>
                <CardHeader>
                  <CardTitle className="text-base flex items-center gap-2">
                    <div className="text-lg">{getCategoryIcon(integration.category)}</div>
                    {integration.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>Status</span>
                    <Badge className={getHealthColor(integration.health.status)}>
                      {integration.health.status}
                    </Badge>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span>Uptime</span>
                    <span className="font-semibold">{integration.health.uptime}%</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span>Response Time</span>
                    <span className="font-semibold">{integration.health.responseTime}ms</span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <span>Last Check</span>
                    <span className="text-sm text-gray-600">
                      {new Date(integration.health.lastCheck).toLocaleString()}
                    </span>
                  </div>
                  
                  <div className="pt-2 border-t">
                    <div className="text-sm text-gray-600 mb-2">Rate Limit Usage</div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Today</span>
                        <span>{integration.rateLimit.currentUsage.day} / {integration.rateLimit.requestsPerDay}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1">
                        <div 
                          className="bg-blue-600 h-1 rounded-full" 
                          style={{ 
                            width: `${calculateUsagePercentage(
                              integration.rateLimit.currentUsage.day,
                              integration.rateLimit.requestsPerDay
                            )}%` 
                          }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}