import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ServiceQualityDashboard } from "@/components/qa/ServiceQualityDashboard";
import { ClientFeedbackSystem } from "@/components/qa/ClientFeedbackSystem";
import { ComplianceMonitoring } from "@/components/qa/ComplianceMonitoring";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useLocation } from "wouter";
import { 
  Shield, 
  Star, 
  FileCheck, 
  TrendingUp, 
  AlertCircle,
  ArrowLeft,
  Download,
  Settings
} from "lucide-react";

export default function QualityAssuranceDashboard() {
  const [, setLocation] = useLocation();

  // Quick stats for overview
  const quickStats = {
    overallQuality: 93.5,
    clientSatisfaction: 4.6,
    complianceRate: 93,
    openIssues: 8,
    pendingAudits: 3,
    feedbackResponse: 78
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="sm"
              onClick={() => setLocation("/")}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-3xl font-bold">Quality Assurance Center</h1>
              <p className="text-gray-600">Monitor, analyze, and improve service quality</p>
            </div>
          </div>
          <div className="flex gap-3">
            <Button variant="outline">
              <Download className="h-4 w-4 mr-2" />
              Export Reports
            </Button>
            <Button variant="outline">
              <Settings className="h-4 w-4 mr-2" />
              QA Settings
            </Button>
          </div>
        </div>

        {/* Quick Stats Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center">
                <Shield className="h-4 w-4 mr-2 text-blue-600" />
                Quality Score
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{quickStats.overallQuality}%</div>
              <div className="flex items-center text-xs text-green-600">
                <TrendingUp className="h-3 w-3 mr-1" />
                +2.3% from last month
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center">
                <Star className="h-4 w-4 mr-2 text-yellow-600" />
                Satisfaction
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{quickStats.clientSatisfaction}/5</div>
              <div className="flex items-center text-xs text-gray-500">
                Based on 522 reviews
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center">
                <FileCheck className="h-4 w-4 mr-2 text-green-600" />
                Compliance
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{quickStats.complianceRate}%</div>
              <div className="flex items-center text-xs text-gray-500">
                52 of 56 requirements
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium flex items-center">
                <AlertCircle className="h-4 w-4 mr-2 text-orange-600" />
                Open Issues
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{quickStats.openIssues}</div>
              <div className="flex items-center gap-2 text-xs">
                <Badge variant="destructive" className="h-4">2 High</Badge>
                <Badge variant="secondary" className="h-4">6 Med</Badge>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Pending Audits</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{quickStats.pendingAudits}</div>
              <div className="text-xs text-gray-500">Due this week</div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium">Response Rate</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{quickStats.feedbackResponse}%</div>
              <div className="text-xs text-gray-500">Client feedback</div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs defaultValue="quality" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="quality" className="flex items-center gap-2">
              <Shield className="h-4 w-4" />
              Service Quality
            </TabsTrigger>
            <TabsTrigger value="feedback" className="flex items-center gap-2">
              <Star className="h-4 w-4" />
              Client Feedback
            </TabsTrigger>
            <TabsTrigger value="compliance" className="flex items-center gap-2">
              <FileCheck className="h-4 w-4" />
              Compliance
            </TabsTrigger>
          </TabsList>

          <TabsContent value="quality">
            <ServiceQualityDashboard />
          </TabsContent>

          <TabsContent value="feedback">
            <ClientFeedbackSystem />
          </TabsContent>

          <TabsContent value="compliance">
            <ComplianceMonitoring />
          </TabsContent>
        </Tabs>

        {/* Quick Actions */}
        <Card className="border-blue-200 bg-blue-50">
          <CardHeader>
            <CardTitle className="text-blue-900">Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              <Button variant="outline" className="bg-white">
                Start Quality Audit
              </Button>
              <Button variant="outline" className="bg-white">
                Review Feedback
              </Button>
              <Button variant="outline" className="bg-white">
                Update Compliance
              </Button>
              <Button variant="outline" className="bg-white">
                Generate Reports
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}