import { useState } from "react";
import { Link } from "wouter";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import MetricsCards from "@/components/dashboard/metrics-cards";
import ActivityFeed from "@/components/dashboard/activity-feed";
import AlertsPanel from "@/components/dashboard/alerts-panel";
import PendingApprovals from "@/components/dashboard/pending-approvals";
import QuickActions from "@/components/dashboard/quick-actions";
import ClientTable from "@/components/dashboard/client-table";
import NewClientModal from "@/components/modals/new-client-modal";
import { ProductivityDashboard } from "@/components/india-features/ProductivityDashboard";
import { ComplianceDashboard } from "@/components/compliance/ComplianceDashboard";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { RoleBasedComponent } from "@/components/role-based-component";

export default function Dashboard() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isClientModalOpen, setIsClientModalOpen] = useState(false);
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <Header 
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        onOpenClientModal={() => setIsClientModalOpen(true)}
      />
      
      <div className="flex h-screen pt-16">
        <Sidebar 
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />
        
        {/* Mobile overlay */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        <main className="flex-1 overflow-hidden">
          <div className="h-full overflow-y-auto p-6">
            {/* Role-Based Page Header */}
            <div className="mb-6">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-2xl font-bold text-foreground" data-testid="text-page-title">
                    {getDashboardTitle(user?.role?.code)}
                  </h2>
                  <p className="text-muted-foreground mt-1" data-testid="text-page-subtitle">
                    {getDashboardSubtitle(user)}
                  </p>
                  <div className="mt-2 flex items-center space-x-4">
                    <Link href="/exceptions" className="text-primary hover:underline text-sm">
                      View Exception Dashboard →
                    </Link>
                    <Badge className="bg-green-500">India-Optimized</Badge>
                    <Badge variant="outline">{user?.role?.name || 'Loading...'}</Badge>
                  </div>
                </div>
                <div className="mt-4 sm:mt-0 flex space-x-3">
                  {renderRoleBasedActions(user?.role?.code, setIsClientModalOpen)}
                </div>
              </div>
            </div>

            {/* Key Metrics Cards */}
            <MetricsCards />

            {/* Role-Based Dashboard Tabs */}
            <Tabs defaultValue="operations" className="mt-8">
              <TabsList className={`grid w-full ${getRoleBasedTabColumns(user?.role?.code)}`}>
                {getRoleBasedTabs(user?.role?.code).map(tab => (
                  <TabsTrigger key={tab.value} value={tab.value} data-testid={`tab-${tab.value}`}>
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>
              
              {getRoleBasedTabs(user?.role?.code).map(tab => (
                <TabsContent key={tab.value} value={tab.value} className="mt-6">
                  {renderTabContent(tab.value, user?.role?.code, setIsClientModalOpen)}
                </TabsContent>
              ))}
            </Tabs>
          </div>
        </main>
      </div>

      <NewClientModal 
        isOpen={isClientModalOpen}
        onClose={() => setIsClientModalOpen(false)}
      />
    </div>
  );
}

// Helper functions for role-based dashboard customization
function getDashboardTitle(roleCode: string) {
  switch (roleCode) {
    case 'super-admin':
      return 'System Administration Dashboard';
    case 'org-admin':
      return 'Organization Management Dashboard';
    case 'franchise-owner':
      return 'Franchise Operations Dashboard';
    case 'district-manager':
      return 'District Operations Dashboard';
    case 'branch-manager':
      return 'Branch Management Dashboard';
    case 'care-coordinator':
      return 'Care Coordination Dashboard';
    case 'caregiver':
      return 'Caregiver Workspace';
    case 'family-member':
      return 'Family Portal';
    default:
      return 'Dashboard';
  }
}

function getDashboardSubtitle(user: any) {
  if (!user) return 'Loading...';
  
  switch (user.role?.code) {
    case 'super-admin':
      return 'System-wide Operations & Analytics';
    case 'org-admin':
      return `${user.organizationName || 'Organization'} - Strategic Overview`;
    case 'franchise-owner':
      return `${user.franchiseName || 'Mumbai Region'} - Territory Management`;
    case 'district-manager':
      return `${user.districtName || 'Mumbai Central'} - District Overview`;
    case 'branch-manager':
      return `${user.branchName || 'Bandra Branch'} - Local Operations`;
    case 'care-coordinator':
      return `${user.branchName || 'Team'} - Care Management`;
    case 'caregiver':
      return 'Your Assignments & Schedule';
    case 'family-member':
      return 'Care Updates & Information';
    default:
      return 'Real-time Overview';
  }
}

function getRoleBasedTabs(roleCode: string) {
  const commonTabs = [
    { value: 'operations', label: 'Operations' }
  ];

  switch (roleCode) {
    case 'super-admin':
      return [
        { value: 'operations', label: 'System Overview' },
        { value: 'organizations', label: 'Organizations' },
        { value: 'analytics', label: 'Analytics' },
        { value: 'security', label: 'Security' }
      ];
    case 'org-admin':
      return [
        { value: 'operations', label: 'Operations' },
        { value: 'franchises', label: 'Franchises' },
        { value: 'performance', label: 'Performance' },
        { value: 'compliance', label: 'Compliance' }
      ];
    case 'franchise-owner':
      return [
        { value: 'operations', label: 'Operations' },
        { value: 'districts', label: 'Districts' },
        { value: 'financials', label: 'Financials' },
        { value: 'compliance', label: 'Compliance' }
      ];
    case 'district-manager':
      return [
        { value: 'operations', label: 'Operations' },
        { value: 'productivity', label: 'Productivity Suite' },
        { value: 'compliance', label: 'Compliance & ISO' }
      ];
    case 'branch-manager':
      return [
        { value: 'operations', label: 'Operations' },
        { value: 'staff', label: 'Staff Management' },
        { value: 'productivity', label: 'Productivity' }
      ];
    case 'care-coordinator':
      return [
        { value: 'operations', label: 'Care Plans' },
        { value: 'scheduling', label: 'Scheduling' },
        { value: 'assessments', label: 'Assessments' }
      ];
    case 'caregiver':
      return [
        { value: 'operations', label: 'My Schedule' },
        { value: 'clients', label: 'My Clients' },
        { value: 'training', label: 'Training' }
      ];
    case 'family-member':
      return [
        { value: 'operations', label: 'Care Overview' },
        { value: 'appointments', label: 'Appointments' },
        { value: 'billing', label: 'Billing' }
      ];
    default:
      return commonTabs;
  }
}

function getRoleBasedTabColumns(roleCode: string) {
  const tabCount = getRoleBasedTabs(roleCode).length;
  return `grid-cols-${Math.min(tabCount, 4)}`;
}

function renderRoleBasedActions(roleCode: string, setIsClientModalOpen: (open: boolean) => void) {
  switch (roleCode) {
    case 'super-admin':
      return (
        <>
          <button className="bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-blue-600 transition-colors">
            <i className="fas fa-plus mr-2"></i>New Organization
          </button>
          <button className="bg-secondary text-white px-4 py-2 rounded-md hover:bg-cyan-600 transition-colors">
            <i className="fas fa-cog mr-2"></i>System Config
          </button>
        </>
      );
    case 'franchise-owner':
      return (
        <>
          <button className="bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-blue-600 transition-colors">
            <i className="fas fa-building mr-2"></i>New Branch
          </button>
          <button className="bg-secondary text-white px-4 py-2 rounded-md hover:bg-cyan-600 transition-colors">
            <i className="fas fa-chart-line mr-2"></i>Territory Report
          </button>
        </>
      );
    case 'district-manager':
    case 'branch-manager':
    case 'care-coordinator':
      return (
        <>
          <button
            onClick={() => setIsClientModalOpen(true)}
            className="bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-blue-600 transition-colors"
            data-testid="button-new-client"
          >
            <i className="fas fa-plus mr-2"></i>New Client
          </button>
          <button className="bg-secondary text-white px-4 py-2 rounded-md hover:bg-cyan-600 transition-colors">
            <i className="fas fa-calendar-plus mr-2"></i>Schedule Visit
          </button>
        </>
      );
    case 'caregiver':
      return (
        <>
          <button className="bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-blue-600 transition-colors">
            <i className="fas fa-notes-medical mr-2"></i>Add Care Note
          </button>
          <button className="bg-secondary text-white px-4 py-2 rounded-md hover:bg-cyan-600 transition-colors">
            <i className="fas fa-clock mr-2"></i>Clock In/Out
          </button>
        </>
      );
    case 'family-member':
      return (
        <>
          <button className="bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-blue-600 transition-colors">
            <i className="fas fa-phone mr-2"></i>Contact Care Team
          </button>
          <button className="bg-secondary text-white px-4 py-2 rounded-md hover:bg-cyan-600 transition-colors">
            <i className="fas fa-calendar mr-2"></i>Book Appointment
          </button>
        </>
      );
    default:
      return null;
  }
}

function renderTabContent(tabValue: string, roleCode: string, setIsClientModalOpen: (open: boolean) => void) {
  if (tabValue === 'operations') {
    return (
      <div>
        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Recent Activity */}
          <div className="lg:col-span-2 space-y-6">
            <ActivityFeed />
          </div>

          {/* Right Column - Alerts & Actions */}
          <div className="space-y-6">
            <AlertsPanel />
            <PendingApprovals />
            <QuickActions onOpenClientModal={() => setIsClientModalOpen(true)} />
          </div>
        </div>

        {/* Role-specific content */}
        {(roleCode !== 'caregiver' && roleCode !== 'family-member') && <ClientTable />}
      </div>
    );
  }

  if (tabValue === 'productivity') {
    return <ProductivityDashboard />;
  }

  if (tabValue === 'compliance') {
    return <ComplianceDashboard />;
  }

  // Return placeholder content for other tabs
  return (
    <div className="p-8 text-center">
      <h3 className="text-lg font-semibold mb-2">
        {tabValue.charAt(0).toUpperCase() + tabValue.slice(1)} Management
      </h3>
      <p className="text-muted-foreground">
        Role-specific {tabValue} content will be displayed here based on your permissions.
      </p>
    </div>
  );
}
