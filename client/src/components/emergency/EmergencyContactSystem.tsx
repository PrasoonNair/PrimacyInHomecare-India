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
import { 
  Phone, 
  Plus, 
  Edit, 
  Trash2, 
  Search,
  Users,
  Shield,
  Clock,
  AlertTriangle,
  CheckCircle,
  Settings,
  UserPlus,
  PhoneCall,
  Mail,
  MessageSquare
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface EmergencyContact {
  id: string;
  name: string;
  role: string;
  department: string;
  priority: "primary" | "secondary" | "backup";
  contactMethods: {
    phone: string;
    mobile: string;
    email: string;
    whatsapp?: string;
    emergencyPhone?: string;
  };
  availability: {
    workHours: {
      start: string;
      end: string;
      days: string[];
    };
    onCall: boolean;
    onCallSchedule?: {
      start: string;
      end: string;
    };
    timeZone: string;
  };
  specialties: string[];
  location: {
    building: string;
    floor: string;
    room: string;
    address: string;
  };
  emergencyRole: "first_responder" | "specialist" | "coordinator" | "escalation" | "support";
  responseTime: number; // in minutes
  languages: string[];
  certifications: string[];
  status: "available" | "busy" | "unavailable" | "off_duty";
  lastContacted?: string;
  notes?: string;
}

interface ContactGroup {
  id: string;
  name: string;
  description: string;
  type: "emergency_response" | "medical_team" | "administration" | "external" | "family";
  contacts: string[]; // contact IDs
  escalationOrder: string[];
  isActive: boolean;
  notificationSettings: {
    simultaneousNotification: boolean;
    escalationDelay: number; // minutes
    maxAttempts: number;
  };
}

export default function EmergencyContactSystem() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showGroupDialog, setShowGroupDialog] = useState(false);
  const [selectedContact, setSelectedContact] = useState<EmergencyContact | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("all");

  // Fetch emergency contacts
  const { data: contacts = [], isLoading: contactsLoading } = useQuery({
    queryKey: ["/api/emergency/contacts"],
    queryFn: () => apiRequest("GET", "/api/emergency/contacts").then(res => res.json())
  });

  // Fetch contact groups
  const { data: groups = [], isLoading: groupsLoading } = useQuery({
    queryKey: ["/api/emergency/contact-groups"],
    queryFn: () => apiRequest("GET", "/api/emergency/contact-groups").then(res => res.json())
  });

  const mockContacts: EmergencyContact[] = [
    {
      id: "1",
      name: "Dr. Priya Sharma",
      role: "Chief Medical Officer",
      department: "Emergency Medicine",
      priority: "primary",
      contactMethods: {
        phone: "+91-11-2345-6789",
        mobile: "+91-9876543210",
        email: "priya.sharma@hospital.com",
        whatsapp: "+91-9876543210",
        emergencyPhone: "+91-9876543211"
      },
      availability: {
        workHours: {
          start: "08:00",
          end: "18:00",
          days: ["monday", "tuesday", "wednesday", "thursday", "friday"]
        },
        onCall: true,
        onCallSchedule: {
          start: "2025-01-11T20:00:00Z",
          end: "2025-01-12T08:00:00Z"
        },
        timeZone: "Asia/Kolkata"
      },
      specialties: ["Emergency Medicine", "Trauma", "Critical Care"],
      location: {
        building: "Main Hospital",
        floor: "3rd Floor",
        room: "Room 301",
        address: "AIIMS Hospital, New Delhi"
      },
      emergencyRole: "first_responder",
      responseTime: 5,
      languages: ["English", "Hindi", "Tamil"],
      certifications: ["MBBS", "MD Emergency Medicine", "ACLS", "ATLS"],
      status: "available",
      lastContacted: "2025-01-11T10:30:00Z",
      notes: "Primary emergency contact for all critical situations"
    },
    {
      id: "2",
      name: "Nurse Anita Desai",
      role: "Emergency Nurse Supervisor",
      department: "Emergency Department",
      priority: "primary",
      contactMethods: {
        phone: "+91-11-2345-6790",
        mobile: "+91-9876543212",
        email: "anita.desai@hospital.com",
        whatsapp: "+91-9876543212"
      },
      availability: {
        workHours: {
          start: "06:00",
          end: "18:00",
          days: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday"]
        },
        onCall: false,
        timeZone: "Asia/Kolkata"
      },
      specialties: ["Emergency Nursing", "Trauma Care", "Patient Assessment"],
      location: {
        building: "Main Hospital",
        floor: "Ground Floor",
        room: "Emergency Department",
        address: "AIIMS Hospital, New Delhi"
      },
      emergencyRole: "first_responder",
      responseTime: 3,
      languages: ["English", "Hindi", "Gujarati"],
      certifications: ["BSc Nursing", "Emergency Nursing Certification", "BLS", "ACLS"],
      status: "busy",
      lastContacted: "2025-01-11T08:15:00Z"
    },
    {
      id: "3",
      name: "Dr. Rajesh Kumar",
      role: "Security Supervisor",
      department: "Hospital Security",
      priority: "secondary",
      contactMethods: {
        phone: "+91-11-2345-6791",
        mobile: "+91-9876543213",
        email: "rajesh.kumar@hospital.com"
      },
      availability: {
        workHours: {
          start: "00:00",
          end: "23:59",
          days: ["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"]
        },
        onCall: true,
        timeZone: "Asia/Kolkata"
      },
      specialties: ["Hospital Security", "Emergency Response", "Crowd Control"],
      location: {
        building: "Main Hospital",
        floor: "Ground Floor",
        room: "Security Office",
        address: "AIIMS Hospital, New Delhi"
      },
      emergencyRole: "support",
      responseTime: 2,
      languages: ["English", "Hindi"],
      certifications: ["Security Training", "Emergency Response", "First Aid"],
      status: "available"
    },
    {
      id: "4",
      name: "Admin Suresh Patel",
      role: "Hospital Administrator",
      department: "Administration",
      priority: "backup",
      contactMethods: {
        phone: "+91-11-2345-6792",
        mobile: "+91-9876543214",
        email: "suresh.patel@hospital.com"
      },
      availability: {
        workHours: {
          start: "09:00",
          end: "17:00",
          days: ["monday", "tuesday", "wednesday", "thursday", "friday"]
        },
        onCall: false,
        timeZone: "Asia/Kolkata"
      },
      specialties: ["Hospital Administration", "Resource Management", "Coordination"],
      location: {
        building: "Administrative Block",
        floor: "2nd Floor",
        room: "Admin Office",
        address: "AIIMS Hospital, New Delhi"
      },
      emergencyRole: "coordinator",
      responseTime: 15,
      languages: ["English", "Hindi"],
      certifications: ["Hospital Administration", "MBA Healthcare"],
      status: "off_duty"
    }
  ];

  const mockGroups: ContactGroup[] = [
    {
      id: "1",
      name: "Emergency Response Team",
      description: "Primary emergency response team for critical situations",
      type: "emergency_response",
      contacts: ["1", "2"],
      escalationOrder: ["1", "2"],
      isActive: true,
      notificationSettings: {
        simultaneousNotification: true,
        escalationDelay: 3,
        maxAttempts: 3
      }
    },
    {
      id: "2",
      name: "Security & Support",
      description: "Security and administrative support team",
      type: "administration",
      contacts: ["3", "4"],
      escalationOrder: ["3", "4"],
      isActive: true,
      notificationSettings: {
        simultaneousNotification: false,
        escalationDelay: 5,
        maxAttempts: 2
      }
    }
  ];

  const displayContacts = contacts.length > 0 ? contacts : mockContacts;
  const displayGroups = groups.length > 0 ? groups : mockGroups;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available": return "bg-green-100 text-green-800";
      case "busy": return "bg-yellow-100 text-yellow-800";
      case "unavailable": return "bg-red-100 text-red-800";
      case "off_duty": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "primary": return "bg-red-100 text-red-800";
      case "secondary": return "bg-yellow-100 text-yellow-800";
      case "backup": return "bg-blue-100 text-blue-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getRoleIcon = (role: string) => {
    switch (role) {
      case "first_responder": return "🚑";
      case "specialist": return "👨‍⚕️";
      case "coordinator": return "👥";
      case "escalation": return "⚡";
      case "support": return "🛡️";
      default: return "👤";
    }
  };

  const filteredContacts = displayContacts.filter(contact => {
    const matchesSearch = contact.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         contact.role.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         contact.department.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterRole === "all" || contact.emergencyRole === filterRole;
    
    return matchesSearch && matchesFilter;
  });

  const contactEmergency = (contact: EmergencyContact, method: string) => {
    toast({
      title: "Emergency Contact Initiated",
      description: `Contacting ${contact.name} via ${method}`,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Emergency Contact System</h3>
          <p className="text-gray-600 dark:text-gray-300">Manage emergency contacts and response teams</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button>
                <UserPlus className="h-4 w-4 mr-2" />
                Add Contact
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add Emergency Contact</DialogTitle>
                <DialogDescription>Add a new emergency contact to the system</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Full Name</Label>
                    <Input placeholder="e.g., Dr. John Smith" />
                  </div>
                  <div>
                    <Label>Role/Title</Label>
                    <Input placeholder="e.g., Emergency Physician" />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Department</Label>
                    <Input placeholder="e.g., Emergency Medicine" />
                  </div>
                  <div>
                    <Label>Priority Level</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select priority" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="primary">Primary</SelectItem>
                        <SelectItem value="secondary">Secondary</SelectItem>
                        <SelectItem value="backup">Backup</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Mobile Phone</Label>
                    <Input placeholder="+91-9876543210" />
                  </div>
                  <div>
                    <Label>Office Phone</Label>
                    <Input placeholder="+91-11-2345-6789" />
                  </div>
                </div>
                
                <div>
                  <Label>Email Address</Label>
                  <Input placeholder="john.smith@hospital.com" />
                </div>
                
                <div>
                  <Label>Emergency Role</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select emergency role" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="first_responder">First Responder</SelectItem>
                      <SelectItem value="specialist">Medical Specialist</SelectItem>
                      <SelectItem value="coordinator">Emergency Coordinator</SelectItem>
                      <SelectItem value="escalation">Escalation Contact</SelectItem>
                      <SelectItem value="support">Support Staff</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Building/Location</Label>
                    <Input placeholder="Main Hospital Building" />
                  </div>
                  <div>
                    <Label>Expected Response Time (minutes)</Label>
                    <Input type="number" placeholder="5" />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
                <Button onClick={() => setShowAddDialog(false)}>Add Contact</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          
          <Dialog open={showGroupDialog} onOpenChange={setShowGroupDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Users className="h-4 w-4 mr-2" />
                Manage Groups
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>Emergency Contact Groups</DialogTitle>
                <DialogDescription>Manage emergency response teams and contact groups</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                {displayGroups.map((group) => (
                  <Card key={group.id}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium">{group.name}</h4>
                          <p className="text-sm text-gray-600">{group.description}</p>
                          <div className="flex items-center gap-2 mt-2">
                            <Badge variant="outline">{group.type.replace('_', ' ')}</Badge>
                            <Badge className={group.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                              {group.isActive ? 'Active' : 'Inactive'}
                            </Badge>
                            <span className="text-sm text-gray-500">{group.contacts.length} contacts</span>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button size="sm" variant="outline">
                            <Settings className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowGroupDialog(false)}>Close</Button>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Group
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
            placeholder="Search contacts by name, role, or department..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterRole} onValueChange={setFilterRole}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Roles</SelectItem>
            <SelectItem value="first_responder">First Responders</SelectItem>
            <SelectItem value="specialist">Specialists</SelectItem>
            <SelectItem value="coordinator">Coordinators</SelectItem>
            <SelectItem value="escalation">Escalation</SelectItem>
            <SelectItem value="support">Support</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Emergency Contacts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {contactsLoading ? (
          <div className="col-span-2 text-center py-8">Loading emergency contacts...</div>
        ) : filteredContacts.length === 0 ? (
          <div className="col-span-2 text-center py-8">
            <Phone className="h-12 w-12 mx-auto mb-4 text-gray-400" />
            <h3 className="text-lg font-medium mb-2">No emergency contacts found</h3>
            <p className="text-gray-500 mb-4">
              {searchTerm || filterRole !== "all" 
                ? "Try adjusting your search or filter criteria"
                : "Add emergency contacts to build your response team"
              }
            </p>
            {!searchTerm && filterRole === "all" && (
              <Button onClick={() => setShowAddDialog(true)}>
                <UserPlus className="h-4 w-4 mr-2" />
                Add First Contact
              </Button>
            )}
          </div>
        ) : (
          filteredContacts.map((contact) => (
            <Card key={contact.id} className="relative">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-3">
                    <div className="text-2xl">{getRoleIcon(contact.emergencyRole)}</div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold text-lg">{contact.name}</h4>
                        <Badge className={getStatusColor(contact.status)}>
                          {contact.status.replace('_', ' ')}
                        </Badge>
                        {contact.availability.onCall && (
                          <Badge className="bg-blue-100 text-blue-800">On Call</Badge>
                        )}
                      </div>
                      <p className="text-gray-600 mb-1">{contact.role}</p>
                      <p className="text-sm text-gray-500">{contact.department}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge className={getPriorityColor(contact.priority)}>
                          {contact.priority}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {contact.emergencyRole.replace('_', ' ')}
                        </Badge>
                        <span className="text-sm text-gray-500">
                          {contact.responseTime}min response
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-3">
                  {/* Contact Methods */}
                  <div>
                    <h5 className="font-medium text-sm mb-2">Contact Methods</h5>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Mobile:</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-mono">{contact.contactMethods.mobile}</span>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => contactEmergency(contact, 'mobile')}
                          >
                            <PhoneCall className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      
                      {contact.contactMethods.emergencyPhone && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600 text-red-600">Emergency:</span>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-mono text-red-600">{contact.contactMethods.emergencyPhone}</span>
                            <Button 
                              size="sm" 
                              variant="outline"
                              className="border-red-200 text-red-600 hover:bg-red-50"
                              onClick={() => contactEmergency(contact, 'emergency')}
                            >
                              <PhoneCall className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">Email:</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-mono">{contact.contactMethods.email}</span>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => contactEmergency(contact, 'email')}
                          >
                            <Mail className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                      
                      {contact.contactMethods.whatsapp && (
                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">WhatsApp:</span>
                          <div className="flex items-center gap-2">
                            <span className="text-sm font-mono">{contact.contactMethods.whatsapp}</span>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => contactEmergency(contact, 'whatsapp')}
                            >
                              <MessageSquare className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Location */}
                  <div>
                    <h5 className="font-medium text-sm mb-1">Location</h5>
                    <p className="text-sm text-gray-600">
                      {contact.location.building}, {contact.location.floor}, {contact.location.room}
                    </p>
                  </div>
                  
                  {/* Specialties */}
                  {contact.specialties.length > 0 && (
                    <div>
                      <h5 className="font-medium text-sm mb-2">Specialties</h5>
                      <div className="flex flex-wrap gap-1">
                        {contact.specialties.slice(0, 3).map((specialty) => (
                          <Badge key={specialty} variant="outline" className="text-xs">
                            {specialty}
                          </Badge>
                        ))}
                        {contact.specialties.length > 3 && (
                          <Badge variant="outline" className="text-xs">
                            +{contact.specialties.length - 3} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {/* Availability */}
                  <div>
                    <h5 className="font-medium text-sm mb-1">Availability</h5>
                    <div className="text-sm text-gray-600">
                      <div>Work: {contact.availability.workHours.start} - {contact.availability.workHours.end}</div>
                      {contact.availability.onCall && contact.availability.onCallSchedule && (
                        <div className="text-blue-600">
                          On Call: {new Date(contact.availability.onCallSchedule.start).toLocaleString()} - 
                          {new Date(contact.availability.onCallSchedule.end).toLocaleString()}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {contact.lastContacted && (
                    <div className="text-sm text-gray-500">
                      Last contacted: {new Date(contact.lastContacted).toLocaleString()}
                    </div>
                  )}
                  
                  {contact.notes && (
                    <div className="p-2 bg-yellow-50 border border-yellow-200 rounded text-sm">
                      <strong>Notes:</strong> {contact.notes}
                    </div>
                  )}
                </div>
                
                <div className="flex gap-2 mt-6 pt-4 border-t">
                  <Button 
                    size="sm"
                    className="bg-red-600 hover:bg-red-700"
                    onClick={() => contactEmergency(contact, 'emergency_call')}
                  >
                    <PhoneCall className="h-3 w-3 mr-1" />
                    Emergency Call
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