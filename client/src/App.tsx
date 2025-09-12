import { lazy, Suspense } from 'react';
import { Switch, Route, Redirect } from "wouter";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/use-auth";
import { Skeleton } from "@/components/ui/skeleton";

// Lazy load all pages for better performance
const RoleDashboard = lazy(() => import("@/pages/role-dashboard"));
const ExceptionDashboard = lazy(() => import("@/pages/exception-dashboard"));
const FormsManagement = lazy(() => import("@/pages/forms-management"));
const PackageManagement = lazy(() => import("@/pages/package-management"));
const WorkflowAutomation = lazy(() => import("@/pages/workflow-automation"));
const KpiManagement = lazy(() => import("@/pages/kpi-management"));
const ProductivityDashboard = lazy(() => import("@/pages/productivity-dashboard"));
const EmailManagement = lazy(() => import("@/pages/admin/email-management"));
const EmailClient = lazy(() => import("@/pages/email-client"));
const RecruitmentDashboard = lazy(() => import("@/pages/recruitment-dashboard"));
const RecruitmentRequisitions = lazy(() => import("@/pages/recruitment-requisitions"));
const SalesLeadInbox = lazy(() => import("@/pages/sales-lead-inbox"));
const SalesDashboard = lazy(() => import("@/pages/sales-dashboard"));
const MarketingDashboard = lazy(() => import("@/pages/marketing-dashboard"));
const FinanceDashboard = lazy(() => import("@/pages/finance-dashboard"));
const AssessmentDashboard = lazy(() => import("@/pages/assessment-dashboard"));
const AssessmentDashboardUpgraded = lazy(() => import("@/pages/assessment-dashboard-upgraded"));
const CarePlanManagementUpgraded = lazy(() => import("@/pages/care-plan-management-upgraded"));
const ReportingDashboardUpgraded = lazy(() => import("@/pages/reporting-dashboard-upgraded"));
const EmailManagementUpgraded = lazy(() => import("@/pages/email-management-upgraded"));
const RecruitmentUpgraded = lazy(() => import("@/pages/recruitment-upgraded"));
const SchedulingUpgraded = lazy(() => import("@/pages/scheduling-upgraded"));
const HierarchicalAccountabilityDashboard = lazy(() => import("@/pages/hierarchical-accountability-dashboard"));
const FitForWork = lazy(() => import("@/pages/fit-for-work"));
const ClientManagement = lazy(() => import("@/pages/client-management"));
const StaffRostering = lazy(() => import("@/pages/staff-rostering"));
const StaffManagement = lazy(() => import("@/pages/staff-management"));
const AdvancedRostering = lazy(() => import("@/pages/advanced-rostering"));
const WorkflowSimulation = lazy(() => import("@/pages/workflow-simulation"));
const Suggestions = lazy(() => import("@/pages/suggestions"));
const Login = lazy(() => import("@/pages/login"));
const NotFound = lazy(() => import("@/pages/not-found"));
const FormsHub = lazy(() => import("@/pages/forms-hub"));
const ClientRegistrationForm = lazy(() => import("@/pages/forms/client-registration"));
const GeriatricAssessmentForm = lazy(() => import("@/pages/forms/geriatric-assessment"));
const CarePlanForm = lazy(() => import("@/pages/forms/care-plan"));
const IncidentReportForm = lazy(() => import("@/pages/forms/incident-report"));
const SuperAdminDashboard = lazy(() => import("@/pages/dashboards/super-admin-dashboard"));
const FranchiseOwnerDashboard = lazy(() => import("@/pages/dashboards/franchise-owner-dashboard"));
const DistrictManagerDashboard = lazy(() => import("@/pages/dashboards/district-manager-dashboard"));
const BranchManagerDashboard = lazy(() => import("@/pages/dashboards/branch-manager-dashboard"));
const SupportCoordinatorDashboard = lazy(() => import("@/pages/dashboards/support-coordinator-dashboard"));
const AdminDashboard = lazy(() => import("@/pages/dashboards/admin-dashboard"));
const NurseDashboard = lazy(() => import("@/pages/dashboards/nurse-dashboard"));
const CarerDashboard = lazy(() => import("@/pages/dashboards/carer-dashboard"));
const FamilyMemberDashboard = lazy(() => import("@/pages/dashboards/family-member-dashboard"));
const Messages = lazy(() => import("@/pages/messages"));
const EmergencyProtocol = lazy(() => import("@/pages/emergency-protocol"));
const ShiftHandover = lazy(() => import("@/pages/shift-handover"));
const DepartmentManagement = lazy(() => import("@/pages/department-management"));

// India-specific pages
const ComplianceManagement = lazy(() => import("@/pages/compliance-management"));
const GstManagement = lazy(() => import("@/pages/gst-management"));
const PaymentGateway = lazy(() => import("@/pages/payment-gateway"));
const IdentityVerification = lazy(() => import("@/pages/identity-verification"));
const HealthcareNetwork = lazy(() => import("@/pages/healthcare-network"));
const LogisticsManagement = lazy(() => import("@/pages/logistics-management"));
const CulturalPreferences = lazy(() => import("@/pages/cultural-preferences"));
const PricingPackages = lazy(() => import("@/pages/pricing-packages"));
const TrainingQuality = lazy(() => import("@/pages/training-quality"));
const CommunicationHub = lazy(() => import("@/pages/communication-hub"));
const InventoryManagement = lazy(() => import("@/pages/inventory-management"));
const BusinessIntelligence = lazy(() => import("@/pages/business-intelligence"));

// Survey System pages
const SurveyManagement = lazy(() => import("@/pages/surveys/survey-management"));
const SurveyBuilder = lazy(() => import("@/pages/surveys/survey-builder"));
const SurveyResponses = lazy(() => import("@/pages/surveys/survey-responses"));
const SurveyAnalytics = lazy(() => import("@/pages/surveys/survey-analytics"));
const SurveyDashboard = lazy(() => import("@/pages/surveys/survey-dashboard"));
const PublicSurvey = lazy(() => import("@/pages/surveys/public-survey"));

// Loading component for better UX
function PageLoader() {
  return (
    <div className="flex items-center justify-center min-h-screen p-8">
      <div className="w-full max-w-md space-y-4">
        <Skeleton className="h-12 w-3/4 mx-auto" />
        <Skeleton className="h-64 w-full" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-4 w-4/6" />
        </div>
      </div>
    </div>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  // Auto-login mode - no authentication required
  return (
    <Suspense fallback={<PageLoader />}>
      {children}
    </Suspense>
  );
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
      
      {/* India-specific Operations Routes */}
      <Route path="/compliance-management">
        <ProtectedRoute>
          <ComplianceManagement />
        </ProtectedRoute>
      </Route>
      <Route path="/gst-management">
        <ProtectedRoute>
          <GstManagement />
        </ProtectedRoute>
      </Route>
      <Route path="/payment-gateway">
        <ProtectedRoute>
          <PaymentGateway />
        </ProtectedRoute>
      </Route>
      <Route path="/identity-verification">
        <ProtectedRoute>
          <IdentityVerification />
        </ProtectedRoute>
      </Route>
      <Route path="/healthcare-network">
        <ProtectedRoute>
          <HealthcareNetwork />
        </ProtectedRoute>
      </Route>
      <Route path="/logistics-management">
        <ProtectedRoute>
          <LogisticsManagement />
        </ProtectedRoute>
      </Route>
      <Route path="/cultural-preferences">
        <ProtectedRoute>
          <CulturalPreferences />
        </ProtectedRoute>
      </Route>
      <Route path="/pricing-packages">
        <ProtectedRoute>
          <PricingPackages />
        </ProtectedRoute>
      </Route>
      <Route path="/training-quality">
        <ProtectedRoute>
          <TrainingQuality />
        </ProtectedRoute>
      </Route>
      <Route path="/communication-hub">
        <ProtectedRoute>
          <CommunicationHub />
        </ProtectedRoute>
      </Route>
      <Route path="/inventory-management">
        <ProtectedRoute>
          <InventoryManagement />
        </ProtectedRoute>
      </Route>
      <Route path="/business-intelligence">
        <ProtectedRoute>
          <BusinessIntelligence />
        </ProtectedRoute>
      </Route>

      {/* Survey System Routes */}
      <Route path="/surveys/dashboard">
        <ProtectedRoute>
          <SurveyDashboard />
        </ProtectedRoute>
      </Route>
      <Route path="/surveys/analytics/:instanceId?">
        <ProtectedRoute>
          <SurveyAnalytics />
        </ProtectedRoute>
      </Route>
      <Route path="/surveys/responses/:instanceId?">
        <ProtectedRoute>
          <SurveyResponses />
        </ProtectedRoute>
      </Route>
      <Route path="/surveys/create">
        <ProtectedRoute>
          <SurveyBuilder />
        </ProtectedRoute>
      </Route>
      <Route path="/surveys/edit/:templateId">
        <ProtectedRoute>
          <SurveyBuilder />
        </ProtectedRoute>
      </Route>
      <Route path="/surveys">
        <ProtectedRoute>
          <SurveyManagement />
        </ProtectedRoute>
      </Route>
      
      {/* Public Survey Access - No authentication required */}
      <Route path="/surveys/public/:token">
        <Suspense fallback={<PageLoader />}>
          <PublicSurvey />
        </Suspense>
      </Route>
      
      <Route path="/dashboard">
        <ProtectedRoute>
          <RoleDashboard />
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
