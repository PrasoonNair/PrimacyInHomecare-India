import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import EmergencyContactSystem from "@/components/emergency/EmergencyContactSystem";
import EscalationProtocols from "@/components/emergency/EscalationProtocols";
import CriticalAlertsDashboard from "@/components/emergency/CriticalAlertsDashboard";
import EmergencyResponseTracking from "@/components/emergency/EmergencyResponseTracking";
import AfterHoursSupportSystem from "@/components/emergency/AfterHoursSupportSystem";
import { AlertTriangle, Phone, Users, Activity, Clock, Shield } from "lucide-react";

export default function EmergencyManagementPage() {
  const [activeTab, setActiveTab] = useState("contacts");

  const emergencyStats = {
    activeEmergencies: 2,
    totalContacts: 45,
    responseTime: "4.2 min",
    protocolsActive: 12,
    afterHoursStaff: 8,
    criticalAlerts: 3
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-100 dark:from-gray-900 dark:to-gray-800 p-6">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center gap-2 mb-4">
            <AlertTriangle className="h-8 w-8 text-red-500" />
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
              Emergency Management ⚠️
            </h1>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Comprehensive emergency response system with contact management, escalation protocols,
            critical alerts, response tracking, and 24/7 after-hours support for healthcare emergencies
          </p>
        </div>

        {/* Emergency Status Alert */}
        <div className="bg-red-100 border border-red-200 rounded-lg p-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="h-6 w-6 text-red-600" />
            <div className="flex-1">
              <h3 className="font-semibold text-red-800">Emergency System Status: ACTIVE</h3>
              <p className="text-red-700">
                {emergencyStats.activeEmergencies} active emergencies • 
                {emergencyStats.afterHoursStaff} staff on call • 
                Average response time: {emergencyStats.responseTime}
              </p>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-red-600">{emergencyStats.criticalAlerts}</div>
              <div className="text-sm text-red-600">Critical Alerts</div>
            </div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          <Card className="text-center border-red-200">
            <CardContent className="p-4">
              <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-red-500" />
              <div className="text-2xl font-bold text-red-600">{emergencyStats.activeEmergencies}</div>
              <div className="text-sm text-gray-600">Active Emergencies</div>
            </CardContent>
          </Card>
          <Card className="text-center border-blue-200">
            <CardContent className="p-4">
              <Phone className="h-8 w-8 mx-auto mb-2 text-blue-500" />
              <div className="text-2xl font-bold text-blue-600">{emergencyStats.totalContacts}</div>
              <div className="text-sm text-gray-600">Emergency Contacts</div>
            </CardContent>
          </Card>
          <Card className="text-center border-green-200">
            <CardContent className="p-4">
              <Activity className="h-8 w-8 mx-auto mb-2 text-green-500" />
              <div className="text-2xl font-bold text-green-600">{emergencyStats.responseTime}</div>
              <div className="text-sm text-gray-600">Avg Response Time</div>
            </CardContent>
          </Card>
          <Card className="text-center border-purple-200">
            <CardContent className="p-4">
              <Shield className="h-8 w-8 mx-auto mb-2 text-purple-500" />
              <div className="text-2xl font-bold text-purple-600">{emergencyStats.protocolsActive}</div>
              <div className="text-sm text-gray-600">Active Protocols</div>
            </CardContent>
          </Card>
          <Card className="text-center border-orange-200">
            <CardContent className="p-4">
              <Clock className="h-8 w-8 mx-auto mb-2 text-orange-500" />
              <div className="text-2xl font-bold text-orange-600">{emergencyStats.afterHoursStaff}</div>
              <div className="text-sm text-gray-600">On-Call Staff</div>
            </CardContent>
          </Card>
          <Card className="text-center border-indigo-200">
            <CardContent className="p-4">
              <Users className="h-8 w-8 mx-auto mb-2 text-indigo-500" />
              <div className="text-2xl font-bold text-indigo-600">24/7</div>
              <div className="text-sm text-gray-600">Coverage</div>
            </CardContent>
          </Card>
        </div>

        {/* Emergency Management System */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="h-6 w-6 text-red-500" />
              Emergency Management System
            </CardTitle>
            <CardDescription>
              Comprehensive emergency response and management system for healthcare facilities
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="contacts" className="flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  Contacts
                </TabsTrigger>
                <TabsTrigger value="protocols" className="flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  Protocols
                </TabsTrigger>
                <TabsTrigger value="alerts" className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  Alerts
                </TabsTrigger>
                <TabsTrigger value="tracking" className="flex items-center gap-2">
                  <Activity className="h-4 w-4" />
                  Tracking
                </TabsTrigger>
                <TabsTrigger value="after-hours" className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  After Hours
                </TabsTrigger>
              </TabsList>

              <TabsContent value="contacts" className="space-y-6">
                <EmergencyContactSystem />
              </TabsContent>

              <TabsContent value="protocols" className="space-y-6">
                <EscalationProtocols />
              </TabsContent>

              <TabsContent value="alerts" className="space-y-6">
                <CriticalAlertsDashboard />
              </TabsContent>

              <TabsContent value="tracking" className="space-y-6">
                <EmergencyResponseTracking />
              </TabsContent>

              <TabsContent value="after-hours" className="space-y-6">
                <AfterHoursSupportSystem />
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}