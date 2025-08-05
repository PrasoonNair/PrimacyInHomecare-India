import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/layout/header";
import MobileNav from "@/components/layout/mobile-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Download, Calendar, FileText, TrendingUp, AlertTriangle } from "lucide-react";

export default function Reports() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  const reportCategories = [
    {
      title: "Operational Reports",
      icon: <FileText className="w-5 h-5" />,
      reports: [
        { name: "Daily Shift Completion Report", frequency: "Daily", status: "Ready" },
        { name: "Weekly Referral Summary", frequency: "Weekly", status: "Ready" },
        { name: "Monthly Care Quality Report", frequency: "Monthly", status: "Generating" },
        { name: "Staff Attendance Summary", frequency: "Weekly", status: "Ready" },
      ]
    },
    {
      title: "Financial Reports",
      icon: <TrendingUp className="w-5 h-5" />,
      reports: [
        { name: "GST Compliance Report", frequency: "Monthly", status: "Ready" },
        { name: "Revenue Collection Summary", frequency: "Weekly", status: "Ready" },
        { name: "Outstanding Invoices", frequency: "Daily", status: "Ready" },
        { name: "Payroll Summary", frequency: "Monthly", status: "Processing" },
      ]
    },
    {
      title: "Compliance Reports",
      icon: <AlertTriangle className="w-5 h-5" />,
      reports: [
        { name: "Certification Expiry Report", frequency: "Weekly", status: "Ready" },
        { name: "Training Compliance Summary", frequency: "Monthly", status: "Ready" },
        { name: "SLA Performance Report", frequency: "Weekly", status: "Ready" },
        { name: "Audit Trail Report", frequency: "On-demand", status: "Ready" },
      ]
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Ready": return "bg-success/20 text-success";
      case "Generating": return "bg-warning/20 text-warning";
      case "Processing": return "bg-info/20 text-info";
      case "Error": return "bg-error/20 text-error";
      default: return "bg-gray-200 text-gray-700";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Reports & Analytics</h1>
            <p className="text-gray-600 mt-1">Generate and download compliance and operational reports</p>
          </div>
          <div className="flex gap-2 mt-4 sm:mt-0">
            <Select defaultValue="week">
              <SelectTrigger className="w-32" data-testid="select-date-range">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
                <SelectItem value="quarter">This Quarter</SelectItem>
              </SelectContent>
            </Select>
            <Button 
              variant="outline"
              data-testid="button-schedule-report"
            >
              <Calendar className="w-4 h-4 mr-2" />
              Schedule
            </Button>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-primary-600 mb-2">24</div>
              <p className="text-sm text-gray-600">Reports Generated Today</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-success mb-2">98%</div>
              <p className="text-sm text-gray-600">Compliance Rate</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-warning mb-2">3</div>
              <p className="text-sm text-gray-600">Pending Reports</p>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6 text-center">
              <div className="text-2xl font-bold text-info mb-2">156</div>
              <p className="text-sm text-gray-600">Scheduled Reports</p>
            </CardContent>
          </Card>
        </div>

        {/* Report Categories */}
        <div className="space-y-8">
          {reportCategories.map((category, categoryIndex) => (
            <Card key={categoryIndex} className="shadow-material-1">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  {category.icon}
                  <span>{category.title}</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {category.reports.map((report, reportIndex) => (
                    <div 
                      key={reportIndex}
                      className="border border-gray-200 rounded-lg p-4 hover:border-primary-300 transition-colors"
                      data-testid={`report-${report.name.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <h4 className="font-medium text-gray-900 text-sm">
                          {report.name}
                        </h4>
                        <Badge className={getStatusColor(report.status)}>
                          {report.status}
                        </Badge>
                      </div>
                      
                      <p className="text-xs text-gray-600 mb-3">
                        Frequency: {report.frequency}
                      </p>
                      
                      <div className="flex space-x-2">
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="flex-1 text-xs"
                          disabled={report.status !== "Ready"}
                          data-testid={`button-download-${report.name.toLowerCase().replace(/\s+/g, '-')}`}
                        >
                          <Download className="w-3 h-3 mr-1" />
                          Download
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline" 
                          className="flex-1 text-xs"
                          data-testid={`button-view-${report.name.toLowerCase().replace(/\s+/g, '-')}`}
                        >
                          View
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent Reports */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Recent Reports</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {[
                { name: "Daily Shift Completion Report", date: "2024-01-15", time: "09:30 AM", size: "2.4 MB" },
                { name: "Weekly Referral Summary", date: "2024-01-14", time: "06:00 PM", size: "1.8 MB" },
                { name: "GST Compliance Report", date: "2024-01-14", time: "11:45 AM", size: "3.2 MB" },
                { name: "Staff Attendance Summary", date: "2024-01-13", time: "08:15 AM", size: "1.1 MB" },
              ].map((report, index) => (
                <div 
                  key={index}
                  className="flex items-center justify-between p-3 border border-gray-200 rounded-lg hover:bg-gray-50"
                  data-testid={`recent-report-${index}`}
                >
                  <div className="flex items-center space-x-3">
                    <FileText className="w-5 h-5 text-gray-400" />
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{report.name}</p>
                      <p className="text-xs text-gray-600">
                        {report.date} at {report.time} • {report.size}
                      </p>
                    </div>
                  </div>
                  <Button 
                    size="sm" 
                    variant="ghost"
                    data-testid={`button-download-recent-${index}`}
                  >
                    <Download className="w-4 h-4" />
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </main>

      <MobileNav />
    </div>
  );
}
