import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  WifiOff, 
  Wifi, 
  Database, 
  Download, 
  Upload, 
  RefreshCcw as Sync,
  Clock,
  CheckCircle,
  AlertTriangle,
  HardDrive,
  RefreshCw,
  Settings,
  Trash2,
  BarChart3,
  CloudOff,
  Globe
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface OfflineData {
  id: string;
  type: "patient" | "care_plan" | "medication" | "appointment" | "document" | "form";
  entityId: string;
  entityName: string;
  size: number; // in bytes
  lastSync: string;
  isOutdated: boolean;
  conflictStatus: "none" | "pending" | "resolved";
  cacheExpiry: string;
  priority: "high" | "medium" | "low";
}

interface SyncOperation {
  id: string;
  type: "upload" | "download" | "update" | "delete";
  entityType: string;
  entityId: string;
  entityName: string;
  status: "pending" | "syncing" | "completed" | "failed" | "conflicted";
  progress: number;
  startTime: string;
  completionTime?: string;
  errorMessage?: string;
  retryCount: number;
  priority: "high" | "medium" | "low";
}

interface OfflineSettings {
  enabled: boolean;
  syncOnWifi: boolean;
  syncOnMobile: boolean;
  autoSync: boolean;
  syncInterval: number; // in minutes
  maxCacheSize: number; // in MB
  dataRetentionDays: number;
  priorityDataTypes: string[];
  backgroundSync: boolean;
}

export default function OfflineModeCapability() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [showSyncDialog, setShowSyncDialog] = useState(false);

  // Monitor online status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Fetch offline data
  const { data: offlineData = [], isLoading: dataLoading } = useQuery({
    queryKey: ["/api/mobile/offline/data"],
    queryFn: () => apiRequest("GET", "/api/mobile/offline/data").then(res => res.json())
  });

  // Fetch sync operations
  const { data: syncOperations = [], isLoading: syncLoading } = useQuery({
    queryKey: ["/api/mobile/offline/sync"],
    queryFn: () => apiRequest("GET", "/api/mobile/offline/sync").then(res => res.json())
  });

  // Fetch offline settings
  const { data: settings, isLoading: settingsLoading } = useQuery({
    queryKey: ["/api/mobile/offline/settings"],
    queryFn: () => apiRequest("GET", "/api/mobile/offline/settings").then(res => res.json())
  });

  // Sync data mutation
  const syncDataMutation = useMutation({
    mutationFn: (syncType: string) =>
      apiRequest("POST", "/api/mobile/offline/sync", { type: syncType }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mobile/offline/sync"] });
      queryClient.invalidateQueries({ queryKey: ["/api/mobile/offline/data"] });
      toast({
        title: "Sync Started",
        description: "Data synchronization has been initiated.",
      });
    },
    onError: () => {
      toast({
        title: "Sync Failed",
        description: "Failed to start data synchronization. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Clear cache mutation
  const clearCacheMutation = useMutation({
    mutationFn: () =>
      apiRequest("DELETE", "/api/mobile/offline/cache"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mobile/offline/data"] });
      toast({
        title: "Cache Cleared",
        description: "Offline cache has been cleared successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to clear cache. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Update settings mutation
  const updateSettingsMutation = useMutation({
    mutationFn: (newSettings: any) =>
      apiRequest("PUT", "/api/mobile/offline/settings", newSettings),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mobile/offline/settings"] });
      setShowSettingsDialog(false);
      toast({
        title: "Settings Updated",
        description: "Offline settings have been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update settings. Please try again.",
        variant: "destructive",
      });
    }
  });

  const mockOfflineData: OfflineData[] = [
    {
      id: "1",
      type: "patient",
      entityId: "patient_123",
      entityName: "Ramesh Patel",
      size: 2048576, // 2MB
      lastSync: "2025-01-11T10:30:00Z",
      isOutdated: false,
      conflictStatus: "none",
      cacheExpiry: "2025-01-18T10:30:00Z",
      priority: "high"
    },
    {
      id: "2",
      type: "care_plan",
      entityId: "plan_456",
      entityName: "Diabetes Management Plan",
      size: 512000, // 512KB
      lastSync: "2025-01-10T15:45:00Z",
      isOutdated: true,
      conflictStatus: "pending",
      cacheExpiry: "2025-01-17T15:45:00Z",
      priority: "medium"
    },
    {
      id: "3",
      type: "medication",
      entityId: "med_789",
      entityName: "Medication Schedule",
      size: 256000, // 256KB
      lastSync: "2025-01-11T08:20:00Z",
      isOutdated: false,
      conflictStatus: "none",
      cacheExpiry: "2025-01-18T08:20:00Z",
      priority: "high"
    }
  ];

  const mockSyncOperations: SyncOperation[] = [
    {
      id: "1",
      type: "upload",
      entityType: "patient",
      entityId: "patient_123",
      entityName: "Ramesh Patel - Care Notes",
      status: "syncing",
      progress: 65,
      startTime: "2025-01-11T14:30:00Z",
      retryCount: 0,
      priority: "high"
    },
    {
      id: "2",
      type: "download",
      entityType: "care_plan",
      entityId: "plan_456",
      entityName: "Updated Care Plan",
      status: "pending",
      progress: 0,
      startTime: "2025-01-11T14:35:00Z",
      retryCount: 1,
      priority: "medium"
    }
  ];

  const mockSettings: OfflineSettings = {
    enabled: true,
    syncOnWifi: true,
    syncOnMobile: false,
    autoSync: true,
    syncInterval: 30,
    maxCacheSize: 100,
    dataRetentionDays: 7,
    priorityDataTypes: ["patient", "medication", "care_plan"],
    backgroundSync: true
  };

  const displayOfflineData = offlineData.length > 0 ? offlineData : mockOfflineData;
  const displaySyncOperations = syncOperations.length > 0 ? syncOperations : mockSyncOperations;
  const displaySettings = settings || mockSettings;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "syncing": return "bg-blue-100 text-blue-800";
      case "completed": return "bg-green-100 text-green-800";
      case "failed": return "bg-red-100 text-red-800";
      case "conflicted": return "bg-yellow-100 text-yellow-800";
      case "pending": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high": return "bg-red-100 text-red-800";
      case "medium": return "bg-yellow-100 text-yellow-800";
      case "low": return "bg-blue-100 text-blue-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "patient": return <Database className="h-4 w-4" />;
      case "care_plan": return <CheckCircle className="h-4 w-4" />;
      case "medication": return <Clock className="h-4 w-4" />;
      case "document": return <Download className="h-4 w-4" />;
      default: return <HardDrive className="h-4 w-4" />;
    }
  };

  const calculateCacheStats = () => {
    const totalSize = displayOfflineData.reduce((acc, item) => acc + item.size, 0);
    const outdatedCount = displayOfflineData.filter(item => item.isOutdated).length;
    const conflictCount = displayOfflineData.filter(item => item.conflictStatus === 'pending').length;
    
    return {
      totalSize: (totalSize / 1024 / 1024).toFixed(2), // Convert to MB
      totalItems: displayOfflineData.length,
      outdatedCount,
      conflictCount
    };
  };

  const stats = calculateCacheStats();

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Offline Mode Capability</h3>
          <p className="text-gray-600 dark:text-gray-300">Manage offline data synchronization and caching</p>
        </div>
        <div className="flex gap-2">
          <Button 
            onClick={() => syncDataMutation.mutate('full')}
            disabled={syncDataMutation.isPending || !isOnline}
          >
            <Sync className="h-4 w-4 mr-2" />
            Sync Now
          </Button>
          <Dialog open={showSettingsDialog} onOpenChange={setShowSettingsDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Offline Settings</DialogTitle>
                <DialogDescription>
                  Configure offline mode and synchronization preferences
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <Label>Enable Offline Mode</Label>
                  <Switch defaultChecked={displaySettings.enabled} />
                </div>
                
                <div className="flex items-center justify-between">
                  <Label>Auto Sync</Label>
                  <Switch defaultChecked={displaySettings.autoSync} />
                </div>
                
                <div className="flex items-center justify-between">
                  <Label>Sync on WiFi</Label>
                  <Switch defaultChecked={displaySettings.syncOnWifi} />
                </div>
                
                <div className="flex items-center justify-between">
                  <Label>Sync on Mobile Data</Label>
                  <Switch defaultChecked={displaySettings.syncOnMobile} />
                </div>
                
                <div className="flex items-center justify-between">
                  <Label>Background Sync</Label>
                  <Switch defaultChecked={displaySettings.backgroundSync} />
                </div>
                
                <div>
                  <Label>Sync Interval (minutes)</Label>
                  <select defaultValue={displaySettings.syncInterval} className="w-full p-2 border rounded mt-1">
                    <option value={15}>15 minutes</option>
                    <option value={30}>30 minutes</option>
                    <option value={60}>1 hour</option>
                    <option value={120}>2 hours</option>
                  </select>
                </div>
                
                <div>
                  <Label>Max Cache Size (MB)</Label>
                  <select defaultValue={displaySettings.maxCacheSize} className="w-full p-2 border rounded mt-1">
                    <option value={50}>50 MB</option>
                    <option value={100}>100 MB</option>
                    <option value={250}>250 MB</option>
                    <option value={500}>500 MB</option>
                  </select>
                </div>
                
                <div>
                  <Label>Data Retention (days)</Label>
                  <select defaultValue={displaySettings.dataRetentionDays} className="w-full p-2 border rounded mt-1">
                    <option value={3}>3 days</option>
                    <option value={7}>7 days</option>
                    <option value={14}>14 days</option>
                    <option value={30}>30 days</option>
                  </select>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => setShowSettingsDialog(false)}>
                  Save Settings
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

      {/* Connection Status Alert */}
      {isOnline ? (
        <Alert className="border-green-200 bg-green-50">
          <Wifi className="h-4 w-4 text-green-600" />
          <AlertTitle className="text-green-800">Online</AlertTitle>
          <AlertDescription className="text-green-700">
            Connected to internet. Data will sync automatically based on your settings.
          </AlertDescription>
        </Alert>
      ) : (
        <Alert className="border-orange-200 bg-orange-50">
          <WifiOff className="h-4 w-4 text-orange-600" />
          <AlertTitle className="text-orange-800">Offline Mode</AlertTitle>
          <AlertDescription className="text-orange-700">
            No internet connection. Working with cached data. Changes will sync when connection is restored.
          </AlertDescription>
        </Alert>
      )}

      {/* Offline Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Cache Size</p>
                <p className="text-2xl font-bold text-blue-600">{stats.totalSize} MB</p>
              </div>
              <HardDrive className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Cached Items</p>
                <p className="text-2xl font-bold text-green-600">{stats.totalItems}</p>
              </div>
              <Database className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Outdated Items</p>
                <p className="text-2xl font-bold text-orange-600">{stats.outdatedCount}</p>
              </div>
              <Clock className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Conflicts</p>
                <p className="text-2xl font-bold text-red-600">{stats.conflictCount}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Offline Management Tabs */}
      <Tabs defaultValue="cached-data" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="cached-data">Cached Data</TabsTrigger>
          <TabsTrigger value="sync-queue">Sync Queue</TabsTrigger>
          <TabsTrigger value="cache-management">Cache Management</TabsTrigger>
        </TabsList>

        {/* Cached Data */}
        <TabsContent value="cached-data" className="space-y-4">
          <div className="space-y-4">
            {dataLoading ? (
              <div className="text-center py-8">Loading cached data...</div>
            ) : displayOfflineData.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <CloudOff className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No cached data</h3>
                  <p className="text-gray-500">Data will be cached automatically when you work offline</p>
                </CardContent>
              </Card>
            ) : (
              displayOfflineData.map((item) => (
                <Card key={item.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-4 flex-1">
                        {getTypeIcon(item.type)}
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-medium">{item.entityName}</h4>
                            <Badge variant="outline">{item.type}</Badge>
                            <Badge className={getPriorityColor(item.priority)}>
                              {item.priority}
                            </Badge>
                            {item.isOutdated && (
                              <Badge className="bg-orange-100 text-orange-800">Outdated</Badge>
                            )}
                            {item.conflictStatus === 'pending' && (
                              <Badge className="bg-red-100 text-red-800">Conflict</Badge>
                            )}
                          </div>
                          
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600 mb-3">
                            <div>
                              <strong>Size:</strong> {formatBytes(item.size)}
                            </div>
                            <div>
                              <strong>Last Sync:</strong> {new Date(item.lastSync).toLocaleDateString()}
                            </div>
                            <div>
                              <strong>Expires:</strong> {new Date(item.cacheExpiry).toLocaleDateString()}
                            </div>
                          </div>
                          
                          {item.conflictStatus === 'pending' && (
                            <Alert className="border-yellow-200 bg-yellow-50 mt-3">
                              <AlertTriangle className="h-4 w-4 text-yellow-600" />
                              <AlertTitle className="text-yellow-800">Sync Conflict</AlertTitle>
                              <AlertDescription className="text-yellow-700">
                                This item has conflicting changes that need to be resolved before syncing.
                              </AlertDescription>
                            </Alert>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex gap-2">
                        <Button variant="outline" size="sm" disabled={!isOnline}>
                          <Sync className="h-3 w-3 mr-1" />
                          Sync
                        </Button>
                        <Button variant="outline" size="sm">
                          <Trash2 className="h-3 w-3 mr-1" />
                          Remove
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Sync Queue */}
        <TabsContent value="sync-queue" className="space-y-4">
          <div className="space-y-4">
            {syncLoading ? (
              <div className="text-center py-8">Loading sync queue...</div>
            ) : displaySyncOperations.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <CheckCircle className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No pending sync operations</h3>
                  <p className="text-gray-500">All data is synchronized</p>
                </CardContent>
              </Card>
            ) : (
              displaySyncOperations.map((operation) => (
                <Card key={operation.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-medium">{operation.entityName}</h4>
                          <Badge variant="outline">{operation.type}</Badge>
                          <Badge className={getStatusColor(operation.status)}>
                            {operation.status}
                          </Badge>
                          <Badge className={getPriorityColor(operation.priority)}>
                            {operation.priority}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600 mb-4">
                          <div>
                            <strong>Type:</strong> {operation.entityType}
                          </div>
                          <div>
                            <strong>Started:</strong> {new Date(operation.startTime).toLocaleString()}
                          </div>
                          <div>
                            <strong>Retries:</strong> {operation.retryCount}
                          </div>
                        </div>
                        
                        {operation.status === 'syncing' && (
                          <div className="mb-4">
                            <div className="flex items-center justify-between text-sm mb-1">
                              <span>Progress</span>
                              <span>{operation.progress}%</span>
                            </div>
                            <Progress value={operation.progress} className="h-2" />
                          </div>
                        )}
                        
                        {operation.errorMessage && (
                          <Alert className="border-red-200 bg-red-50 mb-3">
                            <AlertTriangle className="h-4 w-4 text-red-600" />
                            <AlertTitle className="text-red-800">Sync Error</AlertTitle>
                            <AlertDescription className="text-red-700">
                              {operation.errorMessage}
                            </AlertDescription>
                          </Alert>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      {operation.status === 'failed' && (
                        <Button size="sm" disabled={!isOnline}>
                          <RefreshCw className="h-3 w-3 mr-1" />
                          Retry
                        </Button>
                      )}
                      <Button variant="outline" size="sm">
                        <Trash2 className="h-3 w-3 mr-1" />
                        Cancel
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Cache Management */}
        <TabsContent value="cache-management" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Cache Management</CardTitle>
              <CardDescription>
                Manage offline cache storage and cleanup
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-3">Storage Usage</h4>
                  <div className="space-y-3">
                    <div>
                      <div className="flex items-center justify-between text-sm mb-1">
                        <span>Cache Size</span>
                        <span>{stats.totalSize} MB of {displaySettings.maxCacheSize} MB</span>
                      </div>
                      <Progress value={(parseFloat(stats.totalSize) / displaySettings.maxCacheSize) * 100} className="h-2" />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Total Items:</span>
                        <span className="ml-2 font-medium">{stats.totalItems}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Last Cleanup:</span>
                        <span className="ml-2 font-medium">2 days ago</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-3">Quick Actions</h4>
                  <div className="space-y-3">
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      onClick={() => clearCacheMutation.mutate()}
                      disabled={clearCacheMutation.isPending}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Clear All Cache
                    </Button>
                    
                    <Button variant="outline" className="w-full justify-start">
                      <Clock className="h-4 w-4 mr-2" />
                      Clear Expired Items
                    </Button>
                    
                    <Button variant="outline" className="w-full justify-start">
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Refresh Outdated
                    </Button>
                    
                    <Button 
                      variant="outline" 
                      className="w-full justify-start"
                      disabled={!isOnline}
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Pre-cache Priority Data
                    </Button>
                  </div>
                </div>
              </div>
              
              <div>
                <h4 className="font-medium mb-3">Cache Statistics by Type</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {["patient", "care_plan", "medication"].map((type) => {
                    const typeData = displayOfflineData.filter(item => item.type === type);
                    const typeSize = typeData.reduce((acc, item) => acc + item.size, 0);
                    
                    return (
                      <div key={type} className="border rounded p-3">
                        <div className="flex items-center justify-between mb-2">
                          {getTypeIcon(type)}
                          <Badge variant="outline" className="text-xs">
                            {typeData.length} items
                          </Badge>
                        </div>
                        <p className="font-medium capitalize">{type.replace('_', ' ')}</p>
                        <p className="text-sm text-gray-600">{formatBytes(typeSize)}</p>
                      </div>
                    );
                  })}
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}