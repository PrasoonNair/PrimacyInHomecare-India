import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { 
  AlertTriangle,
  Phone,
  MapPin,
  User,
  Clock,
  Siren,
  Heart,
  Shield,
  Activity,
  CheckCircle,
  XCircle,
  Info,
  Navigation,
  Users,
  MessageSquare,
  Bell,
  Zap,
  Loader2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { websocketService } from '@/services/websocket-service';
import { format } from 'date-fns';

interface EmergencyContact {
  id: string;
  name: string;
  relationship: string;
  phone: string;
  priority: number;
  notified?: boolean;
  responseTime?: string;
}

interface EmergencyIncident {
  id: string;
  type: 'medical' | 'fall' | 'cardiac' | 'respiratory' | 'other';
  severity: 'low' | 'medium' | 'high' | 'critical';
  clientName: string;
  clientId: string;
  location: string;
  timestamp: string;
  status: 'active' | 'responding' | 'resolved' | 'cancelled';
  responders?: string[];
  notes?: string;
  resolution?: string;
  responseTime?: number;
}

interface EmergencyProtocol {
  id: string;
  name: string;
  type: string;
  steps: string[];
  requiredPersonnel: number;
  estimatedTime: number;
}

export function EmergencyResponseSystem({ clientId }: { clientId?: string }) {
  const [emergencyActive, setEmergencyActive] = useState(false);
  const [isActivating, setIsActivating] = useState(false);
  const [incidents, setIncidents] = useState<EmergencyIncident[]>([]);
  const [contacts, setContacts] = useState<EmergencyContact[]>([]);
  const [protocols, setProtocols] = useState<EmergencyProtocol[]>([]);
  const [selectedProtocol, setSelectedProtocol] = useState<string>('');
  const [emergencyType, setEmergencyType] = useState<string>('medical');
  const [emergencyNotes, setEmergencyNotes] = useState('');
  const [showEmergencyDialog, setShowEmergencyDialog] = useState(false);
  const [countdown, setCountdown] = useState<number | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    loadEmergencyData();
    
    // Subscribe to emergency updates
    const unsubscribe = websocketService.subscribe('emergency-update', (data) => {
      handleEmergencyUpdate(data);
    });

    return () => unsubscribe();
  }, [clientId]);

  useEffect(() => {
    if (countdown !== null && countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (countdown === 0) {
      activateEmergencyProtocol();
    }
  }, [countdown]);

  const loadEmergencyData = () => {
    // Load emergency contacts
    const sampleContacts: EmergencyContact[] = [
      {
        id: '1',
        name: 'Dr. Sarah Johnson',
        relationship: 'Primary Physician',
        phone: '+1-555-0101',
        priority: 1
      },
      {
        id: '2',
        name: 'John Smith',
        relationship: 'Emergency Contact (Son)',
        phone: '+1-555-0102',
        priority: 2
      },
      {
        id: '3',
        name: 'Mary Williams',
        relationship: 'Caregiver',
        phone: '+1-555-0103',
        priority: 3
      },
      {
        id: '4',
        name: 'Emergency Services',
        relationship: '911',
        phone: '911',
        priority: 4
      }
    ];
    setContacts(sampleContacts);

    // Load emergency protocols
    const sampleProtocols: EmergencyProtocol[] = [
      {
        id: '1',
        name: 'Cardiac Emergency Protocol',
        type: 'cardiac',
        steps: [
          'Call 911 immediately',
          'Begin CPR if trained',
          'Locate and prepare AED',
          'Clear airway',
          'Continue until EMS arrives'
        ],
        requiredPersonnel: 2,
        estimatedTime: 15
      },
      {
        id: '2',
        name: 'Fall Response Protocol',
        type: 'fall',
        steps: [
          'Do not move the patient',
          'Check for injuries',
          'Call for medical help',
          'Document incident',
          'Monitor vital signs'
        ],
        requiredPersonnel: 1,
        estimatedTime: 10
      },
      {
        id: '3',
        name: 'Respiratory Distress Protocol',
        type: 'respiratory',
        steps: [
          'Ensure clear airway',
          'Administer oxygen if available',
          'Monitor oxygen saturation',
          'Call medical team',
          'Prepare for potential intubation'
        ],
        requiredPersonnel: 2,
        estimatedTime: 10
      }
    ];
    setProtocols(sampleProtocols);

    // Load recent incidents
    const sampleIncidents: EmergencyIncident[] = [
      {
        id: '1',
        type: 'fall',
        severity: 'medium',
        clientName: 'Robert Johnson',
        clientId: 'CL001',
        location: 'Room 203',
        timestamp: new Date(Date.now() - 86400000).toISOString(),
        status: 'resolved',
        responders: ['Mary Williams', 'Dr. Sarah Johnson'],
        resolution: 'Minor bruising, no hospitalization required',
        responseTime: 3
      },
      {
        id: '2',
        type: 'medical',
        severity: 'low',
        clientName: 'Emma Davis',
        clientId: 'CL002',
        location: 'Common Area',
        timestamp: new Date(Date.now() - 172800000).toISOString(),
        status: 'resolved',
        responders: ['John Smith'],
        resolution: 'Blood sugar stabilized',
        responseTime: 5
      }
    ];
    setIncidents(sampleIncidents);
  };

  const handleEmergencyUpdate = (data: any) => {
    if (data.type === 'new_incident') {
      setIncidents(prev => [data.incident, ...prev]);
      toast({
        title: "⚠️ New Emergency Incident",
        description: `${data.incident.type} emergency at ${data.incident.location}`,
        variant: "destructive",
      });
    } else if (data.type === 'status_update') {
      setIncidents(prev => prev.map(inc => 
        inc.id === data.incidentId 
          ? { ...inc, status: data.status }
          : inc
      ));
    }
  };

  const initiateEmergency = () => {
    setShowEmergencyDialog(true);
    setCountdown(10); // 10 second countdown before auto-activation
  };

  const cancelEmergency = () => {
    setCountdown(null);
    setShowEmergencyDialog(false);
    setEmergencyNotes('');
    toast({
      title: "Emergency Cancelled",
      description: "Emergency activation has been cancelled.",
    });
  };

  const activateEmergencyProtocol = async () => {
    setIsActivating(true);
    setCountdown(null);
    
    // Create new incident
    const newIncident: EmergencyIncident = {
      id: Date.now().toString(),
      type: emergencyType as any,
      severity: 'high',
      clientName: 'Current Client',
      clientId: clientId || 'unknown',
      location: 'Current Location',
      timestamp: new Date().toISOString(),
      status: 'active',
      notes: emergencyNotes
    };
    
    setIncidents(prev => [newIncident, ...prev]);
    setEmergencyActive(true);
    
    // Notify all emergency contacts
    await notifyEmergencyContacts(newIncident);
    
    // Send WebSocket notification
    websocketService.send({
      type: 'emergency_activated',
      incident: newIncident
    });
    
    setIsActivating(false);
    setShowEmergencyDialog(false);
    
    toast({
      title: "🚨 Emergency Protocol Activated",
      description: "All emergency contacts have been notified. Help is on the way.",
      variant: "destructive",
    });
  };

  const notifyEmergencyContacts = async (incident: EmergencyIncident) => {
    // Simulate notifying contacts
    for (const contact of contacts) {
      await new Promise(resolve => setTimeout(resolve, 500));
      setContacts(prev => prev.map(c => 
        c.id === contact.id 
          ? { ...c, notified: true, responseTime: `${Math.floor(Math.random() * 10) + 5} min` }
          : c
      ));
    }
  };

  const resolveIncident = (incidentId: string, resolution: string) => {
    setIncidents(prev => prev.map(inc => 
      inc.id === incidentId 
        ? { ...inc, status: 'resolved', resolution }
        : inc
    ));
    
    if (incidents.find(inc => inc.id === incidentId && inc.status === 'active')) {
      setEmergencyActive(false);
      setContacts(prev => prev.map(c => ({ ...c, notified: false, responseTime: undefined })));
    }
    
    toast({
      title: "Incident Resolved",
      description: "The emergency incident has been marked as resolved.",
    });
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-50';
      case 'high': return 'text-orange-600 bg-orange-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'low': return 'text-green-600 bg-green-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active': return 'destructive';
      case 'responding': return 'secondary';
      case 'resolved': return 'default';
      case 'cancelled': return 'outline';
      default: return 'outline';
    }
  };

  return (
    <div className="space-y-6">
      {/* Emergency Alert Banner */}
      {emergencyActive && (
        <Alert variant="destructive" className="border-2 border-red-500">
          <Siren className="h-5 w-5 animate-pulse" />
          <AlertTitle className="text-lg">EMERGENCY PROTOCOL ACTIVE</AlertTitle>
          <AlertDescription>
            <div className="mt-2 space-y-2">
              <p>Emergency response team has been notified. Help is on the way.</p>
              <div className="flex items-center space-x-4">
                <Button 
                  size="sm" 
                  variant="secondary"
                  onClick={() => resolveIncident(incidents[0].id, 'Situation under control')}
                  data-testid="button-resolve-emergency"
                >
                  Mark as Resolved
                </Button>
                <Button 
                  size="sm" 
                  variant="outline"
                  data-testid="button-view-protocol"
                >
                  View Protocol
                </Button>
              </div>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Emergency Activation Button */}
      <Card className="bg-gradient-to-br from-red-50 to-orange-50 border-red-200">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center">
              <Siren className="h-5 w-5 mr-2 text-red-600" />
              Emergency Response System
            </span>
            <Badge variant={emergencyActive ? 'destructive' : 'secondary'}>
              {emergencyActive ? 'ACTIVE' : 'STANDBY'}
            </Badge>
          </CardTitle>
          <CardDescription>
            Immediate activation of emergency protocols and notifications
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center p-8">
            <Button 
              size="lg"
              variant="destructive"
              className="h-32 w-32 rounded-full text-xl font-bold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all"
              onClick={initiateEmergency}
              disabled={emergencyActive}
              data-testid="button-emergency"
            >
              <div className="text-center">
                <AlertTriangle className="h-12 w-12 mx-auto mb-2" />
                EMERGENCY
              </div>
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <Phone className="h-4 w-4 text-blue-600" />
                  <span className="text-sm font-medium">Quick Call 911</span>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full mt-2"
                  data-testid="button-call-911"
                >
                  Call Now
                </Button>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <MapPin className="h-4 w-4 text-green-600" />
                  <span className="text-sm font-medium">Share Location</span>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full mt-2"
                  data-testid="button-share-location"
                >
                  Send GPS
                </Button>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center space-x-2">
                  <Users className="h-4 w-4 text-purple-600" />
                  <span className="text-sm font-medium">Alert Staff</span>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  className="w-full mt-2"
                  data-testid="button-alert-staff"
                >
                  Notify All
                </Button>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      {/* Emergency Contacts */}
      <Card>
        <CardHeader>
          <CardTitle>Emergency Contacts</CardTitle>
          <CardDescription>Priority contact list for emergencies</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {contacts.map(contact => (
              <div key={contact.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-full ${contact.notified ? 'bg-green-100' : 'bg-gray-100'}`}>
                    {contact.notified ? (
                      <CheckCircle className="h-4 w-4 text-green-600" />
                    ) : (
                      <User className="h-4 w-4 text-gray-600" />
                    )}
                  </div>
                  <div>
                    <p className="font-medium">{contact.name}</p>
                    <p className="text-sm text-muted-foreground">{contact.relationship}</p>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  {contact.responseTime && (
                    <Badge variant="outline">
                      <Clock className="h-3 w-3 mr-1" />
                      ETA {contact.responseTime}
                    </Badge>
                  )}
                  <div className="text-right">
                    <p className="font-medium">{contact.phone}</p>
                    <p className="text-xs text-muted-foreground">Priority {contact.priority}</p>
                  </div>
                  <Button 
                    size="sm" 
                    variant="outline"
                    data-testid={`button-call-${contact.id}`}
                  >
                    <Phone className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Emergency Protocols */}
      <Card>
        <CardHeader>
          <CardTitle>Emergency Protocols</CardTitle>
          <CardDescription>Step-by-step response procedures</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {protocols.map(protocol => (
              <Card key={protocol.id}>
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm flex items-center justify-between">
                    <span>{protocol.name}</span>
                    <Badge variant="outline">
                      {protocol.estimatedTime} min
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ol className="text-xs space-y-1 list-decimal list-inside">
                    {protocol.steps.map((step, idx) => (
                      <li key={idx} className="text-muted-foreground">{step}</li>
                    ))}
                  </ol>
                  <div className="mt-3 flex items-center justify-between">
                    <span className="text-xs text-muted-foreground">
                      {protocol.requiredPersonnel} personnel required
                    </span>
                    <Button 
                      size="sm" 
                      variant="outline"
                      data-testid={`button-protocol-${protocol.id}`}
                    >
                      <Zap className="h-3 w-3 mr-1" />
                      Activate
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Incidents */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Emergency Incidents</CardTitle>
          <CardDescription>History of emergency responses</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {incidents.map(incident => (
              <Card key={incident.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-2">
                        <Badge variant={getStatusBadge(incident.status)}>
                          {incident.status.toUpperCase()}
                        </Badge>
                        <Badge className={getSeverityColor(incident.severity)}>
                          {incident.severity.toUpperCase()}
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {format(new Date(incident.timestamp), 'PPpp')}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
                        <div>
                          <p className="text-muted-foreground">Type</p>
                          <p className="font-medium capitalize">{incident.type}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Client</p>
                          <p className="font-medium">{incident.clientName}</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Location</p>
                          <p className="font-medium">{incident.location}</p>
                        </div>
                        {incident.responseTime && (
                          <div>
                            <p className="text-muted-foreground">Response Time</p>
                            <p className="font-medium">{incident.responseTime} min</p>
                          </div>
                        )}
                      </div>
                      {incident.resolution && (
                        <div className="mt-3 p-2 bg-muted rounded">
                          <p className="text-xs text-muted-foreground">Resolution:</p>
                          <p className="text-sm">{incident.resolution}</p>
                        </div>
                      )}
                    </div>
                    {incident.status === 'active' && (
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => resolveIncident(incident.id, 'Manually resolved')}
                        data-testid={`button-resolve-${incident.id}`}
                      >
                        Resolve
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Emergency Dialog */}
      <Dialog open={showEmergencyDialog} onOpenChange={setShowEmergencyDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-red-600 flex items-center">
              <Siren className="h-5 w-5 mr-2 animate-pulse" />
              Confirm Emergency Activation
            </DialogTitle>
            <DialogDescription>
              {countdown !== null && countdown > 0 ? (
                <div className="text-center py-4">
                  <p className="text-lg font-semibold mb-2">
                    Auto-activating in {countdown} seconds
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Click activate now or cancel to stop
                  </p>
                </div>
              ) : (
                <p>This will immediately notify all emergency contacts and activate response protocols.</p>
              )}
            </DialogDescription>
          </DialogHeader>
          
          <div className="space-y-4">
            <div>
              <Label htmlFor="emergency-type">Emergency Type</Label>
              <Select value={emergencyType} onValueChange={setEmergencyType}>
                <SelectTrigger data-testid="select-emergency-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="medical">Medical Emergency</SelectItem>
                  <SelectItem value="fall">Fall Incident</SelectItem>
                  <SelectItem value="cardiac">Cardiac Event</SelectItem>
                  <SelectItem value="respiratory">Respiratory Distress</SelectItem>
                  <SelectItem value="other">Other Emergency</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="emergency-notes">Additional Information</Label>
              <Textarea
                id="emergency-notes"
                placeholder="Describe the emergency situation..."
                value={emergencyNotes}
                onChange={(e) => setEmergencyNotes(e.target.value)}
                className="min-h-[80px]"
                data-testid="textarea-emergency-notes"
              />
            </div>
          </div>
          
          <DialogFooter className="flex justify-between">
            <Button 
              variant="outline" 
              onClick={cancelEmergency}
              data-testid="button-cancel-emergency"
            >
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={activateEmergencyProtocol}
              disabled={isActivating}
              data-testid="button-confirm-emergency"
            >
              {isActivating ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  Activating...
                </>
              ) : (
                <>
                  <AlertTriangle className="h-4 w-4 mr-2" />
                  Activate Now
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}