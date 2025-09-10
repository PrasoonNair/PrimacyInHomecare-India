import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { 
  TrendingUp, TrendingDown, Users, FileText, 
  AlertTriangle, DollarSign, Calendar, CheckCircle,
  Clock, Package, CreditCard, Building, User,
  IndianRupee, FileSpreadsheet, Banknote, Calculator,
  BarChart3, PieChart, Target, Wallet, Receipt,
  TrendingDownIcon, ArrowUpRight, ArrowDownRight,
  Activity, Zap, Brain, Globe, RefreshCw, Download,
  Filter, Search, Plus, Edit, Eye, Send, Mail
} from "lucide-react";

export default function FinanceDashboard() {
  const [role, setRole] = useState("finance"); // finance or manager
  const [activeTab, setActiveTab] = useState("overview");
  const [dateRange, setDateRange] = useState("thisMonth");
  const [selectedCostCenter, setSelectedCostCenter] = useState("all");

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

  // Enhanced financial data queries
  const { data: expenseData } = useQuery({
    queryKey: ['/api/finance/expenses', dateRange],
    queryFn: () => fetch(`/api/finance/expenses?period=${dateRange}`).then(res => res.json())
  });

  const { data: budgetData } = useQuery({
    queryKey: ['/api/finance/budgets', dateRange],
    queryFn: () => fetch(`/api/finance/budgets?period=${dateRange}`).then(res => res.json())
  });

  const { data: cashflowData } = useQuery({
    queryKey: ['/api/finance/cashflow', dateRange],
    queryFn: () => fetch(`/api/finance/cashflow?period=${dateRange}`).then(res => res.json())
  });

  const { data: revenueAnalytics } = useQuery({
    queryKey: ['/api/finance/revenue-analytics', dateRange],
    queryFn: () => fetch(`/api/finance/revenue-analytics?period=${dateRange}`).then(res => res.json())
  });

  const { data: costCenters } = useQuery({
    queryKey: ['/api/finance/cost-centers'],
    queryFn: () => fetch('/api/finance/cost-centers').then(res => res.json())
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
          <TabsList className="grid w-full grid-cols-8">
            <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
            <TabsTrigger value="billing" data-testid="tab-billing">Billing</TabsTrigger>
            <TabsTrigger value="payroll" data-testid="tab-payroll">Payroll</TabsTrigger>
            <TabsTrigger value="expenses" data-testid="tab-expenses">Expenses</TabsTrigger>
            <TabsTrigger value="budgets" data-testid="tab-budgets">Budgets</TabsTrigger>
            <TabsTrigger value="reports" data-testid="tab-reports">Reports</TabsTrigger>
            <TabsTrigger value="cashflow" data-testid="tab-cashflow">Cash Flow</TabsTrigger>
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
            {/* Enhanced Payroll Overview */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card data-testid="payroll-budget">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Monthly Payroll</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">₹{dashboardData?.payroll?.monthlyPayroll ? (dashboardData.payroll.monthlyPayroll / 10000000).toFixed(2) : '1.05'}Cr</div>
                  <p className="text-xs text-muted-foreground">{dashboardData?.payroll?.totalStaff || 234} employees</p>
                </CardContent>
              </Card>

              <Card data-testid="average-salary">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Average Salary</CardTitle>
                  <IndianRupee className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">₹{dashboardData?.payroll?.avgSalary ? (dashboardData.payroll.avgSalary / 1000).toFixed(0) : '45'}K</div>
                  <p className="text-xs text-muted-foreground">+8.2% from last year</p>
                </CardContent>
              </Card>

              <Card data-testid="pending-timesheets">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Reviews</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{dashboardData?.payroll?.pendingTimesheets || 18}</div>
                  <p className="text-xs text-muted-foreground">Timesheets & Leave requests</p>
                </CardContent>
              </Card>

              <Card data-testid="compliance-score">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Compliance Score</CardTitle>
                  <CheckCircle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">96%</div>
                  <p className="text-xs text-muted-foreground">EPF, ESI, TDS compliant</p>
                </CardContent>
              </Card>
            </div>

            {/* Advanced Payroll Calculator */}
            <Card data-testid="advanced-payroll-calculator">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calculator className="h-5 w-5" />
                  Advanced Indian Payroll Calculator
                </CardTitle>
                <CardDescription>Calculate comprehensive salary with EPF, ESI, TDS, Professional Tax, Leave, and Performance bonuses</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Basic Salary Details */}
                  <div>
                    <h4 className="font-medium mb-3">Basic Salary Components</h4>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="basic-salary">Basic Salary (₹)</Label>
                        <Input id="basic-salary" placeholder="50000" type="number" data-testid="input-basic-salary" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="hra">HRA (₹)</Label>
                        <Input id="hra" placeholder="20000" type="number" data-testid="input-hra" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="medical-allowance">Medical Allowance (₹)</Label>
                        <Input id="medical-allowance" placeholder="1250" type="number" data-testid="input-medical-allowance" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="transport-allowance">Transport Allowance (₹)</Label>
                        <Input id="transport-allowance" placeholder="1600" type="number" data-testid="input-transport-allowance" />
                      </div>
                    </div>
                  </div>

                  {/* Variable Components */}
                  <div>
                    <h4 className="font-medium mb-3">Variable Components</h4>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="overtime-hours">Overtime Hours</Label>
                        <Input id="overtime-hours" placeholder="0" type="number" data-testid="input-overtime-hours" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="performance-bonus">Performance Bonus (%)</Label>
                        <Input id="performance-bonus" placeholder="10" type="number" data-testid="input-performance-bonus" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="shift-allowance">Shift Allowance (₹)</Label>
                        <Input id="shift-allowance" placeholder="2000" type="number" data-testid="input-shift-allowance" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="incentives">Incentives (₹)</Label>
                        <Input id="incentives" placeholder="3000" type="number" data-testid="input-incentives" />
                      </div>
                    </div>
                  </div>

                  {/* Leave & Attendance */}
                  <div>
                    <h4 className="font-medium mb-3">Leave & Attendance</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="working-days">Working Days</Label>
                        <Input id="working-days" placeholder="22" type="number" data-testid="input-working-days" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="present-days">Present Days</Label>
                        <Input id="present-days" placeholder="20" type="number" data-testid="input-present-days" />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="paid-leaves">Paid Leaves Taken</Label>
                        <Input id="paid-leaves" placeholder="2" type="number" data-testid="input-paid-leaves" />
                      </div>
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button className="flex-1" data-testid="calculate-advanced-payroll-button">
                      <Calculator className="h-4 w-4 mr-2" />
                      Calculate Advanced Payroll
                    </Button>
                    <Button variant="outline" data-testid="save-template-button">
                      <FileText className="h-4 w-4 mr-2" />
                      Save Template
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Payroll Analytics */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card data-testid="department-payroll-breakdown">
                <CardHeader>
                  <CardTitle>Department-wise Payroll</CardTitle>
                  <CardDescription>Monthly payroll distribution by department</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {[
                      { dept: 'Care Services', amount: 4500000, staff: 89, percentage: 43 },
                      { dept: 'Medical Team', amount: 2800000, staff: 34, percentage: 27 },
                      { dept: 'Administration', amount: 1200000, staff: 28, percentage: 11 },
                      { dept: 'Operations', amount: 980000, staff: 45, percentage: 9 },
                      { dept: 'Support Staff', amount: 720000, staff: 38, percentage: 7 },
                      { dept: 'Management', amount: 330000, staff: 8, percentage: 3 }
                    ].map((item, index) => (
                      <div key={index} className="space-y-2">
                        <div className="flex justify-between items-center">
                          <span className="text-sm font-medium">{item.dept}</span>
                          <div className="text-right">
                            <span className="text-sm font-bold">₹{(item.amount / 100000).toFixed(1)}L</span>
                            <p className="text-xs text-muted-foreground">{item.staff} staff</p>
                          </div>
                        </div>
                        <Progress value={item.percentage} className="h-2" />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="payroll-trends">
                <CardHeader>
                  <CardTitle>Payroll Trends & Benefits</CardTitle>
                  <CardDescription>Monthly trends and benefits analysis</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="p-3 border rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">EPF Contributions</span>
                        <span className="text-sm font-bold">₹1.26L</span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Employee: ₹63K | Employer: ₹63K
                      </div>
                    </div>
                    
                    <div className="p-3 border rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">ESI Contributions</span>
                        <span className="text-sm font-bold">₹31.5K</span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Employee: ₹10.5K | Employer: ₹21K
                      </div>
                    </div>
                    
                    <div className="p-3 border rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">TDS Deducted</span>
                        <span className="text-sm font-bold">₹1.89L</span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Average rate: 18% | 156 employees affected
                      </div>
                    </div>
                    
                    <div className="p-3 border rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Professional Tax</span>
                        <span className="text-sm font-bold">₹46.8K</span>
                      </div>
                      <div className="text-xs text-muted-foreground">
                        ₹200 per employee (234 eligible)
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Recent Payroll Runs - Enhanced */}
            {payrollData && (
              <Card data-testid="enhanced-payroll-runs">
                <CardHeader>
                  <CardTitle>Recent Payroll Processing</CardTitle>
                  <CardDescription>Latest payroll runs with detailed breakdown and compliance status</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {payrollData.map((run: any) => (
                      <div key={run.id} className="p-4 border rounded-lg">
                        <div className="flex items-center justify-between mb-3">
                          <div>
                            <span className="font-medium text-lg">{run.runName}</span>
                            <p className="text-sm text-muted-foreground">
                              {run.totalStaff} staff • Pay Date: {new Date(run.payDate).toLocaleDateString()}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="font-bold text-xl">₹{(run.totalNetPay / 100000).toFixed(1)}L</p>
                            <Badge variant={run.status === 'approved' ? 'default' : 'secondary'}>
                              {run.status}
                            </Badge>
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-3">
                          <div className="text-center p-2 bg-green-50 rounded">
                            <p className="text-xs text-muted-foreground">EPF Contribution</p>
                            <p className="font-medium">₹{(run.totalEpfContribution / 1000).toFixed(0)}K</p>
                          </div>
                          <div className="text-center p-2 bg-blue-50 rounded">
                            <p className="text-xs text-muted-foreground">ESI Contribution</p>
                            <p className="font-medium">₹{(run.totalEsiContribution / 1000).toFixed(0)}K</p>
                          </div>
                          <div className="text-center p-2 bg-orange-50 rounded">
                            <p className="text-xs text-muted-foreground">TDS Deducted</p>
                            <p className="font-medium">₹{(run.totalTdsDeducted / 1000).toFixed(0)}K</p>
                          </div>
                          <div className="text-center p-2 bg-purple-50 rounded">
                            <p className="text-xs text-muted-foreground">Professional Tax</p>
                            <p className="font-medium">₹{((run.totalStaff * 200) / 1000).toFixed(0)}K</p>
                          </div>
                        </div>
                        
                        <div className="flex gap-2 mt-3">
                          <Button size="sm" variant="outline" data-testid={`view-details-${run.id}`}>
                            <Eye className="h-4 w-4 mr-1" />
                            View Details
                          </Button>
                          <Button size="sm" variant="outline" data-testid={`download-payslips-${run.id}`}>
                            <Download className="h-4 w-4 mr-1" />
                            Download Payslips
                          </Button>
                          <Button size="sm" variant="outline" data-testid={`compliance-report-${run.id}`}>
                            <FileText className="h-4 w-4 mr-1" />
                            Compliance Report
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </TabsContent>

          <TabsContent value="expenses" className="space-y-4">
            {/* Expense Management */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <Card data-testid="total-expenses">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Expenses</CardTitle>
                  <Receipt className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">₹{expenseData?.totalExpenses ? (expenseData.totalExpenses / 100000).toFixed(1) : '0'}L</div>
                  <p className="text-xs text-muted-foreground">
                    <span className={expenseData?.expenseGrowth >= 0 ? 'text-red-500' : 'text-green-500'}>
                      {expenseData?.expenseGrowth >= 0 ? '+' : ''}{expenseData?.expenseGrowth || 0}%
                    </span> from last month
                  </p>
                </CardContent>
              </Card>

              <Card data-testid="pending-approvals">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{expenseData?.pendingApprovals || 0}</div>
                  <p className="text-xs text-muted-foreground">₹{expenseData?.pendingAmount ? (expenseData.pendingAmount / 1000).toFixed(0) : '0'}K value</p>
                </CardContent>
              </Card>

              <Card data-testid="expense-categories">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Top Category</CardTitle>
                  <PieChart className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{expenseData?.topCategory?.name || 'Staff Costs'}</div>
                  <p className="text-xs text-muted-foreground">{expenseData?.topCategory?.percentage || 65}% of total</p>
                </CardContent>
              </Card>
            </div>

            {/* Expense Categories Breakdown */}
            <Card data-testid="expense-breakdown">
              <CardHeader>
                <CardTitle>Expense Categories</CardTitle>
                <CardDescription>Monthly expense breakdown by category</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(expenseData?.categories || [
                    { name: 'Staff Costs', amount: 850000, percentage: 65, trend: 2.5 },
                    { name: 'Medical Supplies', amount: 180000, percentage: 14, trend: -1.2 },
                    { name: 'Equipment Maintenance', amount: 120000, percentage: 9, trend: 3.1 },
                    { name: 'Facility Costs', amount: 80000, percentage: 6, trend: 0.5 },
                    { name: 'Training & Development', amount: 50000, percentage: 4, trend: 8.2 },
                    { name: 'Other Expenses', amount: 25000, percentage: 2, trend: -2.1 }
                  ]).map((category: any, index: number) => (
                    <div key={index} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">{category.name}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-sm text-muted-foreground">₹{(category.amount / 1000).toFixed(0)}K</span>
                          <span className={`text-xs flex items-center ${category.trend >= 0 ? 'text-red-500' : 'text-green-500'}`}>
                            {category.trend >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                            {Math.abs(category.trend)}%
                          </span>
                        </div>
                      </div>
                      <Progress value={category.percentage} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="budgets" className="space-y-4">
            {/* Budget Management */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card data-testid="total-budget">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Annual Budget</CardTitle>
                  <Target className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">₹{budgetData?.annualBudget ? (budgetData.annualBudget / 10000000).toFixed(1) : '1.5'}Cr</div>
                  <p className="text-xs text-muted-foreground">{budgetData?.utilized || 68}% utilized</p>
                </CardContent>
              </Card>

              <Card data-testid="budget-variance">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Budget Variance</CardTitle>
                  <BarChart3 className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className={`text-2xl font-bold ${budgetData?.variance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                    {budgetData?.variance >= 0 ? '+' : ''}₹{budgetData?.variance ? (Math.abs(budgetData.variance) / 100000).toFixed(1) : '2.3'}L
                  </div>
                  <p className="text-xs text-muted-foreground">{budgetData?.variance >= 0 ? 'Under' : 'Over'} budget</p>
                </CardContent>
              </Card>

              <Card data-testid="forecast-accuracy">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Forecast Accuracy</CardTitle>
                  <Brain className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{budgetData?.forecastAccuracy || 94}%</div>
                  <p className="text-xs text-muted-foreground">Last 6 months avg</p>
                </CardContent>
              </Card>

              <Card data-testid="budget-alerts">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Budget Alerts</CardTitle>
                  <AlertTriangle className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-orange-600">{budgetData?.alerts || 3}</div>
                  <p className="text-xs text-muted-foreground">Require attention</p>
                </CardContent>
              </Card>
            </div>

            {/* Budget vs Actual by Department */}
            <Card data-testid="budget-vs-actual">
              <CardHeader>
                <CardTitle>Budget vs Actual by Department</CardTitle>
                <CardDescription>Current month performance against budget</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(budgetData?.departments || [
                    { name: 'Operations', budget: 1200000, actual: 1150000, variance: 4.2 },
                    { name: 'Human Resources', budget: 800000, actual: 825000, variance: -3.1 },
                    { name: 'Medical', budget: 600000, actual: 580000, variance: 3.3 },
                    { name: 'Administration', budget: 400000, actual: 420000, variance: -5.0 },
                    { name: 'Marketing', budget: 300000, actual: 285000, variance: 5.0 },
                    { name: 'IT & Technology', budget: 200000, actual: 195000, variance: 2.5 }
                  ]).map((dept: any, index: number) => (
                    <div key={index} className="space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">{dept.name}</span>
                        <div className="flex items-center gap-4">
                          <span className="text-xs text-muted-foreground">
                            Budget: ₹{(dept.budget / 100000).toFixed(1)}L | Actual: ₹{(dept.actual / 100000).toFixed(1)}L
                          </span>
                          <Badge variant={dept.variance >= 0 ? "default" : "destructive"}>
                            {dept.variance >= 0 ? '+' : ''}{dept.variance}%
                          </Badge>
                        </div>
                      </div>
                      <Progress value={(dept.actual / dept.budget) * 100} className="h-2" />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="reports" className="space-y-4">
            {/* Financial Reports */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <Card data-testid="profit-loss">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5" />
                    Profit & Loss Summary
                  </CardTitle>
                  <CardDescription>Current month P&L overview</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Total Revenue</span>
                      <span className="text-green-600 font-bold">₹{revenueAnalytics?.totalRevenue ? (revenueAnalytics.totalRevenue / 100000).toFixed(1) : '15.2'}L</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium">Total Expenses</span>
                      <span className="text-red-600 font-bold">₹{expenseData?.totalExpenses ? (expenseData.totalExpenses / 100000).toFixed(1) : '13.1'}L</span>
                    </div>
                    <hr />
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-bold">Net Profit</span>
                      <span className="text-blue-600 font-bold text-lg">₹{((revenueAnalytics?.totalRevenue || 1520000) - (expenseData?.totalExpenses || 1310000)) / 100000}L</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-muted-foreground">Profit Margin</span>
                      <span className="text-xs font-medium">{(((revenueAnalytics?.totalRevenue || 1520000) - (expenseData?.totalExpenses || 1310000)) / (revenueAnalytics?.totalRevenue || 1520000) * 100).toFixed(1)}%</span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card data-testid="revenue-breakdown">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <PieChart className="h-5 w-5" />
                    Revenue Breakdown
                  </CardTitle>
                  <CardDescription>Revenue by service type</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {(revenueAnalytics?.breakdown || [
                      { service: 'Personal Care', amount: 680000, percentage: 45 },
                      { service: 'Medical Care', amount: 456000, percentage: 30 },
                      { service: 'Physiotherapy', amount: 228000, percentage: 15 },
                      { service: 'Nursing Care', amount: 152000, percentage: 10 }
                    ]).map((item: any, index: number) => (
                      <div key={index} className="space-y-1">
                        <div className="flex justify-between items-center">
                          <span className="text-sm">{item.service}</span>
                          <span className="text-sm font-medium">₹{(item.amount / 100000).toFixed(1)}L</span>
                        </div>
                        <Progress value={item.percentage} className="h-2" />
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Quick Report Generation */}
            <Card data-testid="report-generation">
              <CardHeader>
                <CardTitle>Generate Financial Reports</CardTitle>
                <CardDescription>Create detailed financial reports for analysis</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="report-type">Report Type</Label>
                    <Select>
                      <SelectTrigger data-testid="select-report-type">
                        <SelectValue placeholder="Select report type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="pl">Profit & Loss</SelectItem>
                        <SelectItem value="balance-sheet">Balance Sheet</SelectItem>
                        <SelectItem value="cashflow">Cash Flow Statement</SelectItem>
                        <SelectItem value="budget-variance">Budget Variance</SelectItem>
                        <SelectItem value="cost-center">Cost Center Analysis</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="report-period">Period</Label>
                    <Select>
                      <SelectTrigger data-testid="select-report-period">
                        <SelectValue placeholder="Select period" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="current-month">Current Month</SelectItem>
                        <SelectItem value="last-month">Last Month</SelectItem>
                        <SelectItem value="quarter">This Quarter</SelectItem>
                        <SelectItem value="year">This Year</SelectItem>
                        <SelectItem value="custom">Custom Range</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="cost-center">Cost Center</Label>
                    <Select>
                      <SelectTrigger data-testid="select-cost-center">
                        <SelectValue placeholder="All centers" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all">All Centers</SelectItem>
                        <SelectItem value="operations">Operations</SelectItem>
                        <SelectItem value="medical">Medical</SelectItem>
                        <SelectItem value="admin">Administration</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button data-testid="generate-report-button">
                    <FileText className="h-4 w-4 mr-2" />
                    Generate Report
                  </Button>
                  <Button variant="outline" data-testid="schedule-report-button">
                    <Calendar className="h-4 w-4 mr-2" />
                    Schedule Report
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="cashflow" className="space-y-4">
            {/* Cash Flow Management */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
              <Card data-testid="current-balance">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Current Balance</CardTitle>
                  <Wallet className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">₹{cashflowData?.currentBalance ? (cashflowData.currentBalance / 100000).toFixed(1) : '45.8'}L</div>
                  <p className="text-xs text-muted-foreground">Across all accounts</p>
                </CardContent>
              </Card>

              <Card data-testid="monthly-inflow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Monthly Inflow</CardTitle>
                  <TrendingUp className="h-4 w-4 text-green-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-green-600">₹{cashflowData?.monthlyInflow ? (cashflowData.monthlyInflow / 100000).toFixed(1) : '38.2'}L</div>
                  <p className="text-xs text-muted-foreground">+12% from last month</p>
                </CardContent>
              </Card>

              <Card data-testid="monthly-outflow">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Monthly Outflow</CardTitle>
                  <TrendingDown className="h-4 w-4 text-red-500" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-red-600">₹{cashflowData?.monthlyOutflow ? (cashflowData.monthlyOutflow / 100000).toFixed(1) : '35.1'}L</div>
                  <p className="text-xs text-muted-foreground">+5% from last month</p>
                </CardContent>
              </Card>

              <Card data-testid="projected-balance">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">30-Day Projection</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-blue-600">₹{cashflowData?.projectedBalance ? (cashflowData.projectedBalance / 100000).toFixed(1) : '48.9'}L</div>
                  <p className="text-xs text-muted-foreground">Based on trends</p>
                </CardContent>
              </Card>
            </div>

            {/* Cash Flow Forecast */}
            <Card data-testid="cashflow-forecast">
              <CardHeader>
                <CardTitle>90-Day Cash Flow Forecast</CardTitle>
                <CardDescription>Projected cash position based on historical data and confirmed transactions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {(cashflowData?.forecast || [
                    { month: 'Month 1', opening: 4580000, inflow: 3820000, outflow: 3510000, closing: 4890000 },
                    { month: 'Month 2', opening: 4890000, inflow: 3950000, outflow: 3620000, closing: 5220000 },
                    { month: 'Month 3', opening: 5220000, inflow: 4100000, outflow: 3750000, closing: 5570000 }
                  ]).map((forecast: any, index: number) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium">{forecast.month}</span>
                        <span className="text-sm font-bold">Closing: ₹{(forecast.closing / 100000).toFixed(1)}L</span>
                      </div>
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Opening:</span>
                          <p className="font-medium">₹{(forecast.opening / 100000).toFixed(1)}L</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Inflow:</span>
                          <p className="font-medium text-green-600">+₹{(forecast.inflow / 100000).toFixed(1)}L</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Outflow:</span>
                          <p className="font-medium text-red-600">-₹{(forecast.outflow / 100000).toFixed(1)}L</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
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