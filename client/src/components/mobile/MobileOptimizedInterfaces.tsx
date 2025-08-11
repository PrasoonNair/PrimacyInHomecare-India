import React, { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Smartphone, 
  Tablet, 
  Monitor, 
  Maximize2, 
  Minimize2,
  Eye,
  Settings,
  Palette,
  Type,
  Layout,
  Zap,
  Hand as Touch,
  Navigation,
  Grid,
  Menu,
  Layers
} from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface ResponsiveBreakpoint {
  name: string;
  minWidth: number;
  maxWidth?: number;
  icon: React.ReactNode;
  description: string;
}

interface UIComponent {
  id: string;
  name: string;
  category: "navigation" | "forms" | "data_display" | "feedback" | "layout";
  mobileOptimized: boolean;
  touchFriendly: boolean;
  responsiveDesign: boolean;
  accessibility: {
    score: number;
    issues: string[];
  };
  performance: {
    loadTime: number;
    renderTime: number;
    bundleSize: number;
  };
  usageStats: {
    desktop: number;
    tablet: number;
    mobile: number;
  };
}

interface TouchGesture {
  id: string;
  name: string;
  description: string;
  component: string;
  enabled: boolean;
  sensitivity: "low" | "medium" | "high";
  customizable: boolean;
}

export default function MobileOptimizedInterfaces() {
  const [currentBreakpoint, setCurrentBreakpoint] = useState("desktop");
  const [previewMode, setPreviewMode] = useState(false);
  const [selectedComponent, setSelectedComponent] = useState<UIComponent | null>(null);

  // Detect screen size and set current breakpoint
  useEffect(() => {
    const updateBreakpoint = () => {
      const width = window.innerWidth;
      if (width < 768) setCurrentBreakpoint("mobile");
      else if (width < 1024) setCurrentBreakpoint("tablet");
      else setCurrentBreakpoint("desktop");
    };

    updateBreakpoint();
    window.addEventListener('resize', updateBreakpoint);
    return () => window.removeEventListener('resize', updateBreakpoint);
  }, []);

  // Fetch UI components data
  const { data: components = [], isLoading: componentsLoading } = useQuery({
    queryKey: ["/api/mobile/ui/components"],
    queryFn: () => apiRequest("GET", "/api/mobile/ui/components").then(res => res.json())
  });

  // Fetch touch gestures
  const { data: gestures = [], isLoading: gesturesLoading } = useQuery({
    queryKey: ["/api/mobile/ui/gestures"],
    queryFn: () => apiRequest("GET", "/api/mobile/ui/gestures").then(res => res.json())
  });

  const breakpoints: ResponsiveBreakpoint[] = [
    {
      name: "Mobile",
      minWidth: 0,
      maxWidth: 767,
      icon: <Smartphone className="h-4 w-4" />,
      description: "Small screens, touch-first interface"
    },
    {
      name: "Tablet",
      minWidth: 768,
      maxWidth: 1023,
      icon: <Tablet className="h-4 w-4" />,
      description: "Medium screens, touch and mouse support"
    },
    {
      name: "Desktop",
      minWidth: 1024,
      icon: <Monitor className="h-4 w-4" />,
      description: "Large screens, keyboard and mouse"
    }
  ];

  const mockComponents: UIComponent[] = [
    {
      id: "1",
      name: "Patient List",
      category: "data_display",
      mobileOptimized: true,
      touchFriendly: true,
      responsiveDesign: true,
      accessibility: {
        score: 95,
        issues: []
      },
      performance: {
        loadTime: 0.8,
        renderTime: 0.12,
        bundleSize: 45
      },
      usageStats: {
        desktop: 45,
        tablet: 30,
        mobile: 25
      }
    },
    {
      id: "2",
      name: "Care Plan Form",
      category: "forms",
      mobileOptimized: true,
      touchFriendly: true,
      responsiveDesign: true,
      accessibility: {
        score: 88,
        issues: ["Missing ARIA labels on some inputs"]
      },
      performance: {
        loadTime: 1.2,
        renderTime: 0.18,
        bundleSize: 67
      },
      usageStats: {
        desktop: 60,
        tablet: 25,
        mobile: 15
      }
    },
    {
      id: "3",
      name: "Navigation Menu",
      category: "navigation",
      mobileOptimized: true,
      touchFriendly: true,
      responsiveDesign: true,
      accessibility: {
        score: 92,
        issues: ["Consider larger touch targets"]
      },
      performance: {
        loadTime: 0.3,
        renderTime: 0.05,
        bundleSize: 23
      },
      usageStats: {
        desktop: 35,
        tablet: 35,
        mobile: 30
      }
    }
  ];

  const mockGestures: TouchGesture[] = [
    {
      id: "1",
      name: "Swipe to Navigate",
      description: "Swipe left/right to navigate between pages",
      component: "PageContainer",
      enabled: true,
      sensitivity: "medium",
      customizable: true
    },
    {
      id: "2",
      name: "Pull to Refresh",
      description: "Pull down to refresh data lists",
      component: "DataList",
      enabled: true,
      sensitivity: "high",
      customizable: false
    },
    {
      id: "3",
      name: "Tap to Expand",
      description: "Double tap to expand content cards",
      component: "ContentCard",
      enabled: true,
      sensitivity: "medium",
      customizable: true
    },
    {
      id: "4",
      name: "Pinch to Zoom",
      description: "Pinch gesture to zoom in/out on images and documents",
      component: "ImageViewer",
      enabled: true,
      sensitivity: "medium",
      customizable: false
    }
  ];

  const displayComponents = components.length > 0 ? components : mockComponents;
  const displayGestures = gestures.length > 0 ? gestures : mockGestures;

  const getCategoryColor = (category: string) => {
    switch (category) {
      case "navigation": return "bg-blue-100 text-blue-800";
      case "forms": return "bg-green-100 text-green-800";
      case "data_display": return "bg-purple-100 text-purple-800";
      case "feedback": return "bg-orange-100 text-orange-800";
      case "layout": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getAccessibilityColor = (score: number) => {
    if (score >= 90) return "bg-green-100 text-green-800";
    if (score >= 75) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  const getCurrentBreakpointInfo = () => {
    return breakpoints.find(bp => 
      bp.name.toLowerCase() === currentBreakpoint.toLowerCase()
    ) || breakpoints[0];
  };

  const calculateOptimizationScore = () => {
    const optimizedCount = displayComponents.filter(c => c.mobileOptimized).length;
    return Math.round((optimizedCount / displayComponents.length) * 100);
  };

  return (
    <div className="space-y-6">
      {/* Header with Viewport Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Mobile-Optimized Interfaces</h3>
          <p className="text-gray-600 dark:text-gray-300">Responsive design, touch gestures, and mobile UI optimization</p>
        </div>
        <div className="flex gap-2">
          <div className="flex items-center gap-2">
            <Label>Preview Mode:</Label>
            <Switch checked={previewMode} onCheckedChange={setPreviewMode} />
          </div>
          <Button variant="outline">
            <Settings className="h-4 w-4 mr-2" />
            UI Settings
          </Button>
        </div>
      </div>

      {/* Current Breakpoint Info */}
      <Card className="border-l-4 border-l-blue-500">
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {getCurrentBreakpointInfo().icon}
              <div>
                <h4 className="font-medium">{getCurrentBreakpointInfo().name} View</h4>
                <p className="text-sm text-gray-600">{getCurrentBreakpointInfo().description}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">Current Width</p>
              <p className="font-medium">{window.innerWidth}px</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Responsive Design Tabs */}
      <Tabs defaultValue="breakpoints" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="breakpoints">Breakpoints</TabsTrigger>
          <TabsTrigger value="components">Components</TabsTrigger>
          <TabsTrigger value="touch-gestures">Touch Gestures</TabsTrigger>
          <TabsTrigger value="accessibility">Accessibility</TabsTrigger>
        </TabsList>

        {/* Responsive Breakpoints */}
        <TabsContent value="breakpoints" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {breakpoints.map((breakpoint) => (
              <Card 
                key={breakpoint.name} 
                className={`cursor-pointer transition-all ${
                  breakpoint.name.toLowerCase() === currentBreakpoint.toLowerCase() 
                    ? 'border-blue-500 bg-blue-50' 
                    : 'hover:shadow-md'
                }`}
              >
                <CardContent className="p-6">
                  <div className="flex items-center gap-3 mb-4">
                    {breakpoint.icon}
                    <h3 className="text-lg font-semibold">{breakpoint.name}</h3>
                    {breakpoint.name.toLowerCase() === currentBreakpoint.toLowerCase() && (
                      <Badge className="bg-blue-100 text-blue-800">Current</Badge>
                    )}
                  </div>
                  
                  <div className="space-y-3">
                    <p className="text-gray-600">{breakpoint.description}</p>
                    
                    <div className="text-sm">
                      <strong>Width Range:</strong>
                      <p className="text-gray-600">
                        {breakpoint.minWidth}px{breakpoint.maxWidth ? ` - ${breakpoint.maxWidth}px` : '+'}
                      </p>
                    </div>
                    
                    <div className="text-sm">
                      <strong>Usage Distribution:</strong>
                      <div className="mt-2 space-y-1">
                        {displayComponents.map((component) => {
                          const usage = component.usageStats[breakpoint.name.toLowerCase() as keyof typeof component.usageStats];
                          return (
                            <div key={component.id} className="flex justify-between">
                              <span className="text-gray-600">{component.name}:</span>
                              <span className="font-medium">{usage}%</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          
          {previewMode && (
            <Card>
              <CardHeader>
                <CardTitle>Responsive Preview</CardTitle>
                <CardDescription>Preview how components adapt to different screen sizes</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="border rounded-lg p-4 bg-gray-50">
                  <div className="grid gap-4" style={{
                    gridTemplateColumns: currentBreakpoint === 'mobile' ? '1fr' : 
                                       currentBreakpoint === 'tablet' ? 'repeat(2, 1fr)' : 
                                       'repeat(3, 1fr)'
                  }}>
                    <div className="bg-white p-4 rounded border">
                      <h4 className="font-medium mb-2">Patient Card</h4>
                      <div className="text-sm text-gray-600">
                        {currentBreakpoint === 'mobile' ? 'Stacked layout' :
                         currentBreakpoint === 'tablet' ? 'Horizontal layout' :
                         'Grid layout with details'}
                      </div>
                    </div>
                    <div className="bg-white p-4 rounded border">
                      <h4 className="font-medium mb-2">Navigation</h4>
                      <div className="text-sm text-gray-600">
                        {currentBreakpoint === 'mobile' ? 'Bottom tab bar' :
                         currentBreakpoint === 'tablet' ? 'Side navigation' :
                         'Top horizontal menu'}
                      </div>
                    </div>
                    {currentBreakpoint !== 'mobile' && (
                      <div className="bg-white p-4 rounded border">
                        <h4 className="font-medium mb-2">Action Panel</h4>
                        <div className="text-sm text-gray-600">
                          {currentBreakpoint === 'tablet' ? 'Floating actions' : 'Sidebar actions'}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* UI Components */}
        <TabsContent value="components" className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="text-lg font-medium">UI Components</h4>
              <p className="text-gray-600">Mobile optimization status: {calculateOptimizationScore()}%</p>
            </div>
            <Button variant="outline">
              <Layout className="h-4 w-4 mr-2" />
              Component Library
            </Button>
          </div>
          
          <div className="space-y-4">
            {componentsLoading ? (
              <div className="text-center py-8">Loading components...</div>
            ) : (
              displayComponents.map((component) => (
                <Card key={component.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="text-lg font-semibold">{component.name}</h4>
                          <Badge className={getCategoryColor(component.category)}>
                            {component.category.replace('_', ' ')}
                          </Badge>
                          {component.mobileOptimized && (
                            <Badge className="bg-green-100 text-green-800">Mobile Optimized</Badge>
                          )}
                          {component.touchFriendly && (
                            <Badge className="bg-blue-100 text-blue-800">Touch Friendly</Badge>
                          )}
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-4">
                          <div>
                            <h5 className="font-medium mb-2">Performance</h5>
                            <div className="space-y-1 text-sm">
                              <div className="flex justify-between">
                                <span>Load Time:</span>
                                <span>{component.performance.loadTime}s</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Render Time:</span>
                                <span>{component.performance.renderTime}s</span>
                              </div>
                              <div className="flex justify-between">
                                <span>Bundle Size:</span>
                                <span>{component.performance.bundleSize}KB</span>
                              </div>
                            </div>
                          </div>
                          
                          <div>
                            <h5 className="font-medium mb-2">Accessibility</h5>
                            <div className="flex items-center gap-2 mb-2">
                              <Badge className={getAccessibilityColor(component.accessibility.score)}>
                                {component.accessibility.score}%
                              </Badge>
                            </div>
                            {component.accessibility.issues.length > 0 && (
                              <div className="text-sm">
                                <p className="text-orange-600 mb-1">Issues:</p>
                                <ul className="space-y-1">
                                  {component.accessibility.issues.map((issue, index) => (
                                    <li key={index} className="text-gray-600 text-xs">• {issue}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                          
                          <div>
                            <h5 className="font-medium mb-2">Usage by Device</h5>
                            <div className="space-y-2">
                              <div className="flex items-center justify-between text-sm">
                                <span className="flex items-center gap-2">
                                  <Monitor className="h-3 w-3" />
                                  Desktop
                                </span>
                                <span>{component.usageStats.desktop}%</span>
                              </div>
                              <div className="flex items-center justify-between text-sm">
                                <span className="flex items-center gap-2">
                                  <Tablet className="h-3 w-3" />
                                  Tablet
                                </span>
                                <span>{component.usageStats.tablet}%</span>
                              </div>
                              <div className="flex items-center justify-between text-sm">
                                <span className="flex items-center gap-2">
                                  <Smartphone className="h-3 w-3" />
                                  Mobile
                                </span>
                                <span>{component.usageStats.mobile}%</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex gap-2">
                      <Button size="sm">
                        <Eye className="h-3 w-3 mr-1" />
                        Preview
                      </Button>
                      <Button variant="outline" size="sm">
                        <Settings className="h-3 w-3 mr-1" />
                        Configure
                      </Button>
                      <Button variant="outline" size="sm">
                        <Zap className="h-3 w-3 mr-1" />
                        Optimize
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Touch Gestures */}
        <TabsContent value="touch-gestures" className="space-y-4">
          <div className="flex justify-between items-center">
            <div>
              <h4 className="text-lg font-medium">Touch Gestures</h4>
              <p className="text-gray-600">Configure touch interactions for mobile devices</p>
            </div>
            <Button variant="outline">
              <Touch className="h-4 w-4 mr-2" />
              Gesture Settings
            </Button>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {gesturesLoading ? (
              <div className="col-span-2 text-center py-8">Loading gestures...</div>
            ) : (
              displayGestures.map((gesture) => (
                <Card key={gesture.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-medium">{gesture.name}</h4>
                          <Badge className={gesture.enabled ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-800"}>
                            {gesture.enabled ? "Enabled" : "Disabled"}
                          </Badge>
                          {gesture.customizable && (
                            <Badge variant="outline">Customizable</Badge>
                          )}
                        </div>
                        <p className="text-gray-600 mb-3">{gesture.description}</p>
                        
                        <div className="space-y-2 text-sm">
                          <div className="flex justify-between">
                            <span>Component:</span>
                            <Badge variant="outline">{gesture.component}</Badge>
                          </div>
                          <div className="flex justify-between">
                            <span>Sensitivity:</span>
                            <Badge className={
                              gesture.sensitivity === 'high' ? 'bg-red-100 text-red-800' :
                              gesture.sensitivity === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                              'bg-blue-100 text-blue-800'
                            }>
                              {gesture.sensitivity}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      
                      <Switch checked={gesture.enabled} />
                    </div>
                    
                    {gesture.customizable && (
                      <div className="pt-4 border-t">
                        <Button variant="outline" size="sm" className="w-full">
                          <Settings className="h-3 w-3 mr-2" />
                          Customize Gesture
                        </Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Accessibility */}
        <TabsContent value="accessibility" className="space-y-4">
          <div>
            <h4 className="text-lg font-medium mb-4">Accessibility Features</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Visual Accessibility</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>High Contrast Mode</Label>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Large Text Support</Label>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Color Blind Support</Label>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Focus Indicators</Label>
                    <Switch defaultChecked />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Motor Accessibility</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Large Touch Targets</Label>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Gesture Alternatives</Label>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Voice Navigation</Label>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Sticky Hover States</Label>
                    <Switch />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Cognitive Accessibility</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Reduced Motion</Label>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Simple Language Mode</Label>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Clear Navigation</Label>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Help Text</Label>
                    <Switch defaultChecked />
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Screen Reader Support</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>ARIA Labels</Label>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Semantic HTML</Label>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Skip Links</Label>
                    <Switch defaultChecked />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label>Live Regions</Label>
                    <Switch defaultChecked />
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}