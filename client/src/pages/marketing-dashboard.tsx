import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { 
  Megaphone, 
  Users, 
  IndianRupee, 
  Target, 
  Eye,
  MousePointer,
  Share2,
  Mail,
  MessageSquare,
  Smartphone,
  Calendar,
  ChevronRight,
  Plus,
  Play,
  Pause,
  BarChart3,
  TrendingUp,
  Filter,
  Download,
  Edit,
  Settings
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { RoleBasedComponent } from "@/components/role-based-component";
import { formatCurrency } from "@/lib/utils";

interface MarketingMetrics {
  totalCampaigns: number;
  activeCampaigns: number;
  totalBudget: number;
  spentBudget: number;
  leadsGenerated: number;
  costPerLead: number;
  roi: number;
  roas: number;
}

interface CampaignData {
  id: string;
  name: string;
  type: string;
  channel: string;
  status: string;
  budget: number;
  spent: number;
  leadsGenerated: number;
  conversions: number;
  costPerLead: number;
  roi: number;
  startDate: string;
  endDate: string;
  targetAudience: string;
}

const CAMPAIGN_TYPES = [
  { value: "digital", label: "Digital Marketing", icon: Smartphone, color: "bg-blue-500" },
  { value: "traditional", label: "Traditional Media", icon: Megaphone, color: "bg-orange-500" },
  { value: "referral", label: "Referral Program", icon: Share2, color: "bg-green-500" },
  { value: "event", label: "Events & Webinars", icon: Calendar, color: "bg-purple-500" }
];

const CHANNEL_TYPES = [
  { value: "google-ads", label: "Google Ads", icon: Target, color: "text-blue-600" },
  { value: "facebook", label: "Facebook", icon: Share2, color: "text-blue-700" },
  { value: "whatsapp", label: "WhatsApp", icon: MessageSquare, color: "text-green-600" },
  { value: "email", label: "Email", icon: Mail, color: "text-gray-600" },
  { value: "sms", label: "SMS", icon: Smartphone, color: "text-purple-600" }
];

export default function MarketingDashboard() {
  const [selectedTimeframe, setSelectedTimeframe] = useState("thisMonth");
  const [selectedView, setSelectedView] = useState("overview");
  const [filterStatus, setFilterStatus] = useState("all");

  const { data: marketingMetrics, isLoading: metricsLoading } = useQuery<MarketingMetrics>({
    queryKey: ['/api/marketing/metrics', selectedTimeframe],
    enabled: true
  });

  const { data: campaigns, isLoading: campaignsLoading } = useQuery<CampaignData[]>({
    queryKey: ['/api/campaigns', selectedTimeframe, filterStatus],
    enabled: true
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-500 text-green-50";
      case "paused": return "bg-yellow-500 text-yellow-50";
      case "completed": return "bg-blue-500 text-blue-50";
      case "draft": return "bg-gray-500 text-gray-50";
      default: return "bg-gray-500 text-gray-50";
    }
  };

  const getCampaignTypeIcon = (type: string) => {
    const typeConfig = CAMPAIGN_TYPES.find(t => t.value === type);
    return typeConfig ? typeConfig.icon : Megaphone;
  };

  const getChannelIcon = (channel: string) => {
    const channelConfig = CHANNEL_TYPES.find(c => c.value === channel);
    return channelConfig ? channelConfig.icon : Target;
  };

  if (metricsLoading || campaignsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Marketing Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-300">Manage campaigns and track marketing performance</p>
        </div>
        <div className="flex gap-2">
          <RoleBasedComponent allowedRoles={["super_admin", "franchise_owner", "district_manager", "branch_manager"]}>
            <Button variant="outline" size="sm" data-testid="button-export-marketing-report">
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </RoleBasedComponent>
          <RoleBasedComponent allowedRoles={["super_admin", "franchise_owner", "district_manager", "branch_manager", "marketing_coordinator"]}>
            <Button size="sm" data-testid="button-new-campaign">
              <Plus className="h-4 w-4 mr-2" />
              New Campaign
            </Button>
          </RoleBasedComponent>
        </div>
      </div>

      {/* Time Frame and Filters */}
      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          {[
            { key: "today", label: "Today" },
            { key: "thisWeek", label: "This Week" },
            { key: "thisMonth", label: "This Month" },
            { key: "thisQuarter", label: "This Quarter" },
            { key: "thisYear", label: "This Year" }
          ].map((timeframe) => (
            <Button
              key={timeframe.key}
              variant={selectedTimeframe === timeframe.key ? "default" : "outline"}
              size="sm"
              onClick={() => setSelectedTimeframe(timeframe.key)}
              data-testid={`button-timeframe-${timeframe.key}`}
            >
              {timeframe.label}
            </Button>
          ))}
        </div>
        <div className="flex gap-2">
          <Input 
            placeholder="Search campaigns..." 
            className="w-48" 
            data-testid="input-search-campaigns"
          />
          <Button variant="outline" size="sm" data-testid="button-filter-campaigns">
            <Filter className="h-4 w-4 mr-2" />
            Filter
          </Button>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="card-total-campaigns">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Campaigns</CardTitle>
            <Megaphone className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-campaigns">
              {marketingMetrics?.totalCampaigns || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {marketingMetrics?.activeCampaigns || 0} active campaigns
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-marketing-roi">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Marketing ROI</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-marketing-roi">
              {marketingMetrics?.roi?.toFixed(1) || 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              ROAS: {marketingMetrics?.roas?.toFixed(2) || 0}x
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-budget-utilization">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Budget Utilization</CardTitle>
            <IndianRupee className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-budget-spent">
              {formatCurrency(marketingMetrics?.spentBudget || 0)}
            </div>
            <Progress 
              value={((marketingMetrics?.spentBudget || 0) / (marketingMetrics?.totalBudget || 1)) * 100} 
              className="mt-2" 
            />
            <p className="text-xs text-muted-foreground mt-1">
              of {formatCurrency(marketingMetrics?.totalBudget || 0)} budget
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-leads-generated">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Leads Generated</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-leads-generated">
              {marketingMetrics?.leadsGenerated || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              CPL: {formatCurrency(marketingMetrics?.costPerLead || 0)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={selectedView} onValueChange={setSelectedView} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="campaigns" data-testid="tab-campaigns">Campaigns</TabsTrigger>
          <TabsTrigger value="performance" data-testid="tab-performance">Performance</TabsTrigger>
          <TabsTrigger value="automation" data-testid="tab-automation">Automation</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Campaign Types Performance */}
            <Card data-testid="card-campaign-types">
              <CardHeader>
                <CardTitle>Campaign Types Performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {CAMPAIGN_TYPES.map((type) => {
                  const typeCampaigns = campaigns?.filter(c => c.type === type.value) || [];
                  const totalSpent = typeCampaigns.reduce((sum, c) => sum + c.spent, 0);
                  const totalLeads = typeCampaigns.reduce((sum, c) => sum + c.leadsGenerated, 0);
                  const avgROI = typeCampaigns.length > 0 
                    ? typeCampaigns.reduce((sum, c) => sum + c.roi, 0) / typeCampaigns.length 
                    : 0;

                  return (
                    <div key={type.value} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${type.color} text-white`}>
                          <type.icon className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-medium">{type.label}</p>
                          <p className="text-sm text-gray-600">{typeCampaigns.length} campaigns</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{formatCurrency(totalSpent)}</p>
                        <p className="text-sm text-gray-600">{totalLeads} leads • {avgROI.toFixed(1)}% ROI</p>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Channel Performance */}
            <Card data-testid="card-channel-performance">
              <CardHeader>
                <CardTitle>Channel Performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {CHANNEL_TYPES.map((channel) => {
                  const channelCampaigns = campaigns?.filter(c => c.channel === channel.value) || [];
                  const totalSpent = channelCampaigns.reduce((sum, c) => sum + c.spent, 0);
                  const totalLeads = channelCampaigns.reduce((sum, c) => sum + c.leadsGenerated, 0);
                  const avgCPL = totalLeads > 0 ? totalSpent / totalLeads : 0;

                  return (
                    <div key={channel.value} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <channel.icon className={`h-5 w-5 ${channel.color}`} />
                        <div>
                          <p className="font-medium">{channel.label}</p>
                          <p className="text-sm text-gray-600">{channelCampaigns.length} campaigns</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{totalLeads} leads</p>
                        <p className="text-sm text-gray-600">CPL: {formatCurrency(avgCPL)}</p>
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="campaigns" className="space-y-4">
          {/* Campaign Status Filter */}
          <div className="flex gap-2">
            {[
              { key: "all", label: "All Campaigns" },
              { key: "active", label: "Active" },
              { key: "paused", label: "Paused" },
              { key: "completed", label: "Completed" },
              { key: "draft", label: "Draft" }
            ].map((status) => (
              <Button
                key={status.key}
                variant={filterStatus === status.key ? "default" : "outline"}
                size="sm"
                onClick={() => setFilterStatus(status.key)}
                data-testid={`button-filter-${status.key}`}
              >
                {status.label}
              </Button>
            ))}
          </div>

          <Card data-testid="card-campaigns-list">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Campaign Management</CardTitle>
              <RoleBasedComponent allowedRoles={["super_admin", "franchise_owner", "district_manager", "branch_manager", "marketing_coordinator"]}>
                <Button size="sm" data-testid="button-create-campaign">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Campaign
                </Button>
              </RoleBasedComponent>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {campaigns?.map((campaign) => {
                  const CampaignIcon = getCampaignTypeIcon(campaign.type);
                  const ChannelIcon = getChannelIcon(campaign.channel);
                  const budgetUtilization = (campaign.spent / campaign.budget) * 100;

                  return (
                    <div key={campaign.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <CampaignIcon className="h-5 w-5 text-gray-600" />
                          <ChannelIcon className="h-4 w-4 text-gray-500" />
                        </div>
                        <div>
                          <p className="font-medium">{campaign.name}</p>
                          <p className="text-sm text-gray-600">{campaign.targetAudience} • {campaign.type}</p>
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-6">
                        <div className="text-center">
                          <p className="text-sm text-gray-600">Budget</p>
                          <p className="font-medium">{formatCurrency(campaign.budget)}</p>
                          <Progress value={budgetUtilization} className="w-16 h-1 mt-1" />
                        </div>
                        
                        <div className="text-center">
                          <p className="text-sm text-gray-600">Leads</p>
                          <p className="font-medium">{campaign.leadsGenerated}</p>
                          <p className="text-xs text-gray-500">{formatCurrency(campaign.costPerLead)} CPL</p>
                        </div>
                        
                        <div className="text-center">
                          <p className="text-sm text-gray-600">ROI</p>
                          <p className="font-medium">{campaign.roi.toFixed(1)}%</p>
                        </div>

                        <Badge className={getStatusColor(campaign.status)}>
                          {campaign.status}
                        </Badge>

                        <div className="flex gap-1">
                          <RoleBasedComponent allowedRoles={["super_admin", "franchise_owner", "district_manager", "branch_manager", "marketing_coordinator"]}>
                            {campaign.status === "active" ? (
                              <Button variant="ghost" size="sm" data-testid={`button-pause-${campaign.id}`}>
                                <Pause className="h-4 w-4" />
                              </Button>
                            ) : (
                              <Button variant="ghost" size="sm" data-testid={`button-play-${campaign.id}`}>
                                <Play className="h-4 w-4" />
                              </Button>
                            )}
                            <Button variant="ghost" size="sm" data-testid={`button-edit-${campaign.id}`}>
                              <Edit className="h-4 w-4" />
                            </Button>
                            <Button variant="ghost" size="sm" data-testid={`button-settings-${campaign.id}`}>
                              <Settings className="h-4 w-4" />
                            </Button>
                          </RoleBasedComponent>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="performance" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card data-testid="card-conversion-funnel">
              <CardHeader>
                <CardTitle>Conversion Funnel</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {[
                  { stage: "Impressions", value: 125000, percentage: 100 },
                  { stage: "Clicks", value: 8750, percentage: 7 },
                  { stage: "Leads", value: 1250, percentage: 14.3 },
                  { stage: "Qualified", value: 375, percentage: 30 },
                  { stage: "Customers", value: 86, percentage: 22.9 }
                ].map((stage, index) => (
                  <div key={stage.stage} className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`w-3 h-3 rounded-full ${index === 0 ? 'bg-blue-500' : index === 1 ? 'bg-green-500' : index === 2 ? 'bg-yellow-500' : index === 3 ? 'bg-orange-500' : 'bg-red-500'}`}></div>
                      <span>{stage.stage}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="font-medium">{stage.value.toLocaleString()}</span>
                      <span className="text-sm text-gray-600">{stage.percentage}%</span>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card data-testid="card-top-performing">
              <CardHeader>
                <CardTitle>Top Performing Campaigns</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {campaigns?.slice(0, 5).map((campaign, index) => (
                  <div key={campaign.id} className="flex items-center justify-between p-2 border rounded">
                    <div className="flex items-center gap-3">
                      <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-medium ${index === 0 ? 'bg-yellow-500 text-white' : index === 1 ? 'bg-gray-400 text-white' : index === 2 ? 'bg-orange-600 text-white' : 'bg-gray-200 text-gray-700'}`}>
                        {index + 1}
                      </div>
                      <div>
                        <p className="font-medium text-sm">{campaign.name}</p>
                        <p className="text-xs text-gray-600">{campaign.channel}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-medium text-sm">{campaign.roi.toFixed(1)}% ROI</p>
                      <p className="text-xs text-gray-600">{campaign.leadsGenerated} leads</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="automation" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card data-testid="card-automation-rules">
              <CardHeader>
                <CardTitle>Automation Rules</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { name: "Lead Scoring Automation", status: "active", triggers: 3 },
                  { name: "Email Follow-up Sequence", status: "active", triggers: 12 },
                  { name: "WhatsApp Welcome Message", status: "active", triggers: 8 },
                  { name: "Nurture Campaign for Cold Leads", status: "paused", triggers: 5 },
                  { name: "Retargeting for Website Visitors", status: "active", triggers: 15 }
                ].map((rule) => (
                  <div key={rule.name} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{rule.name}</p>
                      <p className="text-sm text-gray-600">{rule.triggers} triggers this month</p>
                    </div>
                    <Badge variant={rule.status === "active" ? "default" : "secondary"}>
                      {rule.status}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card data-testid="card-workflow-templates">
              <CardHeader>
                <CardTitle>Workflow Templates</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { name: "B2C Lead Nurturing", usage: "24 active workflows" },
                  { name: "B2B Sales Follow-up", usage: "18 active workflows" },
                  { name: "Event Registration Follow-up", usage: "6 active workflows" },
                  { name: "Referral Program Rewards", usage: "12 active workflows" },
                  { name: "Customer Onboarding", usage: "15 active workflows" }
                ].map((template) => (
                  <div key={template.name} className="flex items-center justify-between p-3 border rounded-lg">
                    <div>
                      <p className="font-medium">{template.name}</p>
                      <p className="text-sm text-gray-600">{template.usage}</p>
                    </div>
                    <Button variant="ghost" size="sm">
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}