import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import Header from "@/components/layout/header";
import MobileNav from "@/components/layout/mobile-nav";
import ListViewNavigation from "@/components/dashboard/list-view-navigation";
import { useI18n } from "@/lib/i18n";

export default function CareTeams() {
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

  // Fetch care team members
  const { data: careTeamMembers = [], isLoading: isLoadingMembers } = useQuery<any[]>({
    queryKey: ["/api/users", { role: "care_team_member" }],
    enabled: isAuthenticated,
  });

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
      </div>
    );
  }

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
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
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
      </main>

      <MobileNav />
    </div>
  );
}