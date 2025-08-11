import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { CalendarIcon, ClockIcon, MapPinIcon, UserIcon, PlusIcon, EditIcon, TrashIcon } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";

interface Visit {
  id: string;
  clientId: string;
  caregiverId: string;
  scheduledDate: string;
  scheduledTime: string;
  duration: number;
  status: string;
  priority: string;
  serviceType: string;
  location: string;
  notes?: string;
}

interface Client {
  id: string;
  firstName: string;
  lastName: string;
  address: string;
  district: string;
}

interface Caregiver {
  id: string;
  firstName: string;
  lastName: string;
  specializations: string[];
  district: string;
}

export function VisitScheduler() {
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [isCreating, setIsCreating] = useState(false);
  const [editingVisit, setEditingVisit] = useState<Visit | null>(null);
  const [newVisit, setNewVisit] = useState({
    clientId: "",
    caregiverId: "",
    scheduledDate: "",
    scheduledTime: "",
    duration: 60,
    priority: "medium",
    serviceType: "",
    location: "",
    notes: "",
  });

  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch scheduled visits
  const { data: visits = [], isLoading: visitsLoading } = useQuery({
    queryKey: ["/api/visits"],
  });

  // Fetch clients
  const { data: clients = [] } = useQuery({
    queryKey: ["/api/clients"],
  });

  // Fetch caregivers
  const { data: caregivers = [] } = useQuery({
    queryKey: ["/api/users", { role: "care_team_member" }],
  });

  // Create visit mutation
  const createVisitMutation = useMutation({
    mutationFn: async (visitData: any) => {
      return await apiRequest("/api/visits", "POST", visitData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/visits"] });
      toast({
        title: "Visit Scheduled",
        description: "The visit has been successfully scheduled.",
      });
      setIsCreating(false);
      resetForm();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to schedule visit",
        variant: "destructive",
      });
    },
  });

  // Update visit mutation
  const updateVisitMutation = useMutation({
    mutationFn: async ({ visitId, visitData }: { visitId: string; visitData: any }) => {
      return await apiRequest(`/api/visits/${visitId}`, "PATCH", visitData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/visits"] });
      toast({
        title: "Visit Updated",
        description: "The visit has been successfully updated.",
      });
      setEditingVisit(null);
      resetForm();
    },
  });

  // Delete visit mutation
  const deleteVisitMutation = useMutation({
    mutationFn: async (visitId: string) => {
      return await apiRequest(`/api/visits/${visitId}`, "DELETE");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/visits"] });
      toast({
        title: "Visit Cancelled",
        description: "The visit has been successfully cancelled.",
      });
    },
  });

  const resetForm = () => {
    setNewVisit({
      clientId: "",
      caregiverId: "",
      scheduledDate: "",
      scheduledTime: "",
      duration: 60,
      priority: "medium",
      serviceType: "",
      location: "",
      notes: "",
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingVisit) {
      updateVisitMutation.mutate({
        visitId: editingVisit.id,
        visitData: newVisit,
      });
    } else {
      createVisitMutation.mutate(newVisit);
    }
  };

  const handleEdit = (visit: Visit) => {
    setEditingVisit(visit);
    setNewVisit({
      clientId: visit.clientId,
      caregiverId: visit.caregiverId,
      scheduledDate: visit.scheduledDate,
      scheduledTime: visit.scheduledTime,
      duration: visit.duration,
      priority: visit.priority,
      serviceType: visit.serviceType,
      location: visit.location,
      notes: visit.notes || "",
    });
    setIsCreating(true);
  };

  const handleCancel = () => {
    setIsCreating(false);
    setEditingVisit(null);
    resetForm();
  };

  const filteredVisits = selectedDate
    ? visits.filter((visit: Visit) =>
        format(new Date(visit.scheduledDate), "yyyy-MM-dd") === format(selectedDate, "yyyy-MM-dd")
      )
    : visits;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "scheduled":
        return "bg-blue-100 text-blue-800";
      case "in_progress":
        return "bg-yellow-100 text-yellow-800";
      case "completed":
        return "bg-green-100 text-green-800";
      case "cancelled":
        return "bg-red-100 text-red-800";
      case "missed":
        return "bg-orange-100 text-orange-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "high":
        return "bg-red-100 text-red-800";
      case "medium":
        return "bg-yellow-100 text-yellow-800";
      case "low":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  return (
    <div className="space-y-6" data-testid="visit-scheduler">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold tracking-tight" data-testid="scheduler-title">
            Visit Scheduler
          </h2>
          <p className="text-muted-foreground" data-testid="scheduler-description">
            Schedule and manage client visits with GPS tracking and automated notifications
          </p>
        </div>
        <Button 
          onClick={() => setIsCreating(true)}
          data-testid="button-schedule-visit"
        >
          <PlusIcon className="h-4 w-4 mr-2" />
          Schedule Visit
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar View */}
        <Card data-testid="calendar-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CalendarIcon className="h-5 w-5" />
              Calendar
            </CardTitle>
            <CardDescription>Select a date to view scheduled visits</CardDescription>
          </CardHeader>
          <CardContent>
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={setSelectedDate}
              className="rounded-md border"
              data-testid="calendar-picker"
            />
          </CardContent>
        </Card>

        {/* Visits List */}
        <Card className="lg:col-span-2" data-testid="visits-list-card">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ClockIcon className="h-5 w-5" />
              Scheduled Visits
              {selectedDate && (
                <span className="text-sm font-normal text-muted-foreground">
                  for {format(selectedDate, "PPP")}
                </span>
              )}
            </CardTitle>
            <CardDescription>
              {filteredVisits.length} visit(s) scheduled
            </CardDescription>
          </CardHeader>
          <CardContent>
            {visitsLoading ? (
              <div className="text-center py-8" data-testid="loading-visits">
                Loading visits...
              </div>
            ) : filteredVisits.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground" data-testid="no-visits">
                No visits scheduled for this date
              </div>
            ) : (
              <div className="space-y-4" data-testid="visits-list">
                {filteredVisits.map((visit: Visit) => {
                  const client = clients.find((c: Client) => c.id === visit.clientId);
                  const caregiver = caregivers.find((c: Caregiver) => c.id === visit.caregiverId);

                  return (
                    <Card key={visit.id} className="border-l-4 border-l-blue-500" data-testid={`visit-card-${visit.id}`}>
                      <CardContent className="pt-4">
                        <div className="flex items-start justify-between">
                          <div className="space-y-2 flex-1">
                            <div className="flex items-center gap-2">
                              <Badge className={getStatusColor(visit.status)} data-testid={`status-${visit.id}`}>
                                {visit.status}
                              </Badge>
                              <Badge variant="outline" className={getPriorityColor(visit.priority)} data-testid={`priority-${visit.id}`}>
                                {visit.priority}
                              </Badge>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4 text-sm">
                              <div className="flex items-center gap-2">
                                <ClockIcon className="h-4 w-4 text-muted-foreground" />
                                <span data-testid={`time-${visit.id}`}>
                                  {visit.scheduledTime} ({visit.duration} min)
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <UserIcon className="h-4 w-4 text-muted-foreground" />
                                <span data-testid={`client-${visit.id}`}>
                                  {client ? `${client.firstName} ${client.lastName}` : "Unknown Client"}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <MapPinIcon className="h-4 w-4 text-muted-foreground" />
                                <span data-testid={`location-${visit.id}`}>
                                  {visit.location || client?.address || "No location"}
                                </span>
                              </div>
                              <div className="flex items-center gap-2">
                                <UserIcon className="h-4 w-4 text-muted-foreground" />
                                <span data-testid={`caregiver-${visit.id}`}>
                                  {caregiver ? `${caregiver.firstName} ${caregiver.lastName}` : "Unassigned"}
                                </span>
                              </div>
                            </div>

                            {visit.serviceType && (
                              <div className="text-sm text-muted-foreground" data-testid={`service-${visit.id}`}>
                                Service: {visit.serviceType}
                              </div>
                            )}

                            {visit.notes && (
                              <div className="text-sm text-muted-foreground" data-testid={`notes-${visit.id}`}>
                                Notes: {visit.notes}
                              </div>
                            )}
                          </div>

                          <div className="flex gap-2 ml-4">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => handleEdit(visit)}
                              data-testid={`button-edit-${visit.id}`}
                            >
                              <EditIcon className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => deleteVisitMutation.mutate(visit.id)}
                              disabled={deleteVisitMutation.isPending}
                              data-testid={`button-delete-${visit.id}`}
                            >
                              <TrashIcon className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Create/Edit Visit Form */}
      {isCreating && (
        <Card data-testid="visit-form-card">
          <CardHeader>
            <CardTitle>
              {editingVisit ? "Edit Visit" : "Schedule New Visit"}
            </CardTitle>
            <CardDescription>
              {editingVisit ? "Update visit details" : "Create a new visit with client preferences and caregiver availability"}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4" data-testid="visit-form">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="client">Client</Label>
                  <Select
                    value={newVisit.clientId}
                    onValueChange={(value) => setNewVisit({ ...newVisit, clientId: value })}
                    data-testid="select-client"
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select client" />
                    </SelectTrigger>
                    <SelectContent>
                      {clients.map((client: Client) => (
                        <SelectItem key={client.id} value={client.id}>
                          {client.firstName} {client.lastName} - {client.district}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="caregiver">Caregiver</Label>
                  <Select
                    value={newVisit.caregiverId}
                    onValueChange={(value) => setNewVisit({ ...newVisit, caregiverId: value })}
                    data-testid="select-caregiver"
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select caregiver" />
                    </SelectTrigger>
                    <SelectContent>
                      {caregivers.map((caregiver: Caregiver) => (
                        <SelectItem key={caregiver.id} value={caregiver.id}>
                          {caregiver.firstName} {caregiver.lastName} - {caregiver.district}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="date">Date</Label>
                  <Input
                    type="date"
                    value={newVisit.scheduledDate}
                    onChange={(e) => setNewVisit({ ...newVisit, scheduledDate: e.target.value })}
                    required
                    data-testid="input-date"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="time">Time</Label>
                  <Input
                    type="time"
                    value={newVisit.scheduledTime}
                    onChange={(e) => setNewVisit({ ...newVisit, scheduledTime: e.target.value })}
                    required
                    data-testid="input-time"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="duration">Duration (minutes)</Label>
                  <Input
                    type="number"
                    value={newVisit.duration}
                    onChange={(e) => setNewVisit({ ...newVisit, duration: parseInt(e.target.value) })}
                    min="15"
                    max="480"
                    required
                    data-testid="input-duration"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="priority">Priority</Label>
                  <Select
                    value={newVisit.priority}
                    onValueChange={(value) => setNewVisit({ ...newVisit, priority: value })}
                    data-testid="select-priority"
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low</SelectItem>
                      <SelectItem value="medium">Medium</SelectItem>
                      <SelectItem value="high">High</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="serviceType">Service Type</Label>
                  <Input
                    value={newVisit.serviceType}
                    onChange={(e) => setNewVisit({ ...newVisit, serviceType: e.target.value })}
                    placeholder="e.g., Personal Care, Medical Check"
                    data-testid="input-service-type"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="location">Location</Label>
                  <Input
                    value={newVisit.location}
                    onChange={(e) => setNewVisit({ ...newVisit, location: e.target.value })}
                    placeholder="Visit location address"
                    data-testid="input-location"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="notes">Notes</Label>
                <Textarea
                  value={newVisit.notes}
                  onChange={(e) => setNewVisit({ ...newVisit, notes: e.target.value })}
                  placeholder="Additional notes or special instructions"
                  data-testid="textarea-notes"
                />
              </div>

              <Separator />

              <div className="flex gap-2 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleCancel}
                  data-testid="button-cancel"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createVisitMutation.isPending || updateVisitMutation.isPending}
                  data-testid="button-submit"
                >
                  {editingVisit ? "Update Visit" : "Schedule Visit"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
    </div>
  );
}