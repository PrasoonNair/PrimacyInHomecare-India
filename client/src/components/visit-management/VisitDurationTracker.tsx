import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format, differenceInMinutes } from "date-fns";
import { ClockIcon, TrendingUpIcon, TargetIcon, AlertTriangleIcon, BarChart3Icon } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface Visit {
  id: string;
  clientId: string;
  caregiverId: string;
  scheduledDate: string;
  scheduledTime: string;
  duration: number;
  plannedDuration: number;
  actualDuration?: number;
  checkInTime?: string;
  checkOutTime?: string;
  status: string;
}

interface DurationAnalytics {
  averagePlannedDuration: number;
  averageActualDuration: number;
  durationVariance: number;
  overtimePercentage: number;
  undertimePercentage: number;
  onTimePercentage: number;
}

export function VisitDurationTracker() {
  const [selectedTimeframe, setSelectedTimeframe] = useState("week");
  const [selectedCaregiver, setSelectedCaregiver] = useState("all");

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch visits with duration data
  const { data: visits = [], isLoading } = useQuery({
    queryKey: ["/api/visits", { timeframe: selectedTimeframe, caregiver: selectedCaregiver }],
  });

  // Fetch caregivers for filtering
  const { data: caregivers = [] } = useQuery({
    queryKey: ["/api/users", { role: "care_team_member" }],
  });

  // Update visit duration mutation
  const updateDurationMutation = useMutation({
    mutationFn: async ({ visitId, actualDuration }: { visitId: string; actualDuration: number }) => {
      return await apiRequest(`/api/visits/${visitId}/duration`, "PATCH", { actualDuration });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/visits"] });
      toast({
        title: "Duration Updated",
        description: "Visit duration has been updated successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to update duration",
        variant: "destructive",
      });
    },
  });

  const calculateDuration = (checkInTime: string, checkOutTime: string): number => {
    return differenceInMinutes(new Date(checkOutTime), new Date(checkInTime));
  };

  const getDurationVariance = (planned: number, actual: number): number => {
    return ((actual - planned) / planned) * 100;
  };

  const getDurationStatus = (planned: number, actual: number) => {
    const variance = getDurationVariance(planned, actual);
    if (Math.abs(variance) <= 10) return { status: "on-time", color: "bg-green-100 text-green-800" };
    if (variance > 10) return { status: "overtime", color: "bg-red-100 text-red-800" };
    return { status: "undertime", color: "bg-yellow-100 text-yellow-800" };
  };

  const calculateAnalytics = (visitData: Visit[]): DurationAnalytics => {
    const completedVisits = visitData.filter(v => v.status === "completed" && v.actualDuration);
    
    if (completedVisits.length === 0) {
      return {
        averagePlannedDuration: 0,
        averageActualDuration: 0,
        durationVariance: 0,
        overtimePercentage: 0,
        undertimePercentage: 0,
        onTimePercentage: 0,
      };
    }

    const totalPlanned = completedVisits.reduce((sum, v) => sum + v.plannedDuration, 0);
    const totalActual = completedVisits.reduce((sum, v) => sum + (v.actualDuration || 0), 0);
    
    const averagePlannedDuration = totalPlanned / completedVisits.length;
    const averageActualDuration = totalActual / completedVisits.length;
    const durationVariance = ((averageActualDuration - averagePlannedDuration) / averagePlannedDuration) * 100;

    let overtimeCount = 0;
    let undertimeCount = 0;
    let onTimeCount = 0;

    completedVisits.forEach(visit => {
      const variance = getDurationVariance(visit.plannedDuration, visit.actualDuration || 0);
      if (Math.abs(variance) <= 10) onTimeCount++;
      else if (variance > 10) overtimeCount++;
      else undertimeCount++;
    });

    return {
      averagePlannedDuration,
      averageActualDuration,
      durationVariance,
      overtimePercentage: (overtimeCount / completedVisits.length) * 100,
      undertimePercentage: (undertimeCount / completedVisits.length) * 100,
      onTimePercentage: (onTimeCount / completedVisits.length) * 100,
    };
  };

  const analytics = calculateAnalytics(visits as Visit[]);

  return (
    <div className="space-y-6" data-testid="visit-duration-tracker">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight" data-testid="duration-title">
            Visit Duration Tracking
          </h2>
          <p className="text-muted-foreground" data-testid="duration-description">
            Monitor and analyze visit durations with planned vs actual time tracking
          </p>
        </div>
        
        <div className="flex gap-2">
          <Select value={selectedTimeframe} onValueChange={setSelectedTimeframe} data-testid="select-timeframe">
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="week">This Week</SelectItem>
              <SelectItem value="month">This Month</SelectItem>
              <SelectItem value="quarter">This Quarter</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={selectedCaregiver} onValueChange={setSelectedCaregiver} data-testid="select-caregiver">
            <SelectTrigger className="w-40">
              <SelectValue placeholder="All Caregivers" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Caregivers</SelectItem>
              {(caregivers as any[]).map((caregiver: any) => (
                <SelectItem key={caregiver.id} value={caregiver.id}>
                  {caregiver.firstName} {caregiver.lastName}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Analytics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card data-testid="analytics-avg-planned">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Planned Duration</CardTitle>
            <TargetIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="avg-planned-value">
              {Math.round(analytics.averagePlannedDuration)} min
            </div>
            <p className="text-xs text-muted-foreground">Target time per visit</p>
          </CardContent>
        </Card>

        <Card data-testid="analytics-avg-actual">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg Actual Duration</CardTitle>
            <ClockIcon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="avg-actual-value">
              {Math.round(analytics.averageActualDuration)} min
            </div>
            <p className="text-xs text-muted-foreground">Actual time spent</p>
          </CardContent>
        </Card>

        <Card data-testid="analytics-variance">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Duration Variance</CardTitle>
            <TrendingUpIcon className={`h-4 w-4 ${analytics.durationVariance > 0 ? 'text-red-500' : 'text-green-500'}`} />
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${analytics.durationVariance > 0 ? 'text-red-600' : 'text-green-600'}`} data-testid="variance-value">
              {analytics.durationVariance > 0 ? '+' : ''}{Math.round(analytics.durationVariance)}%
            </div>
            <p className="text-xs text-muted-foreground">
              {analytics.durationVariance > 0 ? 'Over planned time' : 'Under planned time'}
            </p>
          </CardContent>
        </Card>

        <Card data-testid="analytics-on-time">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">On-Time Rate</CardTitle>
            <BarChart3Icon className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600" data-testid="on-time-rate">
              {Math.round(analytics.onTimePercentage)}%
            </div>
            <p className="text-xs text-muted-foreground">Within ±10% of planned</p>
          </CardContent>
        </Card>
      </div>

      {/* Duration Distribution */}
      <Card data-testid="duration-distribution-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3Icon className="h-5 w-5" />
            Duration Distribution
          </CardTitle>
          <CardDescription>Breakdown of visit timing performance</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>On Time (±10%)</span>
                <span className="font-medium">{Math.round(analytics.onTimePercentage)}%</span>
              </div>
              <Progress value={analytics.onTimePercentage} className="h-2" data-testid="progress-on-time" />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Overtime (&gt;10%)</span>
                <span className="font-medium text-red-600">{Math.round(analytics.overtimePercentage)}%</span>
              </div>
              <Progress value={analytics.overtimePercentage} className="h-2 bg-red-100" data-testid="progress-overtime" />
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Undertime (&lt;-10%)</span>
                <span className="font-medium text-yellow-600">{Math.round(analytics.undertimePercentage)}%</span>
              </div>
              <Progress value={analytics.undertimePercentage} className="h-2 bg-yellow-100" data-testid="progress-undertime" />
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="individual" data-testid="duration-tabs">
        <TabsList>
          <TabsTrigger value="individual" data-testid="tab-individual">Individual Visits</TabsTrigger>
          <TabsTrigger value="trends" data-testid="tab-trends">Trends & Patterns</TabsTrigger>
        </TabsList>

        <TabsContent value="individual" className="space-y-4" data-testid="content-individual">
          <Card data-testid="individual-visits-card">
            <CardHeader>
              <CardTitle>Visit Duration Details</CardTitle>
              <CardDescription>
                {(visits as Visit[]).length} visit(s) in selected timeframe
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="text-center py-8" data-testid="loading-visits">
                  Loading visit data...
                </div>
              ) : (visits as Visit[]).length === 0 ? (
                <div className="text-center py-8 text-muted-foreground" data-testid="no-visits">
                  No visits found for the selected timeframe
                </div>
              ) : (
                <div className="space-y-4" data-testid="visits-list">
                  {(visits as Visit[]).map((visit: Visit) => {
                    const actualDuration = visit.actualDuration || 
                      (visit.checkInTime && visit.checkOutTime ? 
                        calculateDuration(visit.checkInTime, visit.checkOutTime) : null);
                    
                    const durationStatus = actualDuration ? 
                      getDurationStatus(visit.plannedDuration, actualDuration) : null;

                    return (
                      <Card key={visit.id} className="border-l-4 border-l-blue-500" data-testid={`visit-card-${visit.id}`}>
                        <CardContent className="pt-4">
                          <div className="flex items-start justify-between">
                            <div className="space-y-2 flex-1">
                              <div className="flex items-center gap-2">
                                <Badge variant="outline" data-testid={`status-${visit.id}`}>
                                  {visit.status}
                                </Badge>
                                {durationStatus && (
                                  <Badge className={durationStatus.color} data-testid={`duration-status-${visit.id}`}>
                                    {durationStatus.status}
                                  </Badge>
                                )}
                              </div>

                              <div className="grid grid-cols-2 gap-4 text-sm">
                                <div data-testid={`date-time-${visit.id}`}>
                                  <strong>Date & Time:</strong><br />
                                  {format(new Date(visit.scheduledDate), "PPP")} at {visit.scheduledTime}
                                </div>
                                <div data-testid={`client-${visit.id}`}>
                                  <strong>Client:</strong><br />
                                  {visit.clientId}
                                </div>
                                <div data-testid={`planned-duration-${visit.id}`}>
                                  <strong>Planned Duration:</strong><br />
                                  {visit.plannedDuration} minutes
                                </div>
                                <div data-testid={`actual-duration-${visit.id}`}>
                                  <strong>Actual Duration:</strong><br />
                                  {actualDuration ? `${actualDuration} minutes` : "Not completed"}
                                </div>
                              </div>

                              {actualDuration && (
                                <div className="mt-3" data-testid={`duration-comparison-${visit.id}`}>
                                  <div className="flex justify-between text-sm mb-1">
                                    <span>Duration Progress</span>
                                    <span>
                                      {actualDuration} / {visit.plannedDuration} min
                                      {actualDuration !== visit.plannedDuration && (
                                        <span className={`ml-1 ${actualDuration > visit.plannedDuration ? 'text-red-600' : 'text-green-600'}`}>
                                          ({actualDuration > visit.plannedDuration ? '+' : ''}{actualDuration - visit.plannedDuration})
                                        </span>
                                      )}
                                    </span>
                                  </div>
                                  <Progress 
                                    value={Math.min((actualDuration / visit.plannedDuration) * 100, 100)} 
                                    className="h-2"
                                    data-testid={`progress-${visit.id}`}
                                  />
                                  {actualDuration > visit.plannedDuration && (
                                    <div className="text-xs text-red-600 mt-1">
                                      Overtime: {Math.round(getDurationVariance(visit.plannedDuration, actualDuration))}%
                                    </div>
                                  )}
                                </div>
                              )}

                              {visit.checkInTime && visit.checkOutTime && (
                                <div className="text-xs text-muted-foreground" data-testid={`check-times-${visit.id}`}>
                                  Check-in: {format(new Date(visit.checkInTime), "HH:mm")} | 
                                  Check-out: {format(new Date(visit.checkOutTime), "HH:mm")}
                                </div>
                              )}
                            </div>

                            {visit.status === "completed" && actualDuration && actualDuration !== visit.plannedDuration && (
                              <div className="ml-4">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => updateDurationMutation.mutate({
                                    visitId: visit.id,
                                    actualDuration: actualDuration
                                  })}
                                  disabled={updateDurationMutation.isPending}
                                  data-testid={`button-update-duration-${visit.id}`}
                                >
                                  Update Duration
                                </Button>
                              </div>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4" data-testid="content-trends">
          <Card data-testid="trends-analysis-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUpIcon className="h-5 w-5" />
                Duration Trends & Recommendations
              </CardTitle>
              <CardDescription>Analysis and optimization suggestions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Key Insights */}
                <div className="space-y-3" data-testid="key-insights">
                  <h4 className="font-medium">Key Insights</h4>
                  
                  {analytics.durationVariance > 15 && (
                    <div className="flex items-start gap-2 p-3 bg-red-50 rounded-lg border border-red-200">
                      <AlertTriangleIcon className="h-4 w-4 text-red-600 mt-0.5" />
                      <div className="text-sm">
                        <p className="font-medium text-red-800">High Duration Variance</p>
                        <p className="text-red-600">
                          Visits are taking {Math.round(analytics.durationVariance)}% longer than planned on average.
                          Consider reviewing visit planning and task allocation.
                        </p>
                      </div>
                    </div>
                  )}

                  {analytics.onTimePercentage > 80 && (
                    <div className="flex items-start gap-2 p-3 bg-green-50 rounded-lg border border-green-200">
                      <TargetIcon className="h-4 w-4 text-green-600 mt-0.5" />
                      <div className="text-sm">
                        <p className="font-medium text-green-800">Excellent Time Management</p>
                        <p className="text-green-600">
                          {Math.round(analytics.onTimePercentage)}% of visits are completed within the planned timeframe.
                          Keep up the good work!
                        </p>
                      </div>
                    </div>
                  )}

                  {analytics.overtimePercentage > 30 && (
                    <div className="flex items-start gap-2 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                      <ClockIcon className="h-4 w-4 text-yellow-600 mt-0.5" />
                      <div className="text-sm">
                        <p className="font-medium text-yellow-800">Frequent Overtime</p>
                        <p className="text-yellow-600">
                          {Math.round(analytics.overtimePercentage)}% of visits exceed planned duration.
                          Consider adjusting time allocations or reviewing visit complexity.
                        </p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Recommendations */}
                <div className="space-y-3" data-testid="recommendations">
                  <h4 className="font-medium">Optimization Recommendations</h4>
                  <div className="space-y-2 text-sm">
                    {analytics.durationVariance > 10 && (
                      <div className="p-2 bg-blue-50 rounded border-l-4 border-l-blue-500">
                        Consider implementing time tracking tools and regular duration reviews.
                      </div>
                    )}
                    {analytics.overtimePercentage > 20 && (
                      <div className="p-2 bg-orange-50 rounded border-l-4 border-l-orange-500">
                        Review frequently overtime visits to identify common patterns or additional needs.
                      </div>
                    )}
                    {analytics.undertimePercentage > 20 && (
                      <div className="p-2 bg-purple-50 rounded border-l-4 border-l-purple-500">
                        Investigate undertime visits to ensure all planned tasks are being completed.
                      </div>
                    )}
                    <div className="p-2 bg-gray-50 rounded border-l-4 border-l-gray-500">
                      Regular duration analysis helps optimize care planning and resource allocation.
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}