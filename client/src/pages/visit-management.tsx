import { useState } from "react";
import { DashboardLayout } from "@/components/layout/dashboard-layout";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalendarIcon, ClockIcon, MapPinIcon, UserIcon, AlertTriangleIcon, CheckCircleIcon } from "lucide-react";
import { VisitScheduler } from "@/components/visit-management/VisitScheduler";
import { VisitCheckInOut } from "@/components/visit-management/VisitCheckInOut";
import { VisitDocumentation } from "@/components/visit-management/VisitDocumentation";
import { VisitDurationTracker } from "@/components/visit-management/VisitDurationTracker";
import { VisitVerificationSystem } from "@/components/visit-management/VisitVerificationSystem";
import { VisitAlerts } from "@/components/visit-management/VisitAlerts";
import { useQuery } from "@tanstack/react-query";

export default function VisitManagementPage() {
  const [activeTab, setActiveTab] = useState("scheduler");

  // Fetch visits overview data
  const { data: upcomingVisits = [] } = useQuery({
    queryKey: ["/api/visits/upcoming"],
  });

  const { data: missedVisits = [] } = useQuery({
    queryKey: ["/api/visits/missed"],
  });

  const { data: visitAlerts = [] } = useQuery({
    queryKey: ["/api/visit-alerts", { unresolved: "true" }],
  });

  return (
    <DashboardLayout>
      <div className="space-y-6" data-testid="visit-management-container">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight" data-testid="page-title">
              Visit Management
            </h1>
            <p className="text-muted-foreground" data-testid="page-description">
              Comprehensive visit scheduling, tracking, and management system
            </p>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card data-testid="stat-upcoming-visits">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Upcoming Visits</CardTitle>
              <CalendarIcon className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold" data-testid="upcoming-count">
                {upcomingVisits.length}
              </div>
              <p className="text-xs text-muted-foreground">Next 7 days</p>
            </CardContent>
          </Card>

          <Card data-testid="stat-missed-visits">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Missed Visits</CardTitle>
              <AlertTriangleIcon className="h-4 w-4 text-red-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-red-600" data-testid="missed-count">
                {missedVisits.length}
              </div>
              <p className="text-xs text-muted-foreground">Requires attention</p>
            </CardContent>
          </Card>

          <Card data-testid="stat-active-alerts">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Alerts</CardTitle>
              <AlertTriangleIcon className="h-4 w-4 text-orange-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-orange-600" data-testid="alerts-count">
                {visitAlerts.length}
              </div>
              <p className="text-xs text-muted-foreground">Unresolved issues</p>
            </CardContent>
          </Card>

          <Card data-testid="stat-verification-rate">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Verification Rate</CardTitle>
              <CheckCircleIcon className="h-4 w-4 text-green-500" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-green-600" data-testid="verification-rate">
                98.5%
              </div>
              <p className="text-xs text-muted-foreground">GPS verified visits</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content - Tabbed Interface */}
        <Tabs value={activeTab} onValueChange={setActiveTab} data-testid="visit-management-tabs">
          <TabsList className="grid w-full grid-cols-6">
            <TabsTrigger value="scheduler" data-testid="tab-scheduler">
              Visit Scheduler
            </TabsTrigger>
            <TabsTrigger value="checkin-checkout" data-testid="tab-checkin-checkout">
              Check-In/Out
            </TabsTrigger>
            <TabsTrigger value="documentation" data-testid="tab-documentation">
              Documentation
            </TabsTrigger>
            <TabsTrigger value="duration-tracking" data-testid="tab-duration-tracking">
              Duration Tracking
            </TabsTrigger>
            <TabsTrigger value="verification" data-testid="tab-verification">
              Verification
            </TabsTrigger>
            <TabsTrigger value="alerts" data-testid="tab-alerts">
              Alerts
            </TabsTrigger>
          </TabsList>

          {/* Visit Scheduling System */}
          <TabsContent value="scheduler" className="space-y-4" data-testid="content-scheduler">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CalendarIcon className="h-5 w-5" />
                  Visit Scheduling System
                </CardTitle>
                <CardDescription>
                  Schedule visits with client preferences, caregiver availability, and automated conflict detection
                </CardDescription>
              </CardHeader>
              <CardContent>
                <VisitScheduler />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Visit Check-In/Check-Out with GPS */}
          <TabsContent value="checkin-checkout" className="space-y-4" data-testid="content-checkin-checkout">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPinIcon className="h-5 w-5" />
                  Visit Check-In/Check-Out with GPS
                </CardTitle>
                <CardDescription>
                  GPS-verified check-in and check-out system with real-time location tracking
                </CardDescription>
              </CardHeader>
              <CardContent>
                <VisitCheckInOut />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Visit Notes and Documentation */}
          <TabsContent value="documentation" className="space-y-4" data-testid="content-documentation">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <UserIcon className="h-5 w-5" />
                  Visit Notes and Documentation
                </CardTitle>
                <CardDescription>
                  Comprehensive visit documentation with templates, client conditions, and incident reporting
                </CardDescription>
              </CardHeader>
              <CardContent>
                <VisitDocumentation />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Visit Duration Tracking */}
          <TabsContent value="duration-tracking" className="space-y-4" data-testid="content-duration-tracking">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ClockIcon className="h-5 w-5" />
                  Visit Duration Tracking
                </CardTitle>
                <CardDescription>
                  Track planned vs actual visit durations with analytics and optimization recommendations
                </CardDescription>
              </CardHeader>
              <CardContent>
                <VisitDurationTracker />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Visit Verification System */}
          <TabsContent value="verification" className="space-y-4" data-testid="content-verification">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircleIcon className="h-5 w-5" />
                  Visit Verification System
                </CardTitle>
                <CardDescription>
                  Multi-factor visit verification including GPS, QR codes, and client confirmation
                </CardDescription>
              </CardHeader>
              <CardContent>
                <VisitVerificationSystem />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Missed Visit Alerts */}
          <TabsContent value="alerts" className="space-y-4" data-testid="content-alerts">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <AlertTriangleIcon className="h-5 w-5" />
                  Missed Visit Alerts
                </CardTitle>
                <CardDescription>
                  Automated alert system for missed visits, late check-ins, and emergency notifications
                </CardDescription>
              </CardHeader>
              <CardContent>
                <VisitAlerts />
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
}