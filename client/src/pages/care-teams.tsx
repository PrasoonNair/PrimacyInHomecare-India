import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import RoleSpecificDashboard from "@/components/dashboard/role-specific-dashboard";
import ListViewNavigation from "@/components/dashboard/list-view-navigation";
import { useI18n } from "@/lib/i18n";

export default function CareTeams() {
  const [, setLocation] = useLocation();
  const { t } = useI18n();

  // Fetch care team members
  const { data: careTeamMembers = [], isLoading: isLoadingMembers } = useQuery<any[]>({
    queryKey: ["/api/users", { role: "care_team_member" }],
  });

  // Transform care team data for list view
  const listItems = careTeamMembers.map((member: any) => ({
    id: member.id,
    title: `${member.firstName} ${member.lastName}` || member.name || `Member #${member.id}`,
    subtitle: `${member.role} - ${member.specialization || 'General Care'}`,
    status: member.status || 'active',
    priority: member.availability || 'available',
    date: member.joinedDate || member.createdAt || new Date().toISOString(),
    assignedTo: member.currentAssignments || member.district,
    type: 'care-team',
    actions: ['view', 'edit']
  }));

  const handleItemClick = (item: any) => {
    setLocation(`/care-teams/${item.id}`);
  };

  const handleCreateNew = () => {
    setLocation('/care-teams/new');
  };

  return (
    <RoleSpecificDashboard
      role="care-teams"
      title={t('careTeamManagement')}
      subtitle="Manage care team members and assignments"
      allowedRoles={['administrator', 'general_manager', 'hr']}
    >
      <ListViewNavigation
        title={t('careTeamManagement')}
        items={listItems}
        viewType="care-teams"
        onItemClick={handleItemClick}
        onCreateNew={handleCreateNew}
        isLoading={isLoadingMembers}
        showFilters={true}
        showSearch={true}
        columns={['title', 'status', 'date', 'assignedTo']}
      />
    </RoleSpecificDashboard>
  );
}