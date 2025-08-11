import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { 
  Users, 
  MessageSquare, 
  Bell, 
  Share2, 
  Calendar, 
  FileText, 
  Heart,
  Plus,
  Settings,
  Phone,
  Mail,
  Eye,
  EyeOff,
  Shield,
  Clock,
  Send,
  UserPlus,
  Link2
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface FamilyMember {
  id: string;
  name: string;
  relationship: string;
  email: string;
  phone: string;
  avatar?: string;
  isActive: boolean;
  isPrimary: boolean;
  permissions: {
    viewMedicalRecords: boolean;
    receiveUpdates: boolean;
    scheduleAppointments: boolean;
    viewCarePlan: boolean;
    emergencyContact: boolean;
  };
  lastActivity: string;
  joinedDate: string;
}

interface FamilyUpdate {
  id: string;
  type: "care_update" | "appointment" | "medication" | "emergency" | "general";
  title: string;
  content: string;
  timestamp: string;
  author: string;
  authorRole: string;
  priority: "low" | "normal" | "high" | "urgent";
  isRead: boolean;
  attachments?: Array<{
    id: string;
    name: string;
    type: string;
    url: string;
  }>;
  recipients: string[];
}

export default function FamilyPortalCommunication() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("updates");
  const [showInviteDialog, setShowInviteDialog] = useState(false);
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [selectedMember, setSelectedMember] = useState<FamilyMember | null>(null);

  // Fetch family members
  const { data: familyMembers = [], isLoading: membersLoading } = useQuery({
    queryKey: ["/api/family/members"],
    queryFn: () => apiRequest("GET", "/api/family/members").then(res => res.json())
  });

  // Fetch family updates
  const { data: familyUpdates = [], isLoading: updatesLoading } = useQuery({
    queryKey: ["/api/family/updates"],
    queryFn: () => apiRequest("GET", "/api/family/updates").then(res => res.json())
  });

  // Send family update mutation
  const sendUpdateMutation = useMutation({
    mutationFn: (updateData: { title: string; content: string; type: string; recipients: string[] }) =>
      apiRequest("POST", "/api/family/updates", updateData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/family/updates"] });
      toast({
        title: "Update Sent",
        description: "Family update has been sent successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send family update. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Invite family member mutation
  const inviteMemberMutation = useMutation({
    mutationFn: (memberData: { name: string; email: string; relationship: string; permissions: any }) =>
      apiRequest("POST", "/api/family/invite", memberData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/family/members"] });
      setShowInviteDialog(false);
      toast({
        title: "Invitation Sent",
        description: "Family member invitation has been sent successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send invitation. Please try again.",
        variant: "destructive",
      });
    }
  });

  const mockFamilyMembers: FamilyMember[] = [
    {
      id: "1",
      name: "Aditi Patel",
      relationship: "Daughter",
      email: "aditi.patel@email.com",
      phone: "+91 98765 43210",
      avatar: "",
      isActive: true,
      isPrimary: true,
      permissions: {
        viewMedicalRecords: true,
        receiveUpdates: true,
        scheduleAppointments: true,
        viewCarePlan: true,
        emergencyContact: true
      },
      lastActivity: new Date(Date.now() - 3600000).toISOString(),
      joinedDate: "2024-01-15"
    },
    {
      id: "2",
      name: "Rahul Patel",
      relationship: "Son",
      email: "rahul.patel@email.com",
      phone: "+91 87654 32109",
      avatar: "",
      isActive: true,
      isPrimary: false,
      permissions: {
        viewMedicalRecords: false,
        receiveUpdates: true,
        scheduleAppointments: false,
        viewCarePlan: true,
        emergencyContact: true
      },
      lastActivity: new Date(Date.now() - 86400000).toISOString(),
      joinedDate: "2024-01-20"
    }
  ];

  const mockFamilyUpdates: FamilyUpdate[] = [
    {
      id: "1",
      type: "care_update",
      title: "Weekly Care Summary",
      content: "Ramesh has had a good week. His blood pressure is stable, and he's been taking his medications regularly. The physiotherapy sessions are showing positive results.",
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      author: "Dr. Priya Sharma",
      authorRole: "Primary Doctor",
      priority: "normal",
      isRead: false,
      recipients: ["1", "2"]
    },
    {
      id: "2",
      type: "appointment",
      title: "Upcoming Cardiology Appointment",
      content: "Reminder: Ramesh has a cardiology appointment scheduled for tomorrow at 10:00 AM. Please ensure he brings his current medications list.",
      timestamp: new Date(Date.now() - 7200000).toISOString(),
      author: "Nurse Anita Desai",
      authorRole: "Care Coordinator",
      priority: "high",
      isRead: true,
      recipients: ["1"]
    }
  ];

  const displayMembers = familyMembers.length > 0 ? familyMembers : mockFamilyMembers;
  const displayUpdates = familyUpdates.length > 0 ? familyUpdates : mockFamilyUpdates;

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffHours = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60));
    
    if (diffHours < 1) return "Just now";
    if (diffHours < 24) return `${diffHours}h ago`;
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "bg-red-100 text-red-800 border-red-200";
      case "high": return "bg-orange-100 text-orange-800 border-orange-200";
      case "normal": return "bg-blue-100 text-blue-800 border-blue-200";
      case "low": return "bg-gray-100 text-gray-800 border-gray-200";
      default: return "bg-blue-100 text-blue-800 border-blue-200";
    }
  };

  const getUpdateTypeIcon = (type: string) => {
    switch (type) {
      case "care_update": return <Heart className="h-4 w-4" />;
      case "appointment": return <Calendar className="h-4 w-4" />;
      case "medication": return <FileText className="h-4 w-4" />;
      case "emergency": return <Bell className="h-4 w-4" />;
      default: return <MessageSquare className="h-4 w-4" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Family Portal Communication</h3>
          <p className="text-gray-600 dark:text-gray-300">Keep family members informed and engaged in care</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showInviteDialog} onOpenChange={setShowInviteDialog}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <UserPlus className="h-4 w-4" />
                Invite Member
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Invite Family Member</DialogTitle>
                <DialogDescription>
                  Send an invitation to a family member to join the care portal
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="name">Full Name</Label>
                  <Input placeholder="Enter full name" />
                </div>
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input type="email" placeholder="Enter email address" />
                </div>
                <div>
                  <Label htmlFor="relationship">Relationship</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select relationship" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="spouse">Spouse</SelectItem>
                      <SelectItem value="child">Child</SelectItem>
                      <SelectItem value="parent">Parent</SelectItem>
                      <SelectItem value="sibling">Sibling</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Permissions</Label>
                  <div className="space-y-2 mt-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm">View Medical Records</span>
                      <Switch />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Receive Updates</span>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm">Schedule Appointments</span>
                      <Switch />
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" onClick={() => setShowInviteDialog(false)}>
                  Send Invitation
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Portal Settings
          </Button>
        </div>
      </div>

      {/* Family Portal Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Users className="h-8 w-8 mx-auto mb-2 text-blue-500" />
            <div className="text-2xl font-bold text-blue-600">{displayMembers.length}</div>
            <div className="text-sm text-gray-600">Family Members</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Bell className="h-8 w-8 mx-auto mb-2 text-green-500" />
            <div className="text-2xl font-bold text-green-600">{displayUpdates.filter(u => !u.isRead).length}</div>
            <div className="text-sm text-gray-600">Unread Updates</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Share2 className="h-8 w-8 mx-auto mb-2 text-purple-500" />
            <div className="text-2xl font-bold text-purple-600">12</div>
            <div className="text-sm text-gray-600">Shared Documents</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <MessageSquare className="h-8 w-8 mx-auto mb-2 text-orange-500" />
            <div className="text-2xl font-bold text-orange-600">24</div>
            <div className="text-sm text-gray-600">Messages Sent</div>
          </CardContent>
        </Card>
      </div>

      {/* Family Portal Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="updates">Updates</TabsTrigger>
          <TabsTrigger value="members">Members</TabsTrigger>
          <TabsTrigger value="sharing">Sharing</TabsTrigger>
          <TabsTrigger value="privacy">Privacy</TabsTrigger>
        </TabsList>

        {/* Family Updates */}
        <TabsContent value="updates" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Family Updates
              </CardTitle>
              <CardDescription>
                Care updates, appointment reminders, and important notifications for family members
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-4 p-4 border rounded-lg">
                <Avatar className="h-10 w-10">
                  <AvatarFallback>YU</AvatarFallback>
                </Avatar>
                <div className="flex-1 space-y-2">
                  <Input placeholder="Share an update with family members..." />
                  <div className="flex items-center justify-between">
                    <div className="flex gap-2">
                      <Select defaultValue="care_update">
                        <SelectTrigger className="w-40">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="care_update">Care Update</SelectItem>
                          <SelectItem value="appointment">Appointment</SelectItem>
                          <SelectItem value="medication">Medication</SelectItem>
                          <SelectItem value="general">General</SelectItem>
                        </SelectContent>
                      </Select>
                      <Select defaultValue="all">
                        <SelectTrigger className="w-40">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Members</SelectItem>
                          <SelectItem value="primary">Primary Contact</SelectItem>
                          <SelectItem value="emergency">Emergency Contacts</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <Button size="sm">
                      <Send className="h-4 w-4 mr-2" />
                      Send Update
                    </Button>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                {displayUpdates.map((update) => (
                  <div key={update.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          {getUpdateTypeIcon(update.type)}
                          <h4 className="font-medium">{update.title}</h4>
                        </div>
                        <Badge className={`text-xs ${getPriorityColor(update.priority)}`}>
                          {update.priority}
                        </Badge>
                        {!update.isRead && (
                          <Badge variant="destructive" className="text-xs">New</Badge>
                        )}
                      </div>
                      <span className="text-sm text-gray-500">{formatTimestamp(update.timestamp)}</span>
                    </div>
                    
                    <p className="text-gray-700 dark:text-gray-300 mb-3">{update.content}</p>
                    
                    <div className="flex items-center justify-between text-sm text-gray-500">
                      <div className="flex items-center gap-2">
                        <span>By {update.author}</span>
                        <span>•</span>
                        <span>{update.authorRole}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        <span>{update.recipients.length} recipients</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Family Members */}
        <TabsContent value="members" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Family Members
              </CardTitle>
              <CardDescription>
                Manage family member access and permissions
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {displayMembers.map((member) => (
                <div key={member.id} className="border rounded-lg p-4">
                  <div className="flex items-start gap-4">
                    <Avatar className="h-12 w-12">
                      <AvatarImage src={member.avatar} />
                      <AvatarFallback>{member.name.charAt(0)}</AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-medium">{member.name}</h4>
                        {member.isPrimary && (
                          <Badge variant="default">Primary Contact</Badge>
                        )}
                        <Badge variant={member.isActive ? "default" : "secondary"}>
                          {member.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div className="space-y-1">
                          <p className="text-sm text-gray-600">Relationship: {member.relationship}</p>
                          <p className="text-sm text-gray-600 flex items-center gap-1">
                            <Mail className="h-3 w-3" />
                            {member.email}
                          </p>
                          <p className="text-sm text-gray-600 flex items-center gap-1">
                            <Phone className="h-3 w-3" />
                            {member.phone}
                          </p>
                        </div>
                        <div className="space-y-1">
                          <p className="text-sm text-gray-600">Joined: {new Date(member.joinedDate).toLocaleDateString()}</p>
                          <p className="text-sm text-gray-600">Last Active: {formatTimestamp(member.lastActivity)}</p>
                        </div>
                      </div>
                      
                      <div className="mb-4">
                        <h5 className="text-sm font-medium mb-2">Permissions</h5>
                        <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                          {Object.entries(member.permissions).map(([permission, enabled]) => (
                            <div key={permission} className="flex items-center gap-2 text-sm">
                              {enabled ? (
                                <Eye className="h-3 w-3 text-green-500" />
                              ) : (
                                <EyeOff className="h-3 w-3 text-gray-400" />
                              )}
                              <span className={enabled ? "text-green-700" : "text-gray-500"}>
                                {permission.replace(/([A-Z])/g, ' $1').replace(/^./, str => str.toUpperCase())}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" onClick={() => setSelectedMember(member)}>
                          <Settings className="h-3 w-3 mr-1" />
                          Edit Permissions
                        </Button>
                        <Button variant="outline" size="sm">
                          <MessageSquare className="h-3 w-3 mr-1" />
                          Send Message
                        </Button>
                        <Button variant="outline" size="sm">
                          <Link2 className="h-3 w-3 mr-1" />
                          Share Access Link
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Document Sharing */}
        <TabsContent value="sharing" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Share2 className="h-5 w-5" />
                Document Sharing
              </CardTitle>
              <CardDescription>
                Control what information and documents are shared with family members
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h4 className="font-medium">Shared Documents</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        <span className="font-medium">Care Plan Summary</span>
                      </div>
                      <Badge variant="outline">Shared</Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">Current care plan and treatment objectives</p>
                    <p className="text-xs text-gray-500">Shared with: All family members</p>
                  </div>
                  
                  <div className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-4 w-4" />
                        <span className="font-medium">Appointment Schedule</span>
                      </div>
                      <Badge variant="outline">Shared</Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-2">Upcoming appointments and visit schedule</p>
                    <p className="text-xs text-gray-500">Shared with: Primary contact only</p>
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <h4 className="font-medium">Sharing Rules</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Medical Test Results</p>
                      <p className="text-sm text-gray-600">Share laboratory and diagnostic test results</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Medication Updates</p>
                      <p className="text-sm text-gray-600">Notify about medication changes and reminders</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Emergency Contacts</p>
                      <p className="text-sm text-gray-600">Share emergency contact information</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Privacy Settings */}
        <TabsContent value="privacy" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Privacy & Security
              </CardTitle>
              <CardDescription>
                Configure privacy settings and access controls for family portal
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h4 className="font-medium">Access Controls</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Require Two-Factor Authentication</p>
                      <p className="text-sm text-gray-600">Require 2FA for all family member logins</p>
                    </div>
                    <Switch />
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Session Timeout</p>
                      <p className="text-sm text-gray-600">Automatically log out inactive users</p>
                    </div>
                    <Select defaultValue="30">
                      <SelectTrigger className="w-32">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="15">15 minutes</SelectItem>
                        <SelectItem value="30">30 minutes</SelectItem>
                        <SelectItem value="60">1 hour</SelectItem>
                        <SelectItem value="120">2 hours</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Audit Logging</p>
                      <p className="text-sm text-gray-600">Log all family member access and activities</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                </div>
              </div>
              
              <div className="space-y-4">
                <h4 className="font-medium">Communication Preferences</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">Email Notifications</p>
                      <p className="text-sm text-gray-600">Send email notifications for important updates</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">SMS Notifications</p>
                      <p className="text-sm text-gray-600">Send SMS notifications for urgent matters</p>
                    </div>
                    <Switch defaultChecked />
                  </div>
                  
                  <div className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">WhatsApp Integration</p>
                      <p className="text-sm text-gray-600">Enable WhatsApp for family communications</p>
                    </div>
                    <Switch />
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}