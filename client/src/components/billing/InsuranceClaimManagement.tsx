import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Plus, Shield, Upload, Download, FileText, Clock, CheckCircle, XCircle, AlertCircle } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

const claimFormSchema = z.object({
  invoiceId: z.string().min(1, "Invoice is required"),
  clientId: z.string().min(1, "Client is required"),
  insuranceProvider: z.string().min(1, "Insurance provider is required"),
  policyNumber: z.string().min(1, "Policy number is required"),
  claimAmount: z.string().min(1, "Claim amount is required"),
  notes: z.string().optional(),
});

type ClaimFormData = z.infer<typeof claimFormSchema>;

export function InsuranceClaimManagement() {
  const [isCreateClaimDialogOpen, setIsCreateClaimDialogOpen] = useState(false);
  const [selectedClaim, setSelectedClaim] = useState<any>(null);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [uploadedDocuments, setUploadedDocuments] = useState<File[]>([]);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<ClaimFormData>({
    resolver: zodResolver(claimFormSchema),
  });

  // Fetch insurance claims
  const { data: claims = [], isLoading } = useQuery({
    queryKey: ["/api/insurance-claims", { status: filterStatus }],
  });

  // Fetch invoices for claim creation
  const { data: invoices = [] } = useQuery({
    queryKey: ["/api/invoices", { status: "sent" }],
  });

  // Fetch clients for dropdown
  const { data: clients = [] } = useQuery({
    queryKey: ["/api/clients"],
  });

  // Create claim mutation
  const createClaimMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/insurance-claims", data),
    onSuccess: () => {
      toast({
        title: "Claim Created",
        description: "Insurance claim has been created successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/insurance-claims"] });
      setIsCreateClaimDialogOpen(false);
      form.reset();
      setUploadedDocuments([]);
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create claim",
        variant: "destructive",
      });
    },
  });

  // Update claim status mutation
  const updateClaimStatusMutation = useMutation({
    mutationFn: ({ id, status, rejectionReason }: { id: string; status: string; rejectionReason?: string }) =>
      apiRequest("PATCH", `/api/insurance-claims/${id}`, { status, rejectionReason }),
    onSuccess: () => {
      toast({
        title: "Status Updated",
        description: "Claim status has been updated successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/insurance-claims"] });
    },
  });

  const onSubmit = (data: ClaimFormData) => {
    const claimData = {
      ...data,
      claimNumber: `CLM-${Date.now()}`,
      documents: uploadedDocuments.map(file => ({ name: file.name, url: URL.createObjectURL(file) })),
      submissionDate: new Date().toISOString(),
    };

    createClaimMutation.mutate(claimData);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    setUploadedDocuments([...uploadedDocuments, ...files]);
  };

  const removeDocument = (index: number) => {
    setUploadedDocuments(uploadedDocuments.filter((_, i) => i !== index));
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'submitted': return <AlertCircle className="w-4 h-4 text-blue-500" />;
      case 'approved': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'rejected': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'partially_approved': return <CheckCircle className="w-4 h-4 text-orange-500" />;
      default: return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      case 'submitted': return 'bg-blue-100 text-blue-800';
      case 'approved': return 'bg-green-100 text-green-800';
      case 'rejected': return 'bg-red-100 text-red-800';
      case 'partially_approved': return 'bg-orange-100 text-orange-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const calculateClaimStats = () => {
    const totalClaimed = claims.reduce((sum: number, claim: any) => sum + parseFloat(claim.claimAmount || 0), 0);
    const totalApproved = claims
      .filter((claim: any) => claim.status === 'approved' || claim.status === 'partially_approved')
      .reduce((sum: number, claim: any) => sum + parseFloat(claim.approvedAmount || 0), 0);
    const approvalRate = claims.length > 0 ? 
      (claims.filter((claim: any) => claim.status === 'approved' || claim.status === 'partially_approved').length / claims.length) * 100 : 0;
    
    return {
      totalClaimed,
      totalApproved,
      approvalRate,
      pendingClaims: claims.filter((claim: any) => claim.status === 'pending' || claim.status === 'submitted').length,
    };
  };

  const stats = calculateClaimStats();

  // Insurance providers for India
  const insuranceProviders = [
    "LIC", "New India Assurance", "Oriental Insurance", "National Insurance",
    "United India Insurance", "ICICI Lombard", "HDFC ERGO", "Bajaj Allianz",
    "Star Health", "Max Bupa", "Apollo Munich", "Religare Health", "Care Health",
    "SBI General", "TATA AIG", "Cholamandalam MS", "Kotak Mahindra General"
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Insurance Claim Management
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            Submit and track insurance claims for healthcare services
          </p>
        </div>
        
        <Dialog open={isCreateClaimDialogOpen} onOpenChange={setIsCreateClaimDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2" data-testid="button-create-claim">
              <Plus className="w-4 h-4" />
              Create Claim
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Insurance Claim</DialogTitle>
              <DialogDescription>
                Submit a new insurance claim for reimbursement
              </DialogDescription>
            </DialogHeader>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="invoiceId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Invoice *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select invoice" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {invoices.map((invoice: any) => (
                              <SelectItem key={invoice.id} value={invoice.id}>
                                {invoice.invoiceNumber} - ₹{invoice.totalAmount}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="clientId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Client *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select client" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {clients.map((client: any) => (
                              <SelectItem key={client.id} value={client.id}>
                                {client.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="insuranceProvider"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Insurance Provider *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue placeholder="Select provider" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {insuranceProviders.map((provider) => (
                              <SelectItem key={provider} value={provider}>
                                {provider}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="policyNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Policy Number *</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Enter policy number" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="claimAmount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Claim Amount (₹) *</FormLabel>
                        <FormControl>
                          <Input type="number" step="0.01" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Additional Notes</FormLabel>
                      <FormControl>
                        <Textarea {...field} rows={3} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Document Upload */}
                <div className="space-y-3">
                  <Label>Supporting Documents</Label>
                  <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
                    <div className="text-center">
                      <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                      <Label
                        htmlFor="file-upload"
                        className="cursor-pointer text-blue-600 hover:text-blue-500"
                      >
                        Click to upload files
                      </Label>
                      <Input
                        id="file-upload"
                        type="file"
                        multiple
                        accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                      <p className="text-sm text-gray-500 mt-1">
                        PDF, DOC, or image files up to 10MB each
                      </p>
                    </div>
                  </div>

                  {uploadedDocuments.length > 0 && (
                    <div className="space-y-2">
                      <Label>Uploaded Documents:</Label>
                      {uploadedDocuments.map((file, index) => (
                        <div key={index} className="flex items-center justify-between bg-gray-50 p-2 rounded">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4" />
                            <span className="text-sm">{file.name}</span>
                          </div>
                          <Button
                            type="button"
                            variant="ghost"
                            size="sm"
                            onClick={() => removeDocument(index)}
                          >
                            Remove
                          </Button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex justify-end gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setIsCreateClaimDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit" disabled={createClaimMutation.isPending}>
                    {createClaimMutation.isPending ? "Creating..." : "Create Claim"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Claim Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Claimed</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{stats.totalClaimed.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {claims.length} total claims
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved Amount</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{stats.totalApproved.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {stats.approvalRate.toFixed(1)}% approval rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Claims</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingClaims}</div>
            <p className="text-xs text-muted-foreground">
              Awaiting processing
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Recovery Rate</CardTitle>
            <Shield className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {stats.totalClaimed > 0 ? ((stats.totalApproved / stats.totalClaimed) * 100).toFixed(1) : 0}%
            </div>
            <p className="text-xs text-muted-foreground">
              Amount recovered
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Filter Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Filter Claims</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4">
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-48">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Claims</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="submitted">Submitted</SelectItem>
                <SelectItem value="approved">Approved</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
                <SelectItem value="partially_approved">Partially Approved</SelectItem>
              </SelectContent>
            </Select>
            
            <Button variant="outline" onClick={() => setFilterStatus("all")}>
              Clear Filter
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Claims List */}
      <div className="grid gap-4">
        {isLoading ? (
          <div className="text-center py-8">Loading claims...</div>
        ) : claims.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <Shield className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No insurance claims found
              </h3>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Create your first insurance claim to start the reimbursement process
              </p>
              <Button onClick={() => setIsCreateClaimDialogOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create First Claim
              </Button>
            </CardContent>
          </Card>
        ) : (
          claims.map((claim: any) => (
            <Card key={claim.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle className="text-lg flex items-center gap-2">
                      {getStatusIcon(claim.status)}
                      {claim.claimNumber}
                    </CardTitle>
                    <CardDescription>
                      {claim.insuranceProvider} • Policy: {claim.policyNumber}
                    </CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge className={getStatusColor(claim.status)}>
                      {claim.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                    <div className="text-right">
                      <div className="font-semibold">₹{claim.claimAmount}</div>
                      {claim.approvedAmount && (
                        <div className="text-sm text-green-600">
                          Approved: ₹{claim.approvedAmount}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-sm">
                    <span className="font-medium">Client:</span> {claim.clientName}
                  </div>
                  <div className="text-sm">
                    <span className="font-medium">Invoice:</span> {claim.invoiceNumber}
                  </div>
                  {claim.submissionDate && (
                    <div className="text-sm">
                      <span className="font-medium">Submitted:</span> {new Date(claim.submissionDate).toLocaleDateString()}
                    </div>
                  )}
                  {claim.rejectionReason && (
                    <div className="text-sm text-red-600">
                      <span className="font-medium">Rejection Reason:</span> {claim.rejectionReason}
                    </div>
                  )}
                  {claim.notes && (
                    <div className="text-sm">
                      <span className="font-medium">Notes:</span> {claim.notes}
                    </div>
                  )}
                </div>
                
                <div className="flex justify-between items-center mt-4">
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Download className="w-4 h-4 mr-2" />
                      Download
                    </Button>
                    {claim.status === 'pending' && (
                      <Button 
                        size="sm"
                        onClick={() => updateClaimStatusMutation.mutate({ id: claim.id, status: 'submitted' })}
                        disabled={updateClaimStatusMutation.isPending}
                      >
                        Submit to Insurance
                      </Button>
                    )}
                  </div>
                  
                  {claim.documents && claim.documents.length > 0 && (
                    <div className="text-sm text-gray-500">
                      {claim.documents.length} document(s) attached
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}