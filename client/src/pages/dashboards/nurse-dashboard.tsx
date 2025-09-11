import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { BrandedHeader } from "@/components/branded-header";
import { 
  Stethoscope, 
  Users, 
  Calendar, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  BarChart3, 
  UserPlus, 
  Settings, 
  MessageSquare, 
  Phone, 
  Activity, 
  ClipboardCheck, 
  Heart,
  RefreshCw,
  Target,
  Bell,
  TrendingUp,
  Download,
  Filter,
  Eye,
  Brain,
  Zap
} from "lucide-react";
import { MedicationTracker } from "@/components/operational/medication-tracker";
import { QuickActionsWidget } from "@/components/operational/quick-actions";
import { 
  MedicationAdherenceWidget,
  CarePlanningAnalyticsWidget,
  RealTimeAlertsWidget
} from "@/components/dashboard/specialized-analytics";
import { useState, useEffect } from 'react';

export default function NurseDashboard() {
  const [dashboardView, setDashboardView] = useState<'overview' | 'clinical' | 'analytics'>('overview');
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState('60');

  const { data: nurseMetrics } = useQuery({
    queryKey: ['/api/nurse/metrics'],
    queryFn: async () => {
      const res = await fetch('/api/nurse/metrics', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      return res.json();
    },
    refetchInterval: autoRefresh ? parseInt(refreshInterval) * 1000 : false
  });

  const { data: clinicalAlerts } = useQuery({
    queryKey: ['/api/nurse/clinical-alerts'],
    queryFn: async () => {
      const res = await fetch('/api/nurse/clinical-alerts', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      return res.json();
    },
    refetchInterval: autoRefresh ? 30000 : false
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <BrandedHeader 
            title="Clinical Care Hub" 
            subtitle="Advanced patient care monitoring and clinical analytics" 
          />
          {autoRefresh && (
            <div className="flex items-center space-x-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-sm text-green-600 font-medium">Live Updates</span>
            </div>
          )}
        </div>
        <div className="flex items-center space-x-3">
          <div className="flex items-center space-x-2">
            <Label htmlFor="nurse-auto-refresh" className="text-sm">Real-time</Label>
            <Switch 
              id="nurse-auto-refresh"
              checked={autoRefresh} 
              onCheckedChange={setAutoRefresh}
              data-testid="switch-nurse-auto-refresh"
            />
          </div>
          <Select value={refreshInterval} onValueChange={setRefreshInterval}>
            <SelectTrigger className="w-20">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="30">30s</SelectItem>
              <SelectItem value="60">1m</SelectItem>
              <SelectItem value="300">5m</SelectItem>
            </SelectContent>
          </Select>
          <Select value={dashboardView} onValueChange={(value) => setDashboardView(value as 'overview' | 'clinical' | 'analytics')}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="overview">Overview</SelectItem>
              <SelectItem value="clinical">Clinical</SelectItem>
              <SelectItem value="analytics">Analytics</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" data-testid="button-patient-assessments">
            <ClipboardCheck className="h-4 w-4 mr-2" />
            Assessments
          </Button>
          <Button variant="outline" data-testid="button-vital-signs">
            <Activity className="h-4 w-4 mr-2" />
            Vital Signs
          </Button>
          <Button data-testid="button-nurse-settings">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Real-time Clinical Alerts */}
      {dashboardView === 'clinical' && (
        <div className="mb-6">
          <RealTimeAlertsWidget />
        </div>
      )}

      {/* Enhanced Clinical Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card data-testid="card-assigned-clients" className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Assigned Clients</CardTitle>
            <Users className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-700">{nurseMetrics?.patientsToday || 24}</div>
            <div className="flex items-center mt-2">
              <TrendingUp className="h-3 w-3 text-green-500 mr-1" />
              <p className="text-xs text-green-600">+3 new this week</p>
            </div>
            <p className="text-xs text-muted-foreground">Active care plans</p>
          </CardContent>
        </Card>

        <Card data-testid="card-todays-visits" className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Visits</CardTitle>
            <Calendar className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-700">{nurseMetrics?.completedVisits || 18}</div>
            <div className="flex items-center justify-between text-xs mt-2">
              <span>Completed: {nurseMetrics?.completedVisits || 18}</span>
              <span>Pending: {nurseMetrics?.pendingVisits || 6}</span>
            </div>
            <Progress value={75} className="h-1 mt-2" />
          </CardContent>
        </Card>

        <Card data-testid="card-clinical-alerts" className="bg-gradient-to-br from-red-50 to-orange-50 border-red-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Critical Alerts</CardTitle>
            <AlertTriangle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-700">{nurseMetrics?.criticalAlerts || 5}</div>
            <div className="flex items-center mt-2">
              <Bell className="h-3 w-3 text-red-500 mr-1 animate-pulse" />
              <p className="text-xs text-red-600">Immediate attention</p>
            </div>
            <Badge variant="destructive" className="text-xs mt-1">High Priority</Badge>
          </CardContent>
        </Card>

        <Card data-testid="card-medication-reviews" className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Med Reviews Due</CardTitle>
            <Stethoscope className="h-4 w-4 text-purple-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-700">{nurseMetrics?.medicationReminders || 12}</div>
            <div className="flex items-center mt-2">
              <Clock className="h-3 w-3 text-orange-500 mr-1" />
              <p className="text-xs text-orange-600">Within 7 days</p>
            </div>
            <p className="text-xs text-muted-foreground">Overdue: 3</p>
          </CardContent>
        </Card>
      </div>

      {/* Today's Clinical Schedule */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-clinical-schedule">
          <CardHeader>
            <CardTitle>Today's Clinical Schedule</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="flex justify-between items-center p-3 bg-green-50 rounded border-l-4 border-green-500">
                <div>
                  <p className="text-sm font-medium">Mrs. Sharma - Wound Care</p>
                  <p className="text-xs text-muted-foreground">9:00 AM - Completed</p>
                  <p className="text-xs text-green-600">Healing well, dressing changed</p>
                </div>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </div>
              <div className="flex justify-between items-center p-3 bg-green-50 rounded border-l-4 border-green-500">
                <div>
                  <p className="text-sm font-medium">Mr. Patel - Medication Review</p>
                  <p className="text-xs text-muted-foreground">11:30 AM - Completed</p>
                  <p className="text-xs text-green-600">Dosage adjusted, family informed</p>
                </div>
                <CheckCircle className="h-4 w-4 text-green-500" />
              </div>
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded border-l-4 border-blue-500">
                <div>
                  <p className="text-sm font-medium">Mrs. Khan - Physiotherapy</p>
                  <p className="text-xs text-muted-foreground">2:00 PM - In Progress</p>
                  <p className="text-xs text-blue-600">Mobility exercises in progress</p>
                </div>
                <Clock className="h-4 w-4 text-blue-500" />
              </div>
              <div className="flex justify-between items-center p-3 bg-gray-50 rounded border-l-4 border-gray-500">
                <div>
                  <p className="text-sm font-medium">Mr. Singh - Health Assessment</p>
                  <p className="text-xs text-muted-foreground">4:30 PM - Scheduled</p>
                  <p className="text-xs text-gray-600">Monthly review appointment</p>
                </div>
                <Calendar className="h-4 w-4 text-gray-500" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-clinical-alerts-detail">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              <span>Clinical Alerts</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-3 bg-red-50 rounded border-l-4 border-red-500">
                <p className="text-sm font-medium text-red-800">High Blood Pressure</p>
                <p className="text-xs text-red-600">Mrs. Gupta - 180/110 mmHg recorded</p>
                <p className="text-xs text-muted-foreground">2 hours ago</p>
              </div>
              <div className="p-3 bg-amber-50 rounded border-l-4 border-amber-500">
                <p className="text-sm font-medium text-amber-800">Medication Non-compliance</p>
                <p className="text-xs text-amber-600">Mr. Verma - Missed 3 doses this week</p>
                <p className="text-xs text-muted-foreground">4 hours ago</p>
              </div>
              <div className="p-3 bg-blue-50 rounded border-l-4 border-blue-500">
                <p className="text-sm font-medium text-blue-800">Review Required</p>
                <p className="text-xs text-blue-600">Mrs. Joshi - Cognitive assessment needed</p>
                <p className="text-xs text-muted-foreground">6 hours ago</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Nurse KPIs & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-nurse-kpis">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5" />
              <span>Clinical KPIs</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm">Clinical Compliance</span>
                <span className="text-sm font-medium text-green-600">98%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Client Satisfaction</span>
                <span className="text-sm font-medium text-green-600">4.9/5</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Documentation Rate</span>
                <span className="text-sm font-medium text-green-600">96%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Clinical Incidents</span>
                <span className="text-sm font-medium text-green-600">0 this month</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-quick-actions">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-vital-signs">
                <Activity className="w-5 h-5 mb-1" />
                <span className="text-xs">Vital Signs</span>
              </Button>
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-medication-admin">
                <Stethoscope className="w-5 h-5 mb-1" />
                <span className="text-xs">Medication Admin</span>
              </Button>
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-wound-assessment">
                <Heart className="w-5 h-5 mb-1" />
                <span className="text-xs">Wound Assessment</span>
              </Button>
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-emergency-contact">
                <Phone className="w-5 h-5 mb-1" />
                <span className="text-xs">Emergency Contact</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Clinical Communications & Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-clinical-communications">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <MessageSquare className="h-5 w-5" />
              <span>Clinical Updates</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-3 bg-red-50 rounded border-l-4 border-red-500">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-red-800">Urgent: Vital Sign Alert</p>
                    <p className="text-xs text-red-600">Mrs. Gupta - High BP needs immediate attention</p>
                  </div>
                  <Button variant="outline" size="sm" data-testid="button-respond-alert">
                    <Activity className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="p-3 bg-amber-50 rounded border-l-4 border-amber-500">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-amber-800">Medication Review</p>
                    <p className="text-xs text-amber-600">5 patients need medication reviews this week</p>
                  </div>
                  <Button variant="outline" size="sm" data-testid="button-schedule-review">
                    <ClipboardCheck className="w-4 h-4" />
                  </Button>
                </div>
              </div>
              <div className="p-3 bg-blue-50 rounded border-l-4 border-blue-500">
                <div className="flex justify-between items-start">
                  <div>
                    <p className="text-sm font-medium text-blue-800">Clinical Training</p>
                    <p className="text-xs text-blue-600">New protocol training available online</p>
                  </div>
                  <Button variant="outline" size="sm" data-testid="button-access-training">
                    <Users className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-clinical-performance">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Stethoscope className="h-5 w-5" />
              <span>Performance Summary</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-green-50 rounded cursor-pointer hover:bg-green-100 transition-colors" data-testid="stat-clinical-compliance">
                <div className="text-xl font-bold text-green-600">98%</div>
                <div className="text-sm text-green-800">Clinical Compliance</div>
              </div>
              <div className="text-center p-4 bg-blue-50 rounded cursor-pointer hover:bg-blue-100 transition-colors" data-testid="stat-client-satisfaction">
                <div className="text-xl font-bold text-blue-600">4.9</div>
                <div className="text-sm text-blue-800">Client Satisfaction</div>
              </div>
              <div className="text-center p-4 bg-purple-50 rounded cursor-pointer hover:bg-purple-100 transition-colors" data-testid="stat-documentation-rate">
                <div className="text-xl font-bold text-purple-600">96%</div>
                <div className="text-sm text-purple-800">Documentation Rate</div>
              </div>
              <div className="text-center p-4 bg-orange-50 rounded cursor-pointer hover:bg-orange-100 transition-colors" data-testid="stat-incidents">
                <div className="text-xl font-bold text-orange-600">0</div>
                <div className="text-sm text-orange-800">Clinical Incidents</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Advanced Clinical Analytics Based on View */}
      {dashboardView === 'analytics' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold text-foreground flex items-center">
              <Brain className="h-5 w-5 mr-2 text-purple-600" />
              Clinical Intelligence & Analytics
            </h3>
            <div className="flex items-center space-x-2">
              <Button variant="outline" size="sm" data-testid="button-export-clinical-data">
                <Download className="h-4 w-4 mr-2" />
                Export Clinical Data
              </Button>
              <Button variant="outline" size="sm" data-testid="button-clinical-reports">
                <BarChart3 className="h-4 w-4 mr-2" />
                Generate Report
              </Button>
            </div>
          </div>
          
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            <MedicationAdherenceWidget />
            <CarePlanningAnalyticsWidget />
          </div>
          
          {/* Clinical Performance Summary */}
          <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200">
            <CardHeader>
              <CardTitle className="text-sm font-medium flex items-center">
                <Target className="h-4 w-4 mr-2 text-blue-600" />
                Clinical Performance Metrics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
                <div>
                  <div className="text-2xl font-bold text-blue-700">98.5%</div>
                  <div className="text-xs text-muted-foreground">Clinical Compliance</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-green-700">4.9/5</div>
                  <div className="text-xs text-muted-foreground">Patient Satisfaction</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-purple-700">96%</div>
                  <div className="text-xs text-muted-foreground">Documentation Rate</div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-orange-700">2.3min</div>
                  <div className="text-xs text-muted-foreground">Avg Response Time</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Enhanced Operational Widgets */}
      {dashboardView === 'overview' && (
        <div>
          {/* Quick Actions for Daily Operations */}
          <QuickActionsWidget />

          {/* Medication Management */}
          <MedicationTracker />
        </div>
      )}

      {dashboardView === 'clinical' && (
        <div className="space-y-6">
          {/* Medication Adherence Focus */}
          <MedicationAdherenceWidget />
          
          {/* Quick Actions for Daily Operations */}
          <QuickActionsWidget />

          {/* Enhanced Medication Management */}
          <MedicationTracker />
        </div>
      )}
      {/* Dashboard Summary Footer */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-emerald-50 to-green-50 border border-emerald-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Clinical Excellence</p>
                <p className="text-xl font-bold text-emerald-700">98.5%</p>
              </div>
              <Target className="h-8 w-8 text-emerald-600" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Active Patients</p>
                <p className="text-xl font-bold text-blue-700">{nurseMetrics?.patientsToday || 24}</p>
              </div>
              <Users className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-50 to-violet-50 border border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Care Quality</p>
                <p className="text-xl font-bold text-purple-700">4.9/5</p>
              </div>
              <Heart className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-orange-50 to-red-50 border border-orange-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">Efficiency Score</p>
                <p className="text-xl font-bold text-orange-700">94.2%</p>
              </div>
              <Zap className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}