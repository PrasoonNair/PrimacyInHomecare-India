import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { 
  Clock, 
  MapPin, 
  Phone, 
  User,
  Truck,
  CheckCircle,
  XCircle,
  AlertTriangle,
  Activity,
  Navigation,
  Timer,
  Shield,
  MessageCircle
} from "lucide-react";

interface EmergencyResponse {
  id: string;
  incidentId: string;
  incidentType: string;
  clientName: string;
  location: string;
  status: 'dispatched' | 'en-route' | 'on-scene' | 'transporting' | 'resolved' | 'cancelled';
  priority: 'critical' | 'high' | 'medium' | 'low';
  responders: {
    id: string;
    name: string;
    role: string;
    eta?: number;
    status: 'assigned' | 'en-route' | 'arrived' | 'completed';
    phone: string;
  }[];
  timeline: {
    event: string;
    timestamp: Date;
    notes?: string;
  }[];
  estimatedArrival?: Date;
  actualArrival?: Date;
  resolutionTime?: number;
  coordinates?: { lat: number; lng: number };
}

const EmergencyResponseTracking = () => {
  const { toast } = useToast();
  const [activeResponses, setActiveResponses] = useState<EmergencyResponse[]>([]);
  const [selectedResponse, setSelectedResponse] = useState<EmergencyResponse | null>(null);
  const [updateNotes, setUpdateNotes] = useState("");

  // Mock data for demonstration
  useEffect(() => {
    const mockResponses: EmergencyResponse[] = [
      {
        id: '1',
        incidentId: 'INC-2024-001',
        incidentType: 'Medical Emergency - Cardiac',
        clientName: 'Rajesh Kumar',
        location: '123, MG Road, Mumbai - 400001',
        status: 'en-route',
        priority: 'critical',
        responders: [
          {
            id: '1',
            name: 'Dr. Priya Sharma',
            role: 'Emergency Physician',
            eta: 8,
            status: 'en-route',
            phone: '+91 98765 43210'
          },
          {
            id: '2',
            name: 'Nurse Amit Patel',
            role: 'Critical Care Nurse',
            eta: 8,
            status: 'en-route',
            phone: '+91 98765 43211'
          }
        ],
        timeline: [
          {
            event: 'Emergency reported',
            timestamp: new Date(Date.now() - 15 * 60000),
            notes: 'Client experiencing chest pain and shortness of breath'
          },
          {
            event: 'Response team dispatched',
            timestamp: new Date(Date.now() - 12 * 60000),
            notes: 'Medical team dispatched from Mumbai Central'
          },
          {
            event: 'Ambulance en route',
            timestamp: new Date(Date.now() - 10 * 60000)
          }
        ],
        estimatedArrival: new Date(Date.now() + 8 * 60000),
        coordinates: { lat: 19.0760, lng: 72.8777 }
      },
      {
        id: '2',
        incidentId: 'INC-2024-002',
        incidentType: 'Fall Injury',
        clientName: 'Sushma Reddy',
        location: '45, Koramangala, Bangalore - 560001',
        status: 'on-scene',
        priority: 'high',
        responders: [
          {
            id: '3',
            name: 'Paramedic Ravi',
            role: 'Senior Paramedic',
            status: 'arrived',
            phone: '+91 98765 43212'
          }
        ],
        timeline: [
          {
            event: 'Fall detected by monitoring system',
            timestamp: new Date(Date.now() - 25 * 60000)
          },
          {
            event: 'Responder dispatched',
            timestamp: new Date(Date.now() - 20 * 60000)
          },
          {
            event: 'Arrived on scene',
            timestamp: new Date(Date.now() - 5 * 60000),
            notes: 'Client conscious, minor head injury'
          }
        ],
        actualArrival: new Date(Date.now() - 5 * 60000),
        coordinates: { lat: 12.9716, lng: 77.5946 }
      },
      {
        id: '3',
        incidentId: 'INC-2024-003',
        incidentType: 'Medication Emergency',
        clientName: 'Venkat Krishnan',
        location: '78, T Nagar, Chennai - 600017',
        status: 'resolved',
        priority: 'medium',
        responders: [
          {
            id: '4',
            name: 'Nurse Lakshmi',
            role: 'Home Care Nurse',
            status: 'completed',
            phone: '+91 98765 43213'
          }
        ],
        timeline: [
          {
            event: 'Missed critical medication alert',
            timestamp: new Date(Date.now() - 60 * 60000)
          },
          {
            event: 'Nurse dispatched',
            timestamp: new Date(Date.now() - 55 * 60000)
          },
          {
            event: 'Medication administered',
            timestamp: new Date(Date.now() - 30 * 60000)
          },
          {
            event: 'Incident resolved',
            timestamp: new Date(Date.now() - 20 * 60000),
            notes: 'Client stable, family notified'
          }
        ],
        actualArrival: new Date(Date.now() - 40 * 60000),
        resolutionTime: 40,
        coordinates: { lat: 13.0827, lng: 80.2707 }
      }
    ];
    setActiveResponses(mockResponses);
    setSelectedResponse(mockResponses[0]);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'dispatched': return 'bg-blue-500';
      case 'en-route': return 'bg-yellow-500';
      case 'on-scene': return 'bg-orange-500';
      case 'transporting': return 'bg-purple-500';
      case 'resolved': return 'bg-green-500';
      case 'cancelled': return 'bg-gray-500';
      default: return 'bg-gray-400';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-600 bg-red-50';
      case 'high': return 'text-orange-600 bg-orange-50';
      case 'medium': return 'text-yellow-600 bg-yellow-50';
      case 'low': return 'text-blue-600 bg-blue-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const calculateETA = (eta?: number) => {
    if (!eta) return 'N/A';
    return `${eta} min`;
  };

  const addTimelineEvent = (responseId: string, event: string, notes?: string) => {
    setActiveResponses(prev => prev.map(response => 
      response.id === responseId 
        ? {
            ...response,
            timeline: [
              ...response.timeline,
              { event, timestamp: new Date(), notes }
            ]
          }
        : response
    ));
    setUpdateNotes("");
    toast({
      title: "Update Added",
      description: "Response timeline has been updated",
    });
  };

  const updateResponderStatus = (responseId: string, responderId: string, status: string) => {
    setActiveResponses(prev => prev.map(response => 
      response.id === responseId 
        ? {
            ...response,
            responders: response.responders.map(responder =>
              responder.id === responderId
                ? { ...responder, status: status as any }
                : responder
            )
          }
        : response
    ));
  };

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Active Emergencies</CardDescription>
            <CardTitle className="text-3xl text-red-600">
              {activeResponses.filter(r => r.status !== 'resolved' && r.status !== 'cancelled').length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Teams En Route</CardDescription>
            <CardTitle className="text-3xl text-yellow-600">
              {activeResponses.filter(r => r.status === 'en-route').length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>On Scene</CardDescription>
            <CardTitle className="text-3xl text-orange-600">
              {activeResponses.filter(r => r.status === 'on-scene').length}
            </CardTitle>
          </CardHeader>
        </Card>
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Avg Response Time</CardDescription>
            <CardTitle className="text-3xl">12 min</CardTitle>
          </CardHeader>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Responses List */}
        <Card className="lg:col-span-1">
          <CardHeader>
            <CardTitle>Active Responses</CardTitle>
            <CardDescription>Real-time emergency tracking</CardDescription>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[600px]">
              <div className="space-y-3">
                {activeResponses.map(response => (
                  <Card 
                    key={response.id}
                    className={`cursor-pointer hover:shadow-md transition-shadow ${
                      selectedResponse?.id === response.id ? 'ring-2 ring-blue-500' : ''
                    }`}
                    onClick={() => setSelectedResponse(response)}
                  >
                    <CardContent className="p-3">
                      <div className="flex justify-between items-start mb-2">
                        <Badge className={getPriorityColor(response.priority)}>
                          {response.priority.toUpperCase()}
                        </Badge>
                        <Badge className={`${getStatusColor(response.status)} text-white`}>
                          {response.status.replace('-', ' ')}
                        </Badge>
                      </div>
                      
                      <h4 className="font-semibold text-sm mb-1">{response.incidentType}</h4>
                      <p className="text-xs text-gray-600 mb-2">{response.clientName}</p>
                      
                      <div className="space-y-1 text-xs text-gray-500">
                        <div className="flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          <span className="truncate">{response.location}</span>
                        </div>
                        {response.estimatedArrival && response.status === 'en-route' && (
                          <div className="flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            <span>ETA: {calculateETA(response.responders[0]?.eta)}</span>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Detailed Response View */}
        {selectedResponse && (
          <Card className="lg:col-span-2">
            <CardHeader>
              <div className="flex justify-between items-start">
                <div>
                  <CardTitle>{selectedResponse.incidentType}</CardTitle>
                  <CardDescription>Incident #{selectedResponse.incidentId}</CardDescription>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline">
                    <Navigation className="h-4 w-4 mr-2" />
                    Navigate
                  </Button>
                  <Button size="sm">
                    <Phone className="h-4 w-4 mr-2" />
                    Contact
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="details">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="details">Details</TabsTrigger>
                  <TabsTrigger value="responders">Responders</TabsTrigger>
                  <TabsTrigger value="timeline">Timeline</TabsTrigger>
                </TabsList>

                <TabsContent value="details" className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-sm font-medium text-gray-500">Client</label>
                      <p className="font-medium">{selectedResponse.clientName}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Priority</label>
                      <Badge className={getPriorityColor(selectedResponse.priority)}>
                        {selectedResponse.priority.toUpperCase()}
                      </Badge>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Location</label>
                      <p className="text-sm">{selectedResponse.location}</p>
                    </div>
                    <div>
                      <label className="text-sm font-medium text-gray-500">Status</label>
                      <Badge className={`${getStatusColor(selectedResponse.status)} text-white`}>
                        {selectedResponse.status.replace('-', ' ')}
                      </Badge>
                    </div>
                  </div>

                  {/* Map Placeholder */}
                  <div className="bg-gray-100 rounded-lg h-48 flex items-center justify-center">
                    <div className="text-center">
                      <MapPin className="h-12 w-12 text-gray-400 mx-auto mb-2" />
                      <p className="text-gray-500">Live Location Tracking</p>
                      <p className="text-xs text-gray-400 mt-1">
                        Lat: {selectedResponse.coordinates?.lat}, Lng: {selectedResponse.coordinates?.lng}
                      </p>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="flex gap-2">
                    <Button 
                      className="flex-1" 
                      variant="outline"
                      onClick={() => addTimelineEvent(selectedResponse.id, "Status update requested")}
                    >
                      Request Update
                    </Button>
                    <Button 
                      className="flex-1" 
                      variant="outline"
                      onClick={() => {
                        toast({
                          title: "Backup Requested",
                          description: "Additional support team has been notified",
                        });
                      }}
                    >
                      Request Backup
                    </Button>
                  </div>
                </TabsContent>

                <TabsContent value="responders" className="space-y-4">
                  {selectedResponse.responders.map(responder => (
                    <Card key={responder.id}>
                      <CardContent className="p-4">
                        <div className="flex justify-between items-start">
                          <div className="space-y-2">
                            <div>
                              <p className="font-semibold">{responder.name}</p>
                              <p className="text-sm text-gray-600">{responder.role}</p>
                            </div>
                            <div className="flex items-center gap-4 text-sm">
                              <span className="flex items-center gap-1">
                                <Phone className="h-3 w-3" />
                                {responder.phone}
                              </span>
                              {responder.eta && (
                                <span className="flex items-center gap-1">
                                  <Timer className="h-3 w-3" />
                                  ETA: {calculateETA(responder.eta)}
                                </span>
                              )}
                            </div>
                          </div>
                          <div className="space-y-2">
                            <Badge className={`${
                              responder.status === 'arrived' ? 'bg-green-500' :
                              responder.status === 'en-route' ? 'bg-yellow-500' :
                              responder.status === 'assigned' ? 'bg-blue-500' :
                              'bg-gray-500'
                            } text-white`}>
                              {responder.status}
                            </Badge>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => {
                                toast({
                                  title: "Calling " + responder.name,
                                  description: "Connecting to " + responder.phone,
                                });
                              }}
                            >
                              <Phone className="h-3 w-3 mr-1" />
                              Call
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                  
                  <Button className="w-full" variant="outline">
                    <User className="h-4 w-4 mr-2" />
                    Add Responder
                  </Button>
                </TabsContent>

                <TabsContent value="timeline" className="space-y-4">
                  <ScrollArea className="h-[300px]">
                    <div className="space-y-3">
                      {selectedResponse.timeline.map((event, index) => (
                        <div key={index} className="flex gap-3">
                          <div className="relative">
                            <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center">
                              <Activity className="h-4 w-4 text-blue-600" />
                            </div>
                            {index < selectedResponse.timeline.length - 1 && (
                              <div className="absolute left-4 top-8 bottom-0 w-[2px] bg-gray-200" />
                            )}
                          </div>
                          <div className="flex-1 pb-4">
                            <p className="font-medium text-sm">{event.event}</p>
                            {event.notes && (
                              <p className="text-xs text-gray-600 mt-1">{event.notes}</p>
                            )}
                            <p className="text-xs text-gray-400 mt-1">
                              {new Date(event.timestamp).toLocaleString()}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ScrollArea>

                  {/* Add Update */}
                  <div className="space-y-2">
                    <Textarea
                      placeholder="Add status update..."
                      value={updateNotes}
                      onChange={(e) => setUpdateNotes(e.target.value)}
                      className="min-h-[80px]"
                    />
                    <Button 
                      className="w-full"
                      onClick={() => addTimelineEvent(
                        selectedResponse.id, 
                        "Manual status update",
                        updateNotes
                      )}
                      disabled={!updateNotes}
                    >
                      <MessageCircle className="h-4 w-4 mr-2" />
                      Add Update
                    </Button>
                  </div>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default EmergencyResponseTracking;