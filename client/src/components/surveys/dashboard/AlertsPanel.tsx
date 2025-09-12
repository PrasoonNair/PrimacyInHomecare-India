import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  AlertTriangle, Info, AlertCircle, CheckCircle, 
  Clock, Bell, ExternalLink, ChevronRight, Zap 
} from "lucide-react";
import { useState } from "react";

interface Alert {
  id: string;
  type: 'critical' | 'warning' | 'info';
  title: string;
  description: string;
  timestamp: string;
  actionRequired: boolean;
}

interface AlertsPanelProps {
  alerts: Alert[];
  detailed?: boolean;
}

export function AlertsPanel({ alerts, detailed = false }: AlertsPanelProps) {
  const [filter, setFilter] = useState<'all' | 'critical' | 'warning' | 'info'>('all');
  const [showResolved, setShowResolved] = useState(false);

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'critical': return <AlertCircle className="h-5 w-5 text-red-600" />;
      case 'warning': return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
      case 'info': return <Info className="h-5 w-5 text-blue-600" />;
      default: return <Bell className="h-5 w-5 text-gray-600" />;
    }
  };

  const getAlertBadge = (type: string) => {
    switch (type) {
      case 'critical': return 'destructive';
      case 'warning': return 'default';
      case 'info': return 'secondary';
      default: return 'outline';
    }
  };

  const getAlertBorder = (type: string) => {
    switch (type) {
      case 'critical': return 'border-l-4 border-l-red-500 bg-red-50 dark:bg-red-950';
      case 'warning': return 'border-l-4 border-l-yellow-500 bg-yellow-50 dark:bg-yellow-950';
      case 'info': return 'border-l-4 border-l-blue-500 bg-blue-50 dark:bg-blue-950';
      default: return 'border-l-4 border-l-gray-500 bg-gray-50 dark:bg-gray-950';
    }
  };

  const filteredAlerts = filter === 'all' ? alerts : alerts.filter(alert => alert.type === filter);
  
  // Mock additional alerts for detailed view
  const extendedAlerts = detailed ? [
    ...alerts,
    {
      id: '4',
      type: 'warning' as const,
      title: 'Low Response Rate - Bangalore Branch',
      description: 'Response rate has dropped to 62% for client satisfaction surveys',
      timestamp: '6 hours ago',
      actionRequired: true
    },
    {
      id: '5',
      type: 'info' as const,
      title: 'Monthly Report Generated',
      description: 'Q2 satisfaction report is ready for executive review',
      timestamp: '12 hours ago',
      actionRequired: false
    },
    {
      id: '6',
      type: 'critical' as const,
      title: 'Family Satisfaction Critical Drop',
      description: 'Chennai region family satisfaction dropped by 25% this week',
      timestamp: '1 day ago',
      actionRequired: true
    }
  ] : alerts;

  const displayAlerts = filteredAlerts.length > 0 ? filteredAlerts : extendedAlerts.filter(alert => filter === 'all' || alert.type === filter);

  return (
    <Card data-testid="card-alerts-panel">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Bell className="h-5 w-5" />
              Satisfaction Alerts
              {detailed && <Badge variant="outline">Detailed View</Badge>}
            </CardTitle>
            <CardDescription>
              {detailed ? 'Comprehensive alert monitoring and management' : 'Critical satisfaction and performance alerts'}
            </CardDescription>
          </div>
          {detailed && (
            <div className="flex gap-2">
              <Button 
                variant={filter === 'all' ? 'default' : 'outline'} 
                size="sm"
                onClick={() => setFilter('all')}
                data-testid="button-filter-all"
              >
                All
              </Button>
              <Button 
                variant={filter === 'critical' ? 'destructive' : 'outline'} 
                size="sm"
                onClick={() => setFilter('critical')}
                data-testid="button-filter-critical"
              >
                Critical
              </Button>
              <Button 
                variant={filter === 'warning' ? 'default' : 'outline'} 
                size="sm"
                onClick={() => setFilter('warning')}
                data-testid="button-filter-warning"
              >
                Warning
              </Button>
              <Button 
                variant={filter === 'info' ? 'secondary' : 'outline'} 
                size="sm"
                onClick={() => setFilter('info')}
                data-testid="button-filter-info"
              >
                Info
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {displayAlerts.length === 0 ? (
          <div className="text-center py-8">
            <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
            <p className="text-lg font-medium text-green-800">All Clear!</p>
            <p className="text-sm text-muted-foreground">No active alerts at this time</p>
          </div>
        ) : (
          <div className="space-y-4">
            {displayAlerts.slice(0, detailed ? undefined : 3).map((alert) => (
              <div
                key={alert.id}
                className={`p-4 rounded-lg ${getAlertBorder(alert.type)}`}
                data-testid={`alert-${alert.id}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3 flex-1">
                    {getAlertIcon(alert.type)}
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium">{alert.title}</h4>
                        <Badge variant={getAlertBadge(alert.type) as any} className="text-xs">
                          {alert.type.charAt(0).toUpperCase() + alert.type.slice(1)}
                        </Badge>
                        {alert.actionRequired && (
                          <Badge variant="outline" className="text-xs">
                            <Zap className="h-3 w-3 mr-1" />
                            Action Required
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">{alert.description}</p>
                      <div className="flex items-center gap-2">
                        <Clock className="h-3 w-3 text-muted-foreground" />
                        <span className="text-xs text-muted-foreground">{alert.timestamp}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-2 ml-4">
                    {alert.actionRequired && (
                      <Button size="sm" variant="outline" data-testid={`button-action-${alert.id}`}>
                        Take Action
                        <ChevronRight className="h-3 w-3 ml-1" />
                      </Button>
                    )}
                    {detailed && (
                      <Button size="sm" variant="ghost" data-testid={`button-details-${alert.id}`}>
                        <ExternalLink className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            ))}
            
            {!detailed && displayAlerts.length > 3 && (
              <div className="text-center pt-4">
                <Button variant="outline" size="sm" data-testid="button-view-all-alerts">
                  View All {displayAlerts.length} Alerts
                  <ChevronRight className="h-3 w-3 ml-1" />
                </Button>
              </div>
            )}
          </div>
        )}

        {detailed && (
          <div className="mt-6 pt-4 border-t">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="text-center p-3 bg-red-50 rounded-lg">
                <div className="text-2xl font-bold text-red-600">
                  {displayAlerts.filter(a => a.type === 'critical').length}
                </div>
                <div className="text-sm text-red-700">Critical Alerts</div>
              </div>
              <div className="text-center p-3 bg-yellow-50 rounded-lg">
                <div className="text-2xl font-bold text-yellow-600">
                  {displayAlerts.filter(a => a.type === 'warning').length}
                </div>
                <div className="text-sm text-yellow-700">Warning Alerts</div>
              </div>
              <div className="text-center p-3 bg-blue-50 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">
                  {displayAlerts.filter(a => a.type === 'info').length}
                </div>
                <div className="text-sm text-blue-700">Info Alerts</div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}