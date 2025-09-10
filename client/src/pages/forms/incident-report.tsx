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
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft, Save, AlertTriangle, Plus, X } from "lucide-react";
import { Link } from "wouter";

export default function IncidentReportForm() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [formData, setFormData] = useState({
    client_id: "",
    client_name: "",
    datetime: new Date().toISOString().slice(0, 16),
    location: "",
    description: "",
    severity: 1,
    actions_taken: "",
    escalated_to: [""],
    closed: false,
    
    // Additional fields
    incident_type: "fall",
    witnesses: [""],
    injuries: "",
    medical_treatment: "",
    doctor_notified: false,
    family_notified: false,
    police_notified: false,
    root_cause: "",
    preventive_measures: "",
    staff_involved: [""],
    photos_taken: false,
    report_filed_by: "",
    follow_up_required: false,
    follow_up_date: "",
    follow_up_notes: ""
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
      [field]: items.length === 0 ? [""] : items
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
        escalated_to: data.escalated_to.filter((e: string) => e.trim()),
        witnesses: data.witnesses.filter((w: string) => w.trim()),
        staff_involved: data.staff_involved.filter((s: string) => s.trim())
      };
      
      const response = await apiRequest('POST', '/api/forms/incident/submit', {
        data: cleanedData,
        clientId: data.client_id
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Incident report submitted",
        description: "The incident has been documented and appropriate parties will be notified"
      });
      setLocation("/exception-dashboard");
    },
    onError: (error: any) => {
      toast({
        title: "Submission failed",
        description: error.message || "Failed to submit incident report",
        variant: "destructive"
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.client_id || !formData.datetime || !formData.description || formData.severity < 1) {
      toast({
        title: "Missing required fields",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }
    submitFormMutation.mutate(formData);
  };

  const getSeverityColor = (severity: number) => {
    if (severity <= 2) return "default";
    if (severity <= 3) return "secondary";
    if (severity <= 4) return "destructive";
    return "destructive";
  };

  const getSeverityLabel = (severity: number) => {
    const labels = ["", "Minor", "Moderate", "Serious", "Severe", "Critical"];
    return labels[severity] || "Unknown";
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <Link href="/exception-dashboard">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Exception Dashboard
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-6 w-6 text-orange-500" />
            Incident Report Form
          </CardTitle>
          <CardDescription>
            Document and report any incidents, accidents, or safety concerns
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Incident Details */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Incident Details</h3>
              
              {/* Alert Box */}
              <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
                <p className="text-sm text-orange-800 font-medium">
                  ⚠️ All incidents must be reported immediately. Serious incidents (severity 4-5) require immediate escalation.
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="datetime">Date & Time of Incident *</Label>
                  <Input
                    id="datetime"
                    type="datetime-local"
                    value={formData.datetime}
                    onChange={(e) => setFormData({ ...formData, datetime: e.target.value })}
                    required
                    data-testid="input-datetime"
                  />
                </div>
                <div>
                  <Label htmlFor="location">Location *</Label>
                  <Input
                    id="location"
                    value={formData.location}
                    onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                    placeholder="Where did the incident occur?"
                    required
                    data-testid="input-location"
                  />
                </div>
                <div>
                  <Label htmlFor="incident_type">Type of Incident</Label>
                  <Select value={formData.incident_type} onValueChange={(value) => setFormData({ ...formData, incident_type: value })}>
                    <SelectTrigger id="incident_type" data-testid="select-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fall">Fall</SelectItem>
                      <SelectItem value="medication_error">Medication Error</SelectItem>
                      <SelectItem value="injury">Injury</SelectItem>
                      <SelectItem value="behavioral">Behavioral Incident</SelectItem>
                      <SelectItem value="property_damage">Property Damage</SelectItem>
                      <SelectItem value="missing_person">Missing Person</SelectItem>
                      <SelectItem value="abuse_allegation">Abuse Allegation</SelectItem>
                      <SelectItem value="equipment_failure">Equipment Failure</SelectItem>
                      <SelectItem value="infection">Infection/Illness</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="report_filed_by">Report Filed By</Label>
                  <Input
                    id="report_filed_by"
                    value={formData.report_filed_by}
                    onChange={(e) => setFormData({ ...formData, report_filed_by: e.target.value })}
                    placeholder="Name of person filing report"
                    data-testid="input-filed-by"
                  />
                </div>
              </div>
            </div>

            {/* Client Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Client Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="client_id">Client ID *</Label>
                  <Input
                    id="client_id"
                    value={formData.client_id}
                    onChange={(e) => setFormData({ ...formData, client_id: e.target.value })}
                    placeholder="Client identifier"
                    required
                    data-testid="input-client-id"
                  />
                </div>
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
              </div>
            </div>

            {/* Incident Description */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Incident Description</h3>
              <div>
                <Label htmlFor="description">Detailed Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Provide a detailed description of what happened, including sequence of events"
                  rows={5}
                  required
                  data-testid="textarea-description"
                />
              </div>
              
              <div>
                <Label htmlFor="injuries">Injuries Sustained</Label>
                <Textarea
                  id="injuries"
                  value={formData.injuries}
                  onChange={(e) => setFormData({ ...formData, injuries: e.target.value })}
                  placeholder="Describe any injuries (if none, write 'None')"
                  rows={3}
                  data-testid="textarea-injuries"
                />
              </div>
            </div>

            {/* Severity Assessment */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Severity Assessment</h3>
              <div>
                <Label>Incident Severity (1-5) *</Label>
                <div className="mt-2">
                  <RadioGroup
                    value={formData.severity.toString()}
                    onValueChange={(value) => setFormData({ ...formData, severity: parseInt(value) })}
                  >
                    <div className="grid grid-cols-5 gap-2">
                      {[1, 2, 3, 4, 5].map((level) => (
                        <Card key={level} className="p-3">
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value={level.toString()} id={`severity-${level}`} />
                            <Label htmlFor={`severity-${level}`} className="cursor-pointer">
                              <Badge variant={getSeverityColor(level)}>
                                {level} - {getSeverityLabel(level)}
                              </Badge>
                            </Label>
                          </div>
                        </Card>
                      ))}
                    </div>
                  </RadioGroup>
                  <p className="text-sm text-muted-foreground mt-2">
                    1: Minor (no injury) | 2: Moderate (minor injury) | 3: Serious (medical attention) | 
                    4: Severe (hospitalization) | 5: Critical (life-threatening)
                  </p>
                </div>
              </div>
            </div>

            {/* Witnesses and Staff */}
            <div className="space-y-4">
              <div>
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-lg font-semibold">Witnesses</h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => addArrayItem("witnesses")}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add Witness
                  </Button>
                </div>
                {formData.witnesses.map((witness, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <Input
                      value={witness}
                      onChange={(e) => updateArrayItem("witnesses", index, e.target.value)}
                      placeholder={`Witness ${index + 1} name and contact`}
                      data-testid={`input-witness-${index}`}
                    />
                    {formData.witnesses.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeArrayItem("witnesses", index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <h3 className="text-lg font-semibold">Staff Involved</h3>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => addArrayItem("staff_involved")}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add Staff
                  </Button>
                </div>
                {formData.staff_involved.map((staff, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <Input
                      value={staff}
                      onChange={(e) => updateArrayItem("staff_involved", index, e.target.value)}
                      placeholder={`Staff member ${index + 1} name and role`}
                      data-testid={`input-staff-${index}`}
                    />
                    {formData.staff_involved.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeArrayItem("staff_involved", index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Actions Taken */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Actions Taken</h3>
              <div>
                <Label htmlFor="actions_taken">Immediate Actions Taken *</Label>
                <Textarea
                  id="actions_taken"
                  value={formData.actions_taken}
                  onChange={(e) => setFormData({ ...formData, actions_taken: e.target.value })}
                  placeholder="What immediate actions were taken to address the incident?"
                  rows={3}
                  required
                  data-testid="textarea-actions"
                />
              </div>
              
              <div>
                <Label htmlFor="medical_treatment">Medical Treatment Provided</Label>
                <Textarea
                  id="medical_treatment"
                  value={formData.medical_treatment}
                  onChange={(e) => setFormData({ ...formData, medical_treatment: e.target.value })}
                  placeholder="Describe any medical treatment or first aid provided"
                  rows={2}
                  data-testid="textarea-treatment"
                />
              </div>
            </div>

            {/* Notifications */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Notifications</h3>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="doctor_notified"
                    checked={formData.doctor_notified}
                    onCheckedChange={(checked) => setFormData({ ...formData, doctor_notified: checked as boolean })}
                    data-testid="checkbox-doctor"
                  />
                  <Label htmlFor="doctor_notified" className="cursor-pointer">
                    Doctor Notified
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="family_notified"
                    checked={formData.family_notified}
                    onCheckedChange={(checked) => setFormData({ ...formData, family_notified: checked as boolean })}
                    data-testid="checkbox-family"
                  />
                  <Label htmlFor="family_notified" className="cursor-pointer">
                    Family Notified
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="police_notified"
                    checked={formData.police_notified}
                    onCheckedChange={(checked) => setFormData({ ...formData, police_notified: checked as boolean })}
                    data-testid="checkbox-police"
                  />
                  <Label htmlFor="police_notified" className="cursor-pointer">
                    Police Notified
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="photos_taken"
                    checked={formData.photos_taken}
                    onCheckedChange={(checked) => setFormData({ ...formData, photos_taken: checked as boolean })}
                    data-testid="checkbox-photos"
                  />
                  <Label htmlFor="photos_taken" className="cursor-pointer">
                    Photos Taken
                  </Label>
                </div>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <Label>Escalated To</Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => addArrayItem("escalated_to")}
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add Person
                  </Button>
                </div>
                {formData.escalated_to.map((person, index) => (
                  <div key={index} className="flex gap-2 mb-2">
                    <Input
                      value={person}
                      onChange={(e) => updateArrayItem("escalated_to", index, e.target.value)}
                      placeholder={`Name and role of person notified`}
                      data-testid={`input-escalated-${index}`}
                    />
                    {formData.escalated_to.length > 1 && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => removeArrayItem("escalated_to", index)}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Root Cause Analysis */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Root Cause Analysis</h3>
              <div>
                <Label htmlFor="root_cause">Root Cause Analysis</Label>
                <Textarea
                  id="root_cause"
                  value={formData.root_cause}
                  onChange={(e) => setFormData({ ...formData, root_cause: e.target.value })}
                  placeholder="What were the underlying causes of this incident?"
                  rows={3}
                  data-testid="textarea-root-cause"
                />
              </div>
              <div>
                <Label htmlFor="preventive_measures">Preventive Measures</Label>
                <Textarea
                  id="preventive_measures"
                  value={formData.preventive_measures}
                  onChange={(e) => setFormData({ ...formData, preventive_measures: e.target.value })}
                  placeholder="What measures will be taken to prevent similar incidents?"
                  rows={3}
                  data-testid="textarea-preventive"
                />
              </div>
            </div>

            {/* Follow-up */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Follow-up Required</h3>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="follow_up_required"
                  checked={formData.follow_up_required}
                  onCheckedChange={(checked) => setFormData({ ...formData, follow_up_required: checked as boolean })}
                  data-testid="checkbox-followup"
                />
                <Label htmlFor="follow_up_required" className="cursor-pointer">
                  Follow-up Required
                </Label>
              </div>
              
              {formData.follow_up_required && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 ml-6">
                  <div>
                    <Label htmlFor="follow_up_date">Follow-up Date</Label>
                    <Input
                      id="follow_up_date"
                      type="date"
                      value={formData.follow_up_date}
                      onChange={(e) => setFormData({ ...formData, follow_up_date: e.target.value })}
                      data-testid="input-followup-date"
                    />
                  </div>
                  <div>
                    <Label htmlFor="follow_up_notes">Follow-up Notes</Label>
                    <Input
                      id="follow_up_notes"
                      value={formData.follow_up_notes}
                      onChange={(e) => setFormData({ ...formData, follow_up_notes: e.target.value })}
                      placeholder="What needs to be followed up?"
                      data-testid="input-followup-notes"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Case Status */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Case Status</h3>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="closed"
                  checked={formData.closed}
                  onCheckedChange={(checked) => setFormData({ ...formData, closed: checked as boolean })}
                  data-testid="checkbox-closed"
                />
                <Label htmlFor="closed" className="cursor-pointer">
                  Case Closed (All actions completed)
                </Label>
              </div>
              {formData.closed && (
                <Badge className="bg-green-100 text-green-800">
                  ✓ Case Closed
                </Badge>
              )}
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-4 pt-6 border-t">
              <Button type="button" variant="outline" onClick={() => setLocation("/exception-dashboard")}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitFormMutation.isPending} data-testid="button-submit">
                <Save className="h-4 w-4 mr-2" />
                {submitFormMutation.isPending ? "Submitting..." : "Submit Report"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}