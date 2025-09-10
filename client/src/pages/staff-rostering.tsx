import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  Calendar, Users, Search, Filter, Plus, Clock, MapPin, 
  Phone, Mail, Eye, Edit, ChevronLeft, ChevronRight,
  CheckCircle, AlertTriangle, MoreHorizontal, UserPlus,
  Download, Upload, Copy, Trash2
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { format, startOfWeek, endOfWeek, eachDayOfInterval, addWeeks, subWeeks, isSameDay } from 'date-fns';

interface RosterEntry {
  id: string;
  clientId: string;
  staffId: string;
  carePlanId?: string;
  serviceCode: string;
  startTime: string;
  endTime: string;
  status: 'scheduled' | 'confirmed' | 'in-progress' | 'completed' | 'cancelled' | 'no-show';
  notes?: string;
  client: {
    id: string;
    fullName: string;
    address: string;
    phone: string;
    postcode: string;
  };
  staff: {
    id: string;
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
    role: string;
  };
  duration: number;
  travelTime?: number;
  approvedBy?: string;
  approvedAt?: string;
  createdAt: string;
}

interface RosterMetrics {
  totalRosters: number;
  activeStaff: number;
  scheduledToday: number;
  completedToday: number;
  pendingApproval: number;
  utilizationRate: number;
  avgTravelTime: number;
  clientsCovered: number;
}

export default function StaffRostering() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [currentWeek, setCurrentWeek] = useState(new Date());
  const [viewMode, setViewMode] = useState<'list' | 'calendar'>('list');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [staffFilter, setStaffFilter] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedRoster, setSelectedRoster] = useState<RosterEntry | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch roster metrics
  const { data: metrics = {
    totalRosters: 0,
    activeStaff: 0,
    scheduledToday: 0,
    completedToday: 0,
    pendingApproval: 0,
    utilizationRate: 0,
    avgTravelTime: 0,
    clientsCovered: 0
  } } = useQuery<RosterMetrics>({
    queryKey: ["/api/rosters/metrics"],
  });

  // Fetch rosters for current week
  const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 });
  const weekEnd = endOfWeek(currentWeek, { weekStartsOn: 1 });
  
  const { data: rosters = [] } = useQuery<RosterEntry[]>({
    queryKey: ["/api/rosters/week", format(weekStart, 'yyyy-MM-dd'), format(weekEnd, 'yyyy-MM-dd'), statusFilter, staffFilter],
    queryFn: () => {
      const params = new URLSearchParams();
      params.append('start', format(weekStart, 'yyyy-MM-dd'));
      params.append('end', format(weekEnd, 'yyyy-MM-dd'));
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (staffFilter !== 'all') params.append('staff', staffFilter);
      return fetch(`/api/rosters/week?${params.toString()}`).then(res => res.json());
    }
  });

  // Fetch staff list for filters
  const { data: staffList = [] } = useQuery<Array<{id: string; firstName: string; lastName: string; role: string}>>({
    queryKey: ["/api/staff/active"],
  });

  // Roster mutations
  const createRosterMutation = useMutation({
    mutationFn: async (rosterData: any) => {
      const response = await fetch('/api/rosters', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(rosterData)
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rosters/week"] });
      queryClient.invalidateQueries({ queryKey: ["/api/rosters/metrics"] });
      setShowAddModal(false);
      toast({
        title: "Roster Created",
        description: "New roster entry has been scheduled successfully."
      });
    }
  });

  const updateRosterMutation = useMutation({
    mutationFn: async ({ rosterId, updates }: { rosterId: string; updates: any }) => {
      const response = await fetch(`/api/rosters/${rosterId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/rosters/week"] });
      queryClient.invalidateQueries({ queryKey: ["/api/rosters/metrics"] });
      setSelectedRoster(null);
      toast({
        title: "Roster Updated",
        description: "Roster entry has been updated successfully."
      });
    }
  });

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      scheduled: { label: 'Scheduled', className: 'bg-blue-100 text-blue-800' },
      confirmed: { label: 'Confirmed', className: 'bg-green-100 text-green-800' },
      'in-progress': { label: 'In Progress', className: 'bg-yellow-100 text-yellow-800' },
      completed: { label: 'Completed', className: 'bg-emerald-100 text-emerald-800' },
      cancelled: { label: 'Cancelled', className: 'bg-red-100 text-red-800' },
      'no-show': { label: 'No Show', className: 'bg-orange-100 text-orange-800' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig];
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  const formatTime = (dateStr: string) => {
    return format(new Date(dateStr), 'HH:mm');
  };

  const formatDuration = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

  const getRostersForDay = (day: Date) => {
    return rosters.filter((roster: RosterEntry) => 
      isSameDay(new Date(roster.startTime), day)
    );
  };

  const filteredRosters = rosters.filter((roster: RosterEntry) => {
    const matchesSearch = 
      roster.client.fullName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      roster.staff.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      roster.staff.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      roster.serviceCode.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesSearch;
  });

  const handleRosterAction = (action: string, roster: RosterEntry) => {
    switch (action) {
      case 'view':
        setSelectedRoster(roster);
        break;
      case 'edit':
        setSelectedRoster(roster);
        break;
      case 'confirm':
        updateRosterMutation.mutate({ rosterId: roster.id, updates: { status: 'confirmed' } });
        break;
      case 'complete':
        updateRosterMutation.mutate({ rosterId: roster.id, updates: { status: 'completed' } });
        break;
      case 'cancel':
        updateRosterMutation.mutate({ rosterId: roster.id, updates: { status: 'cancelled' } });
        break;
      default:
        toast({
          title: "Action",
          description: `${action} action for roster ${roster.id}`
        });
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Staff Rostering</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Comprehensive staff scheduling and roster management
          </p>
        </div>
        <div className="flex gap-3">
          <Button onClick={() => setShowAddModal(true)} data-testid="button-add-roster">
            <Plus className="h-4 w-4 mr-2" />
            Schedule Visit
          </Button>
          <Button variant="outline" data-testid="button-bulk-actions">
            <Upload className="h-4 w-4 mr-2" />
            Bulk Actions
          </Button>
          <Button variant="outline" data-testid="button-export-roster">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* Roster Metrics Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Total Rosters</p>
                <p className="text-2xl font-bold">{metrics.totalRosters}</p>
              </div>
              <Calendar className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Active Staff</p>
                <p className="text-2xl font-bold text-green-600">{metrics.activeStaff}</p>
              </div>
              <Users className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Scheduled Today</p>
                <p className="text-2xl font-bold text-blue-600">{metrics.scheduledToday}</p>
              </div>
              <Clock className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Completed Today</p>
                <p className="text-2xl font-bold text-emerald-600">{metrics.completedToday}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-emerald-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Pending Approval</p>
                <p className="text-2xl font-bold text-orange-600">{metrics.pendingApproval}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Utilization Rate</p>
                <p className="text-2xl font-bold text-purple-600">{metrics.utilizationRate}%</p>
              </div>
              <Users className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Avg Travel Time</p>
                <p className="text-2xl font-bold text-indigo-600">{metrics.avgTravelTime}m</p>
              </div>
              <MapPin className="h-8 w-8 text-indigo-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Clients Covered</p>
                <p className="text-2xl font-bold text-teal-600">{metrics.clientsCovered}</p>
              </div>
              <Users className="h-8 w-8 text-teal-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* View Controls */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                onClick={() => setViewMode('list')}
                data-testid="button-list-view"
              >
                List View
              </Button>
              <Button
                variant={viewMode === 'calendar' ? 'default' : 'outline'}
                onClick={() => setViewMode('calendar')}
                data-testid="button-calendar-view"
              >
                Calendar View
              </Button>
            </div>
            
            <div className="flex gap-3 items-center">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search rosters..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 w-64"
                  data-testid="input-search-rosters"
                />
              </div>
              
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-40" data-testid="select-status-filter">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="scheduled">Scheduled</SelectItem>
                  <SelectItem value="confirmed">Confirmed</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>

              <Select value={staffFilter} onValueChange={setStaffFilter}>
                <SelectTrigger className="w-40" data-testid="select-staff-filter">
                  <Users className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Staff" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Staff</SelectItem>
                  {staffList.map((staff: any) => (
                    <SelectItem key={staff.id} value={staff.id}>
                      {staff.firstName} {staff.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* List View */}
      {viewMode === 'list' && (
        <Card>
          <CardHeader>
            <CardTitle>Roster Entries</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3">Date & Time</th>
                    <th className="text-left p-3">Staff</th>
                    <th className="text-left p-3">Client</th>
                    <th className="text-left p-3">Service</th>
                    <th className="text-left p-3">Duration</th>
                    <th className="text-left p-3">Status</th>
                    <th className="text-left p-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredRosters.map((roster: RosterEntry) => (
                    <tr key={roster.id} className="border-b hover:bg-gray-50 dark:hover:bg-gray-800">
                      <td className="p-3">
                        <div>
                          <p className="font-medium">{format(new Date(roster.startTime), 'MMM dd, yyyy')}</p>
                          <p className="text-sm text-gray-500">
                            {formatTime(roster.startTime)} - {formatTime(roster.endTime)}
                          </p>
                        </div>
                      </td>
                      <td className="p-3">
                        <div>
                          <p className="font-medium">{roster.staff.firstName} {roster.staff.lastName}</p>
                          <p className="text-sm text-gray-500">{roster.staff.role}</p>
                        </div>
                      </td>
                      <td className="p-3">
                        <div>
                          <p className="font-medium">{roster.client.fullName}</p>
                          <p className="text-sm text-gray-500">{roster.client.postcode}</p>
                        </div>
                      </td>
                      <td className="p-3">
                        <p className="text-sm">{roster.serviceCode}</p>
                      </td>
                      <td className="p-3">
                        <p className="text-sm">{formatDuration(roster.duration)}</p>
                        {roster.travelTime && (
                          <p className="text-xs text-gray-500">+{roster.travelTime}m travel</p>
                        )}
                      </td>
                      <td className="p-3">
                        {getStatusBadge(roster.status)}
                      </td>
                      <td className="p-3">
                        <div className="flex space-x-1">
                          <Button variant="ghost" size="sm" onClick={() => handleRosterAction('view', roster)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleRosterAction('edit', roster)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                          {roster.status === 'scheduled' && (
                            <Button variant="ghost" size="sm" onClick={() => handleRosterAction('confirm', roster)}>
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Calendar View */}
      {viewMode === 'calendar' && (
        <Card>
          <CardHeader>
            <div className="flex justify-between items-center">
              <CardTitle>Weekly Calendar</CardTitle>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setCurrentWeek(subWeeks(currentWeek, 1))}>
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm font-medium">
                  {format(weekStart, 'MMM dd')} - {format(weekEnd, 'MMM dd, yyyy')}
                </span>
                <Button variant="outline" size="sm" onClick={() => setCurrentWeek(addWeeks(currentWeek, 1))}>
                  <ChevronRight className="h-4 w-4" />
                </Button>
                <Button variant="outline" size="sm" onClick={() => setCurrentWeek(new Date())}>
                  Today
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-7 gap-2">
              {/* Day Headers */}
              {weekDays.map(day => (
                <div key={day.toISOString()} className="p-2 text-center border-b font-medium">
                  <div className="text-sm text-gray-500">{format(day, 'EEE')}</div>
                  <div className="text-lg">{format(day, 'dd')}</div>
                </div>
              ))}
              
              {/* Calendar Grid */}
              {weekDays.map(day => {
                const dayRosters = getRostersForDay(day);
                return (
                  <div key={day.toISOString()} className="min-h-32 border p-2 space-y-1 bg-gray-50 dark:bg-gray-900">
                    {dayRosters.map((roster: RosterEntry) => (
                      <div
                        key={roster.id}
                        className="p-2 text-xs bg-white dark:bg-gray-800 rounded border cursor-pointer hover:shadow-sm"
                        onClick={() => setSelectedRoster(roster)}
                      >
                        <div className="font-medium truncate">
                          {formatTime(roster.startTime)} - {roster.staff.firstName}
                        </div>
                        <div className="text-gray-600 dark:text-gray-400 truncate">
                          {roster.client.fullName}
                        </div>
                        <div className="flex justify-between items-center mt-1">
                          <span className="text-xs">{formatDuration(roster.duration)}</span>
                          <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                        </div>
                      </div>
                    ))}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Roster Detail Modal */}
      {selectedRoster && (
        <Dialog open={!!selectedRoster} onOpenChange={() => setSelectedRoster(null)}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Roster Details</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label className="text-sm font-medium">Date & Time</Label>
                  <p className="text-sm">{format(new Date(selectedRoster.startTime), 'EEEE, MMM dd, yyyy')}</p>
                  <p className="text-sm text-gray-500">
                    {formatTime(selectedRoster.startTime)} - {formatTime(selectedRoster.endTime)}
                  </p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Status</Label>
                  <div className="mt-1">
                    {getStatusBadge(selectedRoster.status)}
                  </div>
                </div>
                <div>
                  <Label className="text-sm font-medium">Staff Member</Label>
                  <p className="text-sm">{selectedRoster.staff.firstName} {selectedRoster.staff.lastName}</p>
                  <p className="text-sm text-gray-500">{selectedRoster.staff.role}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Client</Label>
                  <p className="text-sm">{selectedRoster.client.fullName}</p>
                  <p className="text-sm text-gray-500">{selectedRoster.client.address}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Service</Label>
                  <p className="text-sm">{selectedRoster.serviceCode}</p>
                </div>
                <div>
                  <Label className="text-sm font-medium">Duration</Label>
                  <p className="text-sm">{formatDuration(selectedRoster.duration)}</p>
                  {selectedRoster.travelTime && (
                    <p className="text-xs text-gray-500">Travel: {selectedRoster.travelTime} minutes</p>
                  )}
                </div>
              </div>

              {selectedRoster.notes && (
                <div>
                  <Label className="text-sm font-medium">Notes</Label>
                  <p className="text-sm bg-gray-50 dark:bg-gray-800 p-2 rounded">{selectedRoster.notes}</p>
                </div>
              )}

              <div className="flex gap-3 pt-4 border-t">
                <Button
                  onClick={() => handleRosterAction('edit', selectedRoster)}
                  data-testid="button-edit-roster"
                >
                  <Edit className="h-4 w-4 mr-2" />
                  Edit
                </Button>
                {selectedRoster.status === 'scheduled' && (
                  <Button
                    variant="outline"
                    onClick={() => handleRosterAction('confirm', selectedRoster)}
                    data-testid="button-confirm-roster"
                  >
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Confirm
                  </Button>
                )}
                <Button
                  variant="outline"
                  onClick={() => {
                    window.open(`tel:${selectedRoster.client.phone}`, '_self');
                  }}
                  data-testid="button-call-client"
                >
                  <Phone className="h-4 w-4 mr-2" />
                  Call Client
                </Button>
                <Button
                  variant="outline"
                  onClick={() => {
                    window.open(`tel:${selectedRoster.staff.phone}`, '_self');
                  }}
                  data-testid="button-call-staff"
                >
                  <Phone className="h-4 w-4 mr-2" />
                  Call Staff
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Add Roster Modal */}
      <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Schedule New Visit</DialogTitle>
          </DialogHeader>
          
          <div className="text-center py-8">
            <UserPlus className="h-12 w-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">Roster creation form will be implemented here</p>
            <Button className="mt-4" onClick={() => setShowAddModal(false)}>
              Close
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}