import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import RoleSpecificDashboard from "@/components/dashboard/role-specific-dashboard";
import ListViewNavigation from "@/components/dashboard/list-view-navigation";
import { CareWorkerAllocation } from "@/components/care-packages/CareWorkerAllocation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  Users, 
  Calendar, 
  TrendingUp, 
  MapPin, 
  Clock, 
  Star, 
  AlertTriangle,
  CheckCircle,
  BarChart3,
  Zap
} from "lucide-react";

export default function CareTeamManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTab, setSelectedTab] = useState("allocation");

  // Fetch care team members
  const { data: careTeam = [], isLoading: isLoadingTeam } = useQuery({
    queryKey: ["/api/users", { role: "care_team_member" }],
  });

  // Fetch allocation analytics
  const { data: analytics } = useQuery({
    queryKey: ["/api/allocation/analytics"],
  });

  // Fetch recommendations
  const { data: recommendations } = useQuery({
    queryKey: ["/api/allocation/recommendations"],
  });

  // Transform care team data for list view
  const listItems = careTeam.map((member: any) => ({
    id: member.id,
    title: `${member.firstName} ${member.lastName}`,
    subtitle: `${member.district} | ${member.skills?.join(', ') || 'General Care'}`,
    status: member.status,
    priority: member.workload > 80 ? 'high' : member.workload > 60 ? 'medium' : 'low',
    date: member.lastLogin,
    assignedTo: member.district,
    type: 'care_worker',
    actions: ['view', 'edit', 'schedule']
  }));

  const handleOptimizeAllocations = async () => {
    try {
      const result = await apiRequest('POST', '/api/allocation/optimize', {
        district: 'mumbai',
        date: new Date().toISOString().split('T')[0]
      });
      
      toast({
        title: "Optimization Complete",
        description: `Optimized ${result.optimizations?.shiftsOptimized} shifts, saved ${result.optimizations?.costReduction}`,
      });
      
      queryClient.invalidateQueries({ queryKey: ["/api/allocation/analytics"] });
    } catch (error) {
      toast({
        title: "Optimization Failed",
        description: "Unable to optimize current allocations",
        variant: "destructive",
      });
    }
  };

  return (
    <RoleSpecificDashboard
      role="implementor"
      title="Care Team Management"
      subtitle="Intelligent allocation and team optimization system"
      allowedRoles={['implementor', 'administrator', 'general_manager']}
    >
      <div className="space-y-6">
        {/* Quick Actions Bar */}
        <div className="flex flex-wrap gap-3">
          <Button onClick={handleOptimizeAllocations} data-testid="button-optimize-allocations">
            <Zap className="h-4 w-4 mr-2" />
            Optimize Allocations
          </Button>
          <Button variant="outline" data-testid="button-view-analytics">
            <BarChart3 className="h-4 w-4 mr-2" />
            View Analytics
          </Button>
          <Button variant="outline" data-testid="button-schedule-meeting">
            <Calendar className="h-4 w-4 mr-2" />
            Schedule Team Meeting
          </Button>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <Users className="h-5 w-5 text-blue-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900" data-testid="metric-active-workers">
                    {careTeam.filter((member: any) => member.status === 'active').length}
                  </div>
                  <div className="text-sm text-gray-500">Active Workers</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                  <TrendingUp className="h-5 w-5 text-green-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900" data-testid="metric-efficiency">
                    {analytics?.efficiency?.utilizationRate || '87%'}
                  </div>
                  <div className="text-sm text-gray-500">Utilization Rate</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Clock className="h-5 w-5 text-purple-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900" data-testid="metric-avg-time">
                    {analytics?.efficiency?.averageAllocationTime || '4.2min'}
                  </div>
                  <div className="text-sm text-gray-500">Avg Assignment</div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                  <Star className="h-5 w-5 text-orange-600" />
                </div>
                <div>
                  <div className="text-2xl font-bold text-gray-900" data-testid="metric-satisfaction">
                    {analytics?.efficiency?.clientSatisfaction || '4.6/5'}
                  </div>
                  <div className="text-sm text-gray-500">Client Rating</div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* AI Recommendations */}
        {recommendations?.recommendations && recommendations.recommendations.length > 0 && (
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                AI Recommendations
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recommendations.recommendations.map((rec: any, index: number) => (
                  <div key={index} className="flex items-start gap-3 p-3 border rounded-lg">
                    <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                      rec.priority === 'high' ? 'bg-red-100' : 
                      rec.priority === 'medium' ? 'bg-yellow-100' : 'bg-blue-100'
                    }`}>
                      {rec.priority === 'high' ? 
                        <AlertTriangle className="h-4 w-4 text-red-600" /> :
                        <CheckCircle className="h-4 w-4 text-blue-600" />
                      }
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="font-medium text-gray-900">{rec.title}</h4>
                        <Badge variant={rec.priority === 'high' ? 'destructive' : 'secondary'}>
                          {rec.priority}
                        </Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">{rec.description}</p>
                      <Button size="sm" variant="outline" data-testid={`button-action-${index}`}>
                        {rec.action}
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {/* Main Content Tabs */}
        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="allocation" data-testid="tab-allocation">
              Smart Allocation
            </TabsTrigger>
            <TabsTrigger value="team" data-testid="tab-team">
              Team Overview
            </TabsTrigger>
            <TabsTrigger value="analytics" data-testid="tab-analytics">
              Performance Analytics
            </TabsTrigger>
          </TabsList>

          <TabsContent value="allocation" className="space-y-4">
            <CareWorkerAllocation />
          </TabsContent>

          <TabsContent value="team" className="space-y-4">
            <ListViewNavigation
              title="Care Team Members"
              description="Manage and optimize your care team assignments"
              items={listItems}
              isLoading={isLoadingTeam}
              searchPlaceholder="Search care workers..."
              onItemClick={(item) => {
                // Handle care worker selection
                console.log('Selected care worker:', item);
              }}
              onCreateNew={() => {
                // Handle new care worker creation
                console.log('Create new care worker');
              }}
              filterConfig={{
                status: ['active', 'inactive', 'on_leave'],
                district: ['mumbai', 'delhi', 'bangalore', 'pune'],
                specialization: ['nursing', 'physiotherapy', 'companion', 'specialized']
              }}
            />
          </TabsContent>

          <TabsContent value="analytics" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Performance Metrics */}
              <Card>
                <CardHeader>
                  <CardTitle>Performance Metrics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Shifts Completed</span>
                      <div className="flex items-center gap-2">
                        <div className="text-lg font-semibold">
                          {analytics?.performance?.shiftsCompleted || 148}
                        </div>
                        <Badge className="bg-green-100 text-green-800">
                          {analytics?.performance?.completionRate || '94.9%'}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Average Response Time</span>
                      <div className="text-lg font-semibold">
                        {analytics?.performance?.averageResponse || '12 minutes'}
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Client Satisfaction</span>
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        <span className="text-lg font-semibold">
                          {analytics?.efficiency?.clientSatisfaction || '4.6/5'}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Cost Analytics */}
              <Card>
                <CardHeader>
                  <CardTitle>Cost Analytics</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Average Cost per Shift</span>
                      <div className="text-lg font-semibold">
                        {analytics?.costs?.averageCostPerShift || '₹850'}
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Travel Cost Savings</span>
                      <div className="flex items-center gap-2">
                        <div className="text-lg font-semibold text-green-600">
                          {analytics?.costs?.travelCostSavings || '₹12,500'}
                        </div>
                        <Badge className="bg-green-100 text-green-800">
                          22% reduction
                        </Badge>
                      </div>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Total Monthly Savings</span>
                      <div className="text-lg font-semibold text-green-600">
                        {analytics?.costs?.totalSavings || '₹45,200'}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Efficiency Trends */}
              <Card className="md:col-span-2">
                <CardHeader>
                  <CardTitle>Efficiency Trends</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-600">
                        {analytics?.trends?.demandGrowth || '+15%'}
                      </div>
                      <div className="text-sm text-gray-500">Demand Growth</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-600">
                        {analytics?.trends?.efficiencyImprovement || '+28%'}
                      </div>
                      <div className="text-sm text-gray-500">Efficiency Gain</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-purple-600">
                        {analytics?.trends?.costReduction || '-22%'}
                      </div>
                      <div className="text-sm text-gray-500">Cost Reduction</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </RoleSpecificDashboard>
  );
}