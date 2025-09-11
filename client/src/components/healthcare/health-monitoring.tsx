import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  LineChart, 
  Line, 
  AreaChart, 
  Area,
  BarChart,
  Bar,
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  Legend, 
  ResponsiveContainer,
  ReferenceLine
} from 'recharts';
import { 
  Heart,
  Activity,
  Thermometer,
  Droplets,
  Wind,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Info,
  Calendar,
  Clock,
  Download,
  RefreshCw,
  Plus,
  Settings
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { websocketService } from '@/services/websocket-service';
import { format } from 'date-fns';

interface VitalSign {
  id: string;
  type: 'heartRate' | 'bloodPressure' | 'temperature' | 'oxygenSaturation' | 'respiratoryRate' | 'bloodGlucose';
  value: number | { systolic: number; diastolic: number };
  unit: string;
  timestamp: string;
  status: 'normal' | 'warning' | 'critical';
  notes?: string;
}

interface HealthTrend {
  date: string;
  heartRate: number;
  systolic: number;
  diastolic: number;
  temperature: number;
  oxygenSaturation: number;
  bloodGlucose?: number;
}

interface HealthAlert {
  id: string;
  type: 'critical' | 'warning' | 'info';
  message: string;
  timestamp: string;
  acknowledged: boolean;
}

export function HealthMonitoringDashboard({ clientId }: { clientId?: string }) {
  const [vitalSigns, setVitalSigns] = useState<VitalSign[]>([]);
  const [healthTrends, setHealthTrends] = useState<HealthTrend[]>([]);
  const [alerts, setAlerts] = useState<HealthAlert[]>([]);
  const [activeTab, setActiveTab] = useState('current');
  const [timeRange, setTimeRange] = useState<'24h' | '7d' | '30d'>('24h');
  const [isMonitoring, setIsMonitoring] = useState(true);
  const { toast } = useToast();

  useEffect(() => {
    loadVitalSigns();
    loadHealthTrends();
    loadHealthAlerts();
    
    // Subscribe to real-time vital updates
    const unsubscribe = websocketService.subscribe('vital-update', (data) => {
      handleVitalUpdate(data);
    });

    // Start continuous monitoring
    if (isMonitoring) {
      const interval = setInterval(() => {
        simulateVitalUpdate();
      }, 10000); // Update every 10 seconds for demo

      return () => {
        clearInterval(interval);
        unsubscribe();
      };
    }

    return () => unsubscribe();
  }, [clientId, isMonitoring]);

  const loadVitalSigns = () => {
    // Load current vital signs
    const currentVitals: VitalSign[] = [
      {
        id: '1',
        type: 'heartRate',
        value: 72,
        unit: 'bpm',
        timestamp: new Date().toISOString(),
        status: 'normal'
      },
      {
        id: '2',
        type: 'bloodPressure',
        value: { systolic: 120, diastolic: 80 },
        unit: 'mmHg',
        timestamp: new Date().toISOString(),
        status: 'normal'
      },
      {
        id: '3',
        type: 'temperature',
        value: 98.6,
        unit: '°F',
        timestamp: new Date().toISOString(),
        status: 'normal'
      },
      {
        id: '4',
        type: 'oxygenSaturation',
        value: 98,
        unit: '%',
        timestamp: new Date().toISOString(),
        status: 'normal'
      },
      {
        id: '5',
        type: 'respiratoryRate',
        value: 16,
        unit: 'breaths/min',
        timestamp: new Date().toISOString(),
        status: 'normal'
      },
      {
        id: '6',
        type: 'bloodGlucose',
        value: 95,
        unit: 'mg/dL',
        timestamp: new Date().toISOString(),
        status: 'normal'
      }
    ];
    
    setVitalSigns(currentVitals);
  };

  const loadHealthTrends = () => {
    // Generate trend data based on time range
    const trends: HealthTrend[] = [];
    const dataPoints = timeRange === '24h' ? 24 : timeRange === '7d' ? 7 : 30;
    
    for (let i = dataPoints - 1; i >= 0; i--) {
      const date = new Date();
      if (timeRange === '24h') {
        date.setHours(date.getHours() - i);
      } else {
        date.setDate(date.getDate() - i);
      }
      
      trends.push({
        date: date.toISOString(),
        heartRate: 65 + Math.random() * 20,
        systolic: 115 + Math.random() * 15,
        diastolic: 75 + Math.random() * 10,
        temperature: 97.5 + Math.random() * 2,
        oxygenSaturation: 95 + Math.random() * 5,
        bloodGlucose: 85 + Math.random() * 30
      });
    }
    
    setHealthTrends(trends);
  };

  const loadHealthAlerts = () => {
    const sampleAlerts: HealthAlert[] = [
      {
        id: '1',
        type: 'warning',
        message: 'Blood pressure slightly elevated (135/85 mmHg)',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        acknowledged: false
      },
      {
        id: '2',
        type: 'info',
        message: 'Medication reminder: Lisinopril due at 8:00 PM',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        acknowledged: true
      }
    ];
    
    setAlerts(sampleAlerts);
  };

  const simulateVitalUpdate = () => {
    // Simulate real-time vital sign updates
    const updatedVitals = vitalSigns.map(vital => {
      let newValue = vital.value;
      let newStatus = vital.status;
      
      if (vital.type === 'heartRate') {
        newValue = (vital.value as number) + (Math.random() - 0.5) * 5;
        newStatus = getHeartRateStatus(newValue as number);
      } else if (vital.type === 'bloodPressure') {
        const bp = vital.value as { systolic: number; diastolic: number };
        newValue = {
          systolic: bp.systolic + (Math.random() - 0.5) * 5,
          diastolic: bp.diastolic + (Math.random() - 0.5) * 3
        };
        newStatus = getBloodPressureStatus(newValue);
      }
      
      return {
        ...vital,
        value: newValue,
        status: newStatus,
        timestamp: new Date().toISOString()
      };
    });
    
    setVitalSigns(updatedVitals);
  };

  const handleVitalUpdate = (data: any) => {
    // Handle real-time vital updates from WebSocket
    const critical = data.status === 'critical';
    
    if (critical) {
      toast({
        title: "⚠️ Critical Vital Sign Alert",
        description: data.message,
        variant: "destructive",
      });
      
      // Add to alerts
      const newAlert: HealthAlert = {
        id: Date.now().toString(),
        type: 'critical',
        message: data.message,
        timestamp: new Date().toISOString(),
        acknowledged: false
      };
      setAlerts(prev => [newAlert, ...prev]);
    }
  };

  const getHeartRateStatus = (rate: number): 'normal' | 'warning' | 'critical' => {
    if (rate < 60 || rate > 100) return 'warning';
    if (rate < 50 || rate > 120) return 'critical';
    return 'normal';
  };

  const getBloodPressureStatus = (bp: { systolic: number; diastolic: number }): 'normal' | 'warning' | 'critical' => {
    if (bp.systolic > 140 || bp.diastolic > 90) return 'warning';
    if (bp.systolic > 160 || bp.diastolic > 100) return 'critical';
    if (bp.systolic < 90 || bp.diastolic < 60) return 'warning';
    return 'normal';
  };

  const getVitalIcon = (type: string) => {
    switch (type) {
      case 'heartRate': return <Heart className="h-5 w-5" />;
      case 'bloodPressure': return <Activity className="h-5 w-5" />;
      case 'temperature': return <Thermometer className="h-5 w-5" />;
      case 'oxygenSaturation': return <Droplets className="h-5 w-5" />;
      case 'respiratoryRate': return <Wind className="h-5 w-5" />;
      case 'bloodGlucose': return <Activity className="h-5 w-5" />;
      default: return <Activity className="h-5 w-5" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'normal': return 'text-green-600 bg-green-50';
      case 'warning': return 'text-yellow-600 bg-yellow-50';
      case 'critical': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const formatVitalValue = (vital: VitalSign) => {
    if (vital.type === 'bloodPressure') {
      const bp = vital.value as { systolic: number; diastolic: number };
      return `${bp.systolic}/${bp.diastolic}`;
    }
    return vital.value.toString();
  };

  const acknowledgeAlert = (alertId: string) => {
    setAlerts(prev => prev.map(alert => 
      alert.id === alertId ? { ...alert, acknowledged: true } : alert
    ));
  };

  return (
    <div className="space-y-6">
      {/* Header with Monitoring Status */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Health Monitoring Dashboard</h2>
          <p className="text-muted-foreground">Real-time vital signs and health tracking</p>
        </div>
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <div className={`w-2 h-2 rounded-full ${isMonitoring ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`} />
            <span className="text-sm">
              {isMonitoring ? 'Monitoring Active' : 'Monitoring Paused'}
            </span>
          </div>
          <Button 
            variant="outline"
            onClick={() => setIsMonitoring(!isMonitoring)}
            data-testid="button-toggle-monitoring"
          >
            {isMonitoring ? 'Pause' : 'Resume'} Monitoring
          </Button>
          <Button data-testid="button-export-health-data">
            <Download className="h-4 w-4 mr-2" />
            Export Data
          </Button>
        </div>
      </div>

      {/* Active Alerts */}
      {alerts.filter(a => !a.acknowledged && a.type !== 'info').length > 0 && (
        <Alert variant="destructive">
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Active Health Alerts</AlertTitle>
          <AlertDescription>
            <div className="space-y-2 mt-2">
              {alerts
                .filter(a => !a.acknowledged && a.type !== 'info')
                .map(alert => (
                  <div key={alert.id} className="flex items-center justify-between">
                    <span>{alert.message}</span>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => acknowledgeAlert(alert.id)}
                      data-testid={`button-acknowledge-${alert.id}`}
                    >
                      Acknowledge
                    </Button>
                  </div>
                ))}
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Current Vital Signs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {vitalSigns.map(vital => (
          <Card key={vital.id} className={vital.status !== 'normal' ? 'border-yellow-400' : ''}>
            <CardContent className="p-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-lg ${getStatusColor(vital.status)}`}>
                    {getVitalIcon(vital.type)}
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground capitalize">
                      {vital.type.replace(/([A-Z])/g, ' $1').trim()}
                    </p>
                    <p className="text-2xl font-bold">
                      {formatVitalValue(vital)} 
                      <span className="text-sm font-normal text-muted-foreground ml-1">
                        {vital.unit}
                      </span>
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {format(new Date(vital.timestamp), 'HH:mm:ss')}
                    </p>
                  </div>
                </div>
                <Badge variant={vital.status === 'normal' ? 'default' : vital.status === 'warning' ? 'secondary' : 'destructive'}>
                  {vital.status}
                </Badge>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Health Trends Tabs */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Health Trends</CardTitle>
              <CardDescription>Historical vital signs and patterns</CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <Button 
                variant={timeRange === '24h' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTimeRange('24h')}
                data-testid="button-range-24h"
              >
                24H
              </Button>
              <Button 
                variant={timeRange === '7d' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTimeRange('7d')}
                data-testid="button-range-7d"
              >
                7D
              </Button>
              <Button 
                variant={timeRange === '30d' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setTimeRange('30d')}
                data-testid="button-range-30d"
              >
                30D
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="vitals" data-testid="tab-vitals">Vital Signs</TabsTrigger>
              <TabsTrigger value="bloodPressure" data-testid="tab-blood-pressure">Blood Pressure</TabsTrigger>
              <TabsTrigger value="glucose" data-testid="tab-glucose">Glucose</TabsTrigger>
              <TabsTrigger value="alerts" data-testid="tab-alerts">Alert History</TabsTrigger>
            </TabsList>

            <TabsContent value="vitals" className="space-y-4">
              <ResponsiveContainer width="100%" height={300}>
                <LineChart data={healthTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(date) => format(new Date(date), timeRange === '24h' ? 'HH:mm' : 'MM/dd')}
                  />
                  <YAxis />
                  <Tooltip 
                    labelFormatter={(date) => format(new Date(date as string), 'PPpp')}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="heartRate" 
                    stroke="#ef4444" 
                    name="Heart Rate (bpm)"
                    strokeWidth={2}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="oxygenSaturation" 
                    stroke="#3b82f6" 
                    name="O₂ Saturation (%)"
                    strokeWidth={2}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="temperature" 
                    stroke="#f59e0b" 
                    name="Temperature (°F)"
                    strokeWidth={2}
                  />
                  <ReferenceLine y={98.6} stroke="#10b981" strokeDasharray="5 5" />
                </LineChart>
              </ResponsiveContainer>
            </TabsContent>

            <TabsContent value="bloodPressure" className="space-y-4">
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={healthTrends}>
                  <defs>
                    <linearGradient id="colorSystolic" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0.1}/>
                    </linearGradient>
                    <linearGradient id="colorDiastolic" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.1}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(date) => format(new Date(date), timeRange === '24h' ? 'HH:mm' : 'MM/dd')}
                  />
                  <YAxis domain={[60, 160]} />
                  <Tooltip 
                    labelFormatter={(date) => format(new Date(date as string), 'PPpp')}
                  />
                  <Legend />
                  <Area 
                    type="monotone" 
                    dataKey="systolic" 
                    stroke="#ef4444" 
                    fillOpacity={1}
                    fill="url(#colorSystolic)"
                    name="Systolic"
                  />
                  <Area 
                    type="monotone" 
                    dataKey="diastolic" 
                    stroke="#3b82f6" 
                    fillOpacity={1}
                    fill="url(#colorDiastolic)"
                    name="Diastolic"
                  />
                  <ReferenceLine y={140} stroke="#f59e0b" strokeDasharray="5 5" label="High BP" />
                  <ReferenceLine y={120} stroke="#10b981" strokeDasharray="5 5" label="Normal" />
                  <ReferenceLine y={90} stroke="#f59e0b" strokeDasharray="5 5" label="Low BP" />
                </AreaChart>
              </ResponsiveContainer>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="text-sm text-muted-foreground">Average Systolic</div>
                    <div className="text-2xl font-bold">125 mmHg</div>
                    <div className="flex items-center text-sm text-green-600">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Normal Range
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-sm text-muted-foreground">Average Diastolic</div>
                    <div className="text-2xl font-bold">82 mmHg</div>
                    <div className="flex items-center text-sm text-green-600">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Normal Range
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-sm text-muted-foreground">BP Variability</div>
                    <div className="text-2xl font-bold">Low</div>
                    <div className="flex items-center text-sm text-green-600">
                      <TrendingDown className="h-3 w-3 mr-1" />
                      Stable
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>

            <TabsContent value="glucose" className="space-y-4">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={healthTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis 
                    dataKey="date" 
                    tickFormatter={(date) => format(new Date(date), timeRange === '24h' ? 'HH:mm' : 'MM/dd')}
                  />
                  <YAxis domain={[60, 140]} />
                  <Tooltip 
                    labelFormatter={(date) => format(new Date(date as string), 'PPpp')}
                  />
                  <Legend />
                  <Bar 
                    dataKey="bloodGlucose" 
                    fill="#8b5cf6" 
                    name="Blood Glucose (mg/dL)"
                  />
                  <ReferenceLine y={100} stroke="#10b981" strokeDasharray="5 5" label="Target" />
                  <ReferenceLine y={126} stroke="#f59e0b" strokeDasharray="5 5" label="High" />
                  <ReferenceLine y={70} stroke="#f59e0b" strokeDasharray="5 5" label="Low" />
                </BarChart>
              </ResponsiveContainer>

              <Alert>
                <Info className="h-4 w-4" />
                <AlertTitle>Glucose Management Tips</AlertTitle>
                <AlertDescription>
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    <li>Monitor glucose levels before and after meals</li>
                    <li>Maintain consistent meal timing</li>
                    <li>Track carbohydrate intake</li>
                    <li>Regular physical activity helps control blood sugar</li>
                  </ul>
                </AlertDescription>
              </Alert>
            </TabsContent>

            <TabsContent value="alerts" className="space-y-4">
              <div className="space-y-3">
                {alerts.map(alert => (
                  <Card key={alert.id} className={alert.acknowledged ? 'opacity-60' : ''}>
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-3">
                          <div className={`p-1 rounded ${
                            alert.type === 'critical' ? 'bg-red-100' :
                            alert.type === 'warning' ? 'bg-yellow-100' :
                            'bg-blue-100'
                          }`}>
                            {alert.type === 'critical' ? (
                              <AlertTriangle className="h-4 w-4 text-red-600" />
                            ) : alert.type === 'warning' ? (
                              <AlertTriangle className="h-4 w-4 text-yellow-600" />
                            ) : (
                              <Info className="h-4 w-4 text-blue-600" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium">{alert.message}</p>
                            <p className="text-sm text-muted-foreground mt-1">
                              {format(new Date(alert.timestamp), 'PPpp')}
                            </p>
                          </div>
                        </div>
                        {alert.acknowledged ? (
                          <Badge variant="outline">Acknowledged</Badge>
                        ) : (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => acknowledgeAlert(alert.id)}
                            data-testid={`button-ack-alert-${alert.id}`}
                          >
                            Acknowledge
                          </Button>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}