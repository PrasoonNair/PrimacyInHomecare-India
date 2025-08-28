import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart3, TrendingUp, Download, Calendar, IndianRupee, Users, FileText } from "lucide-react";
import { useQuery } from "@tanstack/react-query";

// Type definitions for billing data
interface BillingReportData {
  totalRevenue: number;
  revenueGrowth: number;
  totalInvoices: number;
  averageInvoiceValue: number;
  collectionRate: number;
  collectedAmount: number;
  activeClients: number;
  paidOnTime: number;
  avgRevenuePerClient: number;
  totalGST: number;
  cgst: number;
  sgst: number;
  igst: number;
}

interface MonthlyTrend {
  month: string;
  revenue: number;
  invoices: number;
  collections: number;
}

interface ClientBreakdown {
  clientName: string;
  revenue: number;
  invoices: number;
  percentage: number;
}

export function BillingReports() {
  const [reportPeriod, setReportPeriod] = useState("monthly");
  const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7));
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString());

  // Fetch billing report data
  const { data: reportData = {} as BillingReportData, isLoading } = useQuery<BillingReportData>({
    queryKey: ["/api/billing/reports", { period: reportPeriod, month: selectedMonth, year: selectedYear }],
  });

  const { data: monthlyTrends = [] as MonthlyTrend[] } = useQuery<MonthlyTrend[]>({
    queryKey: ["/api/billing/monthly-trends"],
  });

  const { data: clientBreakdown = [] as ClientBreakdown[] } = useQuery<ClientBreakdown[]>({
    queryKey: ["/api/billing/client-breakdown"],
  });

  const generateReport = () => {
    const reportParams = {
      period: reportPeriod,
      month: selectedMonth,
      year: selectedYear,
    };
    
    // This would trigger a download of the PDF/Excel report
    window.open(`/api/billing/reports/download?${new URLSearchParams(reportParams)}`, '_blank');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            Billing Reports & Analytics
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            Comprehensive financial reporting and revenue analytics
          </p>
        </div>
        
        <Button onClick={generateReport} className="flex items-center gap-2">
          <Download className="w-4 h-4" />
          Export Report
        </Button>
      </div>

      {/* Report Controls */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg">Report Configuration</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <Label>Report Period</Label>
              <Select value={reportPeriod} onValueChange={setReportPeriod}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="daily">Daily</SelectItem>
                  <SelectItem value="weekly">Weekly</SelectItem>
                  <SelectItem value="monthly">Monthly</SelectItem>
                  <SelectItem value="quarterly">Quarterly</SelectItem>
                  <SelectItem value="yearly">Yearly</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            {reportPeriod === "monthly" && (
              <div>
                <Label>Month</Label>
                <Input
                  type="month"
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                />
              </div>
            )}
            
            <div>
              <Label>Year</Label>
              <Select value={selectedYear} onValueChange={setSelectedYear}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {Array.from({ length: 5 }, (_, i) => new Date().getFullYear() - i).map(year => (
                    <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-end">
              <Button variant="outline" className="w-full">
                <BarChart3 className="w-4 h-4 mr-2" />
                Generate Report
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <IndianRupee className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{(reportData.totalRevenue || 0).toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              <TrendingUp className="inline w-3 h-3 mr-1" />
              +{reportData.revenueGrowth || 0}% from last period
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Invoices Issued</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{reportData.totalInvoices || 0}</div>
            <p className="text-xs text-muted-foreground">
              {reportData.averageInvoiceValue || 0} avg. value
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Collection Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{reportData.collectionRate || 0}%</div>
            <p className="text-xs text-muted-foreground">
              ₹{(reportData.collectedAmount || 0).toLocaleString()} collected
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Clients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{reportData.activeClients || 0}</div>
            <p className="text-xs text-muted-foreground">
              ₹{(reportData.avgRevenuePerClient || 0).toLocaleString()} avg/client
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Revenue Trends Chart */}
      <Card>
        <CardHeader>
          <CardTitle>Revenue Trends</CardTitle>
          <CardDescription>Monthly revenue and collection patterns</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="h-64 flex items-center justify-center">
              <div className="text-gray-500">Loading chart data...</div>
            </div>
          ) : monthlyTrends.length > 0 ? (
            <div className="h-64 w-full">
              {/* Placeholder for chart - would integrate with recharts */}
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900 dark:to-purple-900 h-full rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <BarChart3 className="w-16 h-16 text-blue-500 mx-auto mb-4" />
                  <p className="text-gray-600 dark:text-gray-300">
                    Revenue trend visualization would appear here
                  </p>
                  <p className="text-sm text-gray-500 mt-2">
                    {monthlyTrends.length} months of data available
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="h-64 flex items-center justify-center text-gray-500">
              No trend data available for selected period
            </div>
          )}
        </CardContent>
      </Card>

      {/* Client Revenue Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Top Clients by Revenue</CardTitle>
            <CardDescription>Highest revenue generating clients this period</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {clientBreakdown.slice(0, 10).map((client: any, index: number) => (
                <div key={client.id} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900 rounded-full flex items-center justify-center text-sm font-medium">
                      {index + 1}
                    </div>
                    <div>
                      <div className="font-medium">{client.name}</div>
                      <div className="text-sm text-gray-500">{client.invoiceCount} invoices</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="font-semibold">₹{(client.totalRevenue || 0).toLocaleString()}</div>
                    <div className="text-sm text-gray-500">{client.percentage}% of total</div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Service Category Breakdown</CardTitle>
            <CardDescription>Revenue distribution by service types</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {[
                { category: "In-Home Care", amount: 450000, percentage: 45 },
                { category: "Medical Consultation", amount: 280000, percentage: 28 },
                { category: "Physiotherapy", amount: 150000, percentage: 15 },
                { category: "Medication Management", amount: 80000, percentage: 8 },
                { category: "Emergency Services", amount: 40000, percentage: 4 }
              ].map((service) => (
                <div key={service.category} className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium">{service.category}</span>
                    <span className="text-sm font-semibold">₹{service.amount.toLocaleString()}</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${service.percentage}%` }}
                    ></div>
                  </div>
                  <div className="text-xs text-gray-500 text-right">
                    {service.percentage}% of total revenue
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payment Method Analysis */}
      <Card>
        <CardHeader>
          <CardTitle>Payment Method Analysis</CardTitle>
          <CardDescription>Breakdown of payment methods and processing times</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { method: "UPI", count: 45, amount: 180000, avgTime: "Instant" },
              { method: "Bank Transfer", count: 32, amount: 320000, avgTime: "1-2 days" },
              { method: "Credit/Debit Card", count: 28, amount: 140000, avgTime: "Instant" },
              { method: "Cash", count: 15, amount: 60000, avgTime: "Instant" },
              { method: "Cheque", count: 8, amount: 80000, avgTime: "3-5 days" },
              { method: "Online Payment", count: 22, amount: 110000, avgTime: "Instant" }
            ].map((payment) => (
              <div key={payment.method} className="text-center p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <div className="text-lg font-semibold">{payment.method}</div>
                <div className="text-2xl font-bold text-blue-600 my-2">
                  ₹{payment.amount.toLocaleString()}
                </div>
                <div className="text-sm text-gray-600">
                  {payment.count} transactions
                </div>
                <div className="text-xs text-gray-500 mt-1">
                  Avg. processing: {payment.avgTime}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* GST Summary */}
      <Card>
        <CardHeader>
          <CardTitle>GST Summary</CardTitle>
          <CardDescription>Tax collection and compliance overview</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="text-center p-4 bg-green-50 dark:bg-green-900 rounded-lg">
              <div className="text-sm font-medium text-green-800 dark:text-green-200">Total GST Collected</div>
              <div className="text-2xl font-bold text-green-600">₹{(reportData.totalGST || 0).toLocaleString()}</div>
            </div>
            <div className="text-center p-4 bg-blue-50 dark:bg-blue-900 rounded-lg">
              <div className="text-sm font-medium text-blue-800 dark:text-blue-200">CGST</div>
              <div className="text-2xl font-bold text-blue-600">₹{(reportData.cgst || 0).toLocaleString()}</div>
            </div>
            <div className="text-center p-4 bg-purple-50 dark:bg-purple-900 rounded-lg">
              <div className="text-sm font-medium text-purple-800 dark:text-purple-200">SGST</div>
              <div className="text-2xl font-bold text-purple-600">₹{(reportData.sgst || 0).toLocaleString()}</div>
            </div>
            <div className="text-center p-4 bg-orange-50 dark:bg-orange-900 rounded-lg">
              <div className="text-sm font-medium text-orange-800 dark:text-orange-200">IGST</div>
              <div className="text-2xl font-bold text-orange-600">₹{(reportData.igst || 0).toLocaleString()}</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}