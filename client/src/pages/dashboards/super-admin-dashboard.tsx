import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Building2, Users, TrendingUp, AlertTriangle, DollarSign, Map, FileText, Settings } from "lucide-react";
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
            <div className="text-center p-4 bg-blue-50 rounded">
              <div className="text-2xl font-bold text-blue-600">8</div>
              <div className="text-sm text-blue-800">North India</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded">
              <div className="text-2xl font-bold text-green-600">6</div>
              <div className="text-sm text-green-800">West India</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded">
              <div className="text-2xl font-bold text-purple-600">5</div>
              <div className="text-sm text-purple-800">South India</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded">
              <div className="text-2xl font-bold text-orange-600">5</div>
              <div className="text-sm text-orange-800">East India</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}