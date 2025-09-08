import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Building2, Users, TrendingUp, AlertTriangle, DollarSign, Map, FileText, Settings, Bell, Activity, UserPlus, BarChart3, Shield, MessageSquare } from "lucide-react";
import { BrandedHeader } from "@/components/branded-header";

export default function SuperAdminDashboard() {
  const { data: metrics } = useQuery({
    queryKey: ['/api/dashboard/metrics'],
    queryFn: async () => {
      const res = await fetch('/api/dashboard/metrics', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      return res.json();
    }
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <BrandedHeader 
          title="System Administration" 
          subtitle="National oversight and management" 
        />
        <div className="space-x-2">
          <Link href="/forms">
            <Button variant="outline">
              <FileText className="h-4 w-4 mr-2" />
              Manage Forms
            </Button>
          </Link>
          <Link href="/packages">
            <Button variant="outline">
              <Settings className="h-4 w-4 mr-2" />
              Care Packages
            </Button>
          </Link>
          <Link href="/kpis">
            <Button>
              <TrendingUp className="h-4 w-4 mr-2" />
              KPI Management
            </Button>
          </Link>
          <Link href="/workflows">
            <Button variant="outline">
              <Activity className="h-4 w-4 mr-2" />
              Workflows
            </Button>
          </Link>
        </div>
      </div>

      {/* System-wide Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card data-testid="card-total-franchises">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Franchises</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">24</div>
            <p className="text-xs text-muted-foreground">+2 this quarter</p>
          </CardContent>
        </Card>

        <Card data-testid="card-total-users">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">2,847</div>
            <p className="text-xs text-muted-foreground">+12% from last month</p>
          </CardContent>
        </Card>

        <Card data-testid="card-revenue">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹4.2M</div>
            <p className="text-xs text-muted-foreground">+8% from last month</p>
          </CardContent>
        </Card>

        <Card data-testid="card-system-health">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">System Health</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">99.8%</div>
            <p className="text-xs text-muted-foreground">Uptime</p>
          </CardContent>
        </Card>
      </div>

      {/* Franchise Management */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-franchise-performance">
          <CardHeader>
            <CardTitle>Franchise Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm">Mumbai Metro</span>
                <span className="text-sm font-medium text-green-600">₹890K</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Delhi NCR</span>
                <span className="text-sm font-medium text-green-600">₹750K</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Bangalore Central</span>
                <span className="text-sm font-medium text-green-600">₹680K</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Chennai South</span>
                <span className="text-sm font-medium text-amber-600">₹420K</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-system-alerts">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5 text-amber-500" />
              <span>System Alerts</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="p-3 bg-red-50 rounded border-l-4 border-red-500">
                <p className="text-sm font-medium text-red-800">Critical: Database backup failed</p>
                <p className="text-xs text-red-600">Mumbai franchise - 2 hours ago</p>
              </div>
              <div className="p-3 bg-amber-50 rounded border-l-4 border-amber-500">
                <p className="text-sm font-medium text-amber-800">Warning: High API response times</p>
                <p className="text-xs text-amber-600">System-wide - 4 hours ago</p>
              </div>
              <div className="p-3 bg-blue-50 rounded border-l-4 border-blue-500">
                <p className="text-sm font-medium text-blue-800">Info: New franchise onboarding</p>
                <p className="text-xs text-blue-600">Kolkata East - 1 day ago</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* System Management & Monitoring */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-system-kpis">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5" />
              <span>System KPIs</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm">Overall System Performance</span>
                <span className="text-sm font-medium text-green-600">98.5%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Franchise Compliance Rate</span>
                <span className="text-sm font-medium text-green-600">96.2%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">User Satisfaction Score</span>
                <span className="text-sm font-medium text-green-600">4.7/5</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Data Security Score</span>
                <span className="text-sm font-medium text-green-600">99.8%</span>
              </div>
              <div className="pt-2">
                <Link href="/kpis">
                  <Button variant="outline" size="sm" className="w-full">
                    <BarChart3 className="w-4 h-4 mr-2" />
                    View All KPIs
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-quick-actions">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-5 w-5" />
              <span>Quick Actions</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <Link href="/forms">
                <Button variant="outline" size="sm" className="w-full h-16 flex flex-col">
                  <FileText className="w-5 h-5 mb-1" />
                  <span className="text-xs">Manage Forms</span>
                </Button>
              </Link>
              <Button variant="outline" size="sm" className="w-full h-16 flex flex-col" data-testid="button-create-franchise">
                <UserPlus className="w-5 h-5 mb-1" />
                <span className="text-xs">Add Franchise</span>
              </Button>
              <Button variant="outline" size="sm" className="w-full h-16 flex flex-col" data-testid="button-system-alerts">
                <Bell className="w-5 h-5 mb-1" />
                <span className="text-xs">View Alerts</span>
              </Button>
              <Button variant="outline" size="sm" className="w-full h-16 flex flex-col" data-testid="button-security-audit">
                <Shield className="w-5 h-5 mb-1" />
                <span className="text-xs">Security Audit</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Geographic Overview */}
      <Card data-testid="card-geographic-overview">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Map className="h-5 w-5" />
            <span>Geographic Distribution</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded cursor-pointer hover:bg-blue-100 transition-colors" data-testid="region-north">
              <div className="text-2xl font-bold text-blue-600">8</div>
              <div className="text-sm text-blue-800">North India</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded cursor-pointer hover:bg-green-100 transition-colors" data-testid="region-west">
              <div className="text-2xl font-bold text-green-600">6</div>
              <div className="text-sm text-green-800">West India</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded cursor-pointer hover:bg-purple-100 transition-colors" data-testid="region-south">
              <div className="text-2xl font-bold text-purple-600">5</div>
              <div className="text-sm text-purple-800">South India</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded cursor-pointer hover:bg-orange-100 transition-colors" data-testid="region-east">
              <div className="text-2xl font-bold text-orange-600">5</div>
              <div className="text-sm text-orange-800">East India</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* System Communications */}
      <Card data-testid="card-system-communications">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MessageSquare className="h-5 w-5" />
            <span>System Communications</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-blue-50 rounded">
              <div>
                <p className="text-sm font-medium">System Maintenance Scheduled</p>
                <p className="text-xs text-muted-foreground">Tomorrow 2:00 AM - 4:00 AM IST</p>
              </div>
              <Button variant="outline" size="sm" data-testid="button-view-maintenance">
                View Details
              </Button>
            </div>
            <div className="flex justify-between items-center p-3 bg-green-50 rounded">
              <div>
                <p className="text-sm font-medium">New Feature Release</p>
                <p className="text-xs text-muted-foreground">Enhanced KPI dashboard now available</p>
              </div>
              <Button variant="outline" size="sm" data-testid="button-view-release">
                Release Notes
              </Button>
            </div>
            <div className="pt-2">
              <Button variant="outline" size="sm" className="w-full" data-testid="button-broadcast-message">
                <MessageSquare className="w-4 h-4 mr-2" />
                Broadcast Message
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}