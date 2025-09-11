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
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { 
  UserCheck, Shield, FileCheck, Camera, Upload, 
  Fingerprint, CreditCard, Building, AlertCircle, CheckCircle,
  Clock, XCircle, FileText, User, Users, BadgeCheck, Lock,
  Download, Eye, RefreshCw, Search, ChevronRight
} from "lucide-react";
import { format } from "date-fns";

interface StaffVerification {
  id: string;
  name: string;
  role: string;
  aadhaarNumber: string;
  aadhaarStatus: 'verified' | 'pending' | 'failed';
  policeVerification: 'completed' | 'in-progress' | 'pending' | 'expired';
  medicalCertificate: 'valid' | 'expired' | 'pending';
  professionalLicense: string;
  licenseStatus: 'active' | 'expired' | 'pending';
  verificationDate: string;
  nextRenewal: string;
}

interface Document {
  id: string;
  type: string;
  documentNumber: string;
  uploadDate: string;
  verificationStatus: 'verified' | 'pending' | 'rejected';
  expiryDate?: string;
  verifiedBy?: string;
}

export default function IdentityVerification() {
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("aadhaar");
  const [showAadhaarDialog, setShowAadhaarDialog] = useState(false);
  const [verificationProgress, setVerificationProgress] = useState(0);
  const [aadhaarNumber, setAadhaarNumber] = useState("");
  const [captchaCode, setCaptchaCode] = useState("");
  const [otp, setOtp] = useState("");
  const [selectedStaffId, setSelectedStaffId] = useState<string | null>(null);

  // Mock data
  const [staffMembers] = useState<StaffVerification[]>([
    {
      id: "STF001",
      name: "Priya Sharma",
      role: "Registered Nurse",
      aadhaarNumber: "XXXX XXXX 4567",
      aadhaarStatus: "verified",
      policeVerification: "completed",
      medicalCertificate: "valid",
      professionalLicense: "KA/NMC/2023/12345",
      licenseStatus: "active",
      verificationDate: "2024-11-15",
      nextRenewal: "2025-11-14"
    },
    {
      id: "STF002",
      name: "Rajesh Kumar",
      role: "Caregiver",
      aadhaarNumber: "XXXX XXXX 8901",
      aadhaarStatus: "verified",
      policeVerification: "in-progress",
      medicalCertificate: "valid",
      professionalLicense: "N/A",
      licenseStatus: "pending",
      verificationDate: "2024-12-01",
      nextRenewal: "2025-12-01"
    },
    {
      id: "STF003",
      name: "Fatima Khan",
      role: "Physiotherapist",
      aadhaarNumber: "XXXX XXXX 2345",
      aadhaarStatus: "pending",
      policeVerification: "pending",
      medicalCertificate: "expired",
      professionalLicense: "MH/IAP/2023/67890",
      licenseStatus: "active",
      verificationDate: "2024-10-20",
      nextRenewal: "2025-10-19"
    }
  ]);

  const [documents] = useState<Document[]>([
    {
      id: "DOC001",
      type: "PAN Card",
      documentNumber: "ABCDE1234F",
      uploadDate: "2024-11-20",
      verificationStatus: "verified",
      verifiedBy: "DigiLocker API"
    },
    {
      id: "DOC002",
      type: "Nursing Registration",
      documentNumber: "NMC/KA/2023/12345",
      uploadDate: "2024-11-15",
      verificationStatus: "verified",
      expiryDate: "2025-11-14",
      verifiedBy: "NMC Database"
    },
    {
      id: "DOC003",
      type: "Police Clearance",
      documentNumber: "PCL/2024/56789",
      uploadDate: "2024-12-01",
      verificationStatus: "pending",
      expiryDate: "2025-12-01",
      verifiedBy: "State Police"
    },
    {
      id: "DOC004",
      type: "Medical Fitness",
      documentNumber: "MED/2024/11111",
      uploadDate: "2024-11-25",
      verificationStatus: "verified",
      expiryDate: "2025-05-24",
      verifiedBy: "Apollo Hospitals"
    }
  ]);

  const verificationStats = {
    totalStaff: 156,
    fullyVerified: 142,
    pendingVerification: 8,
    expiringSoon: 6,
    complianceRate: 91
  };

  const verificationChecklist = [
    { item: "Aadhaar Verification", required: true, status: "completed" },
    { item: "Police Verification", required: true, status: "in-progress" },
    { item: "Medical Certificate", required: true, status: "completed" },
    { item: "Professional License", required: false, status: "completed" },
    { item: "Address Proof", required: true, status: "completed" },
    { item: "Reference Check", required: true, status: "pending" }
  ];

  const handleAadhaarVerification = () => {
    if (aadhaarNumber.length !== 12) {
      toast({
        title: "Invalid Aadhaar",
        description: "Please enter a valid 12-digit Aadhaar number",
        variant: "destructive"
      });
      return;
    }

    setVerificationProgress(0);
    const interval = setInterval(() => {
      setVerificationProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          toast({
            title: "Verification Complete",
            description: "Aadhaar verification successful"
          });
          setShowAadhaarDialog(false);
          return 100;
        }
        return prev + 20;
      });
    }, 500);
  };

  const initiatePoliceVerification = (staffId: string) => {
    toast({
      title: "Police Verification Initiated",
      description: "Application submitted to local police station. Tracking ID: PV2024121234"
    });
  };

  const uploadToDigiLocker = () => {
    toast({
      title: "DigiLocker Connected",
      description: "Documents fetched from DigiLocker successfully"
    });
  };

  const generateBackgroundReport = () => {
    toast({
      title: "Report Generated",
      description: "Comprehensive background verification report downloaded"
    });
  };

  const sendOTP = () => {
    toast({
      title: "OTP Sent",
      description: "OTP has been sent to registered mobile number"
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified':
      case 'completed':
      case 'valid':
      case 'active':
        return 'default';
      case 'pending':
      case 'in-progress':
        return 'secondary';
      case 'failed':
      case 'expired':
      case 'rejected':
        return 'destructive';
      default:
        return 'outline';
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <UserCheck className="h-8 w-8 text-primary" />
            Identity Verification System
          </h1>
          <p className="text-muted-foreground mt-1">
            Comprehensive verification for staff and client identity management
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={uploadToDigiLocker}>
            <Building className="h-4 w-4 mr-2" />
            DigiLocker
          </Button>
          <Button onClick={generateBackgroundReport}>
            <Download className="h-4 w-4 mr-2" />
            Generate Report
          </Button>
        </div>
      </div>

      {/* Verification Stats */}
      <div className="grid gap-4 md:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Staff</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{verificationStats.totalStaff}</div>
            <p className="text-xs text-muted-foreground">Active employees</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fully Verified</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{verificationStats.fullyVerified}</div>
            <p className="text-xs text-muted-foreground">Complete verification</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{verificationStats.pendingVerification}</div>
            <p className="text-xs text-muted-foreground">Awaiting verification</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Expiring Soon</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{verificationStats.expiringSoon}</div>
            <p className="text-xs text-muted-foreground">Next 30 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Rate</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{verificationStats.complianceRate}%</div>
            <Progress value={verificationStats.complianceRate} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      {/* Verification Alert */}
      <Alert>
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Verification Required</AlertTitle>
        <AlertDescription>
          {verificationStats.pendingVerification} staff members have pending verifications. 
          {verificationStats.expiringSoon} documents expiring in the next 30 days.
        </AlertDescription>
      </Alert>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="aadhaar">Aadhaar</TabsTrigger>
          <TabsTrigger value="police">Police Verification</TabsTrigger>
          <TabsTrigger value="medical">Medical</TabsTrigger>
          <TabsTrigger value="professional">Professional</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="staff">Staff Overview</TabsTrigger>
        </TabsList>

        <TabsContent value="aadhaar" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Fingerprint className="h-5 w-5" />
                Aadhaar Verification
              </CardTitle>
              <CardDescription>
                Verify identity using UIDAI Aadhaar authentication
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-6 md:grid-cols-2">
                <div className="space-y-4">
                  <Alert>
                    <Lock className="h-4 w-4" />
                    <AlertTitle>Secure Verification</AlertTitle>
                    <AlertDescription>
                      This is a simulated Aadhaar verification. In production, this would connect to UIDAI APIs.
                    </AlertDescription>
                  </Alert>

                  <Dialog open={showAadhaarDialog} onOpenChange={setShowAadhaarDialog}>
                    <DialogTrigger asChild>
                      <Button className="w-full">
                        <CreditCard className="h-4 w-4 mr-2" />
                        Start Aadhaar Verification
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[500px]">
                      <DialogHeader>
                        <DialogTitle>Aadhaar Verification</DialogTitle>
                        <DialogDescription>
                          Enter Aadhaar details for verification
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div>
                          <Label htmlFor="aadhaar">Aadhaar Number</Label>
                          <Input
                            id="aadhaar"
                            value={aadhaarNumber}
                            onChange={(e) => setAadhaarNumber(e.target.value.replace(/\D/g, ''))}
                            placeholder="Enter 12-digit Aadhaar"
                            maxLength={12}
                          />
                        </div>
                        
                        <div>
                          <Label htmlFor="captcha">Enter Captcha</Label>
                          <div className="flex gap-2">
                            <div className="bg-gray-100 p-2 rounded flex-1 text-center font-mono text-lg">
                              A7B3X9
                            </div>
                            <Input
                              id="captcha"
                              value={captchaCode}
                              onChange={(e) => setCaptchaCode(e.target.value)}
                              placeholder="Enter captcha"
                              className="flex-1"
                            />
                          </div>
                        </div>

                        <Button onClick={sendOTP} variant="outline" className="w-full">
                          Send OTP
                        </Button>

                        <div>
                          <Label htmlFor="otp">Enter OTP</Label>
                          <Input
                            id="otp"
                            value={otp}
                            onChange={(e) => setOtp(e.target.value)}
                            placeholder="6-digit OTP"
                            maxLength={6}
                          />
                        </div>

                        {verificationProgress > 0 && (
                          <div>
                            <Progress value={verificationProgress} />
                            <p className="text-sm text-muted-foreground mt-2">
                              Verifying with UIDAI...
                            </p>
                          </div>
                        )}
                      </div>
                      <DialogFooter>
                        <Button variant="outline" onClick={() => setShowAadhaarDialog(false)}>
                          Cancel
                        </Button>
                        <Button onClick={handleAadhaarVerification}>
                          Verify
                        </Button>
                      </DialogFooter>
                    </DialogContent>
                  </Dialog>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Recent Verifications</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-green-500" />
                            <span className="text-sm">Priya Sharma</span>
                          </div>
                          <span className="text-xs text-muted-foreground">2 hours ago</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <CheckCircle className="h-4 w-4 text-green-500" />
                            <span className="text-sm">Rajesh Kumar</span>
                          </div>
                          <span className="text-xs text-muted-foreground">5 hours ago</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <XCircle className="h-4 w-4 text-red-500" />
                            <span className="text-sm">Invalid attempt</span>
                          </div>
                          <span className="text-xs text-muted-foreground">1 day ago</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="space-y-4">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Verification Features</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium">Biometric Authentication</p>
                            <p className="text-xs text-muted-foreground">
                              Fingerprint or Iris scan verification
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium">OTP Verification</p>
                            <p className="text-xs text-muted-foreground">
                              SMS OTP to registered mobile number
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium">Demographic Data</p>
                            <p className="text-xs text-muted-foreground">
                              Name, DOB, Address verification
                            </p>
                          </div>
                        </div>
                        <div className="flex items-start gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium">Photo Matching</p>
                            <p className="text-xs text-muted-foreground">
                              AI-powered photo comparison
                            </p>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Bulk Verification</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-muted-foreground mb-4">
                        Upload CSV file with Aadhaar numbers for bulk verification
                      </p>
                      <div className="flex gap-2">
                        <Button variant="outline" className="flex-1">
                          <Upload className="h-4 w-4 mr-2" />
                          Upload CSV
                        </Button>
                        <Button variant="outline" className="flex-1">
                          <Download className="h-4 w-4 mr-2" />
                          Template
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="police" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Police Verification Status</CardTitle>
              <CardDescription>
                Track police verification for all staff members
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Staff Name</TableHead>
                    <TableHead>Application No.</TableHead>
                    <TableHead>Station</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Applied Date</TableHead>
                    <TableHead>Valid Until</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  <TableRow>
                    <TableCell className="font-medium">Priya Sharma</TableCell>
                    <TableCell>PV/2024/KA/12345</TableCell>
                    <TableCell>Koramangala PS</TableCell>
                    <TableCell>
                      <Badge variant="default">Completed</Badge>
                    </TableCell>
                    <TableCell>15 Nov 2024</TableCell>
                    <TableCell>14 Nov 2025</TableCell>
                    <TableCell>
                      <Button size="sm" variant="ghost">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Rajesh Kumar</TableCell>
                    <TableCell>PV/2024/MH/67890</TableCell>
                    <TableCell>Andheri PS</TableCell>
                    <TableCell>
                      <Badge variant="secondary">In Progress</Badge>
                    </TableCell>
                    <TableCell>01 Dec 2024</TableCell>
                    <TableCell>-</TableCell>
                    <TableCell>
                      <Button size="sm" variant="ghost">
                        <RefreshCw className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell className="font-medium">Fatima Khan</TableCell>
                    <TableCell>-</TableCell>
                    <TableCell>-</TableCell>
                    <TableCell>
                      <Badge variant="outline">Pending</Badge>
                    </TableCell>
                    <TableCell>-</TableCell>
                    <TableCell>-</TableCell>
                    <TableCell>
                      <Button 
                        size="sm" 
                        variant="outline"
                        onClick={() => initiatePoliceVerification("STF003")}
                      >
                        Initiate
                      </Button>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>

              <div className="mt-4 p-4 bg-muted rounded-lg">
                <h4 className="font-medium mb-2">Police Verification Process</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-xs">1</div>
                    <span>Submit application online with documents</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-xs">2</div>
                    <span>Physical verification at local police station</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-xs">3</div>
                    <span>Background check and criminal record verification</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-primary text-white flex items-center justify-center text-xs">4</div>
                    <span>Certificate issued (valid for 1 year)</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="medical" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Medical Fitness Certificates</CardTitle>
              <CardDescription>
                Track medical fitness and health certificates for caregiving staff
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Required Medical Tests</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {[
                        "Complete Blood Count (CBC)",
                        "Chest X-Ray (TB Screening)",
                        "HIV/HBsAg/HCV Tests",
                        "COVID-19 Vaccination Certificate",
                        "General Physical Examination",
                        "Mental Health Assessment"
                      ].map((test) => (
                        <div key={test} className="flex items-center gap-2">
                          <CheckCircle className="h-4 w-4 text-green-500" />
                          <span className="text-sm">{test}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Partner Hospitals</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      {[
                        { name: "Apollo Hospitals", discount: "20% off" },
                        { name: "Fortis Healthcare", discount: "15% off" },
                        { name: "Manipal Hospitals", discount: "25% off" },
                        { name: "Max Healthcare", discount: "10% off" }
                      ].map((hospital) => (
                        <div key={hospital.name} className="flex items-center justify-between p-2 border rounded">
                          <span className="text-sm font-medium">{hospital.name}</span>
                          <Badge variant="secondary">{hospital.discount}</Badge>
                        </div>
                      ))}
                    </div>
                    <Button className="w-full mt-4" variant="outline">
                      Book Health Checkup
                    </Button>
                  </CardContent>
                </Card>
              </div>

              <div className="mt-4">
                <h4 className="font-medium mb-3">Medical Certificate Status</h4>
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Staff Name</TableHead>
                      <TableHead>Certificate No.</TableHead>
                      <TableHead>Issue Date</TableHead>
                      <TableHead>Expiry Date</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    <TableRow>
                      <TableCell>Priya Sharma</TableCell>
                      <TableCell>MED/2024/001</TableCell>
                      <TableCell>15 Nov 2024</TableCell>
                      <TableCell>14 May 2025</TableCell>
                      <TableCell>
                        <Badge variant="default">Valid</Badge>
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="ghost">
                          <Download className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Rajesh Kumar</TableCell>
                      <TableCell>MED/2024/002</TableCell>
                      <TableCell>01 Dec 2024</TableCell>
                      <TableCell>31 May 2025</TableCell>
                      <TableCell>
                        <Badge variant="default">Valid</Badge>
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="ghost">
                          <Download className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell>Fatima Khan</TableCell>
                      <TableCell>MED/2024/003</TableCell>
                      <TableCell>20 Oct 2024</TableCell>
                      <TableCell>19 Oct 2024</TableCell>
                      <TableCell>
                        <Badge variant="destructive">Expired</Badge>
                      </TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline">
                          Renew
                        </Button>
                      </TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="professional" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Professional License Verification</CardTitle>
              <CardDescription>
                Verify nursing and healthcare professional licenses
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="grid gap-4 md:grid-cols-3">
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">NMC Registry</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-2xl font-bold">45</p>
                      <p className="text-xs text-muted-foreground">Verified Nurses</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">State Councils</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-2xl font-bold">28</p>
                      <p className="text-xs text-muted-foreground">Verified Caregivers</p>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-3">
                      <CardTitle className="text-sm">IAP Registry</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-2xl font-bold">12</p>
                      <p className="text-xs text-muted-foreground">Physiotherapists</p>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">License Verification Portal</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <Label>License Type</Label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder="Select license type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="nmc">Nursing (NMC)</SelectItem>
                            <SelectItem value="state">State Nursing Council</SelectItem>
                            <SelectItem value="iap">Physiotherapy (IAP)</SelectItem>
                            <SelectItem value="paramedical">Paramedical Council</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Registration Number</Label>
                        <Input placeholder="Enter registration number" />
                      </div>
                      <div>
                        <Label>State/Council</Label>
                        <Select>
                          <SelectTrigger>
                            <SelectValue placeholder="Select state/council" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="karnataka">Karnataka</SelectItem>
                            <SelectItem value="maharashtra">Maharashtra</SelectItem>
                            <SelectItem value="tamilnadu">Tamil Nadu</SelectItem>
                            <SelectItem value="delhi">Delhi</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <Button className="w-full">
                        <Search className="h-4 w-4 mr-2" />
                        Verify License
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Document Management</CardTitle>
              <CardDescription>
                All verification documents in one place
              </CardDescription>
              <Button className="mt-4">
                <Upload className="h-4 w-4 mr-2" />
                Upload Document
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Document Type</TableHead>
                    <TableHead>Document Number</TableHead>
                    <TableHead>Upload Date</TableHead>
                    <TableHead>Expiry Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Verified By</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {documents.map((doc) => (
                    <TableRow key={doc.id}>
                      <TableCell className="font-medium">{doc.type}</TableCell>
                      <TableCell>{doc.documentNumber}</TableCell>
                      <TableCell>{format(new Date(doc.uploadDate), "dd MMM yyyy")}</TableCell>
                      <TableCell>
                        {doc.expiryDate ? format(new Date(doc.expiryDate), "dd MMM yyyy") : "-"}
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(doc.verificationStatus)}>
                          {doc.verificationStatus}
                        </Badge>
                      </TableCell>
                      <TableCell>{doc.verifiedBy || "-"}</TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button size="sm" variant="ghost">
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button size="sm" variant="ghost">
                            <Download className="h-4 w-4" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="staff" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Staff Verification Overview</CardTitle>
              <CardDescription>
                Complete verification status for all staff members
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Staff ID</TableHead>
                    <TableHead>Name</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Aadhaar</TableHead>
                    <TableHead>Police</TableHead>
                    <TableHead>Medical</TableHead>
                    <TableHead>License</TableHead>
                    <TableHead>Next Renewal</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {staffMembers.map((staff) => (
                    <TableRow key={staff.id}>
                      <TableCell className="font-medium">{staff.id}</TableCell>
                      <TableCell>{staff.name}</TableCell>
                      <TableCell>{staff.role}</TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(staff.aadhaarStatus)}>
                          {staff.aadhaarStatus}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(staff.policeVerification)}>
                          {staff.policeVerification}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(staff.medicalCertificate)}>
                          {staff.medicalCertificate}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusColor(staff.licenseStatus)}>
                          {staff.licenseStatus}
                        </Badge>
                      </TableCell>
                      <TableCell>{format(new Date(staff.nextRenewal), "dd MMM yyyy")}</TableCell>
                      <TableCell>
                        <Button size="sm" variant="outline">
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              <div className="mt-4">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">Verification Checklist</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {verificationChecklist.map((item, index) => (
                        <div key={index} className="flex items-center justify-between p-2 border rounded">
                          <div className="flex items-center gap-2">
                            {item.status === 'completed' ? (
                              <CheckCircle className="h-4 w-4 text-green-500" />
                            ) : item.status === 'in-progress' ? (
                              <Clock className="h-4 w-4 text-yellow-500" />
                            ) : (
                              <XCircle className="h-4 w-4 text-gray-400" />
                            )}
                            <span className="text-sm">{item.item}</span>
                            {item.required && (
                              <Badge variant="outline" className="text-xs">Required</Badge>
                            )}
                          </div>
                          <Badge variant={getStatusColor(item.status)}>
                            {item.status.replace('-', ' ')}
                          </Badge>
                        </div>
                      ))}
                    </div>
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