import { Switch, Route, Redirect } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import RoleDashboard from "@/pages/role-dashboard";
import ExceptionDashboard from "@/pages/exception-dashboard";
import FormsManagement from "@/pages/forms-management";
import PackageManagement from "@/pages/package-management";
import WorkflowAutomation from "@/pages/workflow-automation";
import KpiManagement from "@/pages/kpi-management";
import ProductivityDashboard from "@/pages/productivity-dashboard";
import EmailManagement from "@/pages/admin/email-management";
import EmailClient from "@/pages/email-client";
import RecruitmentDashboard from "@/pages/recruitment-dashboard";
import RecruitmentRequisitions from "@/pages/recruitment-requisitions";
import SalesLeadInbox from "@/pages/sales-lead-inbox";
import SalesDashboard from "@/pages/sales-dashboard";
import MarketingDashboard from "@/pages/marketing-dashboard";
import FinanceDashboard from "@/pages/finance-dashboard";
import AssessmentDashboard from "@/pages/assessment-dashboard";
import AssessmentDashboardUpgraded from "@/pages/assessment-dashboard-upgraded";
import CarePlanManagementUpgraded from "@/pages/care-plan-management-upgraded";
import ReportingDashboardUpgraded from "@/pages/reporting-dashboard-upgraded";
import EmailManagementUpgraded from "@/pages/email-management-upgraded";
import RecruitmentUpgraded from "@/pages/recruitment-upgraded";
import SchedulingUpgraded from "@/pages/scheduling-upgraded";
import HierarchicalAccountabilityDashboard from "@/pages/hierarchical-accountability-dashboard";
import FitForWork from "@/pages/fit-for-work";
import ClientManagement from "@/pages/client-management";
import StaffRostering from "@/pages/staff-rostering";
import StaffManagement from "@/pages/staff-management";
import AdvancedRostering from "@/pages/advanced-rostering";
import WorkflowSimulation from "@/pages/workflow-simulation";
import Suggestions from "@/pages/suggestions";
import Login from "@/pages/login";
import NotFound from "@/pages/not-found";
import FormsHub from "@/pages/forms-hub";
import ClientRegistrationForm from "@/pages/forms/client-registration";
import GeriatricAssessmentForm from "@/pages/forms/geriatric-assessment";
import CarePlanForm from "@/pages/forms/care-plan";
import IncidentReportForm from "@/pages/forms/incident-report";
import SuperAdminDashboard from "@/pages/dashboards/super-admin-dashboard";
import FranchiseOwnerDashboard from "@/pages/dashboards/franchise-owner-dashboard";
import DistrictManagerDashboard from "@/pages/dashboards/district-manager-dashboard";
import BranchManagerDashboard from "@/pages/dashboards/branch-manager-dashboard";
import SupportCoordinatorDashboard from "@/pages/dashboards/support-coordinator-dashboard";
import AdminDashboard from "@/pages/dashboards/admin-dashboard";
import NurseDashboard from "@/pages/dashboards/nurse-dashboard";
import CarerDashboard from "@/pages/dashboards/carer-dashboard";
import FamilyMemberDashboard from "@/pages/dashboards/family-member-dashboard";
import Messages from "@/pages/messages";
import EmergencyProtocol from "@/pages/emergency-protocol";
import ShiftHandover from "@/pages/shift-handover";
import DepartmentManagement from "@/pages/department-management";
import { AuthProvider } from "@/hooks/use-auth";

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  // Auto-login mode - no authentication required
  return <>{children}</>;
}

function Router() {
  return (
    <Switch>
      <Route path="/login">
        <Redirect to="/" />
      </Route>
      <Route path="/exceptions">
        <ProtectedRoute>
          <ExceptionDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/forms">
        <ProtectedRoute>
          <FormsManagement />
        </ProtectedRoute>
      </Route>
      <Route path="/packages">
        <ProtectedRoute>
          <PackageManagement />
        </ProtectedRoute>
      </Route>
      <Route path="/workflows">
        <ProtectedRoute>
          <WorkflowAutomation />
        </ProtectedRoute>
      </Route>
      <Route path="/kpis">
        <ProtectedRoute>
          <KpiManagement />
        </ProtectedRoute>
      </Route>
      <Route path="/productivity">
        <ProtectedRoute>
          <ProductivityDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/admin/emails">
        <ProtectedRoute>
          <EmailManagement />
        </ProtectedRoute>
      </Route>
      <Route path="/emails">
        <ProtectedRoute>
          <EmailClient />
        </ProtectedRoute>
      </Route>
      <Route path="/recruitment/requisitions">
        <ProtectedRoute>
          <RecruitmentRequisitions />
        </ProtectedRoute>
      </Route>
      <Route path="/recruitment">
        <ProtectedRoute>
          <RecruitmentDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/sales/leads">
        <ProtectedRoute>
          <SalesLeadInbox />
        </ProtectedRoute>
      </Route>
      <Route path="/sales">
        <ProtectedRoute>
          <SalesDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/marketing">
        <ProtectedRoute>
          <MarketingDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/finance">
        <ProtectedRoute>
          <FinanceDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/assessments">
        <ProtectedRoute>
          <AssessmentDashboardUpgraded />
        </ProtectedRoute>
      </Route>
      <Route path="/assessments/legacy">
        <ProtectedRoute>
          <AssessmentDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/care-plans">
        <ProtectedRoute>
          <CarePlanManagementUpgraded />
        </ProtectedRoute>
      </Route>
      <Route path="/reporting">
        <ProtectedRoute>
          <ReportingDashboardUpgraded />
        </ProtectedRoute>
      </Route>
      <Route path="/emails">
        <ProtectedRoute>
          <EmailManagementUpgraded />
        </ProtectedRoute>
      </Route>
      <Route path="/recruitment">
        <ProtectedRoute>
          <RecruitmentUpgraded />
        </ProtectedRoute>
      </Route>
      <Route path="/scheduling">
        <ProtectedRoute>
          <SchedulingUpgraded />
        </ProtectedRoute>
      </Route>
      <Route path="/accountability">
        <ProtectedRoute>
          <HierarchicalAccountabilityDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/fit-for-work">
        <ProtectedRoute>
          <FitForWork />
        </ProtectedRoute>
      </Route>
      <Route path="/client-management">
        <ProtectedRoute>
          <ClientManagement />
        </ProtectedRoute>
      </Route>
      <Route path="/staff-rostering">
        <ProtectedRoute>
          <StaffRostering />
        </ProtectedRoute>
      </Route>
      <Route path="/staff-management">
        <ProtectedRoute>
          <StaffManagement />
        </ProtectedRoute>
      </Route>
      <Route path="/department-management">
        <ProtectedRoute>
          <DepartmentManagement />
        </ProtectedRoute>
      </Route>
      <Route path="/advanced-rostering">
        <ProtectedRoute>
          <AdvancedRostering />
        </ProtectedRoute>
      </Route>
      <Route path="/workflow-simulation">
        <ProtectedRoute>
          <WorkflowSimulation />
        </ProtectedRoute>
      </Route>
      <Route path="/suggestions">
        <ProtectedRoute>
          <Suggestions />
        </ProtectedRoute>
      </Route>
      <Route path="/assessment">
        <ProtectedRoute>
          <AssessmentDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/assessment-upgraded">
        <ProtectedRoute>
          <AssessmentDashboardUpgraded />
        </ProtectedRoute>
      </Route>
      <Route path="/forms-hub">
        <ProtectedRoute>
          <FormsHub />
        </ProtectedRoute>
      </Route>
      <Route path="/forms/client-registration">
        <ProtectedRoute>
          <ClientRegistrationForm />
        </ProtectedRoute>
      </Route>
      <Route path="/forms/geriatric-assessment">
        <ProtectedRoute>
          <GeriatricAssessmentForm />
        </ProtectedRoute>
      </Route>
      <Route path="/forms/care-plan">
        <ProtectedRoute>
          <CarePlanForm />
        </ProtectedRoute>
      </Route>
      <Route path="/forms/incident-report">
        <ProtectedRoute>
          <IncidentReportForm />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboards/nurse">
        <ProtectedRoute>
          <NurseDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboards/carer">
        <ProtectedRoute>
          <CarerDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboards/super-admin">
        <ProtectedRoute>
          <SuperAdminDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboards/franchise-owner">
        <ProtectedRoute>
          <FranchiseOwnerDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboards/district-manager">
        <ProtectedRoute>
          <DistrictManagerDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboards/branch-manager">
        <ProtectedRoute>
          <BranchManagerDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboards/support-coordinator">
        <ProtectedRoute>
          <SupportCoordinatorDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboards/admin">
        <ProtectedRoute>
          <AdminDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/dashboards/family-member">
        <ProtectedRoute>
          <FamilyMemberDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/messages">
        <ProtectedRoute>
          <Messages />
        </ProtectedRoute>
      </Route>
      <Route path="/emergency-protocol">
        <ProtectedRoute>
          <EmergencyProtocol />
        </ProtectedRoute>
      </Route>
      <Route path="/shift-handover">
        <ProtectedRoute>
          <ShiftHandover />
        </ProtectedRoute>
      </Route>
      <Route path="/">
        <ProtectedRoute>
          <RoleDashboard />
        </ProtectedRoute>
      </Route>
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <TooltipProvider>
      <AuthProvider>
        <Toaster />
        <Router />
      </AuthProvider>
    </TooltipProvider>
  );
}

export default App;
