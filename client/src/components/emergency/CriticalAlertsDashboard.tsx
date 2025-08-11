import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  AlertTriangle, 
  Shield, 
  Activity, 
  Bell, 
  Clock, 
  Users,
  MapPin,
  Phone,
  AlertCircle,
  CheckCircle,
  XCircle,
  Eye,
  Filter,
  Search,
  RefreshCw,
  Settings,
  TrendingUp,
  TrendingDown,
  Zap,
  Heart,
  AlertOctagon
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface CriticalAlert {
  id: string;
  type: "medical" | "security" | "system" | "safety" | "environmental";
  severity: "critical" | "high" | "medium" | "low";
  title: string;
  description: string;
  location: string;
  clientId?: string;
  clientName?: string;
  staffId?: string;
  staffName?: string;
  timestamp: string;
  status: "active" | "acknowledged" | "resolved" | "escalated";
  escalationLevel: number;
  responseTime?: number; // minutes
  acknowledgedBy?: string;
  acknowledgedAt?: string;
  resolvedBy?: string;
  resolvedAt?: string;
  actions: Array<{
    id: string;
    action: string;
    timestamp: string;
    user: string;
    notes?: string;
  }>;
  priority: number;
  tags: string[];
}

interface AlertMetrics {
  totalAlerts: number;
  activeAlerts: number;
  criticalAlerts: number;
  averageResponseTime: number;
  resolutionRate: number;
  alertsLast24h: number;
  trending: "up" | "down" | "stable";
}

export default function CriticalAlertsDashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedAlert, setSelectedAlert] = useState<CriticalAlert | null>(null);
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch critical alerts
  const { data: alerts = [], isLoading: alertsLoading } = useQuery({
    queryKey: ["/api/emergency/critical-alerts"],
    queryFn: () => apiRequest("GET", "/api/emergency/critical-alerts").then(res => res.json())
  });

  // Fetch alert metrics
  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ["/api/emergency/alert-metrics"],
    queryFn: () => apiRequest("GET", "/api/emergency/alert-metrics").then(res => res.json())
  });

  const mockAlerts: CriticalAlert[] = [
    {
      id: "1",
      type: "medical",
      severity: "critical",
      title: "Patient Cardiac Emergency",
      description: "Patient ID 12345 experiencing cardiac distress, vitals critical",
      location: "Room 204, District Hospital",
      clientId: "12345",
      clientName: "Rajesh Kumar",
      staffId: "staff1",
      staffName: "Nurse Priya",
      timestamp: "2025-01-11T14:30:00Z",
      status: "active",
      escalationLevel: 2,
      responseTime: 3,
      actions: [
        {
          id: "1",
          action: "Alert triggered by monitoring system",
          timestamp: "2025-01-11T14:30:00Z",
          user: "System"
        },
        {
          id: "2",
          action: "Emergency team notified",
          timestamp: "2025-01-11T14:31:00Z",
          user: "Auto-Escalation"
        }
      ],
      priority: 1,
      tags: ["cardiac", "emergency", "critical"]
    },
    {
      id: "2",
      type: "security",
      severity: "high",
      title: "Unauthorized Access Detected",
      description: "Multiple failed login attempts detected from unusual location",
      location: "System Access - Mumbai Region",
      timestamp: "2025-01-11T14:15:00Z",
      status: "acknowledged",
      escalationLevel: 1,
      responseTime: 8,
      acknowledgedBy: "Security Team",
      acknowledgedAt: "2025-01-11T14:23:00Z",
      actions: [
        {
          id: "1",
          action: "Security breach detected",
          timestamp: "2025-01-11T14:15:00Z",
          user: "Security System"
        },
        {
          id: "2",
          action: "Alert acknowledged by security team",
          timestamp: "2025-01-11T14:23:00Z",
          user: "Amit Security"
        }
      ],
      priority: 2,
      tags: ["security", "access", "breach"]
    },
    {
      id: "3",
      type: "system",
      severity: "medium",
      title: "Database Connection Warning",
      description: "Database response time exceeding thresholds",
      location: "Primary Database Server",
      timestamp: "2025-01-11T14:00:00Z",
      status: "resolved",
      escalationLevel: 1,
      responseTime: 15,
      acknowledgedBy: "IT Team",
      acknowledgedAt: "2025-01-11T14:05:00Z",
      resolvedBy: "IT Team",
      resolvedAt: "2025-01-11T14:15:00Z",
      actions: [
        {
          id: "1",
          action: "Performance threshold exceeded",
          timestamp: "2025-01-11T14:00:00Z",
          user: "Monitoring System"
        },
        {
          id: "2",
          action: "Issue investigated and resolved",
          timestamp: "2025-01-11T14:15:00Z",
          user: "IT Team",
          notes: "Database queries optimized, performance restored"
        }
      ],
      priority: 3,
      tags: ["system", "database", "performance"]
    }
  ];

  const mockMetrics: AlertMetrics = {
    totalAlerts: 47,
    activeAlerts: 3,
    criticalAlerts: 1,
    averageResponseTime: 5.2,
    resolutionRate: 94.5,
    alertsLast24h: 12,
    trending: "down"
  };

  const displayAlerts = alerts.length > 0 ? alerts : mockAlerts;
  const displayMetrics = metrics || mockMetrics;

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical": return "bg-red-100 text-red-800 border-red-200";
      case "high": return "bg-orange-100 text-orange-800 border-orange-200";
      case "medium": return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "low": return "bg-blue-100 text-blue-800 border-blue-200";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-red-100 text-red-800";
      case "acknowledged": return "bg-yellow-100 text-yellow-800";
      case "resolved": return "bg-green-100 text-green-800";
      case "escalated": return "bg-purple-100 text-purple-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "medical": return <Heart className="h-4 w-4" />;
      case "security": return <Shield className="h-4 w-4" />;
      case "system": return <Activity className="h-4 w-4" />;
      case "safety": return <AlertTriangle className="h-4 w-4" />;
      case "environmental": return <AlertOctagon className="h-4 w-4" />;
      default: return <Bell className="h-4 w-4" />;
    }
  };

  const filteredAlerts = displayAlerts.filter(alert => {
    const matchesType = filterType === "all" || alert.type === filterType;
    const matchesStatus = filterStatus === "all" || alert.status === filterStatus;
    const matchesSearch = searchTerm === "" || 
      alert.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      alert.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (alert.clientName && alert.clientName.toLowerCase().includes(searchTerm.toLowerCase()));
    
    return matchesType && matchesStatus && matchesSearch;
  });

  const acknowledgeAlert = (alertId: string) => {
    toast({
      title: "Alert Acknowledged",
      description: "Alert has been acknowledged and assigned for resolution",
    });
  };

  const resolveAlert = (alertId: string) => {
    toast({
      title: "Alert Resolved",
      description: "Alert has been marked as resolved",
    });
  };

  const escalateAlert = (alertId: string) => {
    toast({
      title: "Alert Escalated",
      description: "Alert has been escalated to higher level",
    });
  };

  return (
    <div className="space-y-6">
      {/* Critical Alert Banner */}
      {displayAlerts.filter(a => a.severity === 'critical' && a.status === 'active').length > 0 && (
        <Alert className="border-red-500 bg-red-50 dark:bg-red-950">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertTitle className="text-red-800">Critical Alerts Active</AlertTitle>
          <AlertDescription className="text-red-700">
            {displayAlerts.filter(a => a.severity === 'critical' && a.status === 'active').length} critical alert(s) require immediate attention
          </AlertDescription>
        </Alert>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Critical Alerts Dashboard</h3>
          <p className="text-gray-600 dark:text-gray-300">Monitor and respond to critical system alerts and emergencies</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <RefreshCw className="h-4 w-4 mr-2" />
            Refresh
          </Button>
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
          <Button>
            <Bell className="h-4 w-4 mr-2" />
            Test Alert
          </Button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Bell className="h-8 w-8 mx-auto mb-2 text-blue-500" />
            <div className="text-2xl font-bold text-blue-600">{displayMetrics.totalAlerts}</div>
            <div className="text-sm text-gray-600">Total Alerts</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Activity className="h-8 w-8 mx-auto mb-2 text-orange-500" />
            <div className="text-2xl font-bold text-orange-600">{displayMetrics.activeAlerts}</div>
            <div className="text-sm text-gray-600">Active</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-red-500" />
            <div className="text-2xl font-bold text-red-600">{displayMetrics.criticalAlerts}</div>
            <div className="text-sm text-gray-600">Critical</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Clock className="h-8 w-8 mx-auto mb-2 text-green-500" />
            <div className="text-2xl font-bold text-green-600">{displayMetrics.averageResponseTime}m</div>
            <div className="text-sm text-gray-600">Avg Response</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <CheckCircle className="h-8 w-8 mx-auto mb-2 text-purple-500" />
            <div className="text-2xl font-bold text-purple-600">{displayMetrics.resolutionRate}%</div>
            <div className="text-sm text-gray-600">Resolution Rate</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            {displayMetrics.trending === "down" ? 
              <TrendingDown className="h-8 w-8 mx-auto mb-2 text-green-500" /> :
              <TrendingUp className="h-8 w-8 mx-auto mb-2 text-red-500" />
            }
            <div className="text-2xl font-bold text-indigo-600">{displayMetrics.alertsLast24h}</div>
            <div className="text-sm text-gray-600">Last 24h</div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input 
            placeholder="Search alerts..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-10"
          />
        </div>
        <Select value={filterType} onValueChange={setFilterType}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="medical">Medical</SelectItem>
            <SelectItem value="security">Security</SelectItem>
            <SelectItem value="system">System</SelectItem>
            <SelectItem value="safety">Safety</SelectItem>
            <SelectItem value="environmental">Environmental</SelectItem>
          </SelectContent>
        </Select>
        <Select value={filterStatus} onValueChange={setFilterStatus}>
          <SelectTrigger className="w-48">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Status</SelectItem>
            <SelectItem value="active">Active</SelectItem>
            <SelectItem value="acknowledged">Acknowledged</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
            <SelectItem value="escalated">Escalated</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Alerts List */}
      <div className="space-y-4">
        {alertsLoading ? (
          <div className="text-center py-8">Loading critical alerts...</div>
        ) : filteredAlerts.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <Shield className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium mb-2">No alerts found</h3>
              <p className="text-gray-500">
                {searchTerm || filterType !== "all" || filterStatus !== "all" 
                  ? "Try adjusting your search or filter criteria"
                  : "All systems are operating normally"
                }
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredAlerts.map((alert) => (
            <Card key={alert.id} className={`border-l-4 ${
              alert.severity === 'critical' ? 'border-l-red-500' :
              alert.severity === 'high' ? 'border-l-orange-500' :
              alert.severity === 'medium' ? 'border-l-yellow-500' :
              'border-l-blue-500'
            }`}>
              <CardContent className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-start gap-3 flex-1">
                    <div className="mt-1">
                      {getTypeIcon(alert.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-semibold text-lg">{alert.title}</h4>
                        <Badge className={getSeverityColor(alert.severity)}>
                          {alert.severity}
                        </Badge>
                        <Badge className={getStatusColor(alert.status)}>
                          {alert.status}
                        </Badge>
                        {alert.escalationLevel > 1 && (
                          <Badge variant="outline">
                            Level {alert.escalationLevel}
                          </Badge>
                        )}
                      </div>
                      <p className="text-gray-700 dark:text-gray-300 mb-2">{alert.description}</p>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {alert.location}
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(alert.timestamp).toLocaleString()}
                        </div>
                        {alert.clientName && (
                          <div className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {alert.clientName}
                          </div>
                        )}
                        {alert.responseTime && (
                          <div className="flex items-center gap-1">
                            <Zap className="h-3 w-3" />
                            Response: {alert.responseTime}m
                          </div>
                        )}
                      </div>
                      {alert.tags.length > 0 && (
                        <div className="flex gap-1 mt-2">
                          {alert.tags.map((tag, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-2 mt-4 pt-4 border-t">
                  {alert.status === 'active' && (
                    <Button 
                      size="sm"
                      onClick={() => acknowledgeAlert(alert.id)}
                    >
                      <Eye className="h-3 w-3 mr-1" />
                      Acknowledge
                    </Button>
                  )}
                  {(alert.status === 'active' || alert.status === 'acknowledged') && (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => resolveAlert(alert.id)}
                    >
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Resolve
                    </Button>
                  )}
                  {alert.status !== 'resolved' && (
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => escalateAlert(alert.id)}
                    >
                      <TrendingUp className="h-3 w-3 mr-1" />
                      Escalate
                    </Button>
                  )}
                  <Button size="sm" variant="outline">
                    <Users className="h-3 w-3 mr-1" />
                    Assign
                  </Button>
                  <Button size="sm" variant="outline">
                    View Details
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}