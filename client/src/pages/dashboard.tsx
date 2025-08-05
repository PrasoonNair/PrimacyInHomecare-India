import { useEffect } from "react";
import { useLocation } from "wouter";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import Header from "@/components/layout/header";
import MobileNav from "@/components/layout/mobile-nav";
import QuickStats from "@/components/dashboard/quick-stats";
import ReferralKanban from "@/components/dashboard/referral-kanban";
import AlertsNotifications from "@/components/dashboard/alerts-notifications";
import KPITracker from "@/components/dashboard/kpi-tracker";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { useI18n } from "@/lib/i18n";

export default function Dashboard() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { t } = useI18n();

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

  // Emergency reset function to clear stuck language
  const resetLanguage = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('preferred-language');
      window.location.reload();
    }
  };

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Quick Stats */}
        <QuickStats />

        {/* Language Reset Banner - Temporary for debugging */}
        <div className="bg-blue-50 border-l-4 border-blue-500 p-4 mb-4 rounded-r-lg">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-700">
                Language stuck? Click here to reset to English
              </p>
            </div>
            <button 
              onClick={resetLanguage}
              className="px-3 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600"
              data-testid="button-reset-language"
            >
              Reset Language
            </button>
          </div>
        </div>

        {/* Alert Banner */}
        <div className="bg-warning/10 border-l-4 border-warning p-4 mb-8 rounded-r-lg">
          <div className="flex items-center">
            <div className="material-icons text-warning mr-3">warning</div>
            <div>
              <p className="text-sm font-medium text-warning">
                {t("certificationAlert")}
              </p>
              <button 
                className="text-xs text-warning underline hover:no-underline mt-1"
                data-testid="link-certification-management"
              >
                {t("reviewCertifications")} →
              </button>
            </div>
          </div>
        </div>

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Referral Management - Takes up 2/3 of the width */}
          <div className="lg:col-span-2">
            <ReferralKanban />
          </div>

          {/* Alerts and Quick Actions - Takes up 1/3 of the width */}
          <div className="space-y-6">
            <AlertsNotifications />
          </div>
        </div>

        {/* KPI Tracker */}
        <div className="mt-8">
          <KPITracker />
        </div>
      </main>

      {/* Floating Action Button */}
      <div className="fixed bottom-6 right-6">
        <Button
          onClick={() => setLocation("/referrals/new")}
          size="lg"
          className="w-14 h-14 rounded-full shadow-material-3 bg-primary-500 hover:bg-primary-600 text-white"
          data-testid="button-quick-action"
          title={t("newReferral")}
        >
          <Plus className="w-6 h-6" />
        </Button>
      </div>

      {/* Mobile Bottom Navigation */}
      <MobileNav />
    </div>
  );
}
