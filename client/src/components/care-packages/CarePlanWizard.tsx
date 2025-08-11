import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ChevronLeft, ChevronRight, CheckCircle, Plus, X } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

const carePlanSchema = z.object({
  title: z.string().min(1, "Title is required"),
  category: z.string().min(1, "Category is required"),
  clientId: z.string().min(1, "Client is required"),
  templateId: z.string().optional(),
  description: z.string().min(10, "Description must be at least 10 characters"),
  goals: z.array(z.object({
    title: z.string().min(1, "Goal title is required"),
    description: z.string().min(1, "Goal description is required"),
    targetDate: z.string().min(1, "Target date is required"),
    priority: z.enum(["low", "medium", "high", "critical"]),
    category: z.string().min(1, "Goal category is required"),
  })).min(1, "At least one goal is required"),
  medications: z.array(z.object({
    name: z.string().min(1, "Medication name is required"),
    dosage: z.string().min(1, "Dosage is required"),
    frequency: z.string().min(1, "Frequency is required"),
    route: z.string().min(1, "Route is required"),
    instructions: z.string().optional(),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().optional(),
  })).optional(),
  treatments: z.array(z.object({
    treatmentType: z.string().min(1, "Treatment type is required"),
    frequency: z.string().min(1, "Frequency is required"),
    duration: z.number().min(1, "Duration is required"),
    instructions: z.string().optional(),
    assignedTo: z.string().optional(),
    startDate: z.string().min(1, "Start date is required"),
    endDate: z.string().optional(),
  })).optional(),
});

type CarePlanFormData = z.infer<typeof carePlanSchema>;

interface CarePlanWizardProps {
  onComplete: () => void;
}

const categories = [
  "elderly_care",
  "disability_support", 
  "chronic_condition",
  "post_surgical",
  "mental_health",
  "rehabilitation",
  "palliative_care",
  "pediatric_care"
];

const goalCategories = [
  "mobility",
  "cognitive",
  "social",
  "emotional",
  "physical_therapy",
  "medication_compliance",
  "pain_management",
  "nutrition",
  "hygiene",
  "safety"
];

const frequencies = [
  "once_daily",
  "twice_daily", 
  "three_times_daily",
  "four_times_daily",
  "every_other_day",
  "weekly",
  "as_needed"
];

const medicationRoutes = [
  "oral",
  "topical",
  "injection",
  "inhalation",
  "nasal",
  "rectal",
  "sublingual"
];

export function CarePlanWizard({ onComplete }: CarePlanWizardProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: templates } = useQuery({
    queryKey: ["/api/care-plan-templates"],
  });

  const { data: clients } = useQuery({
    queryKey: ["/api/clients"],
  });

  const { data: careTeamMembers } = useQuery({
    queryKey: ["/api/users"],
  });

  const form = useForm<CarePlanFormData>({
    resolver: zodResolver(carePlanSchema),
    defaultValues: {
      title: "",
      category: "",
      clientId: "",
      description: "",
      goals: [{ title: "", description: "", targetDate: "", priority: "medium", category: "" }],
      medications: [],
      treatments: [],
    },
  });

  const createCarePlanMutation = useMutation({
    mutationFn: (data: any) => apiRequest("/api/care-plans", { method: "POST", body: data }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/care-plans"] });
      toast({
        title: "Success",
        description: "Care plan created successfully",
      });
      onComplete();
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create care plan",
        variant: "destructive",
      });
    },
  });

  const totalSteps = 5;
  const progress = (currentStep / totalSteps) * 100;

  const nextStep = () => {
    if (currentStep < totalSteps) {
      setCurrentStep(currentStep + 1);
    }
  };

  const previousStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const onSubmit = async (data: CarePlanFormData) => {
    createCarePlanMutation.mutate(data);
  };

  const addGoal = () => {
    const currentGoals = form.getValues("goals");
    form.setValue("goals", [
      ...currentGoals,
      { title: "", description: "", targetDate: "", priority: "medium", category: "" }
    ]);
  };

  const removeGoal = (index: number) => {
    const currentGoals = form.getValues("goals");
    form.setValue("goals", currentGoals.filter((_, i) => i !== index));
  };

  const addMedication = () => {
    const currentMedications = form.getValues("medications") || [];
    form.setValue("medications", [
      ...currentMedications,
      { name: "", dosage: "", frequency: "", route: "", instructions: "", startDate: "", endDate: "" }
    ]);
  };

  const removeMedication = (index: number) => {
    const currentMedications = form.getValues("medications") || [];
    form.setValue("medications", currentMedications.filter((_, i) => i !== index));
  };

  const addTreatment = () => {
    const currentTreatments = form.getValues("treatments") || [];
    form.setValue("treatments", [
      ...currentTreatments,
      { treatmentType: "", frequency: "", duration: 30, instructions: "", assignedTo: "", startDate: "", endDate: "" }
    ]);
  };

  const removeTreatment = (index: number) => {
    const currentTreatments = form.getValues("treatments") || [];
    form.setValue("treatments", currentTreatments.filter((_, i) => i !== index));
  };

  const useTemplate = (template: any) => {
    setSelectedTemplate(template);
    form.setValue("title", template.name);
    form.setValue("category", template.category);
    form.setValue("description", template.description);
    
    // Parse template content and populate form
    if (template.defaultGoals) {
      form.setValue("goals", template.defaultGoals);
    }
    if (template.recommendedMedications) {
      form.setValue("medications", template.recommendedMedications);
    }
    if (template.treatmentProtocols) {
      form.setValue("treatments", template.treatmentProtocols);
    }
    
    nextStep();
  };

  return (
    <div className="space-y-6">
      {/* Progress */}
      <div className="space-y-2">
        <div className="flex justify-between text-sm text-muted-foreground">
          <span>Step {currentStep} of {totalSteps}</span>
          <span>{Math.round(progress)}% Complete</span>
        </div>
        <Progress value={progress} className="w-full" />
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* Step 1: Template Selection */}
          {currentStep === 1 && (
            <Card>
              <CardHeader>
                <CardTitle>Select Template (Optional)</CardTitle>
                <CardDescription>
                  Choose from pre-built templates or start from scratch
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Card 
                    className="cursor-pointer border-2 hover:border-primary/50 transition-colors"
                    onClick={() => nextStep()}
                    data-testid="card-start-from-scratch"
                  >
                    <CardContent className="p-6 text-center">
                      <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto mb-4">
                        <Plus className="h-6 w-6 text-primary" />
                      </div>
                      <h3 className="font-semibold">Start from Scratch</h3>
                      <p className="text-sm text-muted-foreground mt-2">
                        Create a custom care plan from the ground up
                      </p>
                    </CardContent>
                  </Card>

                  {templates?.map((template: any) => (
                    <Card 
                      key={template.id}
                      className="cursor-pointer border-2 hover:border-primary/50 transition-colors"
                      onClick={() => useTemplate(template)}
                      data-testid={`card-template-${template.id}`}
                    >
                      <CardContent className="p-6">
                        <div className="space-y-2">
                          <div className="flex items-center justify-between">
                            <h3 className="font-semibold">{template.name}</h3>
                            <Badge variant="secondary">{template.category}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground">
                            {template.description}
                          </p>
                          <div className="flex items-center gap-2 text-xs text-muted-foreground">
                            <span>{template.estimatedDuration} days</span>
                            <span>•</span>
                            <span>{template.complexity} complexity</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Step 2: Basic Information */}
          {currentStep === 2 && (
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
                <CardDescription>
                  Enter the fundamental details of the care plan
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <FormField
                  control={form.control}
                  name="title"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Care Plan Title</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter a descriptive title for the care plan"
                          {...field}
                          data-testid="input-plan-title"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="category"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Category</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-category">
                            <SelectValue placeholder="Select care plan category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {categories.map((category) => (
                            <SelectItem key={category} value={category}>
                              {category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="clientId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Client</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-client">
                            <SelectValue placeholder="Select client" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {clients?.map((client: any) => (
                            <SelectItem key={client.id} value={client.id}>
                              {client.name} - {client.location}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Provide a detailed description of the care plan objectives and approach"
                          className="min-h-[100px]"
                          {...field}
                          data-testid="textarea-description"
                        />
                      </FormControl>
                      <FormDescription>
                        Include key objectives, approach, and any special considerations
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </CardContent>
            </Card>
          )}

          {/* Step 3: Goals & Milestones */}
          {currentStep === 3 && (
            <Card>
              <CardHeader>
                <CardTitle>Goals & Milestones</CardTitle>
                <CardDescription>
                  Define specific goals and track progress milestones
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {form.watch("goals")?.map((goal, index) => (
                  <Card key={index} className="p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-medium">Goal {index + 1}</h4>
                      {form.watch("goals").length > 1 && (
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => removeGoal(index)}
                          data-testid={`button-remove-goal-${index}`}
                        >
                          <X className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                    <div className="grid gap-4 md:grid-cols-2">
                      <FormField
                        control={form.control}
                        name={`goals.${index}.title`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Goal Title</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="Enter goal title"
                                {...field}
                                data-testid={`input-goal-title-${index}`}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name={`goals.${index}.category`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Goal Category</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid={`select-goal-category-${index}`}>
                                  <SelectValue placeholder="Select category" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {goalCategories.map((category) => (
                                  <SelectItem key={category} value={category}>
                                    {category.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name={`goals.${index}.priority`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Priority</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid={`select-goal-priority-${index}`}>
                                  <SelectValue placeholder="Select priority" />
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

                      <FormField
                        control={form.control}
                        name={`goals.${index}.targetDate`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Target Date</FormLabel>
                            <FormControl>
                              <Input 
                                type="date"
                                {...field}
                                data-testid={`input-goal-target-date-${index}`}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name={`goals.${index}.description`}
                      render={({ field }) => (
                        <FormItem className="mt-4">
                          <FormLabel>Goal Description</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Describe the goal and success criteria"
                              {...field}
                              data-testid={`textarea-goal-description-${index}`}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </Card>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  onClick={addGoal}
                  className="w-full"
                  data-testid="button-add-goal"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Another Goal
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Step 4: Medications */}
          {currentStep === 4 && (
            <Card>
              <CardHeader>
                <CardTitle>Medication Management</CardTitle>
                <CardDescription>
                  Add medications and dosage instructions
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {form.watch("medications")?.map((medication, index) => (
                  <Card key={index} className="p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="font-medium">Medication {index + 1}</h4>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeMedication(index)}
                        data-testid={`button-remove-medication-${index}`}
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                    <div className="grid gap-4 md:grid-cols-3">
                      <FormField
                        control={form.control}
                        name={`medications.${index}.name`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Medication Name</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="Enter medication name"
                                {...field}
                                data-testid={`input-medication-name-${index}`}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name={`medications.${index}.dosage`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Dosage</FormLabel>
                            <FormControl>
                              <Input 
                                placeholder="e.g., 50mg"
                                {...field}
                                data-testid={`input-medication-dosage-${index}`}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name={`medications.${index}.frequency`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Frequency</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid={`select-medication-frequency-${index}`}>
                                  <SelectValue placeholder="Select frequency" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {frequencies.map((freq) => (
                                  <SelectItem key={freq} value={freq}>
                                    {freq.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name={`medications.${index}.route`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Route</FormLabel>
                            <Select onValueChange={field.onChange} defaultValue={field.value}>
                              <FormControl>
                                <SelectTrigger data-testid={`select-medication-route-${index}`}>
                                  <SelectValue placeholder="Select route" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {medicationRoutes.map((route) => (
                                  <SelectItem key={route} value={route}>
                                    {route.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name={`medications.${index}.startDate`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Start Date</FormLabel>
                            <FormControl>
                              <Input 
                                type="date"
                                {...field}
                                data-testid={`input-medication-start-date-${index}`}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <FormField
                        control={form.control}
                        name={`medications.${index}.endDate`}
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>End Date (Optional)</FormLabel>
                            <FormControl>
                              <Input 
                                type="date"
                                {...field}
                                data-testid={`input-medication-end-date-${index}`}
                              />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>

                    <FormField
                      control={form.control}
                      name={`medications.${index}.instructions`}
                      render={({ field }) => (
                        <FormItem className="mt-4">
                          <FormLabel>Special Instructions</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Enter any special instructions for this medication"
                              {...field}
                              data-testid={`textarea-medication-instructions-${index}`}
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </Card>
                ))}

                <Button
                  type="button"
                  variant="outline"
                  onClick={addMedication}
                  className="w-full"
                  data-testid="button-add-medication"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Medication
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Step 5: Review & Create */}
          {currentStep === 5 && (
            <Card>
              <CardHeader>
                <CardTitle>Review & Create</CardTitle>
                <CardDescription>
                  Review all details before creating the care plan
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium mb-2">Basic Information</h4>
                    <div className="bg-muted p-4 rounded-lg space-y-2">
                      <p><strong>Title:</strong> {form.watch("title")}</p>
                      <p><strong>Category:</strong> {form.watch("category")}</p>
                      <p><strong>Description:</strong> {form.watch("description")}</p>
                    </div>
                  </div>

                  <div>
                    <h4 className="font-medium mb-2">Goals ({form.watch("goals")?.length || 0})</h4>
                    <div className="space-y-2">
                      {form.watch("goals")?.map((goal, index) => (
                        <div key={index} className="bg-muted p-3 rounded-lg">
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{goal.title}</span>
                            <Badge variant="outline">{goal.priority}</Badge>
                          </div>
                          <p className="text-sm text-muted-foreground mt-1">{goal.description}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {form.watch("medications") && form.watch("medications")!.length > 0 && (
                    <div>
                      <h4 className="font-medium mb-2">Medications ({form.watch("medications")?.length || 0})</h4>
                      <div className="space-y-2">
                        {form.watch("medications")?.map((medication, index) => (
                          <div key={index} className="bg-muted p-3 rounded-lg">
                            <div className="flex items-center justify-between">
                              <span className="font-medium">{medication.name}</span>
                              <span className="text-sm text-muted-foreground">
                                {medication.dosage} - {medication.frequency}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between">
            <Button
              type="button"
              variant="outline"
              onClick={previousStep}
              disabled={currentStep === 1}
              data-testid="button-previous-step"
            >
              <ChevronLeft className="h-4 w-4 mr-2" />
              Previous
            </Button>

            {currentStep < totalSteps ? (
              <Button
                type="button"
                onClick={nextStep}
                data-testid="button-next-step"
              >
                Next
                <ChevronRight className="h-4 w-4 ml-2" />
              </Button>
            ) : (
              <Button
                type="submit"
                disabled={createCarePlanMutation.isPending}
                data-testid="button-create-care-plan"
              >
                {createCarePlanMutation.isPending ? (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2 animate-spin" />
                    Creating...
                  </>
                ) : (
                  <>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    Create Care Plan
                  </>
                )}
              </Button>
            )}
          </div>
        </form>
      </Form>
    </div>
  );
}