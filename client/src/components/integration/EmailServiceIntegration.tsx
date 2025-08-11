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
  Mail, 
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
  BarChart3,
  FileText,
  Image,
  Paperclip
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface EmailService {
  id: string;
  name: string;
  provider: "sendgrid" | "mailgun" | "ses" | "smtp" | "postmark" | "mailchimp" | "other";
  status: "active" | "inactive" | "testing" | "error";
  configuration: {
    smtpHost?: string;
    smtpPort?: number;
    apiUrl?: string;
    fromEmail: string;
    fromName: string;
    replyTo?: string;
    enableTracking: boolean;
    enableClickTracking: boolean;
    enableOpenTracking: boolean;
    enableUnsubscribe: boolean;
  };
  credentials: {
    hasApiKey: boolean;
    hasSmtpAuth: boolean;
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
    costPerEmail: number;
    currency: string;
    includedEmails: number;
  };
  features: {
    supportsHtml: boolean;
    supportsAttachments: boolean;
    supportsTemplates: boolean;
    supportsBulkEmail: boolean;
    supportsScheduling: boolean;
    supportsAutomation: boolean;
  };
}

interface EmailMessage {
  id: string;
  serviceId: string;
  serviceName: string;
  messageId: string;
  to: string[];
  cc?: string[];
  bcc?: string[];
  from: string;
  subject: string;
  content: string;
  isHtml: boolean;
  status: "pending" | "sent" | "delivered" | "opened" | "clicked" | "failed" | "bounced" | "spam";
  type: "transactional" | "promotional" | "notification" | "reminder" | "newsletter";
  scheduledAt?: string;
  sentAt?: string;
  deliveredAt?: string;
  openedAt?: string;
  clickedAt?: string;
  failureReason?: string;
  attachments?: Array<{
    filename: string;
    size: number;
    contentType: string;
  }>;
  metadata: {
    patientId?: string;
    appointmentId?: string;
    templateId?: string;
    campaign?: string;
  };
}

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  content: string;
  isHtml: boolean;
  type: "appointment_confirmation" | "test_results" | "payment_reminder" | "welcome" | "newsletter" | "custom";
  variables: string[];
  category: "clinical" | "administrative" | "marketing";
  isActive: boolean;
  usageCount: number;
  lastUsed: string;
  previewText?: string;
}

export default function EmailServiceIntegration() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showSendDialog, setShowSendDialog] = useState(false);
  const [showTemplateDialog, setShowTemplateDialog] = useState(false);
  const [testEmail, setTestEmail] = useState("");
  const [testSubject, setTestSubject] = useState("");
  const [testContent, setTestContent] = useState("");

  // Fetch email services
  const { data: services = [], isLoading: servicesLoading } = useQuery({
    queryKey: ["/api/integrations/email-services"],
    queryFn: () => apiRequest("GET", "/api/integrations/email-services").then(res => res.json())
  });

  // Fetch email messages
  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ["/api/integrations/email-messages"],
    queryFn: () => apiRequest("GET", "/api/integrations/email-messages").then(res => res.json())
  });

  // Fetch email templates
  const { data: templates = [], isLoading: templatesLoading } = useQuery({
    queryKey: ["/api/integrations/email-templates"],
    queryFn: () => apiRequest("GET", "/api/integrations/email-templates").then(res => res.json())
  });

  const mockServices: EmailService[] = [
    {
      id: "1",
      name: "SendGrid Healthcare",
      provider: "sendgrid",
      status: "active",
      configuration: {
        apiUrl: "https://api.sendgrid.com/v3/mail/send",
        fromEmail: "noreply@mycareterm.com",
        fromName: "MyCareTeam",
        replyTo: "support@mycareterm.com",
        enableTracking: true,
        enableClickTracking: true,
        enableOpenTracking: true,
        enableUnsubscribe: true
      },
      credentials: {
        hasApiKey: true,
        hasSmtpAuth: false
      },
      limits: {
        dailyLimit: 100000,
        monthlyLimit: 3000000,
        rateLimit: 1000,
        currentUsage: {
          daily: 2456,
          monthly: 45678
        }
      },
      pricing: {
        costPerEmail: 0.0006,
        currency: "USD",
        includedEmails: 40000
      },
      features: {
        supportsHtml: true,
        supportsAttachments: true,
        supportsTemplates: true,
        supportsBulkEmail: true,
        supportsScheduling: true,
        supportsAutomation: true
      }
    },
    {
      id: "2",
      name: "AWS SES",
      provider: "ses",
      status: "active",
      configuration: {
        apiUrl: "https://email.us-east-1.amazonaws.com",
        fromEmail: "notifications@mycareterm.com",
        fromName: "MyCareTeam Notifications",
        enableTracking: false,
        enableClickTracking: false,
        enableOpenTracking: false,
        enableUnsubscribe: false
      },
      credentials: {
        hasApiKey: true,
        hasSmtpAuth: true
      },
      limits: {
        dailyLimit: 200,
        monthlyLimit: 6000,
        rateLimit: 14,
        currentUsage: {
          daily: 45,
          monthly: 1234
        }
      },
      pricing: {
        costPerEmail: 0.0001,
        currency: "USD",
        includedEmails: 0
      },
      features: {
        supportsHtml: true,
        supportsAttachments: true,
        supportsTemplates: false,
        supportsBulkEmail: true,
        supportsScheduling: false,
        supportsAutomation: false
      }
    }
  ];

  const mockMessages: EmailMessage[] = [
    {
      id: "1",
      serviceId: "1",
      serviceName: "SendGrid Healthcare",
      messageId: "msg_123456789",
      to: ["ramesh.patel@email.com"],
      from: "noreply@mycareterm.com",
      subject: "Appointment Confirmation - Dr. Priya Sharma",
      content: "Dear Ramesh, your appointment with Dr. Priya Sharma is confirmed for tomorrow at 2:00 PM.",
      isHtml: true,
      status: "delivered",
      type: "transactional",
      sentAt: "2025-01-11T14:30:00Z",
      deliveredAt: "2025-01-11T14:30:15Z",
      openedAt: "2025-01-11T15:45:00Z",
      metadata: {
        patientId: "patient_123",
        appointmentId: "apt_456",
        templateId: "tmpl_appointment_confirmation"
      }
    },
    {
      id: "2",
      serviceId: "2",
      serviceName: "AWS SES",
      messageId: "0000014a-f4d4-4f62-b326-8example",
      to: ["john.smith@email.com"],
      from: "notifications@mycareterm.com",
      subject: "Lab Results Available",
      content: "Your lab results are now available. Please log in to view them.",
      isHtml: false,
      status: "opened",
      type: "notification",
      sentAt: "2025-01-11T12:15:00Z",
      deliveredAt: "2025-01-11T12:15:30Z",
      openedAt: "2025-01-11T13:20:00Z",
      clickedAt: "2025-01-11T13:21:00Z",
      metadata: {
        patientId: "patient_456"
      }
    }
  ];

  const mockTemplates: EmailTemplate[] = [
    {
      id: "1",
      name: "Appointment Confirmation",
      subject: "Appointment Confirmation - {{doctor_name}}",
      content: `<!DOCTYPE html>
<html>
<body>
<h2>Appointment Confirmation</h2>
<p>Dear {{patient_name}},</p>
<p>Your appointment with {{doctor_name}} is confirmed for {{date}} at {{time}}.</p>
<p>Please arrive 15 minutes early and bring your insurance card.</p>
<p>Best regards,<br>MyCareTeam</p>
</body>
</html>`,
      isHtml: true,
      type: "appointment_confirmation",
      variables: ["patient_name", "doctor_name", "date", "time"],
      category: "clinical",
      isActive: true,
      usageCount: 1245,
      lastUsed: "2025-01-11T14:30:00Z",
      previewText: "Your appointment confirmation details"
    },
    {
      id: "2",
      name: "Test Results Available",
      subject: "Your Test Results are Ready",
      content: `Dear {{patient_name}},

Your test results for {{test_name}} are now available.

Please log in to your patient portal to view the results, or contact us at {{clinic_phone}} if you have any questions.

Thank you,
{{clinic_name}}`,
      isHtml: false,
      type: "test_results",
      variables: ["patient_name", "test_name", "clinic_phone", "clinic_name"],
      category: "clinical",
      isActive: true,
      usageCount: 892,
      lastUsed: "2025-01-11T12:15:00Z"
    }
  ];

  const displayServices = services.length > 0 ? services : mockServices;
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
      case "opened": return "bg-purple-100 text-purple-800";
      case "clicked": return "bg-indigo-100 text-indigo-800";
      case "bounced": return "bg-orange-100 text-orange-800";
      case "spam": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getProviderIcon = (provider: string) => {
    switch (provider) {
      case "sendgrid": return "📧";
      case "mailgun": return "🔫";
      case "ses": return "☁️";
      case "smtp": return "📮";
      case "postmark": return "📬";
      case "mailchimp": return "🐵";
      default: return "✉️";
    }
  };

  const calculateDeliveryRate = () => {
    const delivered = displayMessages.filter(m => m.status === 'delivered' || m.status === 'opened' || m.status === 'clicked').length;
    const total = displayMessages.length;
    return total > 0 ? Math.round((delivered / total) * 100) : 0;
  };

  const calculateOpenRate = () => {
    const opened = displayMessages.filter(m => m.status === 'opened' || m.status === 'clicked').length;
    const delivered = displayMessages.filter(m => m.status === 'delivered' || m.status === 'opened' || m.status === 'clicked').length;
    return delivered > 0 ? Math.round((opened / delivered) * 100) : 0;
  };

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Email Service Integration</h3>
          <p className="text-gray-600 dark:text-gray-300">Manage email services and messaging configurations</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Service
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add Email Service</DialogTitle>
                <DialogDescription>Configure a new email service integration</DialogDescription>
              </DialogHeader>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Service Name</Label>
                    <Input placeholder="e.g., SendGrid Healthcare" />
                  </div>
                  <div>
                    <Label>Provider</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select provider" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sendgrid">SendGrid</SelectItem>
                        <SelectItem value="mailgun">Mailgun</SelectItem>
                        <SelectItem value="ses">AWS SES</SelectItem>
                        <SelectItem value="smtp">SMTP</SelectItem>
                        <SelectItem value="postmark">Postmark</SelectItem>
                        <SelectItem value="mailchimp">Mailchimp</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>From Email</Label>
                    <Input placeholder="noreply@mycareterm.com" />
                  </div>
                  <div>
                    <Label>From Name</Label>
                    <Input placeholder="MyCareTeam" />
                  </div>
                </div>
                
                <div>
                  <Label>Reply To Email</Label>
                  <Input placeholder="support@mycareterm.com" />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Daily Limit</Label>
                    <Input type="number" placeholder="100000" />
                  </div>
                  <div>
                    <Label>Rate Limit (per minute)</Label>
                    <Input type="number" placeholder="1000" />
                  </div>
                </div>
                
                <div className="space-y-3">
                  <Label>Features</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {["HTML Support", "Attachments", "Templates", "Bulk Email", "Scheduling", "Tracking"].map((feature) => (
                      <div key={feature} className="flex items-center space-x-2">
                        <input type="checkbox" id={feature} defaultChecked />
                        <Label htmlFor={feature} className="text-sm">{feature}</Label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
                <Button onClick={() => setShowAddDialog(false)}>Add Service</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          
          <Dialog open={showSendDialog} onOpenChange={setShowSendDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Send className="h-4 w-4 mr-2" />
                Send Test Email
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>Send Test Email</DialogTitle>
                <DialogDescription>Send a test email to verify service configuration</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Email Service</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select service" />
                    </SelectTrigger>
                    <SelectContent>
                      {displayServices.filter(s => s.status === 'active').map((service) => (
                        <SelectItem key={service.id} value={service.id}>{service.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>To Email</Label>
                  <Input 
                    placeholder="test@example.com"
                    value={testEmail}
                    onChange={(e) => setTestEmail(e.target.value)}
                  />
                </div>
                
                <div>
                  <Label>Subject</Label>
                  <Input 
                    placeholder="Test Email from MyCareTeam"
                    value={testSubject}
                    onChange={(e) => setTestSubject(e.target.value)}
                  />
                </div>
                
                <div>
                  <Label>Content</Label>
                  <Textarea 
                    placeholder="This is a test email to verify the email service configuration."
                    value={testContent}
                    onChange={(e) => setTestContent(e.target.value)}
                    rows={4}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowSendDialog(false)}>Cancel</Button>
                <Button>
                  <Send className="h-4 w-4 mr-2" />
                  Send Email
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

      {/* Email Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Sent</p>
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
              <Mail className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active Services</p>
                <p className="text-2xl font-bold text-orange-600">
                  {displayServices.filter(s => s.status === 'active').length}
                </p>
              </div>
              <Globe className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Email Service Tabs */}
      <Tabs defaultValue="services" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="services">Email Services</TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Email Services */}
        <TabsContent value="services" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {servicesLoading ? (
              <div className="col-span-2 text-center py-8">Loading email services...</div>
            ) : displayServices.length === 0 ? (
              <div className="col-span-2 text-center py-8">
                <Mail className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium mb-2">No email services configured</h3>
                <p className="text-gray-500 mb-4">Add email services to send healthcare communications</p>
                <Button onClick={() => setShowAddDialog(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add First Service
                </Button>
              </div>
            ) : (
              displayServices.map((service) => (
                <Card key={service.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-3">
                        <div className="text-3xl">{getProviderIcon(service.provider)}</div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-semibold">{service.name}</h4>
                            <Badge className={getStatusColor(service.status)}>
                              {service.status}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">
                            {service.provider} • {service.configuration.fromEmail}
                          </p>
                          <div className="text-sm text-gray-500">
                            From: {service.configuration.fromName}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      {/* Usage Statistics */}
                      <div>
                        <h5 className="font-medium text-sm mb-2">Usage Statistics</h5>
                        <div className="space-y-2">
                          <div>
                            <div className="flex justify-between text-sm mb-1">
                              <span>Daily Usage</span>
                              <span>{service.limits.currentUsage.daily} / {service.limits.dailyLimit}</span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div 
                                className="bg-blue-600 h-2 rounded-full" 
                                style={{ 
                                  width: `${Math.round((service.limits.currentUsage.daily / service.limits.dailyLimit) * 100)}%` 
                                }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Configuration */}
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <h5 className="font-medium mb-1">Rate Limit</h5>
                          <div>{service.limits.rateLimit} emails/min</div>
                        </div>
                        <div>
                          <h5 className="font-medium mb-1">Cost</h5>
                          <div>{service.pricing.costPerEmail} {service.pricing.currency}</div>
                        </div>
                      </div>
                      
                      {/* Features */}
                      <div>
                        <h5 className="font-medium text-sm mb-2">Features</h5>
                        <div className="flex flex-wrap gap-1">
                          {service.features.supportsHtml && (
                            <Badge variant="outline" className="text-xs">HTML</Badge>
                          )}
                          {service.features.supportsAttachments && (
                            <Badge variant="outline" className="text-xs">Attachments</Badge>
                          )}
                          {service.features.supportsTemplates && (
                            <Badge variant="outline" className="text-xs">Templates</Badge>
                          )}
                          {service.features.supportsBulkEmail && (
                            <Badge variant="outline" className="text-xs">Bulk Email</Badge>
                          )}
                          {service.features.supportsScheduling && (
                            <Badge variant="outline" className="text-xs">Scheduling</Badge>
                          )}
                          {service.configuration.enableTracking && (
                            <Badge variant="outline" className="text-xs">Tracking</Badge>
                          )}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2 mt-6 pt-4 border-t">
                      <Button size="sm">
                        <Settings className="h-3 w-3 mr-1" />
                        Configure
                      </Button>
                      <Button variant="outline" size="sm" disabled={service.status === 'error'}>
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

        {/* Email Messages */}
        <TabsContent value="messages" className="space-y-4">
          <div className="space-y-4">
            {messagesLoading ? (
              <div className="text-center py-8">Loading email messages...</div>
            ) : displayMessages.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Mail className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No email messages found</h3>
                  <p className="text-gray-500">Email messages will appear here when sent</p>
                </CardContent>
              </Card>
            ) : (
              displayMessages.map((message) => (
                <Card key={message.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-medium">{message.subject}</h4>
                          <Badge className={getStatusColor(message.status)}>
                            {message.status}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {message.type}
                          </Badge>
                          {message.isHtml && (
                            <Badge variant="outline" className="text-xs">HTML</Badge>
                          )}
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-4">
                          <div>
                            <strong>To:</strong> {message.to.join(', ')}
                          </div>
                          <div>
                            <strong>From:</strong> {message.from}
                          </div>
                          <div>
                            <strong>Service:</strong> {message.serviceName}
                          </div>
                          <div>
                            <strong>Sent:</strong> {message.sentAt ? new Date(message.sentAt).toLocaleString() : 'Pending'}
                          </div>
                        </div>
                        
                        <div className="bg-gray-50 p-3 rounded text-sm mb-4 max-h-24 overflow-y-auto">
                          {message.isHtml ? (
                            <div dangerouslySetInnerHTML={{ __html: message.content.substring(0, 200) + '...' }} />
                          ) : (
                            message.content.substring(0, 200) + (message.content.length > 200 ? '...' : '')
                          )}
                        </div>
                        
                        {message.attachments && message.attachments.length > 0 && (
                          <div className="mb-4">
                            <h5 className="font-medium text-sm mb-2 flex items-center gap-1">
                              <Paperclip className="h-4 w-4" />
                              Attachments ({message.attachments.length})
                            </h5>
                            <div className="flex flex-wrap gap-1">
                              {message.attachments.map((attachment, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {attachment.filename} ({(attachment.size / 1024).toFixed(1)}KB)
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {(message.openedAt || message.clickedAt) && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600 mb-4">
                            {message.openedAt && (
                              <div>
                                <strong>Opened:</strong> {new Date(message.openedAt).toLocaleString()}
                              </div>
                            )}
                            {message.clickedAt && (
                              <div>
                                <strong>Clicked:</strong> {new Date(message.clickedAt).toLocaleString()}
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

        {/* Email Templates */}
        <TabsContent value="templates" className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="text-lg font-medium">Email Templates</h4>
              <p className="text-gray-600">Reusable email templates for different scenarios</p>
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
                  <DialogTitle>Create Email Template</DialogTitle>
                  <DialogDescription>Create a new email template for healthcare communications</DialogDescription>
                </DialogHeader>
                <div className="space-y-4 max-h-96 overflow-y-auto">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Template Name</Label>
                      <Input placeholder="e.g., Appointment Confirmation" />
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
                    <Label>Subject</Label>
                    <Input placeholder="Appointment Confirmation - {{doctor_name}}" />
                  </div>
                  
                  <div>
                    <Label>Content</Label>
                    <Textarea 
                      placeholder="Dear {{patient_name}}, your appointment with {{doctor_name}} is confirmed..."
                      rows={8}
                    />
                  </div>
                  
                  <div className="flex items-center space-x-2">
                    <input type="checkbox" id="isHtml" defaultChecked />
                    <Label htmlFor="isHtml">HTML Content</Label>
                  </div>
                </div>
                <DialogFooter>
                  <Button variant="outline" onClick={() => setShowTemplateDialog(false)}>Cancel</Button>
                  <Button onClick={() => setShowTemplateDialog(false)}>Create Template</Button>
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
                <h3 className="text-lg font-medium mb-2">No email templates</h3>
                <p className="text-gray-500 mb-4">Create reusable email templates</p>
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
                          {template.isHtml && (
                            <Badge variant="outline" className="text-xs">HTML</Badge>
                          )}
                        </div>
                        
                        <div className="mb-3">
                          <p className="text-sm font-medium text-gray-700">Subject:</p>
                          <p className="text-sm text-gray-600">{template.subject}</p>
                        </div>
                        
                        <div className="bg-gray-50 p-3 rounded text-sm mb-4 max-h-32 overflow-y-auto">
                          {template.isHtml ? (
                            <div dangerouslySetInnerHTML={{ 
                              __html: template.content.substring(0, 300) + (template.content.length > 300 ? '...' : '') 
                            }} />
                          ) : (
                            template.content.substring(0, 300) + (template.content.length > 300 ? '...' : '')
                          )}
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
              <h3 className="text-lg font-medium mb-2">Email Analytics</h3>
              <p className="text-gray-500">Detailed analytics and performance metrics for email messaging</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}