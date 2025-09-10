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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft, Save, ClipboardCheck, AlertCircle } from "lucide-react";
import { Link } from "wouter";

// Medical conditions list
const medicalConditions = [
  { key: "hypertension", label: "Hypertension" },
  { key: "diabetes", label: "Diabetes" },
  { key: "cardiac_issues", label: "Cardiac Issues" },
  { key: "stroke", label: "Stroke" },
  { key: "respiratory_problems", label: "Respiratory Problems" },
  { key: "kidney_disease", label: "Kidney Disease" },
  { key: "liver_disease", label: "Liver Disease" },
  { key: "dementia_cognitive", label: "Dementia/Cognitive Issues" },
  { key: "mental_health", label: "Mental Health Issues" },
  { key: "arthritis_joint_pain", label: "Arthritis/Joint Pain" },
  { key: "hearing_loss", label: "Hearing Loss" },
  { key: "vision_loss", label: "Vision Loss" },
  { key: "urinary_incontinence", label: "Urinary Incontinence" },
  { key: "falls_history", label: "History of Falls" },
  { key: "recent_hospitalisation", label: "Recent Hospitalisation" }
];

// ADL activities
const adlActivities = [
  { key: "bathing", label: "Bathing" },
  { key: "dressing", label: "Dressing" },
  { key: "eating", label: "Eating" },
  { key: "toileting", label: "Toileting" },
  { key: "transferring", label: "Transferring" },
  { key: "continence", label: "Continence" }
];

// IADL activities
const iadlActivities = [
  { key: "shopping", label: "Shopping" },
  { key: "cooking", label: "Cooking" },
  { key: "housekeeping", label: "Housekeeping" },
  { key: "laundry", label: "Laundry" },
  { key: "transportation", label: "Transportation" },
  { key: "medication_management", label: "Medication Management" },
  { key: "financial_management", label: "Financial Management" },
  { key: "telephone_use", label: "Telephone Use" }
];

// Risk areas
const riskAreas = [
  { key: "fall_risk", label: "Fall Risk" },
  { key: "cognitive_risk", label: "Cognitive Risk" },
  { key: "medication_risk", label: "Medication Risk" },
  { key: "social_isolation_risk", label: "Social Isolation Risk" },
  { key: "financial_abuse_risk", label: "Financial Abuse Risk" }
];

export default function GeriatricAssessmentForm() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("client-info");
  
  const [formData, setFormData] = useState({
    // Client Information
    client_name: "",
    age: "",
    gender: "Male",
    address: "",
    phone_number: "",
    email: "",
    next_of_kin: "",
    relationship: "",
    emergency_contact: "",
    language_spoken: "English",
    religion_culture: "",
    referred_by: "",
    assessment_date: new Date().toISOString().split('T')[0],
    assessed_by: "",
    
    // Medical Conditions
    medical_conditions: {} as any,
    
    // ADLs
    activities_daily_living: {} as any,
    
    // IADLs
    instrumental_activities: {} as any,
    
    // Risk Assessment
    risk_assessment: {
      fall_risk: "Low",
      cognitive_risk: "Low",
      medication_risk: "Low",
      social_isolation_risk: "Low",
      financial_abuse_risk: "Low",
      overall_risk_level: "Low"
    },
    
    // Care Recommendations
    care_recommendations: "",
    equipment_needed: [],
    service_frequency: "",
    care_package_level: "Bronze",
    
    // Completion
    assessment_complete: false,
    family_consent: false,
    next_review_date: ""
  });

  const submitFormMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/forms/geriatric_assessment/submit', {
        data: data,
        clientId: data.client_name.replace(/\s+/g, '-').toUpperCase() + '-' + Date.now()
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Assessment submitted successfully",
        description: "The geriatric assessment has been completed and saved"
      });
      setLocation("/assessment");
    },
    onError: (error: any) => {
      toast({
        title: "Submission failed",
        description: error.message || "Failed to submit assessment",
        variant: "destructive"
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.client_name || !formData.age || !formData.assessment_complete) {
      toast({
        title: "Incomplete assessment",
        description: "Please complete all required fields and mark assessment as complete",
        variant: "destructive"
      });
      return;
    }
    submitFormMutation.mutate(formData);
  };

  const calculateOverallRisk = () => {
    const risks = formData.risk_assessment;
    const highRiskCount = Object.values(risks).filter(r => r === "High").length;
    const mediumRiskCount = Object.values(risks).filter(r => r === "Medium").length;
    
    let overallRisk = "Low";
    if (highRiskCount >= 2) overallRisk = "Critical";
    else if (highRiskCount >= 1) overallRisk = "High";
    else if (mediumRiskCount >= 2) overallRisk = "Medium";
    
    setFormData({
      ...formData,
      risk_assessment: { ...risks, overall_risk_level: overallRisk }
    });
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-6">
        <Link href="/assessment">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Assessments
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardCheck className="h-6 w-6" />
            Detailed Geriatric In-Home Assessment
          </CardTitle>
          <CardDescription>
            Comprehensive assessment for elderly care planning
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit}>
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid grid-cols-6 w-full">
                <TabsTrigger value="client-info">Client Info</TabsTrigger>
                <TabsTrigger value="medical">Medical</TabsTrigger>
                <TabsTrigger value="functional">Functional</TabsTrigger>
                <TabsTrigger value="risk">Risk</TabsTrigger>
                <TabsTrigger value="care-plan">Care Plan</TabsTrigger>
                <TabsTrigger value="completion">Complete</TabsTrigger>
              </TabsList>

              {/* Client Information Tab */}
              <TabsContent value="client-info" className="space-y-4 mt-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="client_name">Client Name *</Label>
                    <Input
                      id="client_name"
                      value={formData.client_name}
                      onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                      placeholder="Full name"
                      required
                      data-testid="input-client-name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="age">Age *</Label>
                    <Input
                      id="age"
                      type="number"
                      value={formData.age}
                      onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                      placeholder="Age in years"
                      min="0"
                      max="150"
                      required
                      data-testid="input-age"
                    />
                  </div>
                  <div>
                    <Label htmlFor="gender">Gender *</Label>
                    <Select value={formData.gender} onValueChange={(value) => setFormData({ ...formData, gender: value })}>
                      <SelectTrigger id="gender" data-testid="select-gender">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="phone_number">Phone Number</Label>
                    <Input
                      id="phone_number"
                      type="tel"
                      value={formData.phone_number}
                      onChange={(e) => setFormData({ ...formData, phone_number: e.target.value })}
                      placeholder="+91 XXXXX XXXXX"
                      data-testid="input-phone"
                    />
                  </div>
                  <div>
                    <Label htmlFor="next_of_kin">Next of Kin</Label>
                    <Input
                      id="next_of_kin"
                      value={formData.next_of_kin}
                      onChange={(e) => setFormData({ ...formData, next_of_kin: e.target.value })}
                      placeholder="Name of next of kin"
                      data-testid="input-next-of-kin"
                    />
                  </div>
                  <div>
                    <Label htmlFor="emergency_contact">Emergency Contact</Label>
                    <Input
                      id="emergency_contact"
                      type="tel"
                      value={formData.emergency_contact}
                      onChange={(e) => setFormData({ ...formData, emergency_contact: e.target.value })}
                      placeholder="Emergency contact number"
                      data-testid="input-emergency-contact"
                    />
                  </div>
                  <div>
                    <Label htmlFor="assessed_by">Assessed By *</Label>
                    <Input
                      id="assessed_by"
                      value={formData.assessed_by}
                      onChange={(e) => setFormData({ ...formData, assessed_by: e.target.value })}
                      placeholder="Name of assessor"
                      required
                      data-testid="input-assessor"
                    />
                  </div>
                  <div>
                    <Label htmlFor="assessment_date">Assessment Date *</Label>
                    <Input
                      id="assessment_date"
                      type="date"
                      value={formData.assessment_date}
                      onChange={(e) => setFormData({ ...formData, assessment_date: e.target.value })}
                      required
                      data-testid="input-assessment-date"
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="address">Full Address</Label>
                  <Textarea
                    id="address"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    placeholder="Complete address"
                    rows={3}
                    data-testid="textarea-address"
                  />
                </div>
              </TabsContent>

              {/* Medical History Tab */}
              <TabsContent value="medical" className="space-y-4 mt-6">
                <h3 className="text-lg font-semibold mb-4">Medical Conditions</h3>
                <div className="space-y-4">
                  {medicalConditions.map((condition) => (
                    <Card key={condition.key} className="p-4">
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <Label className="text-base">{condition.label}</Label>
                          <Checkbox
                            checked={formData.medical_conditions[condition.key]?.present || false}
                            onCheckedChange={(checked) => {
                              setFormData({
                                ...formData,
                                medical_conditions: {
                                  ...formData.medical_conditions,
                                  [condition.key]: {
                                    present: checked,
                                    comments: formData.medical_conditions[condition.key]?.comments || ""
                                  }
                                }
                              });
                            }}
                            data-testid={`checkbox-${condition.key}`}
                          />
                        </div>
                        {formData.medical_conditions[condition.key]?.present && (
                          <Textarea
                            placeholder="Additional comments or details"
                            value={formData.medical_conditions[condition.key]?.comments || ""}
                            onChange={(e) => {
                              setFormData({
                                ...formData,
                                medical_conditions: {
                                  ...formData.medical_conditions,
                                  [condition.key]: {
                                    ...formData.medical_conditions[condition.key],
                                    comments: e.target.value
                                  }
                                }
                              });
                            }}
                            rows={2}
                            className="mt-2"
                            data-testid={`textarea-${condition.key}`}
                          />
                        )}
                      </div>
                    </Card>
                  ))}
                </div>
              </TabsContent>

              {/* Functional Assessment Tab */}
              <TabsContent value="functional" className="space-y-6 mt-6">
                {/* ADLs */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Activities of Daily Living (ADLs)</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {adlActivities.map((activity) => (
                      <Card key={activity.key} className="p-4">
                        <Label className="text-base mb-3 block">{activity.label}</Label>
                        <RadioGroup
                          value={formData.activities_daily_living[activity.key] || "Independent"}
                          onValueChange={(value) => {
                            setFormData({
                              ...formData,
                              activities_daily_living: {
                                ...formData.activities_daily_living,
                                [activity.key]: value
                              }
                            });
                          }}
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="Independent" id={`${activity.key}-independent`} />
                            <Label htmlFor={`${activity.key}-independent`}>Independent</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="Requires Assistance" id={`${activity.key}-assistance`} />
                            <Label htmlFor={`${activity.key}-assistance`}>Requires Assistance</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="Dependent" id={`${activity.key}-dependent`} />
                            <Label htmlFor={`${activity.key}-dependent`}>Dependent</Label>
                          </div>
                        </RadioGroup>
                      </Card>
                    ))}
                  </div>
                </div>

                {/* IADLs */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Instrumental Activities of Daily Living (IADLs)</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {iadlActivities.map((activity) => (
                      <Card key={activity.key} className="p-4">
                        <Label className="text-base mb-3 block">{activity.label}</Label>
                        <RadioGroup
                          value={formData.instrumental_activities[activity.key] || "Independent"}
                          onValueChange={(value) => {
                            setFormData({
                              ...formData,
                              instrumental_activities: {
                                ...formData.instrumental_activities,
                                [activity.key]: value
                              }
                            });
                          }}
                        >
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="Independent" id={`${activity.key}-iadl-independent`} />
                            <Label htmlFor={`${activity.key}-iadl-independent`}>Independent</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="Requires Assistance" id={`${activity.key}-iadl-assistance`} />
                            <Label htmlFor={`${activity.key}-iadl-assistance`}>Requires Assistance</Label>
                          </div>
                          <div className="flex items-center space-x-2">
                            <RadioGroupItem value="Unable" id={`${activity.key}-iadl-unable`} />
                            <Label htmlFor={`${activity.key}-iadl-unable`}>Unable</Label>
                          </div>
                        </RadioGroup>
                      </Card>
                    ))}
                  </div>
                </div>
              </TabsContent>

              {/* Risk Assessment Tab */}
              <TabsContent value="risk" className="space-y-4 mt-6">
                <h3 className="text-lg font-semibold mb-4">Risk Assessment</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {riskAreas.map((risk) => (
                    <Card key={risk.key} className="p-4">
                      <Label className="text-base mb-3 block">{risk.label}</Label>
                      <RadioGroup
                        value={formData.risk_assessment[risk.key] || "Low"}
                        onValueChange={(value) => {
                          setFormData({
                            ...formData,
                            risk_assessment: {
                              ...formData.risk_assessment,
                              [risk.key]: value
                            }
                          });
                        }}
                      >
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="Low" id={`${risk.key}-low`} />
                          <Label htmlFor={`${risk.key}-low`}>Low</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="Medium" id={`${risk.key}-medium`} />
                          <Label htmlFor={`${risk.key}-medium`}>Medium</Label>
                        </div>
                        <div className="flex items-center space-x-2">
                          <RadioGroupItem value="High" id={`${risk.key}-high`} />
                          <Label htmlFor={`${risk.key}-high`}>High</Label>
                        </div>
                      </RadioGroup>
                    </Card>
                  ))}
                </div>
                
                <Card className="p-4 mt-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label className="text-lg">Overall Risk Level</Label>
                      <p className="text-sm text-muted-foreground mt-1">
                        Based on individual risk assessments
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge 
                        variant={
                          formData.risk_assessment.overall_risk_level === "Critical" ? "destructive" :
                          formData.risk_assessment.overall_risk_level === "High" ? "destructive" :
                          formData.risk_assessment.overall_risk_level === "Medium" ? "secondary" :
                          "default"
                        }
                        className="text-lg px-4 py-2"
                      >
                        {formData.risk_assessment.overall_risk_level}
                      </Badge>
                      <Button type="button" onClick={calculateOverallRisk} variant="outline" size="sm">
                        Recalculate
                      </Button>
                    </div>
                  </div>
                </Card>
              </TabsContent>

              {/* Care Plan Tab */}
              <TabsContent value="care-plan" className="space-y-4 mt-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="care_recommendations">Care Plan Recommendations *</Label>
                    <Textarea
                      id="care_recommendations"
                      value={formData.care_recommendations}
                      onChange={(e) => setFormData({ ...formData, care_recommendations: e.target.value })}
                      placeholder="Detailed care plan recommendations based on assessment"
                      rows={4}
                      data-testid="textarea-recommendations"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="service_frequency">Recommended Service Frequency</Label>
                    <Input
                      id="service_frequency"
                      value={formData.service_frequency}
                      onChange={(e) => setFormData({ ...formData, service_frequency: e.target.value })}
                      placeholder="e.g., Daily, Twice weekly, 24/7"
                      data-testid="input-frequency"
                    />
                  </div>
                  
                  <div>
                    <Label htmlFor="care_package_level">Recommended Care Package Level</Label>
                    <Select 
                      value={formData.care_package_level} 
                      onValueChange={(value) => setFormData({ ...formData, care_package_level: value })}
                    >
                      <SelectTrigger id="care_package_level" data-testid="select-package">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Bronze">Bronze - Basic Support</SelectItem>
                        <SelectItem value="Silver">Silver - Enhanced Care</SelectItem>
                        <SelectItem value="Gold">Gold - Premium 24/7 Care</SelectItem>
                      </SelectContent>
                    </Select>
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
              </TabsContent>

              {/* Completion Tab */}
              <TabsContent value="completion" className="space-y-4 mt-6">
                <Card className="p-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
                      <div>
                        <h3 className="font-semibold">Assessment Summary</h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          Client: {formData.client_name || "Not specified"} | 
                          Age: {formData.age || "Not specified"} | 
                          Risk Level: {formData.risk_assessment.overall_risk_level}
                        </p>
                      </div>
                      <AlertCircle className="h-5 w-5 text-muted-foreground" />
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="assessment_complete"
                          checked={formData.assessment_complete}
                          onCheckedChange={(checked) => setFormData({ ...formData, assessment_complete: checked as boolean })}
                          data-testid="checkbox-complete"
                        />
                        <Label htmlFor="assessment_complete" className="cursor-pointer">
                          I confirm that this assessment is complete and accurate
                        </Label>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Checkbox
                          id="family_consent"
                          checked={formData.family_consent}
                          onCheckedChange={(checked) => setFormData({ ...formData, family_consent: checked as boolean })}
                          data-testid="checkbox-family-consent"
                        />
                        <Label htmlFor="family_consent" className="cursor-pointer">
                          Family consent has been obtained for the care plan
                        </Label>
                      </div>
                    </div>
                    
                    {formData.assessment_complete && formData.family_consent && (
                      <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
                        <p className="text-sm text-green-800">
                          ✓ Assessment ready for submission
                        </p>
                      </div>
                    )}
                  </div>
                </Card>
              </TabsContent>
            </Tabs>

            {/* Action Buttons */}
            <div className="flex justify-between items-center mt-8 pt-6 border-t">
              <div className="flex gap-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    const tabs = ["client-info", "medical", "functional", "risk", "care-plan", "completion"];
                    const currentIndex = tabs.indexOf(activeTab);
                    if (currentIndex > 0) {
                      setActiveTab(tabs[currentIndex - 1]);
                    }
                  }}
                  disabled={activeTab === "client-info"}
                >
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => {
                    const tabs = ["client-info", "medical", "functional", "risk", "care-plan", "completion"];
                    const currentIndex = tabs.indexOf(activeTab);
                    if (currentIndex < tabs.length - 1) {
                      setActiveTab(tabs[currentIndex + 1]);
                    }
                  }}
                  disabled={activeTab === "completion"}
                >
                  Next
                </Button>
              </div>
              
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={() => setLocation("/assessment")}>
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={submitFormMutation.isPending || !formData.assessment_complete || !formData.family_consent}
                  data-testid="button-submit"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {submitFormMutation.isPending ? "Submitting..." : "Submit Assessment"}
                </Button>
              </div>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}