import { useState, useEffect } from "react";
import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import { SurveyForm } from "@/components/surveys/SurveyForm";
import { 
  Shield, Clock, Users, AlertCircle, CheckCircle, 
  FileText, Heart, Star, MessageSquare
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import type { SurveyTemplate, SurveyQuestion, SurveyInstance } from "@shared/schema";

interface PublicSurveyData {
  instance: SurveyInstance;
  template: SurveyTemplate;
  questions: SurveyQuestion[];
}

export default function PublicSurvey() {
  const { token } = useParams();
  const { toast } = useToast();
  const [showWelcome, setShowWelcome] = useState(true);
  const [respondentMetadata, setRespondentMetadata] = useState({
    name: '',
    email: '',
    phone: '',
    relationship: ''
  });
  const [hasSubmitted, setHasSubmitted] = useState(false);

  // Fetch public survey data
  const { data: surveyData, isLoading, error } = useQuery<PublicSurveyData>({
    queryKey: ['/api/surveys/public', token],
    queryFn: async () => {
      const response = await fetch(`/api/surveys/public/${token}`);
      if (!response.ok) {
        throw new Error('Survey not found or no longer available');
      }
      const data = await response.json();
      return data.data;
    },
    enabled: !!token,
    retry: false
  });

  // Check if survey is still active
  useEffect(() => {
    if (surveyData?.instance && surveyData.instance.status !== 'active') {
      toast({
        title: "Survey unavailable",
        description: "This survey is no longer accepting responses",
        variant: "destructive"
      });
    }
  }, [surveyData, toast]);

  const handleStartSurvey = () => {
    // Basic validation for required metadata
    if (surveyData?.template.configuration?.collectMetadata) {
      if (!respondentMetadata.name.trim()) {
        toast({
          title: "Name required",
          description: "Please enter your name to continue",
          variant: "destructive"
        });
        return;
      }
    }
    setShowWelcome(false);
  };

  const handleSurveySubmit = (data: any) => {
    setHasSubmitted(true);
    toast({
      title: "Thank you!",
      description: "Your feedback has been submitted successfully",
      duration: 5000
    });
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
            <p className="text-muted-foreground">Loading survey...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Error state
  if (error || !surveyData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-red-50 to-orange-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <AlertCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h2 className="text-lg font-semibold mb-2">Survey Not Available</h2>
            <p className="text-muted-foreground mb-4">
              {error?.message || "This survey link is invalid or has expired."}
            </p>
            <Alert variant="destructive">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Please contact the survey administrator if you believe this is an error.
              </AlertDescription>
            </Alert>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { instance, template, questions } = surveyData;

  // Survey completed state
  if (hasSubmitted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
        <Card className="w-full max-w-2xl">
          <CardContent className="p-8 text-center">
            <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-6" />
            <h2 className="text-2xl font-bold text-green-900 dark:text-green-100 mb-4">
              Thank You for Your Feedback!
            </h2>
            <p className="text-green-700 dark:text-green-300 mb-6 text-lg">
              Your responses have been successfully submitted and will help us improve our services.
            </p>
            
            <div className="bg-green-100 dark:bg-green-900 rounded-lg p-4 mb-6">
              <p className="text-sm text-green-800 dark:text-green-200">
                <Shield className="h-4 w-4 inline mr-2" />
                Your responses are confidential and will be used only for service improvement purposes.
              </p>
            </div>

            <div className="flex items-center justify-center gap-4 text-sm text-muted-foreground">
              <span className="flex items-center gap-1">
                <Heart className="h-4 w-4 text-red-500" />
                Powered by Primacy Care
              </span>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Check if survey is inactive
  if (instance.status !== 'active') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
        <Card className="w-full max-w-md">
          <CardContent className="p-8 text-center">
            <Clock className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h2 className="text-lg font-semibold mb-2">Survey Closed</h2>
            <p className="text-muted-foreground mb-4">
              This survey is no longer accepting responses.
            </p>
            <Badge variant="secondary">
              Status: {instance.status}
            </Badge>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Welcome screen
  if (showWelcome) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800 p-4">
        <div className="max-w-2xl mx-auto pt-8">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-2 mb-4">
              <Heart className="h-8 w-8 text-primary" />
              <span className="text-xl font-bold text-primary">Primacy Care</span>
            </div>
            <Badge variant="secondary" className="mb-4">
              {template.surveyType.charAt(0).toUpperCase() + template.surveyType.slice(1)} Survey
            </Badge>
          </div>

          {/* Welcome Card */}
          <Card className="mb-6" data-testid="public-survey-welcome">
            <CardHeader className="text-center">
              <div className="flex items-center justify-center gap-2 mb-2">
                <FileText className="h-6 w-6 text-primary" />
              </div>
              <CardTitle className="text-2xl" data-testid="public-survey-title">
                {template.name}
              </CardTitle>
              {template.description && (
                <p className="text-muted-foreground mt-2" data-testid="public-survey-description">
                  {template.description}
                </p>
              )}
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Survey Info */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                <div className="space-y-2">
                  <div className="flex items-center justify-center">
                    <MessageSquare className="h-5 w-5 text-blue-600" />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    {questions.length} Questions
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-center">
                    <Clock className="h-5 w-5 text-green-600" />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    ~{Math.ceil(questions.length * 0.5)} minutes
                  </p>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-center">
                    <Shield className="h-5 w-5 text-purple-600" />
                  </div>
                  <p className="text-sm text-muted-foreground">
                    Confidential
                  </p>
                </div>
              </div>

              <Separator />

              {/* Metadata Collection */}
              {template.configuration?.collectMetadata && (
                <div className="space-y-4">
                  <h3 className="font-medium text-center">Please tell us about yourself</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Name *</Label>
                      <Input
                        id="name"
                        placeholder="Your full name"
                        value={respondentMetadata.name}
                        onChange={(e) => setRespondentMetadata({
                          ...respondentMetadata,
                          name: e.target.value
                        })}
                        data-testid="input-respondent-name"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email (Optional)</Label>
                      <Input
                        id="email"
                        type="email"
                        placeholder="your@email.com"
                        value={respondentMetadata.email}
                        onChange={(e) => setRespondentMetadata({
                          ...respondentMetadata,
                          email: e.target.value
                        })}
                        data-testid="input-respondent-email"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone">Phone (Optional)</Label>
                      <Input
                        id="phone"
                        type="tel"
                        placeholder="+91 98765 43210"
                        value={respondentMetadata.phone}
                        onChange={(e) => setRespondentMetadata({
                          ...respondentMetadata,
                          phone: e.target.value
                        })}
                        data-testid="input-respondent-phone"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="relationship">Relationship (Optional)</Label>
                      <Input
                        id="relationship"
                        placeholder="e.g., Family member, Guardian"
                        value={respondentMetadata.relationship}
                        onChange={(e) => setRespondentMetadata({
                          ...respondentMetadata,
                          relationship: e.target.value
                        })}
                        data-testid="input-respondent-relationship"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Privacy Notice */}
              <Alert>
                <Shield className="h-4 w-4" />
                <AlertDescription>
                  Your responses are confidential and will only be used to improve our services. 
                  {template.configuration?.allowAnonymous && " You can complete this survey anonymously."}
                </AlertDescription>
              </Alert>

              {/* Start Button */}
              <div className="text-center">
                <Button 
                  size="lg" 
                  onClick={handleStartSurvey}
                  className="w-full md:w-auto px-8"
                  data-testid="button-start-survey"
                >
                  <Star className="h-4 w-4 mr-2" />
                  Start Survey
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Footer */}
          <div className="text-center text-sm text-muted-foreground">
            <p className="flex items-center justify-center gap-1">
              <Heart className="h-4 w-4 text-red-500" />
              Powered by Primacy Care - Caring for Your Loved Ones
            </p>
          </div>
        </div>
      </div>
    );
  }

  // Survey form
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-4xl mx-auto pt-4">
        {/* Header */}
        <div className="text-center mb-6">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Heart className="h-6 w-6 text-primary" />
            <span className="text-lg font-bold text-primary">Primacy Care</span>
          </div>
        </div>

        {/* Survey Form */}
        <SurveyForm
          template={template}
          instance={instance}
          questions={questions}
          onSubmit={handleSurveySubmit}
          isPublic={true}
          respondentMetadata={respondentMetadata}
          data-testid="public-survey-form"
        />

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-muted-foreground">
          <p className="flex items-center justify-center gap-1">
            <Shield className="h-4 w-4" />
            Your responses are secure and confidential
          </p>
        </div>
      </div>
    </div>
  );
}