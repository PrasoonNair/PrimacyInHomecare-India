import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  Hospital, Stethoscope, Phone, MapPin, Calendar,
  Clock, Pill, TestTube, Truck, Star, User,
  Activity, AlertCircle, CheckCircle, Building2,
  Heart, Shield, Zap, Navigation, ChevronRight, ExternalLink
} from "lucide-react";
import { format } from "date-fns";

interface HospitalPartner {
  id: string;
  name: string;
  type: string;
  specialties: string[];
  address: string;
  distance: string;
  rating: number;
  cashless: boolean;
  emergency: boolean;
  phone: string;
}

interface Doctor {
  id: string;
  name: string;
  specialization: string;
  qualification: string;
  experience: number;
  consultationFee: number;
  hospital: string;
  availability: string;
  languages: string[];
  rating: number;
}

interface Referral {
  id: string;
  patientName: string;
  referredTo: string;
  hospital: string;
  reason: string;
  date: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'pending';
  priority: 'normal' | 'urgent' | 'emergency';
}

export default function HealthcareNetwork() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("hospitals");
  const [showReferralDialog, setShowReferralDialog] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null);
  const [emergencyDialogOpen, setEmergencyDialogOpen] = useState(false);

  // Mock data
  const [hospitals] = useState<HospitalPartner[]>([
    {
      id: "H001",
      name: "Apollo Hospitals",
      type: "Multi-Specialty",
      specialties: ["Cardiology", "Neurology", "Oncology", "Orthopedics"],
      address: "Bannerghatta Road, Bangalore",
      distance: "3.2 km",
      rating: 4.8,
      cashless: true,
      emergency: true,
      phone: "+91-80-26304050"
    },
    {
      id: "H002",
      name: "Fortis Hospital",
      type: "Multi-Specialty",
      specialties: ["Cardiac Surgery", "Nephrology", "Gastroenterology"],
      address: "Cunningham Road, Bangalore",
      distance: "5.8 km",
      rating: 4.6,
      cashless: true,
      emergency: true,
      phone: "+91-80-66214444"
    },
    {
      id: "H003",
      name: "Manipal Hospital",
      type: "Super-Specialty",
      specialties: ["Organ Transplant", "Neurosurgery", "Critical Care"],
      address: "HAL Airport Road, Bangalore",
      distance: "7.5 km",
      rating: 4.7,
      cashless: true,
      emergency: true,
      phone: "+91-80-25023456"
    },
    {
      id: "H004",
      name: "Aster CMI Hospital",
      type: "Multi-Specialty",
      specialties: ["Women's Health", "Pediatrics", "Geriatrics"],
      address: "Hebbal, Bangalore",
      distance: "9.2 km",
      rating: 4.5,
      cashless: true,
      emergency: false,
      phone: "+91-80-43420100"
    }
  ]);

  const [doctors] = useState<Doctor[]>([
    {
      id: "D001",
      name: "Dr. Rajesh Sharma",
      specialization: "Cardiologist",
      qualification: "MBBS, MD, DM (Cardiology)",
      experience: 15,
      consultationFee: 1500,
      hospital: "Apollo Hospitals",
      availability: "Mon, Wed, Fri",
      languages: ["English", "Hindi", "Kannada"],
      rating: 4.9
    },
    {
      id: "D002",
      name: "Dr. Priya Menon",
      specialization: "Neurologist",
      qualification: "MBBS, MD (Neurology), FRCP",
      experience: 12,
      consultationFee: 1800,
      hospital: "Fortis Hospital",
      availability: "Tue, Thu, Sat",
      languages: ["English", "Hindi", "Tamil"],
      rating: 4.8
    },
    {
      id: "D003",
      name: "Dr. Mohammed Khan",
      specialization: "Geriatrician",
      qualification: "MBBS, MD (Geriatrics)",
      experience: 20,
      consultationFee: 1200,
      hospital: "Manipal Hospital",
      availability: "Daily",
      languages: ["English", "Hindi", "Urdu"],
      rating: 4.7
    }
  ]);

  const [referrals] = useState<Referral[]>([
    {
      id: "REF001",
      patientName: "Suresh Kumar",
      referredTo: "Dr. Rajesh Sharma",
      hospital: "Apollo Hospitals",
      reason: "Cardiac evaluation",
      date: "2024-12-15",
      status: "scheduled",
      priority: "urgent"
    },
    {
      id: "REF002",
      patientName: "Anita Reddy",
      referredTo: "Dr. Priya Menon",
      hospital: "Fortis Hospital",
      reason: "Neurological assessment",
      date: "2024-12-12",
      status: "completed",
      priority: "normal"
    },
    {
      id: "REF003",
      patientName: "Ramesh Singh",
      referredTo: "Dr. Mohammed Khan",
      hospital: "Manipal Hospital",
      reason: "Geriatric care consultation",
      date: "2024-12-18",
      status: "pending",
      priority: "normal"
    }
  ]);

  const diagnosticCenters = [
    { name: "Thyrocare", services: ["Blood Tests", "Health Packages"], discount: "20%", homeCollection: true },
    { name: "Dr. Lal PathLabs", services: ["Pathology", "Radiology"], discount: "15%", homeCollection: true },
    { name: "SRL Diagnostics", services: ["Blood Tests", "Genetic Testing"], discount: "25%", homeCollection: true },
    { name: "Metropolis Healthcare", services: ["Preventive Health", "Wellness"], discount: "10%", homeCollection: true }
  ];

  const pharmacyPartners = [
    { name: "Apollo Pharmacy", delivery: "2 hours", discount: "10%", available24x7: true },
    { name: "MedPlus", delivery: "3 hours", discount: "15%", available24x7: false },
    { name: "1mg", delivery: "Next day", discount: "20%", available24x7: true },
    { name: "PharmEasy", delivery: "4 hours", discount: "18%", available24x7: true }
  ];

  const medicalEquipment = [
    { name: "Oxygen Concentrator", dailyRent: "₹500", monthlyRent: "₹8,000", available: 15 },
    { name: "Hospital Bed", dailyRent: "₹300", monthlyRent: "₹5,000", available: 20 },
    { name: "Wheelchair", dailyRent: "₹100", monthlyRent: "₹1,500", available: 30 },
    { name: "BiPAP Machine", dailyRent: "₹800", monthlyRent: "₹12,000", available: 8 },
    { name: "Patient Monitor", dailyRent: "₹600", monthlyRent: "₹10,000", available: 10 }
  ];

  const handleEmergency = (service: string) => {
    if (service === 'ambulance') {
      window.location.href = 'tel:108';
      toast({
        title: "Calling Emergency Ambulance",
        description: "Connecting to 108 emergency services..."
      });
    } else if (service === 'maternal') {
      window.location.href = 'tel:102';
      toast({
        title: "Calling Maternal Emergency",
        description: "Connecting to 102 maternal emergency services..."
      });
    }
  };

  const bookConsultation = (doctorId: string) => {
    const doctor = doctors.find(d => d.id === doctorId);
    if (doctor) {
      setSelectedDoctor(doctor);
      toast({
        title: "Consultation Booking",
        description: `Appointment scheduled with ${doctor.name} at ${doctor.hospital}`
      });
    }
  };

  const createReferral = () => {
    setShowReferralDialog(false);
    toast({
      title: "Referral Created",
      description: "Patient referral has been created and sent to the hospital"
    });
  };

  const orderMedicine = (pharmacy: string) => {
    toast({
      title: "Medicine Order Placed",
      description: `Order placed with ${pharmacy}. Delivery expected in 2-4 hours.`
    });
  };

  const rentEquipment = (equipment: string) => {
    toast({
      title: "Equipment Rental",
      description: `${equipment} rental request submitted. Delivery within 24 hours.`
    });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'emergency': return 'destructive';
      case 'urgent': return 'secondary';
      default: return 'outline';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'default';
      case 'scheduled': return 'secondary';
      case 'pending': return 'outline';
      case 'cancelled': return 'destructive';
      default: return 'outline';
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Hospital className="h-8 w-8 text-primary" />
            Healthcare Network
          </h1>
          <p className="text-muted-foreground mt-1">
            Integrated healthcare ecosystem for seamless patient care
          </p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="destructive" 
            onClick={() => setEmergencyDialogOpen(true)}
            className="gap-2"
          >
            <Phone className="h-4 w-4" />
            Emergency
          </Button>
          <Dialog open={showReferralDialog} onOpenChange={setShowReferralDialog}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <ChevronRight className="h-4 w-4" />
                Create Referral
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create Patient Referral</DialogTitle>
                <DialogDescription>
                  Refer patient to specialist or hospital for advanced care
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 py-4">
                <div>
                  <Label>Patient Name</Label>
                  <Input placeholder="Enter patient name" />
                </div>
                <div>
                  <Label>Hospital</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select hospital" />
                    </SelectTrigger>
                    <SelectContent>
                      {hospitals.map((hospital) => (
                        <SelectItem key={hospital.id} value={hospital.id}>
                          {hospital.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Doctor/Department</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select doctor or department" />
                    </SelectTrigger>
                    <SelectContent>
                      {doctors.map((doctor) => (
                        <SelectItem key={doctor.id} value={doctor.id}>
                          {doctor.name} - {doctor.specialization}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Reason for Referral</Label>
                  <Textarea placeholder="Describe the medical reason for referral" />
                </div>
                <div>
                  <Label>Priority</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select priority" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="normal">Normal</SelectItem>
                      <SelectItem value="urgent">Urgent</SelectItem>
                      <SelectItem value="emergency">Emergency</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowReferralDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={createReferral}>Create Referral</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Network Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Partner Hospitals</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24</div>
            <p className="text-xs text-muted-foreground">Across 5 cities</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Network Doctors</CardTitle>
            <Stethoscope className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">156</div>
            <p className="text-xs text-muted-foreground">15+ specialties</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Referrals</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">38</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <Heart className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">96%</div>
            <p className="text-xs text-muted-foreground">Patient satisfaction</p>
          </CardContent>
        </Card>
      </div>

      {/* Quick Access Emergency Numbers */}
      <Alert>
        <Zap className="h-4 w-4" />
        <AlertTitle>Emergency Services</AlertTitle>
        <AlertDescription>
          <div className="flex gap-4 mt-2">
            <Button 
              size="sm" 
              variant="destructive"
              onClick={() => handleEmergency('ambulance')}
            >
              <Phone className="h-4 w-4 mr-2" />
              108 - Ambulance
            </Button>
            <Button 
              size="sm" 
              variant="destructive"
              onClick={() => handleEmergency('maternal')}
            >
              <Phone className="h-4 w-4 mr-2" />
              102 - Maternal Emergency
            </Button>
            <Button size="sm" variant="outline">
              <Phone className="h-4 w-4 mr-2" />
              104 - Medical Helpline
            </Button>
          </div>
        </AlertDescription>
      </Alert>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="hospitals">Hospitals</TabsTrigger>
          <TabsTrigger value="doctors">Doctors</TabsTrigger>
          <TabsTrigger value="diagnostics">Diagnostics</TabsTrigger>
          <TabsTrigger value="pharmacy">Pharmacy</TabsTrigger>
          <TabsTrigger value="equipment">Equipment</TabsTrigger>
          <TabsTrigger value="referrals">Referrals</TabsTrigger>
        </TabsList>

        <TabsContent value="hospitals" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Partner Hospitals</CardTitle>
              <CardDescription>
                Network hospitals for specialized care and emergency services
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {hospitals.map((hospital) => (
                  <Card key={hospital.id}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">{hospital.name}</CardTitle>
                          <CardDescription>{hospital.type}</CardDescription>
                        </div>
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 text-yellow-500 fill-yellow-500" />
                          <span className="text-sm font-medium">{hospital.rating}</span>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-start gap-2">
                          <MapPin className="h-4 w-4 text-muted-foreground mt-0.5" />
                          <div>
                            <p className="text-sm">{hospital.address}</p>
                            <p className="text-xs text-muted-foreground">{hospital.distance} away</p>
                          </div>
                        </div>
                        
                        <div>
                          <p className="text-sm font-medium mb-1">Specialties:</p>
                          <div className="flex flex-wrap gap-1">
                            {hospital.specialties.map((specialty) => (
                              <Badge key={specialty} variant="secondary" className="text-xs">
                                {specialty}
                              </Badge>
                            ))}
                          </div>
                        </div>

                        <div className="flex gap-2">
                          {hospital.cashless && (
                            <Badge variant="outline" className="text-xs">
                              <CreditCard className="h-3 w-3 mr-1" />
                              Cashless
                            </Badge>
                          )}
                          {hospital.emergency && (
                            <Badge variant="outline" className="text-xs">
                              <AlertCircle className="h-3 w-3 mr-1" />
                              24x7 Emergency
                            </Badge>
                          )}
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <Button size="sm" variant="outline">
                            <Phone className="h-4 w-4 mr-2" />
                            Contact
                          </Button>
                          <Button size="sm">
                            <Navigation className="h-4 w-4 mr-2" />
                            Get Directions
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="doctors" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Network Doctors</CardTitle>
              <CardDescription>
                Book consultations with specialists
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Doctor</TableHead>
                    <TableHead>Specialization</TableHead>
                    <TableHead>Hospital</TableHead>
                    <TableHead>Experience</TableHead>
                    <TableHead>Fee</TableHead>
                    <TableHead>Availability</TableHead>
                    <TableHead>Languages</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {doctors.map((doctor) => (
                    <TableRow key={doctor.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">{doctor.name}</p>
                          <p className="text-xs text-muted-foreground">{doctor.qualification}</p>
                        </div>
                      </TableCell>
                      <TableCell>{doctor.specialization}</TableCell>
                      <TableCell>{doctor.hospital}</TableCell>
                      <TableCell>{doctor.experience} years</TableCell>
                      <TableCell>₹{doctor.consultationFee}</TableCell>
                      <TableCell>{doctor.availability}</TableCell>
                      <TableCell>
                        <div className="flex flex-wrap gap-1">
                          {doctor.languages.map((lang) => (
                            <Badge key={lang} variant="outline" className="text-xs">
                              {lang}
                            </Badge>
                          ))}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Button 
                          size="sm"
                          onClick={() => bookConsultation(doctor.id)}
                        >
                          Book
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="diagnostics" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Diagnostic Centers</CardTitle>
              <CardDescription>
                Partner labs for home sample collection and testing
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {diagnosticCenters.map((center) => (
                  <Card key={center.name}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-lg">{center.name}</CardTitle>
                        <Badge variant="secondary">{center.discount} off</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div>
                          <p className="text-sm font-medium mb-1">Services:</p>
                          <div className="flex flex-wrap gap-1">
                            {center.services.map((service) => (
                              <Badge key={service} variant="outline" className="text-xs">
                                {service}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        {center.homeCollection && (
                          <div className="flex items-center gap-2 text-sm text-green-600">
                            <CheckCircle className="h-4 w-4" />
                            Home Sample Collection Available
                          </div>
                        )}
                        <div className="flex gap-2">
                          <Button size="sm" variant="outline">View Tests</Button>
                          <Button size="sm">Book Test</Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pharmacy" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Pharmacy Partners</CardTitle>
              <CardDescription>
                Medicine delivery partners with special discounts
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {pharmacyPartners.map((pharmacy) => (
                  <Card key={pharmacy.name}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-lg">{pharmacy.name}</CardTitle>
                        {pharmacy.available24x7 && (
                          <Badge variant="default">24x7</Badge>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Delivery Time:</span>
                          <span className="text-sm font-medium">{pharmacy.delivery}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-sm">Discount:</span>
                          <Badge variant="secondary">{pharmacy.discount}</Badge>
                        </div>
                        <Button 
                          className="w-full"
                          onClick={() => orderMedicine(pharmacy.name)}
                        >
                          <Pill className="h-4 w-4 mr-2" />
                          Order Medicine
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Alert className="mt-4">
                <Shield className="h-4 w-4" />
                <AlertTitle>Prescription Required</AlertTitle>
                <AlertDescription>
                  Valid prescription required for all scheduled drugs. Upload prescription during ordering.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="equipment" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Medical Equipment Rental</CardTitle>
              <CardDescription>
                Rent medical equipment for home care
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Equipment</TableHead>
                    <TableHead>Daily Rent</TableHead>
                    <TableHead>Monthly Rent</TableHead>
                    <TableHead>Available Units</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {medicalEquipment.map((equipment) => (
                    <TableRow key={equipment.name}>
                      <TableCell className="font-medium">{equipment.name}</TableCell>
                      <TableCell>{equipment.dailyRent}</TableCell>
                      <TableCell>{equipment.monthlyRent}</TableCell>
                      <TableCell>
                        <Badge variant={equipment.available > 10 ? "default" : "secondary"}>
                          {equipment.available} units
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button 
                          size="sm"
                          onClick={() => rentEquipment(equipment.name)}
                        >
                          Rent Now
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div className="mt-4 p-4 bg-muted rounded-lg">
                <h4 className="font-medium mb-2">Rental Terms:</h4>
                <ul className="space-y-1 text-sm text-muted-foreground">
                  <li>• Free delivery and installation within city limits</li>
                  <li>• 24x7 technical support and maintenance</li>
                  <li>• Refundable security deposit required</li>
                  <li>• Minimum rental period: 7 days</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="referrals" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Patient Referrals</CardTitle>
              <CardDescription>
                Track and manage patient referrals to specialists
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Patient</TableHead>
                    <TableHead>Referred To</TableHead>
                    <TableHead>Hospital</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Priority</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {referrals.map((referral) => (
                    <TableRow key={referral.id}>
                      <TableCell className="font-medium">{referral.patientName}</TableCell>
                      <TableCell>{referral.referredTo}</TableCell>
                      <TableCell>{referral.hospital}</TableCell>
                      <TableCell>{referral.reason}</TableCell>
                      <TableCell>{format(new Date(referral.date), "dd MMM yyyy")}</TableCell>
                      <TableCell>
                        <Badge variant={getPriorityColor(referral.priority)}>
                          {referral.priority}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(referral.status)}>
                          {referral.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="ghost">
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Referral Statistics */}
          <div className="grid gap-4 md:grid-cols-3">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Top Referral Reasons</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Cardiac Issues</span>
                    <span className="font-medium">28%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Neurological</span>
                    <span className="font-medium">22%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Orthopedic</span>
                    <span className="font-medium">18%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Respiratory</span>
                    <span className="font-medium">15%</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Referral Success Rate</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">94%</div>
                <p className="text-sm text-muted-foreground mt-1">
                  Patients successfully seen within 48 hours
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-base">Average Wait Time</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">1.5 days</div>
                <p className="text-sm text-muted-foreground mt-1">
                  From referral to consultation
                </p>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* Emergency Services Dialog */}
      <Dialog open={emergencyDialogOpen} onOpenChange={setEmergencyDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Emergency Services</DialogTitle>
            <DialogDescription>
              Quick access to emergency healthcare services
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <Button 
              className="w-full justify-start" 
              variant="destructive"
              onClick={() => handleEmergency('ambulance')}
            >
              <Phone className="h-4 w-4 mr-2" />
              108 - Emergency Ambulance
            </Button>
            <Button 
              className="w-full justify-start" 
              variant="destructive"
              onClick={() => handleEmergency('maternal')}
            >
              <Phone className="h-4 w-4 mr-2" />
              102 - Maternal & Child Emergency
            </Button>
            <Button className="w-full justify-start" variant="outline">
              <Phone className="h-4 w-4 mr-2" />
              104 - Medical Helpline
            </Button>
            <Button className="w-full justify-start" variant="outline">
              <Phone className="h-4 w-4 mr-2" />
              1911 - Women's Helpline
            </Button>
            <Button className="w-full justify-start" variant="outline">
              <Phone className="h-4 w-4 mr-2" />
              14567 - Senior Citizen Helpline
            </Button>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setEmergencyDialogOpen(false)}>
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}