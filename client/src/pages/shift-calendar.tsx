import RoleSpecificDashboard from "@/components/dashboard/role-specific-dashboard";
import ShiftCalendar from "@/components/calendar/shift-calendar";
import { useAuth } from "@/hooks/useAuth";
import { useI18n } from "@/lib/i18n";

export default function ShiftCalendarPage() {
  const { user } = useAuth();
  const { t } = useI18n();

  const userRole = user?.role as 'administrator' | 'implementor';

  return (
    <RoleSpecificDashboard
      role="shift-calendar"
      title="Shift Calendar"
      subtitle="Schedule and manage care shifts for clients and caregivers"
      allowedRoles={['administrator', 'implementor', 'general_manager']}
    >
      <ShiftCalendar userRole={userRole} />
    </RoleSpecificDashboard>
  );
}