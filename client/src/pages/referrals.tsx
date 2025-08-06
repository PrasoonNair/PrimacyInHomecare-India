import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import RoleSpecificDashboard from "@/components/dashboard/role-specific-dashboard";
import ListViewNavigation from "@/components/dashboard/list-view-navigation";
import { useI18n } from "@/lib/i18n";

export default function Referrals() {
  const [, setLocation] = useLocation();
  const { t } = useI18n();

  const { data: referrals = [], isLoading: isLoadingReferrals } = useQuery<any[]>({
    queryKey: ["/api/referrals"],
  });

  // Transform referrals data for list view
  const listItems = referrals.map((referral: any) => ({
    id: referral.id,
    title: referral.clientName || `Referral #${referral.id}`,
    subtitle: referral.condition || referral.primaryCondition,
    status: referral.status || 'pending',
    priority: referral.priority || 'standard',
    date: referral.createdAt || new Date().toISOString(),
    assignedTo: referral.assignedTo,
    type: 'referral',
    actions: ['view', 'edit', 'delete']
  }));

  const handleItemClick = (item: any) => {
    setLocation(`/referrals/${item.id}`);
  };

  const handleCreateNew = () => {
    setLocation('/referrals/new');
  };

  return (
    <RoleSpecificDashboard
      role="referrals"
      title={t('referralManagement')}
      subtitle="Manage and track all referrals in the system"
      allowedRoles={['administrator', 'general_manager', 'implementor', 'hr']}
    >
      <ListViewNavigation
        title={t('referralManagement')}
        items={listItems}
        viewType="referrals"
        onItemClick={handleItemClick}
        onCreateNew={handleCreateNew}
        isLoading={isLoadingReferrals}
        showFilters={true}
        showSearch={true}
        columns={['title', 'status', 'priority', 'date', 'assignedTo']}
      />
    </RoleSpecificDashboard>
  );
}