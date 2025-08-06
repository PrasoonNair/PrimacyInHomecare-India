import { useLocation } from "wouter";
import RoleSpecificDashboard from "@/components/dashboard/role-specific-dashboard";
import ListViewNavigation from "@/components/dashboard/list-view-navigation";
import { useI18n } from "@/lib/i18n";

export default function Reports() {
  const [, setLocation] = useLocation();
  const { t } = useI18n();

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
    <RoleSpecificDashboard
      role="reports"
      title={t('reports')}
      subtitle="Generate and view system reports"
      allowedRoles={['administrator', 'general_manager', 'hr']}
    >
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
    </RoleSpecificDashboard>
  );
}