import { useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import Header from "@/components/layout/header";
import MobileNav from "@/components/layout/mobile-nav";
import ListViewNavigation from "@/components/dashboard/list-view-navigation";
import { useI18n } from "@/lib/i18n";

export default function Reports() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { t } = useI18n();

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
      reports: [
        { id: "1", name: "Daily Shift Completion Report", frequency: "Daily", status: "Ready", lastGenerated: "2025-01-05" },
        { id: "2", name: "Weekly Referral Summary", frequency: "Weekly", status: "Ready", lastGenerated: "2025-01-04" },
        { id: "3", name: "Monthly Care Quality Report", frequency: "Monthly", status: "Generating", lastGenerated: "2024-12-31" },
        { id: "4", name: "Staff Attendance Summary", frequency: "Weekly", status: "Ready", lastGenerated: "2025-01-05" },
      ]
    },
    {
      title: "Financial Reports",
      reports: [
        { id: "5", name: "GST Compliance Report", frequency: "Monthly", status: "Ready", lastGenerated: "2025-01-01" },
        { id: "6", name: "Revenue Collection Summary", frequency: "Weekly", status: "Ready", lastGenerated: "2025-01-05" },
        { id: "7", name: "Outstanding Invoices", frequency: "Daily", status: "Ready", lastGenerated: "2025-01-05" },
        { id: "8", name: "Payroll Summary", frequency: "Monthly", status: "Processing", lastGenerated: "2024-12-31" },
      ]
    },
    {
      title: "Compliance Reports",
      reports: [
        { id: "9", name: "Certification Expiry Report", frequency: "Weekly", status: "Ready", lastGenerated: "2025-01-05" },
        { id: "10", name: "Training Compliance Summary", frequency: "Monthly", status: "Ready", lastGenerated: "2025-01-01" },
        { id: "11", name: "SLA Performance Report", frequency: "Weekly", status: "Ready", lastGenerated: "2025-01-05" },
        { id: "12", name: "Audit Trail Report", frequency: "On-demand", status: "Ready", lastGenerated: "2025-01-04" },
      ]
    }
  ];

  // Flatten all reports for list view
  const allReports = reportCategories.flatMap(category => 
    category.reports.map(report => ({
      id: report.id,
      title: report.name,
      subtitle: `${category.title} - ${report.frequency}`,
      status: report.status,
      priority: report.frequency === 'Daily' ? 'high' : report.frequency === 'Weekly' ? 'medium' : 'low',
      date: report.lastGenerated,
      assignedTo: report.frequency,
      type: 'report',
      actions: ['view', 'download', 'schedule']
    }))
  );

  const handleItemClick = (item: any) => {
    setLocation(`/reports/${item.id}`);
  };

  const handleCreateNew = () => {
    setLocation('/reports/custom');
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <ListViewNavigation
          title={t('reports')}
          items={allReports}
          viewType="reports"
          onItemClick={handleItemClick}
          onCreateNew={handleCreateNew}
          isLoading={false}
          showFilters={true}
          showSearch={true}
          columns={['title', 'status', 'priority', 'date', 'assignedTo']}
        />
      </main>

      <MobileNav />
    </div>
  );
}