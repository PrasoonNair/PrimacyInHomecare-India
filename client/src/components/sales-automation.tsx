import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { 
  Zap, 
  Play, 
  Pause, 
  Settings, 
  Plus,
  Clock,
  Target,
  Mail,
  MessageSquare,
  Phone,
  Calendar,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Users
} from "lucide-react";
import { RoleBasedComponent } from "@/components/role-based-component";

interface AutomationRule {
  id: string;
  name: string;
  description: string;
  type: "lead_scoring" | "follow_up" | "nurturing" | "assignment" | "escalation";
  status: "active" | "paused" | "draft";
  triggers: number;
  conversions: number;
  lastRun: string;
  conditions: string[];
  actions: string[];
}

export function SalesAutomation() {
  const automationRules: AutomationRule[] = [
    {
      id: "auto-001",
      name: "Lead Scoring Automation",
      description: "Automatically score leads based on source, engagement, and demographics",
      type: "lead_scoring",
      status: "active",
      triggers: 347,
      conversions: 89,
      lastRun: "2 minutes ago",
      conditions: ["Lead source = Website", "Email opened", "Form submitted"],
      actions: ["Update lead score", "Assign to sales rep", "Send welcome email"]
    },
    {
      id: "auto-002",
      name: "Follow-up Sequence",
      description: "Automated follow-up sequence for qualified leads",
      type: "follow_up",
      status: "active",
      triggers: 156,
      conversions: 42,
      lastRun: "15 minutes ago",
      conditions: ["Lead score > 50", "No contact in 24 hours"],
      actions: ["Send follow-up email", "Schedule WhatsApp message", "Create task"]
    },
    {
      id: "auto-003",
      name: "Nurture Campaign for Cold Leads",
      description: "Long-term nurturing for leads not ready to buy",
      type: "nurturing",
      status: "active",
      triggers: 89,
      conversions: 23,
      lastRun: "1 hour ago",
      conditions: ["Lead score < 30", "No engagement in 7 days"],
      actions: ["Add to nurture campaign", "Send educational content", "Reduce contact frequency"]
    },
    {
      id: "auto-004",
      name: "Territory Assignment",
      description: "Automatically assign leads based on postcode and capacity",
      type: "assignment",
      status: "active",
      triggers: 267,
      conversions: 67,
      lastRun: "5 minutes ago",
      conditions: ["Lead postcode in territory", "Sales rep availability"],
      actions: ["Assign to sales rep", "Send notification", "Update CRM"]
    },
    {
      id: "auto-005",
      name: "High-Value Lead Escalation",
      description: "Escalate high-value leads to senior sales team",
      type: "escalation",
      status: "active",
      triggers: 45,
      conversions: 34,
      lastRun: "30 minutes ago",
      conditions: ["Estimated value > ₹1,00,000", "Lead score > 80"],
      actions: ["Escalate to senior rep", "Priority notification", "Schedule meeting"]
    },
    {
      id: "auto-006",
      name: "WhatsApp Quick Response",
      description: "Instant WhatsApp response for new leads",
      type: "follow_up",
      status: "paused",
      triggers: 123,
      conversions: 28,
      lastRun: "2 hours ago",
      conditions: ["Lead source = WhatsApp", "Business hours"],
      actions: ["Send instant reply", "Collect basic info", "Schedule callback"]
    }
  ];

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "lead_scoring": return Target;
      case "follow_up": return Mail;
      case "nurturing": return TrendingUp;
      case "assignment": return Users;
      case "escalation": return AlertCircle;
      default: return Zap;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "lead_scoring": return "text-blue-600";
      case "follow_up": return "text-green-600";
      case "nurturing": return "text-purple-600";
      case "assignment": return "text-orange-600";
      case "escalation": return "text-red-600";
      default: return "text-gray-600";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-500 text-green-50";
      case "paused": return "bg-yellow-500 text-yellow-50";
      case "draft": return "bg-gray-500 text-gray-50";
      default: return "bg-gray-500 text-gray-50";
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-semibold text-gray-900 dark:text-white">Sales Automation</h2>
          <p className="text-gray-600 dark:text-gray-300">Automate your sales processes and improve efficiency</p>
        </div>
        <RoleBasedComponent allowedRoles={["super_admin", "franchise_owner", "district_manager", "branch_manager"]}>
          <Button data-testid="button-new-automation">
            <Plus className="h-4 w-4 mr-2" />
            New Automation
          </Button>
        </RoleBasedComponent>
      </div>

      {/* Automation Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card data-testid="card-active-automations">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Active Automations</p>
                <p className="text-2xl font-bold text-green-600">5</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-total-triggers">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Triggers</p>
                <p className="text-2xl font-bold text-blue-600">1,027</p>
              </div>
              <Zap className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-conversions">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Conversions</p>
                <p className="text-2xl font-bold text-purple-600">283</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-conversion-rate">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Conversion Rate</p>
                <p className="text-2xl font-bold text-orange-600">27.5%</p>
              </div>
              <Target className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Automation Rules */}
      <Card data-testid="card-automation-rules">
        <CardHeader>
          <CardTitle>Automation Rules</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {automationRules.map((rule) => {
              const TypeIcon = getTypeIcon(rule.type);
              return (
                <div key={rule.id} className="border rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-4 flex-1">
                      <div className={`p-2 rounded-lg bg-gray-100 dark:bg-gray-700`}>
                        <TypeIcon className={`h-5 w-5 ${getTypeColor(rule.type)}`} />
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold">{rule.name}</h3>
                          <Badge className={getStatusColor(rule.status)}>
                            {rule.status}
                          </Badge>
                        </div>
                        
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                          {rule.description}
                        </p>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                          <div>
                            <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">Conditions:</p>
                            <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                              {rule.conditions.map((condition, index) => (
                                <li key={index} className="flex items-center gap-2">
                                  <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                                  {condition}
                                </li>
                              ))}
                            </ul>
                          </div>
                          
                          <div>
                            <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">Actions:</p>
                            <ul className="text-gray-600 dark:text-gray-400 space-y-1">
                              {rule.actions.map((action, index) => (
                                <li key={index} className="flex items-center gap-2">
                                  <span className="w-1 h-1 bg-gray-400 rounded-full"></span>
                                  {action}
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-6 mt-3 text-sm text-gray-500">
                          <div className="flex items-center gap-2">
                            <Zap className="h-4 w-4" />
                            <span>{rule.triggers} triggers</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <TrendingUp className="h-4 w-4" />
                            <span>{rule.conversions} conversions</span>
                          </div>
                          <div className="flex items-center gap-2">
                            <Clock className="h-4 w-4" />
                            <span>Last run: {rule.lastRun}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2 ml-4">
                      <RoleBasedComponent allowedRoles={["super_admin", "franchise_owner", "district_manager", "branch_manager"]}>
                        <Switch 
                          checked={rule.status === "active"} 
                          data-testid={`switch-automation-${rule.id}`}
                        />
                        {rule.status === "active" ? (
                          <Button variant="ghost" size="sm" data-testid={`button-pause-${rule.id}`}>
                            <Pause className="h-4 w-4" />
                          </Button>
                        ) : (
                          <Button variant="ghost" size="sm" data-testid={`button-play-${rule.id}`}>
                            <Play className="h-4 w-4" />
                          </Button>
                        )}
                        <Button variant="ghost" size="sm" data-testid={`button-settings-${rule.id}`}>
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

      {/* Quick Actions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card data-testid="card-automation-templates">
          <CardContent className="p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <Calendar className="h-5 w-5 text-blue-600" />
              </div>
              <h3 className="font-semibold">Automation Templates</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              Use pre-built templates for common automation scenarios
            </p>
            <Button variant="outline" size="sm" className="w-full" data-testid="button-browse-templates">
              Browse Templates
            </Button>
          </CardContent>
        </Card>

        <Card data-testid="card-workflow-builder">
          <CardContent className="p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                <Settings className="h-5 w-5 text-green-600" />
              </div>
              <h3 className="font-semibold">Workflow Builder</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              Create custom automation workflows with visual editor
            </p>
            <Button variant="outline" size="sm" className="w-full" data-testid="button-workflow-builder">
              Open Builder
            </Button>
          </CardContent>
        </Card>

        <Card data-testid="card-automation-analytics">
          <CardContent className="p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                <BarChart3 className="h-5 w-5 text-purple-600" />
              </div>
              <h3 className="font-semibold">Analytics & Reports</h3>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
              View detailed analytics for automation performance
            </p>
            <Button variant="outline" size="sm" className="w-full" data-testid="button-automation-analytics">
              View Analytics
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}