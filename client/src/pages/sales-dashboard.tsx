import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  TrendingUp, 
  Users, 
  IndianRupee, 
  Target, 
  Phone,
  Mail,
  Calendar,
  ChevronRight,
  Plus,
  Filter,
  Download,
  BarChart3,
  PieChart,
  Activity,
  Award,
  Clock,
  AlertCircle
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { RoleBasedComponent } from "@/components/role-based-component";
import { formatCurrency } from "@/lib/utils";

interface SalesMetrics {
  totalLeads: number;
  qualifiedLeads: number;
  convertedLeads: number;
  totalRevenue: number;
  pipelineValue: number;
  conversionRate: number;
  avgDealSize: number;
  salesCycleLength: number;
}

interface LeadData {
  id: string;
  leadId: string;
  enquirerName: string;
  contactPhone: string;
  contactEmail: string;
  leadSource: string;
  pipelineStage: string;
  leadScore: number;
  estimatedValue: number;
  assignedTo: string;
  nextFollowUpAt: string;
  createdAt: string;
}

interface OpportunityData {
  id: string;
  opportunityId: string;
  name: string;
  stage: string;
  probability: number;
  estimatedValue: number;
  expectedCloseDate: string;
  ownerId: string;
  ownerName: string;
}

const PIPELINE_STAGES = [
  { name: "New", color: "bg-blue-500", textColor: "text-blue-700" },
  { name: "Attempted", color: "bg-yellow-500", textColor: "text-yellow-700" },
  { name: "Qualified", color: "bg-orange-500", textColor: "text-orange-700" },
  { name: "Assessment Booked", color: "bg-purple-500", textColor: "text-purple-700" },
  { name: "Proposal Sent", color: "bg-indigo-500", textColor: "text-indigo-700" },
  { name: "Won", color: "bg-green-500", textColor: "text-green-700" },
  { name: "Onboarding", color: "bg-teal-500", textColor: "text-teal-700" },
  { name: "Nurture", color: "bg-gray-500", textColor: "text-gray-700" },
  { name: "Disqualified", color: "bg-red-500", textColor: "text-red-700" }
];

export default function SalesDashboard() {
  const [selectedTimeframe, setSelectedTimeframe] = useState("thisMonth");
  const [selectedView, setSelectedView] = useState("overview");

  const { data: salesMetrics, isLoading: metricsLoading } = useQuery<SalesMetrics>({
    queryKey: ['/api/sales/metrics', selectedTimeframe],
    enabled: true
  });

  const { data: leads, isLoading: leadsLoading } = useQuery<LeadData[]>({
    queryKey: ['/api/leads', selectedTimeframe],
    enabled: true
  });

  const { data: opportunities, isLoading: opportunitiesLoading } = useQuery<OpportunityData[]>({
    queryKey: ['/api/opportunities', selectedTimeframe],
    enabled: true
  });

  const getPipelineStageConfig = (stage: string) => {
    return PIPELINE_STAGES.find(s => s.name === stage) || PIPELINE_STAGES[0];
  };

  if (metricsLoading || leadsLoading || opportunitiesLoading) {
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
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Sales & Marketing Dashboard</h1>
          <p className="text-gray-600 dark:text-gray-300">Track leads, opportunities, and sales performance</p>
        </div>
        <div className="flex gap-2">
          <RoleBasedComponent allowedRoles={["super_admin", "franchise_owner", "district_manager", "branch_manager"]}>
            <Button variant="outline" size="sm" data-testid="button-export-report">
              <Download className="h-4 w-4 mr-2" />
              Export Report
            </Button>
          </RoleBasedComponent>
          <RoleBasedComponent allowedRoles={["super_admin", "franchise_owner", "district_manager", "branch_manager", "sales_executive"]}>
            <Button size="sm" data-testid="button-new-lead">
              <Plus className="h-4 w-4 mr-2" />
              New Lead
            </Button>
          </RoleBasedComponent>
        </div>
      </div>

      {/* Time Frame Selector */}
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

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="card-total-leads">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Leads</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-leads">
              {salesMetrics?.totalLeads || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {salesMetrics?.qualifiedLeads || 0} qualified leads
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-conversion-rate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-conversion-rate">
              {salesMetrics?.conversionRate?.toFixed(1) || 0}%
            </div>
            <Progress value={salesMetrics?.conversionRate || 0} className="mt-2" />
          </CardContent>
        </Card>

        <Card data-testid="card-pipeline-value">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pipeline Value</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-pipeline-value">
              {formatCurrency(salesMetrics?.pipelineValue || 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Avg deal: {formatCurrency(salesMetrics?.avgDealSize || 0)}
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-total-revenue">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue Closed</CardTitle>
            <IndianRupee className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-revenue">
              {formatCurrency(salesMetrics?.totalRevenue || 0)}
            </div>
            <p className="text-xs text-muted-foreground">
              Cycle: {salesMetrics?.salesCycleLength || 0} days avg
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={selectedView} onValueChange={setSelectedView} className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="leads" data-testid="tab-leads">Leads Pipeline</TabsTrigger>
          <TabsTrigger value="opportunities" data-testid="tab-opportunities">Opportunities</TabsTrigger>
          <TabsTrigger value="analytics" data-testid="tab-analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Pipeline Stages */}
            <Card data-testid="card-pipeline-stages">
              <CardHeader>
                <CardTitle>Sales Pipeline</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {PIPELINE_STAGES.map((stage) => {
                  const stageLeads = leads?.filter(lead => lead.pipelineStage === stage.name) || [];
                  const stageValue = stageLeads.reduce((sum, lead) => sum + (lead.estimatedValue || 0), 0);
                  return (
                    <div key={stage.name} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${stage.color}`}></div>
                        <div>
                          <p className="font-medium">{stage.name}</p>
                          <p className="text-sm text-gray-600">{stageLeads.length} leads</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-medium">{formatCurrency(stageValue)}</p>
                        <ChevronRight className="h-4 w-4 text-gray-400" />
                      </div>
                    </div>
                  );
                })}
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card data-testid="card-recent-activity">
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {leads?.slice(0, 6).map((lead) => (
                  <div key={lead.id} className="flex items-center gap-3 p-2 border rounded">
                    <div className={`w-2 h-2 rounded-full ${getPipelineStageConfig(lead.pipelineStage).color}`}></div>
                    <div className="flex-1">
                      <p className="font-medium text-sm">{lead.enquirerName}</p>
                      <p className="text-xs text-gray-600">{lead.leadSource} • Score: {lead.leadScore}</p>
                    </div>
                    <Badge variant="outline" className={getPipelineStageConfig(lead.pipelineStage).textColor}>
                      {lead.pipelineStage}
                    </Badge>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="leads" className="space-y-4">
          <Card data-testid="card-leads-list">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Lead Management</CardTitle>
              <div className="flex gap-2">
                <Button variant="outline" size="sm" data-testid="button-filter-leads">
                  <Filter className="h-4 w-4 mr-2" />
                  Filter
                </Button>
                <RoleBasedComponent allowedRoles={["super_admin", "franchise_owner", "district_manager", "branch_manager", "sales_executive"]}>
                  <Button size="sm" data-testid="button-add-lead">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Lead
                  </Button>
                </RoleBasedComponent>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {leads?.map((lead) => (
                  <div key={lead.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
                    <div className="flex items-center gap-4">
                      <div className={`w-3 h-3 rounded-full ${getPipelineStageConfig(lead.pipelineStage).color}`}></div>
                      <div>
                        <p className="font-medium">{lead.enquirerName}</p>
                        <p className="text-sm text-gray-600">{lead.contactPhone} • {lead.leadSource}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-medium">{formatCurrency(lead.estimatedValue || 0)}</p>
                        <p className="text-sm text-gray-600">Score: {lead.leadScore}</p>
                      </div>
                      <Badge variant="outline" className={getPipelineStageConfig(lead.pipelineStage).textColor}>
                        {lead.pipelineStage}
                      </Badge>
                      <div className="flex gap-1">
                        <Button variant="ghost" size="sm" data-testid={`button-call-${lead.id}`}>
                          <Phone className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" data-testid={`button-email-${lead.id}`}>
                          <Mail className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm" data-testid={`button-schedule-${lead.id}`}>
                          <Calendar className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="opportunities" className="space-y-4">
          <Card data-testid="card-opportunities-list">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>Opportunity Management</CardTitle>
              <RoleBasedComponent allowedRoles={["super_admin", "franchise_owner", "district_manager", "branch_manager", "sales_executive"]}>
                <Button size="sm" data-testid="button-add-opportunity">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Opportunity
                </Button>
              </RoleBasedComponent>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {opportunities?.map((opportunity) => (
                  <div key={opportunity.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800">
                    <div className="flex items-center gap-4">
                      <div>
                        <p className="font-medium">{opportunity.name}</p>
                        <p className="text-sm text-gray-600">Owner: {opportunity.ownerName}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <p className="font-medium">{formatCurrency(opportunity.estimatedValue || 0)}</p>
                        <p className="text-sm text-gray-600">{opportunity.probability}% probability</p>
                      </div>
                      <Badge variant="outline">
                        {opportunity.stage}
                      </Badge>
                      <div className="text-right">
                        <p className="text-sm text-gray-600">Close Date</p>
                        <p className="text-sm font-medium">{new Date(opportunity.expectedCloseDate).toLocaleDateString()}</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card data-testid="card-performance-metrics">
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span>Lead Response Time</span>
                  <span className="font-medium">2.5 hours avg</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>SLA Compliance</span>
                  <span className="font-medium">92%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Follow-up Rate</span>
                  <span className="font-medium">87%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>Win Rate</span>
                  <span className="font-medium">23%</span>
                </div>
              </CardContent>
            </Card>

            <Card data-testid="card-lead-sources">
              <CardHeader>
                <CardTitle>Lead Sources Performance</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {[
                  { source: "Website", leads: 45, conversion: 28 },
                  { source: "WhatsApp", leads: 32, conversion: 34 },
                  { source: "Referral", leads: 28, conversion: 42 },
                  { source: "Phone", leads: 18, conversion: 31 },
                  { source: "Social Media", leads: 15, conversion: 19 }
                ].map((source) => (
                  <div key={source.source} className="flex items-center justify-between">
                    <span>{source.source}</span>
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-gray-600">{source.leads} leads</span>
                      <span className="font-medium">{source.conversion}% conv</span>
                    </div>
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