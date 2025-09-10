import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Pill, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertTriangle,
  Calendar,
  TrendingUp,
  User,
  Timer
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface Medication {
  id: string;
  clientName: string;
  medicationName: string;
  dosage: string;
  schedule: string[];
  instructions: string;
  lastGiven?: Date;
  nextDue: Date;
  compliance: number;
  criticalMed: boolean;
}

interface MedicationLog {
  id: string;
  medicationId: string;
  clientName: string;
  medicationName: string;
  scheduledTime: Date;
  actualTime?: Date;
  status: "pending" | "given" | "missed" | "refused";
  notes?: string;
  administeredBy?: string;
}

export function MedicationTracker() {
  const { toast } = useToast();
  const [currentTime, setCurrentTime] = useState(new Date());
  
  const [medications] = useState<Medication[]>([
    {
      id: "1",
      clientName: "Mrs. Sharma",
      medicationName: "Metformin",
      dosage: "500mg",
      schedule: ["8:00 AM", "2:00 PM", "8:00 PM"],
      instructions: "Take with food",
      lastGiven: new Date(Date.now() - 6 * 60 * 60 * 1000),
      nextDue: new Date(Date.now() + 30 * 60 * 1000),
      compliance: 95,
      criticalMed: true
    },
    {
      id: "2",
      clientName: "Mr. Patel",
      medicationName: "Amlodipine",
      dosage: "5mg",
      schedule: ["9:00 AM", "9:00 PM"],
      instructions: "Monitor blood pressure",
      lastGiven: new Date(Date.now() - 3 * 60 * 60 * 1000),
      nextDue: new Date(Date.now() + 2 * 60 * 60 * 1000),
      compliance: 88,
      criticalMed: true
    },
    {
      id: "3",
      clientName: "Mrs. Khan",
      medicationName: "Vitamin D3",
      dosage: "1000 IU",
      schedule: ["10:00 AM"],
      instructions: "Once daily",
      lastGiven: new Date(Date.now() - 24 * 60 * 60 * 1000),
      nextDue: new Date(Date.now() + 1 * 60 * 60 * 1000),
      compliance: 100,
      criticalMed: false
    }
  ]);

  const [medicationLogs, setMedicationLogs] = useState<MedicationLog[]>([
    {
      id: "1",
      medicationId: "1",
      clientName: "Mrs. Sharma",
      medicationName: "Metformin",
      scheduledTime: new Date(Date.now() - 6 * 60 * 60 * 1000),
      actualTime: new Date(Date.now() - 6 * 60 * 60 * 1000),
      status: "given",
      administeredBy: "Nurse Priya"
    },
    {
      id: "2",
      medicationId: "2",
      clientName: "Mr. Patel",
      medicationName: "Amlodipine",
      scheduledTime: new Date(Date.now() - 3 * 60 * 60 * 1000),
      actualTime: new Date(Date.now() - 3 * 60 * 60 * 1000),
      status: "given",
      administeredBy: "Nurse Priya"
    }
  ]);

  const [upcomingMeds, setUpcomingMeds] = useState<Medication[]>([]);
  const [overdueMeds, setOverdueMeds] = useState<Medication[]>([]);

  // Update current time every minute
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 60000);
    return () => clearInterval(interval);
  }, []);

  // Calculate upcoming and overdue medications
  useEffect(() => {
    const now = currentTime.getTime();
    const upcoming = medications.filter(med => {
      const timeDiff = med.nextDue.getTime() - now;
      return timeDiff > 0 && timeDiff <= 60 * 60 * 1000; // Within next hour
    });
    const overdue = medications.filter(med => {
      return med.nextDue.getTime() < now;
    });
    
    setUpcomingMeds(upcoming);
    setOverdueMeds(overdue);
  }, [currentTime, medications]);

  const administerMedication = (medication: Medication) => {
    const log: MedicationLog = {
      id: Date.now().toString(),
      medicationId: medication.id,
      clientName: medication.clientName,
      medicationName: medication.medicationName,
      scheduledTime: medication.nextDue,
      actualTime: new Date(),
      status: "given",
      administeredBy: "Current Staff"
    };

    setMedicationLogs(prev => [log, ...prev]);
    
    toast({
      title: "Medication Administered",
      description: `${medication.medicationName} given to ${medication.clientName}`,
    });
  };

  const markMissed = (medication: Medication, reason: string) => {
    const log: MedicationLog = {
      id: Date.now().toString(),
      medicationId: medication.id,
      clientName: medication.clientName,
      medicationName: medication.medicationName,
      scheduledTime: medication.nextDue,
      status: reason === "refused" ? "refused" : "missed",
      notes: reason,
      administeredBy: "Current Staff"
    };

    setMedicationLogs(prev => [log, ...prev]);
    
    toast({
      title: "Medication Marked as Missed",
      description: `${medication.medicationName} for ${medication.clientName}`,
      variant: "destructive"
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "given": return "bg-green-100 text-green-800";
      case "missed": return "bg-red-100 text-red-800";
      case "refused": return "bg-orange-100 text-orange-800";
      case "pending": return "bg-blue-100 text-blue-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getComplianceColor = (compliance: number) => {
    if (compliance >= 90) return "text-green-600";
    if (compliance >= 70) return "text-yellow-600";
    return "text-red-600";
  };

  return (
    <div className="space-y-6">
      {/* Medication Alerts */}
      {overdueMeds.length > 0 && (
        <Alert className="border-red-200 bg-red-50" data-testid="alert-overdue">
          <AlertTriangle className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800">
            <strong>{overdueMeds.length} medication(s) overdue!</strong>
            <div className="mt-2 space-y-1">
              {overdueMeds.map(med => (
                <div key={med.id} className="flex items-center justify-between">
                  <span className="text-sm">
                    {med.clientName} - {med.medicationName} ({med.dosage})
                  </span>
                  <Button 
                    size="sm" 
                    variant="destructive"
                    onClick={() => administerMedication(med)}
                    data-testid={`button-admin-${med.id}`}
                  >
                    Administer Now
                  </Button>
                </div>
              ))}
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Medication Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card data-testid="card-due-now">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Clock className="h-4 w-4" />
              Due Now
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{overdueMeds.length}</div>
            <p className="text-xs text-muted-foreground">Require immediate attention</p>
          </CardContent>
        </Card>

        <Card data-testid="card-upcoming">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Timer className="h-4 w-4" />
              Next Hour
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{upcomingMeds.length}</div>
            <p className="text-xs text-muted-foreground">Upcoming medications</p>
          </CardContent>
        </Card>

        <Card data-testid="card-compliance">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <TrendingUp className="h-4 w-4" />
              Compliance
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">94%</div>
            <p className="text-xs text-muted-foreground">Weekly average</p>
          </CardContent>
        </Card>
      </div>

      {/* Medication Schedule */}
      <Card data-testid="card-medication-schedule">
        <CardHeader>
          <CardTitle>Medication Schedule</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="upcoming">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
              <TabsTrigger value="all">All Medications</TabsTrigger>
              <TabsTrigger value="history">History</TabsTrigger>
            </TabsList>
            
            <TabsContent value="upcoming" className="space-y-3">
              {medications
                .sort((a, b) => a.nextDue.getTime() - b.nextDue.getTime())
                .slice(0, 5)
                .map((med) => (
                  <div 
                    key={med.id} 
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-2 bg-blue-100 rounded-lg">
                        <Pill className="h-4 w-4 text-blue-600" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <p className="font-medium">{med.clientName}</p>
                          {med.criticalMed && (
                            <Badge variant="destructive" className="text-xs">Critical</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {med.medicationName} - {med.dosage}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Next due: {format(med.nextDue, "h:mm a")}
                        </p>
                        <p className="text-xs text-blue-600 mt-1">
                          {med.instructions}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        onClick={() => administerMedication(med)}
                        data-testid={`button-give-${med.id}`}
                      >
                        <CheckCircle className="h-3 w-3 mr-1" />
                        Given
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => markMissed(med, "Patient refused")}
                        data-testid={`button-miss-${med.id}`}
                      >
                        <XCircle className="h-3 w-3 mr-1" />
                        Missed
                      </Button>
                    </div>
                  </div>
                ))}
            </TabsContent>
            
            <TabsContent value="all" className="space-y-3">
              {medications.map((med) => (
                <div key={med.id} className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium">{med.clientName}</span>
                    </div>
                    <span className={`text-sm font-medium ${getComplianceColor(med.compliance)}`}>
                      {med.compliance}% Compliance
                    </span>
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm">
                      <strong>{med.medicationName}</strong> - {med.dosage}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Schedule: {med.schedule.join(", ")}
                    </p>
                  </div>
                  <Progress value={med.compliance} className="mt-2 h-2" />
                </div>
              ))}
            </TabsContent>
            
            <TabsContent value="history" className="space-y-3">
              {medicationLogs.slice(0, 10).map((log) => (
                <div key={log.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-sm">{log.clientName}</p>
                      <Badge className={getStatusColor(log.status)}>
                        {log.status}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      {log.medicationName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Scheduled: {format(log.scheduledTime, "MMM d, h:mm a")}
                      {log.actualTime && (
                        <span> | Given: {format(log.actualTime, "h:mm a")}</span>
                      )}
                    </p>
                    {log.administeredBy && (
                      <p className="text-xs text-blue-600">By: {log.administeredBy}</p>
                    )}
                  </div>
                </div>
              ))}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}