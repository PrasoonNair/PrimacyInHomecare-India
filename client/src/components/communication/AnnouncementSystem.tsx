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
import { 
  Megaphone, 
  Plus, 
  Send, 
  Calendar, 
  Users, 
  Eye, 
  Edit, 
  Trash2,
  Clock,
  Bell,
  Globe,
  MessageSquare,
  Phone,
  Mail,
  Target,
  CheckCircle,
  XCircle,
  Pause,
  Play,
  BarChart3
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface Announcement {
  id: string;
  title: string;
  content: string;
  type: "general" | "urgent" | "policy" | "celebration" | "maintenance";
  status: "draft" | "scheduled" | "active" | "paused" | "completed";
  priority: "low" | "normal" | "high" | "urgent";
  author: {
    id: string;
    name: string;
    role: string;
    avatar?: string;
  };
  targetAudience: {
    roles: string[];
    districts: string[];
    departments: string[];
    specific_users?: string[];
  };
  channels: string[];
  scheduledDate?: string;
  expiryDate?: string;
  publishedDate?: string;
  statistics: {
    sent: number;
    delivered: number;
    read: number;
    clicked: number;
  };
  attachments?: Array<{
    id: string;
    name: string;
    type: string;
    url: string;
  }>;
  createdAt: string;
  updatedAt: string;
}

export default function AnnouncementSystem() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [selectedAnnouncement, setSelectedAnnouncement] = useState<Announcement | null>(null);
  const [filterStatus, setFilterStatus] = useState("all");
  const [filterType, setFilterType] = useState("all");

  // Fetch announcements
  const { data: announcements = [], isLoading } = useQuery({
    queryKey: ["/api/announcements"],
    queryFn: () => apiRequest("GET", "/api/announcements").then(res => res.json())
  });

  // Create announcement mutation
  const createAnnouncementMutation = useMutation({
    mutationFn: (announcementData: any) =>
      apiRequest("POST", "/api/announcements", announcementData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/announcements"] });
      setShowCreateDialog(false);
      toast({
        title: "Announcement Created",
        description: "Your announcement has been created successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create announcement. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Send announcement mutation
  const sendAnnouncementMutation = useMutation({
    mutationFn: (id: string) =>
      apiRequest("POST", `/api/announcements/${id}/send`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/announcements"] });
      toast({
        title: "Announcement Sent",
        description: "Your announcement has been sent successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send announcement. Please try again.",
        variant: "destructive",
      });
    }
  });

  const mockAnnouncements: Announcement[] = [
    {
      id: "1",
      title: "New Care Protocol Implementation",
      content: "We are implementing new care protocols starting next week. All care team members are required to attend the training session scheduled for Monday, January 15th at 10:00 AM.",
      type: "policy",
      status: "active",
      priority: "high",
      author: {
        id: "1",
        name: "Dr. Priya Sharma",
        role: "General Manager",
        avatar: ""
      },
      targetAudience: {
        roles: ["care_team_member", "administrator"],
        districts: ["Mumbai", "Delhi"],
        departments: ["Clinical Care"]
      },
      channels: ["email", "sms", "whatsapp", "in_app"],
      scheduledDate: "2025-01-12T09:00:00Z",
      expiryDate: "2025-01-20T23:59:59Z",
      publishedDate: "2025-01-12T09:00:00Z",
      statistics: {
        sent: 45,
        delivered: 43,
        read: 38,
        clicked: 12
      },
      createdAt: "2025-01-11T14:30:00Z",
      updatedAt: "2025-01-11T14:30:00Z"
    },
    {
      id: "2",
      title: "System Maintenance - January 15th",
      content: "Scheduled maintenance will occur on January 15th from 2:00 AM to 4:00 AM IST. The platform may be temporarily unavailable during this time.",
      type: "maintenance",
      status: "scheduled",
      priority: "normal",
      author: {
        id: "2",
        name: "Tech Support Team",
        role: "Administrator",
        avatar: ""
      },
      targetAudience: {
        roles: ["all"],
        districts: ["all"],
        departments: ["all"]
      },
      channels: ["email", "in_app"],
      scheduledDate: "2025-01-14T18:00:00Z",
      expiryDate: "2025-01-15T05:00:00Z",
      statistics: {
        sent: 0,
        delivered: 0,
        read: 0,
        clicked: 0
      },
      createdAt: "2025-01-10T16:00:00Z",
      updatedAt: "2025-01-10T16:00:00Z"
    }
  ];

  const displayAnnouncements = announcements.length > 0 ? announcements : mockAnnouncements;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "draft": return "bg-gray-100 text-gray-800";
      case "scheduled": return "bg-blue-100 text-blue-800";
      case "active": return "bg-green-100 text-green-800";
      case "paused": return "bg-yellow-100 text-yellow-800";
      case "completed": return "bg-purple-100 text-purple-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "bg-red-100 text-red-800";
      case "high": return "bg-orange-100 text-orange-800";
      case "normal": return "bg-blue-100 text-blue-800";
      case "low": return "bg-gray-100 text-gray-800";
      default: return "bg-blue-100 text-blue-800";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "urgent": return <Bell className="h-4 w-4" />;
      case "policy": return <Target className="h-4 w-4" />;
      case "celebration": return <CheckCircle className="h-4 w-4" />;
      case "maintenance": return <Clock className="h-4 w-4" />;
      default: return <Megaphone className="h-4 w-4" />;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active": return <Play className="h-4 w-4 text-green-600" />;
      case "paused": return <Pause className="h-4 w-4 text-yellow-600" />;
      case "completed": return <CheckCircle className="h-4 w-4 text-purple-600" />;
      case "scheduled": return <Clock className="h-4 w-4 text-blue-600" />;
      default: return <XCircle className="h-4 w-4 text-gray-600" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const calculateEngagementRate = (stats: any) => {
    if (stats.sent === 0) return 0;
    return Math.round((stats.read / stats.sent) * 100);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Announcement System</h3>
          <p className="text-gray-600 dark:text-gray-300">Create and manage announcements with WhatsApp integration</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Create Announcement
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create New Announcement</DialogTitle>
                <DialogDescription>
                  Create and schedule announcements for your team and families
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="title">Title</Label>
                    <Input placeholder="Enter announcement title" />
                  </div>
                  <div>
                    <Label htmlFor="type">Type</Label>
                    <Select defaultValue="general">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="general">General</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                        <SelectItem value="policy">Policy</SelectItem>
                        <SelectItem value="celebration">Celebration</SelectItem>
                        <SelectItem value="maintenance">Maintenance</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="content">Content</Label>
                  <Textarea placeholder="Enter announcement content" rows={4} />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="priority">Priority</Label>
                    <Select defaultValue="normal">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="normal">Normal</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="schedule">Schedule</Label>
                    <Select defaultValue="now">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="now">Send Now</SelectItem>
                        <SelectItem value="schedule">Schedule Later</SelectItem>
                        <SelectItem value="draft">Save as Draft</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <Label>Target Audience</Label>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div>
                      <Label className="text-sm">Roles</Label>
                      <div className="space-y-2 mt-1">
                        {["all", "general_manager", "administrator", "care_team_member", "client", "family_member"].map((role) => (
                          <div key={role} className="flex items-center space-x-2">
                            <Checkbox id={role} />
                            <Label htmlFor={role} className="text-sm capitalize">
                              {role.replace(/_/g, ' ')}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <Label className="text-sm">Districts</Label>
                      <div className="space-y-2 mt-1">
                        {["all", "Mumbai", "Delhi", "Bangalore", "Pune", "Chennai"].map((district) => (
                          <div key={district} className="flex items-center space-x-2">
                            <Checkbox id={district} />
                            <Label htmlFor={district} className="text-sm">
                              {district}
                            </Label>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
                
                <div>
                  <Label>Communication Channels</Label>
                  <div className="grid grid-cols-2 gap-4 mt-2">
                    <div className="flex items-center space-x-2">
                      <Checkbox id="email" defaultChecked />
                      <Mail className="h-4 w-4" />
                      <Label htmlFor="email">Email</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="sms" />
                      <MessageSquare className="h-4 w-4" />
                      <Label htmlFor="sms">SMS</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="whatsapp" />
                      <Phone className="h-4 w-4" />
                      <Label htmlFor="whatsapp">WhatsApp</Label>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Checkbox id="in_app" defaultChecked />
                      <Bell className="h-4 w-4" />
                      <Label htmlFor="in_app">In-App</Label>
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" onClick={() => setShowCreateDialog(false)}>
                  Create Announcement
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="draft">Draft</SelectItem>
            <SelectItem value="scheduled">Scheduled</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="paused">Paused</SelectItem>
            <SelectItem value="completed">Completed</SelectItem>
          </SelectContent>
        </Select>
        
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-full sm:w-40">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="general">General</SelectItem>
            <SelectItem value="urgent">Urgent</SelectItem>
            <SelectItem value="policy">Policy</SelectItem>
            <SelectItem value="celebration">Celebration</SelectItem>
            <SelectItem value="maintenance">Maintenance</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Announcements List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="text-center py-8">Loading announcements...</div>
        ) : displayAnnouncements.length === 0 ? (
          <Card>
            <CardContent className="p-8 text-center">
              <Megaphone className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium mb-2">No announcements found</h3>
              <p className="text-gray-500 mb-4">Create your first announcement to get started</p>
              <Button onClick={() => setShowCreateDialog(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Create Announcement
              </Button>
            </CardContent>
          </Card>
        ) : (
          displayAnnouncements.map((announcement) => (
            <Card key={announcement.id} className="cursor-pointer hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-4 flex-1">
                    <div className="flex items-center gap-2">
                      {getTypeIcon(announcement.type)}
                      {getStatusIcon(announcement.status)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold">{announcement.title}</h3>
                        <Badge className={getStatusColor(announcement.status)}>
                          {announcement.status}
                        </Badge>
                        <Badge className={getPriorityColor(announcement.priority)}>
                          {announcement.priority}
                        </Badge>
                      </div>
                      <p className="text-gray-700 dark:text-gray-300 mb-3">{announcement.content}</p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                        <div>
                          <strong>Author:</strong> {announcement.author.name} ({announcement.author.role})
                        </div>
                        <div>
                          <strong>Target:</strong> {announcement.targetAudience.roles.join(', ')}
                        </div>
                        <div>
                          <strong>Channels:</strong> {announcement.channels.join(', ')}
                        </div>
                      </div>
                      
                      {announcement.scheduledDate && (
                        <div className="text-sm text-gray-600 mt-2">
                          <strong>Scheduled:</strong> {formatDate(announcement.scheduledDate)}
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex flex-col items-end gap-2">
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Eye className="h-3 w-3 mr-1" />
                        View
                      </Button>
                      <Button variant="outline" size="sm">
                        <Edit className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                      {announcement.status === "draft" && (
                        <Button 
                          size="sm"
                          onClick={() => sendAnnouncementMutation.mutate(announcement.id)}
                          disabled={sendAnnouncementMutation.isPending}
                        >
                          <Send className="h-3 w-3 mr-1" />
                          Send
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
                
                {/* Statistics */}
                {announcement.status === "active" || announcement.status === "completed" ? (
                  <div className="border-t pt-4">
                    <div className="grid grid-cols-4 gap-4 text-center">
                      <div>
                        <div className="text-2xl font-bold text-blue-600">{announcement.statistics.sent}</div>
                        <div className="text-sm text-gray-600">Sent</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-green-600">{announcement.statistics.delivered}</div>
                        <div className="text-sm text-gray-600">Delivered</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-purple-600">{announcement.statistics.read}</div>
                        <div className="text-sm text-gray-600">Read</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-orange-600">{calculateEngagementRate(announcement.statistics)}%</div>
                        <div className="text-sm text-gray-600">Engagement</div>
                      </div>
                    </div>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}