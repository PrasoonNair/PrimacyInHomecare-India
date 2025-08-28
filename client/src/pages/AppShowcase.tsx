import { useState } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import MobileAppInterface from "@/components/mobile/MobileAppInterface";
import UserFriendlyWrapper from "@/components/management/UserFriendlyWrapper";
import { CopyrightFooter } from "@/components/ui/copyright-footer";
import { 
  Smartphone, 
  Monitor, 
  Tablet, 
  Wifi, 
  Download, 
  Star, 
  Users, 
  Clock, 
  Shield,
  Zap,
  Globe,
  Heart,
  CheckCircle,
  Play,
  ArrowRight,
  QrCode,
  AppWindow
} from "lucide-react";

interface AppFeature {
  title: string;
  description: string;
  icon: React.ReactNode;
  benefits: string[];
}

interface Platform {
  name: string;
  icon: React.ReactNode;
  status: 'available' | 'coming-soon' | 'beta';
  description: string;
  downloadUrl?: string;
}

const appFeatures: AppFeature[] = [
  {
    title: "Mobile-First Design",
    description: "Optimized specifically for healthcare workers on the go",
    icon: <Smartphone className="w-6 h-6" />,
    benefits: [
      "Touch-optimized interface for easy use",
      "Large buttons and clear navigation",
      "Readable fonts and high contrast",
      "One-handed operation support"
    ]
  },
  {
    title: "Offline Capabilities",
    description: "Work seamlessly even without internet connection",
    icon: <Wifi className="w-6 h-6" />,
    benefits: [
      "Complete visit documentation offline",
      "Automatic sync when connection restored",
      "Cached client information",
      "Emergency contact access"
    ]
  },
  {
    title: "GPS & Location Services",
    description: "Intelligent location-based features for field workers",
    icon: <Globe className="w-6 h-6" />,
    benefits: [
      "Automatic visit check-in/out",
      "Route optimization",
      "Distance tracking",
      "Location verification"
    ]
  },
  {
    title: "Voice & Photo Documentation",
    description: "Quick and efficient documentation tools",
    icon: <Zap className="w-6 h-6" />,
    benefits: [
      "Voice-to-text conversion",
      "Photo capture and annotation",
      "Quick note templates",
      "Signature capture"
    ]
  },
  {
    title: "Real-Time Sync",
    description: "Instant synchronization across all devices",
    icon: <Users className="w-6 h-6" />,
    benefits: [
      "Live updates across team",
      "Instant notification delivery",
      "Real-time schedule changes",
      "Emergency alert broadcast"
    ]
  },
  {
    title: "Security & Compliance",
    description: "Healthcare-grade security and data protection",
    icon: <Shield className="w-6 h-6" />,
    benefits: [
      "End-to-end encryption",
      "Biometric authentication",
      "HIPAA compliance",
      "Audit trail logging"
    ]
  }
];

const platforms: Platform[] = [
  {
    name: "iOS App",
    icon: <Smartphone className="w-8 h-8" />,
    status: 'available',
    description: "Native iOS app for iPhone and iPad",
    downloadUrl: "https://apps.apple.com/app/primacy-care"
  },
  {
    name: "Android App",
    icon: <Smartphone className="w-8 h-8" />,
    status: 'available',
    description: "Native Android app with Material Design",
    downloadUrl: "https://play.google.com/store/apps/details?id=com.primacycare"
  },
  {
    name: "Web App",
    icon: <Monitor className="w-8 h-8" />,
    status: 'available',
    description: "Progressive Web App for all browsers",
    downloadUrl: window.location.origin
  },
  {
    name: "Tablet Version",
    icon: <Tablet className="w-8 h-8" />,
    status: 'beta',
    description: "Optimized for larger screens and tablets"
  }
];

export default function AppShowcase() {
  const [, navigate] = useLocation();
  const [selectedView, setSelectedView] = useState<'mobile' | 'desktop'>('mobile');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available': return 'bg-green-100 text-green-700 border-green-200';
      case 'beta': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'coming-soon': return 'bg-gray-100 text-gray-700 border-gray-200';
      default: return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const breadcrumbs = [
    { label: 'App & Website', route: '/app-showcase' }
  ];

  const actions = [
    <Button 
      key="download" 
      onClick={() => navigate('/downloads')}
      data-testid="download-app"
    >
      <Download className="w-4 h-4 mr-2" />
      Download App
    </Button>,
    <Button 
      key="demo" 
      variant="outline"
      onClick={() => setSelectedView(selectedView === 'mobile' ? 'desktop' : 'mobile')}
      data-testid="toggle-view"
    >
      {selectedView === 'mobile' ? <Monitor className="w-4 h-4 mr-2" /> : <Smartphone className="w-4 h-4 mr-2" />}
      {selectedView === 'mobile' ? 'Desktop View' : 'Mobile View'}
    </Button>
  ];

  return (
    <UserFriendlyWrapper
      title="App & Website Showcase"
      description="Experience the complete healthcare management platform across all devices and interfaces"
      breadcrumbs={breadcrumbs}
      actions={actions}
    >
      <div className="space-y-8">
        {/* Hero Section */}
        <Card className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
          <CardContent className="p-8">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex-1">
                <h2 className="text-3xl font-bold mb-4">
                  Healthcare Management Everywhere
                </h2>
                <p className="text-lg text-blue-100 mb-6">
                  Access the complete platform through native mobile apps, progressive web apps, 
                  and desktop interfaces designed for maximum productivity.
                </p>
                <div className="flex flex-wrap gap-4">
                  <div className="flex items-center gap-2 text-blue-100">
                    <Star className="w-5 h-5 text-yellow-400" />
                    <span>4.8/5 App Store Rating</span>
                  </div>
                  <div className="flex items-center gap-2 text-blue-100">
                    <Download className="w-5 h-5" />
                    <span>10,000+ Downloads</span>
                  </div>
                  <div className="flex items-center gap-2 text-blue-100">
                    <Users className="w-5 h-5" />
                    <span>500+ Healthcare Teams</span>
                  </div>
                </div>
              </div>
              <div className="text-center">
                <div className="w-32 h-32 bg-white/20 rounded-3xl flex items-center justify-center mb-4">
                  <Smartphone className="w-16 h-16" />
                </div>
                <Button 
                  size="lg" 
                  variant="secondary"
                  onClick={() => navigate('/role-selection')}
                  data-testid="try-now"
                >
                  <Play className="w-5 h-5 mr-2" />
                  Try Now
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Platform Availability */}
        <div>
          <h3 className="text-2xl font-bold mb-6">Available on All Platforms</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {platforms.map((platform, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardContent className="p-6 text-center">
                  <div className="w-16 h-16 bg-blue-100 dark:bg-blue-950/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                    <div className="text-blue-600">
                      {platform.icon}
                    </div>
                  </div>
                  <h4 className="font-semibold mb-2">{platform.name}</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                    {platform.description}
                  </p>
                  <Badge className={getStatusColor(platform.status) + " mb-3"}>
                    {platform.status.replace('-', ' ')}
                  </Badge>
                  {platform.downloadUrl && platform.status === 'available' && (
                    <Button 
                      size="sm" 
                      variant="outline" 
                      className="w-full"
                      onClick={() => window.open(platform.downloadUrl, '_blank')}
                      data-testid={`download-${platform.name.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <Download className="w-4 h-4 mr-2" />
                      Get App
                    </Button>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Live Interface Demo */}
        <div>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-2xl font-bold">Live Interface Demo</h3>
            <div className="flex gap-2">
              <Button
                variant={selectedView === 'mobile' ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedView('mobile')}
                data-testid="view-mobile"
              >
                <Smartphone className="w-4 h-4 mr-2" />
                Mobile
              </Button>
              <Button
                variant={selectedView === 'desktop' ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedView('desktop')}
                data-testid="view-desktop"
              >
                <Monitor className="w-4 h-4 mr-2" />
                Desktop
              </Button>
            </div>
          </div>

          <Card>
            <CardContent className="p-0">
              {selectedView === 'mobile' ? (
                <div className="bg-gray-100 dark:bg-gray-800 p-8 rounded-lg">
                  <div className="max-w-sm mx-auto">
                    <MobileAppInterface />
                  </div>
                </div>
              ) : (
                <div className="p-6">
                  <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-4">
                    <div className="bg-white dark:bg-gray-900 rounded-lg min-h-96 flex items-center justify-center">
                      <div className="text-center">
                        <AppWindow className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                        <h4 className="text-lg font-semibold mb-2">Desktop Interface</h4>
                        <p className="text-gray-600 dark:text-gray-300 mb-4">
                          Full-featured desktop experience with advanced analytics and management tools
                        </p>
                        <Button
                          onClick={() => navigate('/user-friendly-dashboard')}
                          data-testid="view-desktop-demo"
                        >
                          <ArrowRight className="w-4 h-4 mr-2" />
                          View Desktop Demo
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* App Features */}
        <div>
          <h3 className="text-2xl font-bold mb-6">App Features</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {appFeatures.map((feature, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-950/20 rounded-lg flex items-center justify-center mb-3">
                    <div className="text-blue-600">
                      {feature.icon}
                    </div>
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                  <CardDescription>{feature.description}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {feature.benefits.map((benefit, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-300">
                        <CheckCircle className="w-4 h-4 text-green-600 flex-shrink-0" />
                        {benefit}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>

        {/* Quick Access QR Code */}
        <Card className="bg-gray-50 dark:bg-gray-800">
          <CardContent className="p-8 text-center">
            <div className="max-w-md mx-auto">
              <QrCode className="w-24 h-24 text-gray-400 mx-auto mb-4" />
              <h4 className="text-xl font-semibold mb-2">Quick Access</h4>
              <p className="text-gray-600 dark:text-gray-300 mb-4">
                Scan this QR code with your mobile device to instantly access the platform
              </p>
              <div className="flex gap-3 justify-center">
                <Button variant="outline" data-testid="copy-link">
                  Copy Link
                </Button>
                <Button data-testid="share-app">
                  Share App
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Call to Action */}
        <Card className="bg-gradient-to-r from-green-600 to-blue-600 text-white">
          <CardContent className="p-8 text-center">
            <h3 className="text-2xl font-bold mb-4">
              Ready to Transform Healthcare Management?
            </h3>
            <p className="text-lg text-green-100 mb-6">
              Join healthcare organizations across India using our comprehensive platform
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button 
                size="lg" 
                variant="secondary"
                onClick={() => navigate('/role-selection')}
                data-testid="start-free-trial"
              >
                <Play className="w-5 h-5 mr-2" />
                Start Free Trial
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                className="border-white text-white hover:bg-white hover:text-green-600"
                onClick={() => navigate('/contact')}
                data-testid="contact-sales"
              >
                Contact Sales
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      <CopyrightFooter />
    </UserFriendlyWrapper>
  );
}