import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { CalendarIcon, FileText, AlertTriangle, CheckCircle } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";

// Assessment form schema
const assessmentFormSchema = z.object({
  // Basic Information
  referralId: z.string().min(1, "Referral ID is required"),
  assessmentDate: z.string().min(1, "Assessment date is required"),
  assessorName: z.string().min(2, "Assessor name is required"),
  assessorRole: z.string().min(2, "Assessor role is required"),
  
  // Physical Assessment
  vitalSigns: z.object({
    bloodPressure: z.string().optional(),
    heartRate: z.string().optional(),
    temperature: z.string().optional(),
    respiratoryRate: z.string().optional(),
    oxygenSaturation: z.string().optional(),
  }),
  
  // Functional Assessment
  adlScore: z.object({
    bathing: z.enum(["independent", "assisted", "dependent"]),
    dressing: z.enum(["independent", "assisted", "dependent"]),
    toileting: z.enum(["independent", "assisted", "dependent"]),
    transferring: z.enum(["independent", "assisted", "dependent"]),
    continence: z.enum(["independent", "assisted", "dependent"]),
    feeding: z.enum(["independent", "assisted", "dependent"]),
  }),
  
  iadlScore: z.object({
    shopping: z.enum(["independent", "assisted", "unable"]),
    housework: z.enum(["independent", "assisted", "unable"]),
    accounting: z.enum(["independent", "assisted", "unable"]),
    foodPreparation: z.enum(["independent", "assisted", "unable"]),
    transportation: z.enum(["independent", "assisted", "unable"]),
  }),
  
  // Cognitive Assessment
  cognitiveStatus: z.enum(["normal", "mild_impairment", "moderate_impairment", "severe_impairment"]),
  mentalHealthStatus: z.enum(["stable", "mild_symptoms", "moderate_symptoms", "severe_symptoms"]),
  
  // Environmental Assessment
  homeEnvironment: z.object({
    accessibility: z.enum(["fully_accessible", "partially_accessible", "not_accessible"]),
    safety: z.enum(["safe", "minor_hazards", "major_hazards"]),
    cleanliness: z.enum(["clean", "acceptable", "concerning"]),
    utilities: z.enum(["all_working", "some_issues", "major_issues"]),
  }),
  
  // Care Plan Recommendations
  recommendedServices: z.array(z.enum([
    "skilled_nursing", "physiotherapy", "occupational_therapy", 
    "speech_therapy", "medical_social_work", "home_health_aide",
    "nutritionist", "wound_care", "medication_management"
  ])).min(1, "At least one service must be recommended"),
  
  frequency: z.enum(["daily", "alternate_days", "weekly", "bi_weekly", "monthly"]),
  duration: z.string().min(1, "Duration is required"),
  priority: z.enum(["low", "medium", "high", "critical"]),
  
  // Assessment Notes
  clinicalFindings: z.string().min(10, "Clinical findings must be detailed"),
  riskFactors: z.string().optional(),
  goalsOfCare: z.string().min(10, "Goals of care must be specified"),
  barriers: z.string().optional(),
  
  // Equipment Needs
  equipmentNeeded: z.array(z.string()).optional(),
  
  // Follow-up Requirements
  followUpDate: z.string().optional(),
  nextReviewDate: z.string().min(1, "Next review date is required"),
  
  // Approval Status
  assessmentStatus: z.enum(["draft", "pending_review", "approved", "rejected"]),
  reviewerComments: z.string().optional(),
});

type AssessmentFormData = z.infer<typeof assessmentFormSchema>;

interface AssessmentFormProps {
  referralId?: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function AssessmentForm({ referralId, onSuccess, onCancel }: AssessmentFormProps) {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<AssessmentFormData>({
    resolver: zodResolver(assessmentFormSchema),
    defaultValues: {
      referralId: referralId || "",
      assessmentDate: new Date().toISOString().split('T')[0],
      vitalSigns: {},
      adlScore: {
        bathing: "independent",
        dressing: "independent",
        toileting: "independent",
        transferring: "independent",
        continence: "independent",
        feeding: "independent",
      },
      iadlScore: {
        shopping: "independent",
        housework: "independent",
        accounting: "independent",
        foodPreparation: "independent",
        transportation: "independent",
      },
      cognitiveStatus: "normal",
      mentalHealthStatus: "stable",
      homeEnvironment: {
        accessibility: "fully_accessible",
        safety: "safe",
        cleanliness: "clean",
        utilities: "all_working",
      },
      recommendedServices: [],
      frequency: "weekly",
      priority: "medium",
      assessmentStatus: "draft",
      equipmentNeeded: [],
    },
  });

  const createAssessmentMutation = useMutation({
    mutationFn: async (data: AssessmentFormData) => {
      return await apiRequest("/api/assessments", "POST", data);
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Assessment completed successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/assessments"] });
      queryClient.invalidateQueries({ queryKey: ["/api/referrals"] });
      form.reset();
      onSuccess?.();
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
        description: "Failed to save assessment. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: AssessmentFormData) => {
    setIsSubmitting(true);
    try {
      await createAssessmentMutation.mutateAsync(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  const serviceOptions = [
    { value: "skilled_nursing", label: "Skilled Nursing" },
    { value: "physiotherapy", label: "Physiotherapy" },
    { value: "occupational_therapy", label: "Occupational Therapy" },
    { value: "speech_therapy", label: "Speech Therapy" },
    { value: "medical_social_work", label: "Medical Social Work" },
    { value: "home_health_aide", label: "Home Health Aide" },
    { value: "nutritionist", label: "Nutritionist" },
    { value: "wound_care", label: "Wound Care" },
    { value: "medication_management", label: "Medication Management" },
  ];

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <Card className="shadow-material-1">
        <CardHeader className="border-b border-gray-200">
          <CardTitle className="text-xl font-semibold text-gray-900">
            Clinical Assessment Form
          </CardTitle>
          <p className="text-sm text-gray-600">
            Complete comprehensive assessment for care planning and service recommendations
          </p>
        </CardHeader>
        <CardContent className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              
              {/* Basic Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Assessment Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="referralId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Referral ID *</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter referral ID" {...field} data-testid="input-referral-id" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="assessmentDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Assessment Date *</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} data-testid="input-assessment-date" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="assessorName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Assessor Name *</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter assessor's name" {...field} data-testid="input-assessor-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="assessorRole"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Assessor Role *</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Registered Nurse, Physiotherapist" {...field} data-testid="input-assessor-role" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <Separator />

              {/* Vital Signs */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Vital Signs</h3>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <FormField
                    control={form.control}
                    name="vitalSigns.bloodPressure"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Blood Pressure</FormLabel>
                        <FormControl>
                          <Input placeholder="120/80" {...field} data-testid="input-bp" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="vitalSigns.heartRate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Heart Rate</FormLabel>
                        <FormControl>
                          <Input placeholder="72 bpm" {...field} data-testid="input-hr" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="vitalSigns.temperature"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Temperature</FormLabel>
                        <FormControl>
                          <Input placeholder="98.6°F" {...field} data-testid="input-temp" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="vitalSigns.respiratoryRate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Respiratory Rate</FormLabel>
                        <FormControl>
                          <Input placeholder="16/min" {...field} data-testid="input-rr" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="vitalSigns.oxygenSaturation"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>O2 Saturation</FormLabel>
                        <FormControl>
                          <Input placeholder="98%" {...field} data-testid="input-o2" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <Separator />

              {/* Activities of Daily Living */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Activities of Daily Living (ADL)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Object.entries({
                    bathing: "Bathing",
                    dressing: "Dressing",
                    toileting: "Toileting",
                    transferring: "Transferring",
                    continence: "Continence",
                    feeding: "Feeding"
                  }).map(([key, label]) => (
                    <FormField
                      key={key}
                      control={form.control}
                      name={`adlScore.${key}` as any}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{label}</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid={`select-adl-${key}`}>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="independent">Independent</SelectItem>
                              <SelectItem value="assisted">Assisted</SelectItem>
                              <SelectItem value="dependent">Dependent</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ))}
                </div>
              </div>

              <Separator />

              {/* Instrumental Activities of Daily Living */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Instrumental Activities of Daily Living (IADL)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Object.entries({
                    shopping: "Shopping",
                    housework: "Housework",
                    accounting: "Managing Finances",
                    foodPreparation: "Food Preparation",
                    transportation: "Transportation"
                  }).map(([key, label]) => (
                    <FormField
                      key={key}
                      control={form.control}
                      name={`iadlScore.${key}` as any}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{label}</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid={`select-iadl-${key}`}>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="independent">Independent</SelectItem>
                              <SelectItem value="assisted">Assisted</SelectItem>
                              <SelectItem value="unable">Unable</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ))}
                </div>
              </div>

              <Separator />

              {/* Cognitive and Mental Health */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Cognitive & Mental Health Assessment</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="cognitiveStatus"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Cognitive Status</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-cognitive">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="normal">Normal</SelectItem>
                            <SelectItem value="mild_impairment">Mild Impairment</SelectItem>
                            <SelectItem value="moderate_impairment">Moderate Impairment</SelectItem>
                            <SelectItem value="severe_impairment">Severe Impairment</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="mentalHealthStatus"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mental Health Status</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-mental-health">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="stable">Stable</SelectItem>
                            <SelectItem value="mild_symptoms">Mild Symptoms</SelectItem>
                            <SelectItem value="moderate_symptoms">Moderate Symptoms</SelectItem>
                            <SelectItem value="severe_symptoms">Severe Symptoms</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <Separator />

              {/* Home Environment */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Home Environment Assessment</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {Object.entries({
                    accessibility: "Accessibility",
                    safety: "Safety",
                    cleanliness: "Cleanliness",
                    utilities: "Utilities"
                  }).map(([key, label]) => (
                    <FormField
                      key={key}
                      control={form.control}
                      name={`homeEnvironment.${key}` as any}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{label}</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid={`select-home-${key}`}>
                                <SelectValue />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              {key === "accessibility" && (
                                <>
                                  <SelectItem value="fully_accessible">Fully Accessible</SelectItem>
                                  <SelectItem value="partially_accessible">Partially Accessible</SelectItem>
                                  <SelectItem value="not_accessible">Not Accessible</SelectItem>
                                </>
                              )}
                              {key === "safety" && (
                                <>
                                  <SelectItem value="safe">Safe</SelectItem>
                                  <SelectItem value="minor_hazards">Minor Hazards</SelectItem>
                                  <SelectItem value="major_hazards">Major Hazards</SelectItem>
                                </>
                              )}
                              {key === "cleanliness" && (
                                <>
                                  <SelectItem value="clean">Clean</SelectItem>
                                  <SelectItem value="acceptable">Acceptable</SelectItem>
                                  <SelectItem value="concerning">Concerning</SelectItem>
                                </>
                              )}
                              {key === "utilities" && (
                                <>
                                  <SelectItem value="all_working">All Working</SelectItem>
                                  <SelectItem value="some_issues">Some Issues</SelectItem>
                                  <SelectItem value="major_issues">Major Issues</SelectItem>
                                </>
                              )}
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  ))}
                </div>
              </div>

              <Separator />

              {/* Recommended Services */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Recommended Services</h3>
                <FormField
                  control={form.control}
                  name="recommendedServices"
                  render={() => (
                    <FormItem>
                      <FormLabel>Select Services *</FormLabel>
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        {serviceOptions.map((service) => (
                          <FormField
                            key={service.value}
                            control={form.control}
                            name="recommendedServices"
                            render={({ field }) => {
                              return (
                                <FormItem
                                  key={service.value}
                                  className="flex flex-row items-start space-x-3 space-y-0"
                                >
                                  <FormControl>
                                    <Checkbox
                                      checked={field.value?.includes(service.value as any)}
                                      onCheckedChange={(checked) => {
                                        return checked
                                          ? field.onChange([...(field.value || []), service.value])
                                          : field.onChange(
                                              field.value?.filter(
                                                (value) => value !== service.value
                                              ) || []
                                            )
                                      }}
                                      data-testid={`checkbox-service-${service.value}`}
                                    />
                                  </FormControl>
                                  <FormLabel className="text-sm font-normal">
                                    {service.label}
                                  </FormLabel>
                                </FormItem>
                              )
                            }}
                          />
                        ))}
                      </div>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <FormField
                    control={form.control}
                    name="frequency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Frequency *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-assessment-frequency">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="daily">Daily</SelectItem>
                            <SelectItem value="alternate_days">Alternate Days</SelectItem>
                            <SelectItem value="weekly">Weekly</SelectItem>
                            <SelectItem value="bi_weekly">Bi-weekly</SelectItem>
                            <SelectItem value="monthly">Monthly</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="duration"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Duration *</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., 3 months, ongoing" {...field} data-testid="input-assessment-duration" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="priority"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Priority Level *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-priority">
                              <SelectValue />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="low">Low</SelectItem>
                            <SelectItem value="medium">Medium</SelectItem>
                            <SelectItem value="high">High</SelectItem>
                            <SelectItem value="critical">Critical</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <Separator />

              {/* Clinical Notes */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Clinical Assessment Notes</h3>
                <FormField
                  control={form.control}
                  name="clinicalFindings"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Clinical Findings *</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Detailed clinical findings and observations from the assessment" 
                          className="min-h-[100px]"
                          {...field} 
                          data-testid="textarea-clinical-findings"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="goalsOfCare"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Goals of Care *</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Specific, measurable goals for the client's care plan" 
                          className="min-h-[100px]"
                          {...field} 
                          data-testid="textarea-goals"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="riskFactors"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Risk Factors (Optional)</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Identified risk factors that may impact care" 
                            {...field} 
                            data-testid="textarea-risks"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="barriers"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Barriers to Care (Optional)</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Any barriers that may affect care delivery" 
                            {...field} 
                            data-testid="textarea-barriers"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <Separator />

              {/* Follow-up and Review */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Follow-up Requirements</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="followUpDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Follow-up Date (Optional)</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} data-testid="input-followup-date" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="nextReviewDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Next Review Date *</FormLabel>
                        <FormControl>
                          <Input type="date" {...field} data-testid="input-review-date" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="assessmentStatus"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Assessment Status *</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-status">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="draft">Draft</SelectItem>
                          <SelectItem value="pending_review">Pending Review</SelectItem>
                          <SelectItem value="approved">Approved</SelectItem>
                          <SelectItem value="rejected">Rejected</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Form Actions */}
              <div className="flex flex-col sm:flex-row gap-4 pt-6">
                <Button
                  type="submit"
                  disabled={isSubmitting}
                  className="bg-primary-500 hover:bg-primary-600 text-white flex-1"
                  data-testid="button-submit-assessment"
                >
                  {isSubmitting ? "Saving Assessment..." : "Complete Assessment"}
                </Button>
                {onCancel && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onCancel}
                    disabled={isSubmitting}
                    className="flex-1"
                    data-testid="button-cancel-assessment"
                  >
                    Cancel
                  </Button>
                )}
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}