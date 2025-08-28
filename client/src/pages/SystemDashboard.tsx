import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { CopyrightFooter } from "@/components/ui/copyright-footer";
import { 
  Activity, 
  Shield, 
  FileText, 
  Bell,
  BarChart3,
  Settings,
  ArrowLeft,
  Users,
  TrendingUp,
  Calendar,
  Clock
} from "lucide-react";
import { ServiceQualityDashboard } from "@/components/qa/ServiceQualityDashboard";
import { ClientFeedbackSystem } from "@/components/qa/ClientFeedbackSystem";
import { ComplianceMonitoring } from "@/components/qa/ComplianceMonitoring";
import { PerformanceAnalytics } from "@/components/analytics/PerformanceAnalytics";
import { NotificationCenter } from "@/components/notifications/NotificationCenter";
import { DocumentManagement } from "@/components/documents/DocumentManagement";

export default function SystemDashboard() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();

  // System metrics
  const systemMetrics = {
    activeUsers: 156,
    totalClients: 342,
    todayVisits: 48,
    pendingTasks: 12,
    systemHealth: 98,
    uptime: "99.9%"
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setLocation("/")}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div>
              <h1 className="text-3xl font-bold">System Management Center</h1>
              <p className="text-gray-600">Comprehensive system oversight and management</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Badge variant="outline" className="px-3 py-1">
              <Clock className="h-4 w-4 mr-2" />
              {new Date().toLocaleDateString()}
            </Badge>
            <Button variant="outline">
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </Button>
          </div>
        </div>

        {/* Quick Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Active Users</p>
                  <p className="text-2xl font-bold">{systemMetrics.activeUsers}</p>
                </div>
                <Users className="h-8 w-8 text-blue-500 opacity-50" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Total Clients</p>
                  <p className="text-2xl font-bold">{systemMetrics.totalClients}</p>
                </div>
                <Users className="h-8 w-8 text-green-500 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Today's Visits</p>
                  <p className="text-2xl font-bold">{systemMetrics.todayVisits}</p>
                </div>
                <Calendar className="h-8 w-8 text-purple-500 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Pending Tasks</p>
                  <p className="text-2xl font-bold">{systemMetrics.pendingTasks}</p>
                </div>
                <Clock className="h-8 w-8 text-orange-500 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">System Health</p>
                  <p className="text-2xl font-bold">{systemMetrics.systemHealth}%</p>
                </div>
                <Activity className="h-8 w-8 text-green-500 opacity-50" />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-gray-600">Uptime</p>
                  <p className="text-2xl font-bold">{systemMetrics.uptime}</p>
                </div>
                <TrendingUp className="h-8 w-8 text-indigo-500 opacity-50" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="quality" className="space-y-6">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="quality" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Quality
            </TabsTrigger>
            <TabsTrigger value="feedback" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Feedback
            </TabsTrigger>
            <TabsTrigger value="compliance" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Compliance
            </TabsTrigger>
            <TabsTrigger value="analytics" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Analytics
            </TabsTrigger>
            <TabsTrigger value="notifications" className="flex items-center gap-2">
              <Bell className="h-4 w-4" />
              Notifications
            </TabsTrigger>
            <TabsTrigger value="documents" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Documents
            </TabsTrigger>
          </TabsList>

          <TabsContent value="quality" className="bg-white rounded-lg p-6">
            <ServiceQualityDashboard />
          </TabsContent>

          <TabsContent value="feedback" className="bg-white rounded-lg p-6">
            <ClientFeedbackSystem />
          </TabsContent>

          <TabsContent value="compliance" className="bg-white rounded-lg p-6">
            <ComplianceMonitoring />
          </TabsContent>

          <TabsContent value="analytics" className="bg-white rounded-lg p-6">
            <PerformanceAnalytics />
          </TabsContent>

          <TabsContent value="notifications" className="bg-white rounded-lg p-6">
            <NotificationCenter />
          </TabsContent>

          <TabsContent value="documents" className="bg-white rounded-lg p-6">
            <DocumentManagement />
          </TabsContent>
        </Tabs>

        {/* Quick Actions */}
        <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
          <CardHeader>
            <CardTitle className="text-blue-900">System Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Button 
                variant="outline" 
                className="bg-white"
                onClick={() => setLocation("/quality-assurance")}
              >
                Quality Dashboard
              </Button>
              <Button 
                variant="outline" 
                className="bg-white"
                onClick={() => setLocation("/reports")}
              >
                Generate Reports
              </Button>
              <Button 
                variant="outline" 
                className="bg-white"
                onClick={() => setLocation("/staff-management")}
              >
                Staff Management
              </Button>
              <Button 
                variant="outline" 
                className="bg-white"
                onClick={() => setLocation("/care-teams")}
              >
                Care Teams
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
      
      <CopyrightFooter className="px-4 py-8" />
    </div>
  );
}