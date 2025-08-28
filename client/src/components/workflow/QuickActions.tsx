import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  Clock, 
  UserPlus, 
  FileText, 
  Calendar, 
  AlertTriangle, 
  CheckCircle,
  Phone,
  MapPin,
  Heart,
  Shield,
  Users,
  TrendingUp,
  Settings,
  Zap
} from "lucide-react";
import { useUser } from "@/hooks/use-user";
import { TouchButton } from "@/components/mobile/TouchOptimized";
import { useMobileDetect } from "@/hooks/useMobileDetect";

export default function QuickActions() {
  const { user } = useUser();
  const { isMobile } = useMobileDetect();
  
  if (!user) return null;

  const getQuickActions = () => {
    switch (user.role) {
      case 'general_manager':
        return getGMActions();
      case 'administrator':
        return getAdminActions();
      case 'implementor':
        return getImplementorActions();
      case 'care_team_member':
        return getCareTeamActions();
      case 'hr':
        return getHRActions();
      case 'finance':
        return getFinanceActions();
      case 'client':
        return getClientActions();
      case 'family_member':
        return getFamilyActions();
      default:
        return [];
    }
  };

  const getGMActions = () => [
    {
      title: "Staff Performance",
      description: "View team metrics",
      icon: <TrendingUp className="h-4 w-4" />,
      action: () => window.location.href = "/general-manager-dashboard?tab=analytics",
      priority: "high",
      time: "2min"
    },
    {
      title: "Emergency Alerts",
      description: "Critical issues requiring attention",
      icon: <AlertTriangle className="h-4 w-4" />,
      action: () => window.location.href = "/emergency-dashboard",
      priority: "critical",
      time: "immediate"
    },
    {
      title: "Resource Forecast",
      description: "View staffing predictions",
      icon: <Calendar className="h-4 w-4" />,
      action: () => window.location.href = "/general-manager-dashboard?tab=forecast",
      priority: "medium",
      time: "5min"
    },
    {
      title: "District Reports",
      description: "Multi-location overview",
      icon: <MapPin className="h-4 w-4" />,
      action: () => window.location.href = "/general-manager-dashboard?tab=reports",
      priority: "medium",
      time: "3min"
    }
  ];

  const getAdminActions = () => [
    {
      title: "Assign Care Worker",
      description: "Quick assignment to client",
      icon: <UserPlus className="h-4 w-4" />,
      action: () => window.location.href = "/administrator-dashboard?tab=operations",
      priority: "high",
      time: "3min"
    },
    {
      title: "Schedule Management",
      description: "Optimize today's schedule",
      icon: <Calendar className="h-4 w-4" />,
      action: () => window.location.href = "/shift-management",
      priority: "high",
      time: "5min"
    },
    {
      title: "Emergency Response",
      description: "Handle critical situations",
      icon: <Shield className="h-4 w-4" />,
      action: () => window.location.href = "/emergency-response",
      priority: "critical",
      time: "immediate"
    },
    {
      title: "Task Assignment",
      description: "Distribute daily tasks",
      icon: <CheckCircle className="h-4 w-4" />,
      action: () => window.location.href = "/administrator-dashboard?tab=tasks",
      priority: "medium",
      time: "4min"
    }
  ];

  const getImplementorActions = () => [
    {
      title: "New Assessment",
      description: "Start client evaluation",
      icon: <FileText className="h-4 w-4" />,
      action: () => window.location.href = "/assessments/new",
      priority: "high",
      time: "45min"
    },
    {
      title: "Care Plan Review",
      description: "Update existing plans",
      icon: <Heart className="h-4 w-4" />,
      action: () => window.location.href = "/implementor-dashboard?tab=care-plans",
      priority: "high",
      time: "20min"
    },
    {
      title: "Risk Assessment",
      description: "Evaluate client safety",
      icon: <AlertTriangle className="h-4 w-4" />,
      action: () => window.location.href = "/risk-assessments",
      priority: "critical",
      time: "30min"
    },
    {
      title: "Referral Processing",
      description: "Handle new referrals",
      icon: <Users className="h-4 w-4" />,
      action: () => window.location.href = "/implementor-dashboard?tab=referrals",
      priority: "medium",
      time: "15min"
    }
  ];

  const getCareTeamActions = () => [
    {
      title: "Check In Visit",
      description: "Start current appointment",
      icon: <Clock className="h-4 w-4" />,
      action: () => window.location.href = "/check-in",
      priority: "critical",
      time: "2min"
    },
    {
      title: "Emergency Contact",
      description: "Call supervisor immediately",
      icon: <Phone className="h-4 w-4" />,
      action: () => window.location.href = "tel:+911234567890",
      priority: "critical",
      time: "immediate"
    },
    {
      title: "Quick Documentation",
      description: "Record visit notes",
      icon: <FileText className="h-4 w-4" />,
      action: () => window.location.href = "/care-team-member-dashboard?tab=documentation",
      priority: "high",
      time: "5min"
    },
    {
      title: "Today's Schedule",
      description: "View remaining visits",
      icon: <Calendar className="h-4 w-4" />,
      action: () => window.location.href = "/care-team-member-dashboard?tab=schedule",
      priority: "medium",
      time: "1min"
    }
  ];

  const getHRActions = () => [
    {
      title: "Staff Onboarding",
      description: "Process new hire",
      icon: <UserPlus className="h-4 w-4" />,
      action: () => window.location.href = "/hr-dashboard?tab=onboarding",
      priority: "high",
      time: "30min"
    },
    {
      title: "Performance Review",
      description: "Conduct evaluations",
      icon: <TrendingUp className="h-4 w-4" />,
      action: () => window.location.href = "/hr-dashboard?tab=performance",
      priority: "medium",
      time: "45min"
    },
    {
      title: "Compliance Check",
      description: "Review certifications",
      icon: <Shield className="h-4 w-4" />,
      action: () => window.location.href = "/hr-dashboard?tab=compliance",
      priority: "high",
      time: "15min"
    },
    {
      title: "Training Schedule",
      description: "Organize staff training",
      icon: <Calendar className="h-4 w-4" />,
      action: () => window.location.href = "/hr-dashboard?tab=training",
      priority: "medium",
      time: "20min"
    }
  ];

  const getFinanceActions = () => [
    {
      title: "Process Invoices",
      description: "Handle billing tasks",
      icon: <FileText className="h-4 w-4" />,
      action: () => window.location.href = "/finance-dashboard?tab=billing",
      priority: "high",
      time: "30min"
    },
    {
      title: "Payment Tracking",
      description: "Monitor receivables",
      icon: <TrendingUp className="h-4 w-4" />,
      action: () => window.location.href = "/finance-dashboard?tab=payments",
      priority: "medium",
      time: "15min"
    },
    {
      title: "Financial Reports",
      description: "Generate statements",
      icon: <FileText className="h-4 w-4" />,
      action: () => window.location.href = "/finance-dashboard?tab=reports",
      priority: "medium",
      time: "20min"
    },
    {
      title: "Budget Review",
      description: "Analyze spending",
      icon: <Settings className="h-4 w-4" />,
      action: () => window.location.href = "/finance-dashboard?tab=budget",
      priority: "low",
      time: "25min"
    }
  ];

  const getClientActions = () => [
    {
      title: "Emergency Call",
      description: "Contact care team",
      icon: <Phone className="h-4 w-4" />,
      action: () => window.location.href = "tel:+911234567890",
      priority: "critical",
      time: "immediate"
    },
    {
      title: "View Care Plan",
      description: "See today's activities",
      icon: <Heart className="h-4 w-4" />,
      action: () => window.location.href = "/client-dashboard?tab=care-plan",
      priority: "medium",
      time: "3min"
    },
    {
      title: "Schedule Appointment",
      description: "Book care visit",
      icon: <Calendar className="h-4 w-4" />,
      action: () => window.location.href = "/client-dashboard?tab=appointments",
      priority: "medium",
      time: "5min"
    },
    {
      title: "Health Update",
      description: "Record how you feel",
      icon: <Heart className="h-4 w-4" />,
      action: () => window.location.href = "/client-dashboard?tab=health",
      priority: "low",
      time: "2min"
    }
  ];

  const getFamilyActions = () => [
    {
      title: "Call Care Team",
      description: "Contact caregivers",
      icon: <Phone className="h-4 w-4" />,
      action: () => window.location.href = "tel:+911234567890",
      priority: "high",
      time: "immediate"
    },
    {
      title: "View Progress",
      description: "See care updates",
      icon: <TrendingUp className="h-4 w-4" />,
      action: () => window.location.href = "/family-member-dashboard?tab=progress",
      priority: "medium",
      time: "5min"
    },
    {
      title: "Schedule Visit",
      description: "Plan family time",
      icon: <Calendar className="h-4 w-4" />,
      action: () => window.location.href = "/family-member-dashboard?tab=schedule",
      priority: "medium",
      time: "10min"
    },
    {
      title: "Care Reports",
      description: "Review detailed reports",
      icon: <FileText className="h-4 w-4" />,
      action: () => window.location.href = "/family-member-dashboard?tab=reports",
      priority: "low",
      time: "15min"
    }
  ];

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-500 text-white';
      case 'high': return 'bg-orange-500 text-white';
      case 'medium': return 'bg-blue-500 text-white';
      case 'low': return 'bg-gray-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const actions = getQuickActions();

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          <Zap className="h-5 w-5 text-primary" />
          Quick Actions
          <Badge variant="outline" className="ml-auto">
            {user.role.replace('_', ' ').toUpperCase()}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className={`grid gap-3 ${isMobile ? 'grid-cols-1' : 'grid-cols-2 lg:grid-cols-4'}`}>
          {actions.map((action, index) => (
            <div key={index} className="relative">
              {isMobile ? (
                <TouchButton
                  onClick={action.action}
                  className="w-full p-4 h-auto flex-col items-start text-left border border-gray-200 rounded-lg hover:border-primary transition-colors"
                  variant="ghost"
                  hapticFeedback={true}
                >
                  <div className="flex items-center justify-between w-full mb-2">
                    <div className="flex items-center gap-2">
                      {action.icon}
                      <Badge className={getPriorityColor(action.priority)} size="sm">
                        {action.priority}
                      </Badge>
                    </div>
                    <span className="text-xs text-gray-500">{action.time}</span>
                  </div>
                  <div className="text-left">
                    <div className="font-medium text-sm">{action.title}</div>
                    <div className="text-xs text-gray-600 mt-1">{action.description}</div>
                  </div>
                </TouchButton>
              ) : (
                <Button
                  variant="ghost"
                  onClick={action.action}
                  className="w-full p-4 h-auto flex-col items-start text-left border border-gray-200 rounded-lg hover:border-primary transition-colors"
                >
                  <div className="flex items-center justify-between w-full mb-2">
                    <div className="flex items-center gap-2">
                      {action.icon}
                      <Badge className={getPriorityColor(action.priority)} size="sm">
                        {action.priority}
                      </Badge>
                    </div>
                    <span className="text-xs text-gray-500">{action.time}</span>
                  </div>
                  <div className="text-left">
                    <div className="font-medium text-sm">{action.title}</div>
                    <div className="text-xs text-gray-600 mt-1">{action.description}</div>
                  </div>
                </Button>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}