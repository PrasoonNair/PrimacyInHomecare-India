import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Checkbox } from "@/components/ui/checkbox";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  AlertTriangle, 
  Siren, 
  Phone, 
  MessageSquare, 
  Mail, 
  Users, 
  Clock, 
  Send,
  Plus,
  Settings,
  Shield,
  Target,
  Zap,
  History,
  CheckCircle,
  XCircle,
  Bell,
  Globe,
  Timer
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface EmergencyBroadcast {
  id: string;
  title: string;
  message: string;
  severity: "low" | "medium" | "high" | "critical";
  type: "medical" | "security" | "weather" | "system" | "general";
  status: "draft" | "active" | "resolved" | "cancelled";
  author: {
    id: string;
    name: string;
    role: string;
  };
  targetAudience: {
    roles: string[];
    districts: string[];
    specific_users?: string[];
    emergency_contacts: boolean;
  };
  channels: string[];
  escalationRules: {
    autoEscalate: boolean;
    escalateAfter: number; // minutes
    escalationLevels: Array<{
      level: number;
      delay: number;
      channels: string[];
      recipients: string[];
    }>;
  };
  acknowledgments: Array<{
    userId: string;
    userName: string;
    timestamp: string;
    response?: string;
  }>;
  statistics: {
    sent: number;
    delivered: number;
    acknowledged: number;
    failed: number;
  };
  createdAt: string;
  activatedAt?: string;
  resolvedAt?: string;
  expiresAt?: string;
}

interface EmergencyContact {
  id: string;
  name: string;
  role: string;
  phone: string;
  email: string;
  whatsapp?: string;
  priority: number;
  district?: string;
  isActive: boolean;
  isOnCall: boolean;
}

export default function EmergencyBroadcast() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showContactsDialog, setShowContactsDialog] = useState(false);
  const [selectedBroadcast, setSelectedBroadcast] = useState<EmergencyBroadcast | null>(null);
  const [emergencyLevel, setEmergencyLevel] = useState<"low" | "medium" | "high" | "critical">("medium");

  // Fetch emergency broadcasts
  const { data: broadcasts = [], isLoading } = useQuery({
    queryKey: ["/api/emergency/broadcasts"],
    queryFn: () => apiRequest("GET", "/api/emergency/broadcasts").then(res => res.json())
  });

  // Fetch emergency contacts
  const { data: contacts = [], isLoading: contactsLoading } = useQuery({
    queryKey: ["/api/emergency/contacts"],
    queryFn: () => apiRequest("GET", "/api/emergency/contacts").then(res => res.json())
  });

  // Create emergency broadcast mutation
  const createBroadcastMutation = useMutation({
    mutationFn: (broadcastData: any) =>
      apiRequest("POST", "/api/emergency/broadcasts", broadcastData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/emergency/broadcasts"] });
      setShowCreateDialog(false);
      toast({
        title: "Emergency Broadcast Created",
        description: "Emergency broadcast has been activated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create emergency broadcast. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Resolve emergency mutation
  const resolveBroadcastMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest("PATCH", `/api/emergency/broadcasts/${id}/resolve`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/emergency/broadcasts"] });
      toast({
        title: "Emergency Resolved",
        description: "Emergency broadcast has been resolved.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to resolve emergency broadcast.",
        variant: "destructive",
      });
    }
  });

  const mockBroadcasts: EmergencyBroadcast[] = [
    {
      id: "1",
      title: "Medical Emergency - Client Ramesh Patel",
      message: "Client Ramesh Patel has fallen and requires immediate medical attention. Care team member on-site has called ambulance. Family has been notified.",
      severity: "high",
      type: "medical",
      status: "active",
      author: {
        id: "1",
        name: "Nurse Anita Desai",
        role: "Care Team Member"
      },
      targetAudience: {
        roles: ["care_team_member", "administrator", "family_member"],
        districts: ["Mumbai"],
        emergency_contacts: true
      },
      channels: ["sms", "whatsapp", "phone", "in_app"],
      escalationRules: {
        autoEscalate: true,
        escalateAfter: 5,
        escalationLevels: [
          {
            level: 1,
            delay: 5,
            channels: ["sms", "whatsapp"],
            recipients: ["family_member"]
          },
          {
            level: 2,
            delay: 10,
            channels: ["phone", "sms"],
            recipients: ["administrator", "emergency_contacts"]
          }
        ]
      },
      acknowledgments: [
        {
          userId: "1",
          userName: "Dr. Priya Sharma",
          timestamp: new Date(Date.now() - 300000).toISOString(),
          response: "En route to location"
        }
      ],
      statistics: {
        sent: 8,
        delivered: 8,
        acknowledged: 3,
        failed: 0
      },
      createdAt: new Date(Date.now() - 900000).toISOString(),
      activatedAt: new Date(Date.now() - 900000).toISOString(),
      expiresAt: new Date(Date.now() + 3600000).toISOString()
    }
  ];

  const mockContacts: EmergencyContact[] = [
    {
      id: "1",
      name: "Dr. Priya Sharma",
      role: "Primary Doctor",
      phone: "+91 98765 43210",
      email: "priya.sharma@hospital.com",
      whatsapp: "+91 98765 43210",
      priority: 1,
      district: "Mumbai",
      isActive: true,
      isOnCall: true
    },
    {
      id: "2",
      name: "Emergency Response Team",
      role: "Emergency Services",
      phone: "+91 87654 32109",
      email: "emergency@mycareteam.com",
      priority: 2,
      isActive: true,
      isOnCall: true
    }
  ];

  const displayBroadcasts = broadcasts.length > 0 ? broadcasts : mockBroadcasts;
  const displayContacts = contacts.length > 0 ? contacts : mockContacts;

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical": return "bg-red-100 text-red-800 border-red-200";
      case "high": return "bg-orange-100 text-orange-800 border-orange-200";
      case "medium": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "low": return "bg-blue-100 text-blue-800 border-blue-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-red-100 text-red-800";
      case "resolved": return "bg-green-100 text-green-800";
      case "cancelled": return "bg-gray-100 text-gray-800";
      default: return "bg-yellow-100 text-yellow-800";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "medical": return <AlertTriangle className="h-4 w-4" />;
      case "security": return <Shield className="h-4 w-4" />;
      case "weather": return <Globe className="h-4 w-4" />;
      case "system": return <Settings className="h-4 w-4" />;
      default: return <Bell className="h-4 w-4" />;
    }
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMinutes = Math.floor((now.getTime() - date.getTime()) / (1000 * 60));
    
    if (diffMinutes < 1) return "Just now";
    if (diffMinutes < 60) return `${diffMinutes}m ago`;
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)}h ago`;
    return date.toLocaleDateString();
  };

  const getAcknowledgmentRate = (broadcast: EmergencyBroadcast) => {
    if (broadcast.statistics.sent === 0) return 0;
    return Math.round((broadcast.statistics.acknowledged / broadcast.statistics.sent) * 100);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Emergency Broadcast System</h3>
          <p className="text-gray-600 dark:text-gray-300">Immediate emergency notifications and crisis communication</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showContactsDialog} onOpenChange={setShowContactsDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Users className="h-4 w-4 mr-2" />
                Emergency Contacts
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>Emergency Contacts</DialogTitle>
                <DialogDescription>
                  Manage emergency contact list and on-call schedules
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                {displayContacts.map((contact) => (
                  <div key={contact.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback>{contact.name.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-medium">{contact.name}</h4>
                            {contact.isOnCall && (
                              <Badge className="bg-green-100 text-green-800">On Call</Badge>
                            )}
                            <Badge variant="outline">Priority {contact.priority}</Badge>
                          </div>
                          <p className="text-sm text-gray-600">{contact.role}</p>
                          <div className="space-y-1 mt-2">
                            <div className="flex items-center gap-2 text-sm">
                              <Phone className="h-3 w-3" />
                              <span>{contact.phone}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <Mail className="h-3 w-3" />
                              <span>{contact.email}</span>
                            </div>
                            {contact.whatsapp && (
                              <div className="flex items-center gap-2 text-sm">
                                <MessageSquare className="h-3 w-3" />
                                <span>{contact.whatsapp}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                      <Switch checked={contact.isActive} />
                    </div>
                  </div>
                ))}
              </div>
              <DialogFooter>
                <Button onClick={() => setShowContactsDialog(false)}>Close</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2 bg-red-600 hover:bg-red-700">
                <Siren className="h-4 w-4" />
                Emergency Broadcast
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle className="text-red-600">Create Emergency Broadcast</DialogTitle>
                <DialogDescription>
                  Create an immediate emergency notification to be sent across all channels
                </DialogDescription>
              </DialogHeader>
              
              <Alert className="border-red-200 bg-red-50">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <AlertTitle className="text-red-800">Emergency Protocol</AlertTitle>
                <AlertDescription className="text-red-700">
                  This will immediately notify all selected recipients. Use only for genuine emergencies.
                </AlertDescription>
              </Alert>
              
              <div className="space-y-4 max-h-96 overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="severity">Emergency Severity</Label>
                    <Select value={emergencyLevel} onValueChange={(value: any) => setEmergencyLevel(value)}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low - Information Only</SelectItem>
                        <SelectItem value="medium">Medium - Attention Required</SelectItem>
                        <SelectItem value="high">High - Urgent Response</SelectItem>
                        <SelectItem value="critical">Critical - Immediate Action</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="type">Emergency Type</Label>
                    <Select defaultValue="medical">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="medical">Medical Emergency</SelectItem>
                        <SelectItem value="security">Security Incident</SelectItem>
                        <SelectItem value="weather">Weather Alert</SelectItem>
                        <SelectItem value="system">System Emergency</SelectItem>
                        <SelectItem value="general">General Emergency</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="title">Emergency Title</Label>
                  <Input placeholder="Brief description of the emergency" />
                </div>
                
                <div>
                  <Label htmlFor="message">Emergency Message</Label>
                  <Textarea 
                    placeholder="Detailed emergency information and instructions"
                    rows={4}
                  />
                </div>
                
                <div>
                  <Label>Recipients</Label>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <Label className="text-sm">Target Roles</Label>
                      <div className="space-y-2 mt-1">
                        {["emergency_contacts", "care_team_member", "administrator", "family_member"].map((role) => (
                          <div key={role} className="flex items-center space-x-2">
                            <Checkbox id={role} defaultChecked={role === "emergency_contacts"} />
                            <Label htmlFor={role} className="text-sm capitalize">
                              {role.replace(/_/g, ' ')}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm">Communication Channels</Label>
                      <div className="space-y-2 mt-1">
                        {[
                          { id: "phone", label: "Phone Call", icon: <Phone className="h-4 w-4" /> },
                          { id: "sms", label: "SMS", icon: <MessageSquare className="h-4 w-4" /> },
                          { id: "whatsapp", label: "WhatsApp", icon: <MessageSquare className="h-4 w-4" /> },
                          { id: "email", label: "Email", icon: <Mail className="h-4 w-4" /> }
                        ].map((channel) => (
                          <div key={channel.id} className="flex items-center space-x-2">
                            <Checkbox id={channel.id} defaultChecked />
                            {channel.icon}
                            <Label htmlFor={channel.id} className="text-sm">
                              {channel.label}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="border rounded-lg p-4 bg-yellow-50">
                  <div className="flex items-center gap-2 mb-2">
                    <Timer className="h-4 w-4 text-yellow-600" />
                    <Label className="font-medium">Auto-Escalation Settings</Label>
                  </div>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>Enable Auto-Escalation</Label>
                      <Switch defaultChecked />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label className="text-sm">Escalate After (minutes)</Label>
                        <Input type="number" defaultValue="5" />
                      </div>
                      <div>
                        <Label className="text-sm">Max Escalation Levels</Label>
                        <Input type="number" defaultValue="3" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                  Cancel
                </Button>
                <Button 
                  className="bg-red-600 hover:bg-red-700"
                  onClick={() => setShowCreateDialog(false)}
                >
                  <Siren className="h-4 w-4 mr-2" />
                  Send Emergency Broadcast
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Active Emergencies Alert */}
      {displayBroadcasts.some(b => b.status === "active") && (
        <Alert className="border-red-200 bg-red-50">
          <Siren className="h-4 w-4 text-red-600" />
          <AlertTitle className="text-red-800">Active Emergency</AlertTitle>
          <AlertDescription className="text-red-700">
            There are {displayBroadcasts.filter(b => b.status === "active").length} active emergency broadcasts requiring attention.
          </AlertDescription>
        </Alert>
      )}

      {/* Emergency Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-red-500" />
            <div className="text-2xl font-bold text-red-600">
              {displayBroadcasts.filter(b => b.status === "active").length}
            </div>
            <div className="text-sm text-gray-600">Active Emergencies</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Users className="h-8 w-8 mx-auto mb-2 text-blue-500" />
            <div className="text-2xl font-bold text-blue-600">{displayContacts.length}</div>
            <div className="text-sm text-gray-600">Emergency Contacts</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <CheckCircle className="h-8 w-8 mx-auto mb-2 text-green-500" />
            <div className="text-2xl font-bold text-green-600">
              {displayBroadcasts.filter(b => b.status === "resolved").length}
            </div>
            <div className="text-sm text-gray-600">Resolved Today</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Clock className="h-8 w-8 mx-auto mb-2 text-orange-500" />
            <div className="text-2xl font-bold text-orange-600">
              {displayBroadcasts.length > 0 
                ? Math.round(displayBroadcasts.reduce((acc, b) => acc + (b.statistics.acknowledged / b.statistics.sent * 100), 0) / displayBroadcasts.length)
                : 0}%
            </div>
            <div className="text-sm text-gray-600">Avg Response Rate</div>
          </CardContent>
        </Card>
      </div>

      {/* Emergency Broadcasts List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="text-center py-8">Loading emergency broadcasts...</div>
        ) : displayBroadcasts.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Shield className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium mb-2">No emergency broadcasts</h3>
              <p className="text-gray-500">Emergency broadcasts will appear here when created</p>
            </CardContent>
          </Card>
        ) : (
          displayBroadcasts.map((broadcast) => (
            <Card key={broadcast.id} className={`${broadcast.status === "active" ? "border-red-200 bg-red-50" : ""}`}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="flex items-center gap-2">
                      {getTypeIcon(broadcast.type)}
                      {broadcast.status === "active" && <Siren className="h-4 w-4 text-red-600 animate-pulse" />}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold">{broadcast.title}</h3>
                        <Badge className={getSeverityColor(broadcast.severity)}>
                          {broadcast.severity}
                        </Badge>
                        <Badge className={getStatusColor(broadcast.status)}>
                          {broadcast.status}
                        </Badge>
                      </div>
                      <p className="text-gray-700 dark:text-gray-300 mb-3">{broadcast.message}</p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600 mb-4">
                        <div>
                          <strong>Created by:</strong> {broadcast.author.name} ({broadcast.author.role})
                        </div>
                        <div>
                          <strong>Activated:</strong> {broadcast.activatedAt ? formatTimestamp(broadcast.activatedAt) : "Not activated"}
                        </div>
                        <div>
                          <strong>Channels:</strong> {broadcast.channels.join(', ')}
                        </div>
                      </div>
                      
                      {/* Statistics */}
                      <div className="grid grid-cols-4 gap-4 text-center py-3 border rounded-lg bg-gray-50">
                        <div>
                          <div className="text-lg font-bold text-blue-600">{broadcast.statistics.sent}</div>
                          <div className="text-xs text-gray-600">Sent</div>
                        </div>
                        <div>
                          <div className="text-lg font-bold text-green-600">{broadcast.statistics.delivered}</div>
                          <div className="text-xs text-gray-600">Delivered</div>
                        </div>
                        <div>
                          <div className="text-lg font-bold text-orange-600">{broadcast.statistics.acknowledged}</div>
                          <div className="text-xs text-gray-600">Acknowledged</div>
                        </div>
                        <div>
                          <div className="text-lg font-bold text-purple-600">{getAcknowledgmentRate(broadcast)}%</div>
                          <div className="text-xs text-gray-600">Response Rate</div>
                        </div>
                      </div>
                      
                      {/* Acknowledgments */}
                      {broadcast.acknowledgments.length > 0 && (
                        <div className="mt-4">
                          <Label className="text-sm font-medium">Recent Acknowledgments:</Label>
                          <div className="space-y-2 mt-2">
                            {broadcast.acknowledgments.slice(0, 3).map((ack, index) => (
                              <div key={index} className="flex items-center gap-2 text-sm">
                                <CheckCircle className="h-3 w-3 text-green-600" />
                                <span className="font-medium">{ack.userName}</span>
                                <span className="text-gray-500">• {formatTimestamp(ack.timestamp)}</span>
                                {ack.response && (
                                  <span className="text-gray-700">• {ack.response}</span>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex flex-col gap-2">
                    {broadcast.status === "active" && (
                      <Button 
                        className="bg-green-600 hover:bg-green-700"
                        onClick={() => resolveBroadcastMutation.mutate(broadcast.id)}
                        disabled={resolveBroadcastMutation.isPending}
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Resolve
                      </Button>
                    )}
                    <Button variant="outline" size="sm">
                      <History className="h-4 w-4 mr-2" />
                      View Details
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}