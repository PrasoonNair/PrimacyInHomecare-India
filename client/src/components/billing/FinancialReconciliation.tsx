import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { CheckCircle, XCircle, AlertTriangle, Download, Upload, RefreshCw, BarChart3 } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

// Type definitions for reconciliation data
interface ReconciliationData {
  totalTransactions: number;
  matchedTransactions: number;
  unmatchedTransactions: number;
  totalVariance: number;
  variancePercentage: number;
}

interface Discrepancy {
  id: string;
  type: string;
  description: string;
  amount: number;
  status: string;
  date: string;
}

export function FinancialReconciliation() {
  const [reconciliationPeriod, setReconciliationPeriod] = useState("monthly");
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [bankStatementFile, setBankStatementFile] = useState<File | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch reconciliation data
  const { data: reconciliationData = {} as ReconciliationData, isLoading } = useQuery<ReconciliationData>({
    queryKey: ["/api/financial/reconciliation", { period: reconciliationPeriod, month: selectedMonth }],
  });

  // Fetch discrepancies
  const { data: discrepancies = [] as Discrepancy[], isLoading: isLoadingDiscrepancies } = useQuery<Discrepancy[]>({
    queryKey: ["/api/financial/discrepancies", { month: selectedMonth }],
  });

  // Run reconciliation mutation
  const runReconciliationMutation = useMutation({
    mutationFn: (data: any) => apiRequest("POST", "/api/financial/reconciliation/run", data),
    onSuccess: () => {
      toast({
        title: "Reconciliation Complete",
        description: "Financial reconciliation has been completed successfully.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/financial/reconciliation"] });
      queryClient.invalidateQueries({ queryKey: ["/api/financial/discrepancies"] });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to run reconciliation",
        variant: "destructive",
      });
    },
  });

  // Upload bank statement mutation
  const uploadBankStatementMutation = useMutation({
    mutationFn: (file: File) => {
      const formData = new FormData();
      formData.append('statement', file);
      formData.append('month', selectedMonth);
      return apiRequest("POST", "/api/financial/bank-statement/upload", formData);
    },
    onSuccess: () => {
      toast({
        title: "Statement Uploaded",
        description: "Bank statement has been uploaded and processed.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/financial/reconciliation"] });
      setBankStatementFile(null);
    },
    onError: (error: any) => {
      toast({
        title: "Upload Error",
        description: error.message || "Failed to upload bank statement",
        variant: "destructive",
      });
    },
  });

  // Resolve discrepancy mutation
  const resolveDiscrepancyMutation = useMutation({
    mutationFn: ({ id, resolution }: { id: string; resolution: string }) =>
      apiRequest("PATCH", `/api/financial/discrepancies/${id}/resolve`, { resolution }),
    onSuccess: () => {
      toast({
        title: "Discrepancy Resolved",
        description: "Financial discrepancy has been resolved.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/financial/discrepancies"] });
    },
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setBankStatementFile(file);
    }
  };

  const runReconciliation = () => {
    runReconciliationMutation.mutate({
      period: reconciliationPeriod,
      month: selectedMonth,
    });
  };

  const uploadStatement = () => {
    if (bankStatementFile) {
      uploadBankStatementMutation.mutate(bankStatementFile);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'matched': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'unmatched': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'pending': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      default: return <AlertTriangle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'matched': return 'bg-green-100 text-green-800';
      case 'unmatched': return 'bg-red-100 text-red-800';
      case 'pending': return 'bg-yellow-100 text-yellow-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Financial Reconciliation
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            Automated reconciliation of payments with bank statements and XERO data
          </p>
        </div>
        
        <Button 
          onClick={runReconciliation} 
          disabled={runReconciliationMutation.isPending}
          className="flex items-center gap-2"
        >
          <RefreshCw className={`w-4 h-4 ${runReconciliationMutation.isPending ? 'animate-spin' : ''}`} />
          {runReconciliationMutation.isPending ? "Running..." : "Run Reconciliation"}
        </Button>
      </div>

      {/* Reconciliation Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Reconciliation Settings</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label>Period</Label>
              <Select value={reconciliationPeriod} onValueChange={setReconciliationPeriod}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label>Month</Label>
              <Input
                type="month"
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
              />
            </div>
            
            <div className="flex items-end">
              <Button variant="outline" className="w-full">
                <Download className="w-4 h-4 mr-2" />
                Export Report
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bank Statement Upload */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Bank Statement Upload</CardTitle>
          <CardDescription>Upload bank statements for automated reconciliation</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-6">
              <div className="text-center">
                <Upload className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <Label
                  htmlFor="statement-upload"
                  className="cursor-pointer text-blue-600 hover:text-blue-500"
                >
                  Click to upload bank statement
                </Label>
                <Input
                  id="statement-upload"
                  type="file"
                  accept=".csv,.xlsx,.pdf"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <p className="text-sm text-gray-500 mt-1">
                  CSV, Excel, or PDF files supported
                </p>
              </div>
            </div>

            {bankStatementFile && (
              <div className="flex items-center justify-between bg-gray-50 dark:bg-gray-800 p-3 rounded">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span className="text-sm">{bankStatementFile.name}</span>
                </div>
                <Button 
                  onClick={uploadStatement}
                  disabled={uploadBankStatementMutation.isPending}
                  size="sm"
                >
                  {uploadBankStatementMutation.isPending ? "Uploading..." : "Upload"}
                </Button>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Reconciliation Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
            <BarChart3 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{reconciliationData.totalTransactions || 0}</div>
            <p className="text-xs text-muted-foreground">
              For {new Date(selectedMonth).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Matched</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{reconciliationData.matchedTransactions || 0}</div>
            <p className="text-xs text-muted-foreground">
              {reconciliationData.totalTransactions > 0 
                ? ((reconciliationData.matchedTransactions / reconciliationData.totalTransactions) * 100).toFixed(1)
                : 0}% match rate
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unmatched</CardTitle>
            <XCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{reconciliationData.unmatchedTransactions || 0}</div>
            <p className="text-xs text-muted-foreground">
              Require manual review
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Variance</CardTitle>
            <AlertTriangle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{(reconciliationData.totalVariance || 0).toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {reconciliationData.variancePercentage || 0}% of total
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Reconciliation Status */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Reconciliation Status</CardTitle>
          <CardDescription>Current reconciliation progress and status</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[
              { 
                source: "Invoice Payments", 
                status: "matched", 
                amount: 450000, 
                count: 45,
                lastSync: "2025-08-11 14:30"
              },
              { 
                source: "Bank Deposits", 
                status: "matched", 
                amount: 445000, 
                count: 43,
                lastSync: "2025-08-11 14:30"
              },
              { 
                source: "XERO Records", 
                status: "pending", 
                amount: 448000, 
                count: 44,
                lastSync: "2025-08-11 12:00"
              },
              { 
                source: "Insurance Claims", 
                status: "unmatched", 
                amount: 15000, 
                count: 3,
                lastSync: "2025-08-11 10:15"
              }
            ].map((item, index) => (
              <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  {getStatusIcon(item.status)}
                  <div>
                    <div className="font-medium">{item.source}</div>
                    <div className="text-sm text-gray-500">
                      {item.count} transactions • Last synced: {item.lastSync}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="font-semibold">₹{item.amount.toLocaleString()}</div>
                  </div>
                  <Badge className={getStatusColor(item.status)}>
                    {item.status.charAt(0).toUpperCase() + item.status.slice(1)}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Discrepancies */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Discrepancies Requiring Attention</CardTitle>
          <CardDescription>Transactions that need manual review and resolution</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoadingDiscrepancies ? (
            <div className="text-center py-8">Loading discrepancies...</div>
          ) : discrepancies.length === 0 ? (
            <div className="text-center py-8">
              <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                No Discrepancies Found
              </h3>
              <p className="text-gray-600 dark:text-gray-300">
                All transactions have been successfully reconciled for the selected period
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {discrepancies.map((discrepancy: any) => (
                <div key={discrepancy.id} className="border border-red-200 rounded-lg p-4 bg-red-50 dark:bg-red-900/20">
                  <div className="flex justify-between items-start mb-3">
                    <div>
                      <div className="font-medium text-red-800 dark:text-red-200">
                        {discrepancy.type}: {discrepancy.description}
                      </div>
                      <div className="text-sm text-red-600 dark:text-red-300">
                        Transaction ID: {discrepancy.transactionId}
                      </div>
                    </div>
                    <Badge variant="destructive">
                      ₹{discrepancy.amount.toLocaleString()} variance
                    </Badge>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4 text-sm mb-3">
                    <div>
                      <span className="font-medium">System Amount:</span> ₹{discrepancy.systemAmount.toLocaleString()}
                    </div>
                    <div>
                      <span className="font-medium">Bank Amount:</span> ₹{discrepancy.bankAmount.toLocaleString()}
                    </div>
                    <div>
                      <span className="font-medium">Date:</span> {new Date(discrepancy.date).toLocaleDateString()}
                    </div>
                    <div>
                      <span className="font-medium">Source:</span> {discrepancy.source}
                    </div>
                  </div>
                  
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => resolveDiscrepancyMutation.mutate({ 
                        id: discrepancy.id, 
                        resolution: "manual_adjustment" 
                      })}
                      disabled={resolveDiscrepancyMutation.isPending}
                    >
                      Manual Adjustment
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => resolveDiscrepancyMutation.mutate({ 
                        id: discrepancy.id, 
                        resolution: "bank_error" 
                      })}
                      disabled={resolveDiscrepancyMutation.isPending}
                    >
                      Bank Error
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => resolveDiscrepancyMutation.mutate({ 
                        id: discrepancy.id, 
                        resolution: "timing_difference" 
                      })}
                      disabled={resolveDiscrepancyMutation.isPending}
                    >
                      Timing Difference
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Reconciliation History */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Recent Reconciliation History</CardTitle>
          <CardDescription>Past reconciliation runs and their results</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              { date: "2025-08-11 14:30", status: "completed", matched: 98.5, duration: "2m 15s" },
              { date: "2025-08-10 14:30", status: "completed", matched: 97.2, duration: "1m 45s" },
              { date: "2025-08-09 14:30", status: "completed", matched: 99.1, duration: "1m 30s" },
              { date: "2025-08-08 14:30", status: "failed", matched: 0, duration: "30s" },
              { date: "2025-08-07 14:30", status: "completed", matched: 96.8, duration: "2m 00s" }
            ].map((run, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded">
                <div className="flex items-center gap-3">
                  {run.status === 'completed' ? (
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-500" />
                  )}
                  <div>
                    <div className="font-medium">{run.date}</div>
                    <div className="text-sm text-gray-500">Duration: {run.duration}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="font-medium">
                    {run.status === 'completed' ? `${run.matched}% matched` : 'Failed'}
                  </div>
                  <Badge variant={run.status === 'completed' ? 'default' : 'destructive'}>
                    {run.status}
                  </Badge>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}