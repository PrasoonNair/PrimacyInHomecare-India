import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ThirdPartyAPIIntegration from "@/components/integration/ThirdPartyAPIIntegration";
import EHRSystemIntegration from "@/components/integration/EHRSystemIntegration";
import PaymentGatewayIntegration from "@/components/integration/PaymentGatewayIntegration";
import SMSGatewayIntegration from "@/components/integration/SMSGatewayIntegration";
import EmailServiceIntegration from "@/components/integration/EmailServiceIntegration";
import CalendarSynchronization from "@/components/integration/CalendarSynchronization";
import WhatsAppIntegration from "@/components/integration/WhatsAppIntegration";
import { Globe, Plug, CreditCard, MessageSquare, Mail, Calendar, MessageCircle } from "lucide-react";

export default function IntegrationCapabilitiesPage() {
  const [activeTab, setActiveTab] = useState("api");

  const integrationStats = {
    totalIntegrations: 7,
    activeIntegrations: 7,
    apiCalls: "245K",
    dataSync: "99.8%",
    uptime: "99.99%",
    lastSync: "2 min ago"
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Globe className="h-8 w-8 text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
              Integration Capabilities 🔗
            </h1>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Comprehensive third-party integrations including APIs, EHR/EMR systems, payment gateways,
            SMS services, email platforms, calendar synchronization, and WhatsApp messaging
          </p>
        </div>

        {/* Integration Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card className="text-center">
            <CardContent className="p-4">
              <Globe className="h-8 w-8 mx-auto mb-2 text-blue-500" />
              <div className="text-2xl font-bold text-blue-600">{integrationStats.totalIntegrations}</div>
              <div className="text-sm text-gray-600">Total Integrations</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <Plug className="h-8 w-8 mx-auto mb-2 text-green-500" />
              <div className="text-2xl font-bold text-green-600">{integrationStats.activeIntegrations}</div>
              <div className="text-sm text-gray-600">Active</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <Globe className="h-8 w-8 mx-auto mb-2 text-purple-500" />
              <div className="text-2xl font-bold text-purple-600">{integrationStats.apiCalls}</div>
              <div className="text-sm text-gray-600">API Calls</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <Plug className="h-8 w-8 mx-auto mb-2 text-orange-500" />
              <div className="text-2xl font-bold text-orange-600">{integrationStats.dataSync}</div>
              <div className="text-sm text-gray-600">Data Sync</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <Globe className="h-8 w-8 mx-auto mb-2 text-indigo-500" />
              <div className="text-2xl font-bold text-indigo-600">{integrationStats.uptime}</div>
              <div className="text-sm text-gray-600">Uptime</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <Calendar className="h-8 w-8 mx-auto mb-2 text-pink-500" />
              <div className="text-2xl font-bold text-pink-600">{integrationStats.lastSync}</div>
              <div className="text-sm text-gray-600">Last Sync</div>
            </CardContent>
          </Card>
        </div>

        {/* Integration Management System */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Globe className="h-6 w-6 text-blue-600" />
              Integration Management System
            </CardTitle>
            <CardDescription>
              Manage and monitor all third-party integrations and API connections
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-7">
                <TabsTrigger value="api" className="flex items-center gap-1">
                  <Plug className="h-4 w-4" />
                  <span className="hidden lg:inline">API</span>
                </TabsTrigger>
                <TabsTrigger value="ehr" className="flex items-center gap-1">
                  <Globe className="h-4 w-4" />
                  <span className="hidden lg:inline">EHR</span>
                </TabsTrigger>
                <TabsTrigger value="payment" className="flex items-center gap-1">
                  <CreditCard className="h-4 w-4" />
                  <span className="hidden lg:inline">Payment</span>
                </TabsTrigger>
                <TabsTrigger value="sms" className="flex items-center gap-1">
                  <MessageSquare className="h-4 w-4" />
                  <span className="hidden lg:inline">SMS</span>
                </TabsTrigger>
                <TabsTrigger value="email" className="flex items-center gap-1">
                  <Mail className="h-4 w-4" />
                  <span className="hidden lg:inline">Email</span>
                </TabsTrigger>
                <TabsTrigger value="calendar" className="flex items-center gap-1">
                  <Calendar className="h-4 w-4" />
                  <span className="hidden lg:inline">Calendar</span>
                </TabsTrigger>
                <TabsTrigger value="whatsapp" className="flex items-center gap-1">
                  <MessageCircle className="h-4 w-4" />
                  <span className="hidden lg:inline">WhatsApp</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="api" className="space-y-6">
                <ThirdPartyAPIIntegration />
              </TabsContent>

              <TabsContent value="ehr" className="space-y-6">
                <EHRSystemIntegration />
              </TabsContent>

              <TabsContent value="payment" className="space-y-6">
                <PaymentGatewayIntegration />
              </TabsContent>

              <TabsContent value="sms" className="space-y-6">
                <SMSGatewayIntegration />
              </TabsContent>

              <TabsContent value="email" className="space-y-6">
                <EmailServiceIntegration />
              </TabsContent>

              <TabsContent value="calendar" className="space-y-6">
                <CalendarSynchronization />
              </TabsContent>

              <TabsContent value="whatsapp" className="space-y-6">
                <WhatsAppIntegration />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}