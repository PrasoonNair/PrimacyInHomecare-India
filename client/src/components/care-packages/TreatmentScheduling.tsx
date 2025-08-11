import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Loader2, Calendar, Clock, User, Plus } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

export function TreatmentScheduling() {
  const [selectedPlan, setSelectedPlan] = useState<string>("");
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);

  const { data: carePlans = [], isLoading: plansLoading } = useQuery({
    queryKey: ["/api/care-plans"],
  });

  const { data: schedules = [], isLoading: schedulesLoading } = useQuery({
    queryKey: ["/api/care-plans", selectedPlan, "schedules"],
    enabled: !!selectedPlan,
  });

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
          <h2 className="text-2xl font-bold tracking-tight">Treatment Scheduling</h2>
          <p className="text-muted-foreground">
            Manage treatment schedules and appointments
          </p>
        </div>
        <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button disabled={!selectedPlan} data-testid="button-create-schedule">
              <Plus className="h-4 w-4 mr-2" />
              Create Schedule
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Treatment Schedule</DialogTitle>
            </DialogHeader>
            <p className="text-muted-foreground">Schedule creation form coming soon...</p>
          </DialogContent>
        </Dialog>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Select Care Plan</CardTitle>
          <CardDescription>
            Choose a care plan to manage its treatment schedules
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
          {schedulesLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : (
            <div className="grid gap-4">
              {schedules.map((schedule: any) => (
                <Card key={schedule.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-lg">{schedule.treatmentType}</CardTitle>
                      <Badge variant="outline">{schedule.frequency}</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <p className="text-muted-foreground">{schedule.instructions}</p>
                      
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div className="flex items-center space-x-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span>Duration: {schedule.duration} minutes</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Clock className="h-4 w-4 text-muted-foreground" />
                          <span>Start: {new Date(schedule.startDate).toLocaleDateString()}</span>
                        </div>
                        {schedule.assignedTo && (
                          <div className="flex items-center space-x-2">
                            <User className="h-4 w-4 text-muted-foreground" />
                            <span>Assigned to: {schedule.assignedTo}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              
              {schedules.length === 0 && (
                <div className="text-center py-8">
                  <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No schedules found</h3>
                  <p className="text-muted-foreground mb-4">
                    This care plan doesn't have any treatment schedules yet
                  </p>
                  <Button onClick={() => setIsCreateDialogOpen(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Schedule
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {!selectedPlan && (
        <div className="text-center py-12">
          <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Select a care plan</h3>
          <p className="text-muted-foreground">
            Choose a care plan above to view and manage treatment schedules
          </p>
        </div>
      )}
    </div>
  );
}