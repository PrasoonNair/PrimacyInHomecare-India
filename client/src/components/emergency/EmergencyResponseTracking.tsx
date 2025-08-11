import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  Activity, 
  Clock, 
  Users, 
  MapPin, 
  Phone, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Play,
  Pause,
  RotateCcw,
  Timer,
  Truck,
  Heart,
  Shield,
  Search,
  Filter,
  TrendingUp,
  FileText,
  Camera,
  Mic
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface EmergencyResponse {
  id: string;
  incidentId: string;
  title: string;
  type: "medical" | "security" | "fire" | "natural_disaster" | "technical";
  severity: "critical" | "high" | "medium" | "low";
  status: "initiated" | "en_route" | "on_scene" | "in_progress" | "completed" | "cancelled";
  startTime: string;
  endTime?: string;
  estimatedDuration?: number; // minutes
  actualDuration?: number; // minutes
  location: {
    address: string;
    coordinates?: {
      lat: number;
      lng: number;
    };
    accessInstructions?: string;
  };
  client?: {
    id: string;
    name: string;
    age: number;
    medicalConditions: string[];
    emergencyContacts: Array<{
      name: string;
      relationship: string;
      phone: string;
    }>;
  };
  responseTeam: Array<{
    id: string;
    name: string;
    role: string;
    status: "assigned" | "en_route" | "on_scene" | "available";
    eta?: string;
    currentLocation?: string;
  }>;
  timeline: Array<{
    timestamp: string;
    event: string;
    user: string;
    location?: string;
    notes?: string;
    attachments?: Array<{
      type: "photo" | "audio" | "document";
      url: string;
      description: string;
    }>;
  }>;
  resources: Array<{
    type: "ambulance" | "fire_truck" | "police_car" | "medical_equipment" | "personnel";
    name: string;
    status: "dispatched" | "en_route" | "on_scene" | "available";
    eta?: string;
  }>;
  assessment: {
    initialAssessment?: string;
    vitals?: {
      bloodPressure?: string;
      heartRate?: number;
      temperature?: number;
      oxygenSaturation?: number;
    };
    treatmentProvided?: string[];
    outcome?: string;
    followUpRequired?: boolean;
  };
  communication: {
    familyNotified: boolean;
    familyNotificationTime?: string;
    doctorNotified: boolean;
    doctorNotificationTime?: string;
    hospitalNotified: boolean;
    hospitalNotificationTime?: string;
  };
  metrics: {
    responseTime: number; // minutes from alert to first responder on scene
    resolutionTime?: number; // minutes from start to completion
    patientOutcome: "stable" | "improved" | "transported" | "deceased" | "unknown";
  };
}

interface ResponseMetrics {
  totalResponses: number;
  activeResponses: number;
  averageResponseTime: number;
  averageResolutionTime: number;
  successRate: number;
  responsesLast24h: number;
}

export default function EmergencyResponseTracking() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedResponse, setSelectedResponse] = useState<EmergencyResponse | null>(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterType, setFilterType] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("active");

  // Fetch emergency responses
  const { data: responses = [], isLoading: responsesLoading } = useQuery({
    queryKey: ["/api/emergency/responses"],
    queryFn: () => apiRequest("GET", "/api/emergency/responses").then(res => res.json())
  });

  // Fetch response metrics
  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ["/api/emergency/response-metrics"],
    queryFn: () => apiRequest("GET", "/api/emergency/response-metrics").then(res => res.json())
  });

  const mockResponses: EmergencyResponse[] = [
    {
      id: "1",
      incidentId: "INC-2025-001",
      title: "Cardiac Emergency - Senior Patient",
      type: "medical",
      severity: "critical",
      status: "in_progress",
      startTime: "2025-01-11T14:30:00Z",
      estimatedDuration: 45,
      location: {
        address: "Apartment 204, Sunrise Senior Living, Koramangala, Bangalore",
        coordinates: { lat: 12.9352, lng: 77.6245 },
        accessInstructions: "Use elevator to 2nd floor, turn right"
      },
      client: {
        id: "client1",
        name: "Rajesh Kumar",
        age: 74,
        medicalConditions: ["Hypertension", "Diabetes", "Heart Disease"],
        emergencyContacts: [
          { name: "Priya Kumar", relationship: "Daughter", phone: "+91-9876543210" },
          { name: "Dr. Sharma", relationship: "Family Doctor", phone: "+91-9876543211" }
        ]
      },
      responseTeam: [
        {
          id: "medic1",
          name: "Dr. Anita Desai",
          role: "Emergency Physician",
          status: "on_scene",
          currentLocation: "Patient Location"
        },
        {
          id: "nurse1",
          name: "Nurse Raj",
          role: "Critical Care Nurse",
          status: "on_scene",
          currentLocation: "Patient Location"
        },
        {
          id: "driver1",
          name: "Ambulance Driver",
          role: "Driver",
          status: "en_route",
          eta: "2025-01-11T15:00:00Z"
        }
      ],
      timeline: [
        {
          timestamp: "2025-01-11T14:30:00Z",
          event: "Emergency alert received",
          user: "System",
          notes: "Automated alert from patient monitoring device"
        },
        {
          timestamp: "2025-01-11T14:32:00Z",
          event: "Response team dispatched",
          user: "Emergency Coordinator",
          notes: "Dr. Desai and Nurse Raj assigned"
        },
        {
          timestamp: "2025-01-11T14:40:00Z",
          event: "First responder on scene",
          user: "Dr. Anita Desai",
          location: "Patient Location",
          notes: "Patient conscious, vitals being assessed"
        },
        {
          timestamp: "2025-01-11T14:45:00Z",
          event: "Family notified",
          user: "Nurse Raj",
          notes: "Daughter contacted, en route to location"
        }
      ],
      resources: [
        {
          type: "ambulance",
          name: "Ambulance Unit 12",
          status: "en_route",
          eta: "2025-01-11T15:00:00Z"
        },
        {
          type: "medical_equipment",
          name: "Portable Defibrillator",
          status: "on_scene"
        }
      ],
      assessment: {
        initialAssessment: "Patient experiencing chest pain, sweating, shortness of breath",
        vitals: {
          bloodPressure: "180/110",
          heartRate: 110,
          temperature: 98.6,
          oxygenSaturation: 92
        },
        treatmentProvided: ["Oxygen therapy", "Aspirin administered", "IV access established"]
      },
      communication: {
        familyNotified: true,
        familyNotificationTime: "2025-01-11T14:45:00Z",
        doctorNotified: true,
        doctorNotificationTime: "2025-01-11T14:35:00Z",
        hospitalNotified: true,
        hospitalNotificationTime: "2025-01-11T14:38:00Z"
      },
      metrics: {
        responseTime: 10,
        patientOutcome: "stable"
      }
    },
    {
      id: "2",
      incidentId: "INC-2025-002",
      title: "Security Breach - Facility Access",
      type: "security",
      severity: "high",
      status: "completed",
      startTime: "2025-01-11T13:15:00Z",
      endTime: "2025-01-11T14:00:00Z",
      actualDuration: 45,
      location: {
        address: "Main Entrance, Healthcare Facility, Whitefield, Bangalore",
        accessInstructions: "Security office located near main entrance"
      },
      responseTeam: [
        {
          id: "sec1",
          name: "Amit Security",
          role: "Security Supervisor",
          status: "available"
        },
        {
          id: "sec2",
          name: "Guard Ravi",
          role: "Security Guard",
          status: "available"
        }
      ],
      timeline: [
        {
          timestamp: "2025-01-11T13:15:00Z",
          event: "Unauthorized access attempt detected",
          user: "Security System"
        },
        {
          timestamp: "2025-01-11T13:17:00Z",
          event: "Security team responded",
          user: "Amit Security"
        },
        {
          timestamp: "2025-01-11T13:45:00Z",
          event: "Incident contained and resolved",
          user: "Amit Security",
          notes: "False alarm - card reader malfunction"
        },
        {
          timestamp: "2025-01-11T14:00:00Z",
          event: "Response completed",
          user: "Amit Security"
        }
      ],
      resources: [
        {
          type: "personnel",
          name: "Security Team",
          status: "available"
        }
      ],
      assessment: {
        initialAssessment: "Access control system malfunction triggering false alarms",
        outcome: "Card reader replaced, system tested and operational"
      },
      communication: {
        familyNotified: false,
        doctorNotified: false,
        hospitalNotified: false
      },
      metrics: {
        responseTime: 2,
        resolutionTime: 45,
        patientOutcome: "unknown"
      }
    }
  ];

  const mockMetrics: ResponseMetrics = {
    totalResponses: 156,
    activeResponses: 2,
    averageResponseTime: 6.8,
    averageResolutionTime: 42,
    successRate: 96.2,
    responsesLast24h: 8
  };

  const displayResponses = responses.length > 0 ? responses : mockResponses;
  const displayMetrics = metrics || mockMetrics;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "initiated": return "bg-yellow-100 text-yellow-800";
      case "en_route": return "bg-blue-100 text-blue-800";
      case "on_scene": return "bg-purple-100 text-purple-800";
      case "in_progress": return "bg-orange-100 text-orange-800";
      case "completed": return "bg-green-100 text-green-800";
      case "cancelled": return "bg-red-100 text-red-800";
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
      case "medical": return <Heart className="h-4 w-4" />;
      case "security": return <Shield className="h-4 w-4" />;
      case "fire": return <AlertTriangle className="h-4 w-4" />;
      case "natural_disaster": return <AlertTriangle className="h-4 w-4" />;
      case "technical": return <Activity className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const calculateDuration = (startTime: string, endTime?: string) => {
    const start = new Date(startTime);
    const end = endTime ? new Date(endTime) : new Date();
    return Math.floor((end.getTime() - start.getTime()) / 1000 / 60); // minutes
  };

  const filteredResponses = displayResponses.filter(response => {
    const matchesStatus = filterStatus === "all" || response.status === filterStatus;
    const matchesType = filterType === "all" || response.type === filterType;
    const matchesSearch = searchTerm === "" || 
      response.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      response.incidentId.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (response.client?.name && response.client.name.toLowerCase().includes(searchTerm.toLowerCase()));
    
    return matchesStatus && matchesType && matchesSearch;
  });

  const activeResponses = filteredResponses.filter(r => ["initiated", "en_route", "on_scene", "in_progress"].includes(r.status));
  const completedResponses = filteredResponses.filter(r => ["completed", "cancelled"].includes(r.status));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Emergency Response Tracking</h3>
          <p className="text-gray-600 dark:text-gray-300">Monitor and track emergency response operations in real-time</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Activity className="h-4 w-4 mr-2" />
            Live View
          </Button>
          <Button variant="outline">
            <FileText className="h-4 w-4 mr-2" />
            Reports
          </Button>
          <Button>
            <Play className="h-4 w-4 mr-2" />
            New Response
          </Button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Activity className="h-8 w-8 mx-auto mb-2 text-blue-500" />
            <div className="text-2xl font-bold text-blue-600">{displayMetrics.totalResponses}</div>
            <div className="text-sm text-gray-600">Total Responses</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Timer className="h-8 w-8 mx-auto mb-2 text-orange-500" />
            <div className="text-2xl font-bold text-orange-600">{displayMetrics.activeResponses}</div>
            <div className="text-sm text-gray-600">Active</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Clock className="h-8 w-8 mx-auto mb-2 text-green-500" />
            <div className="text-2xl font-bold text-green-600">{displayMetrics.averageResponseTime}m</div>
            <div className="text-sm text-gray-600">Avg Response</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Timer className="h-8 w-8 mx-auto mb-2 text-purple-500" />
            <div className="text-2xl font-bold text-purple-600">{displayMetrics.averageResolutionTime}m</div>
            <div className="text-sm text-gray-600">Avg Resolution</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <CheckCircle className="h-8 w-8 mx-auto mb-2 text-indigo-500" />
            <div className="text-2xl font-bold text-indigo-600">{displayMetrics.successRate}%</div>
            <div className="text-sm text-gray-600">Success Rate</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <TrendingUp className="h-8 w-8 mx-auto mb-2 text-pink-500" />
            <div className="text-2xl font-bold text-pink-600">{displayMetrics.responsesLast24h}</div>
            <div className="text-sm text-gray-600">Last 24h</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input 
            placeholder="Search responses..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="initiated">Initiated</SelectItem>
            <SelectItem value="en_route">En Route</SelectItem>
            <SelectItem value="on_scene">On Scene</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
            <SelectItem value="cancelled">Cancelled</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="medical">Medical</SelectItem>
            <SelectItem value="security">Security</SelectItem>
            <SelectItem value="fire">Fire</SelectItem>
            <SelectItem value="natural_disaster">Natural Disaster</SelectItem>
            <SelectItem value="technical">Technical</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Response Tracking Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="active">Active Responses ({activeResponses.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({completedResponses.length})</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-4">
          {activeResponses.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <Activity className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium mb-2">No active responses</h3>
                <p className="text-gray-500">All emergency situations are currently resolved</p>
              </CardContent>
            </Card>
          ) : (
            activeResponses.map((response) => (
              <Card key={response.id} className="border-l-4 border-l-orange-500">
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-3 flex-1">
                      <div className="mt-1">
                        {getTypeIcon(response.type)}
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-semibold text-lg">{response.title}</h4>
                          <Badge className={getSeverityColor(response.severity)}>
                            {response.severity}
                          </Badge>
                          <Badge className={getStatusColor(response.status)}>
                            {response.status}
                          </Badge>
                          <Badge variant="outline">
                            {response.incidentId}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <MapPin className="h-3 w-3" />
                            {response.location.address}
                          </div>
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            Started: {new Date(response.startTime).toLocaleString()}
                          </div>
                          {response.client && (
                            <div className="flex items-center gap-1">
                              <Users className="h-3 w-3" />
                              {response.client.name}, {response.client.age}y
                            </div>
                          )}
                          <div className="flex items-center gap-1">
                            <Timer className="h-3 w-3" />
                            Duration: {calculateDuration(response.startTime)}m
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Response Team Status */}
                  <div className="mb-4">
                    <h5 className="font-medium text-sm mb-2">Response Team</h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {response.responseTeam.map((member, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <div className="flex items-center gap-2">
                            <Users className="h-4 w-4" />
                            <div>
                              <span className="text-sm font-medium">{member.name}</span>
                              <div className="text-xs text-gray-600">{member.role}</div>
                            </div>
                          </div>
                          <Badge className={getStatusColor(member.status)}>
                            {member.status.replace('_', ' ')}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="mb-4">
                    <div className="flex justify-between text-sm mb-2">
                      <span>Response Progress</span>
                      <span>{response.status.replace('_', ' ')}</span>
                    </div>
                    <Progress 
                      value={
                        response.status === 'initiated' ? 20 :
                        response.status === 'en_route' ? 40 :
                        response.status === 'on_scene' ? 60 :
                        response.status === 'in_progress' ? 80 :
                        100
                      } 
                      className="h-2" 
                    />
                  </div>

                  {/* Latest Timeline Event */}
                  {response.timeline.length > 0 && (
                    <div className="mb-4 p-3 bg-blue-50 rounded">
                      <div className="text-sm">
                        <span className="font-medium">Latest Update:</span> {response.timeline[response.timeline.length - 1].event}
                      </div>
                      <div className="text-xs text-gray-600">
                        {new Date(response.timeline[response.timeline.length - 1].timestamp).toLocaleString()} 
                        {response.timeline[response.timeline.length - 1].notes && 
                          ` - ${response.timeline[response.timeline.length - 1].notes}`
                        }
                      </div>
                    </div>
                  )}

                  <div className="flex gap-2 pt-4 border-t">
                    <Button size="sm">
                      <Activity className="h-3 w-3 mr-1" />
                      Update Status
                    </Button>
                    <Button size="sm" variant="outline">
                      <Phone className="h-3 w-3 mr-1" />
                      Contact Team
                    </Button>
                    <Button size="sm" variant="outline">
                      <MapPin className="h-3 w-3 mr-1" />
                      View Map
                    </Button>
                    <Button size="sm" variant="outline">
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-4">
          {completedResponses.map((response) => (
            <Card key={response.id} className={`border-l-4 ${
              response.status === 'completed' ? 'border-l-green-500' : 'border-l-red-500'
            }`}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="mt-1">
                      {getTypeIcon(response.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold text-lg">{response.title}</h4>
                        <Badge className={getSeverityColor(response.severity)}>
                          {response.severity}
                        </Badge>
                        <Badge className={getStatusColor(response.status)}>
                          {response.status}
                        </Badge>
                        <Badge variant="outline">
                          {response.incidentId}
                        </Badge>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {response.location.address}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(response.startTime).toLocaleString()} - {response.endTime && new Date(response.endTime).toLocaleString()}
                        </div>
                        {response.actualDuration && (
                          <div className="flex items-center gap-1">
                            <Timer className="h-3 w-3" />
                            Duration: {response.actualDuration}m
                          </div>
                        )}
                        {response.metrics.responseTime && (
                          <div className="flex items-center gap-1">
                            <Activity className="h-3 w-3" />
                            Response Time: {response.metrics.responseTime}m
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 pt-4 border-t">
                  <Button size="sm" variant="outline">
                    <FileText className="h-3 w-3 mr-1" />
                    View Report
                  </Button>
                  <Button size="sm" variant="outline">
                    View Timeline
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Response Time Trends</CardTitle>
                <CardDescription>Average response times over the last 30 days</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-gray-500">
                  Chart: Response time trends visualization would be here
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Incident Types Distribution</CardTitle>
                <CardDescription>Breakdown of emergency types</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span>Medical</span>
                    <span className="font-medium">65%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Security</span>
                    <span className="font-medium">20%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Technical</span>
                    <span className="font-medium">10%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Other</span>
                    <span className="font-medium">5%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}