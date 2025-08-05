import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/layout/header";
import MobileNav from "@/components/layout/mobile-nav";
import ListViewNavigation from "@/components/dashboard/list-view-navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar, Download, RefreshCw } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export default function ShiftReports() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { t } = useI18n();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedDistrict, setSelectedDistrict] = useState('all');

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

  // Fetch shift data
  const { data: shiftData = [], isLoading: isLoadingShifts } = useQuery<any[]>({
    queryKey: ["/api/shifts", { date: selectedDate, district: selectedDistrict }],
    enabled: isAuthenticated,
  });

  // Fetch districts for filter
  const { data: districts = [] } = useQuery<any[]>({
    queryKey: ["/api/districts"],
    enabled: isAuthenticated,
  });

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  // Transform shift data for list view
  const listItems = shiftData.map((shift: any) => ({
    id: shift.id,
    title: `${shift.caregiverName} - ${shift.clientName}`,
    subtitle: `${shift.shiftType} | ${shift.location}`,
    status: shift.status || 'scheduled',
    priority: shift.shiftType === 'Emergency' ? 'urgent' : shift.shiftType === 'Critical Care' ? 'high' : 'standard',
    date: shift.scheduledTime || shift.date,
    assignedTo: shift.caregiverName,
    type: 'shift',
    actions: ['view', 'edit']
  }));

  const handleItemClick = (item: any) => {
    setLocation(`/shifts/${item.id}`);
  };

  const handleCreateNew = () => {
    setLocation('/shifts/new');
  };

  const handleExportCSV = () => {
    // CSV export functionality
    toast({
      title: "Export Started",
      description: "Your shift report is being prepared for download...",
    });
  };

  const handleRefresh = () => {
    window.location.reload();
  };

  // Calculate summary statistics
  const shiftSummary = {
    totalScheduled: shiftData.length,
    completed: shiftData.filter(s => s.status === 'completed').length,
    missed: shiftData.filter(s => s.status === 'missed').length,
    cancelled: shiftData.filter(s => s.status === 'cancelled').length,
    inProgress: shiftData.filter(s => s.status === 'in_progress').length,
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Page Header with Controls */}
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-8 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{t('dailyShiftReports')}</h1>
            <p className="text-gray-600 mt-1">Monitor and manage daily shift allocations</p>
          </div>
          
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-500" />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="border border-gray-300 rounded-md px-3 py-2 text-sm"
                data-testid="input-select-date"
              />
            </div>
            
            <Select value={selectedDistrict} onValueChange={setSelectedDistrict}>
              <SelectTrigger className="w-48" data-testid="select-district">
                <SelectValue placeholder={t('selectDistrict')} />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">{t('allDistricts')}</SelectItem>
                {districts.map((district: any) => (
                  <SelectItem key={district.id} value={district.id}>
                    {district.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleRefresh} data-testid="button-refresh">
                <RefreshCw className="w-4 h-4 mr-2" />
                {t('refresh')}
              </Button>
              <Button onClick={handleExportCSV} data-testid="button-export-csv">
                <Download className="w-4 h-4 mr-2" />
                {t('exportCSV')}
              </Button>
            </div>
          </div>
        </div>

        {/* Shift Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-blue-600">{shiftSummary.totalScheduled}</div>
              <p className="text-sm text-gray-600">{t('totalScheduled')}</p>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-green-600">{shiftSummary.completed}</div>
              <p className="text-sm text-gray-600">{t('shiftCompleted')}</p>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-red-600">{shiftSummary.missed}</div>
              <p className="text-sm text-gray-600">{t('missed')}</p>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-orange-600">{shiftSummary.cancelled}</div>
              <p className="text-sm text-gray-600">{t('shiftCancelled')}</p>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="pt-6">
              <div className="text-2xl font-bold text-purple-600">{shiftSummary.inProgress}</div>
              <p className="text-sm text-gray-600">{t('inProgress')}</p>
            </CardContent>
          </Card>
        </div>

        {/* List View Navigation */}
        <ListViewNavigation
          title={t('shiftDetails')}
          items={listItems}
          viewType="shifts"
          onItemClick={handleItemClick}
          onCreateNew={handleCreateNew}
          isLoading={isLoadingShifts}
          showFilters={true}
          showSearch={true}
          columns={['title', 'status', 'priority', 'date', 'assignedTo']}
        />
      </main>

      <MobileNav />
    </div>
  );
}