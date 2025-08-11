import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Clipboard, FileText, Upload, Download, Eye, Edit, Lock, AlertTriangle, Calendar, User, Search, Filter, Plus, Shield } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface MedicalRecord {
  id: string;
  fileName: string;
  title: string;
  category: 'diagnosis' | 'test_results' | 'prescription' | 'treatment_notes' | 'discharge_summary' | 'insurance' | 'imaging' | 'vaccination';
  subcategory?: string;
  clientId: string;
  clientName: string;
  dateOfService: string;
  uploadDate: string;
  uploadedBy: string;
  uploadedByName: string;
  size: number;
  isConfidential: boolean;
  accessLevel: 'public' | 'team_only' | 'doctor_only' | 'admin_only';
  encryptionStatus: 'encrypted' | 'not_encrypted';
  description?: string;
  medicalProvider?: string;
  relatedDiagnosis?: string;
  tags: string[];
  lastAccessed?: string;
  accessCount: number;
}

interface EncryptionLog {
  id: string;
  recordId: string;
  action: 'encrypted' | 'decrypted' | 'accessed';
  userId: string;
  userName: string;
  timestamp: string;
  ipAddress: string;
}

const mockMedicalRecords: MedicalRecord[] = [
  {
    id: "1",
    fileName: "Blood_Test_Results_2025_01_10.pdf",
    title: "Complete Blood Count Report",
    category: 'test_results',
    subcategory: 'blood_work',
    clientId: "client_1",
    clientName: "Ramesh Patel",
    dateOfService: "2025-01-10T09:00:00Z",
    uploadDate: "2025-01-10T14:30:00Z",
    uploadedBy: "user_1",
    uploadedByName: "Dr. Priya Sharma",
    size: 1048576,
    isConfidential: true,
    accessLevel: 'team_only',
    encryptionStatus: 'encrypted',
    description: "Routine blood work showing normal values across all parameters",
    medicalProvider: "PathLab Diagnostics",
    relatedDiagnosis: "Routine Check-up",
    tags: ["blood", "routine", "normal"],
    lastAccessed: "2025-01-10T16:00:00Z",
    accessCount: 3
  },
  {
    id: "2",
    fileName: "Chest_Xray_Report_2025_01_08.pdf",
    title: "Chest X-Ray Imaging Report",
    category: 'imaging',
    subcategory: 'x_ray',
    clientId: "client_1",
    clientName: "Ramesh Patel",
    dateOfService: "2025-01-08T11:00:00Z",
    uploadDate: "2025-01-08T16:45:00Z",
    uploadedBy: "user_2",
    uploadedByName: "Dr. Rajesh Kumar",
    size: 2097152,
    isConfidential: true,
    accessLevel: 'doctor_only',
    encryptionStatus: 'encrypted',
    description: "Chest X-ray showing clear lung fields, no abnormalities detected",
    medicalProvider: "City Imaging Center",
    relatedDiagnosis: "Respiratory Assessment",
    tags: ["chest", "x-ray", "clear"],
    lastAccessed: "2025-01-09T10:30:00Z",
    accessCount: 5
  },
  {
    id: "3",
    fileName: "Medication_List_Current.pdf",
    title: "Current Medication Schedule",
    category: 'prescription',
    subcategory: 'current_medications',
    clientId: "client_1",
    clientName: "Ramesh Patel",
    dateOfService: "2025-01-09T00:00:00Z",
    uploadDate: "2025-01-09T12:00:00Z",
    uploadedBy: "user_3",
    uploadedByName: "Pharmacist Anita Desai",
    size: 512000,
    isConfidential: false,
    accessLevel: 'team_only',
    encryptionStatus: 'encrypted',
    description: "Updated medication list with dosages and administration schedule",
    medicalProvider: "MedPlus Pharmacy",
    relatedDiagnosis: "Chronic Disease Management",
    tags: ["medication", "schedule", "chronic"],
    lastAccessed: "2025-01-10T08:00:00Z",
    accessCount: 8
  }
];

const mockEncryptionLogs: EncryptionLog[] = [
  {
    id: "1",
    recordId: "1",
    action: 'accessed',
    userId: "user_1",
    userName: "Dr. Priya Sharma",
    timestamp: "2025-01-10T16:00:00Z",
    ipAddress: "192.168.1.100"
  },
  {
    id: "2",
    recordId: "2",
    action: 'encrypted',
    userId: "system",
    userName: "System Auto-Encryption",
    timestamp: "2025-01-08T16:45:00Z",
    ipAddress: "System"
  }
];

const medicalCategories = [
  { value: 'diagnosis', label: 'Diagnosis Reports', icon: FileText },
  { value: 'test_results', label: 'Test Results', icon: FileText },
  { value: 'prescription', label: 'Prescriptions', icon: FileText },
  { value: 'treatment_notes', label: 'Treatment Notes', icon: FileText },
  { value: 'discharge_summary', label: 'Discharge Summary', icon: FileText },
  { value: 'insurance', label: 'Insurance Records', icon: FileText },
  { value: 'imaging', label: 'Medical Imaging', icon: FileText },
  { value: 'vaccination', label: 'Vaccination Records', icon: FileText }
];

const accessLevels = [
  { value: 'public', label: 'Public Access', color: 'bg-green-100 text-green-800' },
  { value: 'team_only', label: 'Care Team Only', color: 'bg-blue-100 text-blue-800' },
  { value: 'doctor_only', label: 'Doctor Only', color: 'bg-orange-100 text-orange-800' },
  { value: 'admin_only', label: 'Admin Only', color: 'bg-red-100 text-red-800' }
];

export function MedicalRecordsStorage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedAccessLevel, setSelectedAccessLevel] = useState<string>("all");
  const [showConfidentialOnly, setShowConfidentialOnly] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const medicalRecords = mockMedicalRecords;
  const encryptionLogs = mockEncryptionLogs;

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDateTime = (dateString: string) => {
    return new Date(dateString).toLocaleString();
  };

  const filteredRecords = medicalRecords.filter(record => {
    const matchesSearch = record.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         record.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         record.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         record.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === "all" || record.category === selectedCategory;
    const matchesAccessLevel = selectedAccessLevel === "all" || record.accessLevel === selectedAccessLevel;
    const matchesConfidential = !showConfidentialOnly || record.isConfidential;
    
    return matchesSearch && matchesCategory && matchesAccessLevel && matchesConfidential;
  });

  const getAccessLevelColor = (level: string) => {
    return accessLevels.find(l => l.value === level)?.color || 'bg-gray-100 text-gray-800';
  };

  const handleDownloadRecord = (recordId: string) => {
    toast({
      title: "Download Started",
      description: "Medical record download has been initiated",
    });
  };

  const handleViewRecord = (recordId: string) => {
    toast({
      title: "Opening Record",
      description: "Medical record is being opened in secure viewer",
    });
  };

  const handleEncryptRecord = (recordId: string) => {
    toast({
      title: "Record Encrypted",
      description: "Medical record has been encrypted successfully",
    });
    queryClient.invalidateQueries({ queryKey: ["/api/medical-records"] });
  };

  const getTotalRecordsByCategory = () => {
    const totals = medicalCategories.map(category => ({
      ...category,
      count: medicalRecords.filter(record => record.category === category.value).length
    }));
    return totals;
  };

  const getSecurityMetrics = () => {
    const total = medicalRecords.length;
    const encrypted = medicalRecords.filter(r => r.encryptionStatus === 'encrypted').length;
    const confidential = medicalRecords.filter(r => r.isConfidential).length;
    const restricted = medicalRecords.filter(r => ['doctor_only', 'admin_only'].includes(r.accessLevel)).length;
    
    return { total, encrypted, confidential, restricted };
  };

  const securityMetrics = getSecurityMetrics();

  return (
    <div className="space-y-6">
      <Tabs defaultValue="records" className="space-y-4">
        <TabsList>
          <TabsTrigger value="records">Medical Records</TabsTrigger>
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="security">Security & Encryption</TabsTrigger>
          <TabsTrigger value="audit">Audit Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="records" className="space-y-4">
          {/* Search and Filter */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Search className="h-5 w-5" />
                Search & Filter Medical Records
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="search">Search Records</Label>
                  <Input
                    id="search"
                    placeholder="Search by filename, title, or client..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="category-filter">Category</Label>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger>
                      <SelectValue placeholder="All categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {medicalCategories.map((category) => (
                        <SelectItem key={category.value} value={category.value}>
                          {category.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="access-filter">Access Level</Label>
                  <Select value={selectedAccessLevel} onValueChange={setSelectedAccessLevel}>
                    <SelectTrigger>
                      <SelectValue placeholder="All access levels" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Access Levels</SelectItem>
                      {accessLevels.map((level) => (
                        <SelectItem key={level.value} value={level.value}>
                          {level.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Filters</Label>
                  <div className="flex items-center space-x-2">
                    <Switch
                      checked={showConfidentialOnly}
                      onCheckedChange={setShowConfidentialOnly}
                    />
                    <Label className="text-sm">Confidential only</Label>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Medical Records Table */}
          <Card>
            <CardHeader>
              <CardTitle>Medical Records ({filteredRecords.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Record Details</TableHead>
                    <TableHead>Category</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Date of Service</TableHead>
                    <TableHead>Access Level</TableHead>
                    <TableHead>Security</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredRecords.map((record) => (
                    <TableRow key={record.id}>
                      <TableCell>
                        <div className="flex items-start gap-3">
                          <Clipboard className="h-5 w-5 text-blue-500 mt-1" />
                          <div>
                            <div className="font-medium flex items-center gap-2">
                              {record.title}
                              {record.isConfidential && (
                                <Lock className="h-4 w-4 text-red-500" />
                              )}
                            </div>
                            <div className="text-sm text-gray-500">{record.fileName}</div>
                            <div className="text-xs text-gray-400">
                              {formatFileSize(record.size)} • {record.accessCount} views
                            </div>
                            {record.description && (
                              <div className="text-xs text-gray-600 mt-1">{record.description}</div>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <Badge variant="outline">
                            {medicalCategories.find(c => c.value === record.category)?.label}
                          </Badge>
                          {record.subcategory && (
                            <div className="text-xs text-gray-500 mt-1">{record.subcategory}</div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <div className="font-medium">{record.clientName}</div>
                          <div className="text-sm text-gray-500">ID: {record.clientId}</div>
                        </div>
                      </TableCell>
                      <TableCell>{formatDateTime(record.dateOfService)}</TableCell>
                      <TableCell>
                        <Badge className={getAccessLevelColor(record.accessLevel)}>
                          {accessLevels.find(l => l.value === record.accessLevel)?.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex flex-col gap-1">
                          <Badge 
                            className={record.encryptionStatus === 'encrypted' 
                              ? 'bg-green-100 text-green-800' 
                              : 'bg-red-100 text-red-800'
                            }
                          >
                            {record.encryptionStatus === 'encrypted' ? 'Encrypted' : 'Not Encrypted'}
                          </Badge>
                          {record.isConfidential && (
                            <Badge className="bg-red-100 text-red-800 text-xs">
                              Confidential
                            </Badge>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex gap-1">
                          <Button variant="ghost" size="sm" onClick={() => handleViewRecord(record.id)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleDownloadRecord(record.id)}>
                            <Download className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm">
                            <Edit className="h-4 w-4" />
                          </Button>
                          {record.encryptionStatus === 'not_encrypted' && (
                            <Button variant="ghost" size="sm" onClick={() => handleEncryptRecord(record.id)}>
                              <Shield className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="categories" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Medical Record Categories
              </CardTitle>
              <CardDescription>
                Overview of medical records by category
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {getTotalRecordsByCategory().map((category) => {
                  const Icon = category.icon;
                  return (
                    <Card key={category.value} className="hover:shadow-md transition-shadow">
                      <CardHeader className="pb-3">
                        <div className="flex items-center justify-between">
                          <Icon className="h-8 w-8 text-blue-500" />
                          <Badge variant="outline">
                            {category.count} records
                          </Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <CardTitle className="text-lg mb-1">{category.label}</CardTitle>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          className="w-full mt-3"
                          onClick={() => setSelectedCategory(category.value)}
                        >
                          View Records
                        </Button>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="security" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Security & Encryption Overview
              </CardTitle>
              <CardDescription>
                Monitor security status and encryption compliance
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-blue-600">{securityMetrics.total}</div>
                  <div className="text-sm text-gray-500">Total Records</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-green-600">{securityMetrics.encrypted}</div>
                  <div className="text-sm text-gray-500">Encrypted</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-orange-600">{securityMetrics.confidential}</div>
                  <div className="text-sm text-gray-500">Confidential</div>
                </div>
                <div className="text-center p-4 border rounded-lg">
                  <div className="text-2xl font-bold text-red-600">{securityMetrics.restricted}</div>
                  <div className="text-sm text-gray-500">Restricted Access</div>
                </div>
              </div>

              <div className="mt-6">
                <h4 className="font-medium mb-3">Security Compliance</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between p-3 border rounded">
                    <span>Encryption Rate</span>
                    <Badge className="bg-green-100 text-green-800">
                      {Math.round((securityMetrics.encrypted / securityMetrics.total) * 100)}%
                    </Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded">
                    <span>Confidential Records Protected</span>
                    <Badge className="bg-green-100 text-green-800">100%</Badge>
                  </div>
                  <div className="flex items-center justify-between p-3 border rounded">
                    <span>Access Control Compliance</span>
                    <Badge className="bg-green-100 text-green-800">100%</Badge>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="audit" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Security Audit Logs
              </CardTitle>
              <CardDescription>
                Track access and encryption activities for medical records
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Action</TableHead>
                    <TableHead>Record</TableHead>
                    <TableHead>User</TableHead>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>IP Address</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {encryptionLogs.map((log) => {
                    const record = medicalRecords.find(r => r.id === log.recordId);
                    return (
                      <TableRow key={log.id}>
                        <TableCell>
                          <Badge 
                            className={
                              log.action === 'encrypted' ? 'bg-green-100 text-green-800' :
                              log.action === 'decrypted' ? 'bg-orange-100 text-orange-800' :
                              'bg-blue-100 text-blue-800'
                            }
                          >
                            {log.action}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div>
                            <div className="font-medium">{record?.title || 'Unknown Record'}</div>
                            <div className="text-sm text-gray-500">{record?.fileName}</div>
                          </div>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-2">
                            <User className="h-4 w-4 text-gray-400" />
                            {log.userName}
                          </div>
                        </TableCell>
                        <TableCell>{formatDateTime(log.timestamp)}</TableCell>
                        <TableCell className="font-mono text-sm">{log.ipAddress}</TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}