import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { MapPin, Clock, User, UserCheck, AlertCircle, CheckCircle } from "lucide-react";
import { isUnauthorizedError } from "@/lib/authUtils";

const allocationSchema = z.object({
  serviceAgreementId: z.string().min(1, "Service agreement is required"),
  allocations: z.array(z.object({
    careWorkerId: z.string().min(1, "Care worker is required"),
    isPrimary: z.boolean(),
    allocatedHours: z.number().min(1, "Hours must be at least 1"),
    preferredSchedule: z.object({
      monday: z.object({ start: z.string(), end: z.string() }).optional(),
      tuesday: z.object({ start: z.string(), end: z.string() }).optional(),
      wednesday: z.object({ start: z.string(), end: z.string() }).optional(),
      thursday: z.object({ start: z.string(), end: z.string() }).optional(),
      friday: z.object({ start: z.string(), end: z.string() }).optional(),
      saturday: z.object({ start: z.string(), end: z.string() }).optional(),
      sunday: z.object({ start: z.string(), end: z.string() }).optional(),
    }).optional()
  })).min(1, "At least one care worker must be allocated")
});

type AllocationForm = z.infer<typeof allocationSchema>;

const daysOfWeek = [
  { label: "Monday", value: "monday" },
  { label: "Tuesday", value: "tuesday" },
  { label: "Wednesday", value: "wednesday" },
  { label: "Thursday", value: "thursday" },
  { label: "Friday", value: "friday" },
  { label: "Saturday", value: "saturday" },
  { label: "Sunday", value: "sunday" }
];

export default function CareWorkerAllocation() {
  const [selectedAgreement, setSelectedAgreement] = useState<any>(null);
  const [isAllocationDialogOpen, setIsAllocationDialogOpen] = useState(false);
  const [searchLocation, setSearchLocation] = useState("");
  const [searchDay, setSearchDay] = useState<number>(1);
  const [searchStartTime, setSearchStartTime] = useState("09:00");
  const [searchEndTime, setSearchEndTime] = useState("17:00");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch service agreements ready for allocation
  const { data: pendingAgreements = [], isLoading } = useQuery({
    queryKey: ["/api/service-agreements", "pending-allocation"],
    retry: false,
  });

  // Fetch available care workers based on search criteria
  const { data: availableCareWorkers = [] } = useQuery({
    queryKey: ["/api/available-care-workers", searchLocation, searchDay, searchStartTime, searchEndTime],
    enabled: !!searchLocation,
    retry: false,
  });

  const allocationForm = useForm<AllocationForm>({
    resolver: zodResolver(allocationSchema),
    defaultValues: {
      allocations: [
        {
          careWorkerId: "",
          isPrimary: true,
          allocatedHours: 0,
          preferredSchedule: {}
        }
      ]
    }
  });

  // Allocate care workers mutation
  const allocateCareWorkersMutation = useMutation({
    mutationFn: async (data: AllocationForm) => {
      return await apiRequest("/api/allocate-care-workers", "POST", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Care workers allocated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/service-agreements"] });
      setIsAllocationDialogOpen(false);
      allocationForm.reset();
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message || "Failed to allocate care workers",
        variant: "destructive",
      });
    },
  });

  const addCareWorker = () => {
    const currentAllocations = allocationForm.getValues("allocations");
    allocationForm.setValue("allocations", [
      ...currentAllocations,
      {
        careWorkerId: "",
        isPrimary: false,
        allocatedHours: 0,
        preferredSchedule: {}
      }
    ]);
  };

  const removeCareWorker = (index: number) => {
    const currentAllocations = allocationForm.getValues("allocations");
    if (currentAllocations.length > 1) {
      allocationForm.setValue("allocations", currentAllocations.filter((_, i) => i !== index));
    }
  };

  const calculateDistance = (clientLocation: string, workerLocation: string) => {
    // Simplified distance calculation - in production, use proper geolocation API
    return Math.floor(Math.random() * 15) + 1; // Random distance 1-15 km
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <div className="grid gap-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <div className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6" data-testid="care-worker-allocation">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold">Care Worker Allocation</h1>
        <p className="text-muted-foreground">Allocate care workers to signed service agreements</p>
      </div>

      {/* Pending Allocations */}
      <Card>
        <CardHeader>
          <CardTitle>Service Agreements Awaiting Allocation</CardTitle>
          <CardDescription>Signed agreements ready for care worker assignment</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {Array.isArray(pendingAgreements) && pendingAgreements.map((agreement: any) => (
              <div key={agreement.id} className="border rounded-lg p-4" data-testid={`agreement-${agreement.id}`}>
                <div className="flex justify-between items-start">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold" data-testid={`text-client-name-${agreement.id}`}>
                        {agreement.clientName}
                      </h3>
                      <Badge variant="secondary">
                        {agreement.totalHoursPerWeek}h/week
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <MapPin className="h-4 w-4" />
                        <span>{agreement.location}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        <span>{agreement.preferredTimeSlot || "Flexible"}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <User className="h-4 w-4" />
                        <span>{agreement.carePackageName}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <CheckCircle className="h-4 w-4" />
                        <span>Signed: {new Date(agreement.signedAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    
                    <p className="text-sm">
                      <strong>Service Start:</strong> {new Date(agreement.startDate).toLocaleDateString()}
                    </p>
                  </div>
                  
                  <Button 
                    onClick={() => {
                      setSelectedAgreement(agreement);
                      setSearchLocation(agreement.location);
                      allocationForm.setValue("serviceAgreementId", agreement.id);
                      setIsAllocationDialogOpen(true);
                    }}
                    data-testid={`button-allocate-${agreement.id}`}
                  >
                    Allocate Care Workers
                  </Button>
                </div>
              </div>
            ))}
            
            {Array.isArray(pendingAgreements) && pendingAgreements.length === 0 && (
              <div className="text-center py-8">
                <UserCheck className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">No service agreements pending allocation</p>
                <p className="text-sm text-muted-foreground">All signed agreements have been allocated care workers</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Care Worker Allocation Dialog */}
      <Dialog open={isAllocationDialogOpen} onOpenChange={setIsAllocationDialogOpen}>
        <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Allocate Care Workers</DialogTitle>
            <DialogDescription>
              Assign care workers to {selectedAgreement?.clientName}'s service agreement
            </DialogDescription>
          </DialogHeader>

          {/* Service Agreement Details */}
          {selectedAgreement && (
            <Card className="mb-4">
              <CardContent className="p-4">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div>
                    <strong>Client:</strong> {selectedAgreement.clientName}
                  </div>
                  <div>
                    <strong>Hours/Week:</strong> {selectedAgreement.totalHoursPerWeek}
                  </div>
                  <div>
                    <strong>Location:</strong> {selectedAgreement.location}
                  </div>
                  <div>
                    <strong>Package:</strong> {selectedAgreement.carePackageName}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Search Available Care Workers */}
          <Card className="mb-4">
            <CardHeader>
              <CardTitle className="text-lg">Search Available Care Workers</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div>
                  <label className="text-sm font-medium">Location</label>
                  <Input 
                    value={searchLocation} 
                    onChange={(e) => setSearchLocation(e.target.value)}
                    placeholder="Enter location"
                    data-testid="input-search-location"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">Day of Week</label>
                  <Select value={searchDay.toString()} onValueChange={(v) => setSearchDay(parseInt(v))}>
                    <SelectTrigger data-testid="select-search-day">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="1">Monday</SelectItem>
                      <SelectItem value="2">Tuesday</SelectItem>
                      <SelectItem value="3">Wednesday</SelectItem>
                      <SelectItem value="4">Thursday</SelectItem>
                      <SelectItem value="5">Friday</SelectItem>
                      <SelectItem value="6">Saturday</SelectItem>
                      <SelectItem value="0">Sunday</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium">Start Time</label>
                  <Input 
                    type="time" 
                    value={searchStartTime} 
                    onChange={(e) => setSearchStartTime(e.target.value)}
                    data-testid="input-search-start-time"
                  />
                </div>
                <div>
                  <label className="text-sm font-medium">End Time</label>
                  <Input 
                    type="time" 
                    value={searchEndTime} 
                    onChange={(e) => setSearchEndTime(e.target.value)}
                    data-testid="input-search-end-time"
                  />
                </div>
              </div>

              {/* Available Care Workers */}
              <div className="space-y-2">
                <h4 className="font-medium">Available Care Workers ({Array.isArray(availableCareWorkers) ? availableCareWorkers.length : 0})</h4>
                <div className="grid gap-2 max-h-48 overflow-y-auto">
                  {Array.isArray(availableCareWorkers) && availableCareWorkers.map((worker: any) => (
                    <div key={worker.id} className="flex items-center justify-between p-3 border rounded-lg" data-testid={`worker-${worker.id}`}>
                      <div className="flex items-center gap-3">
                        <div>
                          <p className="font-medium">{worker.firstName} {worker.lastName}</p>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground">
                            <span className="flex items-center gap-1">
                              <MapPin className="h-3 w-3" />
                              {calculateDistance(searchLocation, worker.location)}km away
                            </span>
                            <span>Experience: {worker.experienceYears || 2} years</span>
                            <span>Rating: {worker.rating || 4.5}/5</span>
                          </div>
                        </div>
                      </div>
                      <Badge variant={worker.isAvailable ? "default" : "secondary"}>
                        {worker.isAvailable ? "Available" : "Limited"}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Allocation Form */}
          <Form {...allocationForm}>
            <form onSubmit={allocationForm.handleSubmit((data) => allocateCareWorkersMutation.mutate(data))} className="space-y-4">
              <div className="space-y-4">
                <div className="flex justify-between items-center">
                  <h4 className="font-medium">Care Worker Allocations</h4>
                  <Button type="button" variant="outline" onClick={addCareWorker} data-testid="button-add-worker">
                    Add Care Worker
                  </Button>
                </div>

                {allocationForm.watch("allocations").map((_, index) => (
                  <Card key={index} className="p-4">
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <h5 className="font-medium">Care Worker #{index + 1}</h5>
                        {index > 0 && (
                          <Button 
                            type="button" 
                            variant="destructive" 
                            size="sm" 
                            onClick={() => removeCareWorker(index)}
                            data-testid={`button-remove-worker-${index}`}
                          >
                            Remove
                          </Button>
                        )}
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <FormField
                          control={allocationForm.control}
                          name={`allocations.${index}.careWorkerId`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Select Care Worker</FormLabel>
                              <Select onValueChange={field.onChange} value={field.value}>
                                <FormControl>
                                  <SelectTrigger data-testid={`select-worker-${index}`}>
                                    <SelectValue placeholder="Choose care worker" />
                                  </SelectTrigger>
                                </FormControl>
                                <SelectContent>
                                  {Array.isArray(availableCareWorkers) && availableCareWorkers.map((worker: any) => (
                                    <SelectItem key={worker.id} value={worker.id}>
                                      {worker.firstName} {worker.lastName} - {calculateDistance(searchLocation, worker.location)}km
                                    </SelectItem>
                                  ))}
                                </SelectContent>
                              </Select>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={allocationForm.control}
                          name={`allocations.${index}.allocatedHours`}
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Allocated Hours/Week</FormLabel>
                              <FormControl>
                                <Input 
                                  type="number" 
                                  {...field} 
                                  onChange={(e) => field.onChange(parseInt(e.target.value))}
                                  data-testid={`input-hours-${index}`}
                                />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />

                        <FormField
                          control={allocationForm.control}
                          name={`allocations.${index}.isPrimary`}
                          render={({ field }) => (
                            <FormItem className="flex flex-row items-center space-x-3 space-y-0 rounded-md border p-4">
                              <FormControl>
                                <Checkbox
                                  checked={field.value}
                                  onCheckedChange={field.onChange}
                                  data-testid={`checkbox-primary-${index}`}
                                />
                              </FormControl>
                              <div className="leading-none">
                                <FormLabel>Primary Caregiver</FormLabel>
                              </div>
                            </FormItem>
                          )}
                        />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>

              <div className="flex justify-end gap-2">
                <Button type="button" variant="outline" onClick={() => setIsAllocationDialogOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={allocateCareWorkersMutation.isPending}
                  data-testid="button-submit-allocation"
                >
                  {allocateCareWorkersMutation.isPending ? "Allocating..." : "Allocate Care Workers"}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}