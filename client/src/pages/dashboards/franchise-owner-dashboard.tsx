import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useQuery } from "@tanstack/react-query";
import { Building, Users, TrendingUp, DollarSign, MapPin, Star } from "lucide-react";

export default function FranchiseOwnerDashboard() {
  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Franchise Operations</h1>
          <p className="text-muted-foreground">Mumbai Metro Franchise - Multi-district oversight</p>
        </div>
      </div>

      {/* Franchise Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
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

      {/* Financial Summary */}
      <Card data-testid="card-financial-summary">
        <CardHeader>
          <CardTitle>Financial Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-green-50 rounded">
              <div className="text-xl font-bold text-green-600">₹890K</div>
              <div className="text-sm text-green-800">Revenue</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded">
              <div className="text-xl font-bold text-blue-600">₹634K</div>
              <div className="text-sm text-blue-800">Operating Costs</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded">
              <div className="text-xl font-bold text-purple-600">₹178K</div>
              <div className="text-sm text-purple-800">Royalties</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded">
              <div className="text-xl font-bold text-orange-600">₹78K</div>
              <div className="text-sm text-orange-800">Net Profit</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}