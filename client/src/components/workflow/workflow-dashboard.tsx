import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import AutomatedReferralEngine from "./automated-referral-engine";
import ProductivityMonitor from "./productivity-monitor";
import SLATracker from "./sla-tracker";
import { useAuth } from "@/hooks/useAuth";
import { 
  Activity,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertTriangle,
  Users,
  FileText,
  BarChart3,
  Zap
} from "lucide-react";

interface WorkflowDashboardProps {
  userRole: 'general_manager' | 'administrator' | 'implementor' | 'hr';
}

export default function WorkflowDashboard({ userRole }: WorkflowDashboardProps) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");
  const [workflowStats, setWorkflowStats] = useState({
    activeReferrals: 0,
    automatedToday: 0,
    slaCompliance: 0,
    avgProcessingTime: 0,
    staffUtilization: 0,
    pendingEscalations: 0
  });

  // Mock data for demonstration
  useEffect(() => {
    setWorkflowStats({
      activeReferrals: 42,
      automatedToday: 18,
      slaCompliance: 94.5,
      avgProcessingTime: 18.5,
      staffUtilization: 87,
      pendingEscalations: 3
    });
  }, []);

  // Role-based tab visibility
  const getTabs = () => {
    const tabs = [
      { id: "overview", label: "Overview", icon: BarChart3 },
      { id: "automation", label: "Automated Workflow", icon: Zap },
      { id: "sla", label: "SLA Tracking", icon: Clock },
      { id: "productivity", label: "Productivity", icon: TrendingUp }
    ];

    if (userRole === 'implementor') {
      return tabs.filter(tab => tab.id !== 'automation'); // Implementors don't see automation tab
    }
    
    return tabs;
  };

  const visibleTabs = getTabs();

  return (
    <div className="space-y-6">
      {/* Header Stats - Visible to all roles */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
        <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">Active Referrals</p>
                <p className="text-2xl font-bold text-blue-900">{workflowStats.activeReferrals}</p>
              </div>
              <FileText className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        {(userRole === 'general_manager' || userRole === 'administrator') && (
          <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-green-600 font-medium">Automated Today</p>
                  <p className="text-2xl font-bold text-green-900">{workflowStats.automatedToday}</p>
                </div>
                <Zap className="w-8 h-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
        )}

        <Card className="bg-gradient-to-r from-emerald-50 to-emerald-100 border-emerald-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-emerald-600 font-medium">SLA Compliance</p>
                <p className="text-2xl font-bold text-emerald-900">{workflowStats.slaCompliance}%</p>
              </div>
              <CheckCircle className="w-8 h-8 text-emerald-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Avg Processing</p>
                <p className="text-2xl font-bold text-purple-900">{workflowStats.avgProcessingTime}h</p>
              </div>
              <Clock className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-orange-50 to-orange-100 border-orange-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-orange-600 font-medium">Staff Utilization</p>
                <p className="text-2xl font-bold text-orange-900">{workflowStats.staffUtilization}%</p>
              </div>
              <Users className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        {(userRole === 'general_manager' || userRole === 'administrator') && (
          <Card className="bg-gradient-to-r from-red-50 to-red-100 border-red-200">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-red-600 font-medium">Escalations</p>
                  <p className="text-2xl font-bold text-red-900">{workflowStats.pendingEscalations}</p>
                </div>
                <AlertTriangle className="w-8 h-8 text-red-500" />
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Tabbed Content */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
        <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${visibleTabs.length}, 1fr)` }}>
          {visibleTabs.map((tab) => (
            <TabsTrigger key={tab.id} value={tab.id} className="flex items-center gap-2">
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* Overview Tab - All roles */}
        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Workflow Pipeline Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Workflow Pipeline Status</CardTitle>
                <CardDescription>Current distribution across stages</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-3">
                  {[
                    { stage: 'New Referrals', count: 8, color: 'bg-blue-500' },
                    { stage: 'Assessment in Progress', count: 12, color: 'bg-yellow-500' },
                    { stage: 'Care Plan Creation', count: 9, color: 'bg-purple-500' },
                    { stage: 'Service Agreement', count: 7, color: 'bg-orange-500' },
                    { stage: 'Care Worker Allocation', count: 6, color: 'bg-green-500' }
                  ].map((item) => (
                    <div key={item.stage} className="flex items-center justify-between">
                      <span className="text-sm font-medium">{item.stage}</span>
                      <div className="flex items-center gap-2">
                        <div className="w-32">
                          <Progress value={(item.count / 42) * 100} className="h-2" />
                        </div>
                        <Badge variant="outline">{item.count}</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Performance Metrics */}
            <Card>
              <CardHeader>
                <CardTitle>Performance Metrics</CardTitle>
                <CardDescription>Key performance indicators</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600">First Response Time</p>
                    <p className="text-2xl font-bold">2.5h</p>
                    <Badge variant="outline" className="bg-green-50 text-green-700">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      12% better
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600">Resolution Rate</p>
                    <p className="text-2xl font-bold">89%</p>
                    <Badge variant="outline" className="bg-yellow-50 text-yellow-700">
                      <Activity className="w-3 h-3 mr-1" />
                      Stable
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600">Auto-Assignment Rate</p>
                    <p className="text-2xl font-bold">78%</p>
                    <Badge variant="outline" className="bg-green-50 text-green-700">
                      <TrendingUp className="w-3 h-3 mr-1" />
                      5% increase
                    </Badge>
                  </div>
                  <div className="space-y-2">
                    <p className="text-sm text-gray-600">Client Satisfaction</p>
                    <p className="text-2xl font-bold">4.6/5</p>
                    <Badge variant="outline" className="bg-blue-50 text-blue-700">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      Excellent
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* District Performance - GM and Admin only */}
          {(userRole === 'general_manager' || userRole === 'administrator') && (
            <Card>
              <CardHeader>
                <CardTitle>District Performance Comparison</CardTitle>
                <CardDescription>Workflow efficiency across districts</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { district: 'Mumbai', sla: 96, utilization: 89, satisfaction: 4.7 },
                    { district: 'Delhi', sla: 94, utilization: 85, satisfaction: 4.5 },
                    { district: 'Bangalore', sla: 92, utilization: 91, satisfaction: 4.6 },
                    { district: 'Chennai', sla: 95, utilization: 83, satisfaction: 4.4 }
                  ].map((district) => (
                    <div key={district.district} className="p-3 border rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-medium">{district.district}</span>
                        <div className="flex gap-2">
                          <Badge variant="outline">SLA: {district.sla}%</Badge>
                          <Badge variant="outline">Util: {district.utilization}%</Badge>
                          <Badge variant="outline">Sat: {district.satisfaction}</Badge>
                        </div>
                      </div>
                      <Progress value={district.sla} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* Automated Workflow Tab - GM and Admin only */}
        {(userRole === 'general_manager' || userRole === 'administrator') && (
          <TabsContent value="automation" className="space-y-6">
            <AutomatedReferralEngine />
          </TabsContent>
        )}

        {/* SLA Tracking Tab - All roles */}
        <TabsContent value="sla" className="space-y-6">
          <SLATracker userRole={userRole} />
        </TabsContent>

        {/* Productivity Tab - All roles with filtered data */}
        <TabsContent value="productivity" className="space-y-6">
          <ProductivityMonitor userRole={userRole} />
        </TabsContent>
      </Tabs>

      {/* Alerts Section - Role specific */}
      {workflowStats.pendingEscalations > 0 && (userRole === 'general_manager' || userRole === 'administrator') && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="w-4 h-4" />
          <AlertDescription>
            <strong>{workflowStats.pendingEscalations} SLA Escalations Require Attention</strong>
            <p className="mt-1 text-sm">
              Critical referrals have breached their SLA targets and require immediate intervention.
            </p>
            <Button variant="destructive" size="sm" className="mt-2">
              View Escalations
            </Button>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}