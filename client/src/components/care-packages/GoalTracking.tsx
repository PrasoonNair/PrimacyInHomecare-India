import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Loader2, Target, CheckCircle, Clock, AlertCircle, TrendingUp, Edit } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

export function GoalTracking() {
  const [selectedPlan, setSelectedPlan] = useState<string>("");
  const [progressUpdate, setProgressUpdate] = useState({ goalId: "", progress: 0, notes: "" });
  const [isProgressDialogOpen, setIsProgressDialogOpen] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: carePlans = [], isLoading: plansLoading } = useQuery({
    queryKey: ["/api/care-plans"],
  });

  const { data: goals = [], isLoading: goalsLoading } = useQuery({
    queryKey: ["/api/care-plans", selectedPlan, "goals"],
    enabled: !!selectedPlan,
  });

  const updateProgressMutation = useMutation({
    mutationFn: ({ goalId, progress, notes }: { goalId: string; progress: number; notes: string }) =>
      apiRequest(`/api/care-plan-goals/${goalId}/progress`, {
        method: "PUT",
        body: { progressPercentage: progress, notes },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/care-plans", selectedPlan, "goals"] });
      setIsProgressDialogOpen(false);
      setProgressUpdate({ goalId: "", progress: 0, notes: "" });
      toast({
        title: "Success",
        description: "Goal progress updated successfully",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update goal progress",
        variant: "destructive",
      });
    },
  });

  const markAchievedMutation = useMutation({
    mutationFn: ({ goalId, notes }: { goalId: string; notes?: string }) =>
      apiRequest(`/api/care-plan-goals/${goalId}/achieve`, {
        method: "PUT",
        body: { notes },
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/care-plans", selectedPlan, "goals"] });
      toast({
        title: "Success",
        description: "Goal marked as achieved",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to mark goal as achieved",
        variant: "destructive",
      });
    },
  });

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
      case "high":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300";
      case "medium":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
      case "low":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-800 dark:text-gray-300";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "achieved":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "in_progress":
        return <Clock className="h-4 w-4 text-blue-600" />;
      case "pending":
        return <AlertCircle className="h-4 w-4 text-yellow-600" />;
      case "overdue":
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Target className="h-4 w-4 text-gray-600" />;
    }
  };

  const openProgressDialog = (goalId: string, currentProgress: number) => {
    setProgressUpdate({ goalId, progress: currentProgress, notes: "" });
    setIsProgressDialogOpen(true);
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
          <h2 className="text-2xl font-bold tracking-tight">Goal Tracking</h2>
          <p className="text-muted-foreground">
            Monitor progress and achievements for care plan goals
          </p>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Select Care Plan</CardTitle>
          <CardDescription>
            Choose a care plan to track its goals and milestones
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
          {goalsLoading ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="h-6 w-6 animate-spin" />
            </div>
          ) : (
            <div className="grid gap-4">
              {goals.map((goal: any) => (
                <Card key={goal.id} className="relative">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(goal.status)}
                          <CardTitle className="text-lg" data-testid={`text-goal-title-${goal.id}`}>
                            {goal.title}
                          </CardTitle>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Badge className={getPriorityColor(goal.priority)}>
                            {goal.priority}
                          </Badge>
                          <Badge variant="outline">{goal.category}</Badge>
                          <span className="text-sm text-muted-foreground">
                            Target: {new Date(goal.targetDate).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => openProgressDialog(goal.id, goal.progressPercentage || 0)}
                          data-testid={`button-update-progress-${goal.id}`}
                        >
                          <Edit className="h-4 w-4 mr-2" />
                          Update Progress
                        </Button>
                        {goal.status !== "achieved" && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => markAchievedMutation.mutate({ goalId: goal.id })}
                            data-testid={`button-mark-achieved-${goal.id}`}
                          >
                            <CheckCircle className="h-4 w-4 mr-2" />
                            Mark Achieved
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <p className="text-muted-foreground">{goal.description}</p>
                      
                      <div className="space-y-2">
                        <div className="flex items-center justify-between text-sm">
                          <span>Progress</span>
                          <span className="font-medium">{goal.progressPercentage || 0}%</span>
                        </div>
                        <Progress 
                          value={goal.progressPercentage || 0} 
                          className="w-full"
                          data-testid={`progress-${goal.id}`}
                        />
                      </div>

                      {goal.notes && (
                        <div className="p-3 bg-muted rounded-lg">
                          <div className="flex items-center space-x-2 mb-2">
                            <TrendingUp className="h-4 w-4 text-muted-foreground" />
                            <span className="text-sm font-medium">Latest Notes</span>
                          </div>
                          <p className="text-sm text-muted-foreground">{goal.notes}</p>
                        </div>
                      )}

                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>Created: {new Date(goal.createdAt).toLocaleDateString()}</span>
                        {goal.achievedAt && (
                          <span>Achieved: {new Date(goal.achievedAt).toLocaleDateString()}</span>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
              
              {goals.length === 0 && (
                <div className="text-center py-8">
                  <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No goals found</h3>
                  <p className="text-muted-foreground">
                    This care plan doesn't have any goals defined yet
                  </p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {!selectedPlan && (
        <div className="text-center py-12">
          <Target className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <h3 className="text-lg font-semibold mb-2">Select a care plan</h3>
          <p className="text-muted-foreground">
            Choose a care plan above to track its goals and monitor progress
          </p>
        </div>
      )}

      {/* Progress Update Dialog */}
      <Dialog open={isProgressDialogOpen} onOpenChange={setIsProgressDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Update Goal Progress</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="progress">Progress Percentage</Label>
              <Input
                id="progress"
                type="number"
                min="0"
                max="100"
                value={progressUpdate.progress}
                onChange={(e) => setProgressUpdate(prev => ({ ...prev, progress: parseInt(e.target.value) || 0 }))}
                data-testid="input-progress-percentage"
              />
            </div>
            <div>
              <Label htmlFor="notes">Progress Notes</Label>
              <Textarea
                id="notes"
                placeholder="Add any notes about the progress made..."
                value={progressUpdate.notes}
                onChange={(e) => setProgressUpdate(prev => ({ ...prev, notes: e.target.value }))}
                data-testid="textarea-progress-notes"
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button
                variant="outline"
                onClick={() => setIsProgressDialogOpen(false)}
                data-testid="button-cancel-progress"
              >
                Cancel
              </Button>
              <Button
                onClick={() => updateProgressMutation.mutate(progressUpdate)}
                disabled={updateProgressMutation.isPending}
                data-testid="button-save-progress"
              >
                {updateProgressMutation.isPending ? "Saving..." : "Save Progress"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}