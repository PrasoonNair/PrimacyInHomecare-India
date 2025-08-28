import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { 
  AlertTriangle, 
  Bell, 
  CheckCircle2, 
  Clock, 
  Heart,
  Phone,
  MapPin,
  User,
  Siren,
  Activity,
  Shield,
  ChevronRight
} from "lucide-react";

interface CriticalAlert {
  id: string;
  type: 'medical' | 'safety' | 'system' | 'staff' | 'client';
  severity: 'critical' | 'high' | 'medium';
  title: string;
  description: string;
  location?: string;
  clientName?: string;
  assignedTo?: string;
  timestamp: Date;
  status: 'active' | 'acknowledged' | 'resolved';
  responseTime?: number;
  escalationLevel: number;
}

const CriticalAlertsDashboard = () => {
  const { toast } = useToast();
  const [alerts, setAlerts] = useState<CriticalAlert[]>([]);
  const [selectedAlert, setSelectedAlert] = useState<CriticalAlert | null>(null);
  const [filterStatus, setFilterStatus] = useState<'all' | 'active' | 'acknowledged' | 'resolved'>('active');

  // Mock data for demonstration
  useEffect(() => {
    const mockAlerts: CriticalAlert[] = [
      {
        id: '1',
        type: 'medical',
        severity: 'critical',
        title: 'Fall Detection - Urgent Response Required',
        description: 'Client has fallen in bathroom. Immediate medical attention required.',
        location: 'Mumbai - Andheri West',
        clientName: 'Ramesh Patel',
        assignedTo: 'Dr. Sharma',
        timestamp: new Date(Date.now() - 5 * 60000),
        status: 'active',
        escalationLevel: 2
      },
      {
        id: '2',
        type: 'safety',
        severity: 'high',
        title: 'Medication Missed - Critical Dose',
        description: 'Client missed insulin dose. Care worker unable to reach location.',
        location: 'Delhi - Vasant Kunj',
        clientName: 'Sushma Singh',
        assignedTo: 'Nurse Gupta',
        timestamp: new Date(Date.now() - 15 * 60000),
        status: 'acknowledged',
        responseTime: 8,
        escalationLevel: 1
      },
      {
        id: '3',
        type: 'staff',
        severity: 'high',
        title: 'Care Worker No-Show',
        description: 'Assigned care worker has not arrived for scheduled visit.',
        location: 'Bangalore - Koramangala',
        clientName: 'Meera Krishnan',
        timestamp: new Date(Date.now() - 30 * 60000),
        status: 'active',
        escalationLevel: 1
      },
      {
        id: '4',
        type: 'client',
        severity: 'medium',
        title: 'Client Unresponsive to Calls',
        description: 'Unable to reach client for scheduled check-in.',
        location: 'Chennai - T Nagar',
        clientName: 'Venkat Rao',
        timestamp: new Date(Date.now() - 45 * 60000),
        status: 'resolved',
        responseTime: 25,
        escalationLevel: 0
      }
    ];
    setAlerts(mockAlerts);
  }, []);

  const filteredAlerts = alerts.filter(alert => {
    if (filterStatus === 'all') return true;
    return alert.status === filterStatus;
  });

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'medical': return <Heart className="h-5 w-5" />;
      case 'safety': return <Shield className="h-5 w-5" />;
      case 'system': return <Activity className="h-5 w-5" />;
      case 'staff': return <User className="h-5 w-5" />;
      case 'client': return <User className="h-5 w-5" />;
      default: return <AlertTriangle className="h-5 w-5" />;
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'bg-red-600 text-white';
      case 'high': return 'bg-orange-500 text-white';
      case 'medium': return 'bg-yellow-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-red-600 bg-red-50';
      case 'acknowledged': return 'text-yellow-600 bg-yellow-50';
      case 'resolved': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const handleAcknowledge = (alertId: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId 
        ? { ...alert, status: 'acknowledged' as const, responseTime: Math.floor(Math.random() * 10) + 1 }
        : alert
    ));
    toast({
      title: "Alert Acknowledged",
      description: "Response team has been notified",
    });
  };

  const handleResolve = (alertId: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId 
        ? { ...alert, status: 'resolved' as const }
        : alert
    ));
    toast({
      title: "Alert Resolved",
      description: "Issue has been successfully resolved",
    });
  };

  const handleEscalate = (alertId: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId 
        ? { ...alert, escalationLevel: alert.escalationLevel + 1 }
        : alert
    ));
    toast({
      title: "Alert Escalated",
      description: "Alert has been escalated to higher management",
      variant: "destructive"
    });
  };

  // Statistics
  const activeCount = alerts.filter(a => a.status === 'active').length;
  const criticalCount = alerts.filter(a => a.severity === 'critical' && a.status === 'active').length;
  const avgResponseTime = alerts
    .filter(a => a.responseTime)
    .reduce((acc, a) => acc + (a.responseTime || 0), 0) / 
    alerts.filter(a => a.responseTime).length || 0;

  return (
    <div className="space-y-6">
      {/* Header Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="border-red-200 bg-red-50">
          <CardHeader className="pb-2">
            <CardDescription>Active Alerts</CardDescription>
            <CardTitle className="text-3xl text-red-600">{activeCount}</CardTitle>
          </CardHeader>
        </Card>
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader className="pb-2">
            <CardDescription>Critical</CardDescription>
            <CardTitle className="text-3xl text-orange-600">{criticalCount}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Avg Response Time</CardDescription>
            <CardTitle className="text-3xl">{avgResponseTime.toFixed(1)} min</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Resolution Rate</CardDescription>
            <CardTitle className="text-3xl">87%</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Critical Alert Banner */}
      {criticalCount > 0 && (
        <Alert className="border-red-600 bg-red-50">
          <Siren className="h-4 w-4 text-red-600" />
          <AlertTitle className="text-red-900">Critical Alerts Active</AlertTitle>
          <AlertDescription className="text-red-800">
            {criticalCount} critical alert{criticalCount > 1 ? 's' : ''} require immediate attention
          </AlertDescription>
        </Alert>
      )}

      {/* Main Dashboard */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-2xl">Critical Alerts Dashboard</CardTitle>
              <CardDescription>Real-time emergency and critical incident monitoring</CardDescription>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm">
                <Bell className="h-4 w-4 mr-2" />
                Test Alert
              </Button>
              <Button size="sm" className="bg-red-600 hover:bg-red-700">
                <Phone className="h-4 w-4 mr-2" />
                Emergency Line
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={filterStatus} onValueChange={(v) => setFilterStatus(v as any)}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="all">All Alerts</TabsTrigger>
              <TabsTrigger value="active">Active</TabsTrigger>
              <TabsTrigger value="acknowledged">Acknowledged</TabsTrigger>
              <TabsTrigger value="resolved">Resolved</TabsTrigger>
            </TabsList>

            <TabsContent value={filterStatus} className="mt-4">
              <ScrollArea className="h-[500px]">
                <div className="space-y-4">
                  {filteredAlerts.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                      <CheckCircle2 className="h-12 w-12 mx-auto mb-4 text-green-500" />
                      <p>No {filterStatus !== 'all' ? filterStatus : ''} alerts at this time</p>
                    </div>
                  ) : (
                    filteredAlerts.map(alert => (
                      <Card 
                        key={alert.id} 
                        className={`cursor-pointer hover:shadow-lg transition-shadow ${
                          alert.status === 'active' ? 'border-red-300' : ''
                        }`}
                        onClick={() => setSelectedAlert(alert)}
                      >
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-2">
                                <Badge className={getSeverityColor(alert.severity)}>
                                  {alert.severity.toUpperCase()}
                                </Badge>
                                <Badge className={getStatusColor(alert.status)}>
                                  {alert.status}
                                </Badge>
                                {alert.escalationLevel > 0 && (
                                  <Badge variant="outline">
                                    Escalation Level {alert.escalationLevel}
                                  </Badge>
                                )}
                              </div>
                              
                              <div className="flex items-start gap-2">
                                {getAlertIcon(alert.type)}
                                <div className="flex-1">
                                  <h4 className="font-semibold text-lg">{alert.title}</h4>
                                  <p className="text-gray-600 mt-1">{alert.description}</p>
                                  
                                  <div className="flex flex-wrap gap-4 mt-3 text-sm text-gray-500">
                                    {alert.clientName && (
                                      <span className="flex items-center gap-1">
                                        <User className="h-3 w-3" />
                                        {alert.clientName}
                                      </span>
                                    )}
                                    {alert.location && (
                                      <span className="flex items-center gap-1">
                                        <MapPin className="h-3 w-3" />
                                        {alert.location}
                                      </span>
                                    )}
                                    <span className="flex items-center gap-1">
                                      <Clock className="h-3 w-3" />
                                      {new Date(alert.timestamp).toLocaleTimeString()}
                                    </span>
                                    {alert.responseTime && (
                                      <span className="flex items-center gap-1 text-green-600">
                                        <CheckCircle2 className="h-3 w-3" />
                                        Response: {alert.responseTime} min
                                      </span>
                                    )}
                                  </div>
                                </div>
                              </div>
                            </div>
                            
                            <div className="flex flex-col gap-2 ml-4">
                              {alert.status === 'active' && (
                                <>
                                  <Button 
                                    size="sm" 
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleAcknowledge(alert.id);
                                    }}
                                  >
                                    Acknowledge
                                  </Button>
                                  <Button 
                                    size="sm" 
                                    variant="destructive"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleEscalate(alert.id);
                                    }}
                                  >
                                    Escalate
                                  </Button>
                                </>
                              )}
                              {alert.status === 'acknowledged' && (
                                <Button 
                                  size="sm" 
                                  variant="success"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleResolve(alert.id);
                                  }}
                                >
                                  Resolve
                                </Button>
                              )}
                              <Button size="sm" variant="outline">
                                <ChevronRight className="h-4 w-4" />
                              </Button>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              </ScrollArea>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default CriticalAlertsDashboard;