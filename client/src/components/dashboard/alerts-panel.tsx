import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { AlertTriangle, Clock } from "lucide-react";

export default function AlertsPanel() {
  const { data: alerts = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/dashboard/urgent-alerts"],
    refetchInterval: 30000
  });

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            Urgent Alerts
            <div className="w-6 h-6 bg-muted rounded-full animate-pulse"></div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Array.from({ length: 2 }).map((_, i) => (
              <div key={i} className="p-3 bg-muted rounded-md animate-pulse">
                <div className="h-4 bg-muted-foreground/20 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-muted-foreground/20 rounded w-1/2"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle data-testid="text-alerts-title">Urgent Alerts</CardTitle>
        <span 
          className="bg-destructive text-destructive-foreground text-xs px-2 py-1 rounded-full animate-pulse"
          data-testid="badge-alerts-count"
        >
          {Array.isArray(alerts) ? alerts.length : 0}
        </span>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {Array.isArray(alerts) && alerts.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">No urgent alerts</p>
          ) : (
            Array.isArray(alerts) && alerts.map((alert: any, index: number) => {
              const isIncident = alert.type === "incident";
              const bgColor = isIncident ? "bg-destructive/5 border-destructive/20" : "bg-yellow-50 border-yellow-200";
              const iconColor = isIncident ? "text-destructive" : "text-yellow-600";
              const Icon = isIncident ? AlertTriangle : Clock;

              return (
                <div 
                  key={alert.id || index} 
                  className={`flex items-start space-x-3 p-3 ${bgColor} border rounded-md`}
                  data-testid={`alert-${index}`}
                >
                  <Icon className={`${iconColor} flex-shrink-0 mt-0.5 w-4 h-4`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-foreground">{alert.title}</p>
                    <p className="text-xs text-muted-foreground">{alert.description}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
}
