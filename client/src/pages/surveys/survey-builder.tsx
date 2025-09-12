import { useState, useEffect } from "react";
import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { insertSurveyTemplateSchema, insertSurveyQuestionSchema } from "@shared/schema";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { BrandedHeader } from "@/components/branded-header";
import { 
  Plus, Save, ArrowLeft, Settings, Eye, Trash2, GripVertical, 
  Star, CheckSquare, Type, ToggleLeft, BarChart3, Move, Edit
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link, useLocation } from "wouter";
import type { SurveyTemplate, SurveyQuestion } from "@shared/schema";

// Form schemas
const surveyTemplateFormSchema = insertSurveyTemplateSchema.extend({
  targetAudience: z.object({
    roles: z.array(z.string()).optional(),
    branches: z.array(z.string()).optional(),
    clientTypes: z.array(z.string()).optional(),
    includeAnonymous: z.boolean().optional()
  }).optional(),
  configuration: z.object({
    allowAnonymous: z.boolean().default(true),
    requireAuthentication: z.boolean().default(false),
    collectMetadata: z.boolean().default(true),
    enableReminders: z.boolean().default(true),
    maxResponses: z.number().optional(),
    responseWindow: z.number().optional(),
    schedulingEnabled: z.boolean().default(false)
  }).optional()
});

const questionFormSchema = insertSurveyQuestionSchema.extend({
  configuration: z.object({
    ratingScale: z.object({
      min: z.number().default(1),
      max: z.number().default(5),
      labels: z.array(z.string()).optional()
    }).optional(),
    options: z.array(z.object({
      value: z.string(),
      label: z.string()
    })).optional(),
    allowMultiple: z.boolean().optional(),
    minLength: z.number().optional(),
    maxLength: z.number().optional(),
    placeholder: z.string().optional(),
    npsLabels: z.object({
      low: z.string().default("Not likely"),
      high: z.string().default("Very likely")
    }).optional(),
    helpText: z.string().optional(),
    validationRules: z.array(z.object({
      type: z.string(),
      value: z.any(),
      message: z.string()
    })).optional()
  }).optional()
});

type SurveyTemplateFormData = z.infer<typeof surveyTemplateFormSchema>;
type QuestionFormData = z.infer<typeof questionFormSchema>;

export default function SurveyBuilder() {
  const { templateId } = useParams();
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const isEditing = !!templateId;
  
  const [questions, setQuestions] = useState<SurveyQuestion[]>([]);
  const [selectedQuestion, setSelectedQuestion] = useState<SurveyQuestion | null>(null);
  const [showQuestionDialog, setShowQuestionDialog] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [draggedQuestion, setDraggedQuestion] = useState<string | null>(null);

  // Survey template form
  const templateForm = useForm<SurveyTemplateFormData>({
    resolver: zodResolver(surveyTemplateFormSchema),
    defaultValues: {
      name: "",
      code: "",
      description: "",
      surveyType: "client",
      isActive: true,
      version: 1,
      targetAudience: {
        roles: [],
        branches: [],
        clientTypes: [],
        includeAnonymous: false
      },
      configuration: {
        allowAnonymous: true,
        requireAuthentication: false,
        collectMetadata: true,
        enableReminders: true,
        schedulingEnabled: false
      }
    }
  });

  // Question form
  const questionForm = useForm<QuestionFormData>({
    resolver: zodResolver(questionFormSchema),
    defaultValues: {
      questionText: "",
      questionType: "rating",
      isRequired: false,
      orderIndex: 0,
      configuration: {
        ratingScale: { min: 1, max: 5 },
        options: [],
        allowMultiple: false,
        placeholder: "",
        helpText: ""
      }
    }
  });

  // Fetch template data if editing
  const { data: template, isLoading: templateLoading } = useQuery({
    queryKey: ['/api/surveys/templates', templateId],
    queryFn: async () => {
      if (!templateId) return null;
      const response = await fetch(`/api/surveys/templates/${templateId}`);
      const data = await response.json();
      return data.data;
    },
    enabled: !!templateId
  });

  // Fetch questions for template
  const { data: templateQuestions = [], isLoading: questionsLoading } = useQuery({
    queryKey: ['/api/surveys/templates', templateId, 'questions'],
    queryFn: async () => {
      if (!templateId) return [];
      const response = await fetch(`/api/surveys/templates/${templateId}/questions`);
      const data = await response.json();
      return data.data || [];
    },
    enabled: !!templateId
  });

  // Update form and questions when template data loads
  useEffect(() => {
    if (template) {
      templateForm.reset({
        name: template.name,
        code: template.code,
        description: template.description || "",
        surveyType: template.surveyType,
        isActive: template.isActive,
        version: template.version,
        targetAudience: template.targetAudience || {},
        configuration: template.configuration || {}
      });
    }
  }, [template, templateForm]);

  useEffect(() => {
    if (templateQuestions.length > 0) {
      setQuestions(templateQuestions.sort((a: SurveyQuestion, b: SurveyQuestion) => a.orderIndex - b.orderIndex));
    }
  }, [templateQuestions]);

  // Save template mutation
  const saveTemplateMutation = useMutation({
    mutationFn: async (data: SurveyTemplateFormData) => {
      if (isEditing) {
        return await apiRequest('PUT', `/api/surveys/templates/${templateId}`, data);
      } else {
        return await apiRequest('POST', '/api/surveys/templates', data);
      }
    },
    onSuccess: (response) => {
      const responseData = response as any || response;
      queryClient.invalidateQueries({ queryKey: ['/api/surveys/templates'] });
      toast({
        title: isEditing ? "Template updated" : "Template created",
        description: `Survey template has been ${isEditing ? 'updated' : 'created'} successfully`
      });
      
      if (!isEditing && responseData.id) {
        navigate(`/surveys/edit/${responseData.id}`);
      }
    },
    onError: (error: any) => {
      toast({
        title: isEditing ? "Update failed" : "Creation failed",
        description: error.message || `Failed to ${isEditing ? 'update' : 'create'} survey template`,
        variant: "destructive"
      });
    }
  });

  // Save question mutation
  const saveQuestionMutation = useMutation({
    mutationFn: async (data: QuestionFormData & { templateId: string }) => {
      if (selectedQuestion) {
        return await apiRequest('PUT', `/api/surveys/questions/${selectedQuestion.id}`, data);
      } else {
        return await apiRequest('POST', `/api/surveys/templates/${data.templateId}/questions`, data);
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/surveys/templates', templateId, 'questions'] });
      setShowQuestionDialog(false);
      setSelectedQuestion(null);
      questionForm.reset();
      toast({
        title: selectedQuestion ? "Question updated" : "Question added",
        description: `Question has been ${selectedQuestion ? 'updated' : 'added'} successfully`
      });
    }
  });

  // Delete question mutation
  const deleteQuestionMutation = useMutation({
    mutationFn: async (questionId: string) => {
      return await apiRequest('DELETE', `/api/surveys/questions/${questionId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/surveys/templates', templateId, 'questions'] });
      toast({
        title: "Question deleted",
        description: "Question has been deleted successfully"
      });
    }
  });

  // Reorder questions mutation
  const reorderQuestionsMutation = useMutation({
    mutationFn: async (reorderedQuestions: SurveyQuestion[]) => {
      const updates = reorderedQuestions.map((q, index) => ({
        id: q.id,
        orderIndex: index
      }));
      return await apiRequest('PUT', `/api/surveys/templates/${templateId}/questions/reorder`, { questions: updates });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/surveys/templates', templateId, 'questions'] });
    }
  });

  const handleSaveTemplate = (data: SurveyTemplateFormData) => {
    // Generate code from name if not provided
    if (!data.code) {
      data.code = data.name.toLowerCase().replace(/[^a-z0-9]/g, '_');
    }
    saveTemplateMutation.mutate(data);
  };

  const handleAddQuestion = () => {
    setSelectedQuestion(null);
    questionForm.reset({
      questionText: "",
      questionType: "rating",
      isRequired: false,
      orderIndex: questions.length,
      configuration: {
        ratingScale: { min: 1, max: 5 }
      }
    });
    setShowQuestionDialog(true);
  };

  const handleEditQuestion = (question: SurveyQuestion) => {
    setSelectedQuestion(question);
    questionForm.reset({
      questionText: question.questionText,
      questionType: question.questionType,
      isRequired: question.isRequired,
      orderIndex: question.orderIndex,
      configuration: question.configuration || {}
    });
    setShowQuestionDialog(true);
  };

  const handleSaveQuestion = (data: QuestionFormData) => {
    if (!templateId && !isEditing) {
      toast({
        title: "Save template first",
        description: "Please save the survey template before adding questions",
        variant: "destructive"
      });
      return;
    }

    saveQuestionMutation.mutate({
      ...data,
      templateId: templateId || ""
    });
  };

  const handleDragStart = (questionId: string) => {
    setDraggedQuestion(questionId);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (!draggedQuestion) return;

    const draggedIndex = questions.findIndex(q => q.id === draggedQuestion);
    if (draggedIndex === -1 || draggedIndex === targetIndex) return;

    const reorderedQuestions = [...questions];
    const [removed] = reorderedQuestions.splice(draggedIndex, 1);
    reorderedQuestions.splice(targetIndex, 0, removed);

    // Update order indices
    const updatedQuestions = reorderedQuestions.map((q, index) => ({
      ...q,
      orderIndex: index
    }));

    setQuestions(updatedQuestions);
    setDraggedQuestion(null);

    if (templateId) {
      reorderQuestionsMutation.mutate(updatedQuestions);
    }
  };

  const getQuestionTypeIcon = (type: string) => {
    switch (type) {
      case 'rating': return <Star className="h-4 w-4" />;
      case 'multiple_choice': return <CheckSquare className="h-4 w-4" />;
      case 'text': return <Type className="h-4 w-4" />;
      case 'yes_no': return <ToggleLeft className="h-4 w-4" />;
      case 'nps': return <BarChart3 className="h-4 w-4" />;
      default: return <Type className="h-4 w-4" />;
    }
  };

  const getQuestionTypeLabel = (type: string) => {
    switch (type) {
      case 'rating': return 'Rating Scale';
      case 'multiple_choice': return 'Multiple Choice';
      case 'text': return 'Text Response';
      case 'yes_no': return 'Yes/No';
      case 'nps': return 'Net Promoter Score';
      default: return 'Unknown';
    }
  };

  if (templateLoading || questionsLoading) {
    return (
      <div className="p-6 space-y-6">
        <BrandedHeader title="Survey Builder" subtitle="Loading survey data..." />
        <div className="animate-pulse">
          <Card className="h-64"></Card>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <BrandedHeader 
          title={isEditing ? `Edit Survey: ${template?.name || ''}` : "Create New Survey"} 
          subtitle={isEditing ? "Modify survey template and questions" : "Build a new survey template from scratch"} 
        />
        <div className="flex items-center gap-2">
          <Link href="/surveys">
            <Button variant="outline" data-testid="button-back-to-surveys">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Surveys
            </Button>
          </Link>
          <Button
            variant="outline"
            onClick={() => setShowPreview(true)}
            disabled={questions.length === 0}
            data-testid="button-preview-survey"
          >
            <Eye className="h-4 w-4 mr-2" />
            Preview
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Template Configuration */}
        <div className="lg:col-span-1 space-y-6">
          <Card data-testid="card-template-config">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                Survey Configuration
              </CardTitle>
              <CardDescription>
                Configure basic survey settings and targeting options
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Form {...templateForm}>
                <form onSubmit={templateForm.handleSubmit(handleSaveTemplate)} className="space-y-4">
                  <FormField
                    control={templateForm.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Survey Name</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="Client Satisfaction Survey" 
                            {...field} 
                            data-testid="input-survey-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={templateForm.control}
                    name="code"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Survey Code</FormLabel>
                        <FormControl>
                          <Input 
                            placeholder="client_satisfaction" 
                            {...field} 
                            data-testid="input-survey-code"
                          />
                        </FormControl>
                        <FormDescription>
                          Unique identifier for this survey (auto-generated if empty)
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={templateForm.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Describe the purpose of this survey..." 
                            rows={3}
                            {...field}
                            value={field.value || ''}
                            data-testid="input-survey-description"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={templateForm.control}
                    name="surveyType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Survey Type</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-survey-type">
                              <SelectValue placeholder="Select survey type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="client">Client Survey</SelectItem>
                            <SelectItem value="family">Family Survey</SelectItem>
                            <SelectItem value="stakeholder">Stakeholder Survey</SelectItem>
                            <SelectItem value="staff">Staff Survey</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={templateForm.control}
                    name="isActive"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                        <div className="space-y-0.5">
                          <FormLabel>Active Template</FormLabel>
                          <FormDescription>
                            Enable this template for use in new survey instances
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value ?? true}
                            onCheckedChange={field.onChange}
                            data-testid="switch-template-active"
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <Separator />

                  <div className="space-y-3">
                    <Label className="text-sm font-medium">Survey Options</Label>
                    
                    <FormField
                      control={templateForm.control}
                      name="configuration.allowAnonymous"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between">
                          <FormLabel className="text-sm">Allow Anonymous Responses</FormLabel>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="switch-allow-anonymous"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={templateForm.control}
                      name="configuration.enableReminders"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between">
                          <FormLabel className="text-sm">Enable Reminders</FormLabel>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="switch-enable-reminders"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={templateForm.control}
                      name="configuration.collectMetadata"
                      render={({ field }) => (
                        <FormItem className="flex flex-row items-center justify-between">
                          <FormLabel className="text-sm">Collect Metadata</FormLabel>
                          <FormControl>
                            <Switch
                              checked={field.value}
                              onCheckedChange={field.onChange}
                              data-testid="switch-collect-metadata"
                            />
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full" 
                    disabled={saveTemplateMutation.isPending}
                    data-testid="button-save-template"
                  >
                    <Save className="h-4 w-4 mr-2" />
                    {saveTemplateMutation.isPending ? "Saving..." : (isEditing ? "Update Template" : "Save Template")}
                  </Button>
                </form>
              </Form>
            </CardContent>
          </Card>
        </div>

        {/* Questions Builder */}
        <div className="lg:col-span-2 space-y-6">
          <Card data-testid="card-questions-builder">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <Type className="h-5 w-5" />
                    Survey Questions ({questions.length})
                  </CardTitle>
                  <CardDescription>
                    Add and configure questions for your survey
                  </CardDescription>
                </div>
                <Button 
                  onClick={handleAddQuestion}
                  disabled={!templateId && !isEditing}
                  data-testid="button-add-question"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Add Question
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {questions.length === 0 ? (
                <div className="text-center py-12">
                  <Type className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">No questions yet</h3>
                  <p className="text-muted-foreground mb-4">
                    {!templateId && !isEditing ? 
                      'Save the survey template first, then add questions to start building your survey.' :
                      'Start building your survey by adding your first question.'
                    }
                  </p>
                  {(templateId || isEditing) && (
                    <Button onClick={handleAddQuestion} data-testid="button-add-first-question">
                      <Plus className="h-4 w-4 mr-2" />
                      Add First Question
                    </Button>
                  )}
                </div>
              ) : (
                <div className="space-y-3">
                  {questions.map((question, index) => (
                    <div
                      key={question.id}
                      className="flex items-center gap-3 p-4 border rounded-lg hover:bg-muted/50 transition-colors"
                      draggable
                      onDragStart={() => handleDragStart(question.id)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, index)}
                      data-testid={`question-item-${question.id}`}
                    >
                      <div className="flex items-center gap-2 cursor-move">
                        <GripVertical className="h-4 w-4 text-muted-foreground" />
                        <Badge variant="secondary" className="text-xs">
                          {index + 1}
                        </Badge>
                      </div>
                      
                      <div className="flex items-center gap-2">
                        {getQuestionTypeIcon(question.questionType)}
                        <Badge variant="outline" className="text-xs">
                          {getQuestionTypeLabel(question.questionType)}
                        </Badge>
                      </div>
                      
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium truncate" data-testid={`question-text-${question.id}`}>
                          {question.questionText}
                        </p>
                        <div className="flex items-center gap-2 mt-1">
                          {question.isRequired && (
                            <Badge variant="destructive" className="text-xs">Required</Badge>
                          )}
                        </div>
                      </div>
                      
                      <div className="flex items-center gap-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEditQuestion(question)}
                          data-testid={`button-edit-question-${question.id}`}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteQuestionMutation.mutate(question.id)}
                          disabled={deleteQuestionMutation.isPending}
                          data-testid={`button-delete-question-${question.id}`}
                        >
                          <Trash2 className="h-3 w-3 text-destructive" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Question Builder Dialog */}
      <Dialog open={showQuestionDialog} onOpenChange={setShowQuestionDialog}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="dialog-question-builder">
          <DialogHeader>
            <DialogTitle>
              {selectedQuestion ? 'Edit Question' : 'Add New Question'}
            </DialogTitle>
            <DialogDescription>
              Configure the question settings and validation rules
            </DialogDescription>
          </DialogHeader>
          
          <Form {...questionForm}>
            <form onSubmit={questionForm.handleSubmit(handleSaveQuestion)} className="space-y-4">
              <FormField
                control={questionForm.control}
                name="questionText"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Question Text</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="How satisfied are you with our service?"
                        rows={2}
                        {...field} 
                        data-testid="input-question-text"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={questionForm.control}
                name="questionType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Question Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger data-testid="select-question-type">
                          <SelectValue placeholder="Select question type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="rating">Rating Scale</SelectItem>
                        <SelectItem value="multiple_choice">Multiple Choice</SelectItem>
                        <SelectItem value="text">Text Response</SelectItem>
                        <SelectItem value="yes_no">Yes/No</SelectItem>
                        <SelectItem value="nps">Net Promoter Score</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={questionForm.control}
                name="isRequired"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 shadow-sm">
                    <div className="space-y-0.5">
                      <FormLabel>Required Question</FormLabel>
                      <FormDescription>
                        Respondents must answer this question to proceed
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        checked={field.value ?? false}
                        onCheckedChange={field.onChange}
                        data-testid="switch-question-required"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />

              {/* Question-type specific configuration will go here */}
              
              <DialogFooter>
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => setShowQuestionDialog(false)}
                  data-testid="button-cancel-question"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit" 
                  disabled={saveQuestionMutation.isPending}
                  data-testid="button-save-question"
                >
                  {saveQuestionMutation.isPending ? "Saving..." : (selectedQuestion ? "Update Question" : "Add Question")}
                </Button>
              </DialogFooter>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}