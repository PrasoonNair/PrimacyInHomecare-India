import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { Switch } from '@/components/ui/switch';
import { 
  Mail, Send, Inbox, Users, Settings, RefreshCw, Filter, Search, 
  Plus, Edit, Trash2, Archive, Star, Eye, BarChart3, TrendingUp,
  Clock, CheckCircle, AlertTriangle, Target, PieChart, Activity,
  Globe, Shield, Zap, Bell, Calendar, Download, Upload, Share2,
  UserPlus, MessageSquare, Phone, MapPin, Building, Flag, Award,
  Bookmark, Tag, Link, Lightbulb, Coffee, Navigation, Clipboard
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { format, subDays, subWeeks, subMonths } from 'date-fns';

interface EmailMetrics {
  totalEmails: number;
  sentToday: number;
  deliveryRate: number;
  openRate: number;
  clickRate: number;
  bounceRate: number;
  templateUsage: number;
  activeAccounts: number;
  automationRuns: number;
}

interface EmailAccount {
  id: string;
  userId: string;
  emailAddress: string;
  displayName: string;
  accountType: 'personal' | 'system' | 'department' | 'broadcast' | 'noreply';
  status: 'active' | 'inactive' | 'suspended' | 'pending';
  isVerified: boolean;
  department: string;
  role: string;
  permissions: string[];
  quota: {
    dailyLimit: number;
    monthlyLimit: number;
    currentDailyUsage: number;
    currentMonthlyUsage: number;
  };
  settings: {
    signatureEnabled: boolean;
    autoReplyEnabled: boolean;
    forwardingEnabled: boolean;
    notificationsEnabled: boolean;
    spamFilterLevel: 'low' | 'medium' | 'high';
  };
  stats: {
    emailsSent: number;
    emailsReceived: number;
    lastActivity: string;
    averageResponseTime: number;
  };
  createdAt: string;
  updatedAt: string;
}

interface EmailTemplate {
  id: string;
  name: string;
  description: string;
  category: 'onboarding' | 'notification' | 'reminder' | 'marketing' | 'alert' | 'system' | 'custom';
  type: 'text' | 'html' | 'rich-text';
  subject: string;
  content: string;
  htmlContent?: string;
  variables: Array<{
    name: string;
    description: string;
    required: boolean;
    defaultValue?: string;
  }>;
  language: 'english' | 'hindi' | 'tamil' | 'malayalam' | 'multi';
  isActive: boolean;
  usage: {
    timesUsed: number;
    lastUsed?: string;
    successRate: number;
  };
  permissions: {
    viewRoles: string[];
    editRoles: string[];
    useRoles: string[];
  };
  tags: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
  version: number;
}

interface EmailCampaign {
  id: string;
  name: string;
  description: string;
  templateId: string;
  recipientGroups: Array<{
    type: 'role' | 'department' | 'custom';
    criteria: any;
    count: number;
  }>;
  schedule: {
    type: 'immediate' | 'scheduled' | 'recurring';
    scheduledFor?: string;
    recurringPattern?: string;
    timezone: string;
  };
  status: 'draft' | 'scheduled' | 'sending' | 'sent' | 'paused' | 'cancelled';
  analytics: {
    sent: number;
    delivered: number;
    opened: number;
    clicked: number;
    bounced: number;
    unsubscribed: number;
    complaintsReported: number;
  };
  approval: {
    required: boolean;
    approvedBy?: string;
    approvedAt?: string;
    comments?: string;
  };
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

interface EmailAutomation {
  id: string;
  name: string;
  description: string;
  trigger: {
    type: 'event' | 'schedule' | 'condition';
    eventType?: string;
    schedule?: string;
    condition?: any;
  };
  actions: Array<{
    type: 'send_email' | 'create_task' | 'notify' | 'update_record';
    templateId?: string;
    recipient?: string;
    delay?: number;
    conditions?: any;
  }>;
  isActive: boolean;
  stats: {
    totalRuns: number;
    successfulRuns: number;
    failedRuns: number;
    lastRun?: string;
    nextRun?: string;
  };
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export default function EmailManagementUpgraded() {
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);
  const [selectedTab, setSelectedTab] = useState('overview');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showNewTemplate, setShowNewTemplate] = useState(false);
  const [showNewCampaign, setShowNewCampaign] = useState(false);
  const [viewMode, setViewMode] = useState<'cards' | 'list' | 'analytics' | 'automation'>('cards');
  const [dateRange, setDateRange] = useState({
    start: format(subDays(new Date(), 30), 'yyyy-MM-dd'),
    end: format(new Date(), 'yyyy-MM-dd')
  });
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch email metrics
  const { data: metrics = {
    totalEmails: 0,
    sentToday: 0,
    deliveryRate: 0,
    openRate: 0,
    clickRate: 0,
    bounceRate: 0,
    templateUsage: 0,
    activeAccounts: 0,
    automationRuns: 0
  } } = useQuery<EmailMetrics>({
    queryKey: ["/api/emails/metrics"],
  });

  // Fetch email accounts
  const { data: accounts = [], isLoading: accountsLoading } = useQuery<EmailAccount[]>({
    queryKey: ["/api/emails/accounts/enhanced", statusFilter, typeFilter, searchTerm],
    queryFn: () => {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (typeFilter !== 'all') params.append('type', typeFilter);
      if (searchTerm) params.append('search', searchTerm);
      return fetch(`/api/emails/accounts/enhanced?${params.toString()}`).then(res => res.json());
    }
  });

  // Fetch email templates
  const { data: templates = [] } = useQuery<EmailTemplate[]>({
    queryKey: ["/api/emails/templates/enhanced", categoryFilter],
    queryFn: () => {
      const params = new URLSearchParams();
      if (categoryFilter !== 'all') params.append('category', categoryFilter);
      return fetch(`/api/emails/templates/enhanced?${params.toString()}`).then(res => res.json());
    }
  });

  // Fetch campaigns
  const { data: campaigns = [] } = useQuery<EmailCampaign[]>({
    queryKey: ["/api/emails/campaigns"],
  });

  // Fetch automations
  const { data: automations = [] } = useQuery<EmailAutomation[]>({
    queryKey: ["/api/emails/automations"],
  });

  // Email mutations
  const sendTestEmailMutation = useMutation({
    mutationFn: async ({ templateId, recipient }: { templateId: string; recipient: string }) => {
      const response = await fetch(`/api/emails/templates/${templateId}/test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ recipient })
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Test Email Sent",
        description: "Test email has been sent successfully."
      });
    }
  });

  const createCampaignMutation = useMutation({
    mutationFn: async (campaignData: any) => {
      const response = await fetch('/api/emails/campaigns', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(campaignData)
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/emails/campaigns"] });
      toast({
        title: "Campaign Created",
        description: "Email campaign has been created successfully."
      });
    }
  });

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      'active': { label: 'Active', className: 'bg-green-100 text-green-800' },
      'inactive': { label: 'Inactive', className: 'bg-gray-100 text-gray-800' },
      'suspended': { label: 'Suspended', className: 'bg-red-100 text-red-800' },
      'pending': { label: 'Pending', className: 'bg-yellow-100 text-yellow-800' },
      'draft': { label: 'Draft', className: 'bg-blue-100 text-blue-800' },
      'scheduled': { label: 'Scheduled', className: 'bg-purple-100 text-purple-800' },
      'sending': { label: 'Sending', className: 'bg-orange-100 text-orange-800' },
      'sent': { label: 'Sent', className: 'bg-emerald-100 text-emerald-800' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig];
    return <Badge className={config?.className || 'bg-gray-100 text-gray-800'}>{config?.label || status}</Badge>;
  };

  const getAccountTypeIcon = (type: string) => {
    const typeIcons = {
      'personal': Users,
      'system': Settings,
      'department': Building,
      'broadcast': Mail,
      'noreply': Shield
    };
    
    const Icon = typeIcons[type as keyof typeof typeIcons] || Mail;
    return <Icon className="h-4 w-4" />;
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 75) return 'text-yellow-600';
    if (score >= 60) return 'text-orange-600';
    return 'text-red-600';
  };

  const formatPercentage = (value: number) => `${value.toFixed(1)}%`;

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Email Management System</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Comprehensive email management with templates, campaigns, and automation
          </p>
        </div>
        <div className="flex gap-3">
          <Button onClick={() => setShowNewTemplate(true)} data-testid="button-new-template">
            <Plus className="h-4 w-4 mr-2" />
            New Template
          </Button>
          <Button onClick={() => setShowNewCampaign(true)} data-testid="button-new-campaign">
            <Send className="h-4 w-4 mr-2" />
            New Campaign
          </Button>
          <Button variant="outline" data-testid="button-email-settings">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Email Metrics Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-9 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Total Emails</p>
                <p className="text-2xl font-bold">{metrics.totalEmails}</p>
              </div>
              <Mail className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Sent Today</p>
                <p className="text-2xl font-bold text-green-600">{metrics.sentToday}</p>
              </div>
              <Send className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Delivery Rate</p>
                <p className={`text-2xl font-bold ${getScoreColor(metrics.deliveryRate)}`}>{formatPercentage(metrics.deliveryRate)}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-emerald-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Open Rate</p>
                <p className={`text-2xl font-bold ${getScoreColor(metrics.openRate)}`}>{formatPercentage(metrics.openRate)}</p>
              </div>
              <Eye className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Click Rate</p>
                <p className={`text-2xl font-bold ${getScoreColor(metrics.clickRate)}`}>{formatPercentage(metrics.clickRate)}</p>
              </div>
              <Target className="h-8 w-8 text-indigo-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Bounce Rate</p>
                <p className={`text-2xl font-bold ${getScoreColor(100 - metrics.bounceRate)}`}>{formatPercentage(metrics.bounceRate)}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Template Usage</p>
                <p className="text-2xl font-bold text-orange-600">{metrics.templateUsage}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Active Accounts</p>
                <p className="text-2xl font-bold text-teal-600">{metrics.activeAccounts}</p>
              </div>
              <Users className="h-8 w-8 text-teal-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Automation Runs</p>
                <p className="text-2xl font-bold text-cyan-600">{metrics.automationRuns}</p>
              </div>
              <Zap className="h-8 w-8 text-cyan-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* View Controls */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant={viewMode === 'cards' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('cards')}
                data-testid="button-view-cards"
              >
                Cards
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
                data-testid="button-view-list"
              >
                List
              </Button>
              <Button
                variant={viewMode === 'analytics' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('analytics')}
                data-testid="button-view-analytics"
              >
                Analytics
              </Button>
              <Button
                variant={viewMode === 'automation' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('automation')}
                data-testid="button-view-automation"
              >
                Automation
              </Button>
            </div>
            
            <div className="flex gap-3 items-center">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search emails, templates..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64"
                  data-testid="input-search-emails"
                />
              </div>
              
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40" data-testid="select-status-filter">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                </SelectContent>
              </Select>

              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-40" data-testid="select-type-filter">
                  <Mail className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="personal">Personal</SelectItem>
                  <SelectItem value="system">System</SelectItem>
                  <SelectItem value="department">Department</SelectItem>
                  <SelectItem value="broadcast">Broadcast</SelectItem>
                  <SelectItem value="noreply">No Reply</SelectItem>
                </SelectContent>
              </Select>

              <Button variant="outline" size="sm" data-testid="button-refresh-emails">
                <RefreshCw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Area */}
      {viewMode === 'cards' && (
        <Tabs defaultValue="accounts" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="accounts">Email Accounts</TabsTrigger>
            <TabsTrigger value="templates">Templates</TabsTrigger>
            <TabsTrigger value="campaigns">Campaigns</TabsTrigger>
            <TabsTrigger value="reports">Reports</TabsTrigger>
          </TabsList>

          <TabsContent value="accounts" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {accounts.map((account: EmailAccount) => (
                <Card key={account.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="flex items-center space-x-2">
                        {getAccountTypeIcon(account.accountType)}
                        <div>
                          <h3 className="font-semibold">{account.displayName}</h3>
                          <p className="text-sm text-gray-500">{account.emailAddress}</p>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1">
                        {getStatusBadge(account.status)}
                        {account.isVerified && <Badge variant="outline" className="text-xs">Verified</Badge>}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-500">Department</p>
                        <p className="font-medium">{account.department}</p>
                      </div>
                      <div>
                        <p className="text-gray-500">Role</p>
                        <p className="font-medium">{account.role}</p>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Daily Usage</span>
                        <span>{account.quota.currentDailyUsage}/{account.quota.dailyLimit}</span>
                      </div>
                      <Progress 
                        value={(account.quota.currentDailyUsage / account.quota.dailyLimit) * 100} 
                        className="h-2" 
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div className="text-center">
                        <p className="text-gray-500">Sent</p>
                        <p className="font-medium">{account.stats.emailsSent}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-gray-500">Received</p>
                        <p className="font-medium">{account.stats.emailsReceived}</p>
                      </div>
                    </div>

                    <div className="pt-2 border-t flex justify-between items-center">
                      <span className="text-xs text-gray-500">
                        Last: {format(new Date(account.stats.lastActivity), 'MMM dd')}
                      </span>
                      <div className="flex gap-1">
                        <Button size="sm" variant="outline" data-testid="button-view-account">
                          <Eye className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="outline" data-testid="button-edit-account">
                          <Edit className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="templates" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {templates.map((template: EmailTemplate) => (
                <Card key={template.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold">{template.name}</h3>
                        <p className="text-sm text-gray-500 capitalize">{template.category}</p>
                      </div>
                      <div className="flex flex-col gap-1">
                        {getStatusBadge(template.isActive ? 'active' : 'inactive')}
                        <Badge variant="outline" className="text-xs">{template.language}</Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <p className="text-sm text-gray-600 line-clamp-2">{template.description}</p>
                    
                    <div className="text-sm">
                      <p className="font-medium mb-1">Subject:</p>
                      <p className="text-gray-600 line-clamp-1">{template.subject}</p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-xs">
                      <div className="text-center">
                        <p className="text-gray-500">Times Used</p>
                        <p className="font-medium">{template.usage.timesUsed}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-gray-500">Success Rate</p>
                        <p className={`font-medium ${getScoreColor(template.usage.successRate)}`}>
                          {formatPercentage(template.usage.successRate)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1 mb-2">
                      {template.tags.slice(0, 3).map((tag, index) => (
                        <Badge key={index} variant="outline" className="text-xs">{tag}</Badge>
                      ))}
                    </div>

                    <div className="pt-2 border-t flex justify-between items-center">
                      <span className="text-xs text-gray-500">
                        v{template.version}
                      </span>
                      <div className="flex gap-1">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => sendTestEmailMutation.mutate({ templateId: template.id, recipient: 'test@example.com' })}
                          data-testid="button-test-template"
                        >
                          <Send className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="outline" data-testid="button-edit-template">
                          <Edit className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="campaigns" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {campaigns.map((campaign: EmailCampaign) => (
                <Card key={campaign.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold">{campaign.name}</h3>
                        <p className="text-sm text-gray-500">{campaign.description}</p>
                      </div>
                      {getStatusBadge(campaign.status)}
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div className="text-center">
                        <p className="text-gray-500">Sent</p>
                        <p className="font-medium">{campaign.analytics.sent}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-gray-500">Delivered</p>
                        <p className="font-medium">{campaign.analytics.delivered}</p>
                      </div>
                      <div className="text-center">
                        <p className="text-gray-500">Opened</p>
                        <p className="font-medium">{campaign.analytics.opened}</p>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Open Rate</span>
                        <span>{campaign.analytics.sent > 0 ? formatPercentage((campaign.analytics.opened / campaign.analytics.sent) * 100) : '0%'}</span>
                      </div>
                      <Progress 
                        value={campaign.analytics.sent > 0 ? (campaign.analytics.opened / campaign.analytics.sent) * 100 : 0} 
                        className="h-2" 
                      />
                    </div>

                    <div className="pt-2 border-t flex justify-between items-center">
                      <span className="text-xs text-gray-500">
                        {campaign.recipientGroups.reduce((sum, group) => sum + group.count, 0)} recipients
                      </span>
                      <div className="flex gap-1">
                        <Button size="sm" variant="outline" data-testid="button-view-campaign">
                          <Eye className="h-3 w-3" />
                        </Button>
                        <Button size="sm" variant="outline" data-testid="button-edit-campaign">
                          <Edit className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="reports" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Email Performance Trends
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <BarChart3 className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600">Performance trends will be displayed here</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="h-5 w-5" />
                    Template Usage Distribution
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <PieChart className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600">Template usage chart will be displayed here</p>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Activity className="h-5 w-5" />
                    Engagement Metrics
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8">
                    <Activity className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                    <p className="text-gray-600">Engagement metrics will be displayed here</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      )}

      {/* Automation View */}
      {viewMode === 'automation' && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Email Automation Rules
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {automations.map((automation: EmailAutomation) => (
                  <Card key={automation.id} className="border">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-medium">{automation.name}</h4>
                        <Switch checked={automation.isActive} />
                      </div>
                      <p className="text-sm text-gray-600 mb-3">{automation.description}</p>
                      
                      <div className="grid grid-cols-3 gap-2 text-xs">
                        <div className="text-center">
                          <p className="text-gray-500">Total Runs</p>
                          <p className="font-medium">{automation.stats.totalRuns}</p>
                        </div>
                        <div className="text-center">
                          <p className="text-gray-500">Success Rate</p>
                          <p className={`font-medium ${getScoreColor((automation.stats.successfulRuns / automation.stats.totalRuns) * 100)}`}>
                            {automation.stats.totalRuns > 0 ? formatPercentage((automation.stats.successfulRuns / automation.stats.totalRuns) * 100) : '0%'}
                          </p>
                        </div>
                        <div className="text-center">
                          <p className="text-gray-500">Actions</p>
                          <p className="font-medium">{automation.actions.length}</p>
                        </div>
                      </div>

                      <div className="mt-3 pt-3 border-t flex justify-between items-center">
                        <span className="text-xs text-gray-500">
                          {automation.stats.lastRun ? `Last: ${format(new Date(automation.stats.lastRun), 'MMM dd')}` : 'Never run'}
                        </span>
                        <div className="flex gap-1">
                          <Button size="sm" variant="outline" data-testid="button-view-automation">
                            <Eye className="h-3 w-3" />
                          </Button>
                          <Button size="sm" variant="outline" data-testid="button-edit-automation">
                            <Edit className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* New Template Modal */}
      <Dialog open={showNewTemplate} onOpenChange={setShowNewTemplate}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Create New Email Template</DialogTitle>
          </DialogHeader>
          
          <div className="text-center py-8">
            <Mail className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">Template creation wizard will be implemented here</p>
            <Button className="mt-4" onClick={() => setShowNewTemplate(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      {/* New Campaign Modal */}
      <Dialog open={showNewCampaign} onOpenChange={setShowNewCampaign}>
        <DialogContent className="max-w-4xl">
          <DialogHeader>
            <DialogTitle>Create New Email Campaign</DialogTitle>
          </DialogHeader>
          
          <div className="text-center py-8">
            <Send className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">Campaign creation wizard will be implemented here</p>
            <Button className="mt-4" onClick={() => setShowNewCampaign(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}