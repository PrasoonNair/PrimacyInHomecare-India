import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Check, X, ArrowRight } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/api";

export default function PendingApprovals() {
  const { toast } = useToast();
  
  // Mock data since we need care plans with pending approval status
  const mockApprovals = [
    {
      id: "1",
      type: "Care Plan Review",
      clientName: "Sita Devi",
      carePlanId: "cp1"
    },
    {
      id: "2", 
      type: "Staff Schedule Override",
      staffName: "Carer Joshi",
      rosterId: "r1"
    }
  ];

  const handleApprove = async (approval: any) => {
    try {
      if (approval.carePlanId) {
        await apiRequest("PUT", `/api/care-plans/${approval.carePlanId}/approve`, {});
        toast({
          title: "Approved",
          description: `${approval.type} has been approved`,
        });
      }
      // Refresh dashboard data
      queryClient.invalidateQueries({ queryKey: ["/api/dashboard"] });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message || "Failed to approve",
        variant: "destructive"
      });
    }
  };

  const handleReject = async (approval: any) => {
    toast({
      title: "Rejected",
      description: `${approval.type} has been rejected`,
      variant: "destructive"
    });
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle data-testid="text-approvals-title">Pending Approvals</CardTitle>
        <span 
          className="bg-secondary text-white text-xs px-2 py-1 rounded-full"
          data-testid="badge-approvals-count"
        >
          {mockApprovals.length}
        </span>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {mockApprovals.length === 0 ? (
            <p className="text-muted-foreground text-center py-4">No pending approvals</p>
          ) : (
            mockApprovals.map((approval, index) => (
              <div 
                key={approval.id} 
                className="flex items-center justify-between p-3 bg-muted/50 rounded-md"
                data-testid={`approval-${index}`}
              >
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-foreground">{approval.type}</p>
                  <p className="text-xs text-muted-foreground">
                    {approval.clientName && `Client: ${approval.clientName}`}
                    {approval.staffName && `Staff: ${approval.staffName}`}
                  </p>
                </div>
                <div className="flex space-x-2">
                  <Button
                    size="sm"
                    variant="outline"
                    className="bg-accent text-accent-foreground hover:bg-green-600 px-2 py-1"
                    onClick={() => handleApprove(approval)}
                    data-testid={`button-approve-${index}`}
                  >
                    <Check className="w-3 h-3" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="bg-destructive text-destructive-foreground hover:bg-red-600 px-2 py-1"
                    onClick={() => handleReject(approval)}
                    data-testid={`button-reject-${index}`}
                  >
                    <X className="w-3 h-3" />
                  </Button>
                </div>
              </div>
            ))
          )}

          <Button 
            variant="outline" 
            className="w-full mt-4 border-border hover:bg-muted"
            data-testid="button-view-all-approvals"
          >
            View All Approvals <ArrowRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
