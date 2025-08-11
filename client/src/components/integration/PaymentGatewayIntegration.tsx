import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  CreditCard, 
  Settings, 
  Plus, 
  RefreshCw,
  CheckCircle,
  XCircle,
  AlertTriangle,
  DollarSign,
  TrendingUp,
  Shield,
  Key,
  Globe,
  BarChart3
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface PaymentGateway {
  id: string;
  name: string;
  provider: "stripe" | "razorpay" | "payu" | "ccavenue" | "paypal" | "square" | "paytm" | "other";
  status: "active" | "inactive" | "testing" | "error";
  environment: "sandbox" | "production";
  currency: string[];
  country: string;
  configuration: {
    apiVersion: string;
    webhookUrl: string;
    returnUrl: string;
    cancelUrl: string;
    enableRecurring: boolean;
    enable3DSecure: boolean;
    autoCapture: boolean;
  };
  credentials: {
    hasPublicKey: boolean;
    hasSecretKey: boolean;
    hasWebhookSecret: boolean;
    expiresAt?: string;
  };
  fees: {
    transactionFee: number;
    percentageFee: number;
    setupFee: number;
    monthlyFee: number;
  };
  limits: {
    minAmount: number;
    maxAmount: number;
    dailyLimit: number;
    monthlyLimit: number;
  };
  supportedMethods: string[];
  compliance: {
    pciCompliant: boolean;
    kycRequired: boolean;
    amlCompliant: boolean;
    certifications: string[];
  };
}

interface PaymentTransaction {
  id: string;
  gatewayId: string;
  gatewayName: string;
  transactionId: string;
  amount: number;
  currency: string;
  status: "pending" | "processing" | "completed" | "failed" | "cancelled" | "refunded";
  paymentMethod: string;
  customerName: string;
  customerEmail: string;
  description: string;
  createdAt: string;
  completedAt?: string;
  failureReason?: string;
  fees: {
    gatewayFee: number;
    processingFee: number;
    totalFee: number;
  };
  metadata: {
    orderId?: string;
    invoiceId?: string;
    patientId?: string;
    serviceType?: string;
  };
}

interface PaymentAnalytics {
  totalTransactions: number;
  totalAmount: number;
  successRate: number;
  averageAmount: number;
  totalFees: number;
  byStatus: {
    completed: number;
    pending: number;
    failed: number;
    refunded: number;
  };
  byMethod: Record<string, number>;
  byGateway: Record<string, number>;
  dailyTrend: Array<{
    date: string;
    amount: number;
    transactions: number;
  }>;
}

export default function PaymentGatewayIntegration() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showTestDialog, setShowTestDialog] = useState(false);
  const [selectedGateway, setSelectedGateway] = useState<PaymentGateway | null>(null);
  const [testAmount, setTestAmount] = useState("100");

  // Fetch payment gateways
  const { data: gateways = [], isLoading: gatewaysLoading } = useQuery({
    queryKey: ["/api/integrations/payment-gateways"],
    queryFn: () => apiRequest("GET", "/api/integrations/payment-gateways").then(res => res.json())
  });

  // Fetch payment transactions
  const { data: transactions = [], isLoading: transactionsLoading } = useQuery({
    queryKey: ["/api/integrations/payment-transactions"],
    queryFn: () => apiRequest("GET", "/api/integrations/payment-transactions").then(res => res.json())
  });

  // Fetch payment analytics
  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ["/api/integrations/payment-analytics"],
    queryFn: () => apiRequest("GET", "/api/integrations/payment-analytics").then(res => res.json())
  });

  // Add gateway mutation
  const addGatewayMutation = useMutation({
    mutationFn: (gatewayData: any) =>
      apiRequest("POST", "/api/integrations/payment-gateways", gatewayData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/integrations/payment-gateways"] });
      setShowAddDialog(false);
      toast({
        title: "Payment Gateway Added",
        description: "Payment gateway has been configured successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to add payment gateway. Please check configuration.",
        variant: "destructive",
      });
    }
  });

  // Test payment mutation
  const testPaymentMutation = useMutation({
    mutationFn: (testData: any) =>
      apiRequest("POST", "/api/integrations/test-payment", testData),
    onSuccess: () => {
      toast({
        title: "Test Payment Successful",
        description: "Payment gateway test completed successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Test Payment Failed",
        description: "Payment gateway test failed. Check configuration.",
        variant: "destructive",
      });
    }
  });

  const mockGateways: PaymentGateway[] = [
    {
      id: "1",
      name: "Razorpay Healthcare",
      provider: "razorpay",
      status: "active",
      environment: "production",
      currency: ["INR"],
      country: "India",
      configuration: {
        apiVersion: "v1",
        webhookUrl: "https://mycareterm.com/webhooks/razorpay",
        returnUrl: "https://mycareterm.com/payment/success",
        cancelUrl: "https://mycareterm.com/payment/cancel",
        enableRecurring: true,
        enable3DSecure: true,
        autoCapture: true
      },
      credentials: {
        hasPublicKey: true,
        hasSecretKey: true,
        hasWebhookSecret: true
      },
      fees: {
        transactionFee: 2,
        percentageFee: 2.0,
        setupFee: 0,
        monthlyFee: 0
      },
      limits: {
        minAmount: 100,
        maxAmount: 1000000,
        dailyLimit: 5000000,
        monthlyLimit: 50000000
      },
      supportedMethods: ["card", "netbanking", "upi", "wallet", "emi"],
      compliance: {
        pciCompliant: true,
        kycRequired: true,
        amlCompliant: true,
        certifications: ["PCI DSS", "RBI Approved"]
      }
    },
    {
      id: "2",
      name: "Stripe International",
      provider: "stripe",
      status: "active",
      environment: "production",
      currency: ["USD", "EUR", "GBP", "INR"],
      country: "Global",
      configuration: {
        apiVersion: "2023-10-16",
        webhookUrl: "https://mycareterm.com/webhooks/stripe",
        returnUrl: "https://mycareterm.com/payment/success",
        cancelUrl: "https://mycareterm.com/payment/cancel",
        enableRecurring: true,
        enable3DSecure: true,
        autoCapture: false
      },
      credentials: {
        hasPublicKey: true,
        hasSecretKey: true,
        hasWebhookSecret: true
      },
      fees: {
        transactionFee: 0,
        percentageFee: 2.9,
        setupFee: 0,
        monthlyFee: 0
      },
      limits: {
        minAmount: 50,
        maxAmount: 99999999,
        dailyLimit: 10000000,
        monthlyLimit: 100000000
      },
      supportedMethods: ["card", "bank_transfer", "wallet"],
      compliance: {
        pciCompliant: true,
        kycRequired: false,
        amlCompliant: true,
        certifications: ["PCI DSS Level 1", "SOC 2 Type II"]
      }
    },
    {
      id: "3",
      name: "PayU India Test",
      provider: "payu",
      status: "testing",
      environment: "sandbox",
      currency: ["INR"],
      country: "India",
      configuration: {
        apiVersion: "v1",
        webhookUrl: "https://mycareterm.com/webhooks/payu",
        returnUrl: "https://mycareterm.com/payment/success",
        cancelUrl: "https://mycareterm.com/payment/cancel",
        enableRecurring: false,
        enable3DSecure: true,
        autoCapture: true
      },
      credentials: {
        hasPublicKey: true,
        hasSecretKey: false,
        hasWebhookSecret: false
      },
      fees: {
        transactionFee: 5,
        percentageFee: 2.3,
        setupFee: 1000,
        monthlyFee: 500
      },
      limits: {
        minAmount: 100,
        maxAmount: 200000,
        dailyLimit: 1000000,
        monthlyLimit: 10000000
      },
      supportedMethods: ["card", "netbanking", "upi"],
      compliance: {
        pciCompliant: true,
        kycRequired: true,
        amlCompliant: false,
        certifications: ["PCI DSS"]
      }
    }
  ];

  const mockTransactions: PaymentTransaction[] = [
    {
      id: "1",
      gatewayId: "1",
      gatewayName: "Razorpay Healthcare",
      transactionId: "pay_MkL8A9X2YZ3b4c",
      amount: 2500,
      currency: "INR",
      status: "completed",
      paymentMethod: "card",
      customerName: "Ramesh Patel",
      customerEmail: "ramesh.patel@email.com",
      description: "Consultation fee - Dr. Priya Sharma",
      createdAt: "2025-01-11T14:30:00Z",
      completedAt: "2025-01-11T14:32:00Z",
      fees: {
        gatewayFee: 50,
        processingFee: 5,
        totalFee: 55
      },
      metadata: {
        orderId: "ORD-2025-001234",
        patientId: "patient_123",
        serviceType: "consultation"
      }
    },
    {
      id: "2",
      gatewayId: "2",
      gatewayName: "Stripe International",
      transactionId: "pi_3MkL8A9X2YZ3b4c",
      amount: 150,
      currency: "USD",
      status: "completed",
      paymentMethod: "card",
      customerName: "John Smith",
      customerEmail: "john.smith@email.com",
      description: "Telemedicine consultation",
      createdAt: "2025-01-11T12:15:00Z",
      completedAt: "2025-01-11T12:16:00Z",
      fees: {
        gatewayFee: 4.35,
        processingFee: 0.30,
        totalFee: 4.65
      },
      metadata: {
        orderId: "ORD-2025-001235",
        patientId: "patient_456",
        serviceType: "telemedicine"
      }
    },
    {
      id: "3",
      gatewayId: "1",
      gatewayName: "Razorpay Healthcare",
      transactionId: "pay_NkL8A9X2YZ3b4d",
      amount: 5000,
      currency: "INR",
      status: "failed",
      paymentMethod: "upi",
      customerName: "Sushma Krishnan",
      customerEmail: "sushma.krishnan@email.com",
      description: "Health package payment",
      createdAt: "2025-01-11T10:20:00Z",
      failureReason: "Insufficient funds",
      fees: {
        gatewayFee: 0,
        processingFee: 0,
        totalFee: 0
      },
      metadata: {
        orderId: "ORD-2025-001236",
        patientId: "patient_789",
        serviceType: "package"
      }
    }
  ];

  const mockAnalytics: PaymentAnalytics = {
    totalTransactions: 567,
    totalAmount: 1234567,
    successRate: 94.5,
    averageAmount: 2178,
    totalFees: 24691,
    byStatus: {
      completed: 536,
      pending: 12,
      failed: 15,
      refunded: 4
    },
    byMethod: {
      card: 340,
      upi: 156,
      netbanking: 45,
      wallet: 26
    },
    byGateway: {
      "Razorpay Healthcare": 423,
      "Stripe International": 144
    },
    dailyTrend: [
      { date: "2025-01-05", amount: 45000, transactions: 23 },
      { date: "2025-01-06", amount: 67000, transactions: 34 },
      { date: "2025-01-07", amount: 52000, transactions: 28 },
      { date: "2025-01-08", amount: 78000, transactions: 41 },
      { date: "2025-01-09", amount: 89000, transactions: 47 },
      { date: "2025-01-10", amount: 95000, transactions: 52 },
      { date: "2025-01-11", amount: 112000, transactions: 61 }
    ]
  };

  const displayGateways = gateways.length > 0 ? gateways : mockGateways;
  const displayTransactions = transactions.length > 0 ? transactions : mockTransactions;
  const displayAnalytics = analytics || mockAnalytics;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-green-100 text-green-800";
      case "inactive": return "bg-gray-100 text-gray-800";
      case "testing": return "bg-yellow-100 text-yellow-800";
      case "error": return "bg-red-100 text-red-800";
      case "completed": return "bg-green-100 text-green-800";
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "failed": return "bg-red-100 text-red-800";
      case "processing": return "bg-blue-100 text-blue-800";
      case "cancelled": return "bg-gray-100 text-gray-800";
      case "refunded": return "bg-purple-100 text-purple-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getProviderIcon = (provider: string) => {
    switch (provider) {
      case "razorpay": return "💙";
      case "stripe": return "💜";
      case "payu": return "🟢";
      case "ccavenue": return "🔵";
      case "paypal": return "💛";
      case "paytm": return "🔷";
      default: return "💳";
    }
  };

  const formatCurrency = (amount: number, currency: string) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Payment Gateway Integration</h3>
          <p className="text-gray-600 dark:text-gray-300">Manage payment processing and gateway configurations</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Gateway
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add Payment Gateway</DialogTitle>
                <DialogDescription>
                  Configure a new payment gateway integration
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Gateway Name</Label>
                    <Input placeholder="e.g., Razorpay Healthcare" />
                  </div>
                  <div>
                    <Label>Provider</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select provider" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="razorpay">Razorpay</SelectItem>
                        <SelectItem value="stripe">Stripe</SelectItem>
                        <SelectItem value="payu">PayU</SelectItem>
                        <SelectItem value="ccavenue">CCAvenue</SelectItem>
                        <SelectItem value="paypal">PayPal</SelectItem>
                        <SelectItem value="square">Square</SelectItem>
                        <SelectItem value="paytm">Paytm</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Environment</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select environment" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="sandbox">Sandbox (Testing)</SelectItem>
                        <SelectItem value="production">Production</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>Currency</Label>
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Select currency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="INR">INR - Indian Rupee</SelectItem>
                        <SelectItem value="USD">USD - US Dollar</SelectItem>
                        <SelectItem value="EUR">EUR - Euro</SelectItem>
                        <SelectItem value="GBP">GBP - British Pound</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <Label>Webhook URL</Label>
                  <Input placeholder="https://yourapp.com/webhooks/payment" />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Return URL</Label>
                    <Input placeholder="https://yourapp.com/payment/success" />
                  </div>
                  <div>
                    <Label>Cancel URL</Label>
                    <Input placeholder="https://yourapp.com/payment/cancel" />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Transaction Fee (%)</Label>
                    <Input type="number" placeholder="2.5" step="0.1" />
                  </div>
                  <div>
                    <Label>Fixed Fee (per transaction)</Label>
                    <Input type="number" placeholder="2" />
                  </div>
                </div>
                
                <div className="space-y-3">
                  <Label>Configuration Options</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {["Enable Recurring Payments", "Enable 3D Secure", "Auto Capture", "KYC Required"].map((option) => (
                      <div key={option} className="flex items-center space-x-2">
                        <input type="checkbox" id={option} />
                        <Label htmlFor={option} className="text-sm">
                          {option}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowAddDialog(false)}>
                  Cancel
                </Button>
                <Button onClick={() => setShowAddDialog(false)}>
                  Add Gateway
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          
          <Dialog open={showTestDialog} onOpenChange={setShowTestDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <CreditCard className="h-4 w-4 mr-2" />
                Test Payment
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Test Payment</DialogTitle>
                <DialogDescription>
                  Test a payment gateway with a sample transaction
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Payment Gateway</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select gateway" />
                    </SelectTrigger>
                    <SelectContent>
                      {displayGateways.filter(g => g.status === 'active' || g.status === 'testing').map((gateway) => (
                        <SelectItem key={gateway.id} value={gateway.id}>
                          {gateway.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Test Amount</Label>
                  <Input 
                    type="number"
                    placeholder="100"
                    value={testAmount}
                    onChange={(e) => setTestAmount(e.target.value)}
                  />
                </div>
                
                <div>
                  <Label>Currency</Label>
                  <Select defaultValue="INR">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="INR">INR</SelectItem>
                      <SelectItem value="USD">USD</SelectItem>
                      <SelectItem value="EUR">EUR</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Payment Method</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="card">Credit/Debit Card</SelectItem>
                      <SelectItem value="upi">UPI</SelectItem>
                      <SelectItem value="netbanking">Net Banking</SelectItem>
                      <SelectItem value="wallet">Wallet</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowTestDialog(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={() => {
                    testPaymentMutation.mutate({
                      amount: parseFloat(testAmount),
                      currency: 'INR'
                    });
                  }}
                  disabled={testPaymentMutation.isPending}
                >
                  <CreditCard className="h-4 w-4 mr-2" />
                  Test Payment
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          
          <Button variant="outline">
            <BarChart3 className="h-4 w-4 mr-2" />
            Analytics
          </Button>
        </div>
      </div>

      {/* Payment Analytics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Revenue</p>
                <p className="text-2xl font-bold text-green-600">
                  {formatCurrency(displayAnalytics.totalAmount, 'INR')}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Transactions</p>
                <p className="text-2xl font-bold text-blue-600">{displayAnalytics.totalTransactions}</p>
              </div>
              <CreditCard className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Success Rate</p>
                <p className="text-2xl font-bold text-purple-600">{displayAnalytics.successRate}%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Avg Amount</p>
                <p className="text-2xl font-bold text-orange-600">
                  {formatCurrency(displayAnalytics.averageAmount, 'INR')}
                </p>
              </div>
              <BarChart3 className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Fees</p>
                <p className="text-2xl font-bold text-red-600">
                  {formatCurrency(displayAnalytics.totalFees, 'INR')}
                </p>
              </div>
              <DollarSign className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Payment Gateway Tabs */}
      <Tabs defaultValue="gateways" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="gateways">Payment Gateways</TabsTrigger>
          <TabsTrigger value="transactions">Transactions</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        {/* Payment Gateways */}
        <TabsContent value="gateways" className="space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {gatewaysLoading ? (
              <div className="col-span-2 text-center py-8">Loading payment gateways...</div>
            ) : displayGateways.length === 0 ? (
              <div className="col-span-2 text-center py-8">
                <CreditCard className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium mb-2">No payment gateways configured</h3>
                <p className="text-gray-500 mb-4">Add payment gateways to process healthcare payments</p>
                <Button onClick={() => setShowAddDialog(true)}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add First Gateway
                </Button>
              </div>
            ) : (
              displayGateways.map((gateway) => (
                <Card key={gateway.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-3">
                        <div className="text-3xl">{getProviderIcon(gateway.provider)}</div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-semibold">{gateway.name}</h4>
                            <Badge className={getStatusColor(gateway.status)}>
                              {gateway.status}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {gateway.environment}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">
                            {gateway.provider} • {gateway.country}
                          </p>
                          <div className="text-sm text-gray-500">
                            Currencies: {gateway.currency.join(', ')}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      {/* Credentials Status */}
                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${
                            gateway.credentials.hasPublicKey ? 'bg-green-500' : 'bg-red-500'
                          }`}></div>
                          <span>Public Key</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${
                            gateway.credentials.hasSecretKey ? 'bg-green-500' : 'bg-red-500'
                          }`}></div>
                          <span>Secret Key</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${
                            gateway.credentials.hasWebhookSecret ? 'bg-green-500' : 'bg-red-500'
                          }`}></div>
                          <span>Webhook</span>
                        </div>
                      </div>
                      
                      {/* Fees and Limits */}
                      <div className="grid grid-cols-2 gap-4">
                        <div>
                          <h5 className="font-medium text-sm mb-2">Fees</h5>
                          <div className="space-y-1 text-sm text-gray-600">
                            <div>Transaction: {gateway.fees.percentageFee}% + ₹{gateway.fees.transactionFee}</div>
                            {gateway.fees.monthlyFee > 0 && (
                              <div>Monthly: ₹{gateway.fees.monthlyFee}</div>
                            )}
                          </div>
                        </div>
                        <div>
                          <h5 className="font-medium text-sm mb-2">Limits</h5>
                          <div className="space-y-1 text-sm text-gray-600">
                            <div>Min: {formatCurrency(gateway.limits.minAmount, gateway.currency[0])}</div>
                            <div>Max: {formatCurrency(gateway.limits.maxAmount, gateway.currency[0])}</div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Payment Methods */}
                      <div>
                        <h5 className="font-medium text-sm mb-2">Supported Methods</h5>
                        <div className="flex flex-wrap gap-1">
                          {gateway.supportedMethods.map((method) => (
                            <Badge key={method} variant="outline" className="text-xs">
                              {method}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      
                      {/* Compliance */}
                      <div>
                        <h5 className="font-medium text-sm mb-2">Compliance</h5>
                        <div className="flex flex-wrap gap-1">
                          {gateway.compliance.pciCompliant && (
                            <Badge className="bg-green-100 text-green-800 text-xs">
                              <Shield className="h-3 w-3 mr-1" />
                              PCI DSS
                            </Badge>
                          )}
                          {gateway.compliance.certifications.map((cert) => (
                            <Badge key={cert} variant="outline" className="text-xs">
                              {cert}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      
                      {gateway.status === 'error' && (
                        <Alert className="border-red-200 bg-red-50">
                          <AlertTriangle className="h-4 w-4 text-red-600" />
                          <AlertTitle className="text-red-800">Gateway Error</AlertTitle>
                          <AlertDescription className="text-red-700">
                            Payment gateway is experiencing issues. Check credentials and configuration.
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>
                    
                    <div className="flex gap-2 mt-6 pt-4 border-t">
                      <Button size="sm">
                        <Settings className="h-3 w-3 mr-1" />
                        Configure
                      </Button>
                      <Button variant="outline" size="sm" disabled={gateway.status === 'error'}>
                        <CreditCard className="h-3 w-3 mr-1" />
                        Test
                      </Button>
                      <Button variant="outline" size="sm">
                        <RefreshCw className="h-3 w-3 mr-1" />
                        Sync
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Recent Transactions */}
        <TabsContent value="transactions" className="space-y-4">
          <div className="space-y-4">
            {transactionsLoading ? (
              <div className="text-center py-8">Loading transactions...</div>
            ) : displayTransactions.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <CreditCard className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No transactions found</h3>
                  <p className="text-gray-500">Payment transactions will appear here when processed</p>
                </CardContent>
              </Card>
            ) : (
              displayTransactions.map((transaction) => (
                <Card key={transaction.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-medium">{transaction.description}</h4>
                          <Badge className={getStatusColor(transaction.status)}>
                            {transaction.status}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {transaction.paymentMethod}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-sm text-gray-600 mb-4">
                          <div>
                            <strong>Amount:</strong> {formatCurrency(transaction.amount, transaction.currency)}
                          </div>
                          <div>
                            <strong>Customer:</strong> {transaction.customerName}
                          </div>
                          <div>
                            <strong>Gateway:</strong> {transaction.gatewayName}
                          </div>
                          <div>
                            <strong>Date:</strong> {new Date(transaction.createdAt).toLocaleDateString()}
                          </div>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600">
                          <div>
                            <strong>Transaction ID:</strong>
                            <code className="ml-1 text-xs bg-gray-100 px-1 rounded">{transaction.transactionId}</code>
                          </div>
                          <div>
                            <strong>Fees:</strong> {formatCurrency(transaction.fees.totalFee, transaction.currency)}
                          </div>
                          <div>
                            <strong>Net Amount:</strong> {formatCurrency(transaction.amount - transaction.fees.totalFee, transaction.currency)}
                          </div>
                        </div>
                        
                        {transaction.failureReason && (
                          <div className="mt-3 p-2 bg-red-50 border border-red-200 rounded text-sm text-red-700">
                            <strong>Failure Reason:</strong> {transaction.failureReason}
                          </div>
                        )}
                        
                        {transaction.metadata && (
                          <div className="mt-3">
                            <div className="flex flex-wrap gap-1">
                              {transaction.metadata.orderId && (
                                <Badge variant="outline" className="text-xs">
                                  Order: {transaction.metadata.orderId}
                                </Badge>
                              )}
                              {transaction.metadata.serviceType && (
                                <Badge variant="outline" className="text-xs">
                                  {transaction.metadata.serviceType}
                                </Badge>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Analytics */}
        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Payment Status Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(displayAnalytics.byStatus).map(([status, count]) => (
                    <div key={status} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge className={getStatusColor(status)}>
                          {status}
                        </Badge>
                      </div>
                      <span className="font-medium">{count}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Payment Methods</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(displayAnalytics.byMethod).map(([method, count]) => (
                    <div key={method} className="flex items-center justify-between">
                      <span className="capitalize">{method}</span>
                      <span className="font-medium">{count}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Gateway Performance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {Object.entries(displayAnalytics.byGateway).map(([gateway, count]) => (
                    <div key={gateway} className="flex items-center justify-between">
                      <span>{gateway}</span>
                      <span className="font-medium">{count}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Daily Trend (Last 7 Days)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {displayAnalytics.dailyTrend.map((day) => (
                    <div key={day.date} className="flex items-center justify-between text-sm">
                      <span>{new Date(day.date).toLocaleDateString()}</span>
                      <div className="text-right">
                        <div className="font-medium">{formatCurrency(day.amount, 'INR')}</div>
                        <div className="text-gray-600">{day.transactions} transactions</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}