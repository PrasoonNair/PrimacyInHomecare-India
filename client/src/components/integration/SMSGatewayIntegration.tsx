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
  MessageSquare, 
  Send, 
  Settings, 
  Plus, 
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
  Users,
  TrendingUp,
  AlertTriangle,
  Globe,
  BarChart3
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface SMSGateway {
  id: string;
  name: string;
  provider: "twilio" | "textlocal" | "msg91" | "kaleyra" | "gupshup" | "aws_sns" | "fast2sms" | "other";
  status: "active" | "inactive" | "testing" | "error";
  country: string;
  configuration: {
    apiUrl: string;
    senderId: string;
    messageType: "transactional" | "promotional" | "otp";
    enableUnicode: boolean;
    enableDeliveryReports: boolean;
    messageExpiry: number;
  };
  credentials: {
    hasApiKey: boolean;
    hasAuthToken: boolean;
    expiresAt?: string;
  };
  limits: {
    dailyLimit: number;
    monthlyLimit: number;
    rateLimit: number;
    currentUsage: {
      daily: number;
      monthly: number;
    };
  };
  pricing: {
    costPerSMS: number;
    currency: string;
    discountTiers: Array<{
      volume: number;
      discount: number;
    }>;
  };
  features: {
    supports2Way: boolean;
    supportsScheduling: boolean;
    supportsBulkSMS: boolean;
    supportsTemplates: boolean;
    supportsOTP: boolean;
  };
}

interface SMSMessage {
  id: string;
  gatewayId: string;
  gatewayName: string;
  messageId: string;
  to: string;
  from: string;
  message: string;
  status: "pending" | "sent" | "delivered" | "failed" | "undelivered";
  messageType: "transactional" | "promotional" | "otp" | "alert" | "reminder";
  scheduledAt?: string;
  sentAt?: string;
  deliveredAt?: string;
  failureReason?: string;
  cost: number;
  currency: string;
  metadata: {
    patientId?: string;
    appointmentId?: string;
    templateId?: string;
    campaign?: string;
  };
}

interface SMSTemplate {
  id: string;
  name: string;
  content: string;
  type: "appointment_reminder" | "medication_reminder" | "test_results" | "payment_reminder" | "otp" | "custom";
  variables: string[];
  category: "clinical" | "administrative" | "marketing";
  isApproved: boolean;
  usageCount: number;
  lastUsed: string;
  compliance: {
    dltApproved: boolean;
    templateId?: string;
  };
}

export default function SMSGatewayIntegration() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showSendDialog, setShowSendDialog] = useState(false);
  const [showTemplateDialog, setShowTemplateDialog] = useState(false);
  const [selectedGateway, setSelectedGateway] = useState<SMSGateway | null>(null);
  const [testMessage, setTestMessage] = useState("");
  const [testNumber, setTestNumber] = useState("");

  // Fetch SMS gateways
  const { data: gateways = [], isLoading: gatewaysLoading } = useQuery({
    queryKey: ["/api/integrations/sms-gateways"],
    queryFn: () => apiRequest("GET", "/api/integrations/sms-gateways").then(res => res.json())
  });

  // Fetch SMS messages
  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ["/api/integrations/sms-messages"],
    queryFn: () => apiRequest("GET", "/api/integrations/sms-messages").then(res => res.json())
  });

  // Fetch SMS templates
  const { data: templates = [], isLoading: templatesLoading } = useQuery({
    queryKey: ["/api/integrations/sms-templates"],
    queryFn: () => apiRequest("GET", "/api/integrations/sms-templates").then(res => res.json())
  });

  // Add gateway mutation
  const addGatewayMutation = useMutation({
    mutationFn: (gatewayData: any) =>
      apiRequest("POST", "/api/integrations/sms-gateways", gatewayData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/integrations/sms-gateways"] });
      setShowAddDialog(false);
      toast({
        title: "SMS Gateway Added",
        description: "SMS gateway has been configured successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add SMS gateway. Please check configuration.",
        variant: "destructive",
      });
    }
  });

  // Send test SMS mutation
  const sendTestSMSMutation = useMutation({
    mutationFn: (smsData: any) =>
      apiRequest("POST", "/api/integrations/send-test-sms", smsData),
    onSuccess: () => {
      setShowSendDialog(false);
      toast({
        title: "Test SMS Sent",
        description: "Test SMS has been sent successfully.",
      });
    },
    onError: () => {
      toast({
        title: "SMS Failed",
        description: "Failed to send test SMS. Check gateway configuration.",
        variant: "destructive",
      });
    }
  });

  const mockGateways: SMSGateway[] = [
    {
      id: "1",
      name: "TextLocal India",
      provider: "textlocal",
      status: "active",
      country: "India",
      configuration: {
        apiUrl: "https://api.textlocal.in/send/",
        senderId: "MYCLTH",
        messageType: "transactional",
        enableUnicode: true,
        enableDeliveryReports: true,
        messageExpiry: 48
      },
      credentials: {
        hasApiKey: true,
        hasAuthToken: false
      },
      limits: {
        dailyLimit: 10000,
        monthlyLimit: 300000,
        rateLimit: 100,
        currentUsage: {
          daily: 1245,
          monthly: 23456
        }
      },
      pricing: {
        costPerSMS: 0.20,
        currency: "INR",
        discountTiers: [
          { volume: 10000, discount: 5 },
          { volume: 50000, discount: 10 },
          { volume: 100000, discount: 15 }
        ]
      },
      features: {
        supports2Way: false,
        supportsScheduling: true,
        supportsBulkSMS: true,
        supportsTemplates: true,
        supportsOTP: true
      }
    },
    {
      id: "2",
      name: "Twilio Global",
      provider: "twilio",
      status: "active",
      country: "Global",
      configuration: {
        apiUrl: "https://api.twilio.com/2010-04-01/Accounts",
        senderId: "+1234567890",
        messageType: "transactional",
        enableUnicode: true,
        enableDeliveryReports: true,
        messageExpiry: 72
      },
      credentials: {
        hasApiKey: true,
        hasAuthToken: true,
        expiresAt: "2025-12-31T23:59:59Z"
      },
      limits: {
        dailyLimit: 50000,
        monthlyLimit: 1500000,
        rateLimit: 300,
        currentUsage: {
          daily: 3456,
          monthly: 67890
        }
      },
      pricing: {
        costPerSMS: 0.0075,
        currency: "USD",
        discountTiers: [
          { volume: 100000, discount: 3 },
          { volume: 500000, discount: 5 },
          { volume: 1000000, discount: 8 }
        ]
      },
      features: {
        supports2Way: true,
        supportsScheduling: true,
        supportsBulkSMS: true,
        supportsTemplates: true,
        supportsOTP: true
      }
    },
    {
      id: "3",
      name: "MSG91 Test",
      provider: "msg91",
      status: "testing",
      country: "India",
      configuration: {
        apiUrl: "https://api.msg91.com/api/v2/sendsms",
        senderId: "MSGIND",
        messageType: "promotional",
        enableUnicode: false,
        enableDeliveryReports: false,
        messageExpiry: 24
      },
      credentials: {
        hasApiKey: false,
        hasAuthToken: false
      },
      limits: {
        dailyLimit: 1000,
        monthlyLimit: 30000,
        rateLimit: 50,
        currentUsage: {
          daily: 45,
          monthly: 567
        }
      },
      pricing: {
        costPerSMS: 0.15,
        currency: "INR",
        discountTiers: []
      },
      features: {
        supports2Way: true,
        supportsScheduling: true,
        supportsBulkSMS: true,
        supportsTemplates: false,
        supportsOTP: true
      }
    }
  ];

  const mockMessages: SMSMessage[] = [
    {
      id: "1",
      gatewayId: "1",
      gatewayName: "TextLocal India",
      messageId: "msg_123456789",
      to: "+919876543210",
      from: "MYCLTH",
      message: "Dear Ramesh, your appointment with Dr. Priya Sharma is confirmed for tomorrow at 2:00 PM. Please arrive 15 minutes early.",
      status: "delivered",
      messageType: "transactional",
      sentAt: "2025-01-11T14:30:00Z",
      deliveredAt: "2025-01-11T14:30:45Z",
      cost: 0.20,
      currency: "INR",
      metadata: {
        patientId: "patient_123",
        appointmentId: "apt_456",
        templateId: "tmpl_appointment_reminder"
      }
    },
    {
      id: "2",
      gatewayId: "2",
      gatewayName: "Twilio Global",
      messageId: "SM1234567890abcdef",
      to: "+1234567890",
      from: "+1987654321",
      message: "Your OTP for MyCareTeam login is: 123456. Valid for 10 minutes.",
      status: "delivered",
      messageType: "otp",
      sentAt: "2025-01-11T12:15:00Z",
      deliveredAt: "2025-01-11T12:15:30Z",
      cost: 0.0075,
      currency: "USD",
      metadata: {
        patientId: "patient_456"
      }
    },
    {
      id: "3",
      gatewayId: "1",
      gatewayName: "TextLocal India",
      messageId: "msg_987654321",
      to: "+919876543211",
      from: "MYCLTH",
      message: "Your lab results are ready. Please collect them from the lab or view online at mycaretem.com/results",
      status: "failed",
      messageType: "alert",
      sentAt: "2025-01-11T10:20:00Z",
      failureReason: "Invalid phone number",
      cost: 0,
      currency: "INR",
      metadata: {
        patientId: "patient_789"
      }
    }
  ];

  const mockTemplates: SMSTemplate[] = [
    {
      id: "1",
      name: "Appointment Reminder",
      content: "Dear {{patient_name}}, your appointment with {{doctor_name}} is confirmed for {{date}} at {{time}}. Please arrive 15 minutes early.",
      type: "appointment_reminder",
      variables: ["patient_name", "doctor_name", "date", "time"],
      category: "clinical",
      isApproved: true,
      usageCount: 1245,
      lastUsed: "2025-01-11T14:30:00Z",
      compliance: {
        dltApproved: true,
        templateId: "1007161877999548439"
      }
    },
    {
      id: "2",
      name: "Medication Reminder",
      content: "Hi {{patient_name}}, this is a reminder to take your {{medication_name}} at {{time}}. For queries, call us at {{clinic_phone}}.",
      type: "medication_reminder",
      variables: ["patient_name", "medication_name", "time", "clinic_phone"],
      category: "clinical",
      isApproved: true,
      usageCount: 892,
      lastUsed: "2025-01-11T08:00:00Z",
      compliance: {
        dltApproved: true,
        templateId: "1007161877999548440"
      }
    },
    {
      id: "3",
      name: "OTP Verification",
      content: "Your OTP for MyCareTeam login is: {{otp}}. Valid for {{validity}} minutes. Do not share this code.",
      type: "otp",
      variables: ["otp", "validity"],
      category: "administrative",
      isApproved: true,
      usageCount: 3456,
      lastUsed: "2025-01-11T12:15:00Z",
      compliance: {
        dltApproved: true,
        templateId: "1007161877999548441"
      }
    }
  ];

  const displayGateways = gateways.length > 0 ? gateways : mockGateways;
  const displayMessages = messages.length > 0 ? messages : mockMessages;
  const displayTemplates = templates.length > 0 ? templates : mockTemplates;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-800";
      case "inactive": return "bg-gray-100 text-gray-800";
      case "testing": return "bg-yellow-100 text-yellow-800";
      case "error": return "bg-red-100 text-red-800";
      case "delivered": return "bg-green-100 text-green-800";
      case "sent": return "bg-blue-100 text-blue-800";
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "failed": return "bg-red-100 text-red-800";
      case "undelivered": return "bg-orange-100 text-orange-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getProviderIcon = (provider: string) => {
    switch (provider) {
      case "twilio": return "📞";
      case "textlocal": return "📱";
      case "msg91": return "💬";
      case "kaleyra": return "📲";
      case "gupshup": return "💭";
      case "aws_sns": return "☁️";
      case "fast2sms": return "⚡";
      default: return "📧";
    }
  };

  const calculateUsagePercentage = (current: number, limit: number) => {
    return Math.round((current / limit) * 100);
  };

  const calculateTotalSent = () => {
    return displayMessages.filter(m => m.status === 'delivered' || m.status === 'sent').length;
  };

  const calculateDeliveryRate = () => {
    const delivered = displayMessages.filter(m => m.status === 'delivered').length;
    const total = displayMessages.length;
    return total > 0 ? Math.round((delivered / total) * 100) : 0;
  };

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">SMS Gateway Integration</h3>
          <p className="text-gray-600 dark:text-gray-300">Manage SMS messaging and gateway configurations</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Gateway
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add SMS Gateway</DialogTitle>
                <DialogDescription>
                  Configure a new SMS gateway integration
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Gateway Name</Label>
                    <Input placeholder="e.g., TextLocal India" />
                  </div>
                  <div>
                    <Label>Provider</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select provider" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="twilio">Twilio</SelectItem>
                        <SelectItem value="textlocal">TextLocal</SelectItem>
                        <SelectItem value="msg91">MSG91</SelectItem>
                        <SelectItem value="kaleyra">Kaleyra</SelectItem>
                        <SelectItem value="gupshup">Gupshup</SelectItem>
                        <SelectItem value="aws_sns">AWS SNS</SelectItem>
                        <SelectItem value="fast2sms">Fast2SMS</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Country</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select country" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="india">India</SelectItem>
                        <SelectItem value="usa">USA</SelectItem>
                        <SelectItem value="uk">UK</SelectItem>
                        <SelectItem value="global">Global</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Message Type</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="transactional">Transactional</SelectItem>
                        <SelectItem value="promotional">Promotional</SelectItem>
                        <SelectItem value="otp">OTP</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <Label>API URL</Label>
                  <Input placeholder="https://api.gateway.com/send" />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Sender ID</Label>
                    <Input placeholder="MYCLTH" />
                  </div>
                  <div>
                    <Label>Daily Limit</Label>
                    <Input type="number" placeholder="10000" />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Cost per SMS</Label>
                    <Input type="number" placeholder="0.20" step="0.01" />
                  </div>
                  <div>
                    <Label>Currency</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select currency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="INR">INR</SelectItem>
                        <SelectItem value="USD">USD</SelectItem>
                        <SelectItem value="EUR">EUR</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="space-y-3">
                  <Label>Features</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {["Unicode Support", "Delivery Reports", "2-Way SMS", "Bulk SMS", "Scheduling", "Templates"].map((feature) => (
                      <div key={feature} className="flex items-center space-x-2">
                        <input type="checkbox" id={feature} />
                        <Label htmlFor={feature} className="text-sm">
                          {feature}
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
                  Add Gateway
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          
          <Dialog open={showSendDialog} onOpenChange={setShowSendDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Send className="h-4 w-4 mr-2" />
                Send Test SMS
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Send Test SMS</DialogTitle>
                <DialogDescription>
                  Send a test SMS to verify gateway configuration
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>SMS Gateway</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select gateway" />
                    </SelectTrigger>
                    <SelectContent>
                      {displayGateways.filter(g => g.status === 'active' || g.status === 'testing').map((gateway) => (
                        <SelectItem key={gateway.id} value={gateway.id}>
                          {gateway.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Phone Number</Label>
                  <Input 
                    placeholder="+919876543210"
                    value={testNumber}
                    onChange={(e) => setTestNumber(e.target.value)}
                  />
                </div>
                
                <div>
                  <Label>Message</Label>
                  <Textarea 
                    placeholder="This is a test SMS from MyCareTeam"
                    value={testMessage}
                    onChange={(e) => setTestMessage(e.target.value)}
                    rows={3}
                  />
                </div>
                
                <div>
                  <Label>Message Type</Label>
                  <Select defaultValue="transactional">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="transactional">Transactional</SelectItem>
                      <SelectItem value="promotional">Promotional</SelectItem>
                      <SelectItem value="otp">OTP</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowSendDialog(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={() => {
                    sendTestSMSMutation.mutate({
                      to: testNumber,
                      message: testMessage
                    });
                  }}
                  disabled={sendTestSMSMutation.isPending}
                >
                  <Send className="h-4 w-4 mr-2" />
                  Send SMS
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

      {/* SMS Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Sent</p>
                <p className="text-2xl font-bold text-blue-600">{calculateTotalSent()}</p>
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
                <p className="text-sm font-medium text-gray-600">Active Gateways</p>
                <p className="text-2xl font-bold text-purple-600">
                  {displayGateways.filter(g => g.status === 'active').length}
                </p>
              </div>
              <MessageSquare className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Templates</p>
                <p className="text-2xl font-bold text-orange-600">{displayTemplates.length}</p>
              </div>
              <MessageSquare className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* SMS Gateway Tabs */}
      <Tabs defaultValue="gateways" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="gateways">SMS Gateways</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* SMS Gateways */}
        <TabsContent value="gateways" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {gatewaysLoading ? (
              <div className="col-span-2 text-center py-8">Loading SMS gateways...</div>
            ) : displayGateways.length === 0 ? (
              <div className="col-span-2 text-center py-8">
                <MessageSquare className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium mb-2">No SMS gateways configured</h3>
                <p className="text-gray-500 mb-4">Add SMS gateways to send healthcare notifications</p>
                <Button onClick={() => setShowAddDialog(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add First Gateway
                </Button>
              </div>
            ) : (
              displayGateways.map((gateway) => (
                <Card key={gateway.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-3">
                        <div className="text-3xl">{getProviderIcon(gateway.provider)}</div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-semibold">{gateway.name}</h4>
                            <Badge className={getStatusColor(gateway.status)}>
                              {gateway.status}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {gateway.configuration.messageType}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">
                            {gateway.provider} • {gateway.country}
                          </p>
                          <div className="text-sm text-gray-500">
                            Sender ID: {gateway.configuration.senderId}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      {/* Credentials Status */}
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${
                            gateway.credentials.hasApiKey ? 'bg-green-500' : 'bg-red-500'
                          }`}></div>
                          <span>API Key</span>
                        </div>
                        {gateway.provider === 'twilio' && (
                          <div className="flex items-center gap-2">
                            <div className={`w-2 h-2 rounded-full ${
                              gateway.credentials.hasAuthToken ? 'bg-green-500' : 'bg-red-500'
                            }`}></div>
                            <span>Auth Token</span>
                          </div>
                        )}
                      </div>
                      
                      {/* Usage Statistics */}
                      <div>
                        <h5 className="font-medium text-sm mb-2">Usage Statistics</h5>
                        <div className="space-y-2">
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span>Daily Usage</span>
                              <span>{gateway.limits.currentUsage.daily} / {gateway.limits.dailyLimit}</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full" 
                                style={{ 
                                  width: `${calculateUsagePercentage(
                                    gateway.limits.currentUsage.daily,
                                    gateway.limits.dailyLimit
                                  )}%` 
                                }}
                              ></div>
                            </div>
                          </div>
                          
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span>Monthly Usage</span>
                              <span>{gateway.limits.currentUsage.monthly} / {gateway.limits.monthlyLimit}</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-green-600 h-2 rounded-full" 
                                style={{ 
                                  width: `${calculateUsagePercentage(
                                    gateway.limits.currentUsage.monthly,
                                    gateway.limits.monthlyLimit
                                  )}%` 
                                }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Pricing */}
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <h5 className="font-medium mb-1">Pricing</h5>
                          <div>
                            {gateway.pricing.costPerSMS} {gateway.pricing.currency} per SMS
                          </div>
                        </div>
                        <div>
                          <h5 className="font-medium mb-1">Rate Limit</h5>
                          <div>
                            {gateway.limits.rateLimit} SMS/minute
                          </div>
                        </div>
                      </div>
                      
                      {/* Features */}
                      <div>
                        <h5 className="font-medium text-sm mb-2">Features</h5>
                        <div className="flex flex-wrap gap-1">
                          {gateway.features.supports2Way && (
                            <Badge variant="outline" className="text-xs">2-Way SMS</Badge>
                          )}
                          {gateway.features.supportsScheduling && (
                            <Badge variant="outline" className="text-xs">Scheduling</Badge>
                          )}
                          {gateway.features.supportsBulkSMS && (
                            <Badge variant="outline" className="text-xs">Bulk SMS</Badge>
                          )}
                          {gateway.features.supportsTemplates && (
                            <Badge variant="outline" className="text-xs">Templates</Badge>
                          )}
                          {gateway.features.supportsOTP && (
                            <Badge variant="outline" className="text-xs">OTP</Badge>
                          )}
                        </div>
                      </div>
                      
                      {gateway.status === 'error' && (
                        <Alert className="border-red-200 bg-red-50">
                          <AlertTriangle className="h-4 w-4 text-red-600" />
                          <AlertTitle className="text-red-800">Gateway Error</AlertTitle>
                          <AlertDescription className="text-red-700">
                            SMS gateway is experiencing issues. Check credentials and configuration.
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>
                    
                    <div className="flex gap-2 mt-6 pt-4 border-t">
                      <Button size="sm">
                        <Settings className="h-3 w-3 mr-1" />
                        Configure
                      </Button>
                      <Button variant="outline" size="sm" disabled={gateway.status === 'error'}>
                        <Send className="h-3 w-3 mr-1" />
                        Test
                      </Button>
                      <Button variant="outline" size="sm">
                        <RefreshCw className="h-3 w-3 mr-1" />
                        Sync
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* SMS Messages */}
        <TabsContent value="messages" className="space-y-4">
          <div className="space-y-4">
            {messagesLoading ? (
              <div className="text-center py-8">Loading SMS messages...</div>
            ) : displayMessages.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <MessageSquare className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No SMS messages found</h3>
                  <p className="text-gray-500">SMS messages will appear here when sent</p>
                </CardContent>
              </Card>
            ) : (
              displayMessages.map((message) => (
                <Card key={message.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge className={getStatusColor(message.status)}>
                            {message.status}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {message.messageType}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {message.gatewayName}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-4">
                          <div>
                            <strong>To:</strong> {message.to}
                          </div>
                          <div>
                            <strong>From:</strong> {message.from}
                          </div>
                          <div>
                            <strong>Cost:</strong> {message.cost} {message.currency}
                          </div>
                          <div>
                            <strong>Sent:</strong> {message.sentAt ? new Date(message.sentAt).toLocaleString() : 'Pending'}
                          </div>
                        </div>
                        
                        <div className="bg-gray-50 p-3 rounded text-sm mb-4">
                          {message.message}
                        </div>
                        
                        {message.failureReason && (
                          <div className="p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700 mb-4">
                            <strong>Failure Reason:</strong> {message.failureReason}
                          </div>
                        )}
                        
                        {message.metadata && (
                          <div className="flex flex-wrap gap-1">
                            {message.metadata.patientId && (
                              <Badge variant="outline" className="text-xs">
                                Patient: {message.metadata.patientId}
                              </Badge>
                            )}
                            {message.metadata.appointmentId && (
                              <Badge variant="outline" className="text-xs">
                                Appointment: {message.metadata.appointmentId}
                              </Badge>
                            )}
                            {message.metadata.templateId && (
                              <Badge variant="outline" className="text-xs">
                                Template: {message.metadata.templateId}
                              </Badge>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* SMS Templates */}
        <TabsContent value="templates" className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="text-lg font-medium">SMS Templates</h4>
              <p className="text-gray-600">Pre-approved message templates for different scenarios</p>
            </div>
            <Dialog open={showTemplateDialog} onOpenChange={setShowTemplateDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Template
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Create SMS Template</DialogTitle>
                  <DialogDescription>
                    Create a new SMS template for healthcare communications
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Template Name</Label>
                      <Input placeholder="e.g., Appointment Reminder" />
                    </div>
                    <div>
                      <Label>Category</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="clinical">Clinical</SelectItem>
                          <SelectItem value="administrative">Administrative</SelectItem>
                          <SelectItem value="marketing">Marketing</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div>
                    <Label>Template Type</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="appointment_reminder">Appointment Reminder</SelectItem>
                        <SelectItem value="medication_reminder">Medication Reminder</SelectItem>
                        <SelectItem value="test_results">Test Results</SelectItem>
                        <SelectItem value="payment_reminder">Payment Reminder</SelectItem>
                        <SelectItem value="otp">OTP</SelectItem>
                        <SelectItem value="custom">Custom</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div>
                    <Label>Message Content</Label>
                    <Textarea 
                      placeholder="Dear {{patient_name}}, your appointment with {{doctor_name}} is confirmed for {{date}} at {{time}}."
                      rows={4}
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Use {{variable_name}} for dynamic content. Common variables: patient_name, doctor_name, date, time, clinic_phone
                    </p>
                  </div>
                  
                  <div>
                    <Label>DLT Template ID (for India)</Label>
                    <Input placeholder="1007161877999548439" />
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowTemplateDialog(false)}>
                    Cancel
                  </Button>
                  <Button onClick={() => setShowTemplateDialog(false)}>
                    Create Template
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {templatesLoading ? (
              <div className="col-span-2 text-center py-8">Loading templates...</div>
            ) : displayTemplates.length === 0 ? (
              <div className="col-span-2 text-center py-8">
                <MessageSquare className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium mb-2">No SMS templates</h3>
                <p className="text-gray-500 mb-4">Create reusable SMS templates for different scenarios</p>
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
                          {template.isApproved ? (
                            <Badge className="bg-green-100 text-green-800">Approved</Badge>
                          ) : (
                            <Badge className="bg-yellow-100 text-yellow-800">Pending</Badge>
                          )}
                          {template.compliance.dltApproved && (
                            <Badge className="bg-blue-100 text-blue-800">DLT</Badge>
                          )}
                        </div>
                        
                        <div className="bg-gray-50 p-3 rounded text-sm mb-4">
                          {template.content}
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                          <span>Used: {template.usageCount} times</span>
                          <span>Last used: {new Date(template.lastUsed).toLocaleDateString()}</span>
                        </div>
                        
                        {template.variables.length > 0 && (
                          <div>
                            <h5 className="font-medium text-sm mb-1">Variables:</h5>
                            <div className="flex flex-wrap gap-1">
                              {template.variables.map((variable) => (
                                <Badge key={variable} variant="outline" className="text-xs">
                                  {variable}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {template.compliance.templateId && (
                          <div className="mt-3 text-sm text-gray-600">
                            <strong>DLT Template ID:</strong> {template.compliance.templateId}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex gap-2 pt-4 border-t">
                      <Button size="sm">
                        <Send className="h-3 w-3 mr-1" />
                        Use Template
                      </Button>
                      <Button variant="outline" size="sm">
                        <Settings className="h-3 w-3 mr-1" />
                        Edit
                      </Button>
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
              <h3 className="text-lg font-medium mb-2">SMS Analytics</h3>
              <p className="text-gray-500">Detailed analytics and performance metrics for SMS messaging</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}