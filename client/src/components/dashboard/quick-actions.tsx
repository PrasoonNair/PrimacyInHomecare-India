import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UserPlus, CalendarPlus, ClipboardCheck, BarChart3 } from "lucide-react";

interface QuickActionsProps {
  onOpenClientModal: () => void;
}

export default function QuickActions({ onOpenClientModal }: QuickActionsProps) {
  const actions = [
    {
      icon: UserPlus,
      label: "Add Client",
      color: "bg-primary/10 text-primary hover:bg-primary/20",
      action: onOpenClientModal,
      testId: "action-add-client"
    },
    {
      icon: CalendarPlus,
      label: "Schedule",
      color: "bg-secondary/10 text-secondary hover:bg-secondary/20",
      action: () => console.log("Schedule"),
      testId: "action-schedule"
    },
    {
      icon: ClipboardCheck,
      label: "Assessment",
      color: "bg-accent/10 text-accent hover:bg-accent/20",
      action: () => console.log("Assessment"),
      testId: "action-assessment"
    },
    {
      icon: BarChart3,
      label: "Reports",
      color: "bg-purple-100 text-purple-600 hover:bg-purple-200",
      action: () => console.log("Reports"),
      testId: "action-reports"
    }
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle data-testid="text-quick-actions-title">Quick Actions</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {actions.map((action, index) => {
            const Icon = action.icon;
            return (
              <button
                key={index}
                onClick={action.action}
                className={`flex flex-col items-center p-3 ${action.color} rounded-md transition-colors`}
                data-testid={action.testId}
              >
                <Icon className="w-6 h-6 mb-2" />
                <span className="text-xs font-medium">{action.label}</span>
              </button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
