import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { 
  TrendingUp, TrendingDown, Users, FileText, 
  AlertTriangle, DollarSign, Calendar, CheckCircle,
  Clock, Package, CreditCard, Building, User,
  IndianRupee, FileSpreadsheet, Banknote, Calculator
} from "lucide-react";

export default function FinanceDashboard() {
  const [role, setRole] = useState("finance"); // finance or manager
  const [activeTab, setActiveTab] = useState("overview");

  // Fetch dashboard data based on role
  const { data: dashboardData, isLoading } = useQuery({
    queryKey: ['/api/finance/dashboard', role],
    queryFn: () => fetch(`/api/finance/dashboard?role=${role}`).then(res => res.json())
  });

  // Fetch recent alerts
  const { data: alerts } = useQuery({
    queryKey: ['/api/finance/alerts'],
    queryFn: () => fetch('/api/finance/alerts?status=active').then(res => res.json())
  });

  // Fetch recent invoices
  const { data: invoicesData } = useQuery({
    queryKey: ['/api/finance/invoices'],
    queryFn: () => fetch('/api/finance/invoices?limit=5').then(res => res.json())
  });

  // Fetch recent payroll data
  const { data: payrollData } = useQuery({
    queryKey: ['/api/finance/payroll/runs'],
    queryFn: () => fetch('/api/finance/payroll/runs?limit=3').then(res => res.json())
  });

  // Fetch compliance records
  const { data: complianceData } = useQuery({
    queryKey: ['/api/finance/compliance'],
    queryFn: () => fetch('/api/finance/compliance').then(res => res.json())
  });

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 rounded w-1/4"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-32 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const handleRoleToggle = () => {
    setRole(role === "finance" ? "manager" : "finance");
  };

  return (
    <div className="p-6 space-y-6" data-testid="finance-dashboard">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight" data-testid="dashboard-title">
            Finance Department
          </h1>
          <p className="text-muted-foreground" data-testid="dashboard-subtitle">
            Comprehensive billing, payroll, and compliance management for Indian healthcare operations
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={role === "manager" ? "default" : "secondary"} data-testid="current-role">
            {role === "manager" ? "Finance Manager" : "Finance Officer"}
          </Badge>
          <Button 
            variant="outline" 
            onClick={handleRoleToggle}
            data-testid="toggle-role-button"
          >
            Switch to {role === "manager" ? "Officer" : "Manager"} View
          </Button>
        </div>
      </div>

      {/* Finance Manager Dashboard */}
      {role === "manager" && dashboardData && (
        <div className="space-y-6">
          {/* KPI Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card data-testid="billing-kpis">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Invoiced</CardTitle>
                <IndianRupee className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">₹{(dashboardData.billing?.totalInvoiced / 100000).toFixed(1)}L</div>
                <p className="text-xs text-muted-foreground">
                  Collection Rate: {dashboardData.billing?.collectionRate}%
                </p>
              </CardContent>
            </Card>

            <Card data-testid="payroll-kpis">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Staff</CardTitle>
                <Users className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{dashboardData.payroll?.totalStaff}</div>
                <p className="text-xs text-muted-foreground">
                  Avg Salary: ₹{(dashboardData.payroll?.avgSalary / 1000).toFixed(0)}K
                </p>
              </CardContent>
            </Card>

            <Card data-testid="compliance-kpis">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Compliance Status</CardTitle>
                <FileSpreadsheet className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-orange-600">
                  {dashboardData.compliance?.overdueFilings}
                </div>
                <p className="text-xs text-muted-foreground">
                  Overdue Filings
                </p>
              </CardContent>
            </Card>

            <Card data-testid="overdue-kpis">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Overdue Amount</CardTitle>
                <AlertTriangle className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-red-600">₹{(dashboardData.billing?.overdueAmount / 1000).toFixed(0)}K</div>
                <p className="text-xs text-muted-foreground">
                  Avg Collection: {dashboardData.billing?.avgCollectionDays} days
                </p>
              </CardContent>
            </Card>
          </div>

          {/* Package Utilization */}
          <Card data-testid="package-utilization">
            <CardHeader>
              <CardTitle>Package Utilization</CardTitle>
              <CardDescription>Current package balance and utilization rates</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {dashboardData.packages?.map((pkg: any, index: number) => (
                <div key={index} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">{pkg.name}</span>
                    <span className="text-sm text-muted-foreground">
                      {pkg.utilization}% • ₹{(pkg.balance / 1000).toFixed(0)}K balance
                    </span>
                  </div>
                  <Progress value={pkg.utilization} className="h-2" />
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Critical Alerts */}
          {alerts && alerts.length > 0 && (
            <Card data-testid="critical-alerts">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangle className="h-5 w-5 text-orange-500" />
                  Critical Alerts
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {alerts.slice(0, 3).map((alert: any) => (
                    <div key={alert.id} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex-1">
                        <p className="font-medium">{alert.title}</p>
                        <p className="text-sm text-muted-foreground">{alert.message}</p>
                      </div>
                      <Badge variant={alert.severity === 'high' ? 'destructive' : 'secondary'}>
                        {alert.severity}
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {/* Finance Officer Dashboard */}
      {role === "finance" && dashboardData && (
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="billing" data-testid="tab-billing">Billing</TabsTrigger>
            <TabsTrigger value="payroll" data-testid="tab-payroll">Payroll</TabsTrigger>
            <TabsTrigger value="compliance" data-testid="tab-compliance">Compliance</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            {/* Task Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card data-testid="draft-invoices">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Draft Invoices</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{dashboardData.billing?.draftInvoices}</div>
                  <p className="text-xs text-muted-foreground">Pending finalization</p>
                </CardContent>
              </Card>

              <Card data-testid="pending-approval">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Approval</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{dashboardData.billing?.pendingApproval}</div>
                  <p className="text-xs text-muted-foreground">Awaiting manager review</p>
                </CardContent>
              </Card>

              <Card data-testid="pending-timesheets">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Timesheets</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{dashboardData.payroll?.pendingTimesheets}</div>
                  <p className="text-xs text-muted-foreground">Need processing</p>
                </CardContent>
              </Card>

              <Card data-testid="overdue-invoices">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Overdue Invoices</CardTitle>
                  <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">{dashboardData.billing?.overdueInvoices}</div>
                  <p className="text-xs text-muted-foreground">Require follow-up</p>
                </CardContent>
              </Card>
            </div>

            {/* Today's Tasks */}
            <Card data-testid="todays-tasks">
              <CardHeader>
                <CardTitle>Today's Priority Tasks</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {dashboardData.todaysTasks?.map((task: any, index: number) => (
                    <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full ${
                          task.priority === 'high' ? 'bg-red-500' : 
                          task.priority === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                        }`}></div>
                        <span>{task.task}</span>
                      </div>
                      <Badge variant="outline">{task.priority}</Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card data-testid="recent-activity">
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {dashboardData.recentActivity?.map((activity: any, index: number) => (
                    <div key={index} className="flex items-center gap-3 p-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <div className="flex-1">
                        <span className="text-sm">{activity.action}</span>
                        <p className="text-xs text-muted-foreground">{activity.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="billing" className="space-y-4">
            {/* Recent Invoices */}
            <Card data-testid="recent-invoices">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>Recent Invoices</CardTitle>
                  <CardDescription>Latest invoicing activity</CardDescription>
                </div>
                <Button data-testid="create-invoice-button">Create Invoice</Button>
              </CardHeader>
              <CardContent>
                {invoicesData?.invoices && (
                  <div className="space-y-3">
                    {invoicesData.invoices.map((invoice: any) => (
                      <div key={invoice.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="font-medium">{invoice.invoiceNumber}</span>
                            <Badge variant={invoice.gstExempt ? "secondary" : "default"}>
                              {invoice.gstExempt ? "GST Exempt" : `${invoice.gstRate}% GST`}
                            </Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">{invoice.clientName}</p>
                          <p className="text-xs text-muted-foreground">
                            Due: {new Date(invoice.dueDate).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">₹{invoice.totalAmount.toLocaleString()}</p>
                          <Badge variant={
                            invoice.paymentStatus === 'paid' ? 'default' : 
                            invoice.paymentStatus === 'partial' ? 'secondary' : 'destructive'
                          }>
                            {invoice.paymentStatus}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="payroll" className="space-y-4">
            {/* Payroll Calculator */}
            <Card data-testid="payroll-calculator">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="h-5 w-5" />
                  Indian Payroll Calculator
                </CardTitle>
                <CardDescription>Calculate salary with EPF, ESI, TDS, and Professional Tax</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="basic-salary">Basic Salary (₹)</Label>
                    <Input id="basic-salary" placeholder="50000" type="number" data-testid="input-basic-salary" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="overtime-hours">Overtime Hours</Label>
                    <Input id="overtime-hours" placeholder="0" type="number" data-testid="input-overtime-hours" />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="allowances">Allowances (₹)</Label>
                    <Input id="allowances" placeholder="5000" type="number" data-testid="input-allowances" />
                  </div>
                </div>
                <Button className="mt-4" data-testid="calculate-payroll-button">Calculate Payroll</Button>
              </CardContent>
            </Card>

            {/* Recent Payroll Runs */}
            {payrollData && (
              <Card data-testid="recent-payroll">
                <CardHeader>
                  <CardTitle>Recent Payroll Runs</CardTitle>
                  <CardDescription>Latest payroll processing activity</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {payrollData.map((run: any) => (
                      <div key={run.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="space-y-1">
                          <span className="font-medium">{run.runName}</span>
                          <p className="text-sm text-muted-foreground">
                            {run.totalStaff} staff • Pay Date: {new Date(run.payDate).toLocaleDateString()}
                          </p>
                          <div className="flex gap-4 text-xs text-muted-foreground">
                            <span>EPF: ₹{(run.totalEpfContribution / 1000).toFixed(0)}K</span>
                            <span>ESI: ₹{(run.totalEsiContribution / 1000).toFixed(0)}K</span>
                            <span>TDS: ₹{(run.totalTdsDeducted / 1000).toFixed(0)}K</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-bold">₹{(run.totalNetPay / 100000).toFixed(1)}L</p>
                          <Badge variant={run.status === 'approved' ? 'default' : 'secondary'}>
                            {run.status}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="compliance" className="space-y-4">
            {/* Compliance Overview */}
            <Card data-testid="compliance-overview">
              <CardHeader>
                <CardTitle>Indian Compliance Status</CardTitle>
                <CardDescription>EPF, ESI, GST, TDS, and Professional Tax filings</CardDescription>
              </CardHeader>
              <CardContent>
                {complianceData && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {complianceData.map((record: any) => (
                      <div key={record.id} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium capitalize">
                            {record.recordType.replace('_', ' ').toUpperCase()}
                          </span>
                          <Badge variant={record.status === 'filed' ? 'default' : 'destructive'}>
                            {record.status}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          Period: {record.periodMonth}/{record.periodYear}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Due: {new Date(record.dueDate).toLocaleDateString()}
                        </p>
                        {record.acknowledgeNumber && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Ack: {record.acknowledgeNumber}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}