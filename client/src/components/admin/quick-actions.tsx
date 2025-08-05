import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { 
  Plus, 
  UserPlus, 
  FileText, 
  Users, 
  Settings, 
  Shield,
  IndianRupee,
  Activity
} from "lucide-react";
import AddTeamMemberModal from "./add-team-member-modal";

export default function QuickActions() {
  const [, setLocation] = useLocation();

  const quickActions = [
    {
      title: "New Referral",
      description: "Create a new client referral",
      icon: <FileText className="w-5 h-5" />,
      action: () => setLocation("/referrals/new"),
      color: "bg-blue-50 text-blue-600 hover:bg-blue-100",
      testId: "quick-action-new-referral"
    },
    {
      title: "Add Client",
      description: "Register a new client",
      icon: <Users className="w-5 h-5" />,
      action: () => setLocation("/clients/new"),
      color: "bg-green-50 text-green-600 hover:bg-green-100",
      testId: "quick-action-add-client"
    },
    {
      title: "Generate Report",
      description: "Create system reports",
      icon: <Activity className="w-5 h-5" />,
      action: () => setLocation("/reports"),
      color: "bg-purple-50 text-purple-600 hover:bg-purple-100",
      testId: "quick-action-generate-report"
    },
    {
      title: "Manage Roles",
      description: "User role management",
      icon: <Shield className="w-5 h-5" />,
      action: () => setLocation("/admin/roles"),
      color: "bg-orange-50 text-orange-600 hover:bg-orange-100",
      testId: "quick-action-manage-roles"
    },
    {
      title: "System Settings",
      description: "Configure system settings",
      icon: <Settings className="w-5 h-5" />,
      action: () => setLocation("/admin/settings"),
      color: "bg-gray-50 text-gray-600 hover:bg-gray-100",
      testId: "quick-action-system-settings"
    },
    {
      title: "Invoice Management",
      description: "Manage invoices and billing",
      icon: <IndianRupee className="w-5 h-5" />,
      action: () => setLocation("/invoices"),
      color: "bg-emerald-50 text-emerald-600 hover:bg-emerald-100",
      testId: "quick-action-invoice-management"
    }
  ];

  return (
    <Card className="shadow-material-1">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="w-5 h-5" />
          Quick Actions
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {/* Add Team Member - Special action with modal */}
        <AddTeamMemberModal 
          trigger={
            <Button 
              variant="outline" 
              className="w-full justify-start bg-indigo-50 text-indigo-600 hover:bg-indigo-100 border-indigo-200"
              data-testid="quick-action-add-team-member"
            >
              <UserPlus className="w-5 h-5 mr-3" />
              <div className="text-left">
                <div className="font-medium">Add Team Member</div>
                <div className="text-xs opacity-80">Add new staff with roles</div>
              </div>
            </Button>
          }
        />
        
        {/* Other Quick Actions */}
        {quickActions.map((action, index) => (
          <Button
            key={index}
            variant="outline"
            className={`w-full justify-start ${action.color} border-current border-opacity-20`}
            onClick={action.action}
            data-testid={action.testId}
          >
            <div className="mr-3">{action.icon}</div>
            <div className="text-left">
              <div className="font-medium">{action.title}</div>
              <div className="text-xs opacity-80">{action.description}</div>
            </div>
          </Button>
        ))}
      </CardContent>
    </Card>
  );
}