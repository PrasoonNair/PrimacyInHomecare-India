import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { 
  Calendar, 
  RefreshCcw as Sync, 
  Settings, 
  Plus, 
  RefreshCw,
  CheckCircle,
  XCircle,
  Clock,
  Users,
  CalendarDays,
  AlertTriangle,
  Globe,
  BarChart3
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface CalendarProvider {
  id: string;
  name: string;
  provider: "google" | "outlook" | "apple" | "caldav" | "exchange" | "other";
  status: "connected" | "disconnected" | "syncing" | "error";
  accountEmail: string;
  lastSync: string;
  syncDirection: "import" | "export" | "bidirectional";
  syncFrequency: "real-time" | "every_15_min" | "every_hour" | "daily" | "manual";
  configuration: {
    calendarIds: string[];
    syncPastDays: number;
    syncFutureDays: number;
    conflictResolution: "local_wins" | "remote_wins" | "manual";
    enableReminders: boolean;
    defaultVisibility: "public" | "private" | "confidential";
  };
  credentials: {
    hasAccessToken: boolean;
    hasRefreshToken: boolean;
    expiresAt?: string;
    scope: string[];
  };
  statistics: {
    eventsImported: number;
    eventsExported: number;
    conflictsResolved: number;
    lastSyncDuration: number;
  };
}

interface CalendarEvent {
  id: string;
  providerId: string;
  providerName: string;
  externalId: string;
  title: string;
  description?: string;
  startTime: string;
  endTime: string;
  location?: string;
  attendees: Array<{
    email: string;
    name?: string;
    status: "accepted" | "declined" | "tentative" | "needs_action";
  }>;
  status: "confirmed" | "tentative" | "cancelled";
  isAllDay: boolean;
  recurrence?: {
    rule: string;
    until?: string;
    count?: number;
  };
  reminders: Array<{
    method: "email" | "popup" | "sms";
    minutes: number;
  }>;
  visibility: "public" | "private" | "confidential";
  lastModified: string;
  syncStatus: "synced" | "pending" | "conflict" | "error";
  metadata: {
    appointmentId?: string;
    patientId?: string;
    doctorId?: string;
    type?: "appointment" | "consultation" | "procedure" | "meeting";
  };
}

interface SyncConflict {
  id: string;
  eventId: string;
  eventTitle: string;
  providerId: string;
  providerName: string;
  conflictType: "time_overlap" | "duplicate" | "cancelled_vs_modified" | "attendee_mismatch";
  localVersion: Partial<CalendarEvent>;
  remoteVersion: Partial<CalendarEvent>;
  detectedAt: string;
  resolution?: "keep_local" | "keep_remote" | "merge" | "create_both";
  resolvedAt?: string;
  resolvedBy?: string;
}

export default function CalendarSynchronization() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showSyncDialog, setShowSyncDialog] = useState(false);
  const [showConflictDialog, setShowConflictDialog] = useState(false);
  const [selectedConflict, setSelectedConflict] = useState<SyncConflict | null>(null);

  // Fetch calendar providers
  const { data: providers = [], isLoading: providersLoading } = useQuery({
    queryKey: ["/api/integrations/calendar-providers"],
    queryFn: () => apiRequest("GET", "/api/integrations/calendar-providers").then(res => res.json())
  });

  // Fetch calendar events
  const { data: events = [], isLoading: eventsLoading } = useQuery({
    queryKey: ["/api/integrations/calendar-events"],
    queryFn: () => apiRequest("GET", "/api/integrations/calendar-events").then(res => res.json())
  });

  // Fetch sync conflicts
  const { data: conflicts = [], isLoading: conflictsLoading } = useQuery({
    queryKey: ["/api/integrations/calendar-conflicts"],
    queryFn: () => apiRequest("GET", "/api/integrations/calendar-conflicts").then(res => res.json())
  });

  const mockProviders: CalendarProvider[] = [
    {
      id: "1",
      name: "Dr. Priya Sharma - Google Calendar",
      provider: "google",
      status: "connected",
      accountEmail: "priya.sharma@hospital.com",
      lastSync: "2025-01-11T14:30:00Z",
      syncDirection: "bidirectional",
      syncFrequency: "every_15_min",
      configuration: {
        calendarIds: ["primary", "work@hospital.com"],
        syncPastDays: 30,
        syncFutureDays: 365,
        conflictResolution: "manual",
        enableReminders: true,
        defaultVisibility: "private"
      },
      credentials: {
        hasAccessToken: true,
        hasRefreshToken: true,
        expiresAt: "2025-02-11T14:30:00Z",
        scope: ["calendar.readonly", "calendar.events"]
      },
      statistics: {
        eventsImported: 245,
        eventsExported: 189,
        conflictsResolved: 3,
        lastSyncDuration: 1200
      }
    },
    {
      id: "2",
      name: "Hospital Staff - Outlook Calendar",
      provider: "outlook",
      status: "syncing",
      accountEmail: "staff@hospital.com",
      lastSync: "2025-01-11T14:00:00Z",
      syncDirection: "import",
      syncFrequency: "every_hour",
      configuration: {
        calendarIds: ["staff-schedule"],
        syncPastDays: 7,
        syncFutureDays: 90,
        conflictResolution: "remote_wins",
        enableReminders: false,
        defaultVisibility: "public"
      },
      credentials: {
        hasAccessToken: true,
        hasRefreshToken: true,
        expiresAt: "2025-03-11T14:00:00Z",
        scope: ["calendars.read"]
      },
      statistics: {
        eventsImported: 156,
        eventsExported: 0,
        conflictsResolved: 1,
        lastSyncDuration: 850
      }
    },
    {
      id: "3",
      name: "Admin Calendar - Exchange",
      provider: "exchange",
      status: "error",
      accountEmail: "admin@hospital.com",
      lastSync: "2025-01-10T08:30:00Z",
      syncDirection: "export",
      syncFrequency: "daily",
      configuration: {
        calendarIds: ["admin-calendar"],
        syncPastDays: 0,
        syncFutureDays: 30,
        conflictResolution: "local_wins",
        enableReminders: true,
        defaultVisibility: "confidential"
      },
      credentials: {
        hasAccessToken: false,
        hasRefreshToken: false,
        scope: ["calendar.write"]
      },
      statistics: {
        eventsImported: 0,
        eventsExported: 45,
        conflictsResolved: 0,
        lastSyncDuration: 0
      }
    }
  ];

  const mockEvents: CalendarEvent[] = [
    {
      id: "1",
      providerId: "1",
      providerName: "Dr. Priya Sharma - Google Calendar",
      externalId: "evt_google_123456",
      title: "Patient Consultation - Ramesh Patel",
      description: "Follow-up consultation for diabetes management",
      startTime: "2025-01-12T14:00:00Z",
      endTime: "2025-01-12T14:30:00Z",
      location: "Room 302, Cardiology Wing",
      attendees: [
        {
          email: "ramesh.patel@email.com",
          name: "Ramesh Patel",
          status: "accepted"
        }
      ],
      status: "confirmed",
      isAllDay: false,
      reminders: [
        { method: "email", minutes: 60 },
        { method: "popup", minutes: 15 }
      ],
      visibility: "private",
      lastModified: "2025-01-11T10:30:00Z",
      syncStatus: "synced",
      metadata: {
        appointmentId: "apt_123",
        patientId: "patient_123",
        doctorId: "doctor_456",
        type: "consultation"
      }
    },
    {
      id: "2",
      providerId: "2",
      providerName: "Hospital Staff - Outlook Calendar",
      externalId: "evt_outlook_789012",
      title: "Staff Meeting - Weekly Rounds",
      description: "Weekly departmental rounds and case discussions",
      startTime: "2025-01-13T09:00:00Z",
      endTime: "2025-01-13T10:00:00Z",
      location: "Conference Room A",
      attendees: [
        { email: "dr.sharma@hospital.com", name: "Dr. Priya Sharma", status: "accepted" },
        { email: "nurse.patel@hospital.com", name: "Nurse Anita Patel", status: "tentative" }
      ],
      status: "confirmed",
      isAllDay: false,
      reminders: [
        { method: "popup", minutes: 15 }
      ],
      visibility: "public",
      lastModified: "2025-01-11T09:00:00Z",
      syncStatus: "synced",
      metadata: {
        type: "meeting"
      }
    },
    {
      id: "3",
      providerId: "1",
      providerName: "Dr. Priya Sharma - Google Calendar",
      externalId: "evt_google_345678",
      title: "Surgery - Cardiac Procedure",
      description: "Scheduled cardiac procedure for patient",
      startTime: "2025-01-14T08:00:00Z",
      endTime: "2025-01-14T12:00:00Z",
      location: "Operating Theater 2",
      attendees: [
        { email: "surgeon@hospital.com", name: "Chief Surgeon", status: "accepted" },
        { email: "anesthesia@hospital.com", name: "Anesthesiologist", status: "accepted" }
      ],
      status: "confirmed",
      isAllDay: false,
      reminders: [
        { method: "email", minutes: 1440 }, // 24 hours
        { method: "popup", minutes: 60 }
      ],
      visibility: "confidential",
      lastModified: "2025-01-11T15:20:00Z",
      syncStatus: "conflict",
      metadata: {
        appointmentId: "apt_789",
        patientId: "patient_456",
        doctorId: "doctor_123",
        type: "procedure"
      }
    }
  ];

  const mockConflicts: SyncConflict[] = [
    {
      id: "1",
      eventId: "3",
      eventTitle: "Surgery - Cardiac Procedure",
      providerId: "1",
      providerName: "Dr. Priya Sharma - Google Calendar",
      conflictType: "time_overlap",
      localVersion: {
        startTime: "2025-01-14T08:00:00Z",
        endTime: "2025-01-14T12:00:00Z"
      },
      remoteVersion: {
        startTime: "2025-01-14T08:30:00Z",
        endTime: "2025-01-14T11:30:00Z"
      },
      detectedAt: "2025-01-11T15:25:00Z"
    }
  ];

  const displayProviders = providers.length > 0 ? providers : mockProviders;
  const displayEvents = events.length > 0 ? events : mockEvents;
  const displayConflicts = conflicts.length > 0 ? conflicts : mockConflicts;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "connected": return "bg-green-100 text-green-800";
      case "disconnected": return "bg-gray-100 text-gray-800";
      case "syncing": return "bg-blue-100 text-blue-800";
      case "error": return "bg-red-100 text-red-800";
      case "synced": return "bg-green-100 text-green-800";
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "conflict": return "bg-red-100 text-red-800";
      case "confirmed": return "bg-green-100 text-green-800";
      case "tentative": return "bg-yellow-100 text-yellow-800";
      case "cancelled": return "bg-gray-100 text-gray-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getProviderIcon = (provider: string) => {
    switch (provider) {
      case "google": return "🗓️";
      case "outlook": return "📅";
      case "apple": return "🍎";
      case "caldav": return "📆";
      case "exchange": return "🏢";
      default: return "📋";
    }
  };

  const calculateSyncHealth = () => {
    const connectedProviders = displayProviders.filter(p => p.status === 'connected').length;
    return Math.round((connectedProviders / displayProviders.length) * 100);
  };

  const calculateTotalEvents = () => {
    return displayEvents.length;
  };

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Calendar Synchronization</h3>
          <p className="text-gray-600 dark:text-gray-300">Manage calendar integrations and event synchronization</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="h-4 w-4 mr-2" />
                Add Calendar
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>Add Calendar Provider</DialogTitle>
                <DialogDescription>Connect a new calendar service for synchronization</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Calendar Provider</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select provider" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="google">Google Calendar</SelectItem>
                      <SelectItem value="outlook">Microsoft Outlook</SelectItem>
                      <SelectItem value="apple">Apple Calendar</SelectItem>
                      <SelectItem value="caldav">CalDAV</SelectItem>
                      <SelectItem value="exchange">Microsoft Exchange</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Display Name</Label>
                  <Input placeholder="e.g., Dr. Smith - Google Calendar" />
                </div>
                
                <div>
                  <Label>Sync Direction</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select direction" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="import">Import Only</SelectItem>
                      <SelectItem value="export">Export Only</SelectItem>
                      <SelectItem value="bidirectional">Bidirectional</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Sync Frequency</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select frequency" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="real-time">Real-time</SelectItem>
                      <SelectItem value="every_15_min">Every 15 minutes</SelectItem>
                      <SelectItem value="every_hour">Every hour</SelectItem>
                      <SelectItem value="daily">Daily</SelectItem>
                      <SelectItem value="manual">Manual</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Sync Past Days</Label>
                    <Input type="number" placeholder="30" />
                  </div>
                  <div>
                    <Label>Sync Future Days</Label>
                    <Input type="number" placeholder="365" />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowAddDialog(false)}>Cancel</Button>
                <Button onClick={() => setShowAddDialog(false)}>Connect Calendar</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          
          <Dialog open={showSyncDialog} onOpenChange={setShowSyncDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Sync className="h-4 w-4 mr-2" />
                Sync Now
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Manual Sync</DialogTitle>
                <DialogDescription>Manually synchronize calendar events</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Calendar Provider</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select provider" />
                    </SelectTrigger>
                    <SelectContent>
                      {displayProviders.filter(p => p.status === 'connected').map((provider) => (
                        <SelectItem key={provider.id} value={provider.id}>{provider.name}</SelectItem>
                      ))}
                      <SelectItem value="all">All Connected Calendars</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Sync Type</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="full">Full Sync</SelectItem>
                      <SelectItem value="incremental">Incremental Sync</SelectItem>
                      <SelectItem value="conflicts_only">Resolve Conflicts Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setShowSyncDialog(false)}>Cancel</Button>
                <Button>
                  <Sync className="h-4 w-4 mr-2" />
                  Start Sync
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

      {/* Calendar Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Connected Calendars</p>
                <p className="text-2xl font-bold text-blue-600">
                  {displayProviders.filter(p => p.status === 'connected').length}
                </p>
              </div>
              <Calendar className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Synced Events</p>
                <p className="text-2xl font-bold text-green-600">{calculateTotalEvents()}</p>
              </div>
              <CalendarDays className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Sync Health</p>
                <p className="text-2xl font-bold text-purple-600">{calculateSyncHealth()}%</p>
              </div>
              <CheckCircle className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Conflicts</p>
                <p className="text-2xl font-bold text-red-600">{displayConflicts.length}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Calendar Sync Tabs */}
      <Tabs defaultValue="providers" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="providers">Calendar Providers</TabsTrigger>
          <TabsTrigger value="events">Synced Events</TabsTrigger>
          <TabsTrigger value="conflicts">Sync Conflicts</TabsTrigger>
          <TabsTrigger value="settings">Sync Settings</TabsTrigger>
        </TabsList>

        {/* Calendar Providers */}
        <TabsContent value="providers" className="space-y-4">
          <div className="space-y-4">
            {providersLoading ? (
              <div className="text-center py-8">Loading calendar providers...</div>
            ) : displayProviders.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Calendar className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No calendar providers connected</h3>
                  <p className="text-gray-500 mb-4">Connect calendar services to synchronize appointments and events</p>
                  <Button onClick={() => setShowAddDialog(true)}>
                    <Plus className="h-4 w-4 mr-2" />
                    Connect First Calendar
                  </Button>
                </CardContent>
              </Card>
            ) : (
              displayProviders.map((provider) => (
                <Card key={provider.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start gap-4">
                        <div className="text-3xl">{getProviderIcon(provider.provider)}</div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-2">
                            <h4 className="font-semibold">{provider.name}</h4>
                            <Badge className={getStatusColor(provider.status)}>
                              {provider.status}
                            </Badge>
                            <Badge variant="outline" className="text-xs">
                              {provider.syncDirection}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600 mb-2">
                            {provider.provider} • {provider.accountEmail}
                          </p>
                          <div className="text-sm text-gray-500">
                            Last sync: {new Date(provider.lastSync).toLocaleString()} • 
                            Frequency: {provider.syncFrequency}
                          </div>
                        </div>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      {/* Sync Statistics */}
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div className="text-center">
                          <div className="font-semibold text-blue-600">{provider.statistics.eventsImported}</div>
                          <div className="text-gray-600">Imported</div>
                        </div>
                        <div className="text-center">
                          <div className="font-semibold text-green-600">{provider.statistics.eventsExported}</div>
                          <div className="text-gray-600">Exported</div>
                        </div>
                        <div className="text-center">
                          <div className="font-semibold text-orange-600">{provider.statistics.conflictsResolved}</div>
                          <div className="text-gray-600">Conflicts</div>
                        </div>
                        <div className="text-center">
                          <div className="font-semibold text-purple-600">{provider.statistics.lastSyncDuration}ms</div>
                          <div className="text-gray-600">Last Duration</div>
                        </div>
                      </div>
                      
                      {/* Configuration */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <h5 className="font-medium mb-2">Sync Range</h5>
                          <div className="space-y-1 text-gray-600">
                            <div>Past: {provider.configuration.syncPastDays} days</div>
                            <div>Future: {provider.configuration.syncFutureDays} days</div>
                          </div>
                        </div>
                        <div>
                          <h5 className="font-medium mb-2">Settings</h5>
                          <div className="space-y-1 text-gray-600">
                            <div>Conflict: {provider.configuration.conflictResolution}</div>
                            <div>Reminders: {provider.configuration.enableReminders ? 'Enabled' : 'Disabled'}</div>
                          </div>
                        </div>
                      </div>
                      
                      {/* Credentials Status */}
                      <div className="flex items-center gap-4 text-sm">
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${
                            provider.credentials.hasAccessToken ? 'bg-green-500' : 'bg-red-500'
                          }`}></div>
                          <span>Access Token</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className={`w-2 h-2 rounded-full ${
                            provider.credentials.hasRefreshToken ? 'bg-green-500' : 'bg-red-500'
                          }`}></div>
                          <span>Refresh Token</span>
                        </div>
                        {provider.credentials.expiresAt && (
                          <div className="text-gray-600">
                            Expires: {new Date(provider.credentials.expiresAt).toLocaleDateString()}
                          </div>
                        )}
                      </div>
                      
                      {provider.status === 'error' && (
                        <Alert className="border-red-200 bg-red-50">
                          <AlertTriangle className="h-4 w-4 text-red-600" />
                          <AlertTitle className="text-red-800">Sync Error</AlertTitle>
                          <AlertDescription className="text-red-700">
                            Calendar synchronization is experiencing issues. Check credentials and permissions.
                          </AlertDescription>
                        </Alert>
                      )}
                    </div>
                    
                    <div className="flex gap-2 mt-6 pt-4 border-t">
                      <Button size="sm">
                        <Settings className="h-3 w-3 mr-1" />
                        Configure
                      </Button>
                      <Button variant="outline" size="sm" disabled={provider.status !== 'connected'}>
                        <Sync className="h-3 w-3 mr-1" />
                        Sync Now
                      </Button>
                      <Button variant="outline" size="sm">
                        <RefreshCw className="h-3 w-3 mr-1" />
                        Refresh
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Synced Events */}
        <TabsContent value="events" className="space-y-4">
          <div className="space-y-4">
            {eventsLoading ? (
              <div className="text-center py-8">Loading calendar events...</div>
            ) : displayEvents.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <CalendarDays className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No events synchronized</h3>
                  <p className="text-gray-500">Calendar events will appear here when synchronized</p>
                </CardContent>
              </Card>
            ) : (
              displayEvents.map((event) => (
                <Card key={event.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-medium">{event.title}</h4>
                          <Badge className={getStatusColor(event.status)}>
                            {event.status}
                          </Badge>
                          <Badge className={getStatusColor(event.syncStatus)}>
                            {event.syncStatus}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            {event.visibility}
                          </Badge>
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600 mb-4">
                          <div>
                            <strong>Start:</strong> {new Date(event.startTime).toLocaleString()}
                          </div>
                          <div>
                            <strong>End:</strong> {new Date(event.endTime).toLocaleString()}
                          </div>
                          <div>
                            <strong>Provider:</strong> {event.providerName}
                          </div>
                        </div>
                        
                        {event.description && (
                          <div className="mb-3">
                            <p className="text-sm text-gray-600">{event.description}</p>
                          </div>
                        )}
                        
                        {event.location && (
                          <div className="mb-3">
                            <strong className="text-sm">Location:</strong> {event.location}
                          </div>
                        )}
                        
                        {event.attendees.length > 0 && (
                          <div className="mb-3">
                            <h5 className="font-medium text-sm mb-2">Attendees ({event.attendees.length})</h5>
                            <div className="flex flex-wrap gap-1">
                              {event.attendees.map((attendee, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {attendee.name || attendee.email} ({attendee.status})
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {event.reminders.length > 0 && (
                          <div className="mb-3">
                            <h5 className="font-medium text-sm mb-1">Reminders</h5>
                            <div className="flex flex-wrap gap-1">
                              {event.reminders.map((reminder, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {reminder.method}: {reminder.minutes}min
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {event.metadata && Object.keys(event.metadata).length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {Object.entries(event.metadata).map(([key, value]) => value && (
                              <Badge key={key} variant="outline" className="text-xs">
                                {key}: {value}
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Sync Conflicts */}
        <TabsContent value="conflicts" className="space-y-4">
          <div className="space-y-4">
            {conflictsLoading ? (
              <div className="text-center py-8">Loading sync conflicts...</div>
            ) : displayConflicts.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <CheckCircle className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-medium mb-2">No sync conflicts</h3>
                  <p className="text-gray-500">All calendar events are synchronized without conflicts</p>
                </CardContent>
              </Card>
            ) : (
              displayConflicts.map((conflict) => (
                <Card key={conflict.id}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <h4 className="font-medium">{conflict.eventTitle}</h4>
                          <Badge className="bg-red-100 text-red-800">
                            {conflict.conflictType.replace('_', ' ')}
                          </Badge>
                        </div>
                        
                        <div className="text-sm text-gray-600 mb-4">
                          <strong>Provider:</strong> {conflict.providerName} • 
                          <strong> Detected:</strong> {new Date(conflict.detectedAt).toLocaleString()}
                        </div>
                        
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                          <div>
                            <h5 className="font-medium text-sm mb-2">Local Version</h5>
                            <div className="bg-blue-50 p-3 rounded text-sm">
                              {conflict.localVersion.startTime && (
                                <div><strong>Start:</strong> {new Date(conflict.localVersion.startTime).toLocaleString()}</div>
                              )}
                              {conflict.localVersion.endTime && (
                                <div><strong>End:</strong> {new Date(conflict.localVersion.endTime).toLocaleString()}</div>
                              )}
                            </div>
                          </div>
                          
                          <div>
                            <h5 className="font-medium text-sm mb-2">Remote Version</h5>
                            <div className="bg-orange-50 p-3 rounded text-sm">
                              {conflict.remoteVersion.startTime && (
                                <div><strong>Start:</strong> {new Date(conflict.remoteVersion.startTime).toLocaleString()}</div>
                              )}
                              {conflict.remoteVersion.endTime && (
                                <div><strong>End:</strong> {new Date(conflict.remoteVersion.endTime).toLocaleString()}</div>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        {conflict.resolution && (
                          <div className="p-3 bg-green-50 border border-green-200 rounded text-sm mb-4">
                            <strong>Resolved:</strong> {conflict.resolution} by {conflict.resolvedBy} on {new Date(conflict.resolvedAt!).toLocaleString()}
                          </div>
                        )}
                      </div>
                    </div>
                    
                    {!conflict.resolution && (
                      <div className="flex gap-2 mt-4 pt-4 border-t">
                        <Button size="sm">Keep Local</Button>
                        <Button size="sm" variant="outline">Keep Remote</Button>
                        <Button size="sm" variant="outline">Merge</Button>
                        <Button size="sm" variant="outline">Create Both</Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))
            )}
          </div>
        </TabsContent>

        {/* Sync Settings */}
        <TabsContent value="settings" className="space-y-4">
          <Card>
            <CardContent className="p-8 text-center">
              <Settings className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium mb-2">Calendar Sync Settings</h3>
              <p className="text-gray-500">Global settings and preferences for calendar synchronization</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}