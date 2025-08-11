import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Plus, FileText, User, Heart, Brain, Shield, MapPin, Calendar, Clock, CheckCircle, AlertTriangle, Edit } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";

// Schema for India-specific assessment forms
const assessmentFormSchema = z.object({
  clientId: z.string().min(1, "Client ID is required"),
  templateId: z.string().min(1, "Template is required"),
  assessorId: z.string().min(1, "Assessor ID is required"),
  responses: z.record(z.any()),
  location: z.string().min(1, "Location is required"),
  language: z.string().min(1, "Language is required"),
  culturalConsiderations: z.string().optional(),
  familyStructure: z.string().optional(),
  socioeconomicFactors: z.string().optional(),
  status: z.enum(['draft', 'completed', 'reviewed', 'approved']).default('draft')
});

type AssessmentFormData = z.infer<typeof assessmentFormSchema>;

export function InitialAssessmentForms() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedTemplate, setSelectedTemplate] = useState<string | null>(null);
  const [isNewAssessmentOpen, setIsNewAssessmentOpen] = useState(false);

  const form = useForm<AssessmentFormData>({
    resolver: zodResolver(assessmentFormSchema),
    defaultValues: {
      status: 'draft',
      responses: {},
      language: 'Hindi',
      location: 'Mumbai'
    }
  });

  // Fetch assessment templates specific to India
  const { data: templates, isLoading: templatesLoading } = useQuery({
    queryKey: ['/api/assessment-form-templates'],
    queryFn: async () => {
      const response = await fetch('/api/assessment-form-templates?type=initial');
      if (!response.ok) throw new Error('Failed to fetch templates');
      return response.json();
    }
  });

  // Fetch recent assessments
  const { data: recentAssessments, isLoading: assessmentsLoading } = useQuery({
    queryKey: ['/api/assessment-form-responses'],
    queryFn: async () => {
      const response = await fetch('/api/assessment-form-responses?status=recent');
      if (!response.ok) throw new Error('Failed to fetch assessments');
      return response.json();
    }
  });

  // Create new assessment mutation
  const createAssessmentMutation = useMutation({
    mutationFn: async (data: AssessmentFormData) => {
      const response = await fetch('/api/assessment-form-responses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to create assessment');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/assessment-form-responses'] });
      toast({
        title: "Assessment Created",
        description: "Initial assessment form has been created successfully."
      });
      setIsNewAssessmentOpen(false);
      form.reset();
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create assessment form.",
        variant: "destructive"
      });
    }
  });

  const onSubmit = (data: AssessmentFormData) => {
    createAssessmentMutation.mutate(data);
  };

  // Indian states and cities for location selection
  const indianLocations = [
    { state: "Maharashtra", cities: ["Mumbai", "Pune", "Nagpur", "Nashik"] },
    { state: "Delhi", cities: ["New Delhi", "Dwarka", "Rohini", "Karol Bagh"] },
    { state: "Karnataka", cities: ["Bangalore", "Mysore", "Hubli", "Mangalore"] },
    { state: "Tamil Nadu", cities: ["Chennai", "Coimbatore", "Madurai", "Salem"] },
    { state: "West Bengal", cities: ["Kolkata", "Siliguri", "Durgapur", "Asansol"] },
    { state: "Gujarat", cities: ["Ahmedabad", "Surat", "Vadodara", "Rajkot"] }
  ];

  // Indian languages
  const indianLanguages = [
    "Hindi", "English", "Bengali", "Telugu", "Marathi", "Tamil", 
    "Gujarati", "Urdu", "Kannada", "Odia", "Malayalam", "Punjabi"
  ];

  // India-specific assessment templates
  const indiaAssessmentTemplates = [
    {
      id: "needs-assessment-india",
      name: "Comprehensive Needs Assessment (India)",
      description: "Holistic assessment covering physical, mental, social, and cultural needs specific to Indian population",
      category: "needs_assessment",
      sections: ["Personal Information", "Physical Health", "Mental Health", "Social Support", "Cultural Factors", "Economic Status"],
      estimatedTime: "45-60 minutes",
      icon: User,
      color: "blue"
    },
    {
      id: "risk-assessment-india",
      name: "Risk Assessment for Elderly (India)",
      description: "Comprehensive risk evaluation including fall risk, medication safety, and environmental hazards",
      category: "risk_assessment",
      sections: ["Fall Risk", "Medication Safety", "Cognitive Assessment", "Social Isolation", "Environmental Safety"],
      estimatedTime: "30-45 minutes",
      icon: Shield,
      color: "red"
    },
    {
      id: "cultural-assessment-india",
      name: "Cultural and Family Assessment",
      description: "Assessment of cultural preferences, family dynamics, and traditional care practices",
      category: "cultural_assessment",
      sections: ["Cultural Preferences", "Religious Practices", "Family Structure", "Language Preferences", "Traditional Medicine"],
      estimatedTime: "20-30 minutes",
      icon: Heart,
      color: "green"
    },
    {
      id: "functional-assessment-india",
      name: "Functional Capacity Assessment",
      description: "Evaluation of daily living activities and independence levels",
      category: "functional_assessment",
      sections: ["Activities of Daily Living", "Instrumental ADL", "Mobility", "Cognitive Function", "Communication"],
      estimatedTime: "40-50 minutes",
      icon: Brain,
      color: "purple"
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {t('Initial Assessment Forms')}
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            {t('Comprehensive initial assessments tailored for India healthcare needs')}
          </p>
        </div>
        
        <Dialog open={isNewAssessmentOpen} onOpenChange={setIsNewAssessmentOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2" data-testid="button-new-initial-assessment">
              <Plus className="w-4 h-4" />
              {t('New Initial Assessment')}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{t('Create New Initial Assessment')}</DialogTitle>
              <DialogDescription>
                {t('Start a new comprehensive initial assessment for client')}
              </DialogDescription>
            </DialogHeader>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="clientId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('Client ID')}</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter client ID" {...field} data-testid="input-client-id" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="assessorId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('Assessor ID')}</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter assessor ID" {...field} data-testid="input-assessor-id" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="templateId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('Assessment Template')}</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-template">
                            <SelectValue placeholder="Select assessment template" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {indiaAssessmentTemplates.map((template) => (
                            <SelectItem key={template.id} value={template.id}>
                              {template.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="location"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('Location')}</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-location">
                              <SelectValue placeholder="Select location" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {indianLocations.map((location) => (
                              <optgroup key={location.state} label={location.state}>
                                {location.cities.map((city) => (
                                  <SelectItem key={city} value={city}>
                                    {city}, {location.state}
                                  </SelectItem>
                                ))}
                              </optgroup>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  
                  <FormField
                    control={form.control}
                    name="language"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t('Preferred Language')}</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-language">
                              <SelectValue placeholder="Select language" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {indianLanguages.map((language) => (
                              <SelectItem key={language} value={language}>
                                {language}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="culturalConsiderations"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('Cultural Considerations')}</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe any cultural preferences, religious practices, or special considerations"
                          {...field}
                          data-testid="textarea-cultural-considerations"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="familyStructure"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t('Family Structure')}</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe family composition, primary caregivers, and support system"
                          {...field}
                          data-testid="textarea-family-structure"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-2 pt-4">
                  <Button 
                    type="button" 
                    variant="outline" 
                    onClick={() => setIsNewAssessmentOpen(false)}
                    data-testid="button-cancel"
                  >
                    {t('Cancel')}
                  </Button>
                  <Button 
                    type="submit" 
                    disabled={createAssessmentMutation.isPending}
                    data-testid="button-create"
                  >
                    {createAssessmentMutation.isPending ? t('Creating...') : t('Create Assessment')}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Assessment Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {indiaAssessmentTemplates.map((template) => {
          const IconComponent = template.icon;
          return (
            <Card 
              key={template.id} 
              className={`cursor-pointer transition-all hover:shadow-lg border-l-4 border-l-${template.color}-500`}
              onClick={() => setSelectedTemplate(template.id)}
              data-testid={`card-template-${template.id}`}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className={`p-2 bg-${template.color}-100 dark:bg-${template.color}-900/30 rounded-lg`}>
                    <IconComponent className={`w-5 h-5 text-${template.color}-600 dark:text-${template.color}-400`} />
                  </div>
                  <div className="flex-1">
                    <CardTitle className="text-lg" data-testid={`text-template-name-${template.id}`}>
                      {t(template.name)}
                    </CardTitle>
                    <Badge variant="secondary" className="text-xs">
                      {t(template.category)}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="pt-0">
                <CardDescription className="mb-3" data-testid={`text-template-description-${template.id}`}>
                  {t(template.description)}
                </CardDescription>
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <Clock className="w-4 h-4" />
                    <span data-testid={`text-template-time-${template.id}`}>{template.estimatedTime}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                    <FileText className="w-4 h-4" />
                    <span data-testid={`text-template-sections-${template.id}`}>{template.sections.length} sections</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Recent Assessments */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Calendar className="w-5 h-5" />
            {t('Recent Initial Assessments')}
          </CardTitle>
          <CardDescription>
            {t('View and manage recently conducted initial assessments')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {assessmentsLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-16 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
                </div>
              ))}
            </div>
          ) : (
            <ScrollArea className="h-[300px]">
              <div className="space-y-3">
                {/* Mock recent assessments for demonstration */}
                {[
                  {
                    id: "assess-001",
                    clientName: "Mrs. Kamala Sharma",
                    assessorName: "Dr. Priya Patel",
                    template: "Comprehensive Needs Assessment",
                    date: "2025-01-11",
                    status: "completed",
                    location: "Mumbai, Maharashtra",
                    score: 78
                  },
                  {
                    id: "assess-002",
                    clientName: "Mr. Rajesh Kumar",
                    assessorName: "Nurse Sunita Devi",
                    template: "Risk Assessment for Elderly",
                    date: "2025-01-10",
                    status: "reviewed",
                    location: "Delhi",
                    score: 65
                  },
                  {
                    id: "assess-003",
                    clientName: "Mrs. Lakshmi Iyer",
                    assessorName: "Dr. Amit Verma",
                    template: "Cultural and Family Assessment",
                    date: "2025-01-09",
                    status: "draft",
                    location: "Bangalore, Karnataka",
                    score: null
                  }
                ].map((assessment) => (
                  <Card key={assessment.id} className="border-l-4 border-l-blue-500" data-testid={`card-assessment-${assessment.id}`}>
                    <CardContent className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-2">
                            <h4 className="font-semibold text-gray-900 dark:text-white" data-testid={`text-client-name-${assessment.id}`}>
                              {assessment.clientName}
                            </h4>
                            <Badge 
                              variant={
                                assessment.status === 'completed' ? 'default' :
                                assessment.status === 'reviewed' ? 'secondary' : 'outline'
                              }
                              data-testid={`badge-status-${assessment.id}`}
                            >
                              {t(assessment.status)}
                            </Badge>
                          </div>
                          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-sm text-gray-600 dark:text-gray-400">
                            <div className="flex items-center gap-1">
                              <User className="w-4 h-4" />
                              <span data-testid={`text-assessor-${assessment.id}`}>{assessment.assessorName}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <FileText className="w-4 h-4" />
                              <span data-testid={`text-template-${assessment.id}`}>{assessment.template}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              <span data-testid={`text-location-${assessment.id}`}>{assessment.location}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Calendar className="w-4 h-4" />
                              <span data-testid={`text-date-${assessment.id}`}>{assessment.date}</span>
                            </div>
                          </div>
                          {assessment.score && (
                            <div className="mt-2">
                              <div className="flex items-center gap-2">
                                <span className="text-sm text-gray-600 dark:text-gray-400">Score:</span>
                                <Badge variant="outline" data-testid={`badge-score-${assessment.id}`}>
                                  {assessment.score}%
                                </Badge>
                              </div>
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-2">
                          <Button variant="ghost" size="sm" data-testid={`button-edit-${assessment.id}`}>
                            <Edit className="w-4 h-4" />
                          </Button>
                          {assessment.status === 'completed' && (
                            <CheckCircle className="w-5 h-5 text-green-500" />
                          )}
                          {assessment.status === 'draft' && (
                            <AlertTriangle className="w-5 h-5 text-yellow-500" />
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          )}
        </CardContent>
      </Card>
    </div>
  );
}