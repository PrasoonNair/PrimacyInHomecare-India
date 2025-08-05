import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { 
  Users, 
  FileText, 
  Calendar, 
  BarChart3, 
  Settings, 
  Phone, 
  Heart, 
  Home,
  Briefcase,
  DollarSign,
  UserCheck,
  ClipboardCheck,
  MapPin,
  Shield,
  Bell
} from "lucide-react";

interface QuickAction {
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  path: string;
  color: string;
  priority: 'high' | 'medium' | 'low';
}

interface RoleConfig {
  title: string;
  subtitle: string;
  primaryColor: string;
  quickActions: QuickAction[];
  recentItems: string[];
  notifications: number;
}

const roleConfigs: Record<string, RoleConfig> = {
  general_manager: {
    title: "General Manager Dashboard",
    subtitle: "Healthcare Operations Command Center",
    primaryColor: "bg-purple-500",
    quickActions: [
      {
        title: "Staff Management",
        description: "Manage team across all districts",
        icon: Users,
        path: "/staff-management",
        color: "bg-blue-500",
        priority: 'high'
      },
      {
        title: "District Overview",
        description: "Monitor all district operations",
        icon: MapPin,
        path: "/district-overview",
        color: "bg-green-500",
        priority: 'high'
      },
      {
        title: "Financial Reports",
        description: "Revenue and cost analysis",
        icon: BarChart3,
        path: "/financial-reports",
        color: "bg-indigo-500",
        priority: 'medium'
      },
      {
        title: "Create Referral",
        description: "New client referral entry",
        icon: FileText,
        path: "/referrals/new",
        color: "bg-orange-500",
        priority: 'high'
      },
      {
        title: "System Settings",
        description: "Platform configuration",
        icon: Settings,
        path: "/system-settings",
        color: "bg-gray-500",
        priority: 'low'
      },
      {
        title: "Analytics Dashboard",
        description: "Performance metrics",
        icon: BarChart3,
        path: "/analytics",
        color: "bg-teal-500",
        priority: 'medium'
      }
    ],
    recentItems: [
      "Mumbai District - 23 new referrals",
      "Staff allocation updated for Delhi",
      "Monthly performance report generated"
    ],
    notifications: 12
  },
  administrator: {
    title: "Administrator Dashboard",
    subtitle: "Regional Management Hub",
    primaryColor: "bg-blue-500",
    quickActions: [
      {
        title: "Team Management",
        description: "Manage district team members",
        icon: Users,
        path: "/team-management",
        color: "bg-blue-500",
        priority: 'high'
      },
      {
        title: "Referral Queue",
        description: "Process incoming referrals",
        icon: FileText,
        path: "/referrals",
        color: "bg-green-500",
        priority: 'high'
      },
      {
        title: "Schedule Management",
        description: "Coordinate care schedules",
        icon: Calendar,
        path: "/schedules",
        color: "bg-purple-500",
        priority: 'medium'
      },
      {
        title: "District Reports",
        description: "Regional performance metrics",
        icon: BarChart3,
        path: "/district-reports",
        color: "bg-indigo-500",
        priority: 'medium'
      },
      {
        title: "Resource Allocation",
        description: "Manage care resources",
        icon: Settings,
        path: "/resources",
        color: "bg-orange-500",
        priority: 'high'
      },
      {
        title: "Quality Assurance",
        description: "Monitor care quality",
        icon: Shield,
        path: "/quality",
        color: "bg-red-500",
        priority: 'medium'
      }
    ],
    recentItems: [
      "15 new referrals pending assignment",
      "Care team schedule updated",
      "Quality metrics report available"
    ],
    notifications: 8
  },
  implementor: {
    title: "Implementor Dashboard",
    subtitle: "Assessment & Implementation Workflow",
    primaryColor: "bg-green-500",
    quickActions: [
      {
        title: "New Assessment",
        description: "Conduct client assessment",
        icon: ClipboardCheck,
        path: "/assessments/new",
        color: "bg-green-500",
        priority: 'high'
      },
      {
        title: "Care Plan Creation",
        description: "Develop personalized care plans",
        icon: Heart,
        path: "/care-plans/new",
        color: "bg-red-500",
        priority: 'high'
      },
      {
        title: "Client Visits",
        description: "Schedule and manage visits",
        icon: Calendar,
        path: "/visits",
        color: "bg-blue-500",
        priority: 'high'
      },
      {
        title: "Assessment Reports",
        description: "Review completed assessments",
        icon: FileText,
        path: "/reports/assessments",
        color: "bg-purple-500",
        priority: 'medium'
      },
      {
        title: "Care Team Coordination",
        description: "Coordinate with care teams",
        icon: Users,
        path: "/coordination",
        color: "bg-orange-500",
        priority: 'medium'
      },
      {
        title: "Implementation Tracking",
        description: "Monitor care plan progress",
        icon: BarChart3,
        path: "/tracking",
        color: "bg-teal-500",
        priority: 'medium'
      }
    ],
    recentItems: [
      "3 assessments scheduled for today",
      "Care plan approved for Client #247",
      "Follow-up visit completed"
    ],
    notifications: 5
  },
  care_team_member: {
    title: "Care Team Dashboard",
    subtitle: "Direct Patient Care Interface",
    primaryColor: "bg-orange-500",
    quickActions: [
      {
        title: "Today's Schedule",
        description: "View scheduled visits",
        icon: Calendar,
        path: "/schedule/today",
        color: "bg-blue-500",
        priority: 'high'
      },
      {
        title: "Client Care Plans",
        description: "Access active care plans",
        icon: Heart,
        path: "/care-plans",
        color: "bg-red-500",
        priority: 'high'
      },
      {
        title: "Visit Documentation",
        description: "Record visit notes",
        icon: FileText,
        path: "/visits/document",
        color: "bg-green-500",
        priority: 'high'
      },
      {
        title: "Emergency Contacts",
        description: "Quick access to contacts",
        icon: Phone,
        path: "/emergency-contacts",
        color: "bg-red-600",
        priority: 'high'
      },
      {
        title: "Task Checklist",
        description: "Daily care tasks",
        icon: ClipboardCheck,
        path: "/tasks",
        color: "bg-purple-500",
        priority: 'medium'
      },
      {
        title: "GPS Navigation",
        description: "Navigate to client locations",
        icon: MapPin,
        path: "/navigation",
        color: "bg-teal-500",
        priority: 'medium'
      }
    ],
    recentItems: [
      "Morning medication administered",
      "Physical therapy session completed",
      "Family consultation scheduled"
    ],
    notifications: 3
  },
  client: {
    title: "Client Dashboard",
    subtitle: "Your Personal Care Portal",
    primaryColor: "bg-teal-500",
    quickActions: [
      {
        title: "My Care Plan",
        description: "View your personalized care plan",
        icon: Heart,
        path: "/my-care-plan",
        color: "bg-red-500",
        priority: 'high'
      },
      {
        title: "Upcoming Visits",
        description: "See scheduled care visits",
        icon: Calendar,
        path: "/my-schedule",
        color: "bg-blue-500",
        priority: 'high'
      },
      {
        title: "Health Records",
        description: "Access medical records",
        icon: FileText,
        path: "/health-records",
        color: "bg-green-500",
        priority: 'medium'
      },
      {
        title: "Contact Care Team",
        description: "Reach your care providers",
        icon: Phone,
        path: "/contact-team",
        color: "bg-orange-500",
        priority: 'high'
      },
      {
        title: "Family Access",
        description: "Share with family members",
        icon: Users,
        path: "/family-access",
        color: "bg-purple-500",
        priority: 'medium'
      },
      {
        title: "Feedback",
        description: "Rate your care experience",
        icon: BarChart3,
        path: "/feedback",
        color: "bg-indigo-500",
        priority: 'low'
      }
    ],
    recentItems: [
      "Care visit scheduled for tomorrow",
      "Medication reminder set",
      "Family member access granted"
    ],
    notifications: 2
  },
  family_member: {
    title: "Family Member Dashboard",
    subtitle: "Care Support & Coordination",
    primaryColor: "bg-pink-500",
    quickActions: [
      {
        title: "Care Overview",
        description: "Monitor loved one's care",
        icon: Heart,
        path: "/care-overview",
        color: "bg-red-500",
        priority: 'high'
      },
      {
        title: "Visit Schedule",
        description: "View care visit schedule",
        icon: Calendar,
        path: "/visit-schedule",
        color: "bg-blue-500",
        priority: 'high'
      },
      {
        title: "Care Updates",
        description: "Latest care notifications",
        icon: Bell,
        path: "/care-updates",
        color: "bg-green-500",
        priority: 'medium'
      },
      {
        title: "Contact Care Team",
        description: "Communicate with providers",
        icon: Phone,
        path: "/contact-team",
        color: "bg-orange-500",
        priority: 'medium'
      },
      {
        title: "Emergency Information",
        description: "Emergency contacts and plans",
        icon: Shield,
        path: "/emergency-info",
        color: "bg-red-600",
        priority: 'high'
      },
      {
        title: "Care History",
        description: "Review past care activities",
        icon: FileText,
        path: "/care-history",
        color: "bg-purple-500",
        priority: 'low'
      }
    ],
    recentItems: [
      "Care visit completed successfully",
      "Medication schedule updated",
      "Progress report available"
    ],
    notifications: 1
  },
  hr: {
    title: "HR Manager Dashboard",
    subtitle: "Human Resources Management",
    primaryColor: "bg-indigo-500",
    quickActions: [
      {
        title: "Staff Recruitment",
        description: "Hire new team members",
        icon: UserCheck,
        path: "/recruitment",
        color: "bg-blue-500",
        priority: 'high'
      },
      {
        title: "Employee Records",
        description: "Manage staff information",
        icon: Users,
        path: "/employee-records",
        color: "bg-green-500",
        priority: 'medium'
      },
      {
        title: "Training Programs",
        description: "Staff development initiatives",
        icon: ClipboardCheck,
        path: "/training",
        color: "bg-purple-500",
        priority: 'medium'
      },
      {
        title: "Performance Reviews",
        description: "Conduct staff evaluations",
        icon: BarChart3,
        path: "/performance",
        color: "bg-orange-500",
        priority: 'medium'
      },
      {
        title: "Payroll Management",
        description: "Process staff payments",
        icon: DollarSign,
        path: "/payroll",
        color: "bg-green-600",
        priority: 'high'
      },
      {
        title: "Compliance Tracking",
        description: "Monitor regulatory compliance",
        icon: Shield,
        path: "/compliance",
        color: "bg-red-500",
        priority: 'high'
      }
    ],
    recentItems: [
      "5 new applications received",
      "Training session scheduled",
      "Compliance audit completed"
    ],
    notifications: 7
  },
  finance: {
    title: "Finance Manager Dashboard",
    subtitle: "Financial Operations Center",
    primaryColor: "bg-red-500",
    quickActions: [
      {
        title: "Revenue Analysis",
        description: "Monitor financial performance",
        icon: BarChart3,
        path: "/revenue-analysis",
        color: "bg-green-500",
        priority: 'high'
      },
      {
        title: "Invoice Management",
        description: "Process client billing",
        icon: FileText,
        path: "/invoices",
        color: "bg-blue-500",
        priority: 'high'
      },
      {
        title: "Budget Planning",
        description: "Financial planning and budgets",
        icon: DollarSign,
        path: "/budget-planning",
        color: "bg-purple-500",
        priority: 'medium'
      },
      {
        title: "Expense Tracking",
        description: "Monitor operational costs",
        icon: Briefcase,
        path: "/expenses",
        color: "bg-orange-500",
        priority: 'medium'
      },
      {
        title: "Financial Reports",
        description: "Generate financial statements",
        icon: BarChart3,
        path: "/financial-reports",
        color: "bg-indigo-500",
        priority: 'medium'
      },
      {
        title: "Payment Processing",
        description: "Handle payments and transactions",
        icon: DollarSign,
        path: "/payments",
        color: "bg-teal-500",
        priority: 'high'
      }
    ],
    recentItems: [
      "Monthly revenue report generated",
      "Outstanding invoices: ₹2,45,000",
      "Budget variance analysis completed"
    ],
    notifications: 4
  }
};

export default function QuickAccessDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  
  const config = roleConfigs[user?.role] || roleConfigs.administrator;
  
  const handleActionClick = (path: string) => {
    setLocation(path);
  };

  const priorityOrder = { high: 1, medium: 2, low: 3 };
  const sortedActions = [...config.quickActions].sort((a, b) => 
    priorityOrder[a.priority] - priorityOrder[b.priority]
  );

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Section */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{config.title}</h1>
            <p className="text-gray-600 mt-1">{config.subtitle}</p>
          </div>
          <div className="flex items-center space-x-4">
            <Badge variant="outline" className="px-3 py-1">
              {user?.role?.replace('_', ' ').toUpperCase()}
            </Badge>
            {config.notifications > 0 && (
              <Badge variant="destructive" className="px-3 py-1">
                {config.notifications} notifications
              </Badge>
            )}
          </div>
        </div>

        {/* Quick Actions Grid */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {sortedActions.map((action, index) => {
              const IconComponent = action.icon;
              return (
                <Card 
                  key={index} 
                  className="hover:shadow-lg transition-shadow cursor-pointer"
                  onClick={() => handleActionClick(action.path)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className={`p-2 rounded-lg ${action.color} w-fit`}>
                        <IconComponent className="h-6 w-6 text-white" />
                      </div>
                      <Badge 
                        variant={action.priority === 'high' ? 'destructive' : 
                                action.priority === 'medium' ? 'secondary' : 'outline'}
                        className="text-xs"
                      >
                        {action.priority}
                      </Badge>
                    </div>
                    <CardTitle className="text-lg">{action.title}</CardTitle>
                    <CardDescription>{action.description}</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Button 
                      className="w-full" 
                      variant="outline"
                      data-testid={`action-${action.title.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      Access Now
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>

        {/* Recent Activity & Notifications */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Bell className="h-5 w-5 mr-2" />
                Recent Activity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {config.recentItems.map((item, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <span className="text-sm text-gray-700">{item}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <BarChart3 className="h-5 w-5 mr-2" />
                Quick Stats
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold text-blue-600">
                    {config.notifications}
                  </div>
                  <div className="text-sm text-gray-600">Pending</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-600">
                    {Math.floor(Math.random() * 50) + 10}
                  </div>
                  <div className="text-sm text-gray-600">Completed</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-orange-600">
                    {Math.floor(Math.random() * 20) + 5}
                  </div>
                  <div className="text-sm text-gray-600">In Progress</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-purple-600">
                    {Math.floor(Math.random() * 10) + 1}
                  </div>
                  <div className="text-sm text-gray-600">Priority</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick Navigation */}
        <Card>
          <CardHeader>
            <CardTitle>Quick Navigation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-2">
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setLocation('/role-tester')}
                data-testid="nav-role-tester"
              >
                Role Tester
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setLocation('/test-roles')}
                data-testid="nav-test-roles"
              >
                Testing Portal
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setLocation('/demo-super-admin')}
                data-testid="nav-super-admin"
              >
                Super Admin
              </Button>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setLocation('/credentials-filled')}
                data-testid="nav-credentials"
              >
                Credentials
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}