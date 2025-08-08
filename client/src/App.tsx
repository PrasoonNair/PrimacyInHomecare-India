import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LanguageProvider } from "@/contexts/LanguageContext";
import NotFound from "@/pages/not-found";
import Dashboard from "@/pages/dashboard";
import Referrals from "@/pages/referrals";
import CareTeams from "@/pages/care-teams";
import Reports from "@/pages/reports";
import ShiftReports from "@/pages/shift-reports";
import ShiftCalendar from "@/pages/shift-calendar";
import CreateReferral from "@/pages/create-referral";
import CreateAssessment from "@/pages/create-assessment";
import AdminDashboard from "@/pages/admin-dashboard";
import AdminRoleAssignment from "@/pages/admin-role-assignment";
import GeneralManagerDashboard from "@/pages/general-manager-dashboard";
import AdministratorDashboard from "@/pages/administrator-dashboard";
import ImplementorDashboard from "@/pages/implementor-dashboard";
import CareTeamMemberDashboard from "@/pages/care-team-member-dashboard";
import ClientDashboard from "@/pages/client-dashboard";
import FamilyMemberDashboard from "@/pages/family-member-dashboard";
import WorkflowReferralManagement from "@/pages/workflow-referral-management";
import ImplementorAssessmentWorkflow from "@/pages/implementor-assessment-workflow";
import CareWorkerAllocation from "@/pages/care-worker-allocation";
import TaskManagement from "@/pages/task-management";
import AdminTestingPortal from "@/pages/admin-testing-portal";
import LoginPage from "@/pages/LoginPage";
import SuperAdminDemo from "@/pages/SuperAdminDemo";
import RoleTestingPortal from "@/pages/RoleTestingPortal";
import CredentialsPreFilled from "@/pages/CredentialsPreFilled";
import CredentialsDisplay from "@/components/auth/CredentialsDisplay";
import LoginSuccess from "@/pages/LoginSuccess";
import QuickDashboard from "@/pages/QuickDashboard";
import DirectLogin from "@/pages/DirectLogin";
import E2ETest from "@/pages/E2ETest";
import RoleDashboardTester from "@/pages/RoleDashboardTester";
import QuickAccessDashboard from "@/components/dashboard/QuickAccessDashboard";
import NewAssessment from "@/pages/implementor/NewAssessment";
import CarePlanCreation from "@/pages/implementor/CarePlanCreation";
import StaffManagement from "@/pages/general-manager/StaffManagement";
import TeamManagement from "@/pages/administrator/TeamManagement";
import TodaySchedule from "@/pages/care-team/TodaySchedule";
import CareTeamDashboard from "@/pages/care-team/CareTeamDashboard";
import MyCarePlan from "@/pages/client/MyCarePlan";
import HRDashboard from "@/components/hr/hr-dashboard";
import EnhancedHRDashboard from "@/pages/enhanced-hr-dashboard";
import HRMatrix from "@/pages/hr-matrix";
import DemoTourPage from "@/pages/demo-tour";
import QualityAssuranceDashboard from "@/pages/qa/QualityAssuranceDashboard";
import SystemDashboard from "@/pages/SystemDashboard";
import CarePackageSelection from "@/pages/implementor/CarePackageSelection";
import EnhancedGeneralManagerDashboard from "@/pages/enhanced-general-manager-dashboard";
import EnhancedAdministratorDashboard from "@/pages/enhanced-administrator-dashboard";
import EnhancedImplementorDashboard from "@/pages/enhanced-implementor-dashboard";
import JavaAppTester from "@/pages/JavaAppTester";

function Router() {

  return (
    <Switch>
      <Route path="/login" component={LoginPage} />
      <Route path="/login-success" component={LoginSuccess} />
      <Route path="/quick-dashboard" component={QuickDashboard} />
      <Route path="/quick-access" component={QuickAccessDashboard} />
      
      {/* Demo and Testing Routes - Available without authentication */}
      <Route path="/demo-tour" component={DemoTourPage} />
      <Route path="/super-admin-demo" component={SuperAdminDemo} />
      <Route path="/role-testing-portal" component={RoleTestingPortal} />
      <Route path="/credentials-prefilled" component={CredentialsPreFilled} />
      <Route path="/direct-login" component={DirectLogin} />
      <Route path="/e2e-test" component={E2ETest} />
      <Route path="/role-dashboard-tester" component={RoleDashboardTester} />
      <Route path="/java-app-tester" component={JavaAppTester} />
      
      {/* Default dashboard routing - no authentication required */}
      <>
          {/* Default dashboard routing - General Manager Dashboard */}
          <Route path="/" component={GeneralManagerDashboard} />
          
          <Route path="/referrals" component={Referrals} />
          <Route path="/referrals/new" component={CreateReferral} />
          <Route path="/assessments/new" component={CreateAssessment} />
          <Route path="/assessments/new/:referralId" component={CreateAssessment} />
          <Route path="/care-teams" component={CareTeams} />
          <Route path="/reports" component={Reports} />
          <Route path="/shift-reports" component={ShiftReports} />
          <Route path="/shift-calendar" component={ShiftCalendar} />
          <Route path="/workflow-referrals" component={WorkflowReferralManagement} />
          <Route path="/implementor-workflow" component={ImplementorAssessmentWorkflow} />
          <Route path="/care-worker-allocation" component={CareWorkerAllocation} />
          <Route path="/task-management" component={TaskManagement} />
          
          {/* Implementor Routes */}
          <Route path="/assessments/new" component={NewAssessment} />
          <Route path="/care-plans/new" component={CarePlanCreation} />
          <Route path="/care-package-selection" component={CarePackageSelection} />
          
          {/* General Manager Routes */}
          <Route path="/staff-management" component={StaffManagement} />
          
          {/* Administrator Routes */}
          <Route path="/team-management" component={TeamManagement} />
          <Route path="/quality-assurance" component={QualityAssuranceDashboard} />
          <Route path="/system-dashboard" component={SystemDashboard} />
          
          {/* Care Team Member Routes */}
          <Route path="/schedule/today" component={TodaySchedule} />
          <Route path="/care-team/dashboard" component={CareTeamDashboard} />
          
          {/* Client Routes */}
          <Route path="/my-care-plan" component={MyCarePlan} />
          
          {/* HR Routes */}
          <Route path="/hr-dashboard" component={HRDashboard} />
          <Route path="/hr-matrix" component={HRMatrix} />
          
          {/* Enhanced Role-specific dashboards */}
          <Route path="/enhanced-general-manager" component={EnhancedGeneralManagerDashboard} />
          <Route path="/enhanced-administrator" component={EnhancedAdministratorDashboard} />
          <Route path="/enhanced-implementor" component={EnhancedImplementorDashboard} />
          
          {/* Role-specific dashboards */}
          <Route path="/general-manager" component={GeneralManagerDashboard} />
          <Route path="/administrator" component={AdministratorDashboard} />
          <Route path="/implementor" component={ImplementorDashboard} />
          <Route path="/care-team-member" component={CareTeamMemberDashboard} />
          <Route path="/client" component={ClientDashboard} />
          <Route path="/family-member" component={FamilyMemberDashboard} />
          <Route path="/admin" component={AdminDashboard} />
          <Route path="/admin/assign-role" component={AdminRoleAssignment} />
          <Route path="/admin/testing" component={AdminTestingPortal} />
      </>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <TooltipProvider>
          <Toaster />
          <Router />
        </TooltipProvider>
      </LanguageProvider>
    </QueryClientProvider>
  );
}

export default App;
