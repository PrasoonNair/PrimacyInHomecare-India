import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BrandedHeader } from "@/components/branded-header";
import { 
  AlertTriangle, 
  Phone, 
  MapPin, 
  User,
  Clock,
  CheckCircle,
  Siren,
  Heart,
  Activity,
  Users,
  FileText,
  MessageSquare
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface EmergencyContact {
  id: string;
  name: string;
  role: string;
  phone: string;
  available: boolean;
}

export default function EmergencyProtocol() {
  const { toast } = useToast();
  const [emergencyActive, setEmergencyActive] = useState(false);
  const [selectedClient, setSelectedClient] = useState("");
  const [emergencyType, setEmergencyType] = useState("");
  
  const emergencyContacts: EmergencyContact[] = [
    { id: "1", name: "Emergency Services", role: "Ambulance", phone: "108", available: true },
    { id: "2", name: "Dr. Sharma", role: "Medical Director", phone: "+91-9876543210", available: true },
    { id: "3", name: "Nurse Priya", role: "Senior Nurse", phone: "+91-9876543211", available: true },
    { id: "4", name: "Branch Manager", role: "Operations", phone: "+91-9876543212", available: false },
    { id: "5", name: "Support Coordinator", role: "Admin", phone: "+91-9876543213", available: true }
  ];

  const activateEmergency = () => {
    if (!selectedClient || !emergencyType) {
      toast({
        title: "Missing Information",
        description: "Please select client and emergency type",
        variant: "destructive"
      });
      return;
    }

    setEmergencyActive(true);
    toast({
      title: "Emergency Protocol Activated",
      description: "Emergency contacts have been notified",
      variant: "destructive"
    });
  };

  const cancelEmergency = () => {
    setEmergencyActive(false);
    setSelectedClient("");
    setEmergencyType("");
    toast({
      title: "Emergency Cancelled",
      description: "Emergency protocol has been deactivated",
    });
  };

  return (
    <div className="p-6 space-y-6">
      <BrandedHeader 
        title="Emergency Response Protocol" 
        subtitle="Immediate response system for critical situations" 
      />

      {/* Emergency Alert */}
      {emergencyActive && (
        <Alert className="border-red-500 bg-red-50 animate-pulse">
          <Siren className="h-4 w-4 text-red-600" />
          <AlertDescription className="text-red-800 font-semibold">
            EMERGENCY PROTOCOL ACTIVE - All relevant parties have been notified
          </AlertDescription>
        </Alert>
      )}

      {/* Emergency Activation */}
      <Card className="border-red-200" data-testid="card-emergency-activation">
        <CardHeader className="bg-red-50">
          <CardTitle className="flex items-center gap-2 text-red-800">
            <AlertTriangle className="h-5 w-5" />
            Emergency Activation
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 pt-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Select Client</label>
              <select
                className="w-full mt-1 h-10 px-3 rounded-md border"
                value={selectedClient}
                onChange={(e) => setSelectedClient(e.target.value)}
                data-testid="select-client"
              >
                <option value="">Select a client...</option>
                <option value="mrs-sharma">Mrs. Sharma</option>
                <option value="mr-patel">Mr. Patel</option>
                <option value="mrs-khan">Mrs. Khan</option>
                <option value="mr-singh">Mr. Singh</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Emergency Type</label>
              <select
                className="w-full mt-1 h-10 px-3 rounded-md border"
                value={emergencyType}
                onChange={(e) => setEmergencyType(e.target.value)}
                data-testid="select-emergency-type"
              >
                <option value="">Select type...</option>
                <option value="medical">Medical Emergency</option>
                <option value="fall">Fall Detected</option>
                <option value="breathing">Breathing Difficulty</option>
                <option value="chest-pain">Chest Pain</option>
                <option value="unconscious">Unconscious</option>
                <option value="injury">Serious Injury</option>
                <option value="other">Other Critical</option>
              </select>
            </div>
          </div>

          <div className="flex gap-3">
            {!emergencyActive ? (
              <Button 
                size="lg"
                className="bg-red-600 hover:bg-red-700 text-white"
                onClick={activateEmergency}
                data-testid="button-activate-emergency"
              >
                <AlertTriangle className="h-4 w-4 mr-2" />
                ACTIVATE EMERGENCY PROTOCOL
              </Button>
            ) : (
              <>
                <Button 
                  size="lg"
                  variant="outline"
                  onClick={cancelEmergency}
                  data-testid="button-cancel-emergency"
                >
                  Cancel Emergency
                </Button>
                <Button 
                  size="lg"
                  className="bg-green-600 hover:bg-green-700"
                  data-testid="button-resolved"
                >
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Mark as Resolved
                </Button>
              </>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Emergency Information */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Emergency Contacts */}
        <Card data-testid="card-emergency-contacts">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Phone className="h-5 w-5" />
              Emergency Contacts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {emergencyContacts.map((contact) => (
                <div key={contact.id} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className={`h-2 w-2 rounded-full ${
                      contact.available ? "bg-green-500" : "bg-gray-400"
                    }`} />
                    <div>
                      <p className="font-medium">{contact.name}</p>
                      <p className="text-sm text-muted-foreground">{contact.role}</p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => window.location.href = `tel:${contact.phone}`}
                    data-testid={`button-call-${contact.id}`}
                  >
                    <Phone className="h-3 w-3 mr-1" />
                    {contact.phone}
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Protocol Steps */}
        <Card data-testid="card-protocol-steps">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="h-5 w-5" />
              Emergency Protocol Steps
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="medical">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="medical">Medical</TabsTrigger>
                <TabsTrigger value="fall">Fall</TabsTrigger>
                <TabsTrigger value="other">Other</TabsTrigger>
              </TabsList>
              
              <TabsContent value="medical" className="space-y-3">
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">1. Ensure Safety</p>
                      <p className="text-xs text-muted-foreground">Check scene is safe for you and client</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">2. Call Emergency Services</p>
                      <p className="text-xs text-muted-foreground">Dial 108 immediately</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">3. Check Vital Signs</p>
                      <p className="text-xs text-muted-foreground">Monitor breathing and pulse</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">4. Provide First Aid</p>
                      <p className="text-xs text-muted-foreground">If trained, provide appropriate first aid</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">5. Document Everything</p>
                      <p className="text-xs text-muted-foreground">Record all actions and observations</p>
                    </div>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="fall" className="space-y-3">
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">1. Do Not Move Client</p>
                      <p className="text-xs text-muted-foreground">Unless in immediate danger</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">2. Check for Injuries</p>
                      <p className="text-xs text-muted-foreground">Look for signs of pain or injury</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">3. Call for Medical Help</p>
                      <p className="text-xs text-muted-foreground">Contact nurse or emergency services</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">4. Keep Client Comfortable</p>
                      <p className="text-xs text-muted-foreground">Provide reassurance and warmth</p>
                    </div>
                  </div>
                </div>
              </TabsContent>
              
              <TabsContent value="other" className="space-y-3">
                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">1. Assess Situation</p>
                      <p className="text-xs text-muted-foreground">Quickly evaluate the emergency</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">2. Contact Supervisor</p>
                      <p className="text-xs text-muted-foreground">Inform immediate supervisor</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium">3. Follow Protocol</p>
                      <p className="text-xs text-muted-foreground">Adhere to specific emergency procedures</p>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>

      {/* Recent Emergency History */}
      <Card data-testid="card-emergency-history">
        <CardHeader>
          <CardTitle>Recent Emergency History</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <p className="font-medium">Fall Alert - Mrs. Khan</p>
                  <p className="text-sm text-muted-foreground">Resolved - No injuries</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                {format(new Date(Date.now() - 7 * 24 * 60 * 60000), "MMM d, yyyy")}
              </p>
            </div>
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-100 rounded-lg">
                  <CheckCircle className="h-4 w-4 text-green-600" />
                </div>
                <div>
                  <p className="font-medium">Breathing Difficulty - Mr. Patel</p>
                  <p className="text-sm text-muted-foreground">Resolved - Medication administered</p>
                </div>
              </div>
              <p className="text-sm text-muted-foreground">
                {format(new Date(Date.now() - 14 * 24 * 60 * 60000), "MMM d, yyyy")}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}