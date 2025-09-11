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
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { 
  CreditCard, Smartphone, QrCode, Building2, Receipt, 
  Calculator, Shield, IndianRupee, Users, Calendar,
  CheckCircle, Clock, AlertCircle, Banknote, Heart,
  TrendingUp, FileText, ArrowRight, Info, User
} from "lucide-react";
import { format } from "date-fns";

interface PaymentTransaction {
  id: string;
  date: string;
  clientName: string;
  amount: number;
  method: string;
  status: 'success' | 'pending' | 'failed';
  referenceId: string;
  serviceType: string;
}

interface InsuranceClaim {
  id: string;
  claimNumber: string;
  patientName: string;
  provider: string;
  amount: number;
  status: 'approved' | 'pending' | 'rejected' | 'processing';
  submittedDate: string;
  serviceDate: string;
}

interface PaymentPlan {
  name: string;
  frequency: string;
  amount: string;
  features: string[];
  popular?: boolean;
}

export default function PaymentGateway() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("upi");
  const [showQRDialog, setShowQRDialog] = useState(false);
  const [showEMICalculator, setShowEMICalculator] = useState(false);
  const [processingPayment, setProcessingPayment] = useState(false);
  
  // EMI Calculator states
  const [loanAmount, setLoanAmount] = useState(100000);
  const [tenure, setTenure] = useState(6);
  const [interestRate] = useState(12);

  // Payment form states
  const [paymentAmount, setPaymentAmount] = useState("");
  const [upiId, setUpiId] = useState("");
  const [selectedPlan, setSelectedPlan] = useState("");

  // Mock data
  const [transactions] = useState<PaymentTransaction[]>([
    {
      id: "TXN001",
      date: "2024-12-10",
      clientName: "Rajesh Kumar",
      amount: 25000,
      method: "UPI",
      status: "success",
      referenceId: "UPI2412101234567",
      serviceType: "Home Healthcare"
    },
    {
      id: "TXN002",
      date: "2024-12-09",
      clientName: "Priya Sharma",
      amount: 15000,
      method: "Razorpay",
      status: "success",
      referenceId: "RZP2412091234567",
      serviceType: "Nursing Care"
    },
    {
      id: "TXN003",
      date: "2024-12-08",
      clientName: "Mohammed Ali",
      amount: 85000,
      method: "Insurance",
      status: "pending",
      referenceId: "INS2412081234567",
      serviceType: "ICU at Home"
    }
  ]);

  const [insuranceClaims] = useState<InsuranceClaim[]>([
    {
      id: "CLM001",
      claimNumber: "STAR/2024/HC/12345",
      patientName: "Suresh Patel",
      provider: "Star Health Insurance",
      amount: 75000,
      status: "approved",
      submittedDate: "2024-12-01",
      serviceDate: "2024-11-25"
    },
    {
      id: "CLM002",
      claimNumber: "HDFC/2024/HC/67890",
      patientName: "Anita Reddy",
      provider: "HDFC ERGO",
      amount: 50000,
      status: "processing",
      submittedDate: "2024-12-05",
      serviceDate: "2024-11-30"
    },
    {
      id: "CLM003",
      claimNumber: "AB/2024/PMJAY/11111",
      patientName: "Ramesh Singh",
      provider: "Ayushman Bharat",
      amount: 30000,
      status: "pending",
      submittedDate: "2024-12-07",
      serviceDate: "2024-12-01"
    }
  ]);

  const paymentPlans: PaymentPlan[] = [
    {
      name: "Daily Care",
      frequency: "Per Day",
      amount: "₹500-1,000",
      features: [
        "Basic nursing care",
        "Medication management",
        "Vital monitoring",
        "Daily reports"
      ]
    },
    {
      name: "Weekly Package",
      frequency: "Per Week",
      amount: "₹3,000-6,000",
      features: [
        "Comprehensive care",
        "Doctor consultation",
        "Lab tests included",
        "24/7 support"
      ],
      popular: true
    },
    {
      name: "Monthly Premium",
      frequency: "Per Month",
      amount: "₹10,000-25,000",
      features: [
        "Full-time caregiver",
        "Medical equipment",
        "Emergency support",
        "Family training"
      ]
    },
    {
      name: "ICU at Home",
      frequency: "Per Month",
      amount: "₹80,000-1,00,000",
      features: [
        "Critical care nursing",
        "Advanced equipment",
        "Doctor visits daily",
        "Complete monitoring"
      ]
    }
  ];

  const governmentSchemes = [
    { name: "Ayushman Bharat (PMJAY)", coverage: "Up to ₹5 Lakhs", eligibility: "BPL families" },
    { name: "ECHS", coverage: "Full coverage", eligibility: "Ex-servicemen" },
    { name: "CGHS", coverage: "As per category", eligibility: "Central Govt employees" },
    { name: "State schemes", coverage: "Varies", eligibility: "State residents" }
  ];

  const generateUPIQR = () => {
    setShowQRDialog(true);
    toast({
      title: "QR Code Generated",
      description: "UPI QR code is ready for payment"
    });
  };

  const processRazorpayPayment = () => {
    setProcessingPayment(true);
    setTimeout(() => {
      setProcessingPayment(false);
      toast({
        title: "Payment Successful",
        description: `Payment of ₹${paymentAmount} processed via Razorpay`
      });
    }, 2000);
  };

  const submitInsuranceClaim = () => {
    toast({
      title: "Claim Submitted",
      description: "Insurance claim has been submitted for processing"
    });
  };

  const calculateEMI = () => {
    const principal = loanAmount;
    const rate = interestRate / 12 / 100;
    const time = tenure;
    
    const emi = (principal * rate * Math.pow(1 + rate, time)) / (Math.pow(1 + rate, time) - 1);
    const totalAmount = emi * time;
    const totalInterest = totalAmount - principal;
    
    return {
      emi: Math.round(emi),
      totalAmount: Math.round(totalAmount),
      totalInterest: Math.round(totalInterest)
    };
  };

  const emiDetails = calculateEMI();

  const generateReceipt = (transactionId: string) => {
    toast({
      title: "Receipt Generated",
      description: "Payment receipt with GST details has been downloaded"
    });
  };

  const splitPayment = () => {
    toast({
      title: "Payment Link Sent",
      description: "Payment split link has been sent to family members"
    });
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <CreditCard className="h-8 w-8 text-primary" />
            Payment Gateway
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage payments, insurance claims, and financial transactions
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setShowEMICalculator(true)}>
            <Calculator className="h-4 w-4 mr-2" />
            EMI Calculator
          </Button>
          <Button onClick={splitPayment}>
            <Users className="h-4 w-4 mr-2" />
            Split Payment
          </Button>
        </div>
      </div>

      {/* Payment Stats */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Collection</CardTitle>
            <IndianRupee className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹1,25,000</div>
            <p className="text-xs text-muted-foreground">+15% from yesterday</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Payments</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹3,45,000</div>
            <p className="text-xs text-muted-foreground">12 invoices</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Insurance Claims</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹5,75,000</div>
            <p className="text-xs text-muted-foreground">8 claims processing</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">98.5%</div>
            <p className="text-xs text-muted-foreground">Payment success</p>
          </CardContent>
        </Card>
      </div>

      {/* Payment Plans */}
      <Card>
        <CardHeader>
          <CardTitle>Service Payment Plans</CardTitle>
          <CardDescription>Flexible payment options for every budget</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-4">
            {paymentPlans.map((plan) => (
              <Card key={plan.name} className={plan.popular ? "border-primary" : ""}>
                {plan.popular && (
                  <div className="px-3 py-1 bg-primary text-primary-foreground text-xs text-center">
                    Most Popular
                  </div>
                )}
                <CardHeader>
                  <CardTitle className="text-lg">{plan.name}</CardTitle>
                  <CardDescription>{plan.frequency}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold mb-4">{plan.amount}</div>
                  <ul className="space-y-2">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-center text-sm">
                        <CheckCircle className="h-4 w-4 text-green-500 mr-2" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button className="w-full mt-4" variant={plan.popular ? "default" : "outline"}>
                    Select Plan
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Main Payment Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="upi">UPI Payments</TabsTrigger>
          <TabsTrigger value="razorpay">Cards/Banking</TabsTrigger>
          <TabsTrigger value="insurance">Insurance</TabsTrigger>
          <TabsTrigger value="government">Govt Schemes</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
        </TabsList>

        <TabsContent value="upi" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Smartphone className="h-5 w-5" />
                UPI Payment Collection
              </CardTitle>
              <CardDescription>
                Accept payments via UPI - India's fastest payment method
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="amount">Payment Amount (₹)</Label>
                    <Input
                      id="amount"
                      type="number"
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(e.target.value)}
                      placeholder="Enter amount"
                    />
                  </div>
                  <div>
                    <Label htmlFor="upiId">UPI ID (Optional)</Label>
                    <Input
                      id="upiId"
                      value={upiId}
                      onChange={(e) => setUpiId(e.target.value)}
                      placeholder="name@upi"
                    />
                  </div>
                  <div>
                    <Label htmlFor="service">Service Type</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select service" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="home-healthcare">Home Healthcare</SelectItem>
                        <SelectItem value="nursing">Nursing Care</SelectItem>
                        <SelectItem value="icu">ICU at Home</SelectItem>
                        <SelectItem value="physiotherapy">Physiotherapy</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={generateUPIQR} className="w-full">
                    <QrCode className="h-4 w-4 mr-2" />
                    Generate QR Code
                  </Button>
                </div>
                
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Static UPI QR</CardTitle>
                  </CardHeader>
                  <CardContent className="flex flex-col items-center">
                    <div className="w-48 h-48 bg-gray-100 rounded-lg flex items-center justify-center mb-4">
                      <QrCode className="h-32 w-32 text-gray-400" />
                    </div>
                    <p className="text-sm text-center text-muted-foreground">
                      primacycare@paytm
                    </p>
                    <div className="mt-4 space-y-2 text-sm">
                      <p className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        Accepts all UPI apps
                      </p>
                      <p className="flex items-center gap-2">
                        <CheckCircle className="h-4 w-4 text-green-500" />
                        Instant confirmation
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Supported UPI Apps */}
              <div className="mt-6">
                <h4 className="text-sm font-medium mb-3">Supported UPI Apps</h4>
                <div className="flex gap-4 flex-wrap">
                  {["Google Pay", "PhonePe", "Paytm", "BHIM", "Amazon Pay", "WhatsApp Pay"].map((app) => (
                    <Badge key={app} variant="secondary">{app}</Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="razorpay" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Razorpay Payment Gateway
              </CardTitle>
              <CardDescription>
                Accept payments via Credit/Debit Cards, Net Banking, and Wallets
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Alert>
                  <Info className="h-4 w-4" />
                  <AlertTitle>Test Mode</AlertTitle>
                  <AlertDescription>
                    This is a simulated Razorpay integration. In production, this would connect to actual Razorpay APIs.
                  </AlertDescription>
                </Alert>

                <div className="grid gap-4 md:grid-cols-2">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="cardNumber">Card Number</Label>
                      <Input
                        id="cardNumber"
                        placeholder="4111 1111 1111 1111"
                        maxLength={19}
                      />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="expiry">Expiry</Label>
                        <Input
                          id="expiry"
                          placeholder="MM/YY"
                          maxLength={5}
                        />
                      </div>
                      <div>
                        <Label htmlFor="cvv">CVV</Label>
                        <Input
                          id="cvv"
                          type="password"
                          placeholder="123"
                          maxLength={3}
                        />
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="name">Cardholder Name</Label>
                      <Input
                        id="name"
                        placeholder="Name on card"
                      />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <Card>
                      <CardHeader className="pb-3">
                        <CardTitle className="text-sm">Payment Summary</CardTitle>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-2">
                          <div className="flex justify-between">
                            <span className="text-sm">Service Amount</span>
                            <span className="text-sm">₹{paymentAmount || 0}</span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-sm">GST (18%)</span>
                            <span className="text-sm">₹{Math.round((Number(paymentAmount) || 0) * 0.18)}</span>
                          </div>
                          <Separator />
                          <div className="flex justify-between font-semibold">
                            <span>Total</span>
                            <span>₹{Math.round((Number(paymentAmount) || 0) * 1.18)}</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Button 
                      className="w-full" 
                      onClick={processRazorpayPayment}
                      disabled={processingPayment || !paymentAmount}
                    >
                      {processingPayment ? "Processing..." : "Pay Now"}
                    </Button>
                    
                    <div className="text-center">
                      <p className="text-xs text-muted-foreground">
                        Secured by Razorpay
                      </p>
                    </div>
                  </div>
                </div>

                {/* Other Payment Methods */}
                <div className="pt-4 border-t">
                  <h4 className="text-sm font-medium mb-3">Other Payment Methods</h4>
                  <div className="grid gap-2 md:grid-cols-3">
                    <Button variant="outline" className="justify-start">
                      <Banknote className="h-4 w-4 mr-2" />
                      Net Banking
                    </Button>
                    <Button variant="outline" className="justify-start">
                      <Smartphone className="h-4 w-4 mr-2" />
                      Mobile Wallets
                    </Button>
                    <Button variant="outline" className="justify-start">
                      <Building2 className="h-4 w-4 mr-2" />
                      Corporate Banking
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="insurance" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Insurance Claim Processing</CardTitle>
              <CardDescription>
                Manage and track insurance claims for healthcare services
              </CardDescription>
              <Button className="mt-4" onClick={submitInsuranceClaim}>
                <FileText className="h-4 w-4 mr-2" />
                Submit New Claim
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Claim Number</TableHead>
                    <TableHead>Patient</TableHead>
                    <TableHead>Provider</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Service Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {insuranceClaims.map((claim) => (
                    <TableRow key={claim.id}>
                      <TableCell className="font-medium">{claim.claimNumber}</TableCell>
                      <TableCell>{claim.patientName}</TableCell>
                      <TableCell>{claim.provider}</TableCell>
                      <TableCell>₹{claim.amount.toLocaleString('en-IN')}</TableCell>
                      <TableCell>{format(new Date(claim.serviceDate), "dd MMM yyyy")}</TableCell>
                      <TableCell>
                        <Badge variant={
                          claim.status === 'approved' ? 'default' :
                          claim.status === 'rejected' ? 'destructive' :
                          claim.status === 'processing' ? 'secondary' : 'outline'
                        }>
                          {claim.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="ghost">View</Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Insurance Partners */}
          <Card>
            <CardHeader>
              <CardTitle>Insurance Partners</CardTitle>
              <CardDescription>Partnered insurance providers for cashless treatment</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                {["Star Health", "HDFC ERGO", "ICICI Lombard", "Bajaj Allianz", "New India", "United India"].map((provider) => (
                  <div key={provider} className="flex items-center justify-between p-3 border rounded-lg">
                    <span className="font-medium">{provider}</span>
                    <Badge variant="outline">Active</Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="government" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Government Healthcare Schemes</CardTitle>
              <CardDescription>
                Process claims under various government healthcare programs
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {governmentSchemes.map((scheme) => (
                  <Card key={scheme.name}>
                    <CardHeader>
                      <div className="flex justify-between items-start">
                        <div>
                          <CardTitle className="text-lg">{scheme.name}</CardTitle>
                          <CardDescription>{scheme.eligibility}</CardDescription>
                        </div>
                        <Badge variant="secondary">{scheme.coverage}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="flex gap-2">
                        <Button size="sm">Check Eligibility</Button>
                        <Button size="sm" variant="outline">Submit Claim</Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Ayushman Bharat Special Section */}
              <Alert className="mt-4">
                <Heart className="h-4 w-4" />
                <AlertTitle>Ayushman Bharat - PMJAY</AlertTitle>
                <AlertDescription>
                  We are an empaneled healthcare provider under Ayushman Bharat. Eligible beneficiaries can avail 
                  cashless treatment up to ₹5 Lakhs per family per year. Check eligibility using Aadhaar or ration card.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="transactions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Transaction History</CardTitle>
              <CardDescription>
                View all payment transactions and generate receipts
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Date</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Service</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Reference</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Receipt</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell>{format(new Date(transaction.date), "dd MMM yyyy")}</TableCell>
                      <TableCell>{transaction.clientName}</TableCell>
                      <TableCell>{transaction.serviceType}</TableCell>
                      <TableCell className="font-semibold">
                        ₹{transaction.amount.toLocaleString('en-IN')}
                      </TableCell>
                      <TableCell>{transaction.method}</TableCell>
                      <TableCell className="text-xs">{transaction.referenceId}</TableCell>
                      <TableCell>
                        <Badge variant={
                          transaction.status === 'success' ? 'default' :
                          transaction.status === 'failed' ? 'destructive' : 'secondary'
                        }>
                          {transaction.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button 
                          size="sm" 
                          variant="ghost"
                          onClick={() => generateReceipt(transaction.id)}
                        >
                          <Receipt className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* QR Code Dialog */}
      <Dialog open={showQRDialog} onOpenChange={setShowQRDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>UPI Payment QR Code</DialogTitle>
            <DialogDescription>
              Scan this QR code with any UPI app to make payment
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center py-6">
            <div className="w-64 h-64 bg-gray-100 rounded-lg flex items-center justify-center">
              <QrCode className="h-48 w-48 text-gray-400" />
            </div>
            <div className="mt-4 text-center space-y-2">
              <p className="font-semibold text-lg">Amount: ₹{paymentAmount || 0}</p>
              <p className="text-sm text-muted-foreground">UPI ID: primacycare@paytm</p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowQRDialog(false)}>Close</Button>
            <Button>Download QR</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* EMI Calculator Dialog */}
      <Dialog open={showEMICalculator} onOpenChange={setShowEMICalculator}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>EMI Calculator</DialogTitle>
            <DialogDescription>
              Calculate monthly installments for long-term care packages
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div>
              <Label htmlFor="loanAmount">Package Amount (₹)</Label>
              <Input
                id="loanAmount"
                type="number"
                value={loanAmount}
                onChange={(e) => setLoanAmount(Number(e.target.value))}
              />
            </div>
            <div>
              <Label htmlFor="tenure">Tenure (Months)</Label>
              <Select value={tenure.toString()} onValueChange={(value) => setTenure(Number(value))}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3">3 Months</SelectItem>
                  <SelectItem value="6">6 Months</SelectItem>
                  <SelectItem value="9">9 Months</SelectItem>
                  <SelectItem value="12">12 Months</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Interest Rate</Label>
              <Input value={`${interestRate}% per annum`} disabled />
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-base">EMI Details</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <span>Monthly EMI</span>
                    <span className="font-semibold">₹{emiDetails.emi.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Interest</span>
                    <span>₹{emiDetails.totalInterest.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Amount</span>
                    <span className="font-semibold">₹{emiDetails.totalAmount.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowEMICalculator(false)}>Close</Button>
            <Button>Apply for EMI</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}