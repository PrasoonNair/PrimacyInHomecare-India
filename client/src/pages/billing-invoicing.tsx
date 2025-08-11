import { useState } from "react";
import DashboardLayout from "@/components/layout/dashboard-layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FileTextIcon, CreditCardIcon, ShieldIcon, BellIcon, BarChart3Icon, SettingsIcon } from "lucide-react";
import { InvoiceGeneration } from "@/components/billing/InvoiceGeneration";
import { PaymentTracking } from "@/components/billing/PaymentTracking";
import { InsuranceClaimManagement } from "@/components/billing/InsuranceClaimManagement";
import { BillingReports } from "@/components/billing/BillingReports";
import { PaymentReminders } from "@/components/billing/PaymentReminders";
import { FinancialReconciliation } from "@/components/billing/FinancialReconciliation";
import { XeroIntegration } from "@/components/billing/XeroIntegration";
import { useQuery } from "@tanstack/react-query";

export default function BillingInvoicingPage() {
  const [activeTab, setActiveTab] = useState("invoice-generation");

  // Fetch billing overview data
  const { data: invoiceStats = {} } = useQuery({
    queryKey: ["/api/billing/stats"],
  });

  const { data: overdueInvoices = [] } = useQuery({
    queryKey: ["/api/invoices/overdue"],
  });

  const { data: pendingClaims = [] } = useQuery({
    queryKey: ["/api/insurance-claims", { status: "pending" }],
  });

  const { data: xeroStatus = {} } = useQuery({
    queryKey: ["/api/xero/status"],
  });

  return (
    <DashboardLayout>
      <div className="space-y-6" data-testid="billing-invoicing-container">
        {/* Header */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              Billing & Invoicing
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              Comprehensive financial management with XERO integration
            </p>
          </div>
          
          {/* XERO Integration Status */}
          <div className="flex items-center gap-3">
            <Badge 
              variant={xeroStatus.isConnected ? "default" : "destructive"}
              className="flex items-center gap-1"
            >
              <SettingsIcon className="w-3 h-3" />
              XERO {xeroStatus.isConnected ? "Connected" : "Disconnected"}
            </Badge>
          </div>
        </div>

        {/* Quick Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Invoiced</CardTitle>
              <FileTextIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{invoiceStats.totalInvoiced || 0}</div>
              <p className="text-xs text-muted-foreground">
                +{invoiceStats.invoiceGrowth || 0}% from last month
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Payments Received</CardTitle>
              <CreditCardIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{invoiceStats.totalPaid || 0}</div>
              <p className="text-xs text-muted-foreground">
                {invoiceStats.paymentRate || 0}% collection rate
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Outstanding Amount</CardTitle>
              <BellIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600">₹{invoiceStats.totalOutstanding || 0}</div>
              <p className="text-xs text-muted-foreground">
                {overdueInvoices.length} overdue invoices
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Insurance Claims</CardTitle>
              <ShieldIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">₹{invoiceStats.totalClaims || 0}</div>
              <p className="text-xs text-muted-foreground">
                {pendingClaims.length} pending claims
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6">
            <TabsTrigger value="invoice-generation" className="flex items-center gap-2">
              <FileTextIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Invoice Generation</span>
              <span className="sm:hidden">Invoices</span>
            </TabsTrigger>
            <TabsTrigger value="payment-tracking" className="flex items-center gap-2">
              <CreditCardIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Payment Tracking</span>
              <span className="sm:hidden">Payments</span>
            </TabsTrigger>
            <TabsTrigger value="insurance-claims" className="flex items-center gap-2">
              <ShieldIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Insurance Claims</span>
              <span className="sm:hidden">Claims</span>
            </TabsTrigger>
            <TabsTrigger value="billing-reports" className="flex items-center gap-2">
              <BarChart3Icon className="w-4 h-4" />
              <span className="hidden sm:inline">Billing Reports</span>
              <span className="sm:hidden">Reports</span>
            </TabsTrigger>
            <TabsTrigger value="payment-reminders" className="flex items-center gap-2">
              <BellIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Payment Reminders</span>
              <span className="sm:hidden">Reminders</span>
            </TabsTrigger>
            <TabsTrigger value="reconciliation" className="flex items-center gap-2">
              <SettingsIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Reconciliation</span>
              <span className="sm:hidden">Reconcile</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="invoice-generation" className="space-y-6">
            <InvoiceGeneration />
          </TabsContent>

          <TabsContent value="payment-tracking" className="space-y-6">
            <PaymentTracking />
          </TabsContent>

          <TabsContent value="insurance-claims" className="space-y-6">
            <InsuranceClaimManagement />
          </TabsContent>

          <TabsContent value="billing-reports" className="space-y-6">
            <BillingReports />
          </TabsContent>

          <TabsContent value="payment-reminders" className="space-y-6">
            <PaymentReminders />
          </TabsContent>

          <TabsContent value="reconciliation" className="space-y-6">
            <FinancialReconciliation />
            <XeroIntegration />
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}