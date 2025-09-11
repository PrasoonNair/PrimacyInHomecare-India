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
import { Progress } from "@/components/ui/progress";
import { 
  Receipt, Calculator, FileText, Download, Upload, 
  IndianRupee, Building, Truck, AlertCircle, CheckCircle,
  Calendar, TrendingUp, FileSpreadsheet, CreditCard, Briefcase,
  ClipboardList, PieChart, BarChart3, Info
} from "lucide-react";
import { format } from "date-fns";

interface GSTInvoice {
  id: string;
  invoiceNumber: string;
  date: string;
  clientName: string;
  gstin: string;
  serviceType: string;
  hsnCode: string;
  taxableAmount: number;
  cgst: number;
  sgst: number;
  igst: number;
  totalAmount: number;
  status: 'paid' | 'pending' | 'cancelled';
  state: string;
}

interface GSTReturn {
  period: string;
  type: string;
  dueDate: string;
  status: 'filed' | 'pending' | 'overdue';
  taxPayable: number;
  inputCredit: number;
  netPayable: number;
}

export default function GSTManagement() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("invoices");
  const [selectedMonth, setSelectedMonth] = useState("2024-12");
  const [showInvoiceDialog, setShowInvoiceDialog] = useState(false);
  const [processingReturn, setProcessingReturn] = useState(false);

  // Mock data
  const [invoices] = useState<GSTInvoice[]>([
    {
      id: "INV001",
      invoiceNumber: "PRM/2024-25/001234",
      date: "2024-12-01",
      clientName: "Rajesh Kumar",
      gstin: "29ABCDE1234F1Z5",
      serviceType: "Home Healthcare Services",
      hsnCode: "9993",
      taxableAmount: 25000,
      cgst: 2250,
      sgst: 2250,
      igst: 0,
      totalAmount: 29500,
      status: "paid",
      state: "Karnataka"
    },
    {
      id: "INV002",
      invoiceNumber: "PRM/2024-25/001235",
      date: "2024-12-03",
      clientName: "Priya Sharma",
      gstin: "27ABCDE5678G1H2",
      serviceType: "ICU at Home Care",
      hsnCode: "9993",
      taxableAmount: 75000,
      cgst: 0,
      sgst: 0,
      igst: 13500,
      totalAmount: 88500,
      status: "pending",
      state: "Maharashtra"
    },
    {
      id: "INV003",
      invoiceNumber: "PRM/2024-25/001236",
      date: "2024-12-05",
      clientName: "Mohammed Ali",
      gstin: "33ABCDE9012J3K4",
      serviceType: "Nursing Care",
      hsnCode: "9993",
      taxableAmount: 15000,
      cgst: 1350,
      sgst: 1350,
      igst: 0,
      totalAmount: 17700,
      status: "paid",
      state: "Tamil Nadu"
    }
  ]);

  const [gstReturns] = useState<GSTReturn[]>([
    {
      period: "November 2024",
      type: "GSTR-1",
      dueDate: "2024-12-11",
      status: "filed",
      taxPayable: 125000,
      inputCredit: 0,
      netPayable: 125000
    },
    {
      period: "November 2024",
      type: "GSTR-3B",
      dueDate: "2024-12-20",
      status: "pending",
      taxPayable: 125000,
      inputCredit: 32000,
      netPayable: 93000
    },
    {
      period: "Q3 2024",
      type: "GSTR-9",
      dueDate: "2025-03-31",
      status: "pending",
      taxPayable: 450000,
      inputCredit: 85000,
      netPayable: 365000
    }
  ]);

  const hsnCodes = [
    { code: "9993", description: "Medical and Healthcare Services" },
    { code: "9994", description: "Medical Equipment Rental" },
    { code: "9995", description: "Diagnostic Services" },
    { code: "9996", description: "Support Services" }
  ];

  const [newInvoice, setNewInvoice] = useState({
    clientName: "",
    gstin: "",
    serviceType: "",
    hsnCode: "9993",
    taxableAmount: 0,
    state: "Karnataka",
    placeOfSupply: "Karnataka"
  });

  const calculateGST = (amount: number, state: string, supplyState: string) => {
    const rate = 0.18; // 18% GST for healthcare services
    const tax = amount * rate;
    
    if (state === supplyState) {
      // Same state - CGST + SGST
      return {
        cgst: tax / 2,
        sgst: tax / 2,
        igst: 0,
        total: amount + tax
      };
    } else {
      // Different state - IGST only
      return {
        cgst: 0,
        sgst: 0,
        igst: tax,
        total: amount + tax
      };
    }
  };

  const generateInvoice = () => {
    const gst = calculateGST(newInvoice.taxableAmount, newInvoice.state, newInvoice.placeOfSupply);
    
    toast({
      title: "Invoice Generated",
      description: `Invoice created with total amount ₹${gst.total.toLocaleString('en-IN')}`
    });
    
    setShowInvoiceDialog(false);
  };

  const downloadInvoice = (invoiceId: string) => {
    toast({
      title: "Invoice Downloaded",
      description: "GST invoice has been downloaded as PDF"
    });
  };

  const generateEWayBill = () => {
    toast({
      title: "E-Way Bill Generated",
      description: "E-Way Bill number: EWB123456789 generated successfully"
    });
  };

  const fileGSTReturn = (returnType: string) => {
    setProcessingReturn(true);
    setTimeout(() => {
      setProcessingReturn(false);
      toast({
        title: "GST Return Filed",
        description: `${returnType} has been filed successfully. ARN: ${Date.now()}`
      });
    }, 2000);
  };

  const validateGSTIN = (gstin: string) => {
    // Basic GSTIN validation pattern
    const pattern = /^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z]{1}[1-9A-Z]{1}Z[0-9A-Z]{1}$/;
    return pattern.test(gstin);
  };

  const monthlyStats = {
    totalSales: 485000,
    totalGSTCollected: 87300,
    cgst: 30600,
    sgst: 30600,
    igst: 26100,
    inputCredit: 15000,
    netPayable: 72300
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Receipt className="h-8 w-8 text-primary" />
            GST Management System
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage GST invoices, returns, and tax compliance
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={generateEWayBill}>
            <Truck className="h-4 w-4 mr-2" />
            E-Way Bill
          </Button>
          <Dialog open={showInvoiceDialog} onOpenChange={setShowInvoiceDialog}>
            <DialogTrigger asChild>
              <Button>
                <Receipt className="h-4 w-4 mr-2" />
                New Invoice
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[625px]">
              <DialogHeader>
                <DialogTitle>Generate GST Invoice</DialogTitle>
                <DialogDescription>
                  Create a new GST-compliant invoice for healthcare services
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="clientName">Client Name</Label>
                    <Input
                      id="clientName"
                      value={newInvoice.clientName}
                      onChange={(e) => setNewInvoice({...newInvoice, clientName: e.target.value})}
                      placeholder="Enter client name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="gstin">GSTIN</Label>
                    <Input
                      id="gstin"
                      value={newInvoice.gstin}
                      onChange={(e) => setNewInvoice({...newInvoice, gstin: e.target.value})}
                      placeholder="29ABCDE1234F1Z5"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="serviceType">Service Type</Label>
                    <Select 
                      value={newInvoice.serviceType}
                      onValueChange={(value) => setNewInvoice({...newInvoice, serviceType: value})}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select service" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="home-healthcare">Home Healthcare</SelectItem>
                        <SelectItem value="nursing-care">Nursing Care</SelectItem>
                        <SelectItem value="icu-at-home">ICU at Home</SelectItem>
                        <SelectItem value="physiotherapy">Physiotherapy</SelectItem>
                        <SelectItem value="medical-equipment">Medical Equipment</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="hsnCode">HSN/SAC Code</Label>
                    <Select 
                      value={newInvoice.hsnCode}
                      onValueChange={(value) => setNewInvoice({...newInvoice, hsnCode: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {hsnCodes.map((hsn) => (
                          <SelectItem key={hsn.code} value={hsn.code}>
                            {hsn.code} - {hsn.description}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="state">State</Label>
                    <Select 
                      value={newInvoice.state}
                      onValueChange={(value) => setNewInvoice({...newInvoice, state: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Karnataka">Karnataka</SelectItem>
                        <SelectItem value="Maharashtra">Maharashtra</SelectItem>
                        <SelectItem value="Tamil Nadu">Tamil Nadu</SelectItem>
                        <SelectItem value="Delhi">Delhi</SelectItem>
                        <SelectItem value="Gujarat">Gujarat</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="placeOfSupply">Place of Supply</Label>
                    <Select 
                      value={newInvoice.placeOfSupply}
                      onValueChange={(value) => setNewInvoice({...newInvoice, placeOfSupply: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Karnataka">Karnataka</SelectItem>
                        <SelectItem value="Maharashtra">Maharashtra</SelectItem>
                        <SelectItem value="Tamil Nadu">Tamil Nadu</SelectItem>
                        <SelectItem value="Delhi">Delhi</SelectItem>
                        <SelectItem value="Gujarat">Gujarat</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="amount">Taxable Amount (₹)</Label>
                  <Input
                    id="amount"
                    type="number"
                    value={newInvoice.taxableAmount}
                    onChange={(e) => setNewInvoice({...newInvoice, taxableAmount: Number(e.target.value)})}
                    placeholder="Enter amount"
                  />
                </div>
                
                {newInvoice.taxableAmount > 0 && (
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">Tax Calculation</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2 text-sm">
                        {(() => {
                          const calc = calculateGST(newInvoice.taxableAmount, newInvoice.state, newInvoice.placeOfSupply);
                          return (
                            <>
                              <div className="flex justify-between">
                                <span>Taxable Amount:</span>
                                <span>₹{newInvoice.taxableAmount.toLocaleString('en-IN')}</span>
                              </div>
                              {calc.cgst > 0 && (
                                <>
                                  <div className="flex justify-between">
                                    <span>CGST (9%):</span>
                                    <span>₹{calc.cgst.toLocaleString('en-IN')}</span>
                                  </div>
                                  <div className="flex justify-between">
                                    <span>SGST (9%):</span>
                                    <span>₹{calc.sgst.toLocaleString('en-IN')}</span>
                                  </div>
                                </>
                              )}
                              {calc.igst > 0 && (
                                <div className="flex justify-between">
                                  <span>IGST (18%):</span>
                                  <span>₹{calc.igst.toLocaleString('en-IN')}</span>
                                </div>
                              )}
                              <div className="flex justify-between font-bold pt-2 border-t">
                                <span>Total Amount:</span>
                                <span>₹{calc.total.toLocaleString('en-IN')}</span>
                              </div>
                            </>
                          );
                        })()}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowInvoiceDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={generateInvoice}>Generate Invoice</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Monthly Overview Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Sales</CardTitle>
            <IndianRupee className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{monthlyStats.totalSales.toLocaleString('en-IN')}</div>
            <p className="text-xs text-muted-foreground">December 2024</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">GST Collected</CardTitle>
            <Calculator className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{monthlyStats.totalGSTCollected.toLocaleString('en-IN')}</div>
            <p className="text-xs text-muted-foreground">CGST + SGST + IGST</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Input Credit</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{monthlyStats.inputCredit.toLocaleString('en-IN')}</div>
            <p className="text-xs text-muted-foreground">Available ITC</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net Payable</CardTitle>
            <Briefcase className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{monthlyStats.netPayable.toLocaleString('en-IN')}</div>
            <p className="text-xs text-muted-foreground">After ITC adjustment</p>
          </CardContent>
        </Card>
      </div>

      {/* GST Return Alert */}
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Upcoming GST Return</AlertTitle>
        <AlertDescription>
          GSTR-3B for November 2024 is due on December 20, 2024. Net payable: ₹93,000
        </AlertDescription>
      </Alert>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
          <TabsTrigger value="returns">GST Returns</TabsTrigger>
          <TabsTrigger value="hsn-codes">HSN/SAC</TabsTrigger>
          <TabsTrigger value="tds">TDS/TCS</TabsTrigger>
          <TabsTrigger value="reports">Reports</TabsTrigger>
        </TabsList>

        <TabsContent value="invoices" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>GST Invoices</CardTitle>
              <CardDescription>
                Manage all GST-compliant invoices for healthcare services
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Invoice No.</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>GSTIN</TableHead>
                    <TableHead>Service</TableHead>
                    <TableHead>Taxable Amt</TableHead>
                    <TableHead>GST</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {invoices.map((invoice) => (
                    <TableRow key={invoice.id}>
                      <TableCell className="font-medium">{invoice.invoiceNumber}</TableCell>
                      <TableCell>{format(new Date(invoice.date), "dd MMM yyyy")}</TableCell>
                      <TableCell>{invoice.clientName}</TableCell>
                      <TableCell className="text-xs">{invoice.gstin}</TableCell>
                      <TableCell>{invoice.serviceType}</TableCell>
                      <TableCell>₹{invoice.taxableAmount.toLocaleString('en-IN')}</TableCell>
                      <TableCell>
                        <div className="text-xs">
                          {invoice.cgst > 0 && <div>C: ₹{invoice.cgst.toLocaleString('en-IN')}</div>}
                          {invoice.sgst > 0 && <div>S: ₹{invoice.sgst.toLocaleString('en-IN')}</div>}
                          {invoice.igst > 0 && <div>I: ₹{invoice.igst.toLocaleString('en-IN')}</div>}
                        </div>
                      </TableCell>
                      <TableCell className="font-semibold">
                        ₹{invoice.totalAmount.toLocaleString('en-IN')}
                      </TableCell>
                      <TableCell>
                        <Badge variant={invoice.status === 'paid' ? 'default' : 'secondary'}>
                          {invoice.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Button 
                          size="sm" 
                          variant="ghost"
                          onClick={() => downloadInvoice(invoice.id)}
                        >
                          <Download className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="returns" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>GST Returns</CardTitle>
              <CardDescription>
                File and track monthly/quarterly GST returns
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Period</TableHead>
                    <TableHead>Return Type</TableHead>
                    <TableHead>Due Date</TableHead>
                    <TableHead>Tax Payable</TableHead>
                    <TableHead>Input Credit</TableHead>
                    <TableHead>Net Payable</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {gstReturns.map((gstReturn, index) => (
                    <TableRow key={index}>
                      <TableCell className="font-medium">{gstReturn.period}</TableCell>
                      <TableCell>{gstReturn.type}</TableCell>
                      <TableCell>{format(new Date(gstReturn.dueDate), "dd MMM yyyy")}</TableCell>
                      <TableCell>₹{gstReturn.taxPayable.toLocaleString('en-IN')}</TableCell>
                      <TableCell>₹{gstReturn.inputCredit.toLocaleString('en-IN')}</TableCell>
                      <TableCell className="font-semibold">
                        ₹{gstReturn.netPayable.toLocaleString('en-IN')}
                      </TableCell>
                      <TableCell>
                        <Badge variant={
                          gstReturn.status === 'filed' ? 'default' : 
                          gstReturn.status === 'overdue' ? 'destructive' : 'secondary'
                        }>
                          {gstReturn.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {gstReturn.status !== 'filed' && (
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => fileGSTReturn(gstReturn.type)}
                            disabled={processingReturn}
                          >
                            {processingReturn ? "Processing..." : "File Return"}
                          </Button>
                        )}
                        {gstReturn.status === 'filed' && (
                          <Button size="sm" variant="ghost">
                            <Download className="h-4 w-4" />
                          </Button>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Return Filing Progress */}
          {processingReturn && (
            <Card>
              <CardHeader>
                <CardTitle>Filing GST Return</CardTitle>
              </CardHeader>
              <CardContent>
                <Progress value={66} />
                <p className="text-sm text-muted-foreground mt-2">
                  Validating data and preparing return...
                </p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="hsn-codes" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>HSN/SAC Codes for Healthcare Services</CardTitle>
              <CardDescription>
                Standard codes for GST classification of healthcare services
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>HSN/SAC Code</TableHead>
                    <TableHead>Description</TableHead>
                    <TableHead>GST Rate</TableHead>
                    <TableHead>Category</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-medium">9993</TableCell>
                    <TableCell>Medical and healthcare services including diagnostics</TableCell>
                    <TableCell>18%</TableCell>
                    <TableCell>Healthcare Services</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">9994</TableCell>
                    <TableCell>Medical equipment rental and leasing services</TableCell>
                    <TableCell>18%</TableCell>
                    <TableCell>Equipment Services</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">9995</TableCell>
                    <TableCell>Diagnostic and pathological services</TableCell>
                    <TableCell>18%</TableCell>
                    <TableCell>Diagnostic Services</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">9996</TableCell>
                    <TableCell>Support services including ambulance</TableCell>
                    <TableCell>18%</TableCell>
                    <TableCell>Support Services</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">3004</TableCell>
                    <TableCell>Medicaments (medicines)</TableCell>
                    <TableCell>5% / 12%</TableCell>
                    <TableCell>Pharmaceutical</TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">9018</TableCell>
                    <TableCell>Medical instruments and appliances</TableCell>
                    <TableCell>12%</TableCell>
                    <TableCell>Medical Equipment</TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="tds" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>TDS & Professional Tax</CardTitle>
              <CardDescription>
                Manage tax deductions and professional tax calculations
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">TDS Summary</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm">TDS on Professional Services (194J)</span>
                      <span className="font-semibold">₹12,500</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">TDS on Rent (194I)</span>
                      <span className="font-semibold">₹8,000</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">TDS on Salaries (192)</span>
                      <span className="font-semibold">₹45,000</span>
                    </div>
                    <div className="flex justify-between pt-3 border-t">
                      <span className="font-medium">Total TDS Payable</span>
                      <span className="font-bold">₹65,500</span>
                    </div>
                    <Button className="w-full mt-3">File TDS Return</Button>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Professional Tax</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm">Karnataka</span>
                      <span className="font-semibold">₹2,500</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Maharashtra</span>
                      <span className="font-semibold">₹2,500</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Tamil Nadu</span>
                      <span className="font-semibold">₹2,500</span>
                    </div>
                    <div className="flex justify-between pt-3 border-t">
                      <span className="font-medium">Total PT Payable</span>
                      <span className="font-bold">₹7,500</span>
                    </div>
                    <Button className="w-full mt-3" variant="outline">Generate Challan</Button>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="reports" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>GST Reports & Analytics</CardTitle>
              <CardDescription>
                Generate various GST reports for compliance and analysis
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-3">
                <Card className="cursor-pointer hover:bg-accent">
                  <CardHeader>
                    <FileSpreadsheet className="h-8 w-8 text-primary mb-2" />
                    <CardTitle className="text-base">Sales Register</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Detailed sales register with GST breakup
                    </p>
                    <Button className="mt-3 w-full" size="sm">Generate</Button>
                  </CardContent>
                </Card>

                <Card className="cursor-pointer hover:bg-accent">
                  <CardHeader>
                    <BarChart3 className="h-8 w-8 text-primary mb-2" />
                    <CardTitle className="text-base">Tax Liability Report</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Monthly tax liability analysis
                    </p>
                    <Button className="mt-3 w-full" size="sm">Generate</Button>
                  </CardContent>
                </Card>

                <Card className="cursor-pointer hover:bg-accent">
                  <CardHeader>
                    <PieChart className="h-8 w-8 text-primary mb-2" />
                    <CardTitle className="text-base">ITC Report</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground">
                      Input tax credit utilization report
                    </p>
                    <Button className="mt-3 w-full" size="sm">Generate</Button>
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