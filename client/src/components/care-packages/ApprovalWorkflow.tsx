import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2, CheckCircle, XCircle, Clock, FileText, User } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export function ApprovalWorkflow() {
  const [reviewDialog, setReviewDialog] = useState({ open: false, approvalId: "", type: "" });
  const [reviewNotes, setReviewNotes] = useState("");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: pendingApprovals = [], isLoading: approvalsLoading } = useQuery({
    queryKey: ["/api/care-plan-approvals/pending"],
  });

  const { data: approvalHistory = [], isLoading: historyLoading } = useQuery({
    queryKey: ["/api/care-plan-approvals/history"],
  });

  const approveCarePlan = useMutation({
    mutationFn: ({ approvalId, notes }: { approvalId: string; notes?: string }) =>
      apiRequest(`/api/care-plan-approvals/${approvalId}/approve`, "PUT", { notes }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/care-plan-approvals"] });
      setReviewDialog({ open: false, approvalId: "", type: "" });
      setReviewNotes("");
      toast({
        title: "Success",
        description: "Care plan approved successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to approve care plan",
        variant: "destructive",
      });
    },
  });

  const rejectCarePlan = useMutation({
    mutationFn: ({ approvalId, reason }: { approvalId: string; reason: string }) =>
      apiRequest(`/api/care-plan-approvals/${approvalId}/reject`, "PUT", { rejectionReason: reason }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/care-plan-approvals"] });
      setReviewDialog({ open: false, approvalId: "", type: "" });
      setReviewNotes("");
      toast({
        title: "Success",
        description: "Care plan rejected successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to reject care plan",
        variant: "destructive",
      });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "approved":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      case "rejected":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
      case "pending":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "approved":
        return <CheckCircle className="h-4 w-4" />;
      case "rejected":
        return <XCircle className="h-4 w-4" />;
      case "pending":
        return <Clock className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const openReviewDialog = (approvalId: string, type: "approve" | "reject") => {
    setReviewDialog({ open: true, approvalId, type });
    setReviewNotes("");
  };

  const handleReview = () => {
    if (reviewDialog.type === "approve") {
      approveCarePlan.mutate({ approvalId: reviewDialog.approvalId, notes: reviewNotes });
    } else {
      if (!reviewNotes.trim()) {
        toast({
          title: "Error",
          description: "Rejection reason is required",
          variant: "destructive",
        });
        return;
      }
      rejectCarePlan.mutate({ approvalId: reviewDialog.approvalId, reason: reviewNotes });
    }
  };

  if (approvalsLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Approval Workflow</h2>
          <p className="text-muted-foreground">
            Review and approve care plans requiring authorization
          </p>
        </div>
      </div>

      {/* Pending Approvals */}
      <Card>
        <CardHeader>
          <CardTitle>Pending Approvals ({pendingApprovals.length})</CardTitle>
          <CardDescription>
            Care plans waiting for review and approval
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {pendingApprovals.map((approval: any) => (
              <Card key={approval.id} className="border-l-4 border-l-yellow-500">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="space-y-2">
                      <CardTitle className="text-lg" data-testid={`text-pending-title-${approval.id}`}>
                        {approval.carePlan?.title || "Care Plan"}
                      </CardTitle>
                      <div className="flex items-center space-x-2">
                        <Badge className={getStatusColor(approval.status)}>
                          <div className="flex items-center space-x-1">
                            {getStatusIcon(approval.status)}
                            <span>{approval.status}</span>
                          </div>
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          Submitted: {new Date(approval.submittedAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openReviewDialog(approval.id, "approve")}
                        data-testid={`button-approve-${approval.id}`}
                      >
                        <CheckCircle className="h-4 w-4 mr-2" />
                        Approve
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => openReviewDialog(approval.id, "reject")}
                        data-testid={`button-reject-${approval.id}`}
                      >
                        <XCircle className="h-4 w-4 mr-2" />
                        Reject
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div className="flex items-center space-x-2">
                        <User className="h-4 w-4 text-muted-foreground" />
                        <span>Submitted by: {approval.submittedBy || "Unknown"}</span>
                      </div>
                      <div className="flex items-center space-x-2">
                        <FileText className="h-4 w-4 text-muted-foreground" />
                        <span>Version: {approval.carePlan?.version || "1"}</span>
                      </div>
                    </div>
                    {approval.submissionNotes && (
                      <div className="p-3 bg-muted rounded-lg">
                        <p className="text-sm font-medium mb-1">Submission Notes:</p>
                        <p className="text-sm text-muted-foreground">{approval.submissionNotes}</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
            
            {pendingApprovals.length === 0 && (
              <div className="text-center py-8">
                <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">All caught up!</h3>
                <p className="text-muted-foreground">
                  No care plans are currently pending approval
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Approval History */}
      <Card>
        <CardHeader>
          <CardTitle>Recent Approval History</CardTitle>
          <CardDescription>
            Recently reviewed care plans and their approval status
          </CardDescription>
        </CardHeader>
        <CardContent>
          {historyLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : (
            <div className="space-y-4">
              {approvalHistory.slice(0, 5).map((approval: any) => (
                <div key={approval.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    {getStatusIcon(approval.status)}
                    <div>
                      <h4 className="font-medium" data-testid={`text-history-title-${approval.id}`}>
                        {approval.carePlan?.title || "Care Plan"}
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        {approval.status === "approved" ? "Approved" : "Rejected"} on{" "}
                        {new Date(approval.reviewedAt).toLocaleDateString()} by {approval.reviewedBy}
                      </p>
                    </div>
                  </div>
                  <Badge className={getStatusColor(approval.status)}>
                    {approval.status}
                  </Badge>
                </div>
              ))}
              
              {approvalHistory.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  No approval history available yet
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Review Dialog */}
      <Dialog 
        open={reviewDialog.open} 
        onOpenChange={(open) => setReviewDialog(prev => ({ ...prev, open }))}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {reviewDialog.type === "approve" ? "Approve Care Plan" : "Reject Care Plan"}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="review-notes">
                {reviewDialog.type === "approve" ? "Approval Notes (Optional)" : "Rejection Reason *"}
              </Label>
              <Textarea
                id="review-notes"
                placeholder={
                  reviewDialog.type === "approve" 
                    ? "Add any notes about the approval..." 
                    : "Please provide a reason for rejection..."
                }
                value={reviewNotes}
                onChange={(e) => setReviewNotes(e.target.value)}
                className="mt-2"
                data-testid="textarea-review-notes"
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => setReviewDialog({ open: false, approvalId: "", type: "" })}
                data-testid="button-cancel-review"
              >
                Cancel
              </Button>
              <Button
                onClick={handleReview}
                disabled={approveCarePlan.isPending || rejectCarePlan.isPending}
                variant={reviewDialog.type === "approve" ? "default" : "destructive"}
                data-testid="button-confirm-review"
              >
                {(approveCarePlan.isPending || rejectCarePlan.isPending) ? (
                  <>
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    {reviewDialog.type === "approve" ? (
                      <CheckCircle className="h-4 w-4 mr-2" />
                    ) : (
                      <XCircle className="h-4 w-4 mr-2" />
                    )}
                    {reviewDialog.type === "approve" ? "Approve" : "Reject"}
                  </>
                )}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}