import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery } from "@tanstack/react-query";
import Header from "@/components/layout/header";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { 
  CalendarIcon, 
  Users, 
  Clock, 
  MapPin, 
  AlertTriangle,
  CheckCircle,
  XCircle,
  Download,
  RefreshCw
} from "lucide-react";
import { format } from "date-fns";
import { useI18n } from "@/lib/i18n";
import { isUnauthorizedError } from "@/lib/authUtils";

interface ShiftSummary {
  totalScheduled: number;
  completed: number;
  missed: number;
  cancelled: number;
  inProgress: number;
  totalHours: number;
  averageDuration: number;
}

interface ShiftDetail {
  id: string;
  caregiverName: string;
  clientName: string;
  shiftType: string;
  startTime: string;
  endTime: string;
  status: string;
  location: string;
  actualHours?: number;
  notes?: string;
}

interface DailyShiftReportData {
  reportDate: string;
  district: string;
  summary: ShiftSummary;
  shifts: ShiftDetail[];
  generatedAt: string;
  generatedBy: string;
}

export default function ShiftReports() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const { toast } = useToast();
  const { t } = useI18n();
  const [selectedDate, setSelectedDate] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [selectedDistrict, setSelectedDistrict] = useState('all');

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: t("unauthorized"),
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast, t]);

  // Check if user has permission to view shift reports
  const canViewReports = user?.role === "general_manager" || user?.role === "administrator" || user?.role === "hr";

  const {
    data: reportData,
    isLoading: reportLoading,
    refetch: refetchReport,
    error
  } = useQuery<DailyShiftReportData>({
    queryKey: ["/api/shift-reports", selectedDate, selectedDistrict],
    enabled: !!user && canViewReports,
    refetchInterval: 5 * 60 * 1000, // Refresh every 5 minutes
  });

  const handleGenerateReport = async () => {
    try {
      await refetchReport();
      toast({
        title: t("success"),
        description: "Shift report updated successfully",
      });
    } catch (error) {
      if (isUnauthorizedError(error as Error)) {
        toast({
          title: t("unauthorized"),
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: t("error"),
        description: "Failed to generate report. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleExportReport = () => {
    if (!reportData) return;
    
    const csvContent = generateCSVContent(reportData);
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `shift-report-${selectedDate}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const generateCSVContent = (data: DailyShiftReportData): string => {
    const headers = [
      'Caregiver Name',
      'Client Name', 
      'Shift Type',
      'Scheduled Start',
      'Scheduled End',
      'Status',
      'Location',
      'Actual Hours',
      'Notes'
    ].join(',');

    const rows = data.shifts.map((shift: ShiftDetail) => [
      `"${shift.caregiverName}"`,
      `"${shift.clientName}"`,
      shift.shiftType,
      shift.startTime,
      shift.endTime,
      shift.status,
      `"${shift.location || ''}"`,
      shift.actualHours || '',
      `"${shift.notes || ''}"`
    ].join(','));

    return [headers, ...rows].join('\n');
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      completed: { color: "bg-green-100 text-green-800", icon: CheckCircle },
      scheduled: { color: "bg-blue-100 text-blue-800", icon: Clock },
      started: { color: "bg-yellow-100 text-yellow-800", icon: Clock },
      missed: { color: "bg-red-100 text-red-800", icon: XCircle },
      cancelled: { color: "bg-gray-100 text-gray-800", icon: XCircle }
    };

    const config = statusConfig[status as keyof typeof statusConfig] || statusConfig.scheduled;
    const Icon = config.icon;

    return (
      <Badge className={`${config.color} border-0`}>
        <Icon className="w-3 h-3 mr-1" />
        {status.charAt(0).toUpperCase() + status.slice(1)}
      </Badge>
    );
  };

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  if (!canViewReports) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="text-center py-12">
            <AlertTriangle className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-4">{t("accessDenied")}</h2>
            <p className="text-gray-600 mb-6">
              You don't have permission to view shift reports. This function is available to General Managers, Administrators, and HR personnel.
            </p>
            <Button 
              onClick={() => window.location.href = "/"}
              className="bg-primary-500 hover:bg-primary-600 text-white"
            >
              {t("returnToDashboard")}
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Daily Allocated Shift Report</h1>
          <p className="text-gray-600">Track and monitor daily shift allocations and performance</p>
        </div>

        {/* Filters */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-lg">Report Filters</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="report-date">Report Date</Label>
                <Input
                  id="report-date"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  data-testid="input-report-date"
                />
              </div>
              <div>
                <Label htmlFor="district">District</Label>
                <Select value={selectedDistrict} onValueChange={setSelectedDistrict}>
                  <SelectTrigger id="district" data-testid="select-district">
                    <SelectValue placeholder="Select district" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Districts</SelectItem>
                    <SelectItem value="mumbai">Mumbai</SelectItem>
                    <SelectItem value="delhi">Delhi</SelectItem>
                    <SelectItem value="bangalore">Bangalore</SelectItem>
                    <SelectItem value="kolkata">Kolkata</SelectItem>
                    <SelectItem value="chennai">Chennai</SelectItem>
                    <SelectItem value="pune">Pune</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-end">
                <Button 
                  onClick={handleGenerateReport}
                  className="bg-primary-500 hover:bg-primary-600 text-white mr-2"
                  disabled={reportLoading}
                  data-testid="button-generate-report"
                >
                  <RefreshCw className={`w-4 h-4 mr-2 ${reportLoading ? 'animate-spin' : ''}`} />
                  {reportLoading ? 'Generating...' : 'Generate Report'}
                </Button>
                {reportData && (
                  <Button 
                    variant="outline"
                    onClick={handleExportReport}
                    data-testid="button-export-report"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Export CSV
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Summary Cards */}
        {reportData?.summary && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Scheduled</p>
                    <p className="text-2xl font-bold text-gray-900">{reportData.summary.totalScheduled}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center">
                    <Clock className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Completed</p>
                    <p className="text-2xl font-bold text-green-600">{reportData.summary.completed}</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-full flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Missed/Cancelled</p>
                    <p className="text-2xl font-bold text-red-600">{reportData.summary.missed + reportData.summary.cancelled}</p>
                  </div>
                  <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                    <XCircle className="w-6 h-6 text-red-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Hours</p>
                    <p className="text-2xl font-bold text-gray-900">{reportData.summary.totalHours.toFixed(1)}</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center">
                    <Users className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Detailed Shift List */}
        <Card>
          <CardHeader>
            <CardTitle>Shift Details</CardTitle>
            <p className="text-sm text-gray-600">
              Detailed view of all shifts for {format(new Date(selectedDate), 'PPP')}
            </p>
          </CardHeader>
          <CardContent>
            {reportLoading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-500"></div>
                <span className="ml-3 text-gray-600">Loading shift data...</span>
              </div>
            ) : reportData?.shifts && reportData.shifts.length > 0 ? (
              <div className="space-y-4">
                {reportData.shifts.map((shift) => (
                  <div key={shift.id} className="border rounded-lg p-4 hover:bg-gray-50">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-4">
                        <h3 className="font-medium text-gray-900">{shift.caregiverName}</h3>
                        <span className="text-gray-500">→</span>
                        <span className="text-gray-700">{shift.clientName}</span>
                        {getStatusBadge(shift.status)}
                      </div>
                      <div className="text-sm text-gray-500">
                        {shift.actualHours ? `${shift.actualHours}h actual` : `${shift.shiftType} shift`}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div className="flex items-center text-gray-600">
                        <Clock className="w-4 h-4 mr-2" />
                        {format(new Date(shift.startTime), 'HH:mm')} - {format(new Date(shift.endTime), 'HH:mm')}
                      </div>
                      <div className="flex items-center text-gray-600">
                        <MapPin className="w-4 h-4 mr-2" />
                        {shift.location || 'Location not specified'}
                      </div>
                      <div className="text-gray-600 capitalize">
                        {shift.shiftType} Shift
                      </div>
                    </div>
                    
                    {shift.notes && (
                      <div className="mt-3 text-sm text-gray-600 bg-gray-100 p-2 rounded">
                        <strong>Notes:</strong> {shift.notes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-12">
                <Clock className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No shifts found</h3>
                <p className="text-gray-600">
                  No shifts were found for the selected date and district. Try adjusting your filters.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {error && (
          <Card className="mt-6 border-red-200">
            <CardContent className="p-6">
              <div className="flex items-center text-red-600">
                <AlertTriangle className="w-5 h-5 mr-2" />
                <span>Failed to load shift report data. Please try again.</span>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}