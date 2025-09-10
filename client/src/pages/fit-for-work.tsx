import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { 
  Heart, UserCheck, AlertTriangle, Calendar, Upload, 
  CheckCircle, Clock, FileText, Search, Filter,
  Stethoscope, Activity, Shield, Eye, Download
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';

interface FitForWorkRecord {
  id: string;
  staffId: string;
  staffName: string;
  employeeCode: string;
  medicalExamDate: string;
  medicalExamExpiry: string;
  fitnessStatus: 'fit' | 'unfit' | 'conditional' | 'pending';
  medicalOfficer: string;
  conditions?: string;
  restrictions?: string;
  nextReviewDate: string;
  documentUrl?: string;
  lastUpdated: string;
  verificationStatus: 'verified' | 'pending' | 'expired';
}

interface MedicalMetrics {
  totalStaff: number;
  fitForWork: number;
  pendingExams: number;
  expiringCertificates: number;
  conditionalFitness: number;
  unfitStaff: number;
}

export default function FitForWork() {
  const [selectedRecord, setSelectedRecord] = useState<FitForWorkRecord | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch medical metrics
  const { data: metrics = {
    totalStaff: 0,
    fitForWork: 0,
    pendingExams: 0,
    expiringCertificates: 0,
    conditionalFitness: 0,
    unfitStaff: 0
  }} = useQuery({
    queryKey: ["/api/fit-for-work/metrics"],
  });

  // Fetch medical records
  const { data: records = [] } = useQuery({
    queryKey: ["/api/fit-for-work/records", statusFilter, searchTerm],
    queryFn: () => {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (searchTerm) params.append('search', searchTerm);
      return fetch(`/api/fit-for-work/records?${params.toString()}`).then(res => res.json());
    }
  });

  // Fetch staff list for dropdown
  const { data: staffList = [] } = useQuery({
    queryKey: ["/api/fit-for-work/staff-list"],
  });

  // Create record mutation
  const createRecordMutation = useMutation({
    mutationFn: async (recordData: any) => {
      const response = await fetch('/api/fit-for-work/records', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(recordData)
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fit-for-work/records"] });
      queryClient.invalidateQueries({ queryKey: ["/api/fit-for-work/metrics"] });
      setShowAddModal(false);
      toast({
        title: "Medical Record Created",
        description: "New fit for work record has been created successfully."
      });
    }
  });

  // Update record mutation  
  const updateRecordMutation = useMutation({
    mutationFn: async ({ recordId, updates }: { recordId: string; updates: any }) => {
      const response = await fetch(`/api/fit-for-work/records/${recordId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fit-for-work/records"] });
      setSelectedRecord(null);
      toast({
        title: "Medical Record Updated",
        description: "Fit for work status has been updated successfully."
      });
    }
  });

  // Verify record mutation
  const verifyRecordMutation = useMutation({
    mutationFn: async (recordId: string) => {
      const response = await fetch(`/api/fit-for-work/records/${recordId}/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' }
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/fit-for-work/records"] });
      toast({
        title: "Record Verified",
        description: "Medical fitness record has been verified by supervisor."
      });
    }
  });

  const filteredRecords = records;

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      fit: { label: 'Fit for Work', className: 'bg-green-100 text-green-800' },
      conditional: { label: 'Conditional Fit', className: 'bg-yellow-100 text-yellow-800' },
      unfit: { label: 'Unfit for Work', className: 'bg-red-100 text-red-800' },
      pending: { label: 'Pending Review', className: 'bg-blue-100 text-blue-800' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig];
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  const getVerificationBadge = (status: string) => {
    const statusConfig = {
      verified: { label: 'Verified', className: 'bg-green-100 text-green-800', icon: CheckCircle },
      pending: { label: 'Pending', className: 'bg-yellow-100 text-yellow-800', icon: Clock },
      expired: { label: 'Expired', className: 'bg-red-100 text-red-800', icon: AlertTriangle }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig];
    const Icon = config.icon;
    return (
      <Badge className={config.className}>
        <Icon className="h-3 w-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  const getDaysUntilExpiry = (expiryDate: string) => {
    const expiry = new Date(expiryDate);
    const today = new Date();
    const diffTime = expiry.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const handleUpdateRecord = (recordId: string, updates: Partial<FitForWorkRecord>) => {
    updateRecordMutation.mutate({ recordId, updates });
  };

  const handleVerifyRecord = (recordId: string) => {
    verifyRecordMutation.mutate(recordId);
  };

  const handleCreateRecord = (recordData: any) => {
    createRecordMutation.mutate(recordData);
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Fit for Work Management</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Medical fitness verification and staff health compliance tracking
          </p>
        </div>
        <div className="flex gap-3">
          <Button onClick={() => setShowAddModal(true)} data-testid="button-add-medical-record">
            <Heart className="h-4 w-4 mr-2" />
            Add Medical Record
          </Button>
          <Button variant="outline" data-testid="button-bulk-update">
            <Upload className="h-4 w-4 mr-2" />
            Bulk Update
          </Button>
        </div>
      </div>

      {/* Medical Fitness Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Total Staff</p>
                <p className="text-2xl font-bold">{metrics.totalStaff}</p>
              </div>
              <UserCheck className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Fit for Work</p>
                <p className="text-2xl font-bold text-green-600">{metrics.fitForWork}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Pending Exams</p>
                <p className="text-2xl font-bold text-blue-600">{metrics.pendingExams}</p>
              </div>
              <Clock className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Expiring Soon</p>
                <p className="text-2xl font-bold text-orange-600">{metrics.expiringCertificates}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Conditional Fit</p>
                <p className="text-2xl font-bold text-yellow-600">{metrics.conditionalFitness}</p>
              </div>
              <Activity className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Unfit</p>
                <p className="text-2xl font-bold text-red-600">{metrics.unfitStaff}</p>
              </div>
              <Shield className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search by staff name or employee code..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-staff"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40" data-testid="select-fitness-status">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="All Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="fit">Fit for Work</SelectItem>
                  <SelectItem value="conditional">Conditional Fit</SelectItem>
                  <SelectItem value="unfit">Unfit</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Medical Records Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Stethoscope className="h-5 w-5" />
            Medical Fitness Records
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th className="text-left p-3">Staff Details</th>
                  <th className="text-left p-3">Medical Exam</th>
                  <th className="text-left p-3">Fitness Status</th>
                  <th className="text-left p-3">Verification</th>
                  <th className="text-left p-3">Expiry</th>
                  <th className="text-left p-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredRecords.map((record) => {
                  const daysUntilExpiry = getDaysUntilExpiry(record.medicalExamExpiry);
                  return (
                    <tr key={record.id} className="border-b hover:bg-gray-50 dark:hover:bg-gray-800">
                      <td className="p-3">
                        <div>
                          <p className="font-medium">{record.staffName}</p>
                          <p className="text-sm text-gray-500">{record.employeeCode}</p>
                        </div>
                      </td>
                      <td className="p-3">
                        <div>
                          <p className="text-sm">Exam: {record.medicalExamDate}</p>
                          <p className="text-sm text-gray-500">By: {record.medicalOfficer}</p>
                        </div>
                      </td>
                      <td className="p-3">
                        {getStatusBadge(record.fitnessStatus)}
                        {record.conditions && (
                          <p className="text-xs text-gray-500 mt-1">{record.conditions}</p>
                        )}
                      </td>
                      <td className="p-3">
                        {getVerificationBadge(record.verificationStatus)}
                      </td>
                      <td className="p-3">
                        <div>
                          <p className="text-sm">{record.medicalExamExpiry}</p>
                          <p className={`text-xs ${daysUntilExpiry < 30 ? 'text-red-500' : daysUntilExpiry < 90 ? 'text-yellow-500' : 'text-green-500'}`}>
                            {daysUntilExpiry > 0 ? `${daysUntilExpiry} days` : 'Expired'}
                          </p>
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex gap-2">
                          <Button variant="ghost" size="sm" onClick={() => setSelectedRecord(record)} data-testid={`button-view-${record.id}`}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          {record.documentUrl && (
                            <Button variant="ghost" size="sm" data-testid={`button-download-${record.id}`}>
                              <Download className="h-4 w-4" />
                            </Button>
                          )}
                          {record.verificationStatus === 'pending' && (
                            <Button variant="ghost" size="sm" onClick={() => handleVerifyRecord(record.id)} data-testid={`button-verify-${record.id}`}>
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Record Detail Modal */}
      {selectedRecord && (
        <Dialog open={!!selectedRecord} onOpenChange={() => setSelectedRecord(null)}>
          <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5" />
                Medical Fitness Record - {selectedRecord.staffName}
              </DialogTitle>
            </DialogHeader>
            
            <Tabs defaultValue="details" className="space-y-4">
              <TabsList>
                <TabsTrigger value="details">Medical Details</TabsTrigger>
                <TabsTrigger value="history">History</TabsTrigger>
                <TabsTrigger value="update">Update Record</TabsTrigger>
              </TabsList>

              <TabsContent value="details" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Staff Information</Label>
                    <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                      <p><strong>Name:</strong> {selectedRecord.staffName}</p>
                      <p><strong>Employee Code:</strong> {selectedRecord.employeeCode}</p>
                      <p><strong>Staff ID:</strong> {selectedRecord.staffId}</p>
                    </div>
                  </div>
                  <div>
                    <Label>Medical Officer</Label>
                    <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded">
                      <p><strong>Doctor:</strong> {selectedRecord.medicalOfficer}</p>
                      <p><strong>Exam Date:</strong> {selectedRecord.medicalExamDate}</p>
                      <p><strong>Next Review:</strong> {selectedRecord.nextReviewDate}</p>
                    </div>
                  </div>
                </div>

                <div>
                  <Label>Fitness Assessment</Label>
                  <div className="bg-gray-50 dark:bg-gray-800 p-4 rounded space-y-2">
                    <div className="flex items-center justify-between">
                      <span><strong>Status:</strong></span>
                      {getStatusBadge(selectedRecord.fitnessStatus)}
                    </div>
                    <div className="flex items-center justify-between">
                      <span><strong>Verification:</strong></span>
                      {getVerificationBadge(selectedRecord.verificationStatus)}
                    </div>
                    <div>
                      <strong>Validity:</strong> {selectedRecord.medicalExamDate} to {selectedRecord.medicalExamExpiry}
                    </div>
                  </div>
                </div>

                {selectedRecord.conditions && (
                  <div>
                    <Label>Medical Conditions</Label>
                    <div className="bg-yellow-50 dark:bg-yellow-900/20 p-3 rounded">
                      <p>{selectedRecord.conditions}</p>
                    </div>
                  </div>
                )}

                {selectedRecord.restrictions && (
                  <div>
                    <Label>Work Restrictions</Label>
                    <div className="bg-red-50 dark:bg-red-900/20 p-3 rounded">
                      <p>{selectedRecord.restrictions}</p>
                    </div>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="history">
                <div className="space-y-4">
                  <h4 className="font-medium">Medical History</h4>
                  <div className="space-y-2">
                    <div className="border-l-4 border-green-500 pl-4 py-2">
                      <p className="font-medium">Medical Exam Completed</p>
                      <p className="text-sm text-gray-500">{selectedRecord.medicalExamDate} - Status: Fit for Work</p>
                      <p className="text-sm text-gray-500">By: {selectedRecord.medicalOfficer}</p>
                    </div>
                    <div className="border-l-4 border-blue-500 pl-4 py-2">
                      <p className="font-medium">Record Verified</p>
                      <p className="text-sm text-gray-500">{selectedRecord.lastUpdated} - Verified by supervisor</p>
                    </div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="update" className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Fitness Status</Label>
                    <Select defaultValue={selectedRecord.fitnessStatus}>
                      <SelectTrigger data-testid="select-update-fitness-status">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="fit">Fit for Work</SelectItem>
                        <SelectItem value="conditional">Conditional Fit</SelectItem>
                        <SelectItem value="unfit">Unfit for Work</SelectItem>
                        <SelectItem value="pending">Pending Review</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Next Review Date</Label>
                    <Input type="date" defaultValue={selectedRecord.nextReviewDate} data-testid="input-review-date" />
                  </div>
                </div>

                <div>
                  <Label>Medical Conditions/Notes</Label>
                  <Textarea 
                    placeholder="Enter any medical conditions or notes..."
                    defaultValue={selectedRecord.conditions}
                    data-testid="textarea-conditions"
                  />
                </div>

                <div>
                  <Label>Work Restrictions</Label>
                  <Textarea 
                    placeholder="Enter any work restrictions..."
                    defaultValue={selectedRecord.restrictions}
                    data-testid="textarea-restrictions"
                  />
                </div>

                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setSelectedRecord(null)}>
                    Cancel
                  </Button>
                  <Button onClick={() => handleUpdateRecord(selectedRecord.id, {})} data-testid="button-save-updates">
                    Save Updates
                  </Button>
                </div>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      )}

      {/* Add Medical Record Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add New Medical Fitness Record</DialogTitle>
          </DialogHeader>
          
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Staff Member</Label>
                <Select>
                  <SelectTrigger data-testid="select-staff-member">
                    <SelectValue placeholder="Select staff member" />
                  </SelectTrigger>
                  <SelectContent>
                    {staffList.map((staff: any) => (
                      <SelectItem key={staff.id} value={staff.id}>
                        {staff.name} ({staff.employeeCode})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Medical Officer</Label>
                <Input placeholder="Enter doctor's name" data-testid="input-medical-officer" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Exam Date</Label>
                <Input type="date" data-testid="input-exam-date" />
              </div>
              <div>
                <Label>Expiry Date</Label>
                <Input type="date" data-testid="input-expiry-date" />
              </div>
            </div>

            <div>
              <Label>Fitness Status</Label>
              <Select>
                <SelectTrigger data-testid="select-new-fitness-status">
                  <SelectValue placeholder="Select fitness status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="fit">Fit for Work</SelectItem>
                  <SelectItem value="conditional">Conditional Fit</SelectItem>
                  <SelectItem value="unfit">Unfit for Work</SelectItem>
                  <SelectItem value="pending">Pending Review</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>Medical Conditions/Notes</Label>
              <Textarea placeholder="Enter any medical conditions or notes..." data-testid="textarea-new-conditions" />
            </div>

            <div>
              <Label>Work Restrictions</Label>
              <Textarea placeholder="Enter any work restrictions..." data-testid="textarea-new-restrictions" />
            </div>

            <div>
              <Label>Upload Medical Certificate</Label>
              <Input type="file" accept=".pdf,.jpg,.jpeg,.png" data-testid="input-upload-certificate" />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setShowAddModal(false)}>
                Cancel
              </Button>
              <Button onClick={() => setShowAddModal(false)} data-testid="button-create-record">
                Create Record
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}