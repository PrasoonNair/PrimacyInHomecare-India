import { useQuery } from "@tanstack/react-query";
import { cn } from "@/lib/utils";
import { apiRequest } from "@/lib/api";
import { Link } from "wouter";

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function Sidebar({ isOpen, onClose }: SidebarProps) {
  interface SidebarMetrics {
    activeClients?: number;
    todaysVisits?: number;
    pendingApprovals?: number;
  }
  
  const { data: metrics = {} } = useQuery<SidebarMetrics>({
    queryKey: ["/api/dashboard/metrics"],
    refetchInterval: 30000 // Refresh every 30 seconds
  });

  return (
    <aside 
      className={cn(
        "bg-card border-r border-border w-64 flex-shrink-0 transition-transform duration-300 fixed lg:relative z-40 h-full",
        isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}
      data-testid="sidebar"
    >
      <div className="p-4">
        {/* Role-based Quick Stats */}
        <div className="mb-6">
          <h3 className="text-sm font-medium text-muted-foreground mb-3">Today's Overview</h3>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Active Clients</span>
              <span className="font-medium text-primary" data-testid="stat-active-clients">
                {metrics?.activeClients || 0}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Scheduled Visits</span>
              <span className="font-medium text-secondary" data-testid="stat-scheduled-visits">
                {metrics?.todaysVisits || 0}
              </span>
            </div>
            <div className="flex justify-between text-sm">
              <span>Pending Approvals</span>
              <span className="font-medium text-accent" data-testid="stat-pending-approvals">
                {metrics?.pendingApprovals || 0}
              </span>
            </div>
          </div>
        </div>

        {/* Navigation Menu */}
        <nav className="space-y-2">
          <a 
            href="#dashboard" 
            className="flex items-center space-x-3 text-primary bg-primary/10 px-3 py-2 rounded-md font-medium"
            data-testid="nav-dashboard"
          >
            <i className="fas fa-chart-pie"></i>
            <span>Dashboard</span>
          </a>
          
          <Link 
            href="/client-management" 
            className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
            data-testid="nav-clients"
          >
            <i className="fas fa-users"></i>
            <span>Client Management</span>
          </Link>
          
          <Link 
            href="/forms-hub" 
            className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
            data-testid="nav-forms-hub"
          >
            <i className="fas fa-folder-open"></i>
            <span>Forms Hub</span>
          </Link>
          
          <Link 
            href="/staff-management" 
            className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
            data-testid="nav-staff-management"
          >
            <i className="fas fa-users-cog"></i>
            <span>Staff Management</span>
          </Link>
          
          <Link 
            href="/advanced-rostering" 
            className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
            data-testid="nav-advanced-rostering"
          >
            <i className="fas fa-calendar-check"></i>
            <span>Advanced Rostering</span>
          </Link>
          
          <Link 
            href="/workflow-simulation" 
            className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
            data-testid="nav-workflow-simulation"
          >
            <i className="fas fa-chart-line"></i>
            <span>Workflow Analysis</span>
          </Link>
          
          <Link 
            href="/suggestions" 
            className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
            data-testid="nav-suggestions"
          >
            <i className="fas fa-lightbulb"></i>
            <span>AI Suggestions</span>
          </Link>
          
          <Link 
            href="/assessment" 
            className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
            data-testid="nav-assessment"
          >
            <i className="fas fa-clipboard-check"></i>
            <span>Assessments</span>
          </Link>
          
          <Link 
            href="/assessment-upgraded" 
            className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
            data-testid="nav-assessment-upgraded"
          >
            <i className="fas fa-file-medical"></i>
            <span>Assessment Pro</span>
          </Link>
          
          <Link 
            href="/staff-rostering" 
            className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
            data-testid="nav-staff-rostering"
          >
            <i className="fas fa-user-nurse"></i>
            <span>Staff Rostering</span>
          </Link>
          
          <a 
            href="#assessments" 
            className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
            data-testid="nav-assessments"
          >
            <i className="fas fa-clipboard-check"></i>
            <span>Assessments</span>
          </a>
          
          <a 
            href="#care-plans" 
            className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
            data-testid="nav-care-plans"
          >
            <i className="fas fa-file-medical"></i>
            <span>Care Plans</span>
          </a>
          
          <a 
            href="#finance" 
            className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
            data-testid="nav-finance"
          >
            <i className="fas fa-rupee-sign"></i>
            <span>Finance & Billing</span>
          </a>
          
          <a 
            href="#compliance" 
            className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
            data-testid="nav-compliance"
          >
            <i className="fas fa-shield-alt"></i>
            <span>Compliance</span>
          </a>
          
          <a 
            href="#reports" 
            className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
            data-testid="nav-reports"
          >
            <i className="fas fa-chart-bar"></i>
            <span>Reports</span>
          </a>
          
          <Link 
            href="/emails" 
            className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
            data-testid="nav-email-client"
          >
            <i className="fas fa-envelope"></i>
            <span>Email</span>
          </Link>
          
          <Link 
            href="/admin/emails" 
            className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
            data-testid="nav-email-management"
          >
            <i className="fas fa-cog"></i>
            <span>Email Administration</span>
          </Link>

          <Link 
            href="/productivity" 
            className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
            data-testid="nav-productivity"
          >
            <i className="fas fa-chart-line"></i>
            <span>Productivity</span>
          </Link>

          <Link 
            href="/recruitment" 
            className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
            data-testid="nav-recruitment"
          >
            <i className="fas fa-user-plus"></i>
            <span>Recruitment</span>
          </Link>

          {/* Sales & Marketing */}
          <div className="pt-4 border-t border-border">
            <h4 className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wide">
              Sales & Marketing
            </h4>
            <Link 
              href="/sales" 
              className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
              data-testid="nav-sales-dashboard"
            >
              <i className="fas fa-chart-line"></i>
              <span>Sales Dashboard</span>
            </Link>
            <Link 
              href="/marketing" 
              className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
              data-testid="nav-marketing-dashboard"
            >
              <i className="fas fa-bullhorn"></i>
              <span>Marketing Dashboard</span>
            </Link>
            <Link 
              href="/sales/leads" 
              className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
              data-testid="nav-lead-inbox"
            >
              <i className="fas fa-inbox"></i>
              <span>Lead Inbox</span>
            </Link>
            <a 
              href="#opportunities" 
              className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
              data-testid="nav-opportunities"
            >
              <i className="fas fa-target"></i>
              <span>Opportunities</span>
            </a>
            <a 
              href="#campaigns" 
              className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
              data-testid="nav-campaigns"
            >
              <i className="fas fa-bullhorn"></i>
              <span>Campaigns</span>
            </a>
            <a 
              href="#accounts" 
              className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
              data-testid="nav-accounts"
            >
              <i className="fas fa-building"></i>
              <span>Accounts</span>
            </a>
          </div>

          {/* Finance Department */}
          <div className="pt-4 border-t border-border">
            <h4 className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wide">
              Finance Department
            </h4>
            <Link 
              href="/finance" 
              className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
              data-testid="nav-finance-dashboard"
            >
              <i className="fas fa-rupee-sign"></i>
              <span>Finance Dashboard</span>
            </Link>
            <a 
              href="#billing" 
              className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
              data-testid="nav-billing"
            >
              <i className="fas fa-file-invoice-dollar"></i>
              <span>Billing & Invoices</span>
            </a>
            <a 
              href="#payroll" 
              className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
              data-testid="nav-payroll"
            >
              <i className="fas fa-users-cog"></i>
              <span>Payroll Management</span>
            </a>
            <a 
              href="#compliance" 
              className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
              data-testid="nav-compliance"
            >
              <i className="fas fa-clipboard-check"></i>
              <span>Indian Compliance</span>
            </a>
            <a 
              href="#reconciliation" 
              className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
              data-testid="nav-reconciliation"
            >
              <i className="fas fa-balance-scale"></i>
              <span>Payment Reconciliation</span>
            </a>
          </div>

          {/* Assessment Department */}
          <div className="pt-4 border-t border-border">
            <h4 className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wide">
              Assessment Department
            </h4>
            <Link 
              href="/assessments" 
              className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
              data-testid="nav-assessments"
            >
              <i className="fas fa-clipboard-list"></i>
              <span>Client Assessments</span>
            </Link>
            <a 
              href="#care-notes" 
              className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
              data-testid="nav-care-notes"
            >
              <i className="fas fa-notes-medical"></i>
              <span>Care Notes</span>
            </a>
            <a 
              href="#care-plans" 
              className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
              data-testid="nav-care-plans"
            >
              <i className="fas fa-user-md"></i>
              <span>Care Plans</span>
            </a>
            <a 
              href="#risk-assessments" 
              className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
              data-testid="nav-risk-assessments"
            >
              <i className="fas fa-exclamation-triangle"></i>
              <span>Risk Assessments</span>
            </a>
            <Link 
              href="/accountability" 
              className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
              data-testid="nav-hierarchical-accountability"
            >
              <i className="fas fa-sitemap"></i>
              <span>Hierarchical Accountability</span>
            </Link>
            <Link 
              href="/fit-for-work" 
              className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
              data-testid="nav-fit-for-work"
            >
              <i className="fas fa-user-shield"></i>
              <span>Fit for Work</span>
            </Link>
          </div>

          {/* Territory Management */}
          <div className="pt-4 border-t border-border">
            <h4 className="text-xs font-medium text-muted-foreground mb-2 uppercase tracking-wide">
              Territory
            </h4>
            <a 
              href="#territory" 
              className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
              data-testid="nav-territory"
            >
              <i className="fas fa-map-marked-alt"></i>
              <span>Territory Management</span>
            </a>
            <a 
              href="#branches" 
              className="flex items-center space-x-3 text-muted-foreground hover:text-foreground hover:bg-muted px-3 py-2 rounded-md transition-colors"
              data-testid="nav-branches"
            >
              <i className="fas fa-building"></i>
              <span>Branch Operations</span>
            </a>
          </div>
        </nav>
      </div>
    </aside>
  );
}
