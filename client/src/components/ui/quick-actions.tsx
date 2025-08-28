import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Plus, 
  Calendar, 
  Users, 
  FileText, 
  Activity,
  AlertCircle,
  Settings,
  TrendingUp
} from "lucide-react";
import { useLocation } from "wouter";
import { HelpfulTooltip } from "@/components/ui/helpful-tooltip";

interface QuickAction {
  id: string;
  label: string;
  description: string;
  icon: React.ReactNode;
  path: string;
  color: string;
}

export function QuickActions() {
  const [, setLocation] = useLocation();

  const actions: QuickAction[] = [
    {
      id: "new-referral",
      label: "New Referral",
      description: "Create a new client referral",
      icon: <Plus className="w-5 h-5" />,
      path: "/referrals/new",
      color: "bg-blue-100 text-blue-700 hover:bg-blue-200"
    },
    {
      id: "view-schedule",
      label: "Today's Schedule",
      description: "View and manage today's visits",
      icon: <Calendar className="w-5 h-5" />,
      path: "/shift-calendar",
      color: "bg-green-100 text-green-700 hover:bg-green-200"
    },
    {
      id: "manage-teams",
      label: "Care Teams",
      description: "Manage care team assignments",
      icon: <Users className="w-5 h-5" />,
      path: "/care-teams",
      color: "bg-purple-100 text-purple-700 hover:bg-purple-200"
    },
    {
      id: "view-reports",
      label: "Reports",
      description: "View analytics and insights",
      icon: <TrendingUp className="w-5 h-5" />,
      path: "/reports",
      color: "bg-orange-100 text-orange-700 hover:bg-orange-200"
    },
    {
      id: "documentation",
      label: "Documentation",
      description: "Access care documentation",
      icon: <FileText className="w-5 h-5" />,
      path: "/document-management",
      color: "bg-indigo-100 text-indigo-700 hover:bg-indigo-200"
    },
    {
      id: "alerts",
      label: "Alerts",
      description: "View system alerts",
      icon: <AlertCircle className="w-5 h-5" />,
      path: "/emergency-management",
      color: "bg-red-100 text-red-700 hover:bg-red-200"
    },
    {
      id: "system-health",
      label: "System Health",
      description: "Monitor platform status",
      icon: <Activity className="w-5 h-5" />,
      path: "/system-dashboard",
      color: "bg-teal-100 text-teal-700 hover:bg-teal-200"
    },
    {
      id: "settings",
      label: "Settings",
      description: "Configure preferences",
      icon: <Settings className="w-5 h-5" />,
      path: "/settings",
      color: "bg-gray-100 text-gray-700 hover:bg-gray-200"
    }
  ];

  return (
    <Card className="shadow-lg">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle>Quick Actions</CardTitle>
          <HelpfulTooltip content="Frequently used features for quick access" />
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {actions.map((action) => (
            <Button
              key={action.id}
              variant="ghost"
              className={`h-auto flex-col gap-2 p-4 ${action.color} transition-all hover:scale-105`}
              onClick={() => setLocation(action.path)}
              data-testid={`quick-action-${action.id}`}
            >
              {action.icon}
              <span className="text-xs font-medium">{action.label}</span>
            </Button>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}