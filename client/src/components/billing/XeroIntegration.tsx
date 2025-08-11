import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Settings, Link, Unlink, RefreshCw, CheckCircle, XCircle, AlertTriangle, Clock } from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";

const xeroSettingsSchema = z.object({
  organizationName: z.string().min(1, "Organization name is required"),
  syncFrequency: z.string().min(1, "Sync frequency is required"),
  autoSyncEnabled: z.boolean(),
  defaultTaxRate: z.string().min(1, "Tax rate is required"),
});

type XeroSettingsFormData = z.infer<typeof xeroSettingsSchema>;

export function XeroIntegration() {
  const [isConnecting, setIsConnecting] = useState(false);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<XeroSettingsFormData>({
    resolver: zodResolver(xeroSettingsSchema),
    defaultValues: {
      syncFrequency: "daily",
      autoSyncEnabled: true,
      defaultTaxRate: "18.00",
    },
  });

  // Fetch XERO settings
  const { data: xeroSettings, isLoading } = useQuery({
    queryKey: ["/api/xero/settings"],
  });

  // Fetch XERO connection status
  const { data: connectionStatus = {} } = useQuery({
    queryKey: ["/api/xero/status"],
  });

  // Fetch sync history
  const { data: syncHistory = [] } = useQuery({
    queryKey: ["/api/xero/sync-history"],
  });

  // Fetch pending sync items
  const { data: pendingSyncItems = [] } = useQuery({
    queryKey: ["/api/xero/pending-sync"],
  });

  // Connect to XERO mutation
  const connectXeroMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/xero/connect"),
    onSuccess: (data) => {
      if (data.authUrl) {
        window.open(data.authUrl, '_blank', 'width=800,height=600');
      }
      toast({
        title: "XERO Connection Initiated",
        description: "Please complete the authorization in the new window.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/xero/status"] });
    },
    onError: (error: any) => {
      toast({
        title: "Connection Error",
        description: error.message || "Failed to connect to XERO",
        variant: "destructive",
      });
    },
  });

  // Disconnect from XERO mutation
  const disconnectXeroMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/xero/disconnect"),
    onSuccess: () => {
      toast({
        title: "XERO Disconnected",
        description: "Successfully disconnected from XERO.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/xero/status"] });
      queryClient.invalidateQueries({ queryKey: ["/api/xero/settings"] });
    },
  });

  // Update XERO settings mutation
  const updateSettingsMutation = useMutation({
    mutationFn: (data: XeroSettingsFormData) => apiRequest("PUT", "/api/xero/settings", data),
    onSuccess: () => {
      toast({
        title: "Settings Updated",
        description: "XERO integration settings have been updated.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/xero/settings"] });
    },
  });

  // Manual sync mutation
  const manualSyncMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/xero/sync"),
    onSuccess: () => {
      toast({
        title: "Sync Initiated",
        description: "Manual sync with XERO has been started.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/xero/sync-history"] });
      queryClient.invalidateQueries({ queryKey: ["/api/xero/pending-sync"] });
    },
  });

  // Test connection mutation
  const testConnectionMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/xero/test"),
    onSuccess: () => {
      toast({
        title: "Connection Test Successful",
        description: "XERO connection is working properly.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Connection Test Failed",
        description: error.message || "XERO connection test failed",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: XeroSettingsFormData) => {
    updateSettingsMutation.mutate(data);
  };

  const connectToXero = async () => {
    setIsConnecting(true);
    try {
      await connectXeroMutation.mutateAsync();
    } finally {
      setIsConnecting(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'disconnected': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'error': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      case 'syncing': return <RefreshCw className="w-4 h-4 text-blue-500 animate-spin" />;
      default: return <Clock className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'connected': return 'bg-green-100 text-green-800';
      case 'disconnected': return 'bg-red-100 text-red-800';
      case 'error': return 'bg-yellow-100 text-yellow-800';
      case 'syncing': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            XERO Integration
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            Connect and sync your financial data with XERO accounting software
          </p>
        </div>
        
        <div className="flex gap-2">
          {connectionStatus.isConnected ? (
            <>
              <Button 
                variant="outline" 
                onClick={() => testConnectionMutation.mutate()}
                disabled={testConnectionMutation.isPending}
              >
                Test Connection
              </Button>
              <Button 
                onClick={() => manualSyncMutation.mutate()}
                disabled={manualSyncMutation.isPending}
                className="flex items-center gap-2"
              >
                <Sync className={`w-4 h-4 ${manualSyncMutation.isPending ? 'animate-spin' : ''}`} />
                Manual Sync
              </Button>
            </>
          ) : (
            <Button 
              onClick={connectToXero}
              disabled={isConnecting}
              className="flex items-center gap-2"
            >
              <Link className="w-4 h-4" />
              {isConnecting ? "Connecting..." : "Connect to XERO"}
            </Button>
          )}
        </div>
      </div>

      {/* Connection Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5" />
            XERO Connection Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {getStatusIcon(connectionStatus.status)}
              <div>
                <div className="font-medium">
                  {connectionStatus.isConnected ? "Connected" : "Not Connected"}
                </div>
                <div className="text-sm text-gray-500">
                  {connectionStatus.organizationName || "No organization linked"}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <Badge className={getStatusColor(connectionStatus.status)}>
                {connectionStatus.status || "Unknown"}
              </Badge>
              {connectionStatus.isConnected && (
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => disconnectXeroMutation.mutate()}
                  disabled={disconnectXeroMutation.isPending}
                >
                  <Unlink className="w-4 h-4 mr-2" />
                  Disconnect
                </Button>
              )}
            </div>
          </div>
          
          {connectionStatus.lastSyncAt && (
            <div className="mt-4 text-sm text-gray-600">
              Last synchronized: {new Date(connectionStatus.lastSyncAt).toLocaleString()}
            </div>
          )}
          
          {connectionStatus.error && (
            <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded text-red-700">
              <strong>Error:</strong> {connectionStatus.error}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Integration Settings */}
      {connectionStatus.isConnected && (
        <Card>
          <CardHeader>
            <CardTitle>Integration Settings</CardTitle>
            <CardDescription>Configure how data syncs between your system and XERO</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="organizationName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Organization Name</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="Your organization name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="syncFrequency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Sync Frequency</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="manual">Manual Only</SelectItem>
                            <SelectItem value="hourly">Hourly</SelectItem>
                            <SelectItem value="daily">Daily</SelectItem>
                            <SelectItem value="weekly">Weekly</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="defaultTaxRate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Default GST Rate (%)</FormLabel>
                        <FormControl>
                          <Input {...field} placeholder="18.00" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="autoSyncEnabled"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Auto Sync</FormLabel>
                          <div className="text-sm text-muted-foreground">
                            Automatically sync data based on frequency
                          </div>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex justify-end">
                  <Button type="submit" disabled={updateSettingsMutation.isPending}>
                    {updateSettingsMutation.isPending ? "Saving..." : "Save Settings"}
                  </Button>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      )}

      {/* Pending Sync Items */}
      {connectionStatus.isConnected && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Pending Sync Items</span>
              <Badge variant="outline">{pendingSyncItems.length} items</Badge>
            </CardTitle>
            <CardDescription>Items waiting to be synchronized with XERO</CardDescription>
          </CardHeader>
          <CardContent>
            {pendingSyncItems.length === 0 ? (
              <div className="text-center py-8">
                <CheckCircle className="w-12 h-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                  All Items Synced
                </h3>
                <p className="text-gray-600 dark:text-gray-300">
                  No pending items waiting for synchronization
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {pendingSyncItems.map((item: any) => (
                  <div key={item.id} className="flex items-center justify-between p-3 border rounded">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(item.status)}
                      <div>
                        <div className="font-medium">{item.type}: {item.reference}</div>
                        <div className="text-sm text-gray-500">
                          Created: {new Date(item.createdAt).toLocaleDateString()}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <div className="font-medium">₹{item.amount.toLocaleString()}</div>
                        {item.error && (
                          <div className="text-xs text-red-500">Error: {item.error}</div>
                        )}
                      </div>
                      <Button variant="outline" size="sm">
                        Retry Sync
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Sync History */}
      {connectionStatus.isConnected && (
        <Card>
          <CardHeader>
            <CardTitle>Sync History</CardTitle>
            <CardDescription>Recent synchronization activities with XERO</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {syncHistory.length === 0 ? (
                <div className="text-center py-8 text-gray-500">
                  No sync history available
                </div>
              ) : (
                syncHistory.map((sync: any, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3 border rounded">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(sync.status)}
                      <div>
                        <div className="font-medium">{sync.type} Sync</div>
                        <div className="text-sm text-gray-500">
                          {new Date(sync.timestamp).toLocaleString()}
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">
                        {sync.itemsProcessed} items processed
                      </div>
                      <div className="text-sm text-gray-500">
                        Duration: {sync.duration}
                      </div>
                      {sync.errors && sync.errors.length > 0 && (
                        <div className="text-xs text-red-500">
                          {sync.errors.length} errors
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* XERO Features Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Integration Features</CardTitle>
          <CardDescription>What gets synchronized with XERO</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[
              { feature: "Invoices", description: "Automatic invoice creation and status updates", enabled: true },
              { feature: "Payments", description: "Payment recording and reconciliation", enabled: true },
              { feature: "Clients", description: "Customer contact synchronization", enabled: true },
              { feature: "Tax Calculations", description: "GST and tax rate management", enabled: true },
              { feature: "Financial Reports", description: "Automated financial reporting", enabled: false },
              { feature: "Bank Reconciliation", description: "Automated bank statement matching", enabled: false }
            ].map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded">
                <div className="flex items-center gap-3">
                  {item.enabled ? (
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  ) : (
                    <Clock className="w-4 h-4 text-gray-400" />
                  )}
                  <div>
                    <div className="font-medium">{item.feature}</div>
                    <div className="text-sm text-gray-500">{item.description}</div>
                  </div>
                </div>
                <Badge variant={item.enabled ? "default" : "secondary"}>
                  {item.enabled ? "Active" : "Coming Soon"}
                </Badge>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}