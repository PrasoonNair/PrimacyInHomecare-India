import { useEffect, useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Info, AlertCircle, Siren, ArchiveRestore, FileText, MessageCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
// import { useWebSocket } from "@/lib/websocket";

interface Alert {
  id: string;
  title: string;
  message: string;
  severity: "info" | "warning" | "error" | "critical";
  status: "active" | "acknowledged" | "resolved";
  createdAt: string;
  relatedEntityType?: string;
  relatedEntityId?: string;
}

export default function AlertsNotifications() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  // const { isConnected } = useWebSocket();

  const { data: alerts = [], isLoading } = useQuery<Alert[]>({
    queryKey: ["/api/alerts"],
  });

  const acknowledgeAlertMutation = useMutation({
    mutationFn: async (alertId: string) => {
      await apiRequest("PATCH", `/api/alerts/${alertId}/acknowledge`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/alerts"] });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to acknowledge alert",
        variant: "destructive",
      });
    },
  });

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical": return "bg-error/10 border-error";
      case "error": return "bg-error/10 border-error";
      case "warning": return "bg-warning/10 border-warning";
      case "info": return "bg-info/10 border-info";
      default: return "bg-gray-50 border-gray-200";
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case "critical": return <AlertCircle className="w-5 h-5 text-error" />;
      case "error": return <AlertCircle className="w-5 h-5 text-error" />;
      case "warning": return <AlertTriangle className="w-5 h-5 text-warning" />;
      case "info": return <Info className="w-5 h-5 text-info" />;
      default: return <Info className="w-5 h-5 text-gray-400" />;
    }
  };

  const getTimeAgo = (dateString: string) => {
    const now = new Date();
    const alertTime = new Date(dateString);
    const diffInMinutes = Math.floor((now.getTime() - alertTime.getTime()) / (1000 * 60));
    
    if (diffInMinutes < 1) return "Just now";
    if (diffInMinutes < 60) return `${diffInMinutes} minutes ago`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)} hours ago`;
    return `${Math.floor(diffInMinutes / 1440)} days ago`;
  };

  const activeAlerts = alerts.filter((alert: Alert) => alert.status === "active");

  const scheduleItems = [
    {
      id: "1",
      title: "Assessment Review",
      description: "Mrs. Lakshmi Nair - Mobility Support",
      time: "2:30 PM",
      type: "assessment"
    },
    {
      id: "2", 
      title: "Team Meeting",
      description: "Weekly care coordination meeting",
      time: "4:00 PM",
      type: "meeting"
    },
    {
      id: "3",
      title: "Family Consultation", 
      description: "Care plan discussion - Patel family",
      time: "5:30 PM",
      type: "consultation"
    }
  ];

  return (
    <div className="space-y-6">
      {/* Real-time Alerts */}
      <Card className="shadow-material-1">
        <CardHeader className="border-b border-gray-200">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg font-medium text-gray-900">
              Live Alerts
            </CardTitle>
            <div className="flex items-center space-x-2">
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-success' : 'bg-error'}`}></div>
              <span className="text-xs text-gray-500">
                {isConnected ? 'Connected' : 'Disconnected'}
              </span>
            </div>
          </div>
          <p className="text-sm text-gray-600 mt-1">Real-time system notifications</p>
        </CardHeader>
        <CardContent className="p-6">
          {isLoading ? (
            <div className="space-y-4">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-16 bg-gray-200 rounded"></div>
                </div>
              ))}
            </div>
          ) : activeAlerts.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              <Info className="w-8 h-8 mx-auto mb-2 text-gray-400" />
              <p>No active alerts</p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeAlerts.slice(0, 5).map((alert: Alert) => (
                <div 
                  key={alert.id}
                  className={`flex items-start space-x-3 p-3 rounded-lg border-l-4 ${getSeverityColor(alert.severity)}`}
                  data-testid={`alert-${alert.id}`}
                >
                  {getSeverityIcon(alert.severity)}
                  <div className="flex-1">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <p className={`text-sm font-medium ${
                          alert.severity === "critical" || alert.severity === "error" ? "text-error" :
                          alert.severity === "warning" ? "text-warning" : "text-info"
                        }`}>
                          {alert.severity === "critical" ? "Critical: " : ""}
                          {alert.title}
                        </p>
                        <p className="text-xs text-gray-600 mt-1">{alert.message}</p>
                        <p className="text-xs text-gray-500 mt-1">
                          {getTimeAgo(alert.createdAt)}
                        </p>
                        {alert.severity === "critical" && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="mt-2 text-xs border-error text-error hover:bg-error hover:text-white"
                            onClick={() => acknowledgeAlertMutation.mutate(alert.id)}
                            data-testid={`button-escalate-${alert.id}`}
                          >
                            Escalate Now →
                          </Button>
                        )}
                      </div>
                      {alert.status === "active" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => acknowledgeAlertMutation.mutate(alert.id)}
                          className="text-xs"
                          data-testid={`button-acknowledge-${alert.id}`}
                        >
                          Acknowledge
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card className="shadow-material-1">
        <CardHeader className="border-b border-gray-200">
          <CardTitle className="text-lg font-medium text-gray-900">
            Quick Actions
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 space-y-3">
          <Button 
            variant="outline"
            className="w-full text-left p-3 h-auto border border-gray-200 hover:border-primary-300 hover:bg-primary-50 group"
            data-testid="button-emergency-protocols"
          >
            <div className="flex items-center space-x-3">
              <Siren className="w-5 h-5 text-gray-400 group-hover:text-primary-500" />
              <div>
                <p className="text-sm font-medium text-gray-900">Siren Protocols</p>
                <p className="text-xs text-gray-600">Access emergency contacts & procedures</p>
              </div>
            </div>
          </Button>

          <Button 
            variant="outline"
            className="w-full text-left p-3 h-auto border border-gray-200 hover:border-primary-300 hover:bg-primary-50 group"
            data-testid="button-backup-assignment"
          >
            <div className="flex items-center space-x-3">
              <ArchiveRestore className="w-5 h-5 text-gray-400 group-hover:text-primary-500" />
              <div>
                <p className="text-sm font-medium text-gray-900">ArchiveRestore Assignment</p>
                <p className="text-xs text-gray-600">Assign backup caregivers for absences</p>
              </div>
            </div>
          </Button>

          <Button 
            variant="outline"
            className="w-full text-left p-3 h-auto border border-gray-200 hover:border-primary-300 hover:bg-primary-50 group"
            data-testid="button-gst-reports"
          >
            <div className="flex items-center space-x-3">
              <FileText className="w-5 h-5 text-gray-400 group-hover:text-primary-500" />
              <div>
                <p className="text-sm font-medium text-gray-900">GST Reports</p>
                <p className="text-xs text-gray-600">Generate tax-compliant invoices & reports</p>
              </div>
            </div>
          </Button>

          <Button 
            variant="outline"
            className="w-full text-left p-3 h-auto border border-gray-200 hover:border-primary-300 hover:bg-primary-50 group"
            data-testid="button-team-communication"
          >
            <div className="flex items-center space-x-3">
              <MessageCircle className="w-5 h-5 text-gray-400 group-hover:text-primary-500" />
              <div>
                <p className="text-sm font-medium text-gray-900">Team Communication</p>
                <p className="text-xs text-gray-600">Secure chat with care teams & families</p>
              </div>
            </div>
          </Button>
        </CardContent>
      </Card>

      {/* Today's Schedule */}
      <Card className="shadow-material-1">
        <CardHeader className="border-b border-gray-200">
          <CardTitle className="text-lg font-medium text-gray-900">
            Today's Schedule
          </CardTitle>
          <p className="text-sm text-gray-600 mt-1">Your appointments and tasks</p>
        </CardHeader>
        <CardContent className="p-6 space-y-4">
          {scheduleItems.map((item) => (
            <div 
              key={item.id}
              className="flex items-center space-x-3"
              data-testid={`schedule-item-${item.id}`}
            >
              <div className={`w-2 h-2 rounded-full ${
                item.type === "assessment" ? "bg-primary-500" :
                item.type === "meeting" ? "bg-secondary-500" : "bg-warning"
              }`}></div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">{item.title}</p>
                <p className="text-xs text-gray-600">{item.description}</p>
                <p className="text-xs text-gray-500">{item.time}</p>
              </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
