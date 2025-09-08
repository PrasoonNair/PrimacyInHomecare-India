import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { BrandedHeader } from "@/components/branded-header";
import { Building, Users, TrendingUp, DollarSign, MapPin, Star, BarChart3, UserPlus, Settings, MessageSquare, AlertTriangle, Calendar, Phone } from "lucide-react";
import { MetricCard } from "@/components/ui/metric-card";
import { StatusBadge } from "@/components/ui/status-badge";
import { ProgressRing } from "@/components/ui/progress-ring";
import { Skeleton } from "@/components/ui/skeleton";
import { 
  RevenueAnalyticsWidget,
  ServiceUtilizationWidget,
  ClientAnalyticsWidget,
  StaffPerformanceWidget,
  PackageAnalyticsWidget,
  OperationalStatusWidget
} from "@/components/dashboard/advanced-analytics";
import { ComplianceTracker, PaymentGatesWidget } from "@/components/automation-widgets";
import KPIDisplay from "@/components/kpi-display";

export default function FranchiseOwnerDashboard() {
  const { data: franchiseMetrics, isLoading: metricsLoading } = useQuery({
    queryKey: ['/api/franchise/metrics'],
    queryFn: async () => {
      const res = await fetch('/api/franchise/metrics', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      return res.json();
    }
  });

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <BrandedHeader 
          title="Franchise Operations" 
          subtitle="Mumbai Metro Franchise - Multi-district oversight" 
        />
        <div className="space-x-2">
          <Button variant="outline" data-testid="button-district-report">
            <BarChart3 className="h-4 w-4 mr-2" />
            District Report
          </Button>
          <Button variant="outline" data-testid="button-staff-management">
            <UserPlus className="h-4 w-4 mr-2" />
            Staff Management
          </Button>
          <Button data-testid="button-franchise-settings">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Franchise Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
        <Card data-testid="card-districts">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Districts</CardTitle>
            <Building className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">8</div>
            <p className="text-xs text-muted-foreground">42 branches total</p>
          </CardContent>
        </Card>

        <Card data-testid="card-monthly-revenue">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹890K</div>
            <p className="text-xs text-muted-foreground">+15% vs last month</p>
          </CardContent>
        </Card>

        <Card data-testid="card-client-satisfaction">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Satisfaction Score</CardTitle>
            <Star className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">4.8</div>
            <p className="text-xs text-muted-foreground">Based on 1,247 reviews</p>
          </CardContent>
        </Card>

        <Card data-testid="card-staff-count">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Staff</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">342</div>
            <p className="text-xs text-muted-foreground">96% compliance rate</p>
          </CardContent>
        </Card>
      </div>

      {/* District Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-district-performance">
          <CardHeader>
            <CardTitle>District Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-green-50 rounded">
                <span className="text-sm font-medium">Mumbai North</span>
                <div className="text-right">
                  <div className="text-sm font-bold text-green-600">₹185K</div>
                  <div className="text-xs text-green-500">+12%</div>
                </div>
              </div>
              <div className="flex justify-between items-center p-3 bg-blue-50 rounded">
                <span className="text-sm font-medium">Mumbai Central</span>
                <div className="text-right">
                  <div className="text-sm font-bold text-blue-600">₹165K</div>
                  <div className="text-xs text-blue-500">+8%</div>
                </div>
              </div>
              <div className="flex justify-between items-center p-3 bg-purple-50 rounded">
                <span className="text-sm font-medium">Mumbai South</span>
                <div className="text-right">
                  <div className="text-sm font-bold text-purple-600">₹142K</div>
                  <div className="text-xs text-purple-500">+5%</div>
                </div>
              </div>
              <div className="flex justify-between items-center p-3 bg-amber-50 rounded">
                <span className="text-sm font-medium">Mumbai West</span>
                <div className="text-right">
                  <div className="text-sm font-bold text-amber-600">₹128K</div>
                  <div className="text-xs text-amber-500">-2%</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-compliance-overview">
          <CardHeader>
            <CardTitle>Compliance Overview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm">Staff Compliance</span>
                <span className="text-sm font-medium text-green-600">96%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Quality Standards</span>
                <span className="text-sm font-medium text-green-600">94%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Safety Protocols</span>
                <span className="text-sm font-medium text-green-600">98%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Documentation</span>
                <span className="text-sm font-medium text-amber-600">89%</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Franchise KPIs & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card data-testid="card-franchise-kpis">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BarChart3 className="h-5 w-5" />
              <span>Franchise KPIs</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm">Revenue Target Achievement</span>
                <span className="text-sm font-medium text-green-600">112%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Client Satisfaction Score</span>
                <span className="text-sm font-medium text-green-600">4.8/5</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Staff Retention Rate</span>
                <span className="text-sm font-medium text-amber-600">87%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Compliance Score</span>
                <span className="text-sm font-medium text-green-600">96%</span>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-quick-actions">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 gap-3">
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-add-district-manager">
                <UserPlus className="w-5 h-5 mb-1" />
                <span className="text-xs">Add District Manager</span>
              </Button>
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-review-financials">
                <DollarSign className="w-5 h-5 mb-1" />
                <span className="text-xs">Review Financials</span>
              </Button>
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-staff-performance">
                <BarChart3 className="w-5 h-5 mb-1" />
                <span className="text-xs">Staff Performance</span>
              </Button>
              <Button variant="outline" className="h-16 flex flex-col" data-testid="button-compliance-audit">
                <AlertTriangle className="w-5 h-5 mb-1" />
                <span className="text-xs">Compliance Audit</span>
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Financial Summary */}
      <Card data-testid="card-financial-summary">
        <CardHeader>
          <CardTitle>Financial Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-green-50 rounded cursor-pointer hover:bg-green-100 transition-colors" data-testid="metric-revenue">
              <div className="text-xl font-bold text-green-600">₹890K</div>
              <div className="text-sm text-green-800">Revenue</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded cursor-pointer hover:bg-blue-100 transition-colors" data-testid="metric-operating-costs">
              <div className="text-xl font-bold text-blue-600">₹634K</div>
              <div className="text-sm text-blue-800">Operating Costs</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded cursor-pointer hover:bg-purple-100 transition-colors" data-testid="metric-royalties">
              <div className="text-xl font-bold text-purple-600">₹178K</div>
              <div className="text-sm text-purple-800">Royalties</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded cursor-pointer hover:bg-orange-100 transition-colors" data-testid="metric-net-profit">
              <div className="text-xl font-bold text-orange-600">₹78K</div>
              <div className="text-sm text-orange-800">Net Profit</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Communications Dashboard */}
      {/* Franchise Analytics Dashboard */}
      <div className="space-y-6">
        <h3 className="text-lg font-semibold text-foreground">Franchise Analytics & Performance</h3>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          <RevenueAnalyticsWidget />
          <ServiceUtilizationWidget />
          <ClientAnalyticsWidget />
          <StaffPerformanceWidget />
          <PackageAnalyticsWidget />
          <OperationalStatusWidget />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ComplianceTracker />
          <PaymentGatesWidget />
        </div>
      </div>

      <Card data-testid="card-franchise-communications">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <MessageSquare className="h-5 w-5" />
            <span>Recent Communications</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="p-3 bg-red-50 rounded border-l-4 border-red-500">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-red-800">Staff Shortage Alert</p>
                  <p className="text-xs text-red-600">Mumbai West District - Requires immediate attention</p>
                </div>
                <Button variant="outline" size="sm" data-testid="button-resolve-shortage">
                  <Phone className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div className="p-3 bg-amber-50 rounded border-l-4 border-amber-500">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-amber-800">Training Session Due</p>
                  <p className="text-xs text-amber-600">Compliance training for all districts</p>
                </div>
                <Button variant="outline" size="sm" data-testid="button-schedule-training">
                  <Calendar className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div className="p-3 bg-blue-50 rounded border-l-4 border-blue-500">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-blue-800">Monthly Review Meeting</p>
                  <p className="text-xs text-blue-600">Scheduled for tomorrow 10:00 AM</p>
                </div>
                <Button variant="outline" size="sm" data-testid="button-join-meeting">
                  <MessageSquare className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}