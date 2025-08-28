import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Users, 
  Clock, 
  MapPin, 
  Phone, 
  AlertCircle,
  CheckCircle,
  Activity,
  Navigation
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface TeamMember {
  id: string;
  name: string;
  role: string;
  phone: string;
  status: 'available' | 'busy' | 'responding';
  location: { lat: number; lng: number };
  responseTime: number; // in minutes
}

interface EmergencyIncident {
  id: string;
  clientName: string;
  location: string;
  severity: 'critical' | 'high' | 'medium';
  type: string;
  reportedTime: Date;
  assignedTeam?: TeamMember[];
}

export default function EmergencyResponseTeam() {
  const { toast } = useToast();
  const [availableTeams, setAvailableTeams] = useState<TeamMember[]>([]);
  const [activeIncident, setActiveIncident] = useState<EmergencyIncident | null>(null);
  const [dispatchingTeam, setDispatchingTeam] = useState(false);
  const [responseStartTime, setResponseStartTime] = useState<Date | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);

  // Simulate fetching available teams
  useEffect(() => {
    const teams: TeamMember[] = [
      {
        id: "1",
        name: "Dr. Sharma",
        role: "Emergency Physician",
        phone: "+91 98765 43210",
        status: "available",
        location: { lat: 19.0760, lng: 72.8777 },
        responseTime: 5
      },
      {
        id: "2",
        name: "Nurse Patel",
        role: "Emergency Nurse",
        phone: "+91 98765 43211",
        status: "available",
        location: { lat: 19.0860, lng: 72.8877 },
        responseTime: 7
      },
      {
        id: "3",
        name: "Paramedic Kumar",
        role: "Paramedic",
        phone: "+91 98765 43212",
        status: "busy",
        location: { lat: 19.0960, lng: 72.8977 },
        responseTime: 10
      }
    ];
    setAvailableTeams(teams);
  }, []);

  // Timer for response tracking
  useEffect(() => {
    if (responseStartTime) {
      const interval = setInterval(() => {
        const elapsed = Math.floor((new Date().getTime() - responseStartTime.getTime()) / 1000);
        setElapsedTime(elapsed);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [responseStartTime]);

  const dispatchTeam = async (members: TeamMember[]) => {
    setDispatchingTeam(true);
    
    try {
      // Simulate API call to dispatch team
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Update team status
      setAvailableTeams(prev => 
        prev.map(team => 
          members.find(m => m.id === team.id) 
            ? { ...team, status: 'responding' as const }
            : team
        )
      );
      
      setResponseStartTime(new Date());
      
      toast({
        title: "Team Dispatched Successfully",
        description: `${members.length} team members are responding to the emergency`,
      });
      
      // Send notifications (SMS/Push)
      members.forEach(member => {
        console.log(`Sending emergency notification to ${member.name} at ${member.phone}`);
      });
      
    } catch (error) {
      toast({
        title: "Dispatch Failed",
        description: "Failed to dispatch emergency team. Please try again.",
        variant: "destructive"
      });
    } finally {
      setDispatchingTeam(false);
    }
  };

  const autoDispatchNearestTeam = () => {
    const availableMembers = availableTeams
      .filter(t => t.status === 'available')
      .sort((a, b) => a.responseTime - b.responseTime)
      .slice(0, 2); // Get 2 nearest available members
    
    if (availableMembers.length > 0) {
      dispatchTeam(availableMembers);
    } else {
      toast({
        title: "No Available Teams",
        description: "All emergency teams are currently busy",
        variant: "destructive"
      });
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Emergency Alert Banner */}
      <Alert className="border-red-500 bg-red-50">
        <AlertCircle className="h-4 w-4 text-red-600" />
        <AlertDescription className="text-red-900 font-medium">
          Emergency Response System Active - 24/7 Coverage
        </AlertDescription>
      </Alert>

      {/* Team Availability Dashboard */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span>Emergency Response Teams</span>
            <Badge variant="outline" className="text-green-600">
              {availableTeams.filter(t => t.status === 'available').length} Available
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {availableTeams.map(member => (
              <div
                key={member.id}
                className={cn(
                  "p-4 rounded-lg border-2 transition-all",
                  member.status === 'available' && "border-green-200 bg-green-50",
                  member.status === 'busy' && "border-gray-200 bg-gray-50",
                  member.status === 'responding' && "border-orange-200 bg-orange-50 animate-pulse"
                )}
                data-testid={`team-member-${member.id}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-semibold">{member.name}</h4>
                    <p className="text-sm text-gray-600">{member.role}</p>
                  </div>
                  <Badge 
                    variant={member.status === 'available' ? 'success' : 
                            member.status === 'responding' ? 'warning' : 'secondary'}
                  >
                    {member.status}
                  </Badge>
                </div>
                
                <div className="space-y-1 text-sm">
                  <div className="flex items-center gap-2">
                    <Phone className="h-3 w-3" />
                    <span>{member.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-3 w-3" />
                    <span>ETA: {member.responseTime} mins</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="h-3 w-3" />
                    <span>2.5 km away</span>
                  </div>
                </div>
                
                {member.status === 'available' && (
                  <Button
                    size="sm"
                    className="w-full mt-3"
                    onClick={() => dispatchTeam([member])}
                    disabled={dispatchingTeam}
                  >
                    Dispatch
                  </Button>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Dispatch Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Dispatch Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            <Button
              className="bg-red-600 hover:bg-red-700"
              onClick={autoDispatchNearestTeam}
              disabled={dispatchingTeam}
              data-testid="auto-dispatch-button"
            >
              <Navigation className="mr-2 h-4 w-4" />
              Auto-Dispatch Nearest Team
            </Button>
            
            <Button
              variant="outline"
              onClick={() => {
                const allAvailable = availableTeams.filter(t => t.status === 'available');
                if (allAvailable.length > 0) dispatchTeam(allAvailable);
              }}
              disabled={dispatchingTeam}
            >
              <Users className="mr-2 h-4 w-4" />
              Dispatch All Available
            </Button>
            
            <Button
              variant="outline"
              onClick={() => {
                toast({
                  title: "Escalation Triggered",
                  description: "Senior management has been notified",
                });
              }}
            >
              <AlertCircle className="mr-2 h-4 w-4" />
              Escalate to Management
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Response Tracker */}
      {responseStartTime && (
        <Card className="border-orange-200 bg-orange-50">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-orange-600" />
              Active Emergency Response
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <p className="text-sm text-gray-600">Response Time</p>
                <p className="text-2xl font-bold text-orange-600">
                  {formatTime(elapsedTime)}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Teams Responding</p>
                <p className="text-2xl font-bold">
                  {availableTeams.filter(t => t.status === 'responding').length}
                </p>
              </div>
              <div>
                <p className="text-sm text-gray-600">Status</p>
                <Badge variant="warning" className="mt-1">
                  En Route
                </Badge>
              </div>
            </div>
            
            <div className="mt-4 flex gap-2">
              <Button size="sm" variant="outline">
                Track Teams
              </Button>
              <Button size="sm" variant="outline">
                Contact Teams
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => {
                  setResponseStartTime(null);
                  setElapsedTime(0);
                  toast({
                    title: "Response Completed",
                    description: "Emergency response marked as complete",
                  });
                }}
              >
                <CheckCircle className="mr-1 h-4 w-4" />
                Mark Complete
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Helper function
function cn(...classes: (string | boolean | undefined)[]) {
  return classes.filter(Boolean).join(' ');
}