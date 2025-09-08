import { Link } from "wouter";
import { 
  PaymentGatesWidget,
  ComplianceTracker,
  AutoRoutingStatus,
  DuplicateDetectionAlert,
  AutoMatchingWidget,
  NoShowAlerts
} from "@/components/automation-widgets";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, Activity, TrendingUp, Users } from "lucide-react";

export default function ExceptionDashboard() {
  // Get recent clients for demo purposes
  const { data: clients } = useQuery({
    queryKey: ['/api/clients'],
    queryFn: async () => {
      const res = await fetch('/api/clients', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (!res.ok) throw new Error('Failed to fetch clients');
      return res.json();
    }
  });

  const firstClientId = clients?.[0]?.id;

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Exception Dashboard</h1>
          <Link href="/" className="text-primary hover:underline text-sm">
            ← Back to Main Dashboard
          </Link>
        </div>
        <div className="flex items-center space-x-2">
          <Activity className="h-5 w-5 text-green-500 animate-pulse" />
          <span className="text-sm text-muted-foreground">Live Monitoring</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card data-testid="card-exceptions-overview">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Exceptions</CardTitle>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">12</div>
            <p className="text-xs text-muted-foreground">3 critical, 9 warnings</p>
          </CardContent>
        </Card>

        <Card data-testid="card-automation-rate">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Automation Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">87%</div>
            <p className="text-xs text-muted-foreground">+5% from last week</p>
          </CardContent>
        </Card>

        <Card data-testid="card-compliance-score">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
            <Users className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">94%</div>
            <p className="text-xs text-muted-foreground">156 of 165 compliant</p>
          </CardContent>
        </Card>

        <Card data-testid="card-time-saved">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Time Saved</CardTitle>
            <Activity className="h-4 w-4 text-purple-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">142h</div>
            <p className="text-xs text-muted-foreground">This month via automation</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="operations" className="space-y-4">
        <TabsList>
          <TabsTrigger value="operations">Operations</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
          <TabsTrigger value="finance">Finance</TabsTrigger>
          <TabsTrigger value="quality">Quality</TabsTrigger>
        </TabsList>

        <TabsContent value="operations" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <AutoRoutingStatus />
            <DuplicateDetectionAlert />
            <NoShowAlerts />
          </div>
          
          {firstClientId && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <AutoMatchingWidget clientId={firstClientId} />
              <Card data-testid="card-capacity-forecast">
                <CardHeader>
                  <CardTitle className="text-sm font-medium">Capacity Forecast</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Today</span>
                      <span className="text-green-600">92% utilized</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Tomorrow</span>
                      <span className="text-amber-600">108% - overtime needed</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Next Week</span>
                      <span className="text-green-600">85% utilized</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="compliance" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <ComplianceTracker />
            <Card data-testid="card-training-due">
              <CardHeader>
                <CardTitle className="text-sm font-medium">Training Due</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Medication Admin</span>
                    <span className="text-red-600">8 staff overdue</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Manual Handling</span>
                    <span className="text-amber-600">12 due this month</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Infection Control</span>
                    <span className="text-green-600">All current</span>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card data-testid="card-document-status">
              <CardHeader>
                <CardTitle className="text-sm font-medium">Document Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Police Checks</span>
                    <span>145/150 valid</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Professional Licenses</span>
                    <span>62/65 valid</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Insurance</span>
                    <span className="text-green-600">All current</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="finance" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {firstClientId && <PaymentGatesWidget clientId={firstClientId} />}
            <Card data-testid="card-billing-status">
              <CardHeader>
                <CardTitle className="text-sm font-medium">Billing Status</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Auto-processed</span>
                    <span className="text-green-600">342 invoices</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Manual review</span>
                    <span className="text-amber-600">8 invoices</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Failed</span>
                    <span className="text-red-600">2 invoices</span>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card data-testid="card-payment-tracking">
              <CardHeader>
                <CardTitle className="text-sm font-medium">Payment Tracking</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>On time</span>
                    <span className="text-green-600">78%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Overdue 30 days</span>
                    <span className="text-amber-600">15%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Overdue 60+ days</span>
                    <span className="text-red-600">7%</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="quality" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <Card data-testid="card-incident-trends">
              <CardHeader>
                <CardTitle className="text-sm font-medium">Incident Trends</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>This week</span>
                    <span>3 incidents</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Last week</span>
                    <span>5 incidents</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Trend</span>
                    <span className="text-green-600">↓ 40% reduction</span>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card data-testid="card-care-plan-reviews">
              <CardHeader>
                <CardTitle className="text-sm font-medium">Care Plan Reviews</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Due this week</span>
                    <span className="text-amber-600">12 plans</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Overdue</span>
                    <span className="text-red-600">3 plans</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span>Completed MTD</span>
                    <span className="text-green-600">45 plans</span>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card data-testid="card-satisfaction-score">
              <CardHeader>
                <CardTitle className="text-sm font-medium">Client Satisfaction</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div className="text-2xl font-bold">4.7/5.0</div>
                  <p className="text-xs text-muted-foreground">Based on 156 responses</p>
                  <div className="flex justify-between text-sm mt-4">
                    <span>NPS Score</span>
                    <span className="text-green-600">+72</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}