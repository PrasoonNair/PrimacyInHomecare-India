import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Calendar } from "@/components/ui/calendar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { 
  Shield, FileCheck, Calendar as CalendarIcon, AlertCircle, 
  Upload, Download, CheckCircle, Clock, XCircle, FileText,
  Building2, Heart, Stethoscope, Users, RefreshCw, Bell,
  TrendingUp, Award, BookOpen, AlertTriangle
} from "lucide-react";
import { format } from "date-fns";

interface License {
  id: string;
  type: string;
  licenseNumber: string;
  issuingAuthority: string;
  issueDate: string;
  expiryDate: string;
  status: 'active' | 'expiring' | 'expired' | 'pending';
  state: string;
  documentUrl?: string;
}

interface ComplianceAudit {
  id: string;
  type: string;
  date: string;
  auditor: string;
  status: 'scheduled' | 'in-progress' | 'completed' | 'failed';
  findings: number;
  score: number;
  nextAudit?: string;
}

interface ComplianceDocument {
  id: string;
  name: string;
  category: string;
  uploadDate: string;
  validUntil?: string;
  status: 'valid' | 'expiring' | 'expired' | 'pending-review';
  verifiedBy?: string;
}

export default function ComplianceManagement() {
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [activeTab, setActiveTab] = useState("licenses");
  const [uploadProgress, setUploadProgress] = useState(0);
  
  // Mock data for licenses
  const [licenses] = useState<License[]>([
    {
      id: "1",
      type: "Clinical Establishment License",
      licenseNumber: "CEL/KA/2024/00123",
      issuingAuthority: "Karnataka State Medical Council",
      issueDate: "2024-01-15",
      expiryDate: "2025-01-14",
      status: "active",
      state: "Karnataka"
    },
    {
      id: "2",
      type: "IRDAI Healthcare Provider",
      licenseNumber: "IRDAI/HCP/2024/45678",
      issuingAuthority: "Insurance Regulatory Authority",
      issueDate: "2024-03-01",
      expiryDate: "2025-02-28",
      status: "expiring",
      state: "All India"
    },
    {
      id: "3",
      type: "Drug License (Retail)",
      licenseNumber: "DL/MH/2024/R-789",
      issuingAuthority: "Maharashtra FDA",
      issueDate: "2024-02-10",
      expiryDate: "2025-02-09",
      status: "active",
      state: "Maharashtra"
    },
    {
      id: "4",
      type: "Biomedical Waste Authorization",
      licenseNumber: "BMW/TN/2024/0456",
      issuingAuthority: "Tamil Nadu Pollution Control Board",
      issueDate: "2024-04-01",
      expiryDate: "2024-12-31",
      status: "expiring",
      state: "Tamil Nadu"
    }
  ]);

  const [audits] = useState<ComplianceAudit[]>([
    {
      id: "1",
      type: "IRDAI Compliance Audit",
      date: "2024-11-15",
      auditor: "PwC India",
      status: "completed",
      findings: 3,
      score: 92,
      nextAudit: "2025-05-15"
    },
    {
      id: "2",
      type: "Clinical Standards Review",
      date: "2025-01-20",
      auditor: "NABH Assessor",
      status: "scheduled",
      findings: 0,
      score: 0,
      nextAudit: "2025-07-20"
    },
    {
      id: "3",
      type: "Data Privacy Audit (DPDP Act)",
      date: "2024-10-10",
      auditor: "Internal Audit Team",
      status: "completed",
      findings: 5,
      score: 88,
      nextAudit: "2025-04-10"
    }
  ]);

  const [documents] = useState<ComplianceDocument[]>([
    {
      id: "1",
      name: "ISO 9001:2015 Certificate",
      category: "Quality Certification",
      uploadDate: "2024-06-15",
      validUntil: "2025-06-14",
      status: "valid",
      verifiedBy: "Bureau Veritas"
    },
    {
      id: "2",
      name: "NABH Entry Level Certificate",
      category: "Healthcare Accreditation",
      uploadDate: "2024-08-01",
      validUntil: "2025-07-31",
      status: "valid",
      verifiedBy: "NABH"
    },
    {
      id: "3",
      name: "Fire Safety Certificate",
      category: "Safety Compliance",
      uploadDate: "2024-01-10",
      validUntil: "2025-01-09",
      status: "expiring",
      verifiedBy: "Fire Department"
    }
  ]);

  const stateRegulations = [
    { state: "Karnataka", regulations: 15, compliant: 14, pending: 1 },
    { state: "Maharashtra", regulations: 18, compliant: 17, pending: 1 },
    { state: "Tamil Nadu", regulations: 16, compliant: 16, pending: 0 },
    { state: "Delhi NCR", regulations: 20, compliant: 18, pending: 2 },
    { state: "Gujarat", regulations: 14, compliant: 14, pending: 0 }
  ];

  const upcomingRenewals = [
    { item: "Biomedical Waste Authorization", dueDate: "2024-12-31", daysLeft: 21, state: "Tamil Nadu" },
    { item: "Clinical Establishment License", dueDate: "2025-01-14", daysLeft: 35, state: "Karnataka" },
    { item: "Fire Safety Certificate", dueDate: "2025-01-09", daysLeft: 30, state: "Maharashtra" },
    { item: "IRDAI Provider License", dueDate: "2025-02-28", daysLeft: 80, state: "All India" }
  ];

  const handleDocumentUpload = () => {
    setUploadProgress(0);
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          toast({
            title: "Document Uploaded",
            description: "Compliance document has been uploaded successfully."
          });
          return 100;
        }
        return prev + 20;
      });
    }, 200);
  };

  const handleLicenseRenewal = (licenseId: string) => {
    toast({
      title: "Renewal Initiated",
      description: "License renewal process has been initiated. You will receive updates via email."
    });
  };

  const generateComplianceReport = () => {
    toast({
      title: "Report Generated",
      description: "Compliance report has been generated and downloaded."
    });
  };

  const getStatusBadge = (status: string) => {
    const variants: Record<string, "default" | "secondary" | "destructive" | "outline"> = {
      active: "default",
      valid: "default",
      completed: "default",
      expiring: "secondary",
      "in-progress": "secondary",
      scheduled: "outline",
      expired: "destructive",
      failed: "destructive",
      pending: "outline",
      "pending-review": "outline"
    };
    
    return <Badge variant={variants[status] || "default"}>{status}</Badge>;
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-2">
            <Shield className="h-8 w-8 text-primary" />
            Compliance Management
          </h1>
          <p className="text-muted-foreground mt-1">
            Manage healthcare licenses, regulatory compliance, and audit trails
          </p>
        </div>
        <Button onClick={generateComplianceReport} className="gap-2">
          <Download className="h-4 w-4" />
          Generate Report
        </Button>
      </div>

      {/* Compliance Score Overview */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overall Compliance Score</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">94%</div>
            <Progress value={94} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-2">+2% from last month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Licenses</CardTitle>
            <FileCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">18</div>
            <p className="text-xs text-muted-foreground">2 expiring soon</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Audits</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">Next: Jan 20, 2025</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">States Covered</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">98% compliant</p>
          </CardContent>
        </Card>
      </div>

      {/* Renewal Alerts */}
      <Alert>
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Upcoming Renewals</AlertTitle>
        <AlertDescription>
          You have 4 licenses/certificates expiring in the next 90 days. Review and initiate renewal process.
        </AlertDescription>
      </Alert>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="licenses">Licenses</TabsTrigger>
          <TabsTrigger value="audits">Audits</TabsTrigger>
          <TabsTrigger value="documents">Documents</TabsTrigger>
          <TabsTrigger value="regulations">State Regulations</TabsTrigger>
          <TabsTrigger value="calendar">Calendar</TabsTrigger>
        </TabsList>

        <TabsContent value="licenses" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Healthcare Licenses & Permits</CardTitle>
              <CardDescription>
                Manage all regulatory licenses across different states
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>License Type</TableHead>
                    <TableHead>License Number</TableHead>
                    <TableHead>State</TableHead>
                    <TableHead>Expiry Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {licenses.map((license) => (
                    <TableRow key={license.id}>
                      <TableCell className="font-medium">{license.type}</TableCell>
                      <TableCell>{license.licenseNumber}</TableCell>
                      <TableCell>{license.state}</TableCell>
                      <TableCell>{format(new Date(license.expiryDate), "dd MMM yyyy")}</TableCell>
                      <TableCell>{getStatusBadge(license.status)}</TableCell>
                      <TableCell>
                        <div className="flex gap-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => handleLicenseRenewal(license.id)}
                          >
                            Renew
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

        <TabsContent value="audits" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Compliance Audits</CardTitle>
              <CardDescription>
                Track audit history and upcoming compliance reviews
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Audit Type</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Auditor</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Score</TableHead>
                    <TableHead>Findings</TableHead>
                    <TableHead>Next Audit</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {audits.map((audit) => (
                    <TableRow key={audit.id}>
                      <TableCell className="font-medium">{audit.type}</TableCell>
                      <TableCell>{format(new Date(audit.date), "dd MMM yyyy")}</TableCell>
                      <TableCell>{audit.auditor}</TableCell>
                      <TableCell>{getStatusBadge(audit.status)}</TableCell>
                      <TableCell>
                        {audit.score > 0 && (
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">{audit.score}%</span>
                            <Progress value={audit.score} className="w-16" />
                          </div>
                        )}
                      </TableCell>
                      <TableCell>
                        {audit.findings > 0 && (
                          <Badge variant={audit.findings > 3 ? "destructive" : "secondary"}>
                            {audit.findings} issues
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        {audit.nextAudit && format(new Date(audit.nextAudit), "dd MMM yyyy")}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Audit Trail */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Audit Activities</CardTitle>
            </CardHeader>
            <CardContent>
              <ScrollArea className="h-[200px]">
                <div className="space-y-3">
                  <div className="flex items-center gap-3 text-sm">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-muted-foreground">Dec 5, 2024</span>
                    <span>IRDAI compliance audit completed with 92% score</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <AlertCircle className="h-4 w-4 text-yellow-500" />
                    <span className="text-muted-foreground">Nov 28, 2024</span>
                    <span>3 minor findings identified in data privacy audit</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <FileText className="h-4 w-4 text-blue-500" />
                    <span className="text-muted-foreground">Nov 15, 2024</span>
                    <span>Corrective action plan submitted for clinical standards</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm">
                    <CheckCircle className="h-4 w-4 text-green-500" />
                    <span className="text-muted-foreground">Oct 30, 2024</span>
                    <span>Fire safety inspection passed successfully</span>
                  </div>
                </div>
              </ScrollArea>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="documents" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Compliance Documents</CardTitle>
              <CardDescription>
                Upload and manage compliance certificates and documents
              </CardDescription>
              <div className="flex gap-2 mt-4">
                <Button onClick={handleDocumentUpload} className="gap-2">
                  <Upload className="h-4 w-4" />
                  Upload Document
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {uploadProgress > 0 && uploadProgress < 100 && (
                <div className="mb-4">
                  <Progress value={uploadProgress} />
                  <p className="text-sm text-muted-foreground mt-1">Uploading document...</p>
                </div>
              )}
              
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Document Name</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Upload Date</TableHead>
                    <TableHead>Valid Until</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Verified By</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {documents.map((doc) => (
                    <TableRow key={doc.id}>
                      <TableCell className="font-medium">{doc.name}</TableCell>
                      <TableCell>{doc.category}</TableCell>
                      <TableCell>{format(new Date(doc.uploadDate), "dd MMM yyyy")}</TableCell>
                      <TableCell>
                        {doc.validUntil && format(new Date(doc.validUntil), "dd MMM yyyy")}
                      </TableCell>
                      <TableCell>{getStatusBadge(doc.status)}</TableCell>
                      <TableCell>{doc.verifiedBy}</TableCell>
                      <TableCell>
                        <Button size="sm" variant="ghost">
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

        <TabsContent value="regulations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>State-wise Regulatory Compliance</CardTitle>
              <CardDescription>
                Track compliance status across different Indian states
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>State</TableHead>
                    <TableHead>Total Regulations</TableHead>
                    <TableHead>Compliant</TableHead>
                    <TableHead>Pending</TableHead>
                    <TableHead>Compliance Rate</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {stateRegulations.map((state) => {
                    const complianceRate = Math.round((state.compliant / state.regulations) * 100);
                    return (
                      <TableRow key={state.state}>
                        <TableCell className="font-medium">{state.state}</TableCell>
                        <TableCell>{state.regulations}</TableCell>
                        <TableCell>
                          <Badge variant="default">{state.compliant}</Badge>
                        </TableCell>
                        <TableCell>
                          {state.pending > 0 && (
                            <Badge variant="secondary">{state.pending}</Badge>
                          )}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold">{complianceRate}%</span>
                            <Progress value={complianceRate} className="w-16" />
                          </div>
                        </TableCell>
                        <TableCell>
                          <Button size="sm" variant="outline">View Details</Button>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>

          {/* Regulatory Updates */}
          <Card>
            <CardHeader>
              <CardTitle>Recent Regulatory Updates</CardTitle>
              <CardDescription>Stay informed about changing regulations</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                <Alert>
                  <AlertCircle className="h-4 w-4" />
                  <AlertTitle>New DPDP Act Guidelines</AlertTitle>
                  <AlertDescription>
                    Updated data privacy guidelines effective from Jan 1, 2025. Review consent management procedures.
                  </AlertDescription>
                </Alert>
                <Alert>
                  <Bell className="h-4 w-4" />
                  <AlertTitle>Karnataka Clinical Establishment Amendment</AlertTitle>
                  <AlertDescription>
                    New staffing ratio requirements for home healthcare providers. Compliance deadline: March 31, 2025.
                  </AlertDescription>
                </Alert>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calendar" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Compliance Calendar</CardTitle>
                <CardDescription>
                  Track important compliance dates and deadlines
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  className="rounded-md border"
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Upcoming Renewals & Deadlines</CardTitle>
                <CardDescription>
                  Next 90 days renewal schedule
                </CardDescription>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[350px]">
                  <div className="space-y-3">
                    {upcomingRenewals.map((renewal, index) => (
                      <div key={index} className="border rounded-lg p-3">
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="font-medium">{renewal.item}</p>
                            <p className="text-sm text-muted-foreground">{renewal.state}</p>
                            <p className="text-sm mt-1">Due: {renewal.dueDate}</p>
                          </div>
                          <Badge variant={renewal.daysLeft < 30 ? "destructive" : "secondary"}>
                            {renewal.daysLeft} days
                          </Badge>
                        </div>
                        <Button size="sm" className="mt-2 w-full">
                          Start Renewal
                        </Button>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}