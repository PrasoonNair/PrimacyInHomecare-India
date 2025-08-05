import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { isUnauthorizedError } from "@/lib/authUtils";
import Header from "@/components/layout/header";
import MobileNav from "@/components/layout/mobile-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, Filter } from "lucide-react";

export default function Referrals() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading } = useAuth();

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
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
  }, [isAuthenticated, isLoading, toast]);

  const { data: referrals = [], isLoading: isLoadingReferrals } = useQuery<any[]>({
    queryKey: ["/api/referrals"],
    enabled: isAuthenticated,
  });

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "new": return "bg-info/20 text-info";
      case "assigned": return "bg-warning/20 text-warning";
      case "in_assessment": return "bg-warning/20 text-warning";
      case "care_plan_ready": return "bg-success/20 text-success";
      case "service_active": return "bg-success/20 text-success";
      case "completed": return "bg-gray-200 text-gray-700";
      case "cancelled": return "bg-error/20 text-error";
      default: return "bg-gray-200 text-gray-700";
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

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Referral Management</h1>
            <p className="text-gray-600 mt-1">Manage and track all client referrals</p>
          </div>
          <Button 
            onClick={() => window.location.href = "/referrals/new"}
            className="bg-primary-500 hover:bg-primary-600 text-white mt-4 sm:mt-0"
            data-testid="button-new-referral"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Referral
          </Button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input 
              placeholder="Search referrals..." 
              className="pl-10"
              data-testid="input-search-referrals"
            />
          </div>
          <Select defaultValue="all">
            <SelectTrigger className="w-full sm:w-48" data-testid="select-status-filter">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="assigned">Assigned</SelectItem>
              <SelectItem value="in_assessment">In Assessment</SelectItem>
              <SelectItem value="care_plan_ready">Care Plan Ready</SelectItem>
              <SelectItem value="service_active">Service Active</SelectItem>
            </SelectContent>
          </Select>
          <Select defaultValue="all">
            <SelectTrigger className="w-full sm:w-48" data-testid="select-priority-filter">
              <SelectValue placeholder="Filter by priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priority</SelectItem>
              <SelectItem value="critical">Critical</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
              <SelectItem value="standard">Standard</SelectItem>
              <SelectItem value="low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Referrals Grid */}
        {isLoadingReferrals ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-500 mx-auto"></div>
            <p className="text-gray-500 mt-4">Loading referrals...</p>
          </div>
        ) : referrals.length === 0 ? (
          <Card className="text-center py-12">
            <CardContent>
              <div className="text-gray-400 mb-4">
                <Filter className="w-12 h-12 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No referrals found</h3>
              <p className="text-gray-500">There are no referrals matching your current filters.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {referrals.map((referral: any) => (
              <Card 
                key={referral.id} 
                className="hover:shadow-material-2 transition-shadow cursor-pointer"
                data-testid={`card-referral-${referral.id}`}
              >
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <CardTitle className="text-lg">
                      Referral #{referral.id.slice(0, 8)}
                    </CardTitle>
                    <div className="flex gap-2">
                      <Badge className={getPriorityColor(referral.priority)}>
                        {referral.priority}
                      </Badge>
                      <Badge className={getStatusColor(referral.status)}>
                        {referral.status.replace('_', ' ')}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div>
                      <p className="text-sm font-medium text-gray-900">Client ID</p>
                      <p className="text-sm text-gray-600">{referral.clientId.slice(0, 8)}</p>
                    </div>
                    
                    {referral.referralReason && (
                      <div>
                        <p className="text-sm font-medium text-gray-900">Reason</p>
                        <p className="text-sm text-gray-600 line-clamp-2">{referral.referralReason}</p>
                      </div>
                    )}
                    
                    {referral.referralSource && (
                      <div>
                        <p className="text-sm font-medium text-gray-900">Source</p>
                        <p className="text-sm text-gray-600">{referral.referralSource}</p>
                      </div>
                    )}
                    
                    <div>
                      <p className="text-sm font-medium text-gray-900">Created</p>
                      <p className="text-sm text-gray-600">
                        {new Date(referral.createdAt).toLocaleDateString()}
                      </p>
                    </div>

                    {referral.assignedDate && (
                      <div>
                        <p className="text-sm font-medium text-gray-900">Assigned</p>
                        <p className="text-sm text-gray-600">
                          {new Date(referral.assignedDate).toLocaleDateString()}
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="mt-4 pt-3 border-t border-gray-200">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full"
                      data-testid={`button-view-referral-${referral.id}`}
                    >
                      View Details
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </main>

      <MobileNav />
    </div>
  );
}
