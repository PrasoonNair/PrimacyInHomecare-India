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
  MessageCircle, 
  Send, 
  Settings, 
  Plus, 
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
  Users,
  Phone,
  Image,
  FileText,
  BarChart3,
  AlertTriangle,
  Globe
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface WhatsAppAccount {
  id: string;
  name: string;
  phoneNumber: string;
  businessAccountId: string;
  whatsAppBusinessAccountId: string;
  status: "active" | "inactive" | "pending_verification" | "suspended" | "error";
  verificationStatus: "verified" | "pending" | "rejected";
  accountType: "business" | "api" | "cloud_api";
  configuration: {
    webhookUrl: string;
    accessToken: string;
    verifyToken: string;
    enableReadReceipts: boolean;
    enableTypingIndicators: boolean;
    enableDeliveryReceipts: boolean;
  };
  limits: {
    messagingTier: "tier_1" | "tier_2" | "tier_3" | "unlimited";
    dailyLimit: number;
    currentUsage: number;
    resetTime: string;
  };
  features: {
    supportText: boolean;
    supportMedia: boolean;
    supportDocuments: boolean;
    supportTemplates: boolean;
    supportButtons: boolean;
    supportLists: boolean;
    supportCatalog: boolean;
  };
}

interface WhatsAppMessage {
  id: string;
  accountId: string;
  accountName: string;
  messageId: string;
  to: string;
  from: string;
  type: "text" | "image" | "document" | "audio" | "video" | "template" | "interactive";
  content: {
    text?: string;
    mediaUrl?: string;
    mediaCaption?: string;
    templateName?: string;
    templateLanguage?: string;
    templateParameters?: string[];
  };
  status: "sent" | "delivered" | "read" | "failed" | "pending";
  direction: "inbound" | "outbound";
  timestamp: string;
  deliveredAt?: string;
  readAt?: string;
  failureReason?: string;
  metadata: {
    patientId?: string;
    appointmentId?: string;
    campaignId?: string;
    automationId?: string;
  };
}

interface WhatsAppTemplate {
  id: string;
  name: string;
  displayName: string;
  language: string;
  category: "marketing" | "utility" | "authentication" | "transactional";
  status: "approved" | "pending" | "rejected" | "disabled";
  components: Array<{
    type: "header" | "body" | "footer" | "buttons";
    text?: string;
    format?: "text" | "image" | "video" | "document";
    buttons?: Array<{
      type: "quick_reply" | "url" | "phone_number";
      text: string;
      url?: string;
      phoneNumber?: string;
    }>;
    variables?: string[];
  }>;
  usageCount: number;
  lastUsed: string;
  createdAt: string;
  updatedAt: string;
}

export default function WhatsAppIntegration() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showSendDialog, setShowSendDialog] = useState(false);
  const [showTemplateDialog, setShowTemplateDialog] = useState(false);
  const [testNumber, setTestNumber] = useState("");
  const [testMessage, setTestMessage] = useState("");

  // Fetch WhatsApp accounts
  const { data: accounts = [], isLoading: accountsLoading } = useQuery({
    queryKey: ["/api/integrations/whatsapp-accounts"],
    queryFn: () => apiRequest("GET", "/api/integrations/whatsapp-accounts").then(res => res.json())
  });

  // Fetch WhatsApp messages
  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ["/api/integrations/whatsapp-messages"],
    queryFn: () => apiRequest("GET", "/api/integrations/whatsapp-messages").then(res => res.json())
  });

  // Fetch WhatsApp templates
  const { data: templates = [], isLoading: templatesLoading } = useQuery({
    queryKey: ["/api/integrations/whatsapp-templates"],
    queryFn: () => apiRequest("GET", "/api/integrations/whatsapp-templates").then(res => res.json())
  });

  const mockAccounts: WhatsAppAccount[] = [
    {
      id: "1",
      name: "MyCareTeam Healthcare",
      phoneNumber: "+919876543210",
      businessAccountId: "business_123456",
      whatsAppBusinessAccountId: "waba_789012",
      status: "active",
      verificationStatus: "verified",
      accountType: "cloud_api",
      configuration: {
        webhookUrl: "https://mycareterm.com/webhooks/whatsapp",
        accessToken: "token_active",
        verifyToken: "verify_active",
        enableReadReceipts: true,
        enableTypingIndicators: true,
        enableDeliveryReceipts: true
      },
      limits: {
        messagingTier: "tier_2",
        dailyLimit: 10000,
        currentUsage: 1245,
        resetTime: "2025-01-12T00:00:00Z"
      },
      features: {
        supportText: true,
        supportMedia: true,
        supportDocuments: true,
        supportTemplates: true,
        supportButtons: true,
        supportLists: true,
        supportCatalog: false
      }
    },
    {
      id: "2",
      name: "Emergency Notifications",
      phoneNumber: "+919876543211",
      businessAccountId: "business_345678",
      whatsAppBusinessAccountId: "waba_901234",
      status: "pending_verification",
      verificationStatus: "pending",
      accountType: "business",
      configuration: {
        webhookUrl: "https://mycareterm.com/webhooks/whatsapp-emergency",
        accessToken: "token_pending",
        verifyToken: "verify_pending",
        enableReadReceipts: false,
        enableTypingIndicators: false,
        enableDeliveryReceipts: true
      },
      limits: {
        messagingTier: "tier_1",
        dailyLimit: 1000,
        currentUsage: 45,
        resetTime: "2025-01-12T00:00:00Z"
      },
      features: {
        supportText: true,
        supportMedia: false,
        supportDocuments: false,
        supportTemplates: true,
        supportButtons: false,
        supportLists: false,
        supportCatalog: false
      }
    }
  ];

  const mockMessages: WhatsAppMessage[] = [
    {
      id: "1",
      accountId: "1",
      accountName: "MyCareTeam Healthcare",
      messageId: "wamid.123456789",
      to: "+919876543210",
      from: "+919876543210",
      type: "template",
      content: {
        templateName: "appointment_reminder",
        templateLanguage: "en",
        templateParameters: ["Ramesh Patel", "Dr. Priya Sharma", "Tomorrow", "2:00 PM"]
      },
      status: "delivered",
      direction: "outbound",
      timestamp: "2025-01-11T14:30:00Z",
      deliveredAt: "2025-01-11T14:30:15Z",
      readAt: "2025-01-11T15:45:00Z",
      metadata: {
        patientId: "patient_123",
        appointmentId: "apt_456"
      }
    },
    {
      id: "2",
      accountId: "1",
      accountName: "MyCareTeam Healthcare",
      messageId: "wamid.987654321",
      to: "+919876543210",
      from: "+919876543212",
      type: "text",
      content: {
        text: "Yes, I confirm my appointment for tomorrow at 2 PM. Thank you!"
      },
      status: "read",
      direction: "inbound",
      timestamp: "2025-01-11T15:50:00Z",
      metadata: {
        patientId: "patient_123",
        appointmentId: "apt_456"
      }
    },
    {
      id: "3",
      accountId: "1",
      accountName: "MyCareTeam Healthcare",
      messageId: "wamid.111222333",
      to: "+919876543213",
      from: "+919876543210",
      type: "image",
      content: {
        mediaUrl: "https://example.com/lab_report.jpg",
        mediaCaption: "Your lab reports are ready. Please review and contact us if you have any questions."
      },
      status: "failed",
      direction: "outbound",
      timestamp: "2025-01-11T12:15:00Z",
      failureReason: "Invalid phone number",
      metadata: {
        patientId: "patient_456"
      }
    }
  ];

  const mockTemplates: WhatsAppTemplate[] = [
    {
      id: "1",
      name: "appointment_reminder",
      displayName: "Appointment Reminder",
      language: "en",
      category: "utility",
      status: "approved",
      components: [
        {
          type: "header",
          format: "text",
          text: "Appointment Reminder"
        },
        {
          type: "body",
          text: "Hi {{1}}, this is a reminder for your appointment with {{2}} scheduled for {{3}} at {{4}}. Please arrive 15 minutes early.",
          variables: ["patient_name", "doctor_name", "date", "time"]
        },
        {
          type: "footer",
          text: "MyCareTeam - Your Health Partner"
        },
        {
          type: "buttons",
          buttons: [
            {
              type: "quick_reply",
              text: "Confirm"
            },
            {
              type: "quick_reply",
              text: "Reschedule"
            }
          ]
        }
      ],
      usageCount: 1245,
      lastUsed: "2025-01-11T14:30:00Z",
      createdAt: "2025-01-01T00:00:00Z",
      updatedAt: "2025-01-10T12:00:00Z"
    },
    {
      id: "2",
      name: "lab_results_ready",
      displayName: "Lab Results Ready",
      language: "en",
      category: "utility",
      status: "approved",
      components: [
        {
          type: "header",
          format: "text",
          text: "Lab Results Available"
        },
        {
          type: "body",
          text: "Hello {{1}}, your lab results for {{2}} are now ready. You can view them online or collect them from our lab.",
          variables: ["patient_name", "test_name"]
        },
        {
          type: "buttons",
          buttons: [
            {
              type: "url",
              text: "View Online",
              url: "https://mycareterm.com/results/{{3}}"
            },
            {
              type: "phone_number",
              text: "Call Lab",
              phoneNumber: "+919876543210"
            }
          ]
        }
      ],
      usageCount: 892,
      lastUsed: "2025-01-11T12:15:00Z",
      createdAt: "2025-01-01T00:00:00Z",
      updatedAt: "2025-01-08T15:30:00Z"
    }
  ];

  const displayAccounts = accounts.length > 0 ? accounts : mockAccounts;
  const displayMessages = messages.length > 0 ? messages : mockMessages;
  const displayTemplates = templates.length > 0 ? templates : mockTemplates;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-800";
      case "inactive": return "bg-gray-100 text-gray-800";
      case "pending_verification": return "bg-yellow-100 text-yellow-800";
      case "suspended": return "bg-red-100 text-red-800";
      case "error": return "bg-red-100 text-red-800";
      case "verified": return "bg-green-100 text-green-800";
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "rejected": return "bg-red-100 text-red-800";
      case "approved": return "bg-green-100 text-green-800";
      case "disabled": return "bg-gray-100 text-gray-800";
      case "sent": return "bg-blue-100 text-blue-800";
      case "delivered": return "bg-green-100 text-green-800";
      case "read": return "bg-purple-100 text-purple-800";
      case "failed": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getMessageTypeIcon = (type: string) => {
    switch (type) {
      case "text": return <MessageCircle className="h-4 w-4" />;
      case "image": return <Image className="h-4 w-4" />;
      case "document": return <FileText className="h-4 w-4" />;
      case "audio": return <Phone className="h-4 w-4" />;
      case "video": return <Image className="h-4 w-4" />;
      case "template": return <FileText className="h-4 w-4" />;
      default: return <MessageCircle className="h-4 w-4" />;
    }
  };

  const calculateDeliveryRate = () => {
    const delivered = displayMessages.filter(m => m.status === 'delivered' || m.status === 'read').length;
    const total = displayMessages.filter(m => m.direction === 'outbound').length;
    return total > 0 ? Math.round((delivered / total) * 100) : 0;
  };

  const calculateReadRate = () => {
    const read = displayMessages.filter(m => m.status === 'read').length;
    const delivered = displayMessages.filter(m => m.status === 'delivered' || m.status === 'read').length;
    return delivered > 0 ? Math.round((read / delivered) * 100) : 0;
  };

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">WhatsApp Integration</h3>
          <p className="text-gray-600 dark:text-gray-300">Manage WhatsApp Business accounts and messaging</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Account
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add WhatsApp Business Account</DialogTitle>
                <DialogDescription>Connect a WhatsApp Business account for messaging</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Account Name</Label>
                    <Input placeholder="e.g., MyCareTeam Healthcare" />
                  </div>
                  <div>
                    <Label>Phone Number</Label>
                    <Input placeholder="+919876543210" />
                  </div>
                </div>
                
                <div>
                  <Label>Account Type</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select account type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="cloud_api">WhatsApp Cloud API</SelectItem>
                      <SelectItem value="business">WhatsApp Business API</SelectItem>
                      <SelectItem value="api">WhatsApp API</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Business Account ID</Label>
                  <Input placeholder="Enter your WhatsApp Business Account ID" />
                </div>
                
                <div>
                  <Label>Access Token</Label>
                  <Input type="password" placeholder="Enter your access token" />
                </div>
                
                <div>
                  <Label>Webhook URL</Label>
                  <Input placeholder="https://yourapp.com/webhooks/whatsapp" />
                </div>
                
                <div>
                  <Label>Verify Token</Label>
                  <Input placeholder="Enter webhook verify token" />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
                <Button onClick={() => setShowAddDialog(false)}>Connect Account</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          
          <Dialog open={showSendDialog} onOpenChange={setShowSendDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Send className="h-4 w-4 mr-2" />
                Send Message
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>Send WhatsApp Message</DialogTitle>
                <DialogDescription>Send a message via WhatsApp Business</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>WhatsApp Account</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select account" />
                    </SelectTrigger>
                    <SelectContent>
                      {displayAccounts.filter(a => a.status === 'active').map((account) => (
                        <SelectItem key={account.id} value={account.id}>{account.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>To (Phone Number)</Label>
                  <Input 
                    placeholder="+919876543210"
                    value={testNumber}
                    onChange={(e) => setTestNumber(e.target.value)}
                  />
                </div>
                
                <div>
                  <Label>Message Type</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="text">Text Message</SelectItem>
                      <SelectItem value="template">Template Message</SelectItem>
                      <SelectItem value="image">Image</SelectItem>
                      <SelectItem value="document">Document</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Message Content</Label>
                  <Textarea 
                    placeholder="Enter your message..."
                    value={testMessage}
                    onChange={(e) => setTestMessage(e.target.value)}
                    rows={4}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowSendDialog(false)}>Cancel</Button>
                <Button>
                  <Send className="h-4 w-4 mr-2" />
                  Send Message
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

      {/* WhatsApp Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Accounts</p>
                <p className="text-2xl font-bold text-green-600">
                  {displayAccounts.filter(a => a.status === 'active').length}
                </p>
              </div>
              <MessageCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Messages</p>
                <p className="text-2xl font-bold text-blue-600">{displayMessages.length}</p>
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
                <p className="text-2xl font-bold text-purple-600">{calculateDeliveryRate()}%</p>
              </div>
              <CheckCircle className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Read Rate</p>
                <p className="text-2xl font-bold text-orange-600">{calculateReadRate()}%</p>
              </div>
              <Clock className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* WhatsApp Integration Tabs */}
      <Tabs defaultValue="accounts" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="accounts">Business Accounts</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
          <TabsTrigger value="templates">Message Templates</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Business Accounts */}
        <TabsContent value="accounts" className="space-y-4">
          <div className="space-y-4">
            {accountsLoading ? (
              <div className="text-center py-8">Loading WhatsApp accounts...</div>
            ) : displayAccounts.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <MessageCircle className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No WhatsApp accounts connected</h3>
                  <p className="text-gray-500 mb-4">Connect WhatsApp Business accounts to send healthcare communications</p>
                  <Button onClick={() => setShowAddDialog(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Connect First Account
                  </Button>
                </CardContent>
              </Card>
            ) : (
              displayAccounts.map((account) => (
                <Card key={account.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-4">
                        <div className="text-3xl">💬</div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-semibold">{account.name}</h4>
                            <Badge className={getStatusColor(account.status)}>
                              {account.status.replace('_', ' ')}
                            </Badge>
                            <Badge className={getStatusColor(account.verificationStatus)}>
                              {account.verificationStatus}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {account.accountType}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">
                            {account.phoneNumber} • {account.businessAccountId}
                          </p>
                          <div className="text-sm text-gray-500">
                            Tier: {account.limits.messagingTier} • 
                            Daily usage: {account.limits.currentUsage} / {account.limits.dailyLimit}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      {/* Usage Progress */}
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Daily Message Usage</span>
                          <span>{account.limits.currentUsage} / {account.limits.dailyLimit}</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-green-600 h-2 rounded-full" 
                            style={{ 
                              width: `${Math.round((account.limits.currentUsage / account.limits.dailyLimit) * 100)}%` 
                            }}
                          ></div>
                        </div>
                      </div>
                      
                      {/* Configuration Status */}
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${
                            account.configuration.accessToken ? 'bg-green-500' : 'bg-red-500'
                          }`}></div>
                          <span>Access Token</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${
                            account.configuration.webhookUrl ? 'bg-green-500' : 'bg-red-500'
                          }`}></div>
                          <span>Webhook</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${
                            account.verificationStatus === 'verified' ? 'bg-green-500' : 'bg-yellow-500'
                          }`}></div>
                          <span>Verified</span>
                        </div>
                      </div>
                      
                      {/* Features */}
                      <div>
                        <h5 className="font-medium text-sm mb-2">Supported Features</h5>
                        <div className="flex flex-wrap gap-1">
                          {account.features.supportText && (
                            <Badge variant="outline" className="text-xs">Text</Badge>
                          )}
                          {account.features.supportMedia && (
                            <Badge variant="outline" className="text-xs">Media</Badge>
                          )}
                          {account.features.supportDocuments && (
                            <Badge variant="outline" className="text-xs">Documents</Badge>
                          )}
                          {account.features.supportTemplates && (
                            <Badge variant="outline" className="text-xs">Templates</Badge>
                          )}
                          {account.features.supportButtons && (
                            <Badge variant="outline" className="text-xs">Buttons</Badge>
                          )}
                          {account.features.supportLists && (
                            <Badge variant="outline" className="text-xs">Lists</Badge>
                          )}
                          {account.features.supportCatalog && (
                            <Badge variant="outline" className="text-xs">Catalog</Badge>
                          )}
                        </div>
                      </div>
                      
                      {account.status === 'error' && (
                        <Alert className="border-red-200 bg-red-50">
                          <AlertTriangle className="h-4 w-4 text-red-600" />
                          <AlertTitle className="text-red-800">Account Error</AlertTitle>
                          <AlertDescription className="text-red-700">
                            WhatsApp account is experiencing issues. Check credentials and webhook configuration.
                          </AlertDescription>
                        </Alert>
                      )}
                      
                      {account.verificationStatus === 'pending' && (
                        <Alert className="border-yellow-200 bg-yellow-50">
                          <Clock className="h-4 w-4 text-yellow-600" />
                          <AlertTitle className="text-yellow-800">Verification Pending</AlertTitle>
                          <AlertDescription className="text-yellow-700">
                            WhatsApp Business account verification is pending. This may take 1-3 business days.
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>
                    
                    <div className="flex gap-2 mt-6 pt-4 border-t">
                      <Button size="sm">
                        <Settings className="h-3 w-3 mr-1" />
                        Configure
                      </Button>
                      <Button variant="outline" size="sm" disabled={account.status !== 'active'}>
                        <Send className="h-3 w-3 mr-1" />
                        Send Test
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

        {/* Messages */}
        <TabsContent value="messages" className="space-y-4">
          <div className="space-y-4">
            {messagesLoading ? (
              <div className="text-center py-8">Loading WhatsApp messages...</div>
            ) : displayMessages.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <MessageCircle className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No WhatsApp messages found</h3>
                  <p className="text-gray-500">WhatsApp messages will appear here when sent or received</p>
                </CardContent>
              </Card>
            ) : (
              displayMessages.map((message) => (
                <Card key={message.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          {getMessageTypeIcon(message.type)}
                          <Badge className={getStatusColor(message.status)}>
                            {message.status}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {message.direction}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {message.type}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-4">
                          <div>
                            <strong>{message.direction === 'outbound' ? 'To:' : 'From:'}</strong> {message.direction === 'outbound' ? message.to : message.from}
                          </div>
                          <div>
                            <strong>Account:</strong> {message.accountName}
                          </div>
                          <div>
                            <strong>Time:</strong> {new Date(message.timestamp).toLocaleString()}
                          </div>
                          <div>
                            <strong>Type:</strong> {message.type}
                          </div>
                        </div>
                        
                        <div className="bg-gray-50 p-3 rounded text-sm mb-4">
                          {message.content.text && (
                            <p>{message.content.text}</p>
                          )}
                          {message.content.templateName && (
                            <div>
                              <strong>Template:</strong> {message.content.templateName} ({message.content.templateLanguage})
                              {message.content.templateParameters && (
                                <div className="mt-1">
                                  <strong>Parameters:</strong> {message.content.templateParameters.join(', ')}
                                </div>
                              )}
                            </div>
                          )}
                          {message.content.mediaUrl && (
                            <div>
                              <strong>Media:</strong> {message.content.mediaUrl}
                              {message.content.mediaCaption && (
                                <div><strong>Caption:</strong> {message.content.mediaCaption}</div>
                              )}
                            </div>
                          )}
                        </div>
                        
                        {(message.deliveredAt || message.readAt) && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600 mb-4">
                            {message.deliveredAt && (
                              <div>
                                <strong>Delivered:</strong> {new Date(message.deliveredAt).toLocaleString()}
                              </div>
                            )}
                            {message.readAt && (
                              <div>
                                <strong>Read:</strong> {new Date(message.readAt).toLocaleString()}
                              </div>
                            )}
                          </div>
                        )}
                        
                        {message.failureReason && (
                          <div className="p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700 mb-4">
                            <strong>Failure Reason:</strong> {message.failureReason}
                          </div>
                        )}
                        
                        {message.metadata && Object.keys(message.metadata).length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {Object.entries(message.metadata).map(([key, value]) => value && (
                              <Badge key={key} variant="outline" className="text-xs">
                                {key}: {value}
                              </Badge>
                            ))}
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

        {/* Message Templates */}
        <TabsContent value="templates" className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="text-lg font-medium">WhatsApp Message Templates</h4>
              <p className="text-gray-600">Pre-approved message templates for WhatsApp Business</p>
            </div>
            <Dialog open={showTemplateDialog} onOpenChange={setShowTemplateDialog}>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Template
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-4xl">
                <DialogHeader>
                  <DialogTitle>Create WhatsApp Template</DialogTitle>
                  <DialogDescription>Create a new message template for WhatsApp Business</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Template Name</Label>
                      <Input placeholder="e.g., appointment_reminder" />
                    </div>
                    <div>
                      <Label>Display Name</Label>
                      <Input placeholder="e.g., Appointment Reminder" />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Language</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select language" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="en">English</SelectItem>
                          <SelectItem value="hi">Hindi</SelectItem>
                          <SelectItem value="ta">Tamil</SelectItem>
                          <SelectItem value="te">Telugu</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Category</Label>
                      <Select>
                        <SelectTrigger>
                          <SelectValue placeholder="Select category" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="utility">Utility</SelectItem>
                          <SelectItem value="marketing">Marketing</SelectItem>
                          <SelectItem value="authentication">Authentication</SelectItem>
                          <SelectItem value="transactional">Transactional</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  
                  <div>
                    <Label>Header Text (Optional)</Label>
                    <Input placeholder="e.g., Appointment Reminder" />
                  </div>
                  
                  <div>
                    <Label>Body Text</Label>
                    <Textarea 
                      placeholder={`Hi {{1}}, this is a reminder for your appointment with {{2}} scheduled for {{3}} at {{4}}.`}
                      rows={4}
                    />
                    <p className="text-sm text-gray-500 mt-1">
                      Use {`{{1}}`}, {`{{2}}`}, etc. for dynamic variables. Maximum 1024 characters.
                    </p>
                  </div>
                  
                  <div>
                    <Label>Footer Text (Optional)</Label>
                    <Input placeholder="e.g., MyCareTeam - Your Health Partner" />
                  </div>
                  
                  <div>
                    <Label>Button Type (Optional)</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select button type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No Buttons</SelectItem>
                        <SelectItem value="quick_reply">Quick Reply</SelectItem>
                        <SelectItem value="url">URL Button</SelectItem>
                        <SelectItem value="phone">Phone Button</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowTemplateDialog(false)}>Cancel</Button>
                  <Button onClick={() => setShowTemplateDialog(false)}>Submit for Approval</Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {templatesLoading ? (
              <div className="col-span-2 text-center py-8">Loading templates...</div>
            ) : displayTemplates.length === 0 ? (
              <div className="col-span-2 text-center py-8">
                <FileText className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium mb-2">No WhatsApp templates</h3>
                <p className="text-gray-500 mb-4">Create message templates for WhatsApp Business</p>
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
                          <h4 className="font-medium">{template.displayName}</h4>
                          <Badge className={getStatusColor(template.status)}>
                            {template.status}
                          </Badge>
                          <Badge variant="outline">{template.category}</Badge>
                          <Badge variant="outline" className="text-xs">
                            {template.language}
                          </Badge>
                        </div>
                        
                        <div className="space-y-3 mb-4">
                          {template.components.map((component, index) => (
                            <div key={index} className="bg-gray-50 p-3 rounded text-sm">
                              <div className="font-medium text-xs text-gray-600 uppercase mb-1">
                                {component.type}
                              </div>
                              {component.text && (
                                <div>{component.text}</div>
                              )}
                              {component.buttons && (
                                <div className="mt-2 space-y-1">
                                  {component.buttons.map((button, btnIndex) => (
                                    <div key={btnIndex} className="inline-block mr-2">
                                      <Badge variant="outline" className="text-xs">
                                        {button.text}
                                      </Badge>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                        
                        <div className="flex items-center gap-4 text-sm text-gray-600 mb-3">
                          <span>Used: {template.usageCount} times</span>
                          <span>Last used: {new Date(template.lastUsed).toLocaleDateString()}</span>
                        </div>
                        
                        <div className="text-sm text-gray-500">
                          Created: {new Date(template.createdAt).toLocaleDateString()} • 
                          Updated: {new Date(template.updatedAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 pt-4 border-t">
                      <Button size="sm" disabled={template.status !== 'approved'}>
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
              <h3 className="text-lg font-medium mb-2">WhatsApp Analytics</h3>
              <p className="text-gray-500">Detailed analytics and performance metrics for WhatsApp messaging</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}