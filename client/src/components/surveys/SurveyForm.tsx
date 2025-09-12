import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Form } from "@/components/ui/form";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { RatingQuestion } from "./questions/RatingQuestion";
import { MultipleChoiceQuestion } from "./questions/MultipleChoiceQuestion";
import { TextQuestion } from "./questions/TextQuestion";
import { YesNoQuestion } from "./questions/YesNoQuestion";
import { NPSQuestion } from "./questions/NPSQuestion";
import { 
  ChevronLeft, ChevronRight, Send, Save, CheckCircle, AlertCircle,
  Clock, User, Mail, FileText, Star
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";
import type { SurveyTemplate, SurveyQuestion, SurveyInstance } from "@shared/schema";

interface SurveyFormProps {
  template: SurveyTemplate;
  instance?: SurveyInstance;
  questions: SurveyQuestion[];
  existingResponse?: any;
  onSubmit?: (data: any) => void;
  onSave?: (data: any) => void;
  isPublic?: boolean;
  respondentMetadata?: {
    name?: string;
    email?: string;
    phone?: string;
    relationship?: string;
  };
  className?: string;
}

export function SurveyForm({ 
  template, 
  instance, 
  questions,
  existingResponse,
  onSubmit,
  onSave,
  isPublic = false,
  respondentMetadata,
  className 
}: SurveyFormProps) {
  const { toast } = useToast();
  const [currentPage, setCurrentPage] = useState(0);
  const [responses, setResponses] = useState<{ [key: string]: any }>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [startTime] = useState(Date.now());
  const [pageStartTime, setPageStartTime] = useState(Date.now());

  // Create dynamic validation schema based on questions
  const createValidationSchema = () => {
    const schemaFields: { [key: string]: z.ZodTypeAny } = {};
    
    questions.forEach((question) => {
      let fieldSchema: z.ZodTypeAny;
      
      switch (question.questionType) {
        case 'rating':
          fieldSchema = z.number().min(
            question.configuration?.ratingScale?.min || 1,
            "Please provide a rating"
          ).max(
            question.configuration?.ratingScale?.max || 5
          );
          break;
        case 'multiple_choice':
          if (question.configuration?.allowMultiple) {
            fieldSchema = z.array(z.string()).min(1, "Please select at least one option");
          } else {
            fieldSchema = z.string().min(1, "Please select an option");
          }
          break;
        case 'text':
          let textSchema = z.string();
          if (question.configuration?.minLength) {
            textSchema = textSchema.min(question.configuration.minLength, 
              `Minimum ${question.configuration.minLength} characters required`);
          }
          if (question.configuration?.maxLength) {
            textSchema = textSchema.max(question.configuration.maxLength,
              `Maximum ${question.configuration.maxLength} characters allowed`);
          }
          if (!question.isRequired) {
            fieldSchema = textSchema.optional();
          } else {
            fieldSchema = textSchema.min(1, "This field is required");
          }
          break;
        case 'yes_no':
          fieldSchema = z.boolean();
          break;
        case 'nps':
          fieldSchema = z.number().min(0, "Please provide a score").max(10);
          break;
        default:
          fieldSchema = z.any();
      }
      
      if (!question.isRequired && question.questionType !== 'text') {
        fieldSchema = fieldSchema.optional();
      }
      
      schemaFields[question.id] = fieldSchema;
    });
    
    return z.object(schemaFields);
  };

  const form = useForm({
    resolver: zodResolver(createValidationSchema()),
    defaultValues: existingResponse?.responses?.reduce((acc: any, resp: any) => {
      acc[resp.questionId] = resp.answer;
      return acc;
    }, {}) || {}
  });

  // Questions per page (for pagination)
  const questionsPerPage = 5;
  const totalPages = Math.ceil(questions.length / questionsPerPage);
  const currentQuestions = questions.slice(
    currentPage * questionsPerPage, 
    (currentPage + 1) * questionsPerPage
  );

  // Progress calculation
  const answeredQuestions = Object.keys(responses).length;
  const totalQuestions = questions.length;
  const progressPercentage = totalQuestions > 0 ? (answeredQuestions / totalQuestions) * 100 : 0;

  // Track response changes
  useEffect(() => {
    const subscription = form.watch((data) => {
      setResponses(data as { [key: string]: any });
    });
    return () => subscription.unsubscribe();
  }, [form]);

  // Load existing responses
  useEffect(() => {
    if (existingResponse) {
      const responseData = existingResponse.responses?.reduce((acc: any, resp: any) => {
        acc[resp.questionId] = resp.answer;
        return acc;
      }, {});
      if (responseData) {
        form.reset(responseData);
        setResponses(responseData);
      }
    }
  }, [existingResponse, form]);

  // Submit response mutation
  const submitResponseMutation = useMutation({
    mutationFn: async (data: any) => {
      setIsSubmitting(true);
      const completionTime = Math.round((Date.now() - startTime) / 1000);
      
      const responsePayload = {
        instanceId: instance?.id,
        respondentMetadata: respondentMetadata || {},
        responses: questions.map(question => ({
          questionId: question.id,
          questionText: question.questionText,
          questionType: question.questionType,
          answer: data[question.id],
          metadata: {
            timeSpent: completionTime
          }
        })),
        completionStatus: 'completed',
        completionTime
      };

      if (isPublic && instance?.id) {
        return await apiRequest('POST', `/api/surveys/public/${instance.id}/responses`, responsePayload);
      } else {
        return await apiRequest('POST', '/api/surveys/responses', responsePayload);
      }
    },
    onSuccess: () => {
      setIsSubmitting(false);
      toast({
        title: "Survey submitted",
        description: "Thank you for your feedback!",
        duration: 5000
      });
      if (onSubmit) {
        onSubmit(responses);
      }
    },
    onError: (error: any) => {
      setIsSubmitting(false);
      toast({
        title: "Submission failed",
        description: error.message || "Please try again",
        variant: "destructive"
      });
    }
  });

  // Save draft mutation
  const saveDraftMutation = useMutation({
    mutationFn: async (data: any) => {
      const responsePayload = {
        instanceId: instance?.id,
        respondentMetadata: respondentMetadata || {},
        responses: questions.map(question => ({
          questionId: question.id,
          questionText: question.questionText,
          questionType: question.questionType,
          answer: data[question.id],
          metadata: {
            timeSpent: Math.round((Date.now() - startTime) / 1000)
          }
        })),
        completionStatus: 'in_progress'
      };

      return await apiRequest('POST', '/api/surveys/responses', responsePayload);
    },
    onSuccess: () => {
      toast({
        title: "Progress saved",
        description: "Your responses have been saved as a draft"
      });
      if (onSave) {
        onSave(responses);
      }
    }
  });

  const handleSubmit = (data: any) => {
    submitResponseMutation.mutate(data);
  };

  const handleSaveDraft = () => {
    const currentData = form.getValues();
    saveDraftMutation.mutate(currentData);
  };

  const handleNextPage = async () => {
    // Validate current page before proceeding
    const currentQuestionIds = currentQuestions.map(q => q.id);
    const isValid = await form.trigger(currentQuestionIds);
    
    if (isValid && currentPage < totalPages - 1) {
      setCurrentPage(currentPage + 1);
      setPageStartTime(Date.now());
    }
  };

  const handlePrevPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
      setPageStartTime(Date.now());
    }
  };

  const renderQuestion = (question: SurveyQuestion) => {
    const value = form.watch(question.id);
    const error = form.formState.errors[question.id];

    const commonProps = {
      question: {
        ...question,
        isRequired: question.isRequired ?? undefined,
        configuration: question.configuration ?? undefined
      },
      value,
      onChange: (val: any) => form.setValue(question.id, val, { shouldValidate: true }),
      disabled: isSubmitting,
      className: error ? "border-destructive" : ""
    };

    switch (question.questionType) {
      case 'rating':
        return <RatingQuestion {...commonProps} />;
      case 'multiple_choice':
        return <MultipleChoiceQuestion {...commonProps} />;
      case 'text':
        return <TextQuestion {...commonProps} />;
      case 'yes_no':
        return <YesNoQuestion {...commonProps} />;
      case 'nps':
        return <NPSQuestion {...commonProps} />;
      default:
        return (
          <Card className="p-4">
            <CardContent className="p-0">
              <p className="text-muted-foreground">
                Unsupported question type: {question.questionType}
              </p>
            </CardContent>
          </Card>
        );
    }
  };

  const isFormValid = () => {
    const requiredQuestions = questions.filter(q => q.isRequired);
    return requiredQuestions.every(q => {
      const value = responses[q.id];
      if (value === undefined || value === null) return false;
      if (typeof value === 'string' && value.trim() === '') return false;
      if (Array.isArray(value) && value.length === 0) return false;
      return true;
    });
  };

  return (
    <div className={cn("max-w-4xl mx-auto space-y-6", className)} data-testid="survey-form">
      {/* Survey Header */}
      <Card data-testid="survey-header">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <FileText className="h-6 w-6 text-primary" />
            <Badge variant="secondary" className="text-sm">
              {template.surveyType.charAt(0).toUpperCase() + template.surveyType.slice(1)} Survey
            </Badge>
          </div>
          <CardTitle className="text-2xl" data-testid="survey-title">{template.name}</CardTitle>
          {template.description && (
            <p className="text-muted-foreground" data-testid="survey-description">
              {template.description}
            </p>
          )}
          
          {/* Progress */}
          <div className="space-y-2 mt-4">
            <div className="flex justify-between text-sm text-muted-foreground">
              <span data-testid="survey-progress-text">
                {answeredQuestions} of {totalQuestions} questions completed
              </span>
              <span>{Math.round(progressPercentage)}%</span>
            </div>
            <Progress value={progressPercentage} className="h-2" data-testid="survey-progress-bar" />
          </div>

          {/* Page indicator for multi-page surveys */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-2">
              <span className="text-sm text-muted-foreground" data-testid="survey-page-indicator">
                Page {currentPage + 1} of {totalPages}
              </span>
            </div>
          )}
        </CardHeader>
      </Card>

      {/* Survey Form */}
      <Form {...form}>
        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {/* Questions */}
          <div className="space-y-6" data-testid="survey-questions">
            {currentQuestions.map((question, index) => (
              <div key={question.id} className="space-y-2">
                <div className="flex items-center gap-2 mb-3">
                  <Badge variant="outline" className="text-xs">
                    {currentPage * questionsPerPage + index + 1}
                  </Badge>
                  {question.isRequired && (
                    <Badge variant="destructive" className="text-xs">Required</Badge>
                  )}
                </div>
                {renderQuestion(question)}
                {form.formState.errors[question.id] && (
                  <Alert variant="destructive">
                    <AlertCircle className="h-4 w-4" />
                    <AlertDescription data-testid={`question-error-${question.id}`}>
                      {form.formState.errors[question.id]?.message as string}
                    </AlertDescription>
                  </Alert>
                )}
              </div>
            ))}
          </div>

          {/* Navigation and Actions */}
          <Card data-testid="survey-navigation">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  {currentPage > 0 && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handlePrevPage}
                      disabled={isSubmitting}
                      data-testid="button-previous-page"
                    >
                      <ChevronLeft className="h-4 w-4 mr-2" />
                      Previous
                    </Button>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  {!isPublic && (
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleSaveDraft}
                      disabled={saveDraftMutation.isPending || isSubmitting}
                      data-testid="button-save-draft"
                    >
                      <Save className="h-4 w-4 mr-2" />
                      {saveDraftMutation.isPending ? "Saving..." : "Save Draft"}
                    </Button>
                  )}

                  {currentPage < totalPages - 1 ? (
                    <Button
                      type="button"
                      onClick={handleNextPage}
                      disabled={isSubmitting}
                      data-testid="button-next-page"
                    >
                      Next
                      <ChevronRight className="h-4 w-4 ml-2" />
                    </Button>
                  ) : (
                    <Button
                      type="submit"
                      disabled={!isFormValid() || isSubmitting}
                      data-testid="button-submit-survey"
                    >
                      <Send className="h-4 w-4 mr-2" />
                      {isSubmitting ? "Submitting..." : "Submit Survey"}
                    </Button>
                  )}
                </div>
              </div>

              {/* Survey Info */}
              <Separator className="my-4" />
              <div className="flex items-center justify-between text-sm text-muted-foreground">
                <div className="flex items-center gap-4">
                  <span className="flex items-center gap-1">
                    <Clock className="h-3 w-3" />
                    Est. {Math.ceil(totalQuestions * 0.5)} min
                  </span>
                  {respondentMetadata?.name && (
                    <span className="flex items-center gap-1">
                      <User className="h-3 w-3" />
                      {respondentMetadata.name}
                    </span>
                  )}
                </div>
                
                <div className="flex items-center gap-1 text-xs">
                  <CheckCircle className="h-3 w-3" />
                  Secure & Confidential
                </div>
              </div>
            </CardContent>
          </Card>
        </form>
      </Form>

      {/* Success State */}
      {submitResponseMutation.isSuccess && (
        <Card className="border-green-200 bg-green-50 dark:bg-green-950" data-testid="survey-success">
          <CardContent className="p-6 text-center">
            <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-green-900 dark:text-green-100 mb-2">
              Thank you for your feedback!
            </h3>
            <p className="text-green-700 dark:text-green-300">
              Your responses have been recorded and will help us improve our services.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}