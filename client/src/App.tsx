import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useAuth } from "@/hooks/useAuth";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { EnhancedErrorBoundary } from "@/components/ui/enhanced-error-boundary";
import { FullPageLoader } from "@/components/ui/loading-spinner";
import NotFound from "@/pages/not-found";
import Landing from "@/pages/landing";
import Dashboard from "@/pages/dashboard";
import Referrals from "@/pages/referrals";
import CareTeams from "@/pages/care-teams";
import Reports from "@/pages/reports";
import ShiftReports from "@/pages/shift-reports";
import ShiftCalendar from "@/pages/shift-calendar";
import AdminShiftCalendar from "@/pages/AdminShiftCalendar";
import CareTeamShiftCalendar from "@/pages/CareTeamShiftCalendar";
import ClientShiftCalendar from "@/pages/ClientShiftCalendar";
import FamilyShiftCalendar from "@/pages/FamilyShiftCalendar";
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
import LoginGuide from "@/pages/LoginGuide";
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
import CarePlanManagementPage from "@/pages/care-plan-management";
import VisitManagementPage from "@/pages/visit-management";
import AssessmentFormsPage from "@/pages/assessment-forms";
import BillingInvoicingPage from "@/pages/billing-invoicing";
import DocumentManagementPage from "@/pages/document-management";
import CommunicationFeaturesPage from "@/pages/communication-features";
import ComplianceQAPage from "@/pages/compliance-qa";
import MobileFeaturesPage from "@/pages/mobile-features";
import IntegrationCapabilitiesPage from "@/pages/integration-capabilities";
import EmergencyManagementPage from "@/pages/emergency-management";
import ClientManagement from "@/pages/client-management";
import HRHiringWorkflow from "@/pages/hr-hiring-workflow";
import CareersPage from "@/pages/careers";
import SalaryManagement from "@/pages/SalaryManagement";
import UserFriendlyDashboard from "@/components/dashboard/UserFriendlyDashboard";
import UserFriendlyOverview from "@/pages/UserFriendlyOverview";
import ProductivityDashboard from "@/pages/ProductivityDashboard";
import LandingPage from "@/pages/LandingPage";
import AppShowcase from "@/pages/AppShowcase";
import IndiaCompliance from "@/pages/IndiaCompliance";
import RoleSelector from "@/components/auth/role-login-selector";

function Router() {
  const { isAuthenticated, isLoading, user } = useAuth();

  return (
    <Switch>
      <Route path="/login" component={LoginPage} />
      <Route path="/login-guide" component={LoginGuide} />
      <Route path="/login-success" component={LoginSuccess} />
      <Route path="/quick-dashboard" component={QuickDashboard} />
      <Route path="/quick-access" component={QuickAccessDashboard} />
      
      {/* Demo and Testing Routes - Available without authentication */}
      <Route path="/demo-tour" component={DemoTourPage} />
      <Route path="/super-admin-demo" component={SuperAdminDemo} />
      <Route path="/role-testing-portal" component={RoleTestingPortal} />
      <Route path="/role-information" component={CredentialsPreFilled} />
      <Route path="/direct-login" component={DirectLogin} />
      <Route path="/e2e-test" component={E2ETest} />
      <Route path="/role-dashboard-tester" component={RoleDashboardTester} />
      
      {/* Public Routes - Available without authentication */}
      <Route path="/careers" component={CareersPage} />
      <Route path="/role-selection" component={RoleSelector} />
      
      {/* Show loading state while authentication is being checked */}
      {isLoading ? (
        <Route path="/" component={() => <FullPageLoader message="Loading your dashboard..." />} />
      ) : !isAuthenticated ? (
        <>
          <Route path="/" component={LandingPage} />
          <Route path="/landing" component={Landing} />
        </>
      ) : (
        <>
          {/* Role-based dashboard routing */}
          <Route path="/" component={() => {
            // Check if quick access is requested
            const urlParams = new URLSearchParams(window.location.search);
            const quickAccess = urlParams.get('quick');
            if (quickAccess === 'true') {
              return <QuickAccessDashboard />;
            }
            
            // Ensure user and role exist before routing
            if (!user || !user.role) {
              return <QuickAccessDashboard />;
            }
            
            switch (user.role) {
              case 'general_manager':
                return <GeneralManagerDashboard />;
              case 'administrator':
                return <AdministratorDashboard />;
              case 'implementor':
                return <ImplementorDashboard />;
              case 'care_team_member':
                return <CareTeamMemberDashboard />;
              case 'client':
                return <ClientDashboard />;
              case 'family_member':
                return <FamilyMemberDashboard />;
              case 'hr':
                return <EnhancedHRDashboard />; // Use enhanced HR dashboard matching GM style
              case 'finance':
                return <AdministratorDashboard />; // Finance uses admin dashboard
              default:
                return <QuickAccessDashboard />;
            }
          }} />
          
          <Route path="/referrals" component={Referrals} />
          <Route path="/referrals/new" component={CreateReferral} />
          <Route path="/assessments/new" component={CreateAssessment} />
          <Route path="/assessments/new/:referralId" component={CreateAssessment} />
          <Route path="/care-teams" component={CareTeams} />
          <Route path="/reports" component={Reports} />
          <Route path="/shift-reports" component={ShiftReports} />
          <Route path="/shift-calendar" component={ShiftCalendar} />
        <Route path="/shift-management" component={AdminShiftCalendar} />
        <Route path="/shifts" component={AdminShiftCalendar} />
        <Route path="/admin-shifts" component={AdminShiftCalendar} />
        <Route path="/care-team-shifts" component={CareTeamShiftCalendar} />
        <Route path="/client-shifts" component={ClientShiftCalendar} />
        <Route path="/family-shifts" component={FamilyShiftCalendar} />
          <Route path="/workflow-referrals" component={WorkflowReferralManagement} />
          <Route path="/implementor-workflow" component={ImplementorAssessmentWorkflow} />
          <Route path="/care-worker-allocation" component={CareWorkerAllocation} />
          <Route path="/task-management" component={TaskManagement} />
          
          {/* Implementor Routes */}
          <Route path="/new-assessment" component={NewAssessment} />
          <Route path="/care-plans/new" component={CarePlanCreation} />
          <Route path="/care-plans" component={CarePlanManagementPage} />
          <Route path="/visit-management" component={VisitManagementPage} />
          <Route path="/assessment-forms" component={AssessmentFormsPage} />
          <Route path="/billing-invoicing" component={BillingInvoicingPage} />
          <Route path="/document-management" component={DocumentManagementPage} />
          <Route path="/communication-features" component={CommunicationFeaturesPage} />
          <Route path="/compliance-qa" component={ComplianceQAPage} />
          <Route path="/india-compliance" component={IndiaCompliance} />
          <Route path="/mobile-features" component={MobileFeaturesPage} />
          <Route path="/integration-capabilities" component={IntegrationCapabilitiesPage} />
          <Route path="/emergency-management" component={EmergencyManagementPage} />
          <Route path="/care-package-selection" component={CarePackageSelection} />
          <Route path="/client-management" component={ClientManagement} />
          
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
          <Route path="/hr-hiring-workflow" component={HRHiringWorkflow} />
          <Route path="/salary-management" component={SalaryManagement} />
          
          {/* User-Friendly Dashboard Routes */}
          <Route path="/user-friendly-dashboard" component={UserFriendlyDashboard} />
          <Route path="/user-friendly-overview" component={UserFriendlyOverview} />
          <Route path="/app-overview" component={UserFriendlyOverview} />
          <Route path="/app-dashboard" component={UserFriendlyDashboard} />
          <Route path="/productivity-dashboard" component={ProductivityDashboard} />
          <Route path="/productivity-center" component={ProductivityDashboard} />
          <Route path="/app-showcase" component={AppShowcase} />
          <Route path="/app-website" component={AppShowcase} />
          <Route path="/mobile-app" component={AppShowcase} />
          
          {/* Enhanced Role-specific dashboards */}
          <Route path="/enhanced-general-manager" component={EnhancedGeneralManagerDashboard} />
          <Route path="/enhanced-administrator" component={EnhancedAdministratorDashboard} />
          <Route path="/enhanced-implementor" component={EnhancedImplementorDashboard} />
          
          {/* Missing Feature Routes */}
          <Route path="/settings" component={SystemDashboard} />
          <Route path="/performance" component={QualityAssuranceDashboard} />
          <Route path="/notifications" component={SystemDashboard} />
          <Route path="/documents" component={SystemDashboard} />
          <Route path="/analytics" component={Reports} />
          <Route path="/progress-notes" component={Reports} />
          <Route path="/visit-documentation" component={Reports} />
          <Route path="/assessment-queue" component={CreateAssessment} />
          <Route path="/client-insights" component={Reports} />
          <Route path="/staff-allocation" component={StaffManagement} />
          <Route path="/operations-center" component={SystemDashboard} />
          <Route path="/emotion-tracking" component={ClientDashboard} />
          
          {/* Additional route aliases for GlobalSearch compatibility */}
          <Route path="/training" component={DocumentManagementPage} />
          <Route path="/feedback" component={QualityAssuranceDashboard} />
          <Route path="/forecasting" component={Reports} />
          <Route path="/districts" component={StaffManagement} />
          <Route path="/language" component={SystemDashboard} />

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
      )}
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <EnhancedErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <LanguageProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </LanguageProvider>
      </QueryClientProvider>
    </EnhancedErrorBoundary>
  );
}

export default App;
