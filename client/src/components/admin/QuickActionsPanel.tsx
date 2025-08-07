import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  UserPlus, 
  Users, 
  Calendar, 
  FileText, 
  ClipboardList,
  Activity,
  Settings,
  TrendingUp,
  AlertTriangle,
  Clock
} from "lucide-react";
import { useLocation } from "wouter";

interface QuickAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  action: () => void;
  color: string;
  description: string;
}

interface QuickActionsPanelProps {
  role: string;
}

export function QuickActionsPanel({ role }: QuickActionsPanelProps) {
  const [, setLocation] = useLocation();

  const getQuickActions = (): QuickAction[] => {
    switch (role) {
      case 'general_manager':
        return [
          {
            id: 'view-kpis',
            label: 'KPI Dashboard',
            icon: <TrendingUp className="h-5 w-5" />,
            action: () => setLocation('/kpi-dashboard'),
            color: 'bg-blue-500',
            description: 'Monitor key performance indicators'
          },
          {
            id: 'staff-management',
            label: 'Manage Staff',
            icon: <Users className="h-5 w-5" />,
            action: () => setLocation('/staff-management'),
            color: 'bg-green-500',
            description: 'View and manage all staff members'
          },
          {
            id: 'resource-forecast',
            label: 'Resource Forecast',
            icon: <Activity className="h-5 w-5" />,
            action: () => setLocation('/resource-forecast'),
            color: 'bg-purple-500',
            description: 'Forecast staffing needs'
          },
          {
            id: 'alerts',
            label: 'Critical Alerts',
            icon: <AlertTriangle className="h-5 w-5" />,
            action: () => setLocation('/alerts'),
            color: 'bg-red-500',
            description: 'View high priority issues'
          }
        ];

      case 'administrator':
        return [
          {
            id: 'new-referral',
            label: 'New Referral',
            icon: <UserPlus className="h-5 w-5" />,
            action: () => setLocation('/referrals/new'),
            color: 'bg-blue-500',
            description: 'Create a new client referral'
          },
          {
            id: 'team-schedules',
            label: 'Team Schedules',
            icon: <Calendar className="h-5 w-5" />,
            action: () => setLocation('/shift-calendar'),
            color: 'bg-green-500',
            description: 'Manage care team schedules'
          },
          {
            id: 'workflow',
            label: 'Workflow Manager',
            icon: <ClipboardList className="h-5 w-5" />,
            action: () => setLocation('/workflow-referrals'),
            color: 'bg-purple-500',
            description: 'Track referral workflows'
          },
          {
            id: 'reports',
            label: 'Generate Reports',
            icon: <FileText className="h-5 w-5" />,
            action: () => setLocation('/reports'),
            color: 'bg-orange-500',
            description: 'Create operational reports'
          }
        ];

      case 'implementor':
        return [
          {
            id: 'new-assessment',
            label: 'New Assessment',
            icon: <ClipboardList className="h-5 w-5" />,
            action: () => setLocation('/assessments/new'),
            color: 'bg-blue-500',
            description: 'Conduct geriatric assessment'
          },
          {
            id: 'care-plans',
            label: 'Create Care Plan',
            icon: <FileText className="h-5 w-5" />,
            action: () => setLocation('/care-plans/new'),
            color: 'bg-green-500',
            description: 'Develop personalized care plans'
          },
          {
            id: 'pending-assessments',
            label: 'Pending Tasks',
            icon: <Clock className="h-5 w-5" />,
            action: () => setLocation('/implementor-workflow'),
            color: 'bg-orange-500',
            description: 'View assigned assessments'
          },
          {
            id: 'client-history',
            label: 'Client Records',
            icon: <Users className="h-5 w-5" />,
            action: () => setLocation('/clients'),
            color: 'bg-purple-500',
            description: 'Access client histories'
          }
        ];

      case 'care_team_member':
        return [
          {
            id: 'today-schedule',
            label: "Today's Schedule",
            icon: <Calendar className="h-5 w-5" />,
            action: () => setLocation('/care-team/dashboard'),
            color: 'bg-blue-500',
            description: 'View your daily visits'
          },
          {
            id: 'start-visit',
            label: 'Start Visit',
            icon: <Activity className="h-5 w-5" />,
            action: () => setLocation('/care-team/dashboard?tab=schedule'),
            color: 'bg-green-500',
            description: 'Begin client visit documentation'
          },
          {
            id: 'emergency',
            label: 'Emergency Support',
            icon: <AlertTriangle className="h-5 w-5" />,
            action: () => setLocation('/emergency-contacts'),
            color: 'bg-red-500',
            description: 'Access emergency contacts'
          },
          {
            id: 'visit-history',
            label: 'Visit History',
            icon: <FileText className="h-5 w-5" />,
            action: () => setLocation('/care-team/dashboard?tab=notes'),
            color: 'bg-purple-500',
            description: 'Review past visit notes'
          }
        ];

      case 'client':
        return [
          {
            id: 'my-care-plan',
            label: 'My Care Plan',
            icon: <FileText className="h-5 w-5" />,
            action: () => setLocation('/my-care-plan'),
            color: 'bg-blue-500',
            description: 'View your personalized care plan'
          },
          {
            id: 'upcoming-visits',
            label: 'Upcoming Visits',
            icon: <Calendar className="h-5 w-5" />,
            action: () => setLocation('/my-schedule'),
            color: 'bg-green-500',
            description: 'See scheduled care visits'
          },
          {
            id: 'track-mood',
            label: 'Track Mood',
            icon: <Activity className="h-5 w-5" />,
            action: () => setLocation('/emotion-tracking'),
            color: 'bg-purple-500',
            description: 'Log your daily mood'
          },
          {
            id: 'contact-care',
            label: 'Contact Care Team',
            icon: <Users className="h-5 w-5" />,
            action: () => setLocation('/contact'),
            color: 'bg-orange-500',
            description: 'Reach your care providers'
          }
        ];

      default:
        return [];
    }
  };

  const actions = getQuickActions();

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {actions.map((action) => (
            <Button
              key={action.id}
              variant="outline"
              className="h-auto flex flex-col items-center justify-center p-4 hover:shadow-md transition-all"
              onClick={action.action}
              data-testid={`quick-action-${action.id}`}
            >
              <div className={`${action.color} text-white p-2 rounded-lg mb-2`}>
                {action.icon}
              </div>
              <span className="font-medium text-sm">{action.label}</span>
              <span className="text-xs text-gray-500 mt-1 text-center">
                {action.description}
              </span>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

export default QuickActionsPanel;