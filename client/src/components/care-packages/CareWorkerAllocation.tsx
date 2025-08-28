import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  Users, 
  MapPin, 
  Clock, 
  Star, 
  TrendingUp, 
  AlertTriangle,
  CheckCircle,
  Zap,
  Target,
  DollarSign
} from "lucide-react";

interface AllocationSuggestion {
  careWorkerId: string;
  careWorkerName: string;
  clientId: string;
  score: number;
  reasoning: string[];
  travelTime: number;
  skillMatch: number;
  availability: number;
  workloadBalance: number;
  clientPreference: number;
  estimatedCost: number;
}

interface AllocationRequest {
  clientId: string;
  serviceType: string;
  location: {
    latitude: number;
    longitude: number;
    address: string;
  };
  requiredSkills: string[];
  preferredCaregivers?: string[];
  blacklistedCaregivers?: string[];
  scheduledDate: string;
  startTime: string;
  endTime: string;
  priority: 'low' | 'medium' | 'high' | 'urgent';
  specialRequirements?: string[];
}

export function CareWorkerAllocation() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [allocationRequest, setAllocationRequest] = useState<Partial<AllocationRequest>>({
    serviceType: 'personal_care',
    priority: 'medium',
    requiredSkills: [],
    location: {
      latitude: 19.0760,
      longitude: 72.8777,
      address: 'Mumbai, Maharashtra'
    }
  });
  
  const [showSuggestions, setShowSuggestions] = useState(false);

  // Fetch clients for selection
  const { data: clients = [] } = useQuery({
    queryKey: ['/api/clients'],
  });

  // Fetch care workers for reference
  const { data: careWorkers = [] } = useQuery({
    queryKey: ['/api/users', { role: 'care_team_member' }],
  });

  // Get allocation suggestions mutation
  const suggestionsMutation = useMutation({
    mutationFn: (request: AllocationRequest) => 
      apiRequest('POST', '/api/allocation/suggest', request),
    onSuccess: (data) => {
      setShowSuggestions(true);
      toast({
        title: "Allocation Suggestions Generated",
        description: `Found ${data.suggestions?.length || 0} optimal matches`,
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to generate allocation suggestions",
        variant: "destructive",
      });
    }
  });

  // Conflict detection mutation
  const conflictMutation = useMutation({
    mutationFn: (data: any) => 
      apiRequest('POST', '/api/allocation/conflicts/detect', data),
    onSuccess: (data) => {
      if (data.hasConflicts) {
        toast({
          title: "Schedule Conflicts Detected",
          description: `Found ${data.conflictCount} potential conflicts`,
          variant: "destructive",
        });
      } else {
        toast({
          title: "No Conflicts",
          description: "Schedule is clear for assignment",
        });
      }
    }
  });

  const handleGenerateSuggestions = async () => {
    if (!allocationRequest.clientId || !allocationRequest.scheduledDate || 
        !allocationRequest.startTime || !allocationRequest.endTime) {
      toast({
        title: "Missing Information",
        description: "Please fill in all required fields",
        variant: "destructive",
      });
      return;
    }

    suggestionsMutation.mutate(allocationRequest as AllocationRequest);
  };

  const handleCheckConflicts = (careWorkerId: string) => {
    if (!allocationRequest.scheduledDate || !allocationRequest.startTime || !allocationRequest.endTime) {
      return;
    }

    conflictMutation.mutate({
      careWorkerId,
      scheduledDate: allocationRequest.scheduledDate,
      startTime: allocationRequest.startTime,
      endTime: allocationRequest.endTime
    });
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return "text-green-600 bg-green-50";
    if (score >= 60) return "text-yellow-600 bg-yellow-50";
    return "text-red-600 bg-red-50";
  };

  const getScoreBadgeColor = (score: number) => {
    if (score >= 80) return "bg-green-100 text-green-800";
    if (score >= 60) return "bg-yellow-100 text-yellow-800";
    return "bg-red-100 text-red-800";
  };

  return (
    <div className="space-y-6" data-testid="care-worker-allocation">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900" data-testid="allocation-title">
          Intelligent Care Worker Allocation
        </h2>
        <p className="text-gray-600" data-testid="allocation-description">
          AI-powered matching system for optimal care worker assignments
        </p>
      </div>

      {/* Allocation Request Form */}
      <Card data-testid="allocation-form">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-5 w-5" />
            Allocation Request
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Client Selection */}
            <div className="space-y-2">
              <Label htmlFor="client-select">Client</Label>
              <Select 
                value={allocationRequest.clientId} 
                onValueChange={(value) => 
                  setAllocationRequest(prev => ({ ...prev, clientId: value }))
                }
              >
                <SelectTrigger id="client-select" data-testid="select-client">
                  <SelectValue placeholder="Select client" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client: any) => (
                    <SelectItem key={client.id} value={client.id}>
                      {client.firstName} {client.lastName}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Service Type */}
            <div className="space-y-2">
              <Label htmlFor="service-type">Service Type</Label>
              <Select 
                value={allocationRequest.serviceType} 
                onValueChange={(value) => 
                  setAllocationRequest(prev => ({ ...prev, serviceType: value }))
                }
              >
                <SelectTrigger id="service-type" data-testid="select-service-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="personal_care">Personal Care</SelectItem>
                  <SelectItem value="nursing">Nursing Care</SelectItem>
                  <SelectItem value="physiotherapy">Physiotherapy</SelectItem>
                  <SelectItem value="companion">Companion Care</SelectItem>
                  <SelectItem value="specialized">Specialized Care</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Date */}
            <div className="space-y-2">
              <Label htmlFor="scheduled-date">Scheduled Date</Label>
              <Input
                id="scheduled-date"
                type="date"
                value={allocationRequest.scheduledDate}
                onChange={(e) => 
                  setAllocationRequest(prev => ({ ...prev, scheduledDate: e.target.value }))
                }
                data-testid="input-scheduled-date"
              />
            </div>

            {/* Time Range */}
            <div className="space-y-2">
              <Label>Time Range</Label>
              <div className="flex gap-2">
                <Input
                  type="time"
                  placeholder="Start time"
                  value={allocationRequest.startTime}
                  onChange={(e) => 
                    setAllocationRequest(prev => ({ ...prev, startTime: e.target.value }))
                  }
                  data-testid="input-start-time"
                />
                <Input
                  type="time"
                  placeholder="End time"
                  value={allocationRequest.endTime}
                  onChange={(e) => 
                    setAllocationRequest(prev => ({ ...prev, endTime: e.target.value }))
                  }
                  data-testid="input-end-time"
                />
              </div>
            </div>

            {/* Priority */}
            <div className="space-y-2">
              <Label htmlFor="priority">Priority Level</Label>
              <Select 
                value={allocationRequest.priority} 
                onValueChange={(value: any) => 
                  setAllocationRequest(prev => ({ ...prev, priority: value }))
                }
              >
                <SelectTrigger id="priority" data-testid="select-priority">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Location */}
            <div className="space-y-2">
              <Label htmlFor="location">Location</Label>
              <Input
                id="location"
                placeholder="Client address"
                value={allocationRequest.location?.address}
                onChange={(e) => 
                  setAllocationRequest(prev => ({ 
                    ...prev, 
                    location: { ...prev.location!, address: e.target.value }
                  }))
                }
                data-testid="input-location"
              />
            </div>
          </div>

          {/* Required Skills */}
          <div className="space-y-2">
            <Label htmlFor="required-skills">Required Skills (comma-separated)</Label>
            <Input
              id="required-skills"
              placeholder="e.g., nursing, dementia care, mobility assistance"
              value={allocationRequest.requiredSkills?.join(', ')}
              onChange={(e) => 
                setAllocationRequest(prev => ({ 
                  ...prev, 
                  requiredSkills: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                }))
              }
              data-testid="input-required-skills"
            />
          </div>

          {/* Special Requirements */}
          <div className="space-y-2">
            <Label htmlFor="special-requirements">Special Requirements</Label>
            <Textarea
              id="special-requirements"
              placeholder="Any special instructions or requirements..."
              value={allocationRequest.specialRequirements?.join('\n')}
              onChange={(e) => 
                setAllocationRequest(prev => ({ 
                  ...prev, 
                  specialRequirements: e.target.value.split('\n').filter(Boolean)
                }))
              }
              data-testid="textarea-special-requirements"
            />
          </div>

          <Button 
            onClick={handleGenerateSuggestions}
            disabled={suggestionsMutation.isPending}
            className="w-full"
            data-testid="button-generate-suggestions"
          >
            <Zap className="h-4 w-4 mr-2" />
            {suggestionsMutation.isPending ? 'Analyzing...' : 'Generate Smart Suggestions'}
          </Button>
        </CardContent>
      </Card>

      {/* Allocation Suggestions */}
      {showSuggestions && suggestionsMutation.data?.suggestions && (
        <Card data-testid="allocation-suggestions">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5" />
              Optimal Care Worker Matches
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {suggestionsMutation.data.suggestions.map((suggestion: AllocationSuggestion, index: number) => (
                <Card key={suggestion.careWorkerId} className="border-l-4 border-l-blue-500">
                  <CardContent className="p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-2">
                          <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-semibold">
                            {index + 1}
                          </div>
                          <div>
                            <h3 className="font-semibold text-gray-900" data-testid={`worker-name-${index}`}>
                              {suggestion.careWorkerName}
                            </h3>
                            <p className="text-sm text-gray-500">ID: {suggestion.careWorkerId}</p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getScoreBadgeColor(suggestion.score)} data-testid={`score-badge-${index}`}>
                          {suggestion.score}% Match
                        </Badge>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleCheckConflicts(suggestion.careWorkerId)}
                          data-testid={`button-check-conflicts-${index}`}
                        >
                          <AlertTriangle className="h-4 w-4 mr-1" />
                          Check Conflicts
                        </Button>
                      </div>
                    </div>

                    {/* Score Breakdown */}
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-3 mb-3">
                      <div className="text-center">
                        <div className="text-lg font-semibold text-green-600">
                          {Math.round(suggestion.skillMatch * 100)}%
                        </div>
                        <div className="text-xs text-gray-500">Skills</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold text-blue-600">
                          {suggestion.travelTime}min
                        </div>
                        <div className="text-xs text-gray-500">Travel</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold text-purple-600">
                          {Math.round(suggestion.availability * 100)}%
                        </div>
                        <div className="text-xs text-gray-500">Available</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold text-orange-600">
                          {Math.round(suggestion.workloadBalance * 100)}%
                        </div>
                        <div className="text-xs text-gray-500">Balance</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold text-green-600">
                          ₹{suggestion.estimatedCost}
                        </div>
                        <div className="text-xs text-gray-500">Est. Cost</div>
                      </div>
                    </div>

                    {/* Reasoning */}
                    <div className="space-y-2">
                      <h4 className="font-medium text-gray-900">AI Analysis:</h4>
                      <div className="space-y-1">
                        {suggestion.reasoning.map((reason, reasonIndex) => (
                          <div key={reasonIndex} className="flex items-start gap-2 text-sm">
                            <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                            <span className="text-gray-600">{reason}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex gap-2 mt-4">
                      <Button size="sm" data-testid={`button-assign-${index}`}>
                        <Users className="h-4 w-4 mr-1" />
                        Assign Worker
                      </Button>
                      <Button size="sm" variant="outline" data-testid={`button-view-profile-${index}`}>
                        View Profile
                      </Button>
                      <Button size="sm" variant="outline" data-testid={`button-contact-worker-${index}`}>
                        Contact
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Summary Statistics */}
            <Alert className="mt-4">
              <TrendingUp className="h-4 w-4" />
              <AlertDescription>
                <strong>Optimization Summary:</strong> Found {suggestionsMutation.data.suggestions.length} qualified matches. 
                Best match has {suggestionsMutation.data.bestMatch?.score}% compatibility score with estimated 
                ₹{suggestionsMutation.data.bestMatch?.estimatedCost} cost and {suggestionsMutation.data.bestMatch?.travelTime} minute travel time.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">
                  {careWorkers.filter((w: any) => w.status === 'active').length}
                </div>
                <div className="text-sm text-gray-500">Active Workers</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">87%</div>
                <div className="text-sm text-gray-500">Match Accuracy</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <Clock className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">4.2min</div>
                <div className="text-sm text-gray-500">Avg Assignment</div>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                <DollarSign className="h-5 w-5 text-orange-600" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">₹12.5K</div>
                <div className="text-sm text-gray-500">Cost Savings</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}