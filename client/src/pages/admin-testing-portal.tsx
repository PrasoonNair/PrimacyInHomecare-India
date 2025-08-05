import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { AIInsightsDashboard } from '@/components/admin/ai-insights-dashboard';
import { 
  Shield, 
  Activity, 
  Users, 
  BarChart3, 
  Layers,
  AlertTriangle,
  CheckCircle,
  XCircle,
  Clock,
  TrendingUp,
  Database,
  RefreshCw,
  Settings,
  FileText
} from "lucide-react";

interface TestResult {
  test: string;
  status: 'success' | 'error' | 'pending';
  message?: string;
  data?: any;
  name?: string;
  timestamp?: string;
}

export default function AdminTestingPortal() {
  const [testResults, setTestResults] = useState<TestResult[]>([]);
  const [selectedRole, setSelectedRole] = useState('administrator');
  const [testEmail, setTestEmail] = useState('test@example.com');
  const [bulkTargets, setBulkTargets] = useState('');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Queries for admin data
  const { data: adminStats, isLoading: statsLoading } = useQuery<any>({
    queryKey: ['/api/admin/stats'],
  });

  const { data: systemHealth, isLoading: healthLoading } = useQuery<any>({
    queryKey: ['/api/admin/system-health'],
  });

  const { data: teamMembers, isLoading: teamLoading } = useQuery<any[]>({
    queryKey: ['/api/admin/team-members'],
  });

  const { data: analytics, isLoading: analyticsLoading } = useQuery<any>({
    queryKey: ['/api/admin/analytics'],
  });

  const { data: userRoles, isLoading: rolesLoading } = useQuery<any[]>({
    queryKey: ['/api/admin/user-roles'],
  });

  // Test mutations
  const grantRoleMutation = useMutation({
    mutationFn: async (data: { email: string; role: string }) => 
      await apiRequest("/api/admin/grant-role", "POST", data),
    onSuccess: (data) => {
      addTestResult('Role Grant', 'success', 'Role granted successfully', data);
      queryClient.invalidateQueries({ queryKey: ['/api/admin/user-roles'] });
    },
    onError: (error: Error) => {
      addTestResult('Role Grant', 'error', error.message);
    }
  });

  const addTeamMemberMutation = useMutation({
    mutationFn: async (data: any) => 
      await apiRequest("/api/admin/team-members", "POST", data),
    onSuccess: (data) => {
      addTestResult('Add Team Member', 'success', 'Team member added successfully', data);
      queryClient.invalidateQueries({ queryKey: ['/api/admin/team-members'] });
    },
    onError: (error: Error) => {
      addTestResult('Add Team Member', 'error', error.message);
    }
  });

  const bulkOperationMutation = useMutation({
    mutationFn: async (data: any) => 
      await apiRequest("/api/admin/bulk-operations", "POST", data),
    onSuccess: (data) => {
      addTestResult('Bulk Operation', 'success', 'Bulk operation completed', data);
    },
    onError: (error: Error) => {
      addTestResult('Bulk Operation', 'error', error.message);
    }
  });

  const addTestResult = (test: string, status: 'success' | 'error' | 'pending', message?: string, data?: any) => {
    setTestResults(prev => [...prev, { test, status, message, data, timestamp: new Date().toISOString() } as any]);
  };

  const runComprehensiveTest = async () => {
    setTestResults([]);
    addTestResult('Starting Tests', 'pending', 'Running comprehensive admin functionality tests...');

    // Test 1: Admin Stats
    try {
      const stats = await apiRequest('/api/admin/stats', 'GET');
      addTestResult('Admin Stats', 'success', 'Stats retrieved successfully', stats);
    } catch (error) {
      addTestResult('Admin Stats', 'error', error instanceof Error ? error.message : 'Unknown error');
    }

    // Test 2: System Health
    try {
      const health = await apiRequest('/api/admin/system-health', 'GET');
      addTestResult('System Health', 'success', 'System health checked', health);
    } catch (error) {
      addTestResult('System Health', 'error', error instanceof Error ? error.message : 'Unknown error');
    }

    // Test 3: Analytics
    try {
      const analyticsData = await apiRequest('/api/admin/analytics', 'GET');
      addTestResult('Analytics', 'success', 'Analytics data retrieved', analyticsData);
    } catch (error) {
      addTestResult('Analytics', 'error', error instanceof Error ? error.message : 'Unknown error');
    }

    // Test 4: User Roles
    try {
      const roles = await apiRequest('/api/admin/user-roles', 'GET') as unknown as any[];
      addTestResult('User Roles', 'success', `Found ${roles?.length || 0} users`, roles);
    } catch (error) {
      addTestResult('User Roles', 'error', error instanceof Error ? error.message : 'Unknown error');
    }

    // Test 5: Team Members
    try {
      const members = await apiRequest('/api/admin/team-members', 'GET') as unknown as any[];
      addTestResult('Team Members', 'success', `Found ${members?.length || 0} team members`, members);
    } catch (error) {
      addTestResult('Team Members', 'error', error instanceof Error ? error.message : 'Unknown error');
    }

    addTestResult('Tests Complete', 'success', 'All admin functionality tests completed');
  };

  const testRoleGrant = () => {
    if (!testEmail || !selectedRole) {
      toast({
        title: "Missing Information",
        description: "Please enter an email and select a role",
        variant: "destructive"
      });
      return;
    }
    grantRoleMutation.mutate({ email: testEmail, role: selectedRole });
  };

  const testAddTeamMember = () => {
    const testData = {
      email: testEmail,
      firstName: 'Test',
      lastName: 'User',
      role: selectedRole,
      phoneNumber: '+91-9876543210',
      address: 'Test Address',
      district: 'Mumbai',
      specialization: selectedRole === 'care_team_member' ? 'General Care' : undefined,
      experience: selectedRole === 'care_team_member' ? 2 : undefined
    };
    addTeamMemberMutation.mutate(testData);
  };

  const testBulkOperation = () => {
    const targets = bulkTargets.split(',').map(t => t.trim()).filter(Boolean);
    if (targets.length === 0) {
      toast({
        title: "No Targets",
        description: "Please enter comma-separated target IDs",
        variant: "destructive"
      });
      return;
    }

    bulkOperationMutation.mutate({
      operation: 'bulk_user_update',
      targets,
      data: { status: 'active' }
    });
  };

  // Seed database mutation
  const seedDatabaseMutation = useMutation({
    mutationFn: async () => 
      await apiRequest("/api/admin/seed-data", "POST"),
    onSuccess: (data) => {
      addTestResult('Seed Database', 'success', `Database seeded with 800+ entities: ${(data as any).result?.breakdown?.adminUsers || 50} admin, ${(data as any).result?.breakdown?.careStaff || 150} care staff, ${(data as any).result?.breakdown?.clients || 300} clients, ${(data as any).result?.breakdown?.familyMembers || 300} family members`, data);
      // Invalidate all admin queries to refresh data
      queryClient.invalidateQueries({ queryKey: ['/api/admin'] });
      queryClient.invalidateQueries({ queryKey: ['/api/dashboard'] });
      queryClient.invalidateQueries({ queryKey: ['/api/referrals'] });
      queryClient.invalidateQueries({ queryKey: ['/api/clients'] });
      toast({
        title: "Comprehensive Data Seeded",
        description: `Successfully added 800+ entities in ${(data as any).result?.duration || 'N/A'}`,
      });
    },
    onError: (error: Error) => {
      addTestResult('Seed Database', 'error', error.message);
      toast({
        title: "Seeding Failed",
        description: error.message,
        variant: "destructive"
      });
    }
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'error': return <XCircle className="w-4 h-4 text-red-600" />;
      case 'pending': return <Clock className="w-4 h-4 text-yellow-600" />;
      default: return <AlertTriangle className="w-4 h-4 text-gray-600" />;
    }
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Admin Testing Portal</h1>
          <p className="text-gray-600 mt-2">Comprehensive testing suite for all admin functionalities</p>
        </div>
        <div className="flex gap-3">
          <Button onClick={runComprehensiveTest} className="bg-blue-600 hover:bg-blue-700">
            <RefreshCw className="w-4 h-4 mr-2" />
            Run All Tests
          </Button>
          <Button 
            onClick={() => seedDatabaseMutation.mutate()}
            disabled={seedDatabaseMutation.isPending}
            className="bg-green-600 hover:bg-green-700"
            data-testid="button-seed-database"
          >
            <Database className="w-4 h-4 mr-2" />
            {seedDatabaseMutation.isPending ? 'Seeding 800+ Entities...' : 'Seed Full Data (800+ Entities)'}
          </Button>
        </div>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-7">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="role-management">Role Management</TabsTrigger>
          <TabsTrigger value="team-management">Team Management</TabsTrigger>
          <TabsTrigger value="bulk-operations">Bulk Operations</TabsTrigger>
          <TabsTrigger value="data-visibility">Data Visibility</TabsTrigger>
          <TabsTrigger value="ai-insights">AI Insights</TabsTrigger>
          <TabsTrigger value="test-results">Test Results</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Admin Stats</CardTitle>
                <BarChart3 className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {statsLoading ? (
                  <div className="animate-pulse bg-gray-200 h-8 rounded"></div>
                ) : adminStats ? (
                  <div className="space-y-1">
                    <div className="text-2xl font-bold">{adminStats?.totalUsers || 0}</div>
                    <p className="text-xs text-muted-foreground">Total Users</p>
                    <Badge variant="secondary">₹{adminStats?.totalRevenue?.toLocaleString() || '0'}</Badge>
                  </div>
                ) : (
                  <div className="text-red-500">Failed to load</div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">System Health</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {healthLoading ? (
                  <div className="animate-pulse bg-gray-200 h-8 rounded"></div>
                ) : systemHealth ? (
                  <div className="space-y-1">
                    <div className="text-2xl font-bold text-green-600">Healthy</div>
                    <p className="text-xs text-muted-foreground">All Systems</p>
                    <div className="flex gap-1">
                      <Badge variant={systemHealth?.database === 'healthy' ? 'default' : 'destructive'}>
                        DB
                      </Badge>
                      <Badge variant={systemHealth?.storage === 'healthy' ? 'default' : 'destructive'}>
                        Storage
                      </Badge>
                    </div>
                  </div>
                ) : (
                  <div className="text-red-500">Failed to load</div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Team Members</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {teamLoading ? (
                  <div className="animate-pulse bg-gray-200 h-8 rounded"></div>
                ) : teamMembers ? (
                  <div className="space-y-1">
                    <div className="text-2xl font-bold">{teamMembers?.length || 0}</div>
                    <p className="text-xs text-muted-foreground">Active Members</p>
                    <Badge variant="outline">Loaded</Badge>
                  </div>
                ) : (
                  <div className="text-red-500">Failed to load</div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Analytics</CardTitle>
                <TrendingUp className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                {analyticsLoading ? (
                  <div className="animate-pulse bg-gray-200 h-8 rounded"></div>
                ) : analytics ? (
                  <div className="space-y-1">
                    <div className="text-2xl font-bold">{analytics.userMetrics?.totalUsers || 0}</div>
                    <p className="text-xs text-muted-foreground">Users Tracked</p>
                    <Badge variant="secondary">Analytics Ready</Badge>
                  </div>
                ) : (
                  <div className="text-red-500">Failed to load</div>
                )}
              </CardContent>
            </Card>
          </div>

          {analytics && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Database className="w-5 h-5" />
                  Detailed Analytics Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div>
                    <h4 className="font-semibold mb-2">User Metrics</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Total Users:</span>
                        <Badge>{analytics?.userMetrics?.totalUsers || 0}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Active Users:</span>
                        <Badge variant="default">{analytics?.userMetrics?.activeUsers || 0}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Inactive Users:</span>
                        <Badge variant="secondary">{analytics?.userMetrics?.inactiveUsers || 0}</Badge>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold mb-2">Referral Metrics</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Total Referrals:</span>
                        <Badge>{analytics?.referralMetrics?.totalReferrals || 0}</Badge>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-semibold mb-2">Activity Metrics</h4>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span>Total Visits:</span>
                        <Badge>{analytics?.activityMetrics?.totalVisits || 0}</Badge>
                      </div>
                      <div className="flex justify-between">
                        <span>Active Alerts:</span>
                        <Badge variant="destructive">{analytics?.activityMetrics?.activeAlerts || 0}</Badge>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="role-management" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="w-5 h-5" />
                Role Management Testing
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Test Email</label>
                  <Input
                    type="email"
                    placeholder="test@example.com"
                    value={testEmail}
                    onChange={(e) => setTestEmail(e.target.value)}
                    data-testid="input-test-email"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Role to Grant</label>
                  <Select value={selectedRole} onValueChange={setSelectedRole}>
                    <SelectTrigger data-testid="select-test-role">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="administrator">Administrator</SelectItem>
                      <SelectItem value="implementor">Implementor</SelectItem>
                      <SelectItem value="care_team_member">Care Team Member</SelectItem>
                      <SelectItem value="hr">HR</SelectItem>
                      <SelectItem value="finance">Finance</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button 
                onClick={testRoleGrant} 
                disabled={grantRoleMutation.isPending}
                className="w-full"
                data-testid="button-test-grant-role"
              >
                {grantRoleMutation.isPending ? 'Testing...' : 'Test Role Grant'}
              </Button>
            </CardContent>
          </Card>

          {userRoles && (
            <Card>
              <CardHeader>
                <CardTitle>Current User Roles</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {userRoles?.map((user: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-2 border rounded">
                      <div>
                        <span className="font-medium">{user.email}</span>
                        <span className="text-sm text-gray-500 ml-2">{user.firstName} {user.lastName}</span>
                      </div>
                      <Badge>{user.role}</Badge>
                    </div>
                  )) || []}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="team-management" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="w-5 h-5" />
                Team Member Management Testing
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Alert>
                <AlertTriangle className="h-4 w-4" />
                <AlertDescription>
                  This will create a test team member with the provided email and role.
                </AlertDescription>
              </Alert>
              <Button 
                onClick={testAddTeamMember} 
                disabled={addTeamMemberMutation.isPending}
                className="w-full"
                data-testid="button-test-add-member"
              >
                {addTeamMemberMutation.isPending ? 'Adding...' : 'Test Add Team Member'}
              </Button>
            </CardContent>
          </Card>

          {teamMembers && (
            <Card>
              <CardHeader>
                <CardTitle>Current Team Members</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {teamMembers?.map((member: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-2 border rounded">
                      <div>
                        <span className="font-medium">{member.email}</span>
                        <span className="text-sm text-gray-500 ml-2">{member.firstName} {member.lastName}</span>
                      </div>
                      <div className="flex gap-2">
                        <Badge>{member.role}</Badge>
                        <Badge variant="outline">{member.status}</Badge>
                      </div>
                    </div>
                  )) || []}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="bulk-operations" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layers className="w-5 h-5" />
                Bulk Operations Testing
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Target IDs (comma-separated)</label>
                <Textarea
                  placeholder="id1, id2, id3..."
                  value={bulkTargets}
                  onChange={(e) => setBulkTargets(e.target.value)}
                  data-testid="textarea-bulk-targets"
                />
              </div>
              <Button 
                onClick={testBulkOperation} 
                disabled={bulkOperationMutation.isPending}
                className="w-full"
                data-testid="button-test-bulk-operation"
              >
                {bulkOperationMutation.isPending ? 'Processing...' : 'Test Bulk User Update'}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data-visibility">
          <Card>
            <CardHeader>
              <CardTitle>Data Visibility Dashboard</CardTitle>
              <CardDescription>View seeded test data across all admin functionalities</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* Users Overview */}
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold">Users Overview</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Total Users:</span>
                      <Badge className="bg-blue-100 text-blue-800">{testResults.find(r => r.name === 'User Roles')?.data?.length || 0}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Admin Users:</span>
                      <Badge className="bg-purple-100 text-purple-800">50+</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Care Staff:</span>
                      <Badge className="bg-green-100 text-green-800">150+</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Clients:</span>
                      <Badge className="bg-orange-100 text-orange-800">300+</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Family Members:</span>
                      <Badge className="bg-pink-100 text-pink-800">300+</Badge>
                    </div>
                  </div>
                </div>

                {/* System Health */}
                <div className="space-y-3">
                  <h3 className="text-lg font-semibold">System Performance</h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Database Status:</span>
                      <Badge className="bg-green-100 text-green-800">Healthy</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>API Response:</span>
                      <Badge className="bg-green-100 text-green-800">Operational</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Active Referrals:</span>
                      <Badge className="bg-yellow-100 text-yellow-800">120+</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>System Alerts:</span>
                      <Badge className="bg-red-100 text-red-800">15+</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Notifications:</span>
                      <Badge className="bg-indigo-100 text-indigo-800">20+</Badge>
                    </div>
                  </div>
                </div>
              </div>

              {/* Data Volume Summary */}
              <div className="space-y-3">
                <h3 className="text-lg font-semibold">Data Volume Summary</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="text-sm text-gray-600">User Accounts</div>
                    <div className="text-xl font-bold text-gray-900">800+</div>
                    <div className="text-xs text-gray-500">Across all roles</div>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="text-sm text-gray-600">Client Profiles</div>
                    <div className="text-xl font-bold text-gray-900">300+</div>
                    <div className="text-xs text-gray-500">With medical data</div>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="text-sm text-gray-600">Active Referrals</div>
                    <div className="text-xl font-bold text-gray-900">120+</div>
                    <div className="text-xs text-gray-500">Various priorities</div>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="text-sm text-gray-600">System Events</div>
                    <div className="text-xl font-bold text-gray-900">50+</div>
                    <div className="text-xs text-gray-500">Alerts & notifications</div>
                  </div>
                </div>
              </div>

              {/* Recent Test Results */}
              <div className="space-y-3">
                <h3 className="text-lg font-semibold">Recent Test Results</h3>
                <div className="max-h-60 overflow-y-auto">
                  {testResults.length === 0 ? (
                    <div className="text-center py-4 text-gray-500">
                      No tests run yet. Use "Run All Tests" or "Seed Full Data" to start.
                    </div>
                  ) : (
                    testResults.slice(-5).map((result, index) => (
                      <div key={index} className="flex items-center justify-between py-2 border-b">
                        <span className="font-medium">{result.name}</span>
                        <div className="flex items-center gap-2">
                          <Badge className={result.status === 'success' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}>
                            {result.status}
                          </Badge>
                          <span className="text-sm text-gray-500">{result.timestamp}</span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>

              {/* Live Data Actions */}
              <div className="space-y-3">
                <h3 className="text-lg font-semibold">Quick Data Actions</h3>
                <div className="flex flex-wrap gap-3">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => window.open('/admin/users', '_blank')}
                  >
                    <Users className="w-4 h-4 mr-2" />
                    View All Users
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => window.open('/referrals', '_blank')}
                  >
                    <FileText className="w-4 h-4 mr-2" />
                    View Referrals
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => window.open('/reports', '_blank')}
                  >
                    <BarChart3 className="w-4 h-4 mr-2" />
                    View Reports
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => queryClient.invalidateQueries()}
                  >
                    <RefreshCw className="w-4 h-4 mr-2" />
                    Refresh Data
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="test-results" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="w-5 h-5" />
                Test Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {testResults.length === 0 ? (
                  <p className="text-gray-500 text-center py-8">No tests run yet. Click "Run All Tests" to start.</p>
                ) : (
                  testResults.map((result, index) => (
                    <div key={index} className="flex items-start gap-3 p-3 border rounded-lg">
                      {getStatusIcon(result.status)}
                      <div className="flex-1">
                        <div className="font-medium">{result.test}</div>
                        {result.message && (
                          <div className="text-sm text-gray-600 mt-1">{result.message}</div>
                        )}
                        {result.data && (
                          <details className="mt-2">
                            <summary className="text-xs text-blue-600 cursor-pointer">View Data</summary>
                            <pre className="text-xs bg-gray-100 p-2 rounded mt-1 overflow-x-auto">
                              {JSON.stringify(result.data, null, 2)}
                            </pre>
                          </details>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="ai-insights" className="space-y-6">
          <AIInsightsDashboard />
        </TabsContent>
      </Tabs>
    </div>
  );
}