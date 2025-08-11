import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { AlertTriangleIcon, CheckCircleIcon, ClockIcon, MapPinIcon, PhoneIcon, TrendingUpIcon, XCircleIcon } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface VisitAlert {
  id: string;
  visitId: string;
  alertType: string;
  severity: string;
  title: string;
  message: string;
  isResolved: boolean;
  resolvedBy?: string;
  resolvedAt?: string;
  escalationLevel: number;
  notificationsSent: any;
  createdAt: string;
}

interface Visit {
  id: string;
  clientId: string;
  caregiverId: string;
  scheduledDate: string;
  scheduledTime: string;
  status: string;
  location: string;
}

export function VisitAlerts() {
  const [selectedFilter, setSelectedFilter] = useState("all");
  const [selectedSeverity, setSelectedSeverity] = useState("all");
  const [resolvingAlert, setResolvingAlert] = useState<string | null>(null);
  const [resolutionNote, setResolutionNote] = useState("");
  const [escalatingAlert, setEscalatingAlert] = useState<string | null>(null);
  const [escalationLevel, setEscalationLevel] = useState(1);

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch visit alerts
  const { data: alerts = [], isLoading } = useQuery({
    queryKey: ["/api/visit-alerts", { filter: selectedFilter, severity: selectedSeverity }],
  });

  // Fetch unresolved alerts count
  const { data: unresolvedCount = 0 } = useQuery({
    queryKey: ["/api/visit-alerts", { unresolved: "true" }],
    select: (data: any[]) => data.length,
  });

  // Resolve alert mutation
  const resolveAlertMutation = useMutation({
    mutationFn: async ({ alertId, resolution }: { alertId: string; resolution: string }) => {
      return await apiRequest(`/api/visit-alerts/${alertId}/resolve`, "PATCH", { resolution });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/visit-alerts"] });
      toast({
        title: "Alert Resolved",
        description: "The alert has been successfully resolved.",
      });
      setResolvingAlert(null);
      setResolutionNote("");
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to resolve alert",
        variant: "destructive",
      });
    },
  });

  // Escalate alert mutation
  const escalateAlertMutation = useMutation({
    mutationFn: async ({ alertId, escalationLevel }: { alertId: string; escalationLevel: number }) => {
      return await apiRequest(`/api/visit-alerts/${alertId}/escalate`, "PATCH", { escalationLevel });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/visit-alerts"] });
      toast({
        title: "Alert Escalated",
        description: "The alert has been escalated successfully.",
      });
      setEscalatingAlert(null);
      setEscalationLevel(1);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to escalate alert",
        variant: "destructive",
      });
    },
  });

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-red-100 text-red-800 border-red-300";
      case "error":
        return "bg-red-100 text-red-700 border-red-200";
      case "warning":
        return "bg-yellow-100 text-yellow-800 border-yellow-300";
      case "info":
        return "bg-blue-100 text-blue-800 border-blue-300";
      default:
        return "bg-gray-100 text-gray-800 border-gray-300";
    }
  };

  const getAlertTypeIcon = (type: string) => {
    switch (type) {
      case "missed":
        return <XCircleIcon className="h-4 w-4" />;
      case "late_checkin":
        return <ClockIcon className="h-4 w-4" />;
      case "late_checkout":
        return <ClockIcon className="h-4 w-4" />;
      case "location_mismatch":
        return <MapPinIcon className="h-4 w-4" />;
      case "emergency":
        return <PhoneIcon className="h-4 w-4" />;
      default:
        return <AlertTriangleIcon className="h-4 w-4" />;
    }
  };

  const getEscalationLevelText = (level: number) => {
    switch (level) {
      case 1:
        return "Level 1 - Care Team";
      case 2:
        return "Level 2 - Supervisor";
      case 3:
        return "Level 3 - Manager";
      case 4:
        return "Level 4 - District Admin";
      case 5:
        return "Level 5 - Emergency";
      default:
        return `Level ${level}`;
    }
  };

  const filteredAlerts = (alerts as VisitAlert[]).filter((alert) => {
    if (selectedFilter === "unresolved" && alert.isResolved) return false;
    if (selectedFilter === "resolved" && !alert.isResolved) return false;
    if (selectedSeverity !== "all" && alert.severity !== selectedSeverity) return false;
    return true;
  });

  const alertStats = {
    total: (alerts as VisitAlert[]).length,
    unresolved: (alerts as VisitAlert[]).filter(a => !a.isResolved).length,
    critical: (alerts as VisitAlert[]).filter(a => a.severity === "critical").length,
    escalated: (alerts as VisitAlert[]).filter(a => a.escalationLevel > 1).length,
  };

  return (
    <div className="space-y-6" data-testid="visit-alerts">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight" data-testid="alerts-title">
            Visit Alerts & Notifications
          </h2>
          <p className="text-muted-foreground" data-testid="alerts-description">
            Monitor missed visits, late check-ins, and emergency notifications
          </p>
        </div>
        
        <div className="flex gap-2">
          <Select value={selectedFilter} onValueChange={setSelectedFilter} data-testid="select-filter">
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Alerts</SelectItem>
              <SelectItem value="unresolved">Unresolved</SelectItem>
              <SelectItem value="resolved">Resolved</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={selectedSeverity} onValueChange={setSelectedSeverity} data-testid="select-severity">
            <SelectTrigger className="w-32">
              <SelectValue placeholder="All Severity" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Severity</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="error">Error</SelectItem>
              <SelectItem value="warning">Warning</SelectItem>
              <SelectItem value="info">Info</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Alert Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card data-testid="stat-total-alerts">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Alerts</CardTitle>
            <AlertTriangleIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="total-alerts-count">
              {alertStats.total}
            </div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>

        <Card data-testid="stat-unresolved-alerts">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unresolved</CardTitle>
            <XCircleIcon className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600" data-testid="unresolved-alerts-count">
              {alertStats.unresolved}
            </div>
            <p className="text-xs text-muted-foreground">Needs attention</p>
          </CardContent>
        </Card>

        <Card data-testid="stat-critical-alerts">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical</CardTitle>
            <AlertTriangleIcon className="h-4 w-4 text-red-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600" data-testid="critical-alerts-count">
              {alertStats.critical}
            </div>
            <p className="text-xs text-muted-foreground">High priority</p>
          </CardContent>
        </Card>

        <Card data-testid="stat-escalated-alerts">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Escalated</CardTitle>
            <TrendingUpIcon className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600" data-testid="escalated-alerts-count">
              {alertStats.escalated}
            </div>
            <p className="text-xs text-muted-foreground">Level 2+</p>
          </CardContent>
        </Card>
      </div>

      {/* Alerts List */}
      <Card data-testid="alerts-list-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangleIcon className="h-5 w-5" />
            Alert Management
          </CardTitle>
          <CardDescription>
            {filteredAlerts.length} alert(s) matching current filters
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8" data-testid="loading-alerts">
              Loading alerts...
            </div>
          ) : filteredAlerts.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground" data-testid="no-alerts">
              {selectedFilter === "unresolved" ? "No unresolved alerts" : "No alerts found"}
            </div>
          ) : (
            <div className="space-y-4" data-testid="alerts-list">
              {filteredAlerts.map((alert: VisitAlert) => (
                <Card 
                  key={alert.id} 
                  className={`border-l-4 ${
                    alert.severity === "critical" ? "border-l-red-500" :
                    alert.severity === "error" ? "border-l-red-400" :
                    alert.severity === "warning" ? "border-l-yellow-500" :
                    "border-l-blue-500"
                  }`}
                  data-testid={`alert-card-${alert.id}`}
                >
                  <CardContent className="pt-4">
                    <div className="flex items-start justify-between">
                      <div className="space-y-3 flex-1">
                        <div className="flex items-center gap-2">
                          <Badge 
                            className={getSeverityColor(alert.severity)}
                            data-testid={`severity-${alert.id}`}
                          >
                            {getAlertTypeIcon(alert.alertType)}
                            {alert.severity.toUpperCase()}
                          </Badge>
                          <Badge variant="outline" data-testid={`type-${alert.id}`}>
                            {alert.alertType.replace('_', ' ')}
                          </Badge>
                          {alert.escalationLevel > 1 && (
                            <Badge variant="destructive" data-testid={`escalation-${alert.id}`}>
                              {getEscalationLevelText(alert.escalationLevel)}
                            </Badge>
                          )}
                          {alert.isResolved && (
                            <Badge className="bg-green-100 text-green-800" data-testid={`resolved-${alert.id}`}>
                              Resolved
                            </Badge>
                          )}
                        </div>

                        <div className="space-y-2">
                          <h4 className="font-medium" data-testid={`title-${alert.id}`}>
                            {alert.title}
                          </h4>
                          <p className="text-sm text-muted-foreground" data-testid={`message-${alert.id}`}>
                            {alert.message}
                          </p>
                        </div>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div data-testid={`visit-id-${alert.id}`}>
                            <strong>Visit ID:</strong><br />
                            {alert.visitId}
                          </div>
                          <div data-testid={`created-at-${alert.id}`}>
                            <strong>Created:</strong><br />
                            {format(new Date(alert.createdAt), "PPp")}
                          </div>
                        </div>

                        {alert.isResolved && alert.resolvedAt && (
                          <div className="text-sm text-green-600" data-testid={`resolved-info-${alert.id}`}>
                            Resolved on {format(new Date(alert.resolvedAt), "PPp")} 
                            {alert.resolvedBy && ` by ${alert.resolvedBy}`}
                          </div>
                        )}

                        {alert.notificationsSent && Object.keys(alert.notificationsSent).length > 0 && (
                          <div className="text-xs text-muted-foreground" data-testid={`notifications-${alert.id}`}>
                            Notifications sent: {Object.keys(alert.notificationsSent).join(", ")}
                          </div>
                        )}
                      </div>

                      {!alert.isResolved && (
                        <div className="flex gap-2 ml-4">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => setEscalatingAlert(alert.id)}
                            data-testid={`button-escalate-${alert.id}`}
                          >
                            <TrendingUpIcon className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="default"
                            size="sm"
                            onClick={() => setResolvingAlert(alert.id)}
                            data-testid={`button-resolve-${alert.id}`}
                          >
                            <CheckCircleIcon className="h-4 w-4" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Resolve Alert Modal */}
      {resolvingAlert && (
        <Card data-testid="resolve-alert-card">
          <CardHeader>
            <CardTitle>Resolve Alert</CardTitle>
            <CardDescription>
              Provide resolution details for this alert
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="resolution-note">Resolution Notes</Label>
                <Textarea
                  id="resolution-note"
                  value={resolutionNote}
                  onChange={(e) => setResolutionNote(e.target.value)}
                  placeholder="Describe how this alert was resolved..."
                  rows={3}
                  required
                  data-testid="textarea-resolution"
                />
              </div>

              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setResolvingAlert(null);
                    setResolutionNote("");
                  }}
                  data-testid="button-cancel-resolve"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => {
                    if (resolutionNote.trim()) {
                      resolveAlertMutation.mutate({
                        alertId: resolvingAlert,
                        resolution: resolutionNote,
                      });
                    }
                  }}
                  disabled={!resolutionNote.trim() || resolveAlertMutation.isPending}
                  data-testid="button-confirm-resolve"
                >
                  <CheckCircleIcon className="h-4 w-4 mr-2" />
                  {resolveAlertMutation.isPending ? "Resolving..." : "Resolve Alert"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Escalate Alert Modal */}
      {escalatingAlert && (
        <Card data-testid="escalate-alert-card">
          <CardHeader>
            <CardTitle>Escalate Alert</CardTitle>
            <CardDescription>
              Escalate this alert to a higher level
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="escalation-level">Escalation Level</Label>
                <Select
                  value={escalationLevel.toString()}
                  onValueChange={(value) => setEscalationLevel(parseInt(value))}
                  data-testid="select-escalation-level"
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="2">Level 2 - Supervisor</SelectItem>
                    <SelectItem value="3">Level 3 - Manager</SelectItem>
                    <SelectItem value="4">Level 4 - District Admin</SelectItem>
                    <SelectItem value="5">Level 5 - Emergency</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <Alert data-testid="escalation-warning">
                <AlertTriangleIcon className="h-4 w-4" />
                <AlertDescription>
                  Escalating to {getEscalationLevelText(escalationLevel)} will notify additional personnel and may trigger emergency protocols.
                </AlertDescription>
              </Alert>

              <div className="flex gap-2 justify-end">
                <Button
                  variant="outline"
                  onClick={() => {
                    setEscalatingAlert(null);
                    setEscalationLevel(1);
                  }}
                  data-testid="button-cancel-escalate"
                >
                  Cancel
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => {
                    escalateAlertMutation.mutate({
                      alertId: escalatingAlert,
                      escalationLevel,
                    });
                  }}
                  disabled={escalateAlertMutation.isPending}
                  data-testid="button-confirm-escalate"
                >
                  <TrendingUpIcon className="h-4 w-4 mr-2" />
                  {escalateAlertMutation.isPending ? "Escalating..." : "Escalate Alert"}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}