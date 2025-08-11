import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import InternalMessaging from "@/components/communication/InternalMessaging";
import NotificationSettings from "@/components/communication/NotificationSettings";
import FamilyPortalCommunication from "@/components/communication/FamilyPortalCommunication";
import AnnouncementSystem from "@/components/communication/AnnouncementSystem";
import EmergencyBroadcast from "@/components/communication/EmergencyBroadcast";
import VideoConsultation from "@/components/communication/VideoConsultation";
import { MessageSquare, Bell, Users, Megaphone, AlertTriangle, Video } from "lucide-react";

export default function CommunicationFeaturesPage() {
  const [activeTab, setActiveTab] = useState("messaging");

  const communicationStats = {
    unreadMessages: 12,
    activeNotifications: 8,
    familyMembers: 23,
    pendingAnnouncements: 3,
    emergencyContacts: 156,
    scheduledConsultations: 7
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
            Communication Features
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Comprehensive communication platform for healthcare teams, families, and clients with integrated messaging, 
            notifications, announcements, emergency broadcasts, and video consultations
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card className="text-center">
            <CardContent className="p-4">
              <MessageSquare className="h-8 w-8 mx-auto mb-2 text-blue-500" />
              <div className="text-2xl font-bold text-blue-600">{communicationStats.unreadMessages}</div>
              <div className="text-sm text-gray-600">Unread Messages</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <Bell className="h-8 w-8 mx-auto mb-2 text-green-500" />
              <div className="text-2xl font-bold text-green-600">{communicationStats.activeNotifications}</div>
              <div className="text-sm text-gray-600">Active Notifications</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <Users className="h-8 w-8 mx-auto mb-2 text-purple-500" />
              <div className="text-2xl font-bold text-purple-600">{communicationStats.familyMembers}</div>
              <div className="text-sm text-gray-600">Family Members</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <Megaphone className="h-8 w-8 mx-auto mb-2 text-orange-500" />
              <div className="text-2xl font-bold text-orange-600">{communicationStats.pendingAnnouncements}</div>
              <div className="text-sm text-gray-600">Pending Announcements</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-red-500" />
              <div className="text-2xl font-bold text-red-600">{communicationStats.emergencyContacts}</div>
              <div className="text-sm text-gray-600">Emergency Contacts</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <Video className="h-8 w-8 mx-auto mb-2 text-indigo-500" />
              <div className="text-2xl font-bold text-indigo-600">{communicationStats.scheduledConsultations}</div>
              <div className="text-sm text-gray-600">Scheduled Consultations</div>
            </CardContent>
          </Card>
        </div>

        {/* Communication Features Tabs */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageSquare className="h-6 w-6 text-blue-500" />
              Communication Management System
            </CardTitle>
            <CardDescription>
              Manage all communication channels, notifications, and consultations from a unified platform
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-6">
                <TabsTrigger value="messaging" className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  Messaging
                </TabsTrigger>
                <TabsTrigger value="notifications" className="flex items-center gap-2">
                  <Bell className="h-4 w-4" />
                  Notifications
                </TabsTrigger>
                <TabsTrigger value="family" className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Family Portal
                </TabsTrigger>
                <TabsTrigger value="announcements" className="flex items-center gap-2">
                  <Megaphone className="h-4 w-4" />
                  Announcements
                </TabsTrigger>
                <TabsTrigger value="emergency" className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  Emergency
                </TabsTrigger>
                <TabsTrigger value="video" className="flex items-center gap-2">
                  <Video className="h-4 w-4" />
                  Video Calls
                </TabsTrigger>
              </TabsList>

              <TabsContent value="messaging" className="space-y-6">
                <InternalMessaging />
              </TabsContent>

              <TabsContent value="notifications" className="space-y-6">
                <NotificationSettings />
              </TabsContent>

              <TabsContent value="family" className="space-y-6">
                <FamilyPortalCommunication />
              </TabsContent>

              <TabsContent value="announcements" className="space-y-6">
                <AnnouncementSystem />
              </TabsContent>

              <TabsContent value="emergency" className="space-y-6">
                <EmergencyBroadcast />
              </TabsContent>

              <TabsContent value="video" className="space-y-6">
                <VideoConsultation />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}