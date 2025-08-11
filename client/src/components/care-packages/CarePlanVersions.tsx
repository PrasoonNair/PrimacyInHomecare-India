import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, FileText, GitBranch, Clock, CheckCircle, AlertCircle } from "lucide-react";

export function CarePlanVersions() {
  const [selectedPlan, setSelectedPlan] = useState<string>("");

  const { data: carePlans = [], isLoading: plansLoading } = useQuery({
    queryKey: ["/api/care-plans"],
  });

  const { data: versions = [], isLoading: versionsLoading } = useQuery({
    queryKey: ["/api/care-plans", selectedPlan, "versions"],
    enabled: !!selectedPlan,
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      case "draft":
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
      case "approved":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "active":
        return <CheckCircle className="h-4 w-4" />;
      case "approved":
        return <CheckCircle className="h-4 w-4" />;
      case "draft":
        return <FileText className="h-4 w-4" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  if (plansLoading) {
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
          <h2 className="text-2xl font-bold tracking-tight">Version History</h2>
          <p className="text-muted-foreground">
            Track changes and manage different versions of care plans
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Select Care Plan</CardTitle>
          <CardDescription>
            Choose a care plan to view its version history
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Select value={selectedPlan} onValueChange={setSelectedPlan}>
            <SelectTrigger data-testid="select-care-plan">
              <SelectValue placeholder="Select a care plan" />
            </SelectTrigger>
            <SelectContent>
              {carePlans.map((plan: any) => (
                <SelectItem key={plan.id} value={plan.id}>
                  {plan.title} - {plan.category}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {selectedPlan && (
        <div className="space-y-4">
          {versionsLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : (
            <div className="space-y-4">
              {versions.map((version: any) => (
                <Card key={version.id} className="relative">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="w-8 h-8 bg-primary/10 rounded-full flex items-center justify-center">
                          <GitBranch className="h-4 w-4 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">
                            Version {version.version}
                          </CardTitle>
                          <CardDescription>
                            {new Date(version.createdAt).toLocaleDateString()} • 
                            {new Date(version.createdAt).toLocaleTimeString()}
                          </CardDescription>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Badge className={getStatusColor(version.status)}>
                          <div className="flex items-center space-x-1">
                            {getStatusIcon(version.status)}
                            <span>{version.status.replace('_', ' ')}</span>
                          </div>
                        </Badge>
                        <Button variant="outline" size="sm" data-testid={`button-view-version-${version.id}`}>
                          View Details
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      <p className="font-medium">{version.title}</p>
                      <p className="text-sm text-muted-foreground line-clamp-2">
                        {version.description}
                      </p>
                      {version.rejectionReason && (
                        <div className="flex items-start space-x-2 p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                          <AlertCircle className="h-4 w-4 text-red-600 mt-0.5" />
                          <div>
                            <p className="text-sm font-medium text-red-800 dark:text-red-200">
                              Rejection Reason
                            </p>
                            <p className="text-sm text-red-700 dark:text-red-300">
                              {version.rejectionReason}
                            </p>
                          </div>
                        </div>
                      )}
                      {version.approvedBy && (
                        <div className="text-sm text-muted-foreground">
                          Approved by: {version.approvedBy} on {new Date(version.approvedAt).toLocaleDateString()}
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
              
              {versions.length === 0 && (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No versions found</h3>
                  <p className="text-muted-foreground">
                    This care plan doesn't have any version history yet
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {!selectedPlan && (
        <div className="text-center py-12">
          <GitBranch className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Select a care plan</h3>
          <p className="text-muted-foreground">
            Choose a care plan above to view its version history and track changes over time
          </p>
        </div>
      )}
    </div>
  );
}