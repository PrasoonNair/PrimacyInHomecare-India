import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { 
  Moon, 
  Sun, 
  Phone, 
  Clock, 
  Users, 
  Calendar,
  AlertTriangle,
  CheckCircle,
  PhoneCall,
  MessageSquare,
  Settings,
  Shield,
  Activity,
  Timer,
  UserCheck,
  Bell,
  MapPin,
  FileText,
  TrendingUp,
  Search,
  Filter,
  Plus
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface AfterHoursStaff {
  id: string;
  name: string;
  role: string;
  specialization: string[];
  phone: string;
  email: string;
  availability: {
    monday: { start: string; end: string; available: boolean };
    tuesday: { start: string; end: string; available: boolean };
    wednesday: { start: string; end: string; available: boolean };
    thursday: { start: string; end: string; available: boolean };
    friday: { start: string; end: string; available: boolean };
    saturday: { start: string; end: string; available: boolean };
    sunday: { start: string; end: string; available: boolean };
  };
  currentStatus: "available" | "busy" | "off_duty";
  responseTime: number; // minutes
  successRate: number; // percentage
  totalCalls: number;
  languages: string[];
  certifications: string[];
}

interface AfterHoursCall {
  id: string;
  callId: string;
  clientId: string;
  clientName: string;
  phoneNumber: string;
  timestamp: string;
  type: "emergency" | "urgent" | "routine" | "information";
  category: "medical" | "technical" | "billing" | "general";
  status: "active" | "completed" | "transferred" | "missed";
  assignedStaff?: string;
  duration?: number; // minutes
  resolution: "resolved" | "escalated" | "follow_up_required" | "pending";
  notes?: string;
  priority: number;
  location?: string;
  followUpScheduled?: string;
}

interface SupportMetrics {
  totalCalls: number;
  activeCalls: number;
  averageResponseTime: number;
  resolutionRate: number;
  staffOnDuty: number;
  callsLast24h: number;
  missedCalls: number;
  avgCallDuration: number;
}

interface SupportSchedule {
  id: string;
  date: string;
  shift: "night" | "weekend" | "holiday";
  startTime: string;
  endTime: string;
  primaryStaff: string[];
  backupStaff: string[];
  specialCoverage: {
    medical: string[];
    technical: string[];
    language: { [key: string]: string[] };
  };
  callVolume: number;
  status: "scheduled" | "active" | "completed";
}

export default function AfterHoursSupport() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [filterType, setFilterType] = useState("all");
  const [filterStatus, setFilterStatus] = useState("all");
  const [searchTerm, setSearchTerm] = useState("");

  // Fetch after-hours staff
  const { data: staff = [], isLoading: staffLoading } = useQuery({
    queryKey: ["/api/emergency/after-hours-staff"],
    queryFn: () => apiRequest("GET", "/api/emergency/after-hours-staff").then(res => res.json())
  });

  // Fetch after-hours calls
  const { data: calls = [], isLoading: callsLoading } = useQuery({
    queryKey: ["/api/emergency/after-hours-calls"],
    queryFn: () => apiRequest("GET", "/api/emergency/after-hours-calls").then(res => res.json())
  });

  // Fetch support metrics
  const { data: metrics, isLoading: metricsLoading } = useQuery({
    queryKey: ["/api/emergency/after-hours-metrics"],
    queryFn: () => apiRequest("GET", "/api/emergency/after-hours-metrics").then(res => res.json())
  });

  // Fetch support schedule
  const { data: schedules = [], isLoading: schedulesLoading } = useQuery({
    queryKey: ["/api/emergency/after-hours-schedule"],
    queryFn: () => apiRequest("GET", "/api/emergency/after-hours-schedule").then(res => res.json())
  });

  const mockStaff: AfterHoursStaff[] = [
    {
      id: "1",
      name: "Dr. Priya Sharma",
      role: "On-Call Physician",
      specialization: ["Emergency Medicine", "Geriatrics"],
      phone: "+91-9876543210",
      email: "priya.sharma@mycareteam.com",
      availability: {
        monday: { start: "18:00", end: "08:00", available: true },
        tuesday: { start: "18:00", end: "08:00", available: true },
        wednesday: { start: "18:00", end: "08:00", available: false },
        thursday: { start: "18:00", end: "08:00", available: true },
        friday: { start: "18:00", end: "08:00", available: true },
        saturday: { start: "00:00", end: "23:59", available: true },
        sunday: { start: "00:00", end: "23:59", available: true }
      },
      currentStatus: "available",
      responseTime: 3.5,
      successRate: 96.5,
      totalCalls: 247,
      languages: ["English", "Hindi", "Malayalam"],
      certifications: ["BLS", "ACLS", "Geriatric Emergency Medicine"]
    },
    {
      id: "2",
      name: "Nurse Raj Kumar",
      role: "Night Shift Nurse",
      specialization: ["Critical Care", "Patient Assessment"],
      phone: "+91-9876543211",
      email: "raj.kumar@mycareteam.com",
      availability: {
        monday: { start: "20:00", end: "06:00", available: true },
        tuesday: { start: "20:00", end: "06:00", available: true },
        wednesday: { start: "20:00", end: "06:00", available: true },
        thursday: { start: "20:00", end: "06:00", available: true },
        friday: { start: "20:00", end: "06:00", available: true },
        saturday: { start: "20:00", end: "06:00", available: false },
        sunday: { start: "20:00", end: "06:00", available: false }
      },
      currentStatus: "available",
      responseTime: 2.8,
      successRate: 94.2,
      totalCalls: 189,
      languages: ["English", "Hindi"],
      certifications: ["BLS", "Critical Care Nursing"]
    },
    {
      id: "3",
      name: "IT Support - Amit Tech",
      role: "Technical Support",
      specialization: ["System Issues", "Device Support"],
      phone: "+91-9876543212",
      email: "amit.tech@mycareteam.com",
      availability: {
        monday: { start: "22:00", end: "06:00", available: true },
        tuesday: { start: "22:00", end: "06:00", available: true },
        wednesday: { start: "22:00", end: "06:00", available: true },
        thursday: { start: "22:00", end: "06:00", available: true },
        friday: { start: "22:00", end: "06:00", available: true },
        saturday: { start: "00:00", end: "23:59", available: true },
        sunday: { start: "00:00", end: "23:59", available: true }
      },
      currentStatus: "busy",
      responseTime: 8.2,
      successRate: 89.7,
      totalCalls: 156,
      languages: ["English", "Hindi"],
      certifications: ["IT Support Certification", "Network Troubleshooting"]
    }
  ];

  const mockCalls: AfterHoursCall[] = [
    {
      id: "1",
      callId: "AH-2025-001",
      clientId: "client1",
      clientName: "Rajesh Kumar",
      phoneNumber: "+91-9876543220",
      timestamp: "2025-01-11T23:30:00Z",
      type: "emergency",
      category: "medical",
      status: "active",
      assignedStaff: "Dr. Priya Sharma",
      priority: 1,
      location: "Koramangala, Bangalore",
      resolution: "pending",
      notes: "Patient experiencing chest pain, ambulance dispatched"
    },
    {
      id: "2",
      callId: "AH-2025-002",
      clientId: "client2",
      clientName: "Lakshmi Devi",
      phoneNumber: "+91-9876543221",
      timestamp: "2025-01-11T22:15:00Z",
      type: "urgent",
      category: "medical",
      status: "completed",
      assignedStaff: "Nurse Raj Kumar",
      duration: 12,
      priority: 2,
      location: "Whitefield, Bangalore",
      resolution: "resolved",
      notes: "Medication confusion clarified, follow-up scheduled"
    },
    {
      id: "3",
      callId: "AH-2025-003",
      clientId: "client3",
      clientName: "Suresh Reddy",
      phoneNumber: "+91-9876543222",
      timestamp: "2025-01-11T21:45:00Z",
      type: "routine",
      category: "technical",
      status: "completed",
      assignedStaff: "IT Support - Amit Tech",
      duration: 18,
      priority: 3,
      resolution: "resolved",
      notes: "App login issue resolved, password reset completed"
    }
  ];

  const mockMetrics: SupportMetrics = {
    totalCalls: 73,
    activeCalls: 2,
    averageResponseTime: 4.2,
    resolutionRate: 92.3,
    staffOnDuty: 3,
    callsLast24h: 15,
    missedCalls: 2,
    avgCallDuration: 8.5
  };

  const mockSchedules: SupportSchedule[] = [
    {
      id: "1",
      date: "2025-01-11",
      shift: "night",
      startTime: "18:00",
      endTime: "06:00",
      primaryStaff: ["Dr. Priya Sharma", "Nurse Raj Kumar"],
      backupStaff: ["Dr. Secondary", "Nurse Backup"],
      specialCoverage: {
        medical: ["Dr. Priya Sharma"],
        technical: ["IT Support - Amit Tech"],
        language: {
          "Hindi": ["Dr. Priya Sharma", "Nurse Raj Kumar"],
          "Malayalam": ["Dr. Priya Sharma"],
          "English": ["Dr. Priya Sharma", "Nurse Raj Kumar", "IT Support - Amit Tech"]
        }
      },
      callVolume: 15,
      status: "active"
    }
  ];

  const displayStaff = staff.length > 0 ? staff : mockStaff;
  const displayCalls = calls.length > 0 ? calls : mockCalls;
  const displayMetrics = metrics || mockMetrics;
  const displaySchedules = schedules.length > 0 ? schedules : mockSchedules;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "available": return "bg-green-100 text-green-800";
      case "busy": return "bg-yellow-100 text-yellow-800";
      case "off_duty": return "bg-gray-100 text-gray-800";
      case "active": return "bg-blue-100 text-blue-800";
      case "completed": return "bg-green-100 text-green-800";
      case "transferred": return "bg-purple-100 text-purple-800";
      case "missed": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case "emergency": return "bg-red-100 text-red-800";
      case "urgent": return "bg-orange-100 text-orange-800";
      case "routine": return "bg-blue-100 text-blue-800";
      case "information": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getCurrentShift = () => {
    const now = new Date();
    const hour = now.getHours();
    const isWeekend = now.getDay() === 0 || now.getDay() === 6;
    
    if (isWeekend) return "weekend";
    if (hour >= 18 || hour < 6) return "night";
    return "day";
  };

  const filteredCalls = displayCalls.filter(call => {
    const matchesType = filterType === "all" || call.type === filterType;
    const matchesStatus = filterStatus === "all" || call.status === filterStatus;
    const matchesSearch = searchTerm === "" || 
      call.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      call.callId.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesType && matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Moon className="h-6 w-6 text-indigo-600" />
            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">After-Hours Support</h3>
            <Badge className="bg-indigo-100 text-indigo-800">
              {getCurrentShift()} Shift
            </Badge>
          </div>
          <p className="text-gray-600 dark:text-gray-300">24/7 support coverage for emergency and urgent care needs</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline">
            <Calendar className="h-4 w-4 mr-2" />
            Schedule
          </Button>
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
          <Button>
            <Phone className="h-4 w-4 mr-2" />
            Call Support
          </Button>
        </div>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
        <Card>
          <CardContent className="p-4 text-center">
            <Phone className="h-8 w-8 mx-auto mb-2 text-blue-500" />
            <div className="text-2xl font-bold text-blue-600">{displayMetrics.totalCalls}</div>
            <div className="text-sm text-gray-600">Total Calls</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Activity className="h-8 w-8 mx-auto mb-2 text-orange-500" />
            <div className="text-2xl font-bold text-orange-600">{displayMetrics.activeCalls}</div>
            <div className="text-sm text-gray-600">Active</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Timer className="h-8 w-8 mx-auto mb-2 text-green-500" />
            <div className="text-2xl font-bold text-green-600">{displayMetrics.averageResponseTime}m</div>
            <div className="text-sm text-gray-600">Avg Response</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <CheckCircle className="h-8 w-8 mx-auto mb-2 text-purple-500" />
            <div className="text-2xl font-bold text-purple-600">{displayMetrics.resolutionRate}%</div>
            <div className="text-sm text-gray-600">Resolution</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Users className="h-8 w-8 mx-auto mb-2 text-indigo-500" />
            <div className="text-2xl font-bold text-indigo-600">{displayMetrics.staffOnDuty}</div>
            <div className="text-sm text-gray-600">Staff On Duty</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <TrendingUp className="h-8 w-8 mx-auto mb-2 text-pink-500" />
            <div className="text-2xl font-bold text-pink-600">{displayMetrics.callsLast24h}</div>
            <div className="text-sm text-gray-600">Last 24h</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-red-500" />
            <div className="text-2xl font-bold text-red-600">{displayMetrics.missedCalls}</div>
            <div className="text-sm text-gray-600">Missed</div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Clock className="h-8 w-8 mx-auto mb-2 text-teal-500" />
            <div className="text-2xl font-bold text-teal-600">{displayMetrics.avgCallDuration}m</div>
            <div className="text-sm text-gray-600">Avg Duration</div>
          </CardContent>
        </Card>
      </div>

      {/* After-Hours Support Management */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList>
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="calls">Active Calls ({displayCalls.filter(c => c.status === 'active').length})</TabsTrigger>
          <TabsTrigger value="staff">On-Duty Staff ({displayStaff.filter(s => s.currentStatus !== 'off_duty').length})</TabsTrigger>
          <TabsTrigger value="schedule">Schedule</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="space-y-6">
          {/* Current Shift Overview */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Moon className="h-5 w-5" />
                Current Shift Overview
              </CardTitle>
              <CardDescription>Real-time status of after-hours support operations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-medium mb-2">Staff Coverage</h4>
                  <div className="space-y-2">
                    {displayStaff.filter(s => s.currentStatus !== 'off_duty').map((member) => (
                      <div key={member.id} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <div className="flex items-center gap-2">
                          <UserCheck className="h-4 w-4" />
                          <span className="text-sm">{member.name}</span>
                        </div>
                        <Badge className={getStatusColor(member.currentStatus)}>
                          {member.currentStatus.replace('_', ' ')}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-2">Active Incidents</h4>
                  <div className="space-y-2">
                    {displayCalls.filter(c => c.status === 'active').map((call) => (
                      <div key={call.id} className="p-2 bg-orange-50 rounded">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium">{call.clientName}</span>
                          <Badge className={getTypeColor(call.type)}>
                            {call.type}
                          </Badge>
                        </div>
                        <div className="text-xs text-gray-600">
                          {call.assignedStaff} • {new Date(call.timestamp).toLocaleTimeString()}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-2">Language Coverage</h4>
                  <div className="space-y-2">
                    {displaySchedules[0]?.specialCoverage.language && Object.entries(displaySchedules[0].specialCoverage.language).map(([lang, staff]) => (
                      <div key={lang} className="flex items-center justify-between p-2 bg-blue-50 rounded">
                        <span className="text-sm">{lang}</span>
                        <span className="text-xs text-gray-600">{staff.length} staff</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Latest after-hours support activities</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {displayCalls.slice(0, 5).map((call) => (
                  <div key={call.id} className="flex items-center justify-between p-3 border rounded">
                    <div className="flex items-center gap-3">
                      <Phone className="h-4 w-4 text-gray-500" />
                      <div>
                        <div className="font-medium">{call.clientName}</div>
                        <div className="text-sm text-gray-600">
                          {call.category} • {new Date(call.timestamp).toLocaleString()}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge className={getTypeColor(call.type)}>
                        {call.type}
                      </Badge>
                      <Badge className={getStatusColor(call.status)}>
                        {call.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calls" className="space-y-4">
          {/* Filters */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
              <Input 
                placeholder="Search calls..." 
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
                <SelectItem value="emergency">Emergency</SelectItem>
                <SelectItem value="urgent">Urgent</SelectItem>
                <SelectItem value="routine">Routine</SelectItem>
                <SelectItem value="information">Information</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="transferred">Transferred</SelectItem>
                <SelectItem value="missed">Missed</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Calls List */}
          <div className="space-y-4">
            {filteredCalls.map((call) => (
              <Card key={call.id} className={`border-l-4 ${
                call.type === 'emergency' ? 'border-l-red-500' :
                call.type === 'urgent' ? 'border-l-orange-500' :
                'border-l-blue-500'
              }`}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-3 flex-1">
                      <Phone className="h-5 w-5 mt-1 text-gray-500" />
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-semibold text-lg">{call.clientName}</h4>
                          <Badge className={getTypeColor(call.type)}>
                            {call.type}
                          </Badge>
                          <Badge className={getStatusColor(call.status)}>
                            {call.status}
                          </Badge>
                          <Badge variant="outline">
                            {call.callId}
                          </Badge>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {new Date(call.timestamp).toLocaleString()}
                          </div>
                          <div className="flex items-center gap-1">
                            <Users className="h-3 w-3" />
                            {call.assignedStaff || "Unassigned"}
                          </div>
                          <div className="flex items-center gap-1">
                            <PhoneCall className="h-3 w-3" />
                            {call.phoneNumber}
                          </div>
                          {call.location && (
                            <div className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {call.location}
                            </div>
                          )}
                          {call.duration && (
                            <div className="flex items-center gap-1">
                              <Timer className="h-3 w-3" />
                              Duration: {call.duration}m
                            </div>
                          )}
                        </div>
                        {call.notes && (
                          <p className="text-sm text-gray-700 mt-2 p-2 bg-gray-50 rounded">
                            {call.notes}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 pt-4 border-t">
                    {call.status === 'active' && (
                      <>
                        <Button size="sm">
                          <PhoneCall className="h-3 w-3 mr-1" />
                          Join Call
                        </Button>
                        <Button size="sm" variant="outline">
                          <Users className="h-3 w-3 mr-1" />
                          Transfer
                        </Button>
                      </>
                    )}
                    <Button size="sm" variant="outline">
                      <FileText className="h-3 w-3 mr-1" />
                      Notes
                    </Button>
                    <Button size="sm" variant="outline">
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="staff" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayStaff.map((member) => (
              <Card key={member.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <UserCheck className="h-8 w-8 text-blue-500" />
                      <div>
                        <h4 className="font-semibold">{member.name}</h4>
                        <p className="text-sm text-gray-600">{member.role}</p>
                      </div>
                    </div>
                    <Badge className={getStatusColor(member.currentStatus)}>
                      {member.currentStatus.replace('_', ' ')}
                    </Badge>
                  </div>
                  
                  <div className="space-y-3">
                    <div>
                      <h5 className="font-medium text-sm mb-1">Specializations</h5>
                      <div className="flex flex-wrap gap-1">
                        {member.specialization.map((spec, index) => (
                          <Badge key={index} variant="secondary" className="text-xs">
                            {spec}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <div>
                      <h5 className="font-medium text-sm mb-1">Languages</h5>
                      <div className="flex flex-wrap gap-1">
                        {member.languages.map((lang, index) => (
                          <Badge key={index} variant="outline" className="text-xs">
                            {lang}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Response Time:</span>
                        <span className="ml-2 font-medium">{member.responseTime}m</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Success Rate:</span>
                        <span className="ml-2 font-medium text-green-600">{member.successRate}%</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Total Calls:</span>
                        <span className="ml-2 font-medium">{member.totalCalls}</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex gap-2 mt-6 pt-4 border-t">
                    <Button size="sm">
                      <PhoneCall className="h-3 w-3 mr-1" />
                      Contact
                    </Button>
                    <Button size="sm" variant="outline">
                      <Calendar className="h-3 w-3 mr-1" />
                      Schedule
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="schedule" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>After-Hours Coverage Schedule</CardTitle>
              <CardDescription>Manage staff schedules for after-hours support</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {displaySchedules.map((schedule) => (
                  <div key={schedule.id} className="p-4 border rounded">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <Calendar className="h-5 w-5" />
                        <span className="font-medium">{schedule.date}</span>
                        <Badge className={getStatusColor(schedule.status)}>
                          {schedule.status}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-600">
                        {schedule.startTime} - {schedule.endTime}
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h5 className="font-medium text-sm mb-2">Primary Staff</h5>
                        <div className="space-y-1">
                          {schedule.primaryStaff.map((staff, index) => (
                            <div key={index} className="text-sm p-1 bg-blue-50 rounded">
                              {staff}
                            </div>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <h5 className="font-medium text-sm mb-2">Backup Staff</h5>
                        <div className="space-y-1">
                          {schedule.backupStaff.map((staff, index) => (
                            <div key={index} className="text-sm p-1 bg-gray-50 rounded">
                              {staff}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Call Volume Trends</CardTitle>
                <CardDescription>After-hours call patterns over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-64 flex items-center justify-center text-gray-500">
                  Chart: Call volume trends would be displayed here
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle>Response Time Analysis</CardTitle>
                <CardDescription>Staff response performance metrics</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {displayStaff.map((member) => (
                    <div key={member.id} className="flex justify-between items-center">
                      <span className="text-sm">{member.name}</span>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-medium">{member.responseTime}m</span>
                        <div className="w-20 bg-gray-200 rounded-full h-2">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ width: `${Math.min((10 - member.responseTime) / 10 * 100, 100)}%` }}
                          ></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}