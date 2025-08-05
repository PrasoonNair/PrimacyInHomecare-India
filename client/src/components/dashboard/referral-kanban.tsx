import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MoreVertical, Plus } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

interface Referral {
  id: string;
  clientId: string;
  status: string;
  priority: string;
  referralReason?: string;
  referralSource?: string;
  createdAt: string;
  assignedDate?: string;
  implementorId?: string;
}

export default function ReferralKanban() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const [activeFilter, setActiveFilter] = useState("all");

  const { data: referrals = [], isLoading } = useQuery<Referral[]>({
    queryKey: ["/api/referrals"],
  });

  const updateReferralMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Referral> }) => {
      await apiRequest("PATCH", `/api/referrals/${id}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/referrals"] });
      toast({
        title: "Success",
        description: "Referral updated successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update referral",
        variant: "destructive",
      });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "new": return "border-info";
      case "assigned": return "border-warning";
      case "in_assessment": return "border-warning";
      case "care_plan_ready": return "border-success";
      default: return "border-gray-200";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical": return "bg-error/20 text-error";
      case "urgent": return "bg-warning/20 text-warning";
      case "standard": return "bg-success/20 text-success";
      case "low": return "bg-gray-200 text-gray-700";
      default: return "bg-gray-200 text-gray-700";
    }
  };

  const getColumnData = (status: string) => {
    const filtered = referrals.filter((ref: Referral) => {
      if (activeFilter === "urgent" && ref.priority !== "urgent" && ref.priority !== "critical") return false;
      if (activeFilter === "overdue") {
        // Check if referral is overdue (>24 hours without assignment)
        const created = new Date(ref.createdAt);
        const now = new Date();
        const hoursDiff = (now.getTime() - created.getTime()) / (1000 * 60 * 60);
        if (ref.status === "new" && hoursDiff <= 24) return false;
      }
      return ref.status === status;
    });
    return filtered;
  };

  const columns = [
    {
      title: "New Referrals",
      status: "new",
      color: "info",
      data: getColumnData("new"),
    },
    {
      title: "In Assessment",
      status: "in_assessment", 
      color: "warning",
      data: getColumnData("in_assessment"),
    },
    {
      title: "Ready for Service",
      status: "care_plan_ready",
      color: "success", 
      data: getColumnData("care_plan_ready"),
    },
  ];

  const handleStatusUpdate = (referralId: string, newStatus: string) => {
    updateReferralMutation.mutate({
      id: referralId,
      updates: { status: newStatus, assignedDate: new Date().toISOString() },
    });
  };

  if (isLoading) {
    return (
      <Card className="shadow-material-1">
        <CardHeader>
          <div className="animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-1/3 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="space-y-3">
                <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
                <div className="h-32 bg-gray-200 rounded animate-pulse"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-material-1">
      <CardHeader className="border-b border-gray-200">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg font-medium text-gray-900">
            Referral Management
          </CardTitle>
          <Button 
            onClick={() => setLocation("/referrals/new")}
            className="bg-primary-500 text-white hover:bg-primary-600"
            data-testid="button-new-referral"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Referral
          </Button>
        </div>
        <div className="flex space-x-4 mt-4">
          <Button
            variant={activeFilter === "all" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveFilter("all")}
            className={activeFilter === "all" ? "bg-primary-500 text-white" : ""}
            data-testid="filter-all"
          >
            All
          </Button>
          <Button
            variant={activeFilter === "urgent" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveFilter("urgent")}
            className={activeFilter === "urgent" ? "bg-primary-500 text-white" : ""}
            data-testid="filter-urgent"
          >
            Urgent
          </Button>
          <Button
            variant={activeFilter === "overdue" ? "default" : "outline"}
            size="sm"
            onClick={() => setActiveFilter("overdue")}
            className={activeFilter === "overdue" ? "bg-primary-500 text-white" : ""}
            data-testid="filter-overdue"
          >
            Overdue
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {columns.map((column, index) => (
            <div key={index} className="space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium text-gray-700">{column.title}</h3>
                <Badge 
                  className={`text-white ${
                    column.color === "info" ? "bg-info" :
                    column.color === "warning" ? "bg-warning" :
                    column.color === "success" ? "bg-success" : "bg-gray-500"
                  }`}
                  data-testid={`badge-count-${column.status}`}
                >
                  {column.data.length}
                </Badge>
              </div>
              
              <div className="space-y-3 min-h-[200px]">
                {column.data.length === 0 ? (
                  <div className="text-center py-8 text-gray-500 text-sm">
                    No referrals in this status
                  </div>
                ) : (
                  column.data.map((referral: Referral) => (
                    <div 
                      key={referral.id}
                      className={`bg-gray-50 rounded-lg p-4 border-l-4 ${getStatusColor(referral.status)}`}
                      data-testid={`referral-card-${referral.id}`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h4 className="text-sm font-medium text-gray-900 mb-1">
                            Client #{referral.clientId.slice(0, 8)}
                          </h4>
                          {referral.referralReason && (
                            <p className="text-xs text-gray-600 mb-2 line-clamp-2">
                              {referral.referralReason}
                            </p>
                          )}
                          {referral.referralSource && (
                            <p className="text-xs text-gray-500 mb-2">
                              📍 {referral.referralSource}
                            </p>
                          )}
                          <div className="flex items-center gap-2 mb-2">
                            <Badge className={getPriorityColor(referral.priority)}>
                              {referral.priority}
                            </Badge>
                            <span className="text-xs text-gray-500">
                              {new Date(referral.createdAt).toLocaleDateString()}
                            </span>
                          </div>
                          
                          {referral.status === "care_plan_ready" && (
                            <Button 
                              size="sm" 
                              className="bg-primary-500 text-white hover:bg-primary-600 w-full mt-2"
                              onClick={() => handleStatusUpdate(referral.id, "service_active")}
                              data-testid={`button-assign-team-${referral.id}`}
                            >
                              Assign Team
                            </Button>
                          )}
                        </div>
                        
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="sm" 
                              className="p-1 h-auto"
                              data-testid={`button-options-${referral.id}`}
                            >
                              <MoreVertical className="w-4 h-4" />
                            </Button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem data-testid={`menu-view-${referral.id}`}>
                              View Details
                            </DropdownMenuItem>
                            <DropdownMenuItem data-testid={`menu-edit-${referral.id}`}>
                              Edit Referral
                            </DropdownMenuItem>
                            {referral.status === "new" && (
                              <DropdownMenuItem 
                                onClick={() => handleStatusUpdate(referral.id, "in_assessment")}
                                data-testid={`menu-assign-${referral.id}`}
                              >
                                Assign for Assessment
                              </DropdownMenuItem>
                            )}
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
