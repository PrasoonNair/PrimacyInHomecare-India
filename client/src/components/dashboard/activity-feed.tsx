import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { UserPlus, FileText, AlertTriangle, ExternalLink } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export default function ActivityFeed() {
  const { data: activities = [], isLoading } = useQuery({
    queryKey: ["/api/dashboard/recent-activities"],
    refetchInterval: 60000 // Refresh every minute
  });

  const getActivityIcon = (type: string) => {
    switch (type) {
      case "client_onboarded":
        return <UserPlus className="w-4 h-4" />;
      case "care_plan_approved":
        return <FileText className="w-4 h-4" />;
      case "incident_reported":
        return <AlertTriangle className="w-4 h-4" />;
      default:
        return <UserPlus className="w-4 h-4" />;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case "client_onboarded":
        return "bg-primary/10 text-primary";
      case "care_plan_approved":
        return "bg-accent/10 text-accent";
      case "incident_reported":
        return "bg-destructive/10 text-destructive";
      default:
        return "bg-primary/10 text-primary";
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Recent Activities</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="flex items-start space-x-3 animate-pulse">
                <div className="w-8 h-8 bg-muted rounded-full"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4"></div>
                  <div className="h-3 bg-muted rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      {/* Client Journey Status */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle data-testid="text-pipeline-title">Client Journey Pipeline</CardTitle>
          <ExternalLink className="w-4 h-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {/* Journey Stage Indicators */}
            <div className="flex items-center space-x-4 text-sm">
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
                <span>Enquiries: <strong data-testid="stat-enquiries">23</strong></span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                <span>Assessments: <strong data-testid="stat-assessments">8</strong></span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span>Active Plans: <strong data-testid="stat-active-plans">156</strong></span>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full bg-muted rounded-full h-2">
              <div className="bg-primary h-2 rounded-full relative" style={{ width: "68%" }}>
                <div className="absolute right-0 top-0 h-full w-8 bg-accent rounded-full"></div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Recent Activities */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <CardTitle data-testid="text-activities-title">Recent Activities</CardTitle>
          <button className="text-primary hover:text-blue-600 text-sm font-medium">
            View All
          </button>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.isArray(activities) && activities.length === 0 ? (
              <p className="text-muted-foreground text-center py-4">No recent activities</p>
            ) : (
              Array.isArray(activities) && activities.map((activity: any, index: number) => (
                <div 
                  key={activity.id || index} 
                  className="flex items-start space-x-3 pb-3 border-b border-border last:border-b-0"
                  data-testid={`activity-${index}`}
                >
                  <div className={`flex-shrink-0 w-8 h-8 ${getActivityColor(activity.type)} rounded-full flex items-center justify-center`}>
                    {getActivityIcon(activity.type)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-foreground">
                      {activity.title}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {activity.assignedTo && `${activity.assignedTo} • `}
                      {activity.reportedBy && `Reported by ${activity.reportedBy} • `}
                      {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                    </p>
                  </div>
                  <button className="text-muted-foreground hover:text-foreground">
                    <ExternalLink className="w-3 h-3" />
                  </button>
                </div>
              ))
            )}
          </div>
        </CardContent>
      </Card>
    </>
  );
}
