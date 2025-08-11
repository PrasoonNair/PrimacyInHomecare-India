import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  Smartphone, 
  Download, 
  Settings, 
  RefreshCw, 
  Globe, 
  Zap,
  Monitor,
  Tablet,
  CheckCircle,
  AlertTriangle,
  Plus,
  BarChart3,
  Home,
  Share2,
  Maximize2
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface PWAManifest {
  name: string;
  short_name: string;
  description: string;
  theme_color: string;
  background_color: string;
  display: "standalone" | "fullscreen" | "minimal-ui" | "browser";
  orientation: "portrait" | "landscape" | "any";
  start_url: string;
  scope: string;
  icons: Array<{
    src: string;
    sizes: string;
    type: string;
    purpose?: string;
  }>;
  categories: string[];
  shortcuts: Array<{
    name: string;
    short_name: string;
    description: string;
    url: string;
    icons: Array<{
      src: string;
      sizes: string;
    }>;
  }>;
}

interface PWAInstallation {
  id: string;
  userId: string;
  userName: string;
  deviceType: "android" | "ios" | "desktop";
  browser: string;
  installDate: string;
  lastAccess: string;
  isActive: boolean;
  version: string;
  userAgent: string;
}

interface ServiceWorkerStatus {
  isRegistered: boolean;
  isActive: boolean;
  version: string;
  lastUpdate: string;
  cacheSize: number;
  updateAvailable: boolean;
  scope: string;
  state: "installing" | "waiting" | "active" | "redundant";
}

export default function PWASupport() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isPWAInstalled, setIsPWAInstalled] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showManifestDialog, setShowManifestDialog] = useState(false);
  const [showInstallDialog, setShowInstallDialog] = useState(false);

  // Check if PWA is installed
  useEffect(() => {
    // Check if app is running in standalone mode
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches;
    setIsPWAInstalled(isStandalone);

    // Listen for beforeinstallprompt event
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    };
  }, []);

  // Fetch PWA installations
  const { data: installations = [], isLoading: installationsLoading } = useQuery({
    queryKey: ["/api/mobile/pwa/installations"],
    queryFn: () => apiRequest("GET", "/api/mobile/pwa/installations").then(res => res.json())
  });

  // Fetch service worker status
  const { data: serviceWorkerStatus, isLoading: swLoading } = useQuery({
    queryKey: ["/api/mobile/pwa/service-worker"],
    queryFn: () => apiRequest("GET", "/api/mobile/pwa/service-worker").then(res => res.json())
  });

  // Fetch PWA manifest
  const { data: manifest, isLoading: manifestLoading } = useQuery({
    queryKey: ["/api/mobile/pwa/manifest"],
    queryFn: () => apiRequest("GET", "/api/mobile/pwa/manifest").then(res => res.json())
  });

  // Update manifest mutation
  const updateManifestMutation = useMutation({
    mutationFn: (manifestData: any) =>
      apiRequest("PUT", "/api/mobile/pwa/manifest", manifestData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mobile/pwa/manifest"] });
      setShowManifestDialog(false);
      toast({
        title: "Manifest Updated",
        description: "PWA manifest has been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update PWA manifest. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Update service worker mutation
  const updateServiceWorkerMutation = useMutation({
    mutationFn: () =>
      apiRequest("POST", "/api/mobile/pwa/service-worker/update"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mobile/pwa/service-worker"] });
      toast({
        title: "Service Worker Updated",
        description: "Service worker has been updated successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update service worker. Please try again.",
        variant: "destructive",
      });
    }
  });

  const mockInstallations: PWAInstallation[] = [
    {
      id: "1",
      userId: "user_001",
      userName: "Dr. Priya Sharma",
      deviceType: "android",
      browser: "Chrome",
      installDate: "2025-01-10T09:15:00Z",
      lastAccess: "2025-01-11T14:30:00Z",
      isActive: true,
      version: "1.2.0",
      userAgent: "Mozilla/5.0 (Linux; Android 11; SM-G991B)"
    },
    {
      id: "2",
      userId: "user_002",
      userName: "Nurse Anita Desai",
      deviceType: "ios",
      browser: "Safari",
      installDate: "2025-01-08T16:20:00Z",
      lastAccess: "2025-01-11T10:45:00Z",
      isActive: true,
      version: "1.2.0",
      userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 15_0 like Mac OS X)"
    },
    {
      id: "3",
      userId: "user_003",
      userName: "Admin Rajesh",
      deviceType: "desktop",
      browser: "Edge",
      installDate: "2025-01-05T11:30:00Z",
      lastAccess: "2025-01-11T09:00:00Z",
      isActive: true,
      version: "1.1.5",
      userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64)"
    }
  ];

  const mockServiceWorkerStatus: ServiceWorkerStatus = {
    isRegistered: true,
    isActive: true,
    version: "1.2.0",
    lastUpdate: "2025-01-10T12:00:00Z",
    cacheSize: 15.7, // MB
    updateAvailable: false,
    scope: "/",
    state: "active"
  };

  const mockManifest: PWAManifest = {
    name: "MyCareTeam - Healthcare Management",
    short_name: "MyCareTeam",
    description: "Comprehensive healthcare management platform for in-home care",
    theme_color: "#1f2937",
    background_color: "#ffffff",
    display: "standalone",
    orientation: "portrait",
    start_url: "/",
    scope: "/",
    icons: [
      {
        src: "/icons/icon-192x192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any maskable"
      },
      {
        src: "/icons/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any maskable"
      }
    ],
    categories: ["health", "medical", "productivity"],
    shortcuts: [
      {
        name: "Patient Dashboard",
        short_name: "Patients",
        description: "View patient information and care plans",
        url: "/patients",
        icons: [
          {
            src: "/icons/shortcut-patients.png",
            sizes: "96x96"
          }
        ]
      },
      {
        name: "Care Plans",
        short_name: "Care Plans",
        description: "Manage patient care plans",
        url: "/care-plans",
        icons: [
          {
            src: "/icons/shortcut-care-plans.png",
            sizes: "96x96"
          }
        ]
      }
    ]
  };

  const displayInstallations = installations.length > 0 ? installations : mockInstallations;
  const displayServiceWorker = serviceWorkerStatus || mockServiceWorkerStatus;
  const displayManifest = manifest || mockManifest;

  const handleInstallPWA = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const choiceResult = await deferredPrompt.userChoice;
      if (choiceResult.outcome === 'accepted') {
        toast({
          title: "PWA Installed",
          description: "MyCareTeam has been installed as a PWA.",
        });
      }
      setDeferredPrompt(null);
    }
  };

  const getDeviceIcon = (deviceType: string) => {
    switch (deviceType) {
      case "android":
      case "ios":
        return <Smartphone className="h-4 w-4" />;
      case "desktop":
        return <Monitor className="h-4 w-4" />;
      default:
        return <Tablet className="h-4 w-4" />;
    }
  };

  const getStatusColor = (isActive: boolean) => {
    return isActive ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800";
  };

  const calculateInstallationStats = () => {
    const total = displayInstallations.length;
    const android = displayInstallations.filter(i => i.deviceType === 'android').length;
    const ios = displayInstallations.filter(i => i.deviceType === 'ios').length;
    const desktop = displayInstallations.filter(i => i.deviceType === 'desktop').length;
    
    return { total, android, ios, desktop };
  };

  const stats = calculateInstallationStats();

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Progressive Web App Support</h3>
          <p className="text-gray-600 dark:text-gray-300">Manage PWA installation, service workers, and app manifest</p>
        </div>
        <div className="flex gap-2">
          {!isPWAInstalled && deferredPrompt && (
            <Button onClick={handleInstallPWA} className="bg-blue-600 hover:bg-blue-700">
              <Download className="h-4 w-4 mr-2" />
              Install App
            </Button>
          )}
          <Dialog open={showManifestDialog} onOpenChange={setShowManifestDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                Configure Manifest
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>PWA Manifest Configuration</DialogTitle>
                <DialogDescription>
                  Configure Progressive Web App manifest settings
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>App Name</Label>
                    <Input defaultValue={displayManifest.name} />
                  </div>
                  <div>
                    <Label>Short Name</Label>
                    <Input defaultValue={displayManifest.short_name} />
                  </div>
                </div>
                
                <div>
                  <Label>Description</Label>
                  <Input defaultValue={displayManifest.description} />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Theme Color</Label>
                    <Input type="color" defaultValue={displayManifest.theme_color} />
                  </div>
                  <div>
                    <Label>Background Color</Label>
                    <Input type="color" defaultValue={displayManifest.background_color} />
                  </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Display Mode</Label>
                    <select defaultValue={displayManifest.display} className="w-full p-2 border rounded">
                      <option value="standalone">Standalone</option>
                      <option value="fullscreen">Fullscreen</option>
                      <option value="minimal-ui">Minimal UI</option>
                      <option value="browser">Browser</option>
                    </select>
                  </div>
                  <div>
                    <Label>Orientation</Label>
                    <select defaultValue={displayManifest.orientation} className="w-full p-2 border rounded">
                      <option value="portrait">Portrait</option>
                      <option value="landscape">Landscape</option>
                      <option value="any">Any</option>
                    </select>
                  </div>
                </div>
                
                <div>
                  <Label>App Shortcuts</Label>
                  <div className="space-y-2 mt-2">
                    {displayManifest.shortcuts.map((shortcut, index) => (
                      <div key={index} className="border rounded p-3">
                        <div className="grid grid-cols-2 gap-2">
                          <Input placeholder="Shortcut name" defaultValue={shortcut.name} />
                          <Input placeholder="URL" defaultValue={shortcut.url} />
                        </div>
                      </div>
                    ))}
                    <Button variant="outline" size="sm">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Shortcut
                    </Button>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => setShowManifestDialog(false)}>
                  Update Manifest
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

      {/* PWA Status Alert */}
      {isPWAInstalled ? (
        <Alert className="border-green-200 bg-green-50">
          <CheckCircle className="h-4 w-4 text-green-600" />
          <AlertTitle className="text-green-800">PWA Installed</AlertTitle>
          <AlertDescription className="text-green-700">
            MyCareTeam is running as a Progressive Web App with offline capabilities and native-like experience.
          </AlertDescription>
        </Alert>
      ) : (
        <Alert className="border-blue-200 bg-blue-50">
          <Smartphone className="h-4 w-4 text-blue-600" />
          <AlertTitle className="text-blue-800">PWA Available</AlertTitle>
          <AlertDescription className="text-blue-700">
            Install MyCareTeam as a Progressive Web App for a better mobile experience with offline capabilities.
          </AlertDescription>
        </Alert>
      )}

      {/* PWA Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Installations</p>
                <p className="text-2xl font-bold text-blue-600">{stats.total}</p>
              </div>
              <Download className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Android Devices</p>
                <p className="text-2xl font-bold text-green-600">{stats.android}</p>
              </div>
              <Smartphone className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">iOS Devices</p>
                <p className="text-2xl font-bold text-purple-600">{stats.ios}</p>
              </div>
              <Smartphone className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Desktop Installs</p>
                <p className="text-2xl font-bold text-orange-600">{stats.desktop}</p>
              </div>
              <Monitor className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* PWA Management Tabs */}
      <Tabs defaultValue="installations" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="installations">Installations</TabsTrigger>
          <TabsTrigger value="service-worker">Service Worker</TabsTrigger>
          <TabsTrigger value="manifest">App Manifest</TabsTrigger>
        </TabsList>

        {/* PWA Installations */}
        <TabsContent value="installations" className="space-y-4">
          <div className="space-y-4">
            {installationsLoading ? (
              <div className="text-center py-8">Loading installations...</div>
            ) : displayInstallations.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Download className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No PWA installations</h3>
                  <p className="text-gray-500">PWA installations will appear here when users install the app</p>
                </CardContent>
              </Card>
            ) : (
              displayInstallations.map((installation) => (
                <Card key={installation.id}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4">
                        {getDeviceIcon(installation.deviceType)}
                        <div>
                          <h4 className="font-medium">{installation.userName}</h4>
                          <p className="text-sm text-gray-600">
                            {installation.browser} on {installation.deviceType}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge className={getStatusColor(installation.isActive)}>
                          {installation.isActive ? "Active" : "Inactive"}
                        </Badge>
                        <p className="text-sm text-gray-500 mt-1">
                          v{installation.version}
                        </p>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 text-sm text-gray-600">
                      <div>
                        <strong>Installed:</strong> {new Date(installation.installDate).toLocaleDateString()}
                      </div>
                      <div>
                        <strong>Last Access:</strong> {new Date(installation.lastAccess).toLocaleDateString()}
                      </div>
                      <div>
                        <strong>Device:</strong> {installation.deviceType}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Service Worker Status */}
        <TabsContent value="service-worker" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Service Worker Status</span>
                <Button 
                  variant="outline" 
                  size="sm"
                  onClick={() => updateServiceWorkerMutation.mutate()}
                  disabled={updateServiceWorkerMutation.isPending}
                >
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Update
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium mb-3">Registration Status</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Registered:</span>
                      <Badge className={displayServiceWorker.isRegistered ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                        {displayServiceWorker.isRegistered ? "Yes" : "No"}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Active:</span>
                      <Badge className={displayServiceWorker.isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}>
                        {displayServiceWorker.isActive ? "Yes" : "No"}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>State:</span>
                      <Badge variant="outline">{displayServiceWorker.state}</Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Version:</span>
                      <span className="font-mono">{displayServiceWorker.version}</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h4 className="font-medium mb-3">Cache Information</h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span>Cache Size:</span>
                      <span>{displayServiceWorker.cacheSize} MB</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Last Update:</span>
                      <span>{new Date(displayServiceWorker.lastUpdate).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Update Available:</span>
                      <Badge className={displayServiceWorker.updateAvailable ? "bg-yellow-100 text-yellow-800" : "bg-green-100 text-green-800"}>
                        {displayServiceWorker.updateAvailable ? "Yes" : "No"}
                      </Badge>
                    </div>
                    <div className="flex justify-between">
                      <span>Scope:</span>
                      <span className="font-mono">{displayServiceWorker.scope}</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {displayServiceWorker.updateAvailable && (
                <Alert className="border-yellow-200 bg-yellow-50">
                  <AlertTriangle className="h-4 w-4 text-yellow-600" />
                  <AlertTitle className="text-yellow-800">Update Available</AlertTitle>
                  <AlertDescription className="text-yellow-700">
                    A new version of the service worker is available. Click Update to apply the changes.
                  </AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* App Manifest */}
        <TabsContent value="manifest" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>App Manifest Configuration</CardTitle>
              <CardDescription>
                Current PWA manifest settings and configuration
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {manifestLoading ? (
                <div className="text-center py-8">Loading manifest...</div>
              ) : (
                <div className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-medium mb-3">Basic Information</h4>
                      <div className="space-y-2 text-sm">
                        <div>
                          <strong>Name:</strong> {displayManifest.name}
                        </div>
                        <div>
                          <strong>Short Name:</strong> {displayManifest.short_name}
                        </div>
                        <div>
                          <strong>Description:</strong> {displayManifest.description}
                        </div>
                        <div>
                          <strong>Start URL:</strong> {displayManifest.start_url}
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-medium mb-3">Display Settings</h4>
                      <div className="space-y-2 text-sm">
                        <div>
                          <strong>Display Mode:</strong> {displayManifest.display}
                        </div>
                        <div>
                          <strong>Orientation:</strong> {displayManifest.orientation}
                        </div>
                        <div className="flex items-center gap-2">
                          <strong>Theme Color:</strong> 
                          <div 
                            className="w-4 h-4 rounded border"
                            style={{ backgroundColor: displayManifest.theme_color }}
                          ></div>
                          {displayManifest.theme_color}
                        </div>
                        <div className="flex items-center gap-2">
                          <strong>Background Color:</strong>
                          <div 
                            className="w-4 h-4 rounded border"
                            style={{ backgroundColor: displayManifest.background_color }}
                          ></div>
                          {displayManifest.background_color}
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-3">App Icons</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {displayManifest.icons.map((icon, index) => (
                        <div key={index} className="border rounded p-3">
                          <div className="flex items-center gap-3">
                            <div className="w-12 h-12 bg-gray-100 rounded flex items-center justify-center">
                              <Smartphone className="h-6 w-6 text-gray-400" />
                            </div>
                            <div>
                              <p className="font-medium">{icon.sizes}</p>
                              <p className="text-sm text-gray-600">{icon.type}</p>
                              {icon.purpose && (
                                <Badge variant="outline" className="text-xs mt-1">
                                  {icon.purpose}
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="font-medium mb-3">App Shortcuts</h4>
                    <div className="space-y-3">
                      {displayManifest.shortcuts.map((shortcut, index) => (
                        <div key={index} className="border rounded p-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-100 rounded flex items-center justify-center">
                              <Home className="h-5 w-5 text-blue-600" />
                            </div>
                            <div className="flex-1">
                              <h5 className="font-medium">{shortcut.name}</h5>
                              <p className="text-sm text-gray-600">{shortcut.description}</p>
                              <p className="text-xs text-gray-500 font-mono">{shortcut.url}</p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}