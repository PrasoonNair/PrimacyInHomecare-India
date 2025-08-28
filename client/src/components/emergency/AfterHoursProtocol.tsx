import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Moon, 
  Sun, 
  Phone, 
  UserCheck,
  Clock,
  AlertCircle,
  Shield,
  Activity,
  ChevronRight,
  Calendar
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface OnCallStaff {
  id: string;
  name: string;
  role: string;
  phone: string;
  shift: 'primary' | 'backup' | 'manager';
  startTime: string;
  endTime: string;
  available: boolean;
}

interface EscalationLevel {
  level: number;
  title: string;
  timeframe: string;
  contacts: OnCallStaff[];
  color: string;
}

export default function AfterHoursProtocol() {
  const { toast } = useToast();
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isAfterHours, setIsAfterHours] = useState(false);
  const [onCallStaff, setOnCallStaff] = useState<OnCallStaff[]>([]);
  const [activeProtocol, setActiveProtocol] = useState<'standard' | 'emergency' | null>(null);
  const [escalationTimer, setEscalationTimer] = useState<number | null>(null);

  // Update time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      setCurrentTime(now);
      
      // Check if after hours (before 8 AM or after 6 PM, or weekend)
      const hour = now.getHours();
      const day = now.getDay();
      setIsAfterHours(
        hour < 8 || hour >= 18 || day === 0 || day === 6
      );
    }, 60000);

    // Initial check
    const now = new Date();
    const hour = now.getHours();
    const day = now.getDay();
    setIsAfterHours(hour < 8 || hour >= 18 || day === 0 || day === 6);

    return () => clearInterval(interval);
  }, []);

  // Load on-call staff
  useEffect(() => {
    const staff: OnCallStaff[] = [
      {
        id: '1',
        name: 'Dr. Amit Sharma',
        role: 'On-Call Physician',
        phone: '+91 98765 43210',
        shift: 'primary',
        startTime: '18:00',
        endTime: '08:00',
        available: true
      },
      {
        id: '2',
        name: 'Nurse Priya Patel',
        role: 'On-Call Nurse',
        phone: '+91 98765 43211',
        shift: 'primary',
        startTime: '18:00',
        endTime: '08:00',
        available: true
      },
      {
        id: '3',
        name: 'Dr. Raj Kumar',
        role: 'Backup Physician',
        phone: '+91 98765 43212',
        shift: 'backup',
        startTime: '00:00',
        endTime: '24:00',
        available: true
      },
      {
        id: '4',
        name: 'Ms. Anita Desai',
        role: 'Night Manager',
        phone: '+91 98765 43213',
        shift: 'manager',
        startTime: '18:00',
        endTime: '06:00',
        available: true
      }
    ];
    setOnCallStaff(staff);
  }, []);

  const escalationLevels: EscalationLevel[] = [
    {
      level: 1,
      title: 'Primary On-Call',
      timeframe: '0-5 minutes',
      contacts: onCallStaff.filter(s => s.shift === 'primary'),
      color: 'text-blue-600'
    },
    {
      level: 2,
      title: 'Backup On-Call',
      timeframe: '5-10 minutes',
      contacts: onCallStaff.filter(s => s.shift === 'backup'),
      color: 'text-orange-600'
    },
    {
      level: 3,
      title: 'Management',
      timeframe: '10+ minutes',
      contacts: onCallStaff.filter(s => s.shift === 'manager'),
      color: 'text-red-600'
    }
  ];

  const activateProtocol = (type: 'standard' | 'emergency') => {
    setActiveProtocol(type);
    
    if (type === 'emergency') {
      // Start escalation timer for emergency
      setEscalationTimer(0);
      const interval = setInterval(() => {
        setEscalationTimer(prev => {
          if (prev === null) {
            clearInterval(interval);
            return null;
          }
          return prev + 1;
        });
      }, 1000);
      
      // Auto-escalate after timeframes
      setTimeout(() => {
        toast({
          title: "Escalating to Backup",
          description: "No response from primary, escalating to backup team",
          variant: "destructive"
        });
      }, 5 * 60 * 1000); // 5 minutes
    }
    
    toast({
      title: `${type === 'emergency' ? 'Emergency' : 'Standard'} Protocol Activated`,
      description: "On-call staff have been notified",
    });
    
    // Send notifications to on-call staff
    notifyOnCallStaff(type);
  };

  const notifyOnCallStaff = (type: 'standard' | 'emergency') => {
    const relevantStaff = type === 'emergency' 
      ? onCallStaff 
      : onCallStaff.filter(s => s.shift === 'primary');
    
    relevantStaff.forEach(staff => {
      console.log(`Notifying ${staff.name} via SMS: ${staff.phone}`);
      // In production, this would trigger actual SMS/call
    });
  };

  const callStaff = (staff: OnCallStaff) => {
    // In production, this would initiate a call
    window.location.href = `tel:${staff.phone}`;
    toast({
      title: "Calling",
      description: `Initiating call to ${staff.name}`,
    });
  };

  const formatTimer = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Current Status */}
      <Card className={isAfterHours ? "border-orange-200 bg-orange-50" : "border-green-200 bg-green-50"}>
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {isAfterHours ? (
                <>
                  <Moon className="h-8 w-8 text-orange-600" />
                  <div>
                    <h3 className="text-lg font-semibold">After Hours Mode Active</h3>
                    <p className="text-sm text-gray-600">
                      Emergency protocol available • {currentTime.toLocaleTimeString()}
                    </p>
                  </div>
                </>
              ) : (
                <>
                  <Sun className="h-8 w-8 text-green-600" />
                  <div>
                    <h3 className="text-lg font-semibold">Regular Hours</h3>
                    <p className="text-sm text-gray-600">
                      Standard support available • {currentTime.toLocaleTimeString()}
                    </p>
                  </div>
                </>
              )}
            </div>
            
            <Badge variant={isAfterHours ? "warning" : "success"} className="text-sm">
              {isAfterHours ? "After Hours" : "Business Hours"}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* On-Call Staff */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCheck className="h-5 w-5" />
            Current On-Call Staff
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            {onCallStaff.map(staff => (
              <div
                key={staff.id}
                className="p-4 rounded-lg border bg-white"
                data-testid={`oncall-${staff.id}`}
              >
                <div className="flex justify-between items-start mb-2">
                  <div>
                    <h4 className="font-semibold">{staff.name}</h4>
                    <p className="text-sm text-gray-600">{staff.role}</p>
                  </div>
                  <Badge 
                    variant={staff.shift === 'primary' ? 'default' : 
                            staff.shift === 'backup' ? 'secondary' : 'outline'}
                  >
                    {staff.shift}
                  </Badge>
                </div>
                
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <Phone className="h-3 w-3" />
                    <span>{staff.phone}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-3 w-3" />
                    <span>{staff.startTime} - {staff.endTime}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Activity className="h-3 w-3" />
                    <span className={staff.available ? "text-green-600" : "text-red-600"}>
                      {staff.available ? "Available" : "Busy"}
                    </span>
                  </div>
                </div>
                
                <Button
                  size="sm"
                  className="w-full mt-3"
                  onClick={() => callStaff(staff)}
                  disabled={!staff.available}
                >
                  <Phone className="mr-2 h-3 w-3" />
                  Call Now
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Emergency Escalation Matrix */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Emergency Escalation Matrix
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {escalationLevels.map((level, index) => (
              <div
                key={level.level}
                className="flex items-center gap-4 p-3 rounded-lg border"
                data-testid={`escalation-level-${level.level}`}
              >
                <div className={`flex items-center justify-center w-10 h-10 rounded-full bg-gray-100 ${level.color} font-bold`}>
                  {level.level}
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold">{level.title}</h4>
                  <p className="text-sm text-gray-600">{level.timeframe}</p>
                  <div className="flex gap-2 mt-1">
                    {level.contacts.map(contact => (
                      <Badge key={contact.id} variant="outline" className="text-xs">
                        {contact.name}
                      </Badge>
                    ))}
                  </div>
                </div>
                {index < escalationLevels.length - 1 && (
                  <ChevronRight className="h-4 w-4 text-gray-400" />
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Protocol Activation */}
      <Card>
        <CardHeader>
          <CardTitle>24/7 Emergency Response Activation</CardTitle>
        </CardHeader>
        <CardContent>
          {activeProtocol ? (
            <div className="space-y-4">
              <Alert className={activeProtocol === 'emergency' ? "border-red-500" : "border-blue-500"}>
                <AlertCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>{activeProtocol === 'emergency' ? 'Emergency' : 'Standard'} Protocol Active</strong>
                  {escalationTimer !== null && (
                    <span className="ml-2">
                      Response Time: {formatTimer(escalationTimer)}
                    </span>
                  )}
                </AlertDescription>
              </Alert>
              
              <Button
                variant="outline"
                onClick={() => {
                  setActiveProtocol(null);
                  setEscalationTimer(null);
                  toast({
                    title: "Protocol Deactivated",
                    description: "Emergency protocol has been stood down",
                  });
                }}
              >
                Stand Down Protocol
              </Button>
            </div>
          ) : (
            <div className="grid gap-3 sm:grid-cols-2">
              <Button
                onClick={() => activateProtocol('standard')}
                variant="outline"
                data-testid="activate-standard"
              >
                <Phone className="mr-2 h-4 w-4" />
                Standard After-Hours Support
              </Button>
              
              <Button
                onClick={() => activateProtocol('emergency')}
                className="bg-red-600 hover:bg-red-700"
                data-testid="activate-emergency"
              >
                <AlertCircle className="mr-2 h-4 w-4" />
                Emergency Protocol
              </Button>
            </div>
          )}
          
          <div className="mt-4 p-3 bg-gray-50 rounded-lg">
            <h4 className="font-semibold text-sm mb-2">On-Call Schedule</h4>
            <div className="grid gap-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Weekdays (6 PM - 8 AM)</span>
                <span>Primary Team</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Weekends (24 hours)</span>
                <span>Rotating Teams</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Holidays</span>
                <span>Special Coverage</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}