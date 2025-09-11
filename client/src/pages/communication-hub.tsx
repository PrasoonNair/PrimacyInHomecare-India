import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { 
  MessageSquare, Phone, Mail, Bell, Send, 
  Users, Smartphone, Languages, Volume2, 
  Clock, CheckCircle, AlertCircle, Broadcast,
  MessageCircle, PhoneCall, Hash, Globe
} from "lucide-react";
import { format } from "date-fns";

interface Message {
  id: string;
  type: 'whatsapp' | 'sms' | 'email' | 'ivr';
  recipient: string;
  message: string;
  status: 'sent' | 'delivered' | 'failed' | 'pending';
  timestamp: string;
  language: string;
}

interface Template {
  id: string;
  name: string;
  type: string;
  content: string;
  language: string;
  variables: string[];
  category: string;
}

interface BroadcastCampaign {
  id: string;
  name: string;
  type: string;
  recipients: number;
  status: 'scheduled' | 'in-progress' | 'completed';
  sentCount: number;
  deliveryRate: number;
  scheduledTime: string;
}

export default function CommunicationHub() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("whatsapp");
  const [messageContent, setMessageContent] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("hindi");
  const [selectedTemplate, setSelectedTemplate] = useState("");
  const [showEmergencyDialog, setShowEmergencyDialog] = useState(false);

  // Mock data
  const [recentMessages] = useState<Message[]>([
    {
      id: "MSG001",
      type: "whatsapp",
      recipient: "+91 98765 43210",
      message: "आज की विजिट 3 बजे शेड्यूल है। कृपया उपलब्ध रहें।",
      status: "delivered",
      timestamp: "2024-12-10T10:30:00",
      language: "Hindi"
    },
    {
      id: "MSG002",
      type: "sms",
      recipient: "+91 87654 32109",
      message: "Your caregiver Priya will arrive at 2 PM today. -PrimacyCare",
      status: "sent",
      timestamp: "2024-12-10T09:15:00",
      language: "English"
    },
    {
      id: "MSG003",
      type: "ivr",
      recipient: "+91 76543 21098",
      message: "Automated call for feedback collection",
      status: "completed",
      timestamp: "2024-12-10T11:00:00",
      language: "Tamil"
    }
  ]);

  const [templates] = useState<Template[]>([
    {
      id: "TPL001",
      name: "Visit Reminder",
      type: "whatsapp",
      content: "नमस्ते {name}, आपकी कल की विजिट {time} बजे है। केयरगिवर: {caregiver}",
      language: "Hindi",
      variables: ["name", "time", "caregiver"],
      category: "Reminder"
    },
    {
      id: "TPL002",
      name: "Payment Reminder",
      type: "sms",
      content: "Dear {name}, payment of Rs.{amount} is due on {date}. Pay via UPI: primacycare@paytm",
      language: "English",
      variables: ["name", "amount", "date"],
      category: "Payment"
    },
    {
      id: "TPL003",
      name: "Emergency Alert",
      type: "broadcast",
      content: "URGENT: {emergency_type} reported at {location}. Immediate assistance dispatched.",
      language: "English",
      variables: ["emergency_type", "location"],
      category: "Emergency"
    },
    {
      id: "TPL004",
      name: "Festival Greeting",
      type: "whatsapp",
      content: "{festival} की हार्दिक शुभकामनाएं! आपका स्वास्थ्य हमारी प्राथमिकता है। -PrimacyCare",
      language: "Hindi",
      variables: ["festival"],
      category: "Greeting"
    }
  ]);

  const [broadcasts] = useState<BroadcastCampaign[]>([
    {
      id: "BC001",
      name: "Diwali Wishes",
      type: "WhatsApp",
      recipients: 456,
      status: "completed",
      sentCount: 445,
      deliveryRate: 97.5,
      scheduledTime: "2024-11-01T10:00:00"
    },
    {
      id: "BC002",
      name: "Service Update",
      type: "SMS",
      recipients: 234,
      status: "in-progress",
      sentCount: 156,
      deliveryRate: 94.2,
      scheduledTime: "2024-12-10T11:30:00"
    },
    {
      id: "BC003",
      name: "Feedback Collection",
      type: "IVR",
      recipients: 120,
      status: "scheduled",
      sentCount: 0,
      deliveryRate: 0,
      scheduledTime: "2024-12-11T14:00:00"
    }
  ]);

  const communicationStats = {
    totalSent: 12456,
    deliveryRate: 95.8,
    responseRate: 42.3,
    activeConversations: 23
  };

  const languageDistribution = [
    { language: "Hindi", percentage: 45, count: 5602 },
    { language: "English", percentage: 30, count: 3737 },
    { language: "Tamil", percentage: 10, count: 1246 },
    { language: "Telugu", percentage: 8, count: 996 },
    { language: "Kannada", percentage: 7, count: 872 }
  ];

  const ivrMenu = {
    mainMenu: [
      { option: "1", action: "Book Appointment", hindi: "अपॉइंटमेंट बुक करें" },
      { option: "2", action: "Service Feedback", hindi: "सेवा फीडबैक" },
      { option: "3", action: "Payment Status", hindi: "भुगतान स्थिति" },
      { option: "4", action: "Emergency Support", hindi: "आपातकालीन सहायता" },
      { option: "9", action: "Speak to Agent", hindi: "एजेंट से बात करें" }
    ]
  };

  const whatsappBusinessFeatures = [
    { feature: "Quick Replies", status: "Active", usage: "High" },
    { feature: "Catalog Sharing", status: "Active", usage: "Medium" },
    { feature: "Automated Greetings", status: "Active", usage: "High" },
    { feature: "Away Messages", status: "Active", usage: "Low" },
    { feature: "Labels & Tags", status: "Active", usage: "High" }
  ];

  const sendMessage = () => {
    if (!messageContent.trim()) {
      toast({
        title: "Error",
        description: "Please enter a message",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Message Sent",
      description: `Message sent successfully via ${activeTab}`
    });
    setMessageContent("");
  };

  const sendBroadcast = () => {
    toast({
      title: "Broadcast Initiated",
      description: "Broadcast messages are being sent to all recipients"
    });
  };

  const initiateIVRCall = () => {
    toast({
      title: "IVR Call Initiated",
      description: "Automated call system has been triggered"
    });
  };

  const triggerEmergencyBroadcast = () => {
    setShowEmergencyDialog(true);
    toast({
      title: "Emergency Broadcast",
      description: "Emergency alerts sent to all stakeholders",
      variant: "destructive"
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'delivered':
      case 'completed':
        return 'default';
      case 'sent':
      case 'in-progress':
        return 'secondary';
      case 'failed':
        return 'destructive';
      case 'pending':
      case 'scheduled':
        return 'outline';
      default:
        return 'outline';
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <MessageSquare className="h-8 w-8 text-primary" />
            Communication Hub
          </h1>
          <p className="text-muted-foreground mt-1">
            Multi-channel messaging and communication management
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="destructive" onClick={triggerEmergencyBroadcast}>
            <Broadcast className="h-4 w-4 mr-2" />
            Emergency Broadcast
          </Button>
          <Button onClick={sendBroadcast}>
            <Send className="h-4 w-4 mr-2" />
            Send Broadcast
          </Button>
        </div>
      </div>

      {/* Communication Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Messages Sent</CardTitle>
            <Send className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{communicationStats.totalSent.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Delivery Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{communicationStats.deliveryRate}%</div>
            <p className="text-xs text-muted-foreground">Successfully delivered</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Response Rate</CardTitle>
            <MessageCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{communicationStats.responseRate}%</div>
            <p className="text-xs text-muted-foreground">Client responses</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Chats</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{communicationStats.activeConversations}</div>
            <p className="text-xs text-muted-foreground">Ongoing conversations</p>
          </CardContent>
        </Card>
      </div>

      {/* Language Alert */}
      <Alert>
        <Globe className="h-4 w-4" />
        <AlertTitle>Multilingual Support Active</AlertTitle>
        <AlertDescription>
          Messages are automatically sent in client's preferred language. Current distribution: 
          Hindi (45%), English (30%), Tamil (10%), Others (15%)
        </AlertDescription>
      </Alert>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="whatsapp">WhatsApp</TabsTrigger>
          <TabsTrigger value="sms">SMS</TabsTrigger>
          <TabsTrigger value="ivr">IVR</TabsTrigger>
          <TabsTrigger value="email">Email</TabsTrigger>
          <TabsTrigger value="templates">Templates</TabsTrigger>
          <TabsTrigger value="broadcasts">Broadcasts</TabsTrigger>
        </TabsList>

        <TabsContent value="whatsapp" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>WhatsApp Business</CardTitle>
              <CardDescription>
                Send messages via WhatsApp Business API
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <Label>Recipient Phone Number</Label>
                    <Input placeholder="+91 XXXXX XXXXX" />
                  </div>
                  
                  <div>
                    <Label>Select Template</Label>
                    <Select value={selectedTemplate} onValueChange={setSelectedTemplate}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a template" />
                      </SelectTrigger>
                      <SelectContent>
                        {templates
                          .filter(t => t.type === 'whatsapp')
                          .map((template) => (
                            <SelectItem key={template.id} value={template.id}>
                              {template.name} ({template.language})
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Message</Label>
                    <Textarea 
                      value={messageContent}
                      onChange={(e) => setMessageContent(e.target.value)}
                      placeholder="Type your message here..."
                      className="h-32"
                    />
                  </div>

                  <div>
                    <Label>Language</Label>
                    <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="hindi">हिंदी (Hindi)</SelectItem>
                        <SelectItem value="english">English</SelectItem>
                        <SelectItem value="tamil">தமிழ் (Tamil)</SelectItem>
                        <SelectItem value="telugu">తెలుగు (Telugu)</SelectItem>
                        <SelectItem value="kannada">ಕನ್ನಡ (Kannada)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center space-x-2">
                    <Switch id="urgent" />
                    <Label htmlFor="urgent">Mark as urgent</Label>
                  </div>

                  <Button className="w-full" onClick={sendMessage}>
                    <Send className="h-4 w-4 mr-2" />
                    Send WhatsApp Message
                  </Button>
                </div>

                <div className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">WhatsApp Features</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {whatsappBusinessFeatures.map((feature) => (
                          <div key={feature.feature} className="flex items-center justify-between text-sm">
                            <span>{feature.feature}</span>
                            <div className="flex items-center gap-2">
                              <Badge variant="default" className="text-xs">{feature.status}</Badge>
                              <Badge variant="outline" className="text-xs">{feature.usage}</Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Quick Actions</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-2 gap-2">
                        <Button size="sm" variant="outline">
                          <Clock className="h-4 w-4 mr-1" />
                          Schedule
                        </Button>
                        <Button size="sm" variant="outline">
                          <Users className="h-4 w-4 mr-1" />
                          Group Msg
                        </Button>
                        <Button size="sm" variant="outline">
                          <MessageCircle className="h-4 w-4 mr-1" />
                          Quick Reply
                        </Button>
                        <Button size="sm" variant="outline">
                          <Hash className="h-4 w-4 mr-1" />
                          Add Tags
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="sms" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>SMS Gateway</CardTitle>
              <CardDescription>
                Send SMS notifications and alerts
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <Label>Recipient Number(s)</Label>
                    <Textarea 
                      placeholder="Enter phone numbers separated by commas"
                      className="h-20"
                    />
                  </div>

                  <div>
                    <Label>SMS Template</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select SMS template" />
                      </SelectTrigger>
                      <SelectContent>
                        {templates
                          .filter(t => t.type === 'sms')
                          .map((template) => (
                            <SelectItem key={template.id} value={template.id}>
                              {template.name}
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Message (160 characters)</Label>
                    <Textarea 
                      placeholder="Type your SMS message..."
                      maxLength={160}
                      className="h-20"
                    />
                    <p className="text-xs text-muted-foreground mt-1">
                      0/160 characters used
                    </p>
                  </div>

                  <div>
                    <Label>Sender ID</Label>
                    <Input value="PRMCRE" disabled />
                  </div>

                  <Button className="w-full">
                    <Smartphone className="h-4 w-4 mr-2" />
                    Send SMS
                  </Button>
                </div>

                <div className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">SMS Statistics</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Today's SMS</span>
                          <span className="font-medium">234</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Delivery Rate</span>
                          <span className="font-medium">96.8%</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Failed</span>
                          <span className="font-medium text-red-500">7</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Credits Remaining</span>
                          <span className="font-medium">45,230</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Alert>
                    <AlertCircle className="h-4 w-4" />
                    <AlertTitle>DND Compliance</AlertTitle>
                    <AlertDescription>
                      SMS will only be sent to non-DND numbers or those who have opted in for promotional messages.
                    </AlertDescription>
                  </Alert>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ivr" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>IVR System</CardTitle>
              <CardDescription>
                Interactive Voice Response for automated calls
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <div className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">IVR Menu Structure</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {ivrMenu.mainMenu.map((item) => (
                          <div key={item.option} className="flex items-center justify-between p-2 border rounded">
                            <div className="flex items-center gap-2">
                              <Badge variant="outline">{item.option}</Badge>
                              <span className="text-sm">{item.action}</span>
                            </div>
                            <span className="text-xs text-muted-foreground">{item.hindi}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>

                  <div>
                    <Label>Campaign Type</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select campaign type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="feedback">Feedback Collection</SelectItem>
                        <SelectItem value="reminder">Appointment Reminder</SelectItem>
                        <SelectItem value="survey">Health Survey</SelectItem>
                        <SelectItem value="payment">Payment Reminder</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Button className="w-full" onClick={initiateIVRCall}>
                    <PhoneCall className="h-4 w-4 mr-2" />
                    Initiate IVR Campaign
                  </Button>
                </div>

                <div className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Active IVR Script (Hindi)</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="p-3 bg-muted rounded space-y-2">
                        <p className="text-sm">
                          "प्राइमेसी केयर में आपका स्वागत है। हिंदी के लिए 1 दबाएं। For English, press 2."
                        </p>
                        <p className="text-sm">
                          "अपॉइंटमेंट बुक करने के लिए 1 दबाएं"
                        </p>
                        <p className="text-sm">
                          "सेवा फीडबैक देने के लिए 2 दबाएं"
                        </p>
                        <p className="text-sm">
                          "एजेंट से बात करने के लिए 9 दबाएं"
                        </p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">IVR Analytics</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>Calls Today</span>
                          <span className="font-medium">156</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Avg Call Duration</span>
                          <span className="font-medium">2:34 min</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Completion Rate</span>
                          <span className="font-medium">78%</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Opt-out Rate</span>
                          <span className="font-medium">4%</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="email" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Email Communications</CardTitle>
              <CardDescription>
                Send email notifications and newsletters
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Label>To</Label>
                    <Input placeholder="recipient@example.com" />
                  </div>
                  <div>
                    <Label>Email Template</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select template" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="welcome">Welcome Email</SelectItem>
                        <SelectItem value="invoice">Invoice</SelectItem>
                        <SelectItem value="report">Monthly Report</SelectItem>
                        <SelectItem value="newsletter">Newsletter</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <Label>Subject</Label>
                  <Input placeholder="Email subject line" />
                </div>

                <div>
                  <Label>Message</Label>
                  <Textarea 
                    placeholder="Compose your email message..."
                    className="h-32"
                  />
                </div>

                <div className="flex items-center space-x-2">
                  <Switch id="attach-report" />
                  <Label htmlFor="attach-report">Attach monthly report</Label>
                </div>

                <Button className="w-full">
                  <Mail className="h-4 w-4 mr-2" />
                  Send Email
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Message Templates</CardTitle>
              <CardDescription>
                Pre-approved templates for quick messaging
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Template Name</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Language</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Variables</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {templates.map((template) => (
                    <TableRow key={template.id}>
                      <TableCell className="font-medium">{template.name}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{template.type}</Badge>
                      </TableCell>
                      <TableCell>{template.language}</TableCell>
                      <TableCell>{template.category}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          {template.variables.map((variable) => (
                            <Badge key={variable} variant="secondary" className="text-xs">
                              {variable}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button size="sm" variant="ghost">Edit</Button>
                          <Button size="sm" variant="ghost">Use</Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <Button className="mt-4">
                <FileText className="h-4 w-4 mr-2" />
                Create New Template
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="broadcasts" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Broadcast Campaigns</CardTitle>
              <CardDescription>
                Send bulk messages to multiple recipients
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Campaign</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Recipients</TableHead>
                    <TableHead>Sent</TableHead>
                    <TableHead>Delivery Rate</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Scheduled</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {broadcasts.map((campaign) => (
                    <TableRow key={campaign.id}>
                      <TableCell className="font-medium">{campaign.name}</TableCell>
                      <TableCell>{campaign.type}</TableCell>
                      <TableCell>{campaign.recipients}</TableCell>
                      <TableCell>{campaign.sentCount}</TableCell>
                      <TableCell>{campaign.deliveryRate}%</TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(campaign.status)}>
                          {campaign.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {format(new Date(campaign.scheduledTime), "dd MMM, HH:mm")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div className="mt-4 flex gap-2">
                <Button onClick={sendBroadcast}>
                  <Broadcast className="h-4 w-4 mr-2" />
                  New Broadcast
                </Button>
                <Button variant="outline">
                  <Clock className="h-4 w-4 mr-2" />
                  Schedule Broadcast
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Language Distribution */}
          <Card>
            <CardHeader>
              <CardTitle>Language Distribution</CardTitle>
              <CardDescription>
                Message language preferences across clients
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {languageDistribution.map((lang) => (
                  <div key={lang.language} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Languages className="h-4 w-4 text-muted-foreground" />
                      <span className="text-sm font-medium">{lang.language}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="w-32 bg-gray-200 rounded-full h-2">
                        <div 
                          className="bg-primary h-2 rounded-full"
                          style={{ width: `${lang.percentage}%` }}
                        />
                      </div>
                      <span className="text-sm text-muted-foreground">
                        {lang.count.toLocaleString()} ({lang.percentage}%)
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Recent Messages */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Communications</CardTitle>
          <CardDescription>
            Latest messages across all channels
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Type</TableHead>
                <TableHead>Recipient</TableHead>
                <TableHead>Message</TableHead>
                <TableHead>Language</TableHead>
                <TableHead>Time</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {recentMessages.map((message) => (
                <TableRow key={message.id}>
                  <TableCell>
                    <Badge variant="outline">
                      {message.type === 'whatsapp' && <MessageSquare className="h-3 w-3 mr-1" />}
                      {message.type === 'sms' && <Smartphone className="h-3 w-3 mr-1" />}
                      {message.type === 'ivr' && <Phone className="h-3 w-3 mr-1" />}
                      {message.type === 'email' && <Mail className="h-3 w-3 mr-1" />}
                      {message.type}
                    </Badge>
                  </TableCell>
                  <TableCell>{message.recipient}</TableCell>
                  <TableCell className="max-w-xs truncate">{message.message}</TableCell>
                  <TableCell>{message.language}</TableCell>
                  <TableCell>{format(new Date(message.timestamp), "HH:mm")}</TableCell>
                  <TableCell>
                    <Badge variant={getStatusColor(message.status)}>
                      {message.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}