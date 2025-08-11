import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  Bell, 
  BellOff, 
  Send, 
  Settings, 
  Users, 
  Calendar,
  Clock,
  Target,
  BarChart3,
  Plus,
  Trash2,
  Edit,
  AlertTriangle,
  CheckCircle,
  Smartphone,
  Tablet,
  Monitor,
  Globe,
  Filter
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface PushNotification {
  id: string;
  title: string;
  message: string;
  type: "appointment" | "medication" | "care_update" | "emergency" | "reminder" | "system";
  status: "draft" | "scheduled" | "sent" | "delivered" | "failed";
  recipients: Array<{
    userId: string;
    userName: string;
    deviceType: "mobile" | "tablet" | "desktop";
    delivered: boolean;
    readAt?: string;
  }>;
  scheduledFor?: string;
  sentAt?: string;
  deliveryStats: {
    sent: number;
    delivered: number;
    opened: number;
    clicked: number;
  };
  actionButton?: {
    text: string;
    url: string;
  };
  priority: "low" | "normal" | "high" | "critical";
  iconUrl?: string;
  imageUrl?: string;
  tags: string[];
}

interface NotificationTemplate {
  id: string;
  name: string;
  title: string;
  message: string;
  type: string;
  category: "clinical" | "administrative" | "marketing" | "emergency";
  variables: string[];
  usageCount: number;
  lastUsed: string;
  isActive: boolean;
}

interface NotificationSettings {
  enabled: boolean;
  types: {
    appointment: boolean;
    medication: boolean;
    care_update: boolean;
    emergency: boolean;
    reminder: boolean;
    system: boolean;
  };
  timing: {
    quietHoursStart: string;
    quietHoursEnd: string;
    timezone: string;
  };
  frequency: {
    maxPerDay: number;
    maxPerHour: number;
    batchingEnabled: boolean;
  };
  devices: {
    mobile: boolean;
    tablet: boolean;
    desktop: boolean;
  };
}

interface DeviceSubscription {
  id: string;
  userId: string;
  userName: string;
  deviceType: "mobile" | "tablet" | "desktop";
  platform: "android" | "ios" | "web";
  subscriptionId: string;
  isActive: boolean;
  lastSeen: string;
  permissions: {
    granted: boolean;
    types: string[];
  };
  userAgent: string;
}

export default function PushNotifications() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showCreateDialog, setShowCreateDialog] = useState(false);
  const [showTemplateDialog, setShowTemplateDialog] = useState(false);
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [selectedNotification, setSelectedNotification] = useState<PushNotification | null>(null);

  // Check if browser supports push notifications
  const [pushSupported, setPushSupported] = useState(
    'serviceWorker' in navigator && 'PushManager' in window
  );

  // Fetch notifications
  const { data: notifications = [], isLoading: notificationsLoading } = useQuery({
    queryKey: ["/api/mobile/notifications"],
    queryFn: () => apiRequest("GET", "/api/mobile/notifications").then(res => res.json())
  });

  // Fetch templates
  const { data: templates = [], isLoading: templatesLoading } = useQuery({
    queryKey: ["/api/mobile/notification-templates"],
    queryFn: () => apiRequest("GET", "/api/mobile/notification-templates").then(res => res.json())
  });

  // Fetch device subscriptions
  const { data: subscriptions = [], isLoading: subscriptionsLoading } = useQuery({
    queryKey: ["/api/mobile/push-subscriptions"],
    queryFn: () => apiRequest("GET", "/api/mobile/push-subscriptions").then(res => res.json())
  });

  // Fetch notification settings
  const { data: settings, isLoading: settingsLoading } = useQuery({
    queryKey: ["/api/mobile/notification-settings"],
    queryFn: () => apiRequest("GET", "/api/mobile/notification-settings").then(res => res.json())
  });

  // Send notification mutation
  const sendNotificationMutation = useMutation({
    mutationFn: (notificationData: any) =>
      apiRequest("POST", "/api/mobile/notifications/send", notificationData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mobile/notifications"] });
      setShowCreateDialog(false);
      toast({
        title: "Notification Sent",
        description: "Push notification has been sent successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send push notification. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Request push permission
  const requestPermission = async () => {
    try {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        toast({
          title: "Permissions Granted",
          description: "Push notifications are now enabled.",
        });
      } else {
        toast({
          title: "Permissions Denied",
          description: "Push notifications have been disabled.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error('Error requesting notification permission:', error);
    }
  };

  // Test notification
  const sendTestNotification = () => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('MyCareTeam Test', {
        body: 'This is a test notification from MyCareTeam',
        icon: '/icons/icon-192x192.png',
        badge: '/icons/badge.png'
      });
    }
  };

  const mockNotifications: PushNotification[] = [
    {
      id: "1",
      title: "Appointment Reminder",
      message: "You have an appointment with Dr. Priya Sharma at 2:00 PM today",
      type: "appointment",
      status: "delivered",
      recipients: [
        {
          userId: "user_001",
          userName: "Ramesh Patel",
          deviceType: "mobile",
          delivered: true,
          readAt: "2025-01-11T13:45:00Z"
        }
      ],
      sentAt: "2025-01-11T13:30:00Z",
      deliveryStats: {
        sent: 1,
        delivered: 1,
        opened: 1,
        clicked: 0
      },
      actionButton: {
        text: "View Details",
        url: "/appointments/123"
      },
      priority: "high",
      iconUrl: "/icons/appointment.png",
      tags: ["appointment", "reminder"]
    },
    {
      id: "2",
      title: "Medication Reminder",
      message: "Time to take your evening medications",
      type: "medication",
      status: "delivered",
      recipients: [
        {
          userId: "user_002",
          userName: "Sushma Krishnan",
          deviceType: "mobile",
          delivered: true
        }
      ],
      sentAt: "2025-01-11T18:00:00Z",
      deliveryStats: {
        sent: 1,
        delivered: 1,
        opened: 0,
        clicked: 0
      },
      priority: "normal",
      iconUrl: "/icons/medication.png",
      tags: ["medication", "reminder"]
    },
    {
      id: "3",
      title: "Emergency Alert",
      message: "Emergency protocol activated for your area. Please stay indoors.",
      type: "emergency",
      status: "sent",
      recipients: [
        {
          userId: "user_001",
          userName: "Ramesh Patel",
          deviceType: "mobile",
          delivered: true
        },
        {
          userId: "user_002",
          userName: "Sushma Krishnan",
          deviceType: "mobile",
          delivered: false
        }
      ],
      sentAt: "2025-01-11T16:30:00Z",
      deliveryStats: {
        sent: 2,
        delivered: 1,
        opened: 1,
        clicked: 0
      },
      priority: "critical",
      iconUrl: "/icons/emergency.png",
      tags: ["emergency", "alert"]
    }
  ];

  const mockTemplates: NotificationTemplate[] = [
    {
      id: "1",
      name: "Appointment Reminder",
      title: "Appointment with {{doctor_name}}",
      message: "You have an appointment with {{doctor_name}} at {{time}} on {{date}}",
      type: "appointment",
      category: "clinical",
      variables: ["doctor_name", "time", "date"],
      usageCount: 145,
      lastUsed: "2025-01-11T10:00:00Z",
      isActive: true
    },
    {
      id: "2",
      name: "Medication Reminder",
      title: "Time for {{medication_name}}",
      message: "Don't forget to take your {{medication_name}} - {{dosage}}",
      type: "medication",
      category: "clinical",
      variables: ["medication_name", "dosage"],
      usageCount: 298,
      lastUsed: "2025-01-11T08:00:00Z",
      isActive: true
    }
  ];

  const mockSubscriptions: DeviceSubscription[] = [
    {
      id: "1",
      userId: "user_001",
      userName: "Ramesh Patel",
      deviceType: "mobile",
      platform: "android",
      subscriptionId: "sub_android_123",
      isActive: true,
      lastSeen: "2025-01-11T14:30:00Z",
      permissions: {
        granted: true,
        types: ["appointment", "medication", "care_update"]
      },
      userAgent: "Mozilla/5.0 (Linux; Android 11; SM-G991B)"
    },
    {
      id: "2",
      userId: "user_002",
      userName: "Sushma Krishnan",
      deviceType: "mobile",
      platform: "ios",
      subscriptionId: "sub_ios_456",
      isActive: true,
      lastSeen: "2025-01-11T12:15:00Z",
      permissions: {
        granted: true,
        types: ["appointment", "medication", "emergency"]
      },
      userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)"
    }
  ];

  const mockSettings: NotificationSettings = {
    enabled: true,
    types: {
      appointment: true,
      medication: true,
      care_update: true,
      emergency: true,
      reminder: true,
      system: false
    },
    timing: {
      quietHoursStart: "22:00",
      quietHoursEnd: "08:00",
      timezone: "Asia/Kolkata"
    },
    frequency: {
      maxPerDay: 10,
      maxPerHour: 3,
      batchingEnabled: true
    },
    devices: {
      mobile: true,
      tablet: true,
      desktop: false
    }
  };

  const displayNotifications = notifications.length > 0 ? notifications : mockNotifications;
  const displayTemplates = templates.length > 0 ? templates : mockTemplates;
  const displaySubscriptions = subscriptions.length > 0 ? subscriptions : mockSubscriptions;
  const displaySettings = settings || mockSettings;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "sent": return "bg-blue-100 text-blue-800";
      case "delivered": return "bg-green-100 text-green-800";
      case "failed": return "bg-red-100 text-red-800";
      case "scheduled": return "bg-yellow-100 text-yellow-800";
      case "draft": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical": return "bg-red-100 text-red-800";
      case "high": return "bg-orange-100 text-orange-800";
      case "normal": return "bg-blue-100 text-blue-800";
      case "low": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "appointment": return <Calendar className="h-4 w-4" />;
      case "medication": return <Clock className="h-4 w-4" />;
      case "emergency": return <AlertTriangle className="h-4 w-4" />;
      case "care_update": return <CheckCircle className="h-4 w-4" />;
      case "reminder": return <Bell className="h-4 w-4" />;
      default: return <Bell className="h-4 w-4" />;
    }
  };

  const getDeviceIcon = (deviceType: string) => {
    switch (deviceType) {
      case "mobile": return <Smartphone className="h-4 w-4" />;
      case "tablet": return <Tablet className="h-4 w-4" />;
      case "desktop": return <Monitor className="h-4 w-4" />;
      default: return <Smartphone className="h-4 w-4" />;
    }
  };

  const calculateDeliveryRate = () => {
    const totalSent = displayNotifications.reduce((acc, notif) => acc + notif.deliveryStats.sent, 0);
    const totalDelivered = displayNotifications.reduce((acc, notif) => acc + notif.deliveryStats.delivered, 0);
    return totalSent > 0 ? Math.round((totalDelivered / totalSent) * 100) : 0;
  };

  const calculateOpenRate = () => {
    const totalDelivered = displayNotifications.reduce((acc, notif) => acc + notif.deliveryStats.delivered, 0);
    const totalOpened = displayNotifications.reduce((acc, notif) => acc + notif.deliveryStats.opened, 0);
    return totalDelivered > 0 ? Math.round((totalOpened / totalDelivered) * 100) : 0;
  };

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Push Notifications</h3>
          <p className="text-gray-600 dark:text-gray-300">Manage push notifications, templates, and device subscriptions</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showCreateDialog} onOpenChange={setShowCreateDialog}>
            <DialogTrigger asChild>
              <Button>
                <Send className="h-4 w-4 mr-2" />
                Send Notification
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>Send Push Notification</DialogTitle>
                <DialogDescription>
                  Create and send a push notification to selected users
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Notification Type</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="appointment">Appointment</SelectItem>
                        <SelectItem value="medication">Medication</SelectItem>
                        <SelectItem value="care_update">Care Update</SelectItem>
                        <SelectItem value="emergency">Emergency</SelectItem>
                        <SelectItem value="reminder">Reminder</SelectItem>
                        <SelectItem value="system">System</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Priority</Label>
                    <Select defaultValue="normal">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="normal">Normal</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="critical">Critical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <Label>Title</Label>
                  <Input placeholder="Notification title" />
                </div>
                
                <div>
                  <Label>Message</Label>
                  <Textarea placeholder="Notification message" rows={3} />
                </div>
                
                <div>
                  <Label>Recipients</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select recipients" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Users</SelectItem>
                      <SelectItem value="patients">All Patients</SelectItem>
                      <SelectItem value="staff">All Staff</SelectItem>
                      <SelectItem value="custom">Custom Selection</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Schedule</Label>
                    <Select defaultValue="now">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="now">Send Now</SelectItem>
                        <SelectItem value="scheduled">Schedule Later</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Action Button (Optional)</Label>
                    <Input placeholder="Button text" />
                  </div>
                </div>
                
                <div>
                  <Label>Tags (Optional)</Label>
                  <Input placeholder="appointment, reminder, urgent" />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowCreateDialog(false)}>
                  Save Draft
                </Button>
                <Button onClick={() => setShowCreateDialog(false)}>
                  <Send className="h-4 w-4 mr-2" />
                  Send Notification
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          
          <Button variant="outline" onClick={sendTestNotification}>
            <Bell className="h-4 w-4 mr-2" />
            Test
          </Button>
          
          <Dialog open={showSettingsDialog} onOpenChange={setShowSettingsDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Notification Settings</DialogTitle>
                <DialogDescription>
                  Configure push notification preferences
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Enable Push Notifications</Label>
                  <Switch defaultChecked={displaySettings.enabled} />
                </div>
                
                <div className="space-y-3">
                  <Label>Notification Types</Label>
                  {Object.entries(displaySettings.types).map(([type, enabled]) => (
                    <div key={type} className="flex items-center justify-between">
                      <Label className="capitalize">{type.replace('_', ' ')}</Label>
                      <Switch defaultChecked={enabled} />
                    </div>
                  ))}
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Quiet Hours Start</Label>
                    <Input type="time" defaultValue={displaySettings.timing.quietHoursStart} />
                  </div>
                  <div>
                    <Label>Quiet Hours End</Label>
                    <Input type="time" defaultValue={displaySettings.timing.quietHoursEnd} />
                  </div>
                </div>
                
                <div>
                  <Label>Max Notifications per Day</Label>
                  <Input type="number" defaultValue={displaySettings.frequency.maxPerDay} />
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => setShowSettingsDialog(false)}>
                  Save Settings
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Push Notification Support Alert */}
      {!pushSupported && (
        <Alert className="border-orange-200 bg-orange-50">
          <AlertTriangle className="h-4 w-4 text-orange-600" />
          <AlertTitle className="text-orange-800">Limited Support</AlertTitle>
          <AlertDescription className="text-orange-700">
            Push notifications are not fully supported in this browser. Consider using a modern browser for the best experience.
          </AlertDescription>
        </Alert>
      )}

      {/* Notification Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Sent</p>
                <p className="text-2xl font-bold text-blue-600">
                  {displayNotifications.reduce((acc, notif) => acc + notif.deliveryStats.sent, 0)}
                </p>
              </div>
              <Send className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Delivery Rate</p>
                <p className="text-2xl font-bold text-green-600">{calculateDeliveryRate()}%</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Open Rate</p>
                <p className="text-2xl font-bold text-purple-600">{calculateOpenRate()}%</p>
              </div>
              <Eye className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Devices</p>
                <p className="text-2xl font-bold text-orange-600">
                  {displaySubscriptions.filter(sub => sub.isActive).length}
                </p>
              </div>
              <Smartphone className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Push Notifications Management */}
      <Tabs defaultValue="notifications" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="notifications">Notifications</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="subscriptions">Device Subscriptions</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Notifications List */}
        <TabsContent value="notifications" className="space-y-4">
          <div className="space-y-4">
            {notificationsLoading ? (
              <div className="text-center py-8">Loading notifications...</div>
            ) : displayNotifications.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Bell className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No notifications sent</h3>
                  <p className="text-gray-500 mb-4">Start sending push notifications to engage your users</p>
                  <Button onClick={() => setShowCreateDialog(true)}>
                    <Send className="h-4 w-4 mr-2" />
                    Send First Notification
                  </Button>
                </CardContent>
              </Card>
            ) : (
              displayNotifications.map((notification) => (
                <Card key={notification.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-4 flex-1">
                        {getTypeIcon(notification.type)}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-medium">{notification.title}</h4>
                            <Badge className={getStatusColor(notification.status)}>
                              {notification.status}
                            </Badge>
                            <Badge className={getPriorityColor(notification.priority)}>
                              {notification.priority}
                            </Badge>
                          </div>
                          
                          <p className="text-gray-600 mb-3">{notification.message}</p>
                          
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm mb-4">
                            <div>
                              <strong>Sent:</strong> {notification.deliveryStats.sent}
                            </div>
                            <div>
                              <strong>Delivered:</strong> {notification.deliveryStats.delivered}
                            </div>
                            <div>
                              <strong>Opened:</strong> {notification.deliveryStats.opened}
                            </div>
                            <div>
                              <strong>Clicked:</strong> {notification.deliveryStats.clicked}
                            </div>
                          </div>
                          
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <span>Recipients: {notification.recipients.length}</span>
                            {notification.sentAt && (
                              <span>Sent: {new Date(notification.sentAt).toLocaleString()}</span>
                            )}
                            {notification.tags.length > 0 && (
                              <div className="flex gap-1">
                                {notification.tags.map((tag) => (
                                  <Badge key={tag} variant="outline" className="text-xs">
                                    {tag}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <BarChart3 className="h-3 w-3 mr-1" />
                        Analytics
                      </Button>
                      <Button variant="outline" size="sm">
                        <Users className="h-3 w-3 mr-1" />
                        Recipients
                      </Button>
                      <Button variant="outline" size="sm">
                        <Send className="h-3 w-3 mr-1" />
                        Resend
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Notification Templates */}
        <TabsContent value="templates" className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="text-lg font-medium">Notification Templates</h4>
              <p className="text-gray-600">Create reusable notification templates</p>
            </div>
            <Button onClick={() => setShowTemplateDialog(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Template
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {templatesLoading ? (
              <div className="col-span-2 text-center py-8">Loading templates...</div>
            ) : displayTemplates.length === 0 ? (
              <div className="col-span-2 text-center py-8">
                <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium mb-2">No templates</h3>
                <p className="text-gray-500 mb-4">Create reusable notification templates</p>
                <Button onClick={() => setShowTemplateDialog(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Template
                </Button>
              </div>
            ) : (
              displayTemplates.map((template) => (
                <Card key={template.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-medium">{template.name}</h4>
                          <Badge variant="outline">{template.category}</Badge>
                          {template.isActive ? (
                            <Badge className="bg-green-100 text-green-800">Active</Badge>
                          ) : (
                            <Badge className="bg-gray-100 text-gray-800">Inactive</Badge>
                          )}
                        </div>
                        
                        <div className="mb-3">
                          <p className="text-sm font-medium text-gray-700">Title:</p>
                          <p className="text-sm text-gray-600">{template.title}</p>
                        </div>
                        
                        <div className="mb-3">
                          <p className="text-sm font-medium text-gray-700">Message:</p>
                          <p className="text-sm text-gray-600">{template.message}</p>
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-gray-600">
                          <span>Used: {template.usageCount} times</span>
                          <span>Last used: {new Date(template.lastUsed).toLocaleDateString()}</span>
                        </div>
                        
                        {template.variables.length > 0 && (
                          <div className="mt-3">
                            <p className="text-sm font-medium text-gray-700 mb-1">Variables:</p>
                            <div className="flex flex-wrap gap-1">
                              {template.variables.map((variable) => (
                                <Badge key={variable} variant="outline" className="text-xs">
                                  {variable}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button size="sm">
                        <Send className="h-3 w-3 mr-1" />
                        Use Template
                      </Button>
                      <Button variant="outline" size="sm">
                        <Edit className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
                      <Button variant="outline" size="sm">
                        <Trash2 className="h-3 w-3 mr-1" />
                        Delete
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Device Subscriptions */}
        <TabsContent value="subscriptions" className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="text-lg font-medium">Device Subscriptions</h4>
              <p className="text-gray-600">Manage user device subscriptions for push notifications</p>
            </div>
            <Button onClick={requestPermission}>
              <Bell className="h-4 w-4 mr-2" />
              Request Permission
            </Button>
          </div>
          
          <div className="space-y-4">
            {subscriptionsLoading ? (
              <div className="text-center py-8">Loading subscriptions...</div>
            ) : displaySubscriptions.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <BellOff className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No device subscriptions</h3>
                  <p className="text-gray-500">Device subscriptions will appear when users grant notification permissions</p>
                </CardContent>
              </Card>
            ) : (
              displaySubscriptions.map((subscription) => (
                <Card key={subscription.id}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        {getDeviceIcon(subscription.deviceType)}
                        <div>
                          <h4 className="font-medium">{subscription.userName}</h4>
                          <p className="text-sm text-gray-600">
                            {subscription.platform} • {subscription.deviceType}
                          </p>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <Badge className={subscription.isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                          {subscription.isActive ? "Active" : "Inactive"}
                        </Badge>
                        <p className="text-sm text-gray-500 mt-1">
                          Last seen: {new Date(subscription.lastSeen).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    
                    <div className="mt-4">
                      <p className="text-sm font-medium text-gray-700 mb-2">Enabled Notification Types:</p>
                      <div className="flex flex-wrap gap-1">
                        {subscription.permissions.types.map((type) => (
                          <Badge key={type} variant="outline" className="text-xs">
                            {type.replace('_', ' ')}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Analytics */}
        <TabsContent value="analytics" className="space-y-4">
          <Card>
            <CardContent className="p-8 text-center">
              <BarChart3 className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium mb-2">Push Notification Analytics</h3>
              <p className="text-gray-500">Detailed analytics and performance metrics for push notifications</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}