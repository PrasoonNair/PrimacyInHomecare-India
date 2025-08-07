import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Clock, Save, AlertTriangle, User, FileText, Activity } from "lucide-react";
import { useState } from "react";

interface VisitNotesFormProps {
  clientName?: string;
  clientId?: string;
  onSave?: (data: any) => void;
}

export function VisitNotesForm({ clientName = "Client", clientId, onSave }: VisitNotesFormProps) {
  const [formData, setFormData] = useState({
    careProvided: [] as string[],
    clientCondition: {
      mood: '',
      painLevel: '',
      skinCondition: '',
      cognition: '',
      mobility: '',
      hydration: '',
      compliance: ''
    },
    notes: '',
    incidents: false,
    riskNoted: [] as string[],
    followUpActions: [] as string[]
  });

  const careServices = [
    { id: "hygiene", label: "Personal Hygiene (Bathing, Grooming)" },
    { id: "dressing", label: "Dressing / Toileting Assistance" },
    { id: "meals", label: "Meal Preparation / Feeding Support" },
    { id: "medication", label: "Medication Supervision" },
    { id: "monitoring", label: "Blood Sugar / Blood Pressure Monitoring" },
    { id: "mobility", label: "Mobility / Transfers Support" },
    { id: "physio", label: "Physiotherapy / Exercises" },
    { id: "companionship", label: "Companionship / Social Interaction" },
    { id: "housekeeping", label: "Housekeeping / Environment Safety" },
    { id: "wound", label: "Wound Care / Nursing Intervention" },
    { id: "safety", label: "Safety Check / Fall Prevention" },
    { id: "training", label: "Caregiver Training / Family Discussion" },
    { id: "emergency", label: "Emergency Support" }
  ];

  const riskAreas = [
    { id: "falls", label: "Falls" },
    { id: "medication", label: "Medication" },
    { id: "behavioural", label: "Behavioural" },
    { id: "other", label: "Other" }
  ];

  const followUpOptions = [
    { id: "nurse", label: "Schedule follow-up nurse visit" },
    { id: "coordinator", label: "Alert coordinator" },
    { id: "plan", label: "Review care plan" },
    { id: "gp", label: "Escalate to GP / Emergency contact" },
    { id: "none", label: "No action needed" }
  ];

  const handleCareServiceChange = (serviceId: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      careProvided: checked 
        ? [...prev.careProvided, serviceId]
        : prev.careProvided.filter(id => id !== serviceId)
    }));
  };

  const handleRiskChange = (riskId: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      riskNoted: checked 
        ? [...prev.riskNoted, riskId]
        : prev.riskNoted.filter(id => id !== riskId)
    }));
  };

  const handleFollowUpChange = (actionId: string, checked: boolean) => {
    setFormData(prev => ({
      ...prev,
      followUpActions: checked 
        ? [...prev.followUpActions, actionId]
        : prev.followUpActions.filter(id => id !== actionId)
    }));
  };

  const handleSave = () => {
    const visitData = {
      ...formData,
      clientId,
      timestamp: new Date().toISOString(),
      staffId: "current_user", // Will be replaced with actual user ID
      visitType: "routine_visit"
    };
    
    if (onSave) {
      onSave(visitData);
    }
    
    console.log("Visit notes saved:", visitData);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center">
              <User className="h-5 w-5 mr-2" />
              Visit Notes - {clientName}
            </div>
            <div className="flex items-center text-sm text-gray-500">
              <Clock className="h-4 w-4 mr-1" />
              {new Date().toLocaleString()}
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="startTime">Start Time</Label>
              <Input 
                id="startTime" 
                type="time" 
                defaultValue={new Date().toTimeString().slice(0,5)}
                data-testid="input-start-time" 
              />
            </div>
            <div>
              <Label htmlFor="endTime">End Time</Label>
              <Input 
                id="endTime" 
                type="time" 
                data-testid="input-end-time" 
              />
            </div>
            <div>
              <Label htmlFor="visitType">Visit Type</Label>
              <Select defaultValue="routine">
                <SelectTrigger data-testid="select-visit-type">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="routine">Routine Visit</SelectItem>
                  <SelectItem value="unscheduled">Unscheduled Visit</SelectItem>
                  <SelectItem value="emergency">Emergency</SelectItem>
                  <SelectItem value="followup">Follow-up</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Care Provided */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Activity className="h-5 w-5 mr-2" />
            Care Provided During Visit
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {careServices.map((service) => (
              <div key={service.id} className="flex items-center space-x-2">
                <Checkbox 
                  id={service.id}
                  checked={formData.careProvided.includes(service.id)}
                  onCheckedChange={(checked) => handleCareServiceChange(service.id, checked as boolean)}
                  data-testid={`checkbox-care-${service.id}`}
                />
                <Label htmlFor={service.id} className="text-sm">{service.label}</Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Client Condition Observation */}
      <Card>
        <CardHeader>
          <CardTitle>Client Condition Observation</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="mood">Mood / Behavior</Label>
              <Select onValueChange={(value) => setFormData(prev => ({...prev, clientCondition: {...prev.clientCondition, mood: value}}))}>
                <SelectTrigger data-testid="select-mood">
                  <SelectValue placeholder="Select mood" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="anxious">Anxious</SelectItem>
                  <SelectItem value="agitated">Agitated</SelectItem>
                  <SelectItem value="confused">Confused</SelectItem>
                  <SelectItem value="withdrawn">Withdrawn</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="pain">Pain Level</Label>
              <Select onValueChange={(value) => setFormData(prev => ({...prev, clientCondition: {...prev.clientCondition, painLevel: value}}))}>
                <SelectTrigger data-testid="select-pain">
                  <SelectValue placeholder="Select pain level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">None</SelectItem>
                  <SelectItem value="mild">Mild</SelectItem>
                  <SelectItem value="moderate">Moderate</SelectItem>
                  <SelectItem value="severe">Severe</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="skin">Skin Condition</Label>
              <Select onValueChange={(value) => setFormData(prev => ({...prev, clientCondition: {...prev.clientCondition, skinCondition: value}}))}>
                <SelectTrigger data-testid="select-skin">
                  <SelectValue placeholder="Select skin condition" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="intact">Intact</SelectItem>
                  <SelectItem value="redness">Redness</SelectItem>
                  <SelectItem value="bruising">Bruising</SelectItem>
                  <SelectItem value="pressure">Pressure Injury</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="cognition">Cognition / Memory</Label>
              <Select onValueChange={(value) => setFormData(prev => ({...prev, clientCondition: {...prev.clientCondition, cognition: value}}))}>
                <SelectTrigger data-testid="select-cognition">
                  <SelectValue placeholder="Select cognition" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="alert">Alert</SelectItem>
                  <SelectItem value="forgetful">Forgetful</SelectItem>
                  <SelectItem value="confused">Confused</SelectItem>
                  <SelectItem value="disoriented">Disoriented</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="mobility">Mobility / Fall Risk</Label>
              <Select onValueChange={(value) => setFormData(prev => ({...prev, clientCondition: {...prev.clientCondition, mobility: value}}))}>
                <SelectTrigger data-testid="select-mobility">
                  <SelectValue placeholder="Select mobility" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="stable">Stable</SelectItem>
                  <SelectItem value="atrisk">At Risk</SelectItem>
                  <SelectItem value="fall">Fall Reported Today</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="hydration">Hydration / Nutrition</Label>
              <Select onValueChange={(value) => setFormData(prev => ({...prev, clientCondition: {...prev.clientCondition, hydration: value}}))}>
                <SelectTrigger data-testid="select-hydration">
                  <SelectValue placeholder="Select hydration" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="adequate">Adequate</SelectItem>
                  <SelectItem value="poor">Poor Intake</SelectItem>
                  <SelectItem value="refused">Refused Food/Water</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label htmlFor="compliance">Compliance</Label>
            <Select onValueChange={(value) => setFormData(prev => ({...prev, clientCondition: {...prev.clientCondition, compliance: value}}))}>
              <SelectTrigger data-testid="select-compliance">
                <SelectValue placeholder="Select compliance level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="followed">Followed Plan</SelectItem>
                <SelectItem value="refused">Refused Care</SelectItem>
                <SelectItem value="partial">Partial Compliance</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Notes and Incidents */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileText className="h-5 w-5 mr-2" />
              Visit Notes / Narrative
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Textarea 
              placeholder="Detailed observations, client response, care provided, any concerns..."
              rows={6}
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({...prev, notes: e.target.value}))}
              data-testid="textarea-visit-notes"
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <AlertTriangle className="h-5 w-5 mr-2" />
              Incident / Risk Reporting
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center space-x-2">
              <Checkbox 
                id="incident"
                checked={formData.incidents}
                onCheckedChange={(checked) => setFormData(prev => ({...prev, incidents: checked as boolean}))}
                data-testid="checkbox-incident"
              />
              <Label htmlFor="incident">Any Incident Occurred?</Label>
            </div>

            <div>
              <Label className="text-sm font-semibold">Risk Noted:</Label>
              <div className="grid grid-cols-2 gap-2 mt-2">
                {riskAreas.map((risk) => (
                  <div key={risk.id} className="flex items-center space-x-2">
                    <Checkbox 
                      id={`risk-${risk.id}`}
                      checked={formData.riskNoted.includes(risk.id)}
                      onCheckedChange={(checked) => handleRiskChange(risk.id, checked as boolean)}
                      data-testid={`checkbox-risk-${risk.id}`}
                    />
                    <Label htmlFor={`risk-${risk.id}`} className="text-sm">{risk.label}</Label>
                  </div>
                ))}
              </div>
            </div>

            {formData.incidents && (
              <div>
                <Label htmlFor="escalation">Escalation Details</Label>
                <div className="grid grid-cols-2 gap-2">
                  <Input placeholder="Escalated to" data-testid="input-escalated-to" />
                  <Input placeholder="Time" type="time" data-testid="input-escalation-time" />
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Follow-up Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Follow-Up / Next Actions</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {followUpOptions.map((action) => (
              <div key={action.id} className="flex items-center space-x-2">
                <Checkbox 
                  id={`followup-${action.id}`}
                  checked={formData.followUpActions.includes(action.id)}
                  onCheckedChange={(checked) => handleFollowUpChange(action.id, checked as boolean)}
                  data-testid={`checkbox-followup-${action.id}`}
                />
                <Label htmlFor={`followup-${action.id}`} className="text-sm">{action.label}</Label>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Action Buttons */}
      <div className="flex justify-end space-x-4">
        <Button variant="outline" data-testid="button-save-draft">
          Save Draft
        </Button>
        <Button onClick={handleSave} data-testid="button-complete-visit">
          <Save className="h-4 w-4 mr-2" />
          Complete Visit Notes
        </Button>
      </div>
    </div>
  );
}

export default VisitNotesForm;