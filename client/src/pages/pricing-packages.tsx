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
import { Slider } from "@/components/ui/slider";
import { Switch } from "@/components/ui/switch";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { 
  IndianRupee, Package, Users, Building2, Shield,
  Calculator, TrendingUp, Heart, Clock, Star,
  CheckCircle, Info, Tag, Percent, Calendar
} from "lucide-react";

interface ServicePackage {
  id: string;
  name: string;
  category: string;
  monthlyPrice: number;
  dailyPrice?: number;
  features: string[];
  popular?: boolean;
  corporateDiscount?: number;
  insuranceCovered?: boolean;
}

interface CorporatePackage {
  company: string;
  employees: number;
  packageType: string;
  discount: number;
  contractValue: number;
  startDate: string;
  endDate: string;
}

export default function PricingPackages() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("packages");
  const [selectedPackage, setSelectedPackage] = useState<string>("");
  const [customQuoteAmount, setCustomQuoteAmount] = useState(50000);
  const [showCustomQuote, setShowCustomQuote] = useState(false);

  // Mock data
  const [packages] = useState<ServicePackage[]>([
    {
      id: "basic",
      name: "Basic Care",
      category: "Essential",
      monthlyPrice: 12000,
      dailyPrice: 500,
      features: [
        "8 hours daily care",
        "Basic health monitoring",
        "Medication reminders",
        "Daily activity assistance",
        "Weekly doctor teleconsultation",
        "Emergency support"
      ],
      insuranceCovered: true
    },
    {
      id: "standard",
      name: "Standard Care",
      category: "Comprehensive",
      monthlyPrice: 25000,
      dailyPrice: 1000,
      features: [
        "12 hours daily care",
        "Vital signs monitoring",
        "Medication management",
        "Physiotherapy support",
        "Bi-weekly doctor visits",
        "Lab tests included",
        "24/7 emergency support",
        "Family app access"
      ],
      popular: true,
      insuranceCovered: true
    },
    {
      id: "premium",
      name: "Premium Care",
      category: "Advanced",
      monthlyPrice: 50000,
      dailyPrice: 2000,
      features: [
        "24-hour dedicated care",
        "Advanced health monitoring",
        "Complete medication management",
        "Daily physiotherapy",
        "Weekly doctor visits",
        "All lab tests included",
        "Medical equipment provided",
        "Nutrition planning",
        "Specialist consultations",
        "Priority emergency response"
      ],
      corporateDiscount: 15,
      insuranceCovered: true
    },
    {
      id: "icu",
      name: "ICU at Home",
      category: "Critical Care",
      monthlyPrice: 90000,
      features: [
        "24x7 ICU-trained nursing",
        "Advanced monitoring equipment",
        "Daily doctor visits",
        "All medications included",
        "Ventilator support if needed",
        "24x7 doctor on-call",
        "Complete lab support",
        "Specialist team access",
        "Emergency protocols",
        "Hospital coordination"
      ],
      corporateDiscount: 10,
      insuranceCovered: true
    }
  ]);

  const [corporatePackages] = useState<CorporatePackage[]>([
    {
      company: "Infosys Ltd",
      employees: 250,
      packageType: "Elder Care Program",
      discount: 20,
      contractValue: 15000000,
      startDate: "2024-01-01",
      endDate: "2024-12-31"
    },
    {
      company: "Wipro",
      employees: 180,
      packageType: "Parent Care Benefits",
      discount: 18,
      contractValue: 10800000,
      startDate: "2024-04-01",
      endDate: "2025-03-31"
    },
    {
      company: "TCS",
      employees: 320,
      packageType: "Comprehensive Family Care",
      discount: 22,
      contractValue: 23040000,
      startDate: "2024-06-01",
      endDate: "2025-05-31"
    }
  ]);

  const addOnServices = [
    { name: "Dietician Consultation", price: 2000, frequency: "Monthly" },
    { name: "Yoga & Meditation", price: 3000, frequency: "Monthly" },
    { name: "Dental Check-up", price: 1500, frequency: "Quarterly" },
    { name: "Eye Check-up", price: 1000, frequency: "Quarterly" },
    { name: "Ambulance Service", price: 5000, frequency: "Per Trip" },
    { name: "Medical Equipment", price: 3000, frequency: "Monthly Rental" },
    { name: "Ayurvedic Therapy", price: 4000, frequency: "Monthly" },
    { name: "Speech Therapy", price: 5000, frequency: "Monthly" }
  ];

  const insurancePartners = [
    { name: "Star Health", coverage: "Up to ₹5 Lakhs", cashless: true },
    { name: "HDFC ERGO", coverage: "Up to ₹10 Lakhs", cashless: true },
    { name: "ICICI Lombard", coverage: "Up to ₹7 Lakhs", cashless: true },
    { name: "Bajaj Allianz", coverage: "Up to ₹5 Lakhs", cashless: false }
  ];

  const subsidyPrograms = [
    { name: "Senior Citizen Subsidy", discount: "15%", eligibility: "Age 75+" },
    { name: "BPL Card Holders", discount: "30%", eligibility: "Valid BPL Card" },
    { name: "Ex-Servicemen", discount: "20%", eligibility: "Service Records" },
    { name: "Single Parent", discount: "10%", eligibility: "Documentation Required" }
  ];

  const calculateCustomQuote = () => {
    const basePrice = customQuoteAmount;
    const gst = basePrice * 0.18;
    const total = basePrice + gst;
    
    return {
      base: basePrice,
      gst: gst,
      total: total,
      emi3: total / 3,
      emi6: total / 6,
      emi12: total / 12
    };
  };

  const generateQuote = () => {
    toast({
      title: "Quote Generated",
      description: "Custom quote has been generated and sent to the client"
    });
    setShowCustomQuote(false);
  };

  const applyPromoCode = (code: string) => {
    toast({
      title: "Promo Code Applied",
      description: `${code} - 10% discount applied to the package`
    });
  };

  const enrollCorporate = (company: string) => {
    toast({
      title: "Enrollment Initiated",
      description: `Corporate enrollment process started for ${company}`
    });
  };

  const quote = calculateCustomQuote();

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Package className="h-8 w-8 text-primary" />
            Pricing & Packages
          </h1>
          <p className="text-muted-foreground mt-1">
            Flexible pricing plans for every care requirement
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowCustomQuote(true)}>
            <Calculator className="h-4 w-4 mr-2" />
            Custom Quote
          </Button>
          <Button>
            <Tag className="h-4 w-4 mr-2" />
            Apply Promo
          </Button>
        </div>
      </div>

      {/* Pricing Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Plans</CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4</div>
            <p className="text-xs text-muted-foreground">Service packages</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Corporate Clients</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">Active contracts</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Insurance Partners</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-muted-foreground">Cashless providers</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Discount</CardTitle>
            <Percent className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">18%</div>
            <p className="text-xs text-muted-foreground">Corporate & bulk</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="packages">Service Packages</TabsTrigger>
          <TabsTrigger value="corporate">Corporate</TabsTrigger>
          <TabsTrigger value="insurance">Insurance</TabsTrigger>
          <TabsTrigger value="addons">Add-ons</TabsTrigger>
          <TabsTrigger value="subsidies">Subsidies</TabsTrigger>
          <TabsTrigger value="calculator">Calculator</TabsTrigger>
        </TabsList>

        <TabsContent value="packages" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-4">
            {packages.map((pkg) => (
              <Card key={pkg.id} className={pkg.popular ? "border-primary" : ""}>
                {pkg.popular && (
                  <div className="px-3 py-1 bg-primary text-primary-foreground text-xs text-center">
                    Most Popular
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="text-xl">{pkg.name}</CardTitle>
                  <CardDescription>{pkg.category}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="mb-4">
                    <div className="text-3xl font-bold">
                      ₹{pkg.monthlyPrice.toLocaleString('en-IN')}
                    </div>
                    <p className="text-sm text-muted-foreground">per month</p>
                    {pkg.dailyPrice && (
                      <p className="text-sm text-muted-foreground mt-1">
                        or ₹{pkg.dailyPrice}/day
                      </p>
                    )}
                  </div>

                  <div className="space-y-2 mb-4">
                    {pkg.features.map((feature, index) => (
                      <div key={index} className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2">
                    {pkg.insuranceCovered && (
                      <Badge variant="secondary" className="w-full justify-center">
                        <Shield className="h-3 w-3 mr-1" />
                        Insurance Covered
                      </Badge>
                    )}
                    {pkg.corporateDiscount && (
                      <Badge variant="outline" className="w-full justify-center">
                        {pkg.corporateDiscount}% Corporate Discount
                      </Badge>
                    )}
                  </div>

                  <Button className="w-full mt-4" variant={pkg.popular ? "default" : "outline"}>
                    Select Plan
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Comparison Table */}
          <Card>
            <CardHeader>
              <CardTitle>Package Comparison</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Feature</TableHead>
                    <TableHead>Basic</TableHead>
                    <TableHead>Standard</TableHead>
                    <TableHead>Premium</TableHead>
                    <TableHead>ICU at Home</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell>Care Hours</TableCell>
                    <TableCell>8 hours</TableCell>
                    <TableCell>12 hours</TableCell>
                    <TableCell>24 hours</TableCell>
                    <TableCell>24x7</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Doctor Visits</TableCell>
                    <TableCell>Weekly Tele</TableCell>
                    <TableCell>Bi-weekly</TableCell>
                    <TableCell>Weekly</TableCell>
                    <TableCell>Daily</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Lab Tests</TableCell>
                    <TableCell>-</TableCell>
                    <TableCell>Basic</TableCell>
                    <TableCell>All Included</TableCell>
                    <TableCell>All Included</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Equipment</TableCell>
                    <TableCell>-</TableCell>
                    <TableCell>Basic</TableCell>
                    <TableCell>Advanced</TableCell>
                    <TableCell>ICU Grade</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell>Emergency Support</TableCell>
                    <TableCell>Phone</TableCell>
                    <TableCell>24/7</TableCell>
                    <TableCell>Priority</TableCell>
                    <TableCell>Immediate</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="corporate" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Corporate Packages</CardTitle>
              <CardDescription>
                Special pricing for corporate employee benefits
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Company</TableHead>
                    <TableHead>Employees</TableHead>
                    <TableHead>Package Type</TableHead>
                    <TableHead>Discount</TableHead>
                    <TableHead>Contract Value</TableHead>
                    <TableHead>Duration</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {corporatePackages.map((corp, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{corp.company}</TableCell>
                      <TableCell>{corp.employees}</TableCell>
                      <TableCell>{corp.packageType}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{corp.discount}%</Badge>
                      </TableCell>
                      <TableCell>₹{(corp.contractValue / 100000).toFixed(1)}L</TableCell>
                      <TableCell>
                        {new Date(corp.startDate).toLocaleDateString()} - 
                        {new Date(corp.endDate).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline">Renew</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Corporate Benefits */}
              <div className="mt-6 grid gap-4 md:grid-cols-3">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Volume Discounts</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>10-50 employees</span>
                        <Badge variant="outline">10% off</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>51-100 employees</span>
                        <Badge variant="outline">15% off</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>100+ employees</span>
                        <Badge variant="outline">20% off</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Benefits Included</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-sm">Dedicated account manager</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-sm">Priority service</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        <span className="text-sm">Quarterly health camps</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">New Corporate Inquiry</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Button 
                      className="w-full"
                      onClick={() => enrollCorporate("New Company")}
                    >
                      <Building2 className="h-4 w-4 mr-2" />
                      Request Proposal
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insurance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Insurance Coverage</CardTitle>
              <CardDescription>
                Partner insurance providers for cashless treatment
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {insurancePartners.map((partner) => (
                  <Card key={partner.name}>
                    <CardHeader>
                      <div className="flex justify-between items-center">
                        <CardTitle className="text-lg">{partner.name}</CardTitle>
                        {partner.cashless && (
                          <Badge variant="default">Cashless</Badge>
                        )}
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        <div className="flex justify-between">
                          <span className="text-sm">Coverage:</span>
                          <span className="font-medium">{partner.coverage}</span>
                        </div>
                        <Button size="sm" className="w-full" variant="outline">
                          Check Eligibility
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Insurance Process */}
              <Alert className="mt-4">
                <Shield className="h-4 w-4" />
                <AlertTitle>Insurance Claim Process</AlertTitle>
                <AlertDescription>
                  <ol className="list-decimal list-inside mt-2 space-y-1">
                    <li>Verify insurance coverage at admission</li>
                    <li>Collect pre-authorization from insurer</li>
                    <li>Provide cashless treatment</li>
                    <li>Submit final bills to insurance</li>
                    <li>Follow up for claim settlement</li>
                  </ol>
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="addons" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Additional Services</CardTitle>
              <CardDescription>
                Enhance care packages with specialized services
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                {addOnServices.map((service) => (
                  <Card key={service.name}>
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-medium">{service.name}</p>
                          <p className="text-sm text-muted-foreground">{service.frequency}</p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">₹{service.price}</p>
                          <Switch className="mt-2" />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="subsidies" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Subsidy Programs</CardTitle>
              <CardDescription>
                Special discounts for eligible beneficiaries
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Program</TableHead>
                    <TableHead>Discount</TableHead>
                    <TableHead>Eligibility</TableHead>
                    <TableHead>Documents Required</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {subsidyPrograms.map((program) => (
                    <TableRow key={program.name}>
                      <TableCell className="font-medium">{program.name}</TableCell>
                      <TableCell>
                        <Badge variant="secondary">{program.discount}</Badge>
                      </TableCell>
                      <TableCell>{program.eligibility}</TableCell>
                      <TableCell>
                        <Button size="sm" variant="ghost">View List</Button>
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline">Apply</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Government Schemes */}
              <Alert className="mt-4">
                <Info className="h-4 w-4" />
                <AlertTitle>Government Healthcare Schemes</AlertTitle>
                <AlertDescription>
                  We accept Ayushman Bharat (PMJAY) cards for eligible services. 
                  Coverage up to ₹5 Lakhs per family per year for secondary and tertiary care.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calculator" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Price Calculator</CardTitle>
              <CardDescription>
                Calculate custom package pricing based on requirements
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <Label>Base Package</Label>
                    <Select value={selectedPackage} onValueChange={setSelectedPackage}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select base package" />
                      </SelectTrigger>
                      <SelectContent>
                        {packages.map((pkg) => (
                          <SelectItem key={pkg.id} value={pkg.id}>
                            {pkg.name} - ₹{pkg.monthlyPrice.toLocaleString('en-IN')}/month
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Service Duration</Label>
                    <RadioGroup defaultValue="monthly">
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="daily" id="daily" />
                        <Label htmlFor="daily">Daily</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="weekly" id="weekly" />
                        <Label htmlFor="weekly">Weekly</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="monthly" id="monthly" />
                        <Label htmlFor="monthly">Monthly</Label>
                      </div>
                      <div className="flex items-center space-x-2">
                        <RadioGroupItem value="annual" id="annual" />
                        <Label htmlFor="annual">Annual (10% off)</Label>
                      </div>
                    </RadioGroup>
                  </div>

                  <div>
                    <Label>Care Hours per Day</Label>
                    <Slider 
                      defaultValue={[12]} 
                      max={24} 
                      min={4}
                      step={4}
                      className="mt-2"
                    />
                    <span className="text-sm text-muted-foreground">12 hours selected</span>
                  </div>

                  <div>
                    <Label>Number of Caregivers</Label>
                    <Select defaultValue="1">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="1">1 Caregiver</SelectItem>
                        <SelectItem value="2">2 Caregivers (Shifts)</SelectItem>
                        <SelectItem value="3">3 Caregivers (8hr shifts)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Price Breakdown</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Base Package</span>
                        <span>₹{customQuoteAmount.toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Add-on Services</span>
                        <span>₹5,000</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Subtotal</span>
                        <span>₹{(customQuoteAmount + 5000).toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between text-green-600">
                        <span>Discount (10%)</span>
                        <span>-₹{((customQuoteAmount + 5000) * 0.1).toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>GST (18%)</span>
                        <span>₹{Math.round(quote.gst).toLocaleString('en-IN')}</span>
                      </div>
                      <div className="flex justify-between font-bold text-lg pt-2 border-t">
                        <span>Total</span>
                        <span>₹{Math.round(quote.total).toLocaleString('en-IN')}</span>
                      </div>
                    </div>

                    <div className="mt-4 p-3 bg-muted rounded">
                      <p className="text-sm font-medium mb-2">EMI Options</p>
                      <div className="space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span>3 months</span>
                          <span>₹{Math.round(quote.emi3).toLocaleString('en-IN')}/month</span>
                        </div>
                        <div className="flex justify-between">
                          <span>6 months</span>
                          <span>₹{Math.round(quote.emi6).toLocaleString('en-IN')}/month</span>
                        </div>
                        <div className="flex justify-between">
                          <span>12 months</span>
                          <span>₹{Math.round(quote.emi12).toLocaleString('en-IN')}/month</span>
                        </div>
                      </div>
                    </div>

                    <Button className="w-full mt-4" onClick={generateQuote}>
                      Generate Quote
                    </Button>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}