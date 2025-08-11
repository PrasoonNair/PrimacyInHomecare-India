import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  Bell, 
  Mail, 
  MessageSquare, 
  Phone, 
  Smartphone, 
  Settings, 
  Clock,
  AlertTriangle,
  CheckCircle,
  Volume2,
  VolumeX,
  Zap
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface NotificationChannel {
  id: string;
  name: string;
  type: "email" | "sms" | "whatsapp" | "push" | "in_app";
  icon: React.ReactNode;
  enabled: boolean;
  settings: {
    frequency?: "immediate" | "digest" | "weekly";
    quietHours?: { start: string; end: string };
    priority?: "all" | "high" | "urgent";
  };
}

interface NotificationRule {
  id: string;
  name: string;
  description: string;
  eventType: string;
  channels: string[];
  conditions: {
    priority?: string[];
    roles?: string[];
    timeWindows?: string[];
  };
  isActive: boolean;
}

export default function NotificationSettings() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("channels");

  // Fetch notification settings
  const { data: notificationSettings, isLoading } = useQuery({
    queryKey: ["/api/notifications/settings"],
    queryFn: () => apiRequest("GET", "/api/notifications/settings").then(res => res.json())
  });

  // Update notification settings mutation
  const updateSettingsMutation = useMutation({
    mutationFn: (settings: any) =>
      apiRequest("PUT", "/api/notifications/settings", settings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/notifications/settings"] });
      toast({
        title: "Settings Updated",
        description: "Notification settings have been saved successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update notification settings. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Test notification mutation
  const testNotificationMutation = useMutation({
    mutationFn: (channel: string) =>
      apiRequest("POST", "/api/notifications/test", { channel }),
    onSuccess: () => {
      toast({
        title: "Test Notification Sent",
        description: "Check your device for the test notification.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send test notification.",
        variant: "destructive",
      });
    }
  });

  const mockChannels: NotificationChannel[] = [
    {
      id: "email",
      name: "Email Notifications",
      type: "email",
      icon: <Mail className="h-4 w-4" />,
      enabled: true,
      settings: {
        frequency: "immediate",
        quietHours: { start: "22:00", end: "08:00" },
        priority: "high"
      }
    },
    {
      id: "sms",
      name: "SMS Notifications",
      type: "sms",
      icon: <MessageSquare className="h-4 w-4" />,
      enabled: true,
      settings: {
        frequency: "immediate",
        priority: "urgent"
      }
    },
    {
      id: "whatsapp",
      name: "WhatsApp Notifications",
      type: "whatsapp",
      icon: <Phone className="h-4 w-4" />,
      enabled: true,
      settings: {
        frequency: "immediate",
        priority: "high"
      }
    },
    {
      id: "push",
      name: "Push Notifications",
      type: "push",
      icon: <Smartphone className="h-4 w-4" />,
      enabled: true,
      settings: {
        frequency: "immediate",
        quietHours: { start: "23:00", end: "07:00" },
        priority: "all"
      }
    },
    {
      id: "in_app",
      name: "In-App Notifications",
      type: "in_app",
      icon: <Bell className="h-4 w-4" />,
      enabled: true,
      settings: {
        frequency: "immediate",
        priority: "all"
      }
    }
  ];

  const mockRules: NotificationRule[] = [
    {
      id: "1",
      name: "Emergency Alerts",
      description: "Immediate notifications for emergency situations",
      eventType: "emergency",
      channels: ["sms", "whatsapp", "push", "in_app"],
      conditions: {
        priority: ["urgent"],
        roles: ["all"],
        timeWindows: ["24/7"]
      },
      isActive: true
    },
    {
      id: "2",
      name: "Appointment Reminders",
      description: "Reminders for upcoming appointments and visits",
      eventType: "appointment",
      channels: ["email", "sms", "whatsapp"],
      conditions: {
        priority: ["normal", "high"],
        roles: ["client", "family_member", "care_team_member"],
        timeWindows: ["business_hours"]
      },
      isActive: true
    },
    {
      id: "3",
      name: "Medication Reminders",
      description: "Daily medication and treatment reminders",
      eventType: "medication",
      channels: ["sms", "whatsapp", "push"],
      conditions: {
        priority: ["normal", "high"],
        roles: ["client", "family_member"],
        timeWindows: ["custom"]
      },
      isActive: true
    },
    {
      id: "4",
      name: "Care Plan Updates",
      description: "Notifications when care plans are updated",
      eventType: "care_plan",
      channels: ["email", "in_app"],
      conditions: {
        priority: ["normal", "high"],
        roles: ["client", "family_member", "care_team_member"],
        timeWindows: ["business_hours"]
      },
      isActive: true
    }
  ];

  const [channels, setChannels] = useState(mockChannels);
  const [rules, setRules] = useState(mockRules);

  const toggleChannel = (channelId: string) => {
    setChannels(prev => prev.map(channel => 
      channel.id === channelId 
        ? { ...channel, enabled: !channel.enabled }
        : channel
    ));
  };

  const toggleRule = (ruleId: string) => {
    setRules(prev => prev.map(rule => 
      rule.id === ruleId 
        ? { ...rule, isActive: !rule.isActive }
        : rule
    ));
  };

  const updateChannelSetting = (channelId: string, setting: string, value: any) => {
    setChannels(prev => prev.map(channel => 
      channel.id === channelId 
        ? { ...channel, settings: { ...channel.settings, [setting]: value } }
        : channel
    ));
  };

  const getChannelIcon = (type: string) => {
    switch (type) {
      case "email": return <Mail className="h-4 w-4" />;
      case "sms": return <MessageSquare className="h-4 w-4" />;
      case "whatsapp": return <Phone className="h-4 w-4" />;
      case "push": return <Smartphone className="h-4 w-4" />;
      case "in_app": return <Bell className="h-4 w-4" />;
      default: return <Bell className="h-4 w-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "bg-red-100 text-red-800";
      case "high": return "bg-orange-100 text-orange-800";
      case "normal": return "bg-blue-100 text-blue-800";
      case "all": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Notification Settings</h3>
          <p className="text-gray-600 dark:text-gray-300">Configure SMS, Email, and WhatsApp notifications</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => testNotificationMutation.mutate("all")}>
            <Zap className="h-4 w-4 mr-2" />
            Test All Channels
          </Button>
          <Button onClick={() => updateSettingsMutation.mutate({ channels, rules })}>
            <Settings className="h-4 w-4 mr-2" />
            Save Settings
          </Button>
        </div>
      </div>

      {/* Notification Settings Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="channels">Channels</TabsTrigger>
          <TabsTrigger value="rules">Rules</TabsTrigger>
          <TabsTrigger value="schedule">Schedule</TabsTrigger>
          <TabsTrigger value="integration">Integration</TabsTrigger>
        </TabsList>

        {/* Notification Channels */}
        <TabsContent value="channels" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Notification Channels
              </CardTitle>
              <CardDescription>
                Configure how you receive notifications across different channels
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {channels.map((channel) => (
                <div key={channel.id} className="border rounded-lg p-4 space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {getChannelIcon(channel.type)}
                      <div>
                        <h4 className="font-medium">{channel.name}</h4>
                        <p className="text-sm text-gray-500">
                          {channel.type === "email" && "Email notifications to your registered address"}
                          {channel.type === "sms" && "SMS messages to your mobile number"}
                          {channel.type === "whatsapp" && "WhatsApp messages to your registered number"}
                          {channel.type === "push" && "Push notifications to your mobile device"}
                          {channel.type === "in_app" && "In-app notifications while using the platform"}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <Switch
                        checked={channel.enabled}
                        onCheckedChange={() => toggleChannel(channel.id)}
                      />
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => testNotificationMutation.mutate(channel.id)}
                        disabled={!channel.enabled}
                      >
                        Test
                      </Button>
                    </div>
                  </div>
                  
                  {channel.enabled && (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t">
                      <div>
                        <Label>Frequency</Label>
                        <Select 
                          value={channel.settings.frequency} 
                          onValueChange={(value) => updateChannelSetting(channel.id, "frequency", value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="immediate">Immediate</SelectItem>
                            <SelectItem value="digest">Daily Digest</SelectItem>
                            <SelectItem value="weekly">Weekly Summary</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label>Priority Level</Label>
                        <Select 
                          value={channel.settings.priority} 
                          onValueChange={(value) => updateChannelSetting(channel.id, "priority", value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="all">All Notifications</SelectItem>
                            <SelectItem value="high">High Priority Only</SelectItem>
                            <SelectItem value="urgent">Urgent Only</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      
                      {channel.settings.quietHours && (
                        <div>
                          <Label>Quiet Hours</Label>
                          <div className="flex gap-2">
                            <Input 
                              type="time" 
                              value={channel.settings.quietHours.start}
                              onChange={(e) => updateChannelSetting(channel.id, "quietHours", {
                                ...channel.settings.quietHours,
                                start: e.target.value
                              })}
                            />
                            <Input 
                              type="time" 
                              value={channel.settings.quietHours.end}
                              onChange={(e) => updateChannelSetting(channel.id, "quietHours", {
                                ...channel.settings.quietHours,
                                end: e.target.value
                              })}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Notification Rules */}
        <TabsContent value="rules" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Notification Rules
              </CardTitle>
              <CardDescription>
                Define when and how notifications are sent for different events
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {rules.map((rule) => (
                <div key={rule.id} className="border rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-2">
                        <h4 className="font-medium">{rule.name}</h4>
                        <Badge variant={rule.isActive ? "default" : "secondary"}>
                          {rule.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-500 mb-3">{rule.description}</p>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <Label className="text-xs text-gray-500">CHANNELS</Label>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {rule.channels.map((channelId) => {
                              const channel = channels.find(c => c.id === channelId);
                              return channel ? (
                                <Badge key={channelId} variant="outline" className="text-xs">
                                  {getChannelIcon(channel.type)}
                                  <span className="ml-1">{channel.name.split(' ')[0]}</span>
                                </Badge>
                              ) : null;
                            })}
                          </div>
                        </div>
                        
                        <div>
                          <Label className="text-xs text-gray-500">PRIORITY</Label>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {rule.conditions.priority?.map((priority) => (
                              <Badge key={priority} className={`text-xs ${getPriorityColor(priority)}`}>
                                {priority}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        
                        <div>
                          <Label className="text-xs text-gray-500">TIME WINDOWS</Label>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {rule.conditions.timeWindows?.map((window) => (
                              <Badge key={window} variant="outline" className="text-xs">
                                <Clock className="h-3 w-3 mr-1" />
                                {window === "24/7" ? "24/7" : window === "business_hours" ? "Business Hours" : "Custom"}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <Switch
                      checked={rule.isActive}
                      onCheckedChange={() => toggleRule(rule.id)}
                    />
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Schedule Settings */}
        <TabsContent value="schedule" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5" />
                Schedule Settings
              </CardTitle>
              <CardDescription>
                Configure timing and frequency for different types of notifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <h4 className="font-medium">Business Hours</h4>
                  <div className="space-y-3">
                    <div className="flex gap-2">
                      <div className="flex-1">
                        <Label>Start Time</Label>
                        <Input type="time" defaultValue="09:00" />
                      </div>
                      <div className="flex-1">
                        <Label>End Time</Label>
                        <Input type="time" defaultValue="18:00" />
                      </div>
                    </div>
                    <div>
                      <Label>Working Days</Label>
                      <Select defaultValue="weekdays">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="weekdays">Monday - Friday</SelectItem>
                          <SelectItem value="all">All Days</SelectItem>
                          <SelectItem value="custom">Custom Selection</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <h4 className="font-medium">Emergency Settings</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <Label>Override Quiet Hours</Label>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>Escalation After (minutes)</Label>
                      <Input type="number" defaultValue="5" className="w-20" />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label>Max Retry Attempts</Label>
                      <Input type="number" defaultValue="3" className="w-20" />
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Integration Settings */}
        <TabsContent value="integration" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Phone className="h-5 w-5" />
                  WhatsApp Integration
                </CardTitle>
                <CardDescription>
                  Connect your WhatsApp Business account for notifications
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium">WhatsApp Business</p>
                      <p className="text-sm text-gray-500">Connected</p>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">Configure</Button>
                </div>
                
                <div className="space-y-2">
                  <Label>Business Number</Label>
                  <Input placeholder="+91 98765 43210" defaultValue="+91 98765 43210" />
                </div>
                
                <div className="space-y-2">
                  <Label>API Key</Label>
                  <Input type="password" placeholder="••••••••••••••••" />
                </div>
                
                <div className="flex items-center justify-between">
                  <Label>Enable WhatsApp Notifications</Label>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  Email Configuration
                </CardTitle>
                <CardDescription>
                  Configure email server settings for notifications
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>SMTP Server</Label>
                  <Input defaultValue="smtp.gmail.com" />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Port</Label>
                    <Input defaultValue="587" />
                  </div>
                  <div className="space-y-2">
                    <Label>Security</Label>
                    <Select defaultValue="tls">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="tls">TLS</SelectItem>
                        <SelectItem value="ssl">SSL</SelectItem>
                        <SelectItem value="none">None</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="space-y-2">
                  <Label>From Address</Label>
                  <Input defaultValue="noreply@mycareteam.com" />
                </div>
                
                <div className="flex items-center justify-between">
                  <Label>Enable Email Notifications</Label>
                  <Switch defaultChecked />
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}