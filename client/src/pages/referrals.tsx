import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import Header from "@/components/layout/header";
import MobileNav from "@/components/layout/mobile-nav";
import ListViewNavigation from "@/components/dashboard/list-view-navigation";
import { useI18n } from "@/lib/i18n";

export default function Referrals() {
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

  const { data: referrals = [], isLoading: isLoadingReferrals } = useQuery<any[]>({
    queryKey: ["/api/referrals"],
    enabled: isAuthenticated,
  });

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
      </div>
    );
  }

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
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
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
      </main>

      <MobileNav />
    </div>
  );
}