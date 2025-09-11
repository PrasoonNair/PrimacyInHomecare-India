import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { 
  Calendar,
  Clock,
  Pill,
  AlertTriangle,
  CheckCircle2,
  Info,
  Search,
  Plus,
  Edit2,
  Trash2,
  Bell,
  Activity,
  TrendingUp,
  Shield,
  Timer,
  RefreshCw
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { websocketService } from '@/services/websocket-service';
import { format } from 'date-fns';

interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  startDate: string;
  endDate?: string;
  prescribedBy: string;
  purpose: string;
  sideEffects?: string[];
  interactions?: string[];
  adherenceRate?: number;
  nextDose?: string;
  stock?: number;
  refillDate?: string;
  critical?: boolean;
}

interface MedicationSchedule {
  medicationId: string;
  medicationName: string;
  time: string;
  dosage: string;
  taken: boolean;
  missedReason?: string;
  notes?: string;
}

export function MedicationManagement({ clientId }: { clientId?: string }) {
  const [medications, setMedications] = useState<Medication[]>([]);
  const [schedule, setSchedule] = useState<MedicationSchedule[]>([]);
  const [adherenceRate, setAdherenceRate] = useState(0);
  const [activeTab, setActiveTab] = useState('current');
  const [searchTerm, setSearchTerm] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    loadMedications();
    loadTodaySchedule();
    
    // Subscribe to medication reminders
    const unsubscribe = websocketService.subscribe('medication-reminder', (data) => {
      showMedicationReminder(data);
    });

    return () => unsubscribe();
  }, [clientId]);

  const loadMedications = () => {
    // Sample medications data
    const sampleMeds: Medication[] = [
      {
        id: '1',
        name: 'Lisinopril',
        dosage: '10mg',
        frequency: 'Once daily',
        startDate: '2024-01-15',
        prescribedBy: 'Dr. Smith',
        purpose: 'Blood pressure control',
        adherenceRate: 95,
        nextDose: '8:00 AM',
        stock: 28,
        refillDate: '2024-02-15',
        critical: true,
        interactions: ['NSAIDs', 'Potassium supplements']
      },
      {
        id: '2',
        name: 'Metformin',
        dosage: '500mg',
        frequency: 'Twice daily',
        startDate: '2024-01-10',
        prescribedBy: 'Dr. Johnson',
        purpose: 'Diabetes management',
        adherenceRate: 88,
        nextDose: '12:00 PM',
        stock: 45,
        refillDate: '2024-02-20'
      },
      {
        id: '3',
        name: 'Vitamin D3',
        dosage: '2000 IU',
        frequency: 'Once daily',
        startDate: '2024-01-01',
        prescribedBy: 'Dr. Brown',
        purpose: 'Vitamin supplement',
        adherenceRate: 92,
        nextDose: '9:00 AM',
        stock: 60
      }
    ];
    
    setMedications(sampleMeds);
    calculateOverallAdherence(sampleMeds);
  };

  const loadTodaySchedule = () => {
    // Sample schedule for today
    const todaySchedule: MedicationSchedule[] = [
      {
        medicationId: '1',
        medicationName: 'Lisinopril 10mg',
        time: '8:00 AM',
        dosage: '1 tablet',
        taken: true,
        notes: 'Taken with breakfast'
      },
      {
        medicationId: '2',
        medicationName: 'Metformin 500mg',
        time: '8:00 AM',
        dosage: '1 tablet',
        taken: true
      },
      {
        medicationId: '3',
        medicationName: 'Vitamin D3',
        time: '9:00 AM',
        dosage: '1 capsule',
        taken: true
      },
      {
        medicationId: '2',
        medicationName: 'Metformin 500mg',
        time: '6:00 PM',
        dosage: '1 tablet',
        taken: false
      }
    ];
    
    setSchedule(todaySchedule);
  };

  const calculateOverallAdherence = (meds: Medication[]) => {
    const total = meds.reduce((sum, med) => sum + (med.adherenceRate || 0), 0);
    setAdherenceRate(Math.round(total / meds.length));
  };

  const showMedicationReminder = (data: any) => {
    toast({
      title: "Medication Reminder",
      description: `Time to take ${data.medicationName} - ${data.dosage}`,
      action: (
        <div className="flex space-x-2">
          <Button size="sm" onClick={() => markAsTaken(data.medicationId)}>
            Mark as Taken
          </Button>
          <Button size="sm" variant="outline">
            Snooze
          </Button>
        </div>
      ),
    });
  };

  const markAsTaken = (medicationId: string) => {
    setSchedule(prev => prev.map(item => 
      item.medicationId === medicationId 
        ? { ...item, taken: true }
        : item
    ));
    
    toast({
      title: "Medication Recorded",
      description: "The medication has been marked as taken.",
    });
  };

  const checkDrugInteractions = (medicationName: string) => {
    // Simulate drug interaction check
    const interactions = medications
      .filter(med => med.interactions?.length)
      .flatMap(med => med.interactions || []);
    
    if (interactions.length > 0) {
      toast({
        title: "⚠️ Potential Drug Interactions",
        description: `${medicationName} may interact with: ${interactions.join(', ')}`,
        variant: "destructive",
      });
    } else {
      toast({
        title: "✅ No Interactions Found",
        description: "No known drug interactions detected.",
      });
    }
  };

  const getAdherenceColor = (rate: number) => {
    if (rate >= 90) return 'text-green-600';
    if (rate >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getStockStatus = (stock?: number) => {
    if (!stock) return { color: 'gray', text: 'Unknown' };
    if (stock <= 7) return { color: 'destructive', text: 'Low Stock' };
    if (stock <= 14) return { color: 'warning', text: 'Refill Soon' };
    return { color: 'success', text: 'In Stock' };
  };

  const filteredMedications = medications.filter(med =>
    med.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    med.purpose.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header with Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-cyan-50 border-blue-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center">
              <Pill className="h-4 w-4 mr-2 text-blue-600" />
              Active Medications
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{medications.length}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {medications.filter(m => m.critical).length} critical
            </p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-green-50 to-emerald-50 border-green-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center">
              <TrendingUp className="h-4 w-4 mr-2 text-green-600" />
              Adherence Rate
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${getAdherenceColor(adherenceRate)}`}>
              {adherenceRate}%
            </div>
            <Progress value={adherenceRate} className="mt-2 h-2" />
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-amber-50 border-orange-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center">
              <Clock className="h-4 w-4 mr-2 text-orange-600" />
              Today's Schedule
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600">
              {schedule.filter(s => s.taken).length}/{schedule.length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">doses completed</p>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-purple-50 to-pink-50 border-purple-200">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium flex items-center">
              <AlertTriangle className="h-4 w-4 mr-2 text-purple-600" />
              Refills Needed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-purple-600">
              {medications.filter(m => m.stock && m.stock <= 14).length}
            </div>
            <p className="text-xs text-muted-foreground mt-1">within 2 weeks</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Medication Management</CardTitle>
              <CardDescription>
                Track medications, adherence, and manage prescriptions
              </CardDescription>
            </div>
            <div className="flex items-center space-x-2">
              <div className="relative">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search medications..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8 w-64"
                  data-testid="input-search-medications"
                />
              </div>
              <Button data-testid="button-add-medication">
                <Plus className="h-4 w-4 mr-2" />
                Add Medication
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="current" data-testid="tab-current">Current</TabsTrigger>
              <TabsTrigger value="schedule" data-testid="tab-schedule">Schedule</TabsTrigger>
              <TabsTrigger value="adherence" data-testid="tab-adherence">Adherence</TabsTrigger>
              <TabsTrigger value="interactions" data-testid="tab-interactions">Interactions</TabsTrigger>
            </TabsList>

            <TabsContent value="current" className="space-y-4">
              {filteredMedications.map(medication => (
                <Card key={medication.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-2 mb-2">
                          <h3 className="font-semibold text-lg">{medication.name}</h3>
                          {medication.critical && (
                            <Badge variant="destructive" className="text-xs">
                              Critical
                            </Badge>
                          )}
                          <Badge variant={getStockStatus(medication.stock).color as any}>
                            {getStockStatus(medication.stock).text}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                          <div>
                            <p className="text-muted-foreground">Dosage</p>
                            <p className="font-medium">{medication.dosage}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Frequency</p>
                            <p className="font-medium">{medication.frequency}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Purpose</p>
                            <p className="font-medium">{medication.purpose}</p>
                          </div>
                          <div>
                            <p className="text-muted-foreground">Next Dose</p>
                            <p className="font-medium flex items-center">
                              <Clock className="h-3 w-3 mr-1" />
                              {medication.nextDose}
                            </p>
                          </div>
                        </div>

                        {medication.interactions && medication.interactions.length > 0 && (
                          <Alert className="mt-3">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertTitle>Drug Interactions</AlertTitle>
                            <AlertDescription>
                              May interact with: {medication.interactions.join(', ')}
                            </AlertDescription>
                          </Alert>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-2 ml-4">
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => checkDrugInteractions(medication.name)}
                          data-testid={`button-check-interactions-${medication.id}`}
                        >
                          <Shield className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" data-testid={`button-edit-${medication.id}`}>
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="sm" data-testid={`button-delete-${medication.id}`}>
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </TabsContent>

            <TabsContent value="schedule" className="space-y-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Today's Medication Schedule</h3>
                <Badge variant="outline">
                  {format(new Date(), 'EEEE, MMMM d, yyyy')}
                </Badge>
              </div>
              
              <div className="space-y-3">
                {schedule.map((item, index) => (
                  <Card key={index} className={item.taken ? 'opacity-75' : ''}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className={`p-2 rounded-full ${item.taken ? 'bg-green-100' : 'bg-gray-100'}`}>
                            {item.taken ? (
                              <CheckCircle2 className="h-5 w-5 text-green-600" />
                            ) : (
                              <Clock className="h-5 w-5 text-gray-600" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium">{item.medicationName}</p>
                            <p className="text-sm text-muted-foreground">
                              {item.time} - {item.dosage}
                            </p>
                            {item.notes && (
                              <p className="text-xs text-muted-foreground mt-1">
                                Note: {item.notes}
                              </p>
                            )}
                          </div>
                        </div>
                        
                        {!item.taken && (
                          <div className="flex items-center space-x-2">
                            <Button 
                              size="sm"
                              onClick={() => markAsTaken(item.medicationId)}
                              data-testid={`button-mark-taken-${item.medicationId}`}
                            >
                              Mark as Taken
                            </Button>
                            <Button size="sm" variant="outline" data-testid={`button-skip-${item.medicationId}`}>
                              Skip
                            </Button>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="adherence" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Weekly Adherence Trend</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                        <div key={day} className="flex items-center justify-between">
                          <span className="text-sm">{day}</span>
                          <div className="flex-1 mx-4">
                            <Progress 
                              value={Math.random() * 20 + 80} 
                              className="h-2"
                            />
                          </div>
                          <span className="text-sm font-medium">
                            {Math.floor(Math.random() * 20 + 80)}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Medication-wise Adherence</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {medications.map(med => (
                        <div key={med.id} className="flex items-center justify-between">
                          <span className="text-sm truncate flex-1">{med.name}</span>
                          <div className="flex items-center space-x-2">
                            <Progress 
                              value={med.adherenceRate} 
                              className="h-2 w-24"
                            />
                            <span className={`text-sm font-medium ${getAdherenceColor(med.adherenceRate || 0)}`}>
                              {med.adherenceRate}%
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Alert>
                <Info className="h-4 w-4" />
                <AlertTitle>Adherence Tips</AlertTitle>
                <AlertDescription>
                  <ul className="list-disc list-inside mt-2 space-y-1">
                    <li>Set daily reminders for each medication</li>
                    <li>Use a pill organizer to track weekly doses</li>
                    <li>Keep medications visible in routine locations</li>
                    <li>Link medication times with daily activities</li>
                  </ul>
                </AlertDescription>
              </Alert>
            </TabsContent>

            <TabsContent value="interactions" className="space-y-4">
              <Alert className="mb-4">
                <Shield className="h-4 w-4" />
                <AlertTitle>Drug Interaction Checker</AlertTitle>
                <AlertDescription>
                  Review potential interactions between your medications
                </AlertDescription>
              </Alert>

              <div className="space-y-3">
                {medications
                  .filter(med => med.interactions && med.interactions.length > 0)
                  .map(med => (
                    <Card key={med.id}>
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between">
                          <div>
                            <h4 className="font-medium">{med.name}</h4>
                            <p className="text-sm text-muted-foreground mt-1">
                              Potential interactions:
                            </p>
                            <div className="flex flex-wrap gap-2 mt-2">
                              {med.interactions?.map((interaction, idx) => (
                                <Badge key={idx} variant="outline" className="text-xs">
                                  {interaction}
                                </Badge>
                              ))}
                            </div>
                          </div>
                          <Badge variant="warning">
                            <AlertTriangle className="h-3 w-3 mr-1" />
                            Caution
                          </Badge>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
              </div>

              <Card className="bg-blue-50 border-blue-200">
                <CardContent className="p-4">
                  <div className="flex items-start space-x-3">
                    <Info className="h-5 w-5 text-blue-600 mt-0.5" />
                    <div>
                      <h4 className="font-medium text-blue-900">Safety Recommendations</h4>
                      <ul className="text-sm text-blue-800 mt-2 space-y-1">
                        <li>• Always inform your doctor about all medications you're taking</li>
                        <li>• Include over-the-counter drugs and supplements</li>
                        <li>• Report any unusual symptoms to your healthcare provider</li>
                        <li>• Don't stop medications without consulting your doctor</li>
                      </ul>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}