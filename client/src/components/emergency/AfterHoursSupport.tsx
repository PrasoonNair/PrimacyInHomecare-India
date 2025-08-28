import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Switch } from "@/components/ui/switch";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { 
  Moon, 
  Phone, 
  Users, 
  Clock,
  AlertCircle,
  Shield,
  Calendar,
  MessageSquare,
  Bell,
  MapPin,
  Activity,
  UserCheck,
  Settings,
  ChevronRight
} from "lucide-react";

interface OnCallStaff {
  id: string;
  name: string;
  role: string;
  specialization: string;
  phone: string;
  shift: string;
  status: 'available' | 'busy' | 'offline';
  responseTime: number;
  location: string;
}

interface AfterHoursProtocol {
  id: string;
  type: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  description: string;
  steps: string[];
  contactOrder: string[];
}

interface AfterHoursIncident {
  id: string;
  time: Date;
  type: string;
  clientName: string;
  handledBy: string;
  resolutionTime: number;
  status: 'resolved' | 'escalated' | 'pending';
}

const AfterHoursSupport = () => {
  const { toast } = useToast();
  const [afterHoursMode, setAfterHoursMode] = useState(true);
  const [selectedStaff, setSelectedStaff] = useState<OnCallStaff | null>(null);

  // Mock data for on-call staff
  const onCallStaff: OnCallStaff[] = [
    {
      id: '1',
      name: 'Dr. Anjali Mehta',
      role: 'On-Call Physician',
      specialization: 'Emergency Medicine',
      phone: '+91 98765 43210',
      shift: '8 PM - 8 AM',
      status: 'available',
      responseTime: 5,
      location: 'Mumbai Central'
    },
    {
      id: '2',
      name: 'Nurse Rajesh Kumar',
      role: 'Night Supervisor',
      specialization: 'Critical Care',
      phone: '+91 98765 43211',
      shift: '7 PM - 7 AM',
      status: 'available',
      responseTime: 10,
      location: 'Andheri West'
    },
    {
      id: '3',
      name: 'Paramedic Priya Singh',
      role: 'Emergency Response',
      specialization: 'Trauma Care',
      phone: '+91 98765 43212',
      shift: '6 PM - 6 AM',
      status: 'busy',
      responseTime: 15,
      location: 'Bandra'
    },
    {
      id: '4',
      name: 'Dr. Venkat Rao',
      role: 'Backup Physician',
      specialization: 'General Medicine',
      phone: '+91 98765 43213',
      shift: 'On-Call',
      status: 'available',
      responseTime: 20,
      location: 'Powai'
    }
  ];

  // Protocol templates
  const protocols: AfterHoursProtocol[] = [
    {
      id: '1',
      type: 'Medical Emergency',
      priority: 'critical',
      description: 'Life-threatening medical situation requiring immediate response',
      steps: [
        'Contact on-call physician immediately',
        'Dispatch emergency response team if available',
        'Call ambulance (108) if required',
        'Notify family members',
        'Document incident in system'
      ],
      contactOrder: ['On-Call Physician', 'Night Supervisor', 'Emergency Services']
    },
    {
      id: '2',
      type: 'Fall Detection',
      priority: 'high',
      description: 'Client has fallen and requires assessment',
      steps: [
        'Contact client via emergency phone',
        'If no response, dispatch nearest available staff',
        'Assess for injuries remotely if possible',
        'Call emergency services if serious',
        'Update care plan accordingly'
      ],
      contactOrder: ['Night Supervisor', 'On-Call Physician', 'Emergency Response']
    },
    {
      id: '3',
      type: 'Medication Issue',
      priority: 'medium',
      description: 'Missed medication or dosage concerns',
      steps: [
        'Review medication schedule',
        'Contact on-call nurse for guidance',
        'Arrange emergency medication delivery if critical',
        'Document in medication log',
        'Schedule follow-up for morning'
      ],
      contactOrder: ['Night Supervisor', 'On-Call Physician']
    }
  ];

  // Recent incidents
  const recentIncidents: AfterHoursIncident[] = [
    {
      id: '1',
      time: new Date(Date.now() - 2 * 60 * 60000),
      type: 'Fall Alert',
      clientName: 'Mrs. Sharma',
      handledBy: 'Nurse Rajesh Kumar',
      resolutionTime: 25,
      status: 'resolved'
    },
    {
      id: '2',
      time: new Date(Date.now() - 5 * 60 * 60000),
      type: 'Medication Query',
      clientName: 'Mr. Patel',
      handledBy: 'Dr. Anjali Mehta',
      resolutionTime: 10,
      status: 'resolved'
    },
    {
      id: '3',
      time: new Date(Date.now() - 24 * 60 * 60000),
      type: 'Chest Pain',
      clientName: 'Mrs. Reddy',
      handledBy: 'Emergency Services',
      resolutionTime: 45,
      status: 'escalated'
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-500';
      case 'busy': return 'bg-yellow-500';
      case 'offline': return 'bg-gray-500';
      default: return 'bg-gray-400';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-600 text-white';
      case 'high': return 'bg-orange-500 text-white';
      case 'medium': return 'bg-yellow-500 text-white';
      case 'low': return 'bg-blue-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const handleCallStaff = (staff: OnCallStaff) => {
    toast({
      title: `Calling ${staff.name}`,
      description: `Connecting to ${staff.phone}...`,
    });
  };

  const handleActivateProtocol = (protocol: AfterHoursProtocol) => {
    toast({
      title: "Protocol Activated",
      description: `${protocol.type} protocol has been initiated`,
      variant: "destructive"
    });
  };

  return (
    <div className="space-y-6">
      {/* Header with Mode Toggle */}
      <Card>
        <CardHeader>
          <div className="flex justify-between items-center">
            <div>
              <CardTitle className="text-2xl flex items-center gap-2">
                <Moon className="h-6 w-6" />
                After-Hours Support System
              </CardTitle>
              <CardDescription>24/7 emergency support and on-call management</CardDescription>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Label htmlFor="after-hours-mode">After-Hours Mode</Label>
                <Switch
                  id="after-hours-mode"
                  checked={afterHoursMode}
                  onCheckedChange={setAfterHoursMode}
                />
              </div>
              <Badge className={afterHoursMode ? "bg-green-500" : "bg-gray-500"}>
                {afterHoursMode ? "ACTIVE" : "INACTIVE"}
              </Badge>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Current Status Alert */}
      {afterHoursMode && (
        <Alert className="border-blue-600 bg-blue-50">
          <AlertCircle className="h-4 w-4 text-blue-600" />
          <AlertTitle>After-Hours Mode Active</AlertTitle>
          <AlertDescription>
            Emergency support system is active. All critical alerts will be routed to on-call staff.
            Current time: {new Date().toLocaleTimeString()} IST
          </AlertDescription>
        </Alert>
      )}

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>On-Call Staff</CardDescription>
            <CardTitle className="text-3xl">{onCallStaff.filter(s => s.status === 'available').length}</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Tonight's Incidents</CardDescription>
            <CardTitle className="text-3xl">3</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Avg Response Time</CardDescription>
            <CardTitle className="text-3xl">8 min</CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Coverage Areas</CardDescription>
            <CardTitle className="text-3xl">12</CardTitle>
          </CardHeader>
        </Card>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* On-Call Staff */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>On-Call Staff</CardTitle>
            <CardDescription>Available emergency responders</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[400px]">
              <div className="space-y-3">
                {onCallStaff.map(staff => (
                  <Card 
                    key={staff.id}
                    className="cursor-pointer hover:shadow-md transition-shadow"
                    onClick={() => setSelectedStaff(staff)}
                  >
                    <CardContent className="p-3">
                      <div className="flex justify-between items-start">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-sm">{staff.name}</p>
                            <Badge className={`${getStatusColor(staff.status)} text-white text-xs`}>
                              {staff.status}
                            </Badge>
                          </div>
                          <p className="text-xs text-gray-600">{staff.role}</p>
                          <p className="text-xs text-gray-500">{staff.specialization}</p>
                          <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {staff.shift}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {staff.location}
                            </span>
                          </div>
                        </div>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleCallStaff(staff);
                          }}
                        >
                          <Phone className="h-3 w-3" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Protocols and Incidents */}
        <Card className="lg:col-span-2">
          <CardContent className="p-0">
            <Tabs defaultValue="protocols">
              <CardHeader>
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="protocols">Protocols</TabsTrigger>
                  <TabsTrigger value="incidents">Recent Incidents</TabsTrigger>
                  <TabsTrigger value="escalation">Escalation</TabsTrigger>
                </TabsList>
              </CardHeader>

              <div className="p-6 pt-0">
                <TabsContent value="protocols" className="space-y-4">
                  {protocols.map(protocol => (
                    <Card key={protocol.id}>
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h4 className="font-semibold">{protocol.type}</h4>
                            <p className="text-sm text-gray-600 mt-1">{protocol.description}</p>
                          </div>
                          <Badge className={getPriorityColor(protocol.priority)}>
                            {protocol.priority.toUpperCase()}
                          </Badge>
                        </div>
                        
                        <div className="space-y-2">
                          <p className="text-xs font-medium text-gray-500">RESPONSE STEPS:</p>
                          <ol className="text-xs space-y-1">
                            {protocol.steps.map((step, index) => (
                              <li key={index} className="flex items-start gap-2">
                                <span className="font-medium text-gray-500">{index + 1}.</span>
                                <span>{step}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                        
                        <div className="flex justify-between items-center mt-4">
                          <div className="text-xs text-gray-500">
                            Contact Order: {protocol.contactOrder.join(' → ')}
                          </div>
                          <Button 
                            size="sm" 
                            variant="destructive"
                            onClick={() => handleActivateProtocol(protocol)}
                          >
                            Activate
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </TabsContent>

                <TabsContent value="incidents" className="space-y-4">
                  <ScrollArea className="h-[400px]">
                    <div className="space-y-3">
                      {recentIncidents.map(incident => (
                        <Card key={incident.id}>
                          <CardContent className="p-4">
                            <div className="flex justify-between items-start">
                              <div className="space-y-2">
                                <div className="flex items-center gap-2">
                                  <p className="font-semibold text-sm">{incident.type}</p>
                                  <Badge className={
                                    incident.status === 'resolved' ? 'bg-green-500 text-white' :
                                    incident.status === 'escalated' ? 'bg-red-500 text-white' :
                                    'bg-yellow-500 text-white'
                                  }>
                                    {incident.status}
                                  </Badge>
                                </div>
                                <div className="space-y-1 text-xs text-gray-600">
                                  <p>Client: {incident.clientName}</p>
                                  <p>Handled by: {incident.handledBy}</p>
                                  <p>Resolution time: {incident.resolutionTime} minutes</p>
                                </div>
                              </div>
                              <div className="text-right">
                                <p className="text-xs text-gray-500">
                                  {new Date(incident.time).toLocaleTimeString()}
                                </p>
                                <p className="text-xs text-gray-400">
                                  {new Date(incident.time).toLocaleDateString()}
                                </p>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </ScrollArea>
                </TabsContent>

                <TabsContent value="escalation" className="space-y-4">
                  <Alert>
                    <Shield className="h-4 w-4" />
                    <AlertTitle>Escalation Matrix</AlertTitle>
                    <AlertDescription>
                      Automatic escalation triggers after specified time thresholds
                    </AlertDescription>
                  </Alert>

                  <div className="space-y-3">
                    <Card>
                      <CardContent className="p-4">
                        <h4 className="font-semibold text-sm mb-3">Level 1 - Immediate Response (0-5 min)</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600">Primary Contact</span>
                            <span className="font-medium">On-Call Staff</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600">Response Required</span>
                            <span className="font-medium">Acknowledgement</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-4">
                        <h4 className="font-semibold text-sm mb-3">Level 2 - Supervisor Alert (5-10 min)</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600">Escalate To</span>
                            <span className="font-medium">Night Supervisor</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600">Action</span>
                            <span className="font-medium">Dispatch backup team</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>

                    <Card>
                      <CardContent className="p-4">
                        <h4 className="font-semibold text-sm mb-3">Level 3 - Management Alert (10+ min)</h4>
                        <div className="space-y-2 text-sm">
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600">Escalate To</span>
                            <span className="font-medium">District Manager</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-gray-600">Action</span>
                            <span className="font-medium">Emergency services + Management</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="flex gap-2">
                    <Button className="flex-1" variant="outline">
                      <Settings className="h-4 w-4 mr-2" />
                      Configure Thresholds
                    </Button>
                    <Button className="flex-1" variant="outline">
                      <Bell className="h-4 w-4 mr-2" />
                      Test Escalation
                    </Button>
                  </div>
                </TabsContent>
              </div>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AfterHoursSupport;