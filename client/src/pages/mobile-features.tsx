import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import PWASupport from "@/components/mobile/PWASupport";
import OfflineModeCapability from "@/components/mobile/OfflineModeCapability";
import MobileOptimizedInterfaces from "@/components/mobile/MobileOptimizedInterfaces";
import PushNotifications from "@/components/mobile/PushNotifications";
import CameraIntegration from "@/components/mobile/CameraIntegration";
import VoiceNotesRecording from "@/components/mobile/VoiceNotesRecording";
import { Smartphone, Wifi, WifiOff, Bell, Camera, Mic } from "lucide-react";

export default function MobileFeaturesPage() {
  const [activeTab, setActiveTab] = useState("pwa");

  const mobileStats = {
    pwaInstalls: 1247,
    offlineUsers: 89,
    pushNotificationsSent: 15623,
    photosUploaded: 3456,
    voiceNotesRecorded: 892,
    mobileActiveUsers: 2341
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-100 dark:from-gray-900 dark:to-gray-800 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
            Mobile Features
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Progressive Web App support, offline capabilities, mobile-optimized interfaces,
            push notifications, camera integration, and voice recording for comprehensive mobile healthcare management
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card className="text-center">
            <CardContent className="p-4">
              <Smartphone className="h-8 w-8 mx-auto mb-2 text-blue-500" />
              <div className="text-2xl font-bold text-blue-600">{mobileStats.pwaInstalls}</div>
              <div className="text-sm text-gray-600">PWA Installs</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <WifiOff className="h-8 w-8 mx-auto mb-2 text-orange-500" />
              <div className="text-2xl font-bold text-orange-600">{mobileStats.offlineUsers}</div>
              <div className="text-sm text-gray-600">Offline Users</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <Bell className="h-8 w-8 mx-auto mb-2 text-green-500" />
              <div className="text-2xl font-bold text-green-600">{mobileStats.pushNotificationsSent}</div>
              <div className="text-sm text-gray-600">Push Notifications</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <Camera className="h-8 w-8 mx-auto mb-2 text-purple-500" />
              <div className="text-2xl font-bold text-purple-600">{mobileStats.photosUploaded}</div>
              <div className="text-sm text-gray-600">Photos Uploaded</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <Mic className="h-8 w-8 mx-auto mb-2 text-red-500" />
              <div className="text-2xl font-bold text-red-600">{mobileStats.voiceNotesRecorded}</div>
              <div className="text-sm text-gray-600">Voice Notes</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <Smartphone className="h-8 w-8 mx-auto mb-2 text-indigo-500" />
              <div className="text-2xl font-bold text-indigo-600">{mobileStats.mobileActiveUsers}</div>
              <div className="text-sm text-gray-600">Mobile Users</div>
            </CardContent>
          </Card>
        </div>

        {/* Mobile Features Management */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Smartphone className="h-6 w-6 text-blue-500" />
              Mobile Features Management
            </CardTitle>
            <CardDescription>
              Comprehensive mobile experience with PWA, offline mode, push notifications, and multimedia integration
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="pwa" className="flex items-center gap-2">
                  <Smartphone className="h-4 w-4" />
                  PWA
                </TabsTrigger>
                <TabsTrigger value="offline" className="flex items-center gap-2">
                  <WifiOff className="h-4 w-4" />
                  Offline Mode
                </TabsTrigger>
                <TabsTrigger value="interfaces" className="flex items-center gap-2">
                  <Smartphone className="h-4 w-4" />
                  Mobile UI
                </TabsTrigger>
                <TabsTrigger value="notifications" className="flex items-center gap-2">
                  <Bell className="h-4 w-4" />
                  Push Notifications
                </TabsTrigger>
                <TabsTrigger value="camera" className="flex items-center gap-2">
                  <Camera className="h-4 w-4" />
                  Camera
                </TabsTrigger>
                <TabsTrigger value="voice" className="flex items-center gap-2">
                  <Mic className="h-4 w-4" />
                  Voice Notes
                </TabsTrigger>
              </TabsList>

              <TabsContent value="pwa" className="space-y-6">
                <PWASupport />
              </TabsContent>

              <TabsContent value="offline" className="space-y-6">
                <OfflineModeCapability />
              </TabsContent>

              <TabsContent value="interfaces" className="space-y-6">
                <MobileOptimizedInterfaces />
              </TabsContent>

              <TabsContent value="notifications" className="space-y-6">
                <PushNotifications />
              </TabsContent>

              <TabsContent value="camera" className="space-y-6">
                <CameraIntegration />
              </TabsContent>

              <TabsContent value="voice" className="space-y-6">
                <VoiceNotesRecording />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}