import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { 
  Shield, 
  Plus, 
  Edit, 
  Trash2, 
  Search,
  AlertTriangle,
  ChevronRight,
  Clock,
  User,
  PhoneCall,
  Settings,
  PlayCircle,
  PauseCircle,
  CheckCircle,
  XCircle,
  TrendingUp
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface EscalationProtocol {
  id: string;
  name: string;
  description: string;
  category: "medical" | "security" | "operational" | "administrative" | "disaster";
  priority: "critical" | "high" | "medium" | "low";
  triggerConditions: Array<{
    type: "time_based" | "event_based" | "threshold_based" | "manual";
    condition: string;
    value: string | number;
  }>;
  escalationLevels: Array<{
    level: number;
    name: string;
    timeToEscalate: number; // minutes
    contacts: string[]; // contact IDs
    actions: string[];
    notificationMethods: string[];
  }>;
  status: "active" | "inactive" | "testing";
  activationCount: number;
  lastActivated?: string;
  successRate: number;
  averageResolutionTime: number; // minutes
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface ActiveEscalation {
  id: string;
  protocolId: string;
  protocolName: string;
  currentLevel: number;
  startTime: string;
  lastEscalationTime?: string;
  status: "active" | "paused" | "resolved" | "cancelled";
  triggeredBy: string;
  incidentDescription: string;
  contactsNotified: Array<{
    contactId: string;
    contactName: string;
    notificationTime: string;
    responseStatus: "pending" | "acknowledged" | "responded";
  }>;
  timeline: Array<{
    timestamp: string;
    action: string;
    level: number;
    user?: string;
  }>;
}

export default function EscalationProtocols() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showActivateDialog, setShowActivateDialog] = useState(false);
  const [selectedProtocol, setSelectedProtocol] = useState<EscalationProtocol | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterCategory, setFilterCategory] = useState("all");

  // Fetch escalation protocols
  const { data: protocols = [], isLoading: protocolsLoading } = useQuery({
    queryKey: ["/api/emergency/escalation-protocols"],
    queryFn: () => apiRequest("GET", "/api/emergency/escalation-protocols").then(res => res.json())
  });

  // Fetch active escalations
  const { data: activeEscalations = [], isLoading: escalationsLoading } = useQuery({
    queryKey: ["/api/emergency/active-escalations"],
    queryFn: () => apiRequest("GET", "/api/emergency/active-escalations").then(res => res.json())
  });

  const mockProtocols: EscalationProtocol[] = [
    {
      id: "1",
      name: "Critical Patient Emergency",
      description: "Escalation protocol for critical patient emergencies requiring immediate medical intervention",
      category: "medical",
      priority: "critical",
      triggerConditions: [
        {
          type: "event_based",
          condition: "Patient vital signs critical",
          value: "Heart rate < 40 or > 150"
        },
        {
          type: "time_based",
          condition: "No response from primary contact",
          value: "5"
        }
      ],
      escalationLevels: [
        {
          level: 1,
          name: "Primary Response",
          timeToEscalate: 5,
          contacts: ["1", "2"], // Dr. Priya, Nurse Anita
          actions: ["Call emergency contact", "Alert on-duty staff", "Prepare emergency equipment"],
          notificationMethods: ["phone", "sms", "in-app"]
        },
        {
          level: 2,
          name: "Secondary Response",
          timeToEscalate: 10,
          contacts: ["1", "2", "3"],
          actions: ["Alert department head", "Call ambulance", "Notify family"],
          notificationMethods: ["phone", "emergency_call"]
        },
        {
          level: 3,
          name: "Executive Response",
          timeToEscalate: 15,
          contacts: ["4"],
          actions: ["Alert hospital administration", "Coordinate with external facilities"],
          notificationMethods: ["phone", "email", "sms"]
        }
      ],
      status: "active",
      activationCount: 12,
      lastActivated: "2025-01-10T15:30:00Z",
      successRate: 91.7,
      averageResolutionTime: 18,
      createdBy: "Admin",
      createdAt: "2024-06-01T00:00:00Z",
      updatedAt: "2025-01-10T15:30:00Z"
    },
    {
      id: "2",
      name: "Security Breach Protocol",
      description: "Escalation for security incidents and unauthorized access",
      category: "security",
      priority: "high",
      triggerConditions: [
        {
          type: "event_based",
          condition: "Unauthorized access detected",
          value: "Security alarm triggered"
        }
      ],
      escalationLevels: [
        {
          level: 1,
          name: "Security Response",
          timeToEscalate: 2,
          contacts: ["3"], // Security Supervisor
          actions: ["Lock down affected area", "Review CCTV footage", "Dispatch security team"],
          notificationMethods: ["phone", "radio"]
        },
        {
          level: 2,
          name: "Management Alert",
          timeToEscalate: 5,
          contacts: ["3", "4"],
          actions: ["Alert facility management", "Contact law enforcement if needed"],
          notificationMethods: ["phone", "sms"]
        }
      ],
      status: "active",
      activationCount: 3,
      lastActivated: "2025-01-08T22:15:00Z",
      successRate: 100,
      averageResolutionTime: 8,
      createdBy: "Security Admin",
      createdAt: "2024-07-15T00:00:00Z",
      updatedAt: "2025-01-08T22:15:00Z"
    },
    {
      id: "3",
      name: "System Failure Response",
      description: "Protocol for critical system or infrastructure failures",
      category: "operational",
      priority: "high",
      triggerConditions: [
        {
          type: "event_based",
          condition: "Critical system failure",
          value: "Power outage, network failure, equipment malfunction"
        }
      ],
      escalationLevels: [
        {
          level: 1,
          name: "Technical Response",
          timeToEscalate: 5,
          contacts: ["4"],
          actions: ["Assess system status", "Initiate backup systems", "Begin troubleshooting"],
          notificationMethods: ["phone", "email"]
        },
        {
          level: 2,
          name: "Vendor Support",
          timeToEscalate: 15,
          contacts: ["4"],
          actions: ["Contact vendor support", "Implement contingency plans"],
          notificationMethods: ["phone", "email"]
        }
      ],
      status: "active",
      activationCount: 7,
      lastActivated: "2025-01-05T03:20:00Z",
      successRate: 85.7,
      averageResolutionTime: 45,
      createdBy: "IT Admin",
      createdAt: "2024-08-01T00:00:00Z",
      updatedAt: "2025-01-05T03:20:00Z"
    }
  ];

  const mockActiveEscalations: ActiveEscalation[] = [
    {
      id: "1",
      protocolId: "1",
      protocolName: "Critical Patient Emergency",
      currentLevel: 2,
      startTime: "2025-01-11T14:45:00Z",
      lastEscalationTime: "2025-01-11T14:50:00Z",
      status: "active",
      triggeredBy: "Automated System",
      incidentDescription: "Patient ID 12345 - Critical vital signs detected, heart rate 165 bpm",
      contactsNotified: [
        {
          contactId: "1",
          contactName: "Dr. Priya Sharma",
          notificationTime: "2025-01-11T14:45:30Z",
          responseStatus: "acknowledged"
        },
        {
          contactId: "2",
          contactName: "Nurse Anita Desai",
          notificationTime: "2025-01-11T14:45:30Z",
          responseStatus: "responded"
        }
      ],
      timeline: [
        {
          timestamp: "2025-01-11T14:45:00Z",
          action: "Emergency protocol activated",
          level: 1
        },
        {
          timestamp: "2025-01-11T14:45:30Z",
          action: "Primary contacts notified",
          level: 1
        },
        {
          timestamp: "2025-01-11T14:50:00Z",
          action: "Escalated to Level 2",
          level: 2
        }
      ]
    }
  ];

  const displayProtocols = protocols.length > 0 ? protocols : mockProtocols;
  const displayActiveEscalations = activeEscalations.length > 0 ? activeEscalations : mockActiveEscalations;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-800";
      case "inactive": return "bg-gray-100 text-gray-800";
      case "testing": return "bg-yellow-100 text-yellow-800";
      case "resolved": return "bg-blue-100 text-blue-800";
      case "paused": return "bg-orange-100 text-orange-800";
      case "cancelled": return "bg-red-100 text-red-800";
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
      case "medical": return "🏥";
      case "security": return "🔒";
      case "operational": return "⚙️";
      case "administrative": return "📋";
      case "disaster": return "🚨";
      default: return "📢";
    }
  };

  const filteredProtocols = displayProtocols.filter(protocol => {
    const matchesSearch = protocol.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         protocol.description.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterCategory === "all" || protocol.category === filterCategory;
    
    return matchesSearch && matchesFilter;
  });

  const activateProtocol = (protocol: EscalationProtocol) => {
    toast({
      title: "Escalation Protocol Activated",
      description: `${protocol.name} has been activated`,
    });
    setShowActivateDialog(false);
  };

  const calculateTimeSinceStart = (startTime: string) => {
    const start = new Date(startTime);
    const now = new Date();
    const diff = Math.floor((now.getTime() - start.getTime()) / 1000 / 60); // minutes
    return diff;
  };

  return (
    <div className="space-y-6">
      {/* Active Escalations Alert */}
      {displayActiveEscalations.length > 0 && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertTitle className="text-red-800">Active Escalations</AlertTitle>
          <AlertDescription className="text-red-700">
            {displayActiveEscalations.length} escalation protocol(s) currently active. Immediate attention required.
          </AlertDescription>
        </Alert>
      )}

      {/* Header with Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Escalation Protocols</h3>
          <p className="text-gray-600 dark:text-gray-300">Manage emergency escalation procedures and response protocols</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Protocol
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create Escalation Protocol</DialogTitle>
                <DialogDescription>Define a new emergency escalation protocol</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                <div>
                  <Label>Protocol Name</Label>
                  <Input placeholder="e.g., Critical Patient Emergency" />
                </div>
                
                <div>
                  <Label>Description</Label>
                  <Input placeholder="Brief description of when this protocol should be used" />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Category</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="medical">Medical Emergency</SelectItem>
                        <SelectItem value="security">Security Incident</SelectItem>
                        <SelectItem value="operational">Operational Failure</SelectItem>
                        <SelectItem value="administrative">Administrative Issue</SelectItem>
                        <SelectItem value="disaster">Disaster Response</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Priority Level</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="critical">Critical</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="low">Low</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <Label>Trigger Conditions</Label>
                  <Input placeholder="e.g., No response within 5 minutes" />
                </div>
                
                <div>
                  <Label>Initial Escalation Time (minutes)</Label>
                  <Input type="number" placeholder="5" />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
                <Button onClick={() => setShowAddDialog(false)}>Create Protocol</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          
          <Dialog open={showActivateDialog} onOpenChange={setShowActivateDialog}>
            <DialogTrigger asChild>
              <Button variant="outline" className="bg-red-50 text-red-600 hover:bg-red-100">
                <PlayCircle className="h-4 w-4 mr-2" />
                Activate Protocol
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Activate Escalation Protocol</DialogTitle>
                <DialogDescription>Manually trigger an escalation protocol</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Select Protocol</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Choose protocol to activate" />
                    </SelectTrigger>
                    <SelectContent>
                      {displayProtocols.filter(p => p.status === 'active').map((protocol) => (
                        <SelectItem key={protocol.id} value={protocol.id}>
                          {protocol.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Incident Description</Label>
                  <Input placeholder="Brief description of the emergency" />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowActivateDialog(false)}>Cancel</Button>
                <Button 
                  className="bg-red-600 hover:bg-red-700"
                  onClick={() => selectedProtocol && activateProtocol(selectedProtocol)}
                >
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Activate Now
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input 
            placeholder="Search protocols..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterCategory} onValueChange={setFilterCategory}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Categories</SelectItem>
            <SelectItem value="medical">Medical</SelectItem>
            <SelectItem value="security">Security</SelectItem>
            <SelectItem value="operational">Operational</SelectItem>
            <SelectItem value="administrative">Administrative</SelectItem>
            <SelectItem value="disaster">Disaster</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Active Escalations */}
      {displayActiveEscalations.length > 0 && (
        <div className="space-y-4">
          <h4 className="text-lg font-semibold text-red-800">Active Escalations</h4>
          {displayActiveEscalations.map((escalation) => (
            <Card key={escalation.id} className="border-red-200 bg-red-50">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <h4 className="font-semibold text-lg">{escalation.protocolName}</h4>
                      <Badge className={getStatusColor(escalation.status)}>
                        {escalation.status}
                      </Badge>
                      <Badge className="bg-red-100 text-red-800">
                        Level {escalation.currentLevel}
                      </Badge>
                    </div>
                    <p className="text-gray-700 mb-2">{escalation.incidentDescription}</p>
                    <div className="text-sm text-gray-600">
                      Started: {new Date(escalation.startTime).toLocaleString()} • 
                      Duration: {calculateTimeSinceStart(escalation.startTime)} minutes
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  {/* Progress Bar */}
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Escalation Progress</span>
                      <span>Level {escalation.currentLevel} of 3</span>
                    </div>
                    <Progress value={(escalation.currentLevel / 3) * 100} className="h-2" />
                  </div>
                  
                  {/* Contacts Notified */}
                  <div>
                    <h5 className="font-medium text-sm mb-2">Contacts Notified</h5>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                      {escalation.contactsNotified.map((contact, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-white rounded">
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4" />
                            <span className="text-sm">{contact.contactName}</span>
                          </div>
                          <Badge className={
                            contact.responseStatus === 'responded' ? 'bg-green-100 text-green-800' :
                            contact.responseStatus === 'acknowledged' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-gray-100 text-gray-800'
                          }>
                            {contact.responseStatus}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Timeline */}
                  <div>
                    <h5 className="font-medium text-sm mb-2">Timeline</h5>
                    <div className="space-y-1">
                      {escalation.timeline.slice(-3).map((event, index) => (
                        <div key={index} className="flex items-center gap-2 text-sm">
                          <Clock className="h-3 w-3 text-gray-500" />
                          <span className="text-gray-600">{new Date(event.timestamp).toLocaleTimeString()}</span>
                          <ChevronRight className="h-3 w-3 text-gray-500" />
                          <span>{event.action}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-2 mt-6 pt-4 border-t border-red-200">
                  <Button size="sm" className="bg-green-600 hover:bg-green-700">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Resolve
                  </Button>
                  <Button size="sm" variant="outline">
                    <PauseCircle className="h-3 w-3 mr-1" />
                    Pause
                  </Button>
                  <Button size="sm" variant="outline">
                    <TrendingUp className="h-3 w-3 mr-1" />
                    Escalate
                  </Button>
                  <Button size="sm" variant="outline" className="text-red-600">
                    <XCircle className="h-3 w-3 mr-1" />
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Protocols Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {protocolsLoading ? (
          <div className="col-span-2 text-center py-8">Loading escalation protocols...</div>
        ) : filteredProtocols.length === 0 ? (
          <div className="col-span-2 text-center py-8">
            <Shield className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-medium mb-2">No escalation protocols found</h3>
            <p className="text-gray-500 mb-4">
              {searchTerm || filterCategory !== "all" 
                ? "Try adjusting your search or filter criteria"
                : "Create escalation protocols for emergency response"
              }
            </p>
            {!searchTerm && filterCategory === "all" && (
              <Button onClick={() => setShowAddDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create First Protocol
              </Button>
            )}
          </div>
        ) : (
          filteredProtocols.map((protocol) => (
            <Card key={protocol.id}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-3">
                    <div className="text-2xl">{getCategoryIcon(protocol.category)}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold">{protocol.name}</h4>
                        <Badge className={getStatusColor(protocol.status)}>
                          {protocol.status}
                        </Badge>
                        <Badge className={getPriorityColor(protocol.priority)}>
                          {protocol.priority}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{protocol.description}</p>
                      <p className="text-sm text-gray-500 capitalize">{protocol.category} Protocol</p>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-3">
                  {/* Trigger Conditions */}
                  <div>
                    <h5 className="font-medium text-sm mb-2">Trigger Conditions</h5>
                    <div className="space-y-1">
                      {protocol.triggerConditions.slice(0, 2).map((trigger, index) => (
                        <div key={index} className="text-sm text-gray-600">
                          • {trigger.condition}: {trigger.value}
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Escalation Levels */}
                  <div>
                    <h5 className="font-medium text-sm mb-2">Escalation Levels</h5>
                    <div className="space-y-2">
                      {protocol.escalationLevels.map((level) => (
                        <div key={level.level} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                          <div className="flex items-center gap-2">
                            <Badge variant="outline" className="text-xs">L{level.level}</Badge>
                            <span className="text-sm">{level.name}</span>
                          </div>
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Clock className="h-3 w-3" />
                            {level.timeToEscalate} min
                            <span className="text-gray-400">•</span>
                            {level.contacts.length} contacts
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  {/* Statistics */}
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Activations:</span>
                      <span className="ml-2 font-medium">{protocol.activationCount}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Success Rate:</span>
                      <span className="ml-2 font-medium text-green-600">{protocol.successRate}%</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Avg Resolution:</span>
                      <span className="ml-2 font-medium">{protocol.averageResolutionTime} min</span>
                    </div>
                    {protocol.lastActivated && (
                      <div>
                        <span className="text-gray-600">Last Used:</span>
                        <span className="ml-2 font-medium">
                          {new Date(protocol.lastActivated).toLocaleDateString()}
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                
                <div className="flex gap-2 mt-6 pt-4 border-t">
                  <Button 
                    size="sm"
                    disabled={protocol.status !== 'active'}
                    onClick={() => {
                      setSelectedProtocol(protocol);
                      setShowActivateDialog(true);
                    }}
                  >
                    <PlayCircle className="h-3 w-3 mr-1" />
                    Activate
                  </Button>
                  <Button variant="outline" size="sm">
                    <Edit className="h-3 w-3 mr-1" />
                    Edit
                  </Button>
                  <Button variant="outline" size="sm">
                    <Settings className="h-3 w-3 mr-1" />
                    Configure
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}