import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Pill, Plus, Edit, Trash2, Clock, AlertTriangle } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export function MedicationManagement() {
  const [selectedPlan, setSelectedPlan] = useState<string>("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: carePlans = [], isLoading: plansLoading } = useQuery({
    queryKey: ["/api/care-plans"],
  });

  const { data: medications = [], isLoading: medicationsLoading } = useQuery({
    queryKey: ["/api/care-plans", selectedPlan, "medications"],
    enabled: !!selectedPlan,
  });

  const deleteMedication = useMutation({
    mutationFn: (id: string) => apiRequest(`/api/medications/${id}`, { method: "DELETE" }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/care-plans", selectedPlan, "medications"] });
      toast({
        title: "Success",
        description: "Medication removed successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to remove medication",
        variant: "destructive",
      });
    },
  });

  const getFrequencyColor = (frequency: string) => {
    switch (frequency) {
      case "four_times_daily":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
      case "three_times_daily":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300";
      case "twice_daily":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
      case "once_daily":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      default:
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
    }
  };

  const formatFrequency = (frequency: string) => {
    return frequency.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
  };

  const isExpiring = (endDate: string) => {
    if (!endDate) return false;
    const end = new Date(endDate);
    const today = new Date();
    const daysUntilExpiry = Math.ceil((end.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
    return daysUntilExpiry <= 7 && daysUntilExpiry > 0;
  };

  const isExpired = (endDate: string) => {
    if (!endDate) return false;
    const end = new Date(endDate);
    const today = new Date();
    return end < today;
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
          <h2 className="text-2xl font-bold tracking-tight">Medication Management</h2>
          <p className="text-muted-foreground">
            Track medications, dosages, and schedules for care plans
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button disabled={!selectedPlan} data-testid="button-add-medication">
              <Plus className="h-4 w-4 mr-2" />
              Add Medication
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add New Medication</DialogTitle>
            </DialogHeader>
            <p className="text-muted-foreground">Medication form coming soon...</p>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Select Care Plan</CardTitle>
          <CardDescription>
            Choose a care plan to manage its medications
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
          {medicationsLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : (
            <div className="grid gap-4">
              {medications.map((medication: any) => (
                <Card key={medication.id} className="relative">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900 rounded-lg flex items-center justify-center">
                            <Pill className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                          </div>
                          <div>
                            <CardTitle className="text-lg" data-testid={`text-medication-name-${medication.id}`}>
                              {medication.name}
                            </CardTitle>
                            <div className="flex items-center space-x-2 mt-1">
                              <span className="text-sm font-medium">{medication.dosage}</span>
                              <Badge className={getFrequencyColor(medication.frequency)}>
                                {formatFrequency(medication.frequency)}
                              </Badge>
                              <Badge variant="outline">{medication.route}</Badge>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        {isExpired(medication.endDate) && (
                          <Badge variant="destructive">
                            <AlertTriangle className="h-3 w-3 mr-1" />
                            Expired
                          </Badge>
                        )}
                        {isExpiring(medication.endDate) && !isExpired(medication.endDate) && (
                          <Badge variant="outline" className="border-orange-500 text-orange-700">
                            <Clock className="h-3 w-3 mr-1" />
                            Expiring Soon
                          </Badge>
                        )}
                        <Button variant="ghost" size="sm" data-testid={`button-edit-medication-${medication.id}`}>
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm"
                          onClick={() => deleteMedication.mutate(medication.id)}
                          data-testid={`button-delete-medication-${medication.id}`}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      {medication.instructions && (
                        <div className="p-3 bg-muted rounded-lg">
                          <h4 className="font-medium text-sm mb-2">Special Instructions</h4>
                          <p className="text-sm text-muted-foreground">{medication.instructions}</p>
                        </div>
                      )}
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-medium text-muted-foreground">Start Date:</span>
                          <p>{new Date(medication.startDate).toLocaleDateString()}</p>
                        </div>
                        {medication.endDate && (
                          <div>
                            <span className="font-medium text-muted-foreground">End Date:</span>
                            <p className={isExpired(medication.endDate) ? "text-red-600" : ""}>
                              {new Date(medication.endDate).toLocaleDateString()}
                            </p>
                          </div>
                        )}
                        <div>
                          <span className="font-medium text-muted-foreground">Route:</span>
                          <p className="capitalize">{medication.route}</p>
                        </div>
                        <div>
                          <span className="font-medium text-muted-foreground">Status:</span>
                          <p className={medication.isActive ? "text-green-600" : "text-red-600"}>
                            {medication.isActive ? "Active" : "Inactive"}
                          </p>
                        </div>
                      </div>

                      {/* Medication Schedule Preview */}
                      <div className="p-3 border rounded-lg">
                        <h4 className="font-medium text-sm mb-3">Today's Schedule</h4>
                        <div className="grid grid-cols-2 gap-2 text-xs">
                          {medication.frequency === "once_daily" && (
                            <div className="flex items-center space-x-2">
                              <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                              <span>Morning - 9:00 AM</span>
                            </div>
                          )}
                          {medication.frequency === "twice_daily" && (
                            <>
                              <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                <span>Morning - 9:00 AM</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                <span>Evening - 9:00 PM</span>
                              </div>
                            </>
                          )}
                          {medication.frequency === "three_times_daily" && (
                            <>
                              <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                <span>Morning - 8:00 AM</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                <span>Afternoon - 2:00 PM</span>
                              </div>
                              <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                <span>Evening - 8:00 PM</span>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              
              {medications.length === 0 && (
                <div className="text-center py-8">
                  <Pill className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No medications found</h3>
                  <p className="text-muted-foreground mb-4">
                    This care plan doesn't have any medications defined yet
                  </p>
                  <Button onClick={() => setIsCreateDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Add Medication
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {!selectedPlan && (
        <div className="text-center py-12">
          <Pill className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Select a care plan</h3>
          <p className="text-muted-foreground">
            Choose a care plan above to view and manage its medications
          </p>
        </div>
      )}
    </div>
  );
}