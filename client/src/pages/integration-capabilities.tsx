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
import { Plug, Database, CreditCard, MessageSquare, Mail, Calendar, MessageCircle } from "lucide-react";

export default function IntegrationCapabilitiesPage() {
  const [activeTab, setActiveTab] = useState("apis");

  const integrationStats = {
    activeIntegrations: 12,
    apiCalls: 45623,
    ehrSyncedRecords: 3456,
    paymentsProcessed: 892,
    smsDelivered: 15623,
    emailsSent: 8934,
    calendarEvents: 1247
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-100 dark:from-gray-900 dark:to-gray-800 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
            Integration Capabilities
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Comprehensive third-party integrations including APIs, EHR/EMR systems, payment gateways,
            SMS, email services, calendar synchronization, and WhatsApp for seamless healthcare operations
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-7 gap-4">
          <Card className="text-center">
            <CardContent className="p-4">
              <Plug className="h-8 w-8 mx-auto mb-2 text-blue-500" />
              <div className="text-2xl font-bold text-blue-600">{integrationStats.activeIntegrations}</div>
              <div className="text-sm text-gray-600">Active Integrations</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <Plug className="h-8 w-8 mx-auto mb-2 text-green-500" />
              <div className="text-2xl font-bold text-green-600">{integrationStats.apiCalls}</div>
              <div className="text-sm text-gray-600">API Calls</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <Database className="h-8 w-8 mx-auto mb-2 text-purple-500" />
              <div className="text-2xl font-bold text-purple-600">{integrationStats.ehrSyncedRecords}</div>
              <div className="text-sm text-gray-600">EHR Records</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <CreditCard className="h-8 w-8 mx-auto mb-2 text-orange-500" />
              <div className="text-2xl font-bold text-orange-600">{integrationStats.paymentsProcessed}</div>
              <div className="text-sm text-gray-600">Payments</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <MessageSquare className="h-8 w-8 mx-auto mb-2 text-red-500" />
              <div className="text-2xl font-bold text-red-600">{integrationStats.smsDelivered}</div>
              <div className="text-sm text-gray-600">SMS Sent</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <Mail className="h-8 w-8 mx-auto mb-2 text-indigo-500" />
              <div className="text-2xl font-bold text-indigo-600">{integrationStats.emailsSent}</div>
              <div className="text-sm text-gray-600">Emails Sent</div>
            </CardContent>
          </Card>
          <Card className="text-center">
            <CardContent className="p-4">
              <Calendar className="h-8 w-8 mx-auto mb-2 text-teal-500" />
              <div className="text-2xl font-bold text-teal-600">{integrationStats.calendarEvents}</div>
              <div className="text-sm text-gray-600">Calendar Events</div>
            </CardContent>
          </Card>
        </div>

        {/* Integration Management */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Plug className="h-6 w-6 text-green-500" />
              Integration Management
            </CardTitle>
            <CardDescription>
              Comprehensive third-party integrations for healthcare operations, communication, and data exchange
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-7">
                <TabsTrigger value="apis" className="flex items-center gap-2">
                  <Plug className="h-4 w-4" />
                  APIs
                </TabsTrigger>
                <TabsTrigger value="ehr" className="flex items-center gap-2">
                  <Database className="h-4 w-4" />
                  EHR/EMR
                </TabsTrigger>
                <TabsTrigger value="payments" className="flex items-center gap-2">
                  <CreditCard className="h-4 w-4" />
                  Payments
                </TabsTrigger>
                <TabsTrigger value="sms" className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4" />
                  SMS
                </TabsTrigger>
                <TabsTrigger value="email" className="flex items-center gap-2">
                  <Mail className="h-4 w-4" />
                  Email
                </TabsTrigger>
                <TabsTrigger value="calendar" className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Calendar
                </TabsTrigger>
                <TabsTrigger value="whatsapp" className="flex items-center gap-2">
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </TabsTrigger>
              </TabsList>

              <TabsContent value="apis" className="space-y-6">
                <ThirdPartyAPIIntegration />
              </TabsContent>

              <TabsContent value="ehr" className="space-y-6">
                <EHRSystemIntegration />
              </TabsContent>

              <TabsContent value="payments" className="space-y-6">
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