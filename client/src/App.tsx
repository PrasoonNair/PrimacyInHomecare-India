import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import Referrals from "@/pages/referrals";
import CareTeams from "@/pages/care-teams";
import Reports from "@/pages/reports";
import ShiftReports from "@/pages/shift-reports";
import CreateReferral from "@/pages/create-referral";
import CreateAssessment from "@/pages/create-assessment";
import AdminDashboard from "@/pages/admin-dashboard";
import AdminRoleAssignment from "@/pages/admin-role-assignment";
import GeneralManagerDashboard from "@/pages/general-manager-dashboard";

function Router() {
  const { isAuthenticated, isLoading, user } = useAuth();

  return (
    <Switch>
      {isLoading || !isAuthenticated ? (
        <Route path="/" component={Landing} />
      ) : (
        <>
          {/* Role-based dashboard routing */}
          <Route path="/" component={() => {
            if (user?.role === 'general_manager') {
              return <GeneralManagerDashboard />;
            } else if (['administrator'].includes(user?.role || '')) {
              return <AdminDashboard />;
            } else if (user?.role === 'implementor') {
              return <CareTeams />;
            } else {
              return <Dashboard />;
            }
          }} />
          
          <Route path="/referrals" component={Referrals} />
          <Route path="/referrals/new" component={CreateReferral} />
          <Route path="/assessments/new" component={CreateAssessment} />
          <Route path="/assessments/new/:referralId" component={CreateAssessment} />
          <Route path="/care-teams" component={CareTeams} />
          <Route path="/reports" component={Reports} />
          <Route path="/shift-reports" component={ShiftReports} />
          
          {/* Role-specific dashboards */}
          <Route path="/general-manager" component={GeneralManagerDashboard} />
          <Route path="/admin" component={AdminDashboard} />
          <Route path="/admin/assign-role" component={AdminRoleAssignment} />
        </>
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Router />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
