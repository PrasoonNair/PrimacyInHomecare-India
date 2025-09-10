import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft, Save, Target, Plus, X } from "lucide-react";
import { Link } from "wouter";

export default function CarePlanForm() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    version: "1.0",
    goals: [""],
    interventions: [""],
    frequency: "",
    duration_weeks: "",
    staff_skills: [""],
    equipment: [""],
    start_date: new Date().toISOString().split('T')[0],
    next_review_date: "",
    family_approved: false,
    
    // Additional fields
    client_name: "",
    client_id: "",
    assessment_id: "",
    care_level: "Standard",
    primary_diagnosis: "",
    secondary_diagnosis: "",
    care_objectives: "",
    success_metrics: "",
    emergency_protocol: "",
    family_involvement: "",
    cultural_considerations: "",
    dietary_requirements: "",
    medication_schedule: "",
    therapy_requirements: ""
  });

  const addArrayItem = (field: string) => {
    setFormData({
      ...formData,
      [field]: [...(formData[field as keyof typeof formData] as string[]), ""]
    });
  };

  const removeArrayItem = (field: string, index: number) => {
    const items = [...(formData[field as keyof typeof formData] as string[])];
    items.splice(index, 1);
    setFormData({
      ...formData,
      [field]: items
    });
  };

  const updateArrayItem = (field: string, index: number, value: string) => {
    const items = [...(formData[field as keyof typeof formData] as string[])];
    items[index] = value;
    setFormData({
      ...formData,
      [field]: items
    });
  };

  const submitFormMutation = useMutation({
    mutationFn: async (data: any) => {
      // Filter out empty array items
      const cleanedData = {
        ...data,
        goals: data.goals.filter((g: string) => g.trim()),
        interventions: data.interventions.filter((i: string) => i.trim()),
        staff_skills: data.staff_skills.filter((s: string) => s.trim()),
        equipment: data.equipment.filter((e: string) => e.trim())
      };
      
      const response = await apiRequest('POST', '/api/forms/care_plan/submit', {
        data: cleanedData,
        clientId: data.client_id || `CLIENT-${Date.now()}`
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Care plan created successfully",
        description: "The care plan has been saved and is ready for implementation"
      });
      setLocation("/care-plan-management-upgraded");
    },
    onError: (error: any) => {
      toast({
        title: "Submission failed",
        description: error.message || "Failed to submit care plan",
        variant: "destructive"
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const hasGoals = formData.goals.some(g => g.trim());
    const hasInterventions = formData.interventions.some(i => i.trim());
    
    if (!hasGoals || !hasInterventions || !formData.start_date || !formData.family_approved) {
      toast({
        title: "Missing required fields",
        description: "Please fill in goals, interventions, start date and obtain family approval",
        variant: "destructive"
      });
      return;
    }
    submitFormMutation.mutate(formData);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <Link href="/care-plan-management-upgraded">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Care Plans
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="h-6 w-6" />
            Care Plan Development
          </CardTitle>
          <CardDescription>
            Create a comprehensive care plan based on assessment results
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Client Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Client Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="client_name">Client Name</Label>
                  <Input
                    id="client_name"
                    value={formData.client_name}
                    onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                    placeholder="Client full name"
                    data-testid="input-client-name"
                  />
                </div>
                <div>
                  <Label htmlFor="client_id">Client ID</Label>
                  <Input
                    id="client_id"
                    value={formData.client_id}
                    onChange={(e) => setFormData({ ...formData, client_id: e.target.value })}
                    placeholder="Client identifier"
                    data-testid="input-client-id"
                  />
                </div>
                <div>
                  <Label htmlFor="assessment_id">Assessment ID</Label>
                  <Input
                    id="assessment_id"
                    value={formData.assessment_id}
                    onChange={(e) => setFormData({ ...formData, assessment_id: e.target.value })}
                    placeholder="Related assessment"
                    data-testid="input-assessment-id"
                  />
                </div>
              </div>
            </div>

            {/* Medical Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Medical Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="primary_diagnosis">Primary Diagnosis</Label>
                  <Input
                    id="primary_diagnosis"
                    value={formData.primary_diagnosis}
                    onChange={(e) => setFormData({ ...formData, primary_diagnosis: e.target.value })}
                    placeholder="Main medical condition"
                    data-testid="input-primary-diagnosis"
                  />
                </div>
                <div>
                  <Label htmlFor="secondary_diagnosis">Secondary Diagnosis</Label>
                  <Input
                    id="secondary_diagnosis"
                    value={formData.secondary_diagnosis}
                    onChange={(e) => setFormData({ ...formData, secondary_diagnosis: e.target.value })}
                    placeholder="Additional conditions"
                    data-testid="input-secondary-diagnosis"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="medication_schedule">Medication Schedule</Label>
                <Textarea
                  id="medication_schedule"
                  value={formData.medication_schedule}
                  onChange={(e) => setFormData({ ...formData, medication_schedule: e.target.value })}
                  placeholder="List all medications with timing and dosage"
                  rows={3}
                  data-testid="textarea-medications"
                />
              </div>
            </div>

            {/* Care Goals */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Care Goals *</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addArrayItem("goals")}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Goal
                </Button>
              </div>
              {formData.goals.map((goal, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={goal}
                    onChange={(e) => updateArrayItem("goals", index, e.target.value)}
                    placeholder={`Goal ${index + 1}: e.g., Improve mobility and independence`}
                    data-testid={`input-goal-${index}`}
                  />
                  {formData.goals.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeArrayItem("goals", index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>

            {/* Interventions */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Interventions *</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addArrayItem("interventions")}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Intervention
                </Button>
              </div>
              {formData.interventions.map((intervention, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={intervention}
                    onChange={(e) => updateArrayItem("interventions", index, e.target.value)}
                    placeholder={`Intervention ${index + 1}: e.g., Daily physiotherapy exercises`}
                    data-testid={`input-intervention-${index}`}
                  />
                  {formData.interventions.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeArrayItem("interventions", index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>

            {/* Service Details */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Service Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="frequency">Service Frequency *</Label>
                  <Input
                    id="frequency"
                    value={formData.frequency}
                    onChange={(e) => setFormData({ ...formData, frequency: e.target.value })}
                    placeholder="e.g., Daily, Twice weekly"
                    data-testid="input-frequency"
                  />
                </div>
                <div>
                  <Label htmlFor="duration_weeks">Duration (weeks)</Label>
                  <Input
                    id="duration_weeks"
                    type="number"
                    value={formData.duration_weeks}
                    onChange={(e) => setFormData({ ...formData, duration_weeks: e.target.value })}
                    placeholder="Duration in weeks"
                    min="1"
                    data-testid="input-duration"
                  />
                </div>
                <div>
                  <Label htmlFor="care_level">Care Level</Label>
                  <Select value={formData.care_level} onValueChange={(value) => setFormData({ ...formData, care_level: value })}>
                    <SelectTrigger id="care_level" data-testid="select-care-level">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Basic">Basic</SelectItem>
                      <SelectItem value="Standard">Standard</SelectItem>
                      <SelectItem value="Enhanced">Enhanced</SelectItem>
                      <SelectItem value="Complex">Complex</SelectItem>
                      <SelectItem value="Palliative">Palliative</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Staff Requirements */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Required Staff Skills</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addArrayItem("staff_skills")}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Skill
                </Button>
              </div>
              {formData.staff_skills.map((skill, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={skill}
                    onChange={(e) => updateArrayItem("staff_skills", index, e.target.value)}
                    placeholder={`Required skill ${index + 1}: e.g., Dementia care training`}
                    data-testid={`input-skill-${index}`}
                  />
                  {formData.staff_skills.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeArrayItem("staff_skills", index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>

            {/* Equipment Requirements */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h3 className="text-lg font-semibold">Required Equipment</h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addArrayItem("equipment")}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Equipment
                </Button>
              </div>
              {formData.equipment.map((item, index) => (
                <div key={index} className="flex gap-2">
                  <Input
                    value={item}
                    onChange={(e) => updateArrayItem("equipment", index, e.target.value)}
                    placeholder={`Equipment ${index + 1}: e.g., Wheelchair, Walking frame`}
                    data-testid={`input-equipment-${index}`}
                  />
                  {formData.equipment.length > 1 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      onClick={() => removeArrayItem("equipment", index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>

            {/* Additional Considerations */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Additional Considerations</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="dietary_requirements">Dietary Requirements</Label>
                  <Textarea
                    id="dietary_requirements"
                    value={formData.dietary_requirements}
                    onChange={(e) => setFormData({ ...formData, dietary_requirements: e.target.value })}
                    placeholder="Special dietary needs or restrictions"
                    rows={2}
                    data-testid="textarea-dietary"
                  />
                </div>
                <div>
                  <Label htmlFor="cultural_considerations">Cultural Considerations</Label>
                  <Textarea
                    id="cultural_considerations"
                    value={formData.cultural_considerations}
                    onChange={(e) => setFormData({ ...formData, cultural_considerations: e.target.value })}
                    placeholder="Cultural or religious preferences"
                    rows={2}
                    data-testid="textarea-cultural"
                  />
                </div>
              </div>
              <div>
                <Label htmlFor="family_involvement">Family Involvement</Label>
                <Textarea
                  id="family_involvement"
                  value={formData.family_involvement}
                  onChange={(e) => setFormData({ ...formData, family_involvement: e.target.value })}
                  placeholder="How family members will be involved in care"
                  rows={2}
                  data-testid="textarea-family"
                />
              </div>
              <div>
                <Label htmlFor="emergency_protocol">Emergency Protocol</Label>
                <Textarea
                  id="emergency_protocol"
                  value={formData.emergency_protocol}
                  onChange={(e) => setFormData({ ...formData, emergency_protocol: e.target.value })}
                  placeholder="Steps to follow in case of emergency"
                  rows={3}
                  data-testid="textarea-emergency"
                />
              </div>
            </div>

            {/* Planning Dates */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Planning Timeline</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="version">Plan Version</Label>
                  <Input
                    id="version"
                    value={formData.version}
                    onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                    placeholder="e.g., 1.0"
                    data-testid="input-version"
                  />
                </div>
                <div>
                  <Label htmlFor="start_date">Start Date *</Label>
                  <Input
                    id="start_date"
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    required
                    data-testid="input-start-date"
                  />
                </div>
                <div>
                  <Label htmlFor="next_review_date">Next Review Date</Label>
                  <Input
                    id="next_review_date"
                    type="date"
                    value={formData.next_review_date}
                    onChange={(e) => setFormData({ ...formData, next_review_date: e.target.value })}
                    data-testid="input-review-date"
                  />
                </div>
              </div>
            </div>

            {/* Success Metrics */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Success Metrics</h3>
              <div>
                <Label htmlFor="success_metrics">How will success be measured?</Label>
                <Textarea
                  id="success_metrics"
                  value={formData.success_metrics}
                  onChange={(e) => setFormData({ ...formData, success_metrics: e.target.value })}
                  placeholder="Define measurable outcomes and success indicators"
                  rows={3}
                  data-testid="textarea-success"
                />
              </div>
            </div>

            {/* Approval */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Approval</h3>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="family_approved"
                  checked={formData.family_approved}
                  onCheckedChange={(checked) => setFormData({ ...formData, family_approved: checked as boolean })}
                  data-testid="checkbox-approved"
                />
                <Label htmlFor="family_approved" className="cursor-pointer">
                  Family has reviewed and approved this care plan *
                </Label>
              </div>
              {formData.family_approved && (
                <Badge className="bg-green-100 text-green-800">
                  ✓ Family Approval Obtained
                </Badge>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-4 pt-6 border-t">
              <Button type="button" variant="outline" onClick={() => setLocation("/care-plan-management-upgraded")}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitFormMutation.isPending} data-testid="button-submit">
                <Save className="h-4 w-4 mr-2" />
                {submitFormMutation.isPending ? "Creating..." : "Create Care Plan"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}