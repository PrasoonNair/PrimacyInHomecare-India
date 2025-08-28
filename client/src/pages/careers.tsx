import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Badge } from "@/components/ui/badge";
import { FileText, MapPin, Users, Heart, Shield, Award } from "lucide-react";
import { z } from "zod";
import primacyLogo from "@/assets/primacy-logo-new.jpg";

const applicationSchema = z.object({
  firstName: z.string().min(2, "First name must be at least 2 characters"),
  lastName: z.string().min(2, "Last name must be at least 2 characters"),
  email: z.string().email("Invalid email address"),
  phoneNumber: z.string().min(10, "Phone number must be at least 10 digits"),
  address: z.string().min(10, "Please provide your complete address"),
  city: z.string().min(2, "City is required"),
  state: z.string().min(2, "State is required"),
  postalCode: z.string().min(5, "Valid postal code is required"),
  position: z.string().min(1, "Please select a position"),
  experienceLevel: z.string().min(1, "Please select your experience level"),
  education: z.string().min(1, "Please select your education level"),
  languagesSpoken: z.string().min(1, "Please specify languages you speak"),
  previousExperience: z.string().min(50, "Please describe your relevant experience (minimum 50 characters)"),
  whyJoin: z.string().min(50, "Please tell us why you want to join us (minimum 50 characters)"),
  availability: z.string().min(1, "Please specify your availability"),
  hasTransport: z.string().min(1, "Please specify if you have your own transport"),
  willingToTravel: z.string().min(1, "Please specify if you're willing to travel"),
  emergencyContactName: z.string().min(2, "Emergency contact name is required"),
  emergencyContactPhone: z.string().min(10, "Emergency contact phone is required"),
  emergencyContactRelation: z.string().min(2, "Emergency contact relationship is required"),
});

type ApplicationForm = z.infer<typeof applicationSchema>;

export default function CareersPage() {
  const { toast } = useToast();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ApplicationForm>({
    resolver: zodResolver(applicationSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phoneNumber: "",
      address: "",
      city: "",
      state: "",
      postalCode: "",
      position: "",
      experienceLevel: "",
      education: "",
      languagesSpoken: "",
      previousExperience: "",
      whyJoin: "",
      availability: "",
      hasTransport: "",
      willingToTravel: "",
      emergencyContactName: "",
      emergencyContactPhone: "",
      emergencyContactRelation: "",
    },
  });

  const submitApplication = useMutation({
    mutationFn: async (data: ApplicationForm) => {
      const response = await apiRequest("POST", "/api/careers/apply", data);
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Application Submitted Successfully!",
        description: "Thank you for your interest in joining Primacy In-Home Care. We will review your application and contact you soon.",
      });
      form.reset();
      setIsSubmitting(false);
    },
    onError: (error) => {
      toast({
        title: "Application Failed",
        description: "There was an error submitting your application. Please try again.",
        variant: "destructive",
      });
      setIsSubmitting(false);
    },
  });

  const onSubmit = (data: ApplicationForm) => {
    setIsSubmitting(true);
    submitApplication.mutate(data);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-primacy-blue bg-opacity-5 via-white to-primacy-orange bg-opacity-5 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Header with Logo */}
      <header className="bg-white dark:bg-gray-900 shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <img 
                src={primacyLogo} 
                alt="Primacy In-Home Care - In Partnership with Primacy Group Australia, Powered by MyCareTeam.online" 
                className="h-12 w-auto"
              />
            </div>
            <div className="flex items-center gap-4">
              <Button 
                variant="outline" 
                onClick={() => window.location.href = '/'}
                className="border-primacy-blue text-primacy-blue hover:bg-blue-50"
              >
                Back to Home
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-8">
        {/* Header Section */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-primacy-blue dark:text-white mb-4">
            Join Our Care Team
          </h1>
          <p className="text-xl text-primacy-gray dark:text-gray-300 max-w-3xl mx-auto">
            Make a difference in people's lives by providing compassionate, professional in-home care services across India
          </p>
        </div>

        {/* Why Join Us Section */}
        <div className="grid md:grid-cols-3 gap-6 mb-12">
          <Card className="text-center">
            <CardHeader>
              <Heart className="w-12 h-12 text-primacy-green mx-auto mb-4" />
              <CardTitle>Meaningful Work</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 dark:text-gray-300">
                Make a real difference in the lives of elderly clients and their families
              </p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardHeader>
              <Users className="w-12 h-12 text-primacy-blue mx-auto mb-4" />
              <CardTitle>Professional Growth</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 dark:text-gray-300">
                Continuous training, development opportunities, and career advancement
              </p>
            </CardContent>
          </Card>
          
          <Card className="text-center">
            <CardHeader>
              <Shield className="w-12 h-12 text-primacy-purple mx-auto mb-4" />
              <CardTitle>Comprehensive Benefits</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 dark:text-gray-300">
                Health insurance, flexible scheduling, performance bonuses, and more
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Open Positions */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Award className="w-6 h-6 text-primacy-orange" />
              Open Positions
            </CardTitle>
            <CardDescription>
              Current opportunities available across our network
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-4">
              <div className="p-4 border rounded-lg">
                <h3 className="font-semibold text-lg">Care Workers</h3>
                <p className="text-gray-600 dark:text-gray-300 mb-2">
                  Provide direct care services to elderly clients in their homes
                </p>
                <div className="flex flex-wrap gap-2 mb-2">
                  <Badge variant="secondary">Full-time</Badge>
                  <Badge variant="secondary">Part-time</Badge>
                </div>
                <p className="text-sm text-gray-500 flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  Mumbai, Delhi, Bangalore, Chennai, Pune
                </p>
              </div>
              
              <div className="p-4 border rounded-lg">
                <h3 className="font-semibold text-lg">Care Coordinators</h3>
                <p className="text-gray-600 dark:text-gray-300 mb-2">
                  Manage care plans and coordinate between teams and families
                </p>
                <div className="flex flex-wrap gap-2 mb-2">
                  <Badge variant="secondary">Full-time</Badge>
                </div>
                <p className="text-sm text-gray-500 flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  Mumbai, Delhi, Bangalore
                </p>
              </div>
              
              <div className="p-4 border rounded-lg">
                <h3 className="font-semibold text-lg">Nurse Practitioners</h3>
                <p className="text-gray-600 dark:text-gray-300 mb-2">
                  Provide specialized medical care and health assessments
                </p>
                <div className="flex flex-wrap gap-2 mb-2">
                  <Badge variant="secondary">Full-time</Badge>
                </div>
                <p className="text-sm text-gray-500 flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  All major cities
                </p>
              </div>
              
              <div className="p-4 border rounded-lg">
                <h3 className="font-semibold text-lg">Administrative Roles</h3>
                <p className="text-gray-600 dark:text-gray-300 mb-2">
                  Support operations, HR, finance, and management functions
                </p>
                <div className="flex flex-wrap gap-2 mb-2">
                  <Badge variant="secondary">Full-time</Badge>
                </div>
                <p className="text-sm text-gray-500 flex items-center gap-1">
                  <MapPin className="w-4 h-4" />
                  Mumbai (Head Office), Regional offices
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Application Form */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <FileText className="w-6 h-6 text-blue-500" />
              Job Application Form
            </CardTitle>
            <CardDescription>
              Fill out the form below to apply for a position with Primacy In-Home Care
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                {/* Personal Information */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Personal Information</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="firstName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>First Name *</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter your first name" {...field} data-testid="input-firstName" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="lastName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Last Name *</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter your last name" {...field} data-testid="input-lastName" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Email Address *</FormLabel>
                          <FormControl>
                            <Input type="email" placeholder="your.email@example.com" {...field} data-testid="input-email" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="phoneNumber"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Phone Number *</FormLabel>
                          <FormControl>
                            <Input placeholder="+91 9876543210" {...field} data-testid="input-phoneNumber" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Address Information */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Address Information</h3>
                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="address"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Complete Address *</FormLabel>
                          <FormControl>
                            <Textarea placeholder="House/Flat number, Street, Area, Landmark" {...field} data-testid="input-address" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <div className="grid md:grid-cols-3 gap-4">
                      <FormField
                        control={form.control}
                        name="city"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>City *</FormLabel>
                            <FormControl>
                              <Input placeholder="Mumbai, Delhi, etc." {...field} data-testid="input-city" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="state"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>State *</FormLabel>
                            <FormControl>
                              <Input placeholder="Maharashtra, Delhi, etc." {...field} data-testid="input-state" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      
                      <FormField
                        control={form.control}
                        name="postalCode"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Postal Code *</FormLabel>
                            <FormControl>
                              <Input placeholder="400001" {...field} data-testid="input-postalCode" />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                    </div>
                  </div>
                </div>

                {/* Professional Information */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Professional Information</h3>
                  <div className="grid md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="position"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Position Applied For *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-position">
                                <SelectValue placeholder="Select a position" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="care-worker">Care Worker</SelectItem>
                              <SelectItem value="care-coordinator">Care Coordinator</SelectItem>
                              <SelectItem value="nurse-practitioner">Nurse Practitioner</SelectItem>
                              <SelectItem value="administrator">Administrator</SelectItem>
                              <SelectItem value="implementor">Implementor</SelectItem>
                              <SelectItem value="hr-specialist">HR Specialist</SelectItem>
                              <SelectItem value="finance-manager">Finance Manager</SelectItem>
                              <SelectItem value="general-manager">General Manager</SelectItem>
                              <SelectItem value="other">Other</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="experienceLevel"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Experience Level *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-experienceLevel">
                                <SelectValue placeholder="Select experience level" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="entry-level">Entry Level (0-1 years)</SelectItem>
                              <SelectItem value="junior-level">Junior Level (1-3 years)</SelectItem>
                              <SelectItem value="mid-level">Mid Level (3-7 years)</SelectItem>
                              <SelectItem value="senior-level">Senior Level (7+ years)</SelectItem>
                              <SelectItem value="expert-level">Expert Level (10+ years)</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="education"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Highest Education *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-education">
                                <SelectValue placeholder="Select education level" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="high-school">High School (10th/12th)</SelectItem>
                              <SelectItem value="diploma">Diploma</SelectItem>
                              <SelectItem value="bachelor">Bachelor's Degree</SelectItem>
                              <SelectItem value="master">Master's Degree</SelectItem>
                              <SelectItem value="doctorate">Doctorate/PhD</SelectItem>
                              <SelectItem value="professional">Professional Certification</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="languagesSpoken"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Languages Spoken *</FormLabel>
                          <FormControl>
                            <Input placeholder="English, Hindi, Marathi, Tamil, etc." {...field} data-testid="input-languagesSpoken" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Experience and Motivation */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Experience & Motivation</h3>
                  <div className="space-y-4">
                    <FormField
                      control={form.control}
                      name="previousExperience"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Previous Relevant Experience *</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Describe your previous experience in healthcare, elderly care, or related fields. Include specific roles, responsibilities, and achievements."
                              rows={4}
                              {...field} 
                              data-testid="input-previousExperience"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="whyJoin"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Why do you want to join Primacy In-Home Care? *</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="Tell us what motivates you to work in home care and why you're interested in joining our team."
                              rows={4}
                              {...field} 
                              data-testid="input-whyJoin"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Availability and Transport */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Availability & Transportation</h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="availability"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Availability *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-availability">
                                <SelectValue placeholder="Select availability" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="full-time">Full-time (40+ hours/week)</SelectItem>
                              <SelectItem value="part-time">Part-time (20-39 hours/week)</SelectItem>
                              <SelectItem value="casual">Casual/On-call</SelectItem>
                              <SelectItem value="weekends">Weekends only</SelectItem>
                              <SelectItem value="flexible">Flexible schedule</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="hasTransport"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Do you have your own transport? *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-hasTransport">
                                <SelectValue placeholder="Select option" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="yes-car">Yes, I have a car</SelectItem>
                              <SelectItem value="yes-bike">Yes, I have a motorcycle/scooter</SelectItem>
                              <SelectItem value="public-transport">I use public transport</SelectItem>
                              <SelectItem value="no">No, I need transport assistance</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="willingToTravel"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Willing to travel within the city? *</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger data-testid="select-willingToTravel">
                                <SelectValue placeholder="Select option" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="yes">Yes, anywhere in the city</SelectItem>
                              <SelectItem value="limited">Limited area only</SelectItem>
                              <SelectItem value="no">Prefer nearby locations only</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Emergency Contact */}
                <div>
                  <h3 className="text-lg font-semibold mb-4">Emergency Contact</h3>
                  <div className="grid md:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="emergencyContactName"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Emergency Contact Name *</FormLabel>
                          <FormControl>
                            <Input placeholder="Full name" {...field} data-testid="input-emergencyContactName" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="emergencyContactPhone"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Emergency Contact Phone *</FormLabel>
                          <FormControl>
                            <Input placeholder="+91 9876543210" {...field} data-testid="input-emergencyContactPhone" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    
                    <FormField
                      control={form.control}
                      name="emergencyContactRelation"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Relationship *</FormLabel>
                          <FormControl>
                            <Input placeholder="Parent, Spouse, Sibling, etc." {...field} data-testid="input-emergencyContactRelation" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <div className="pt-6">
                  <Button 
                    type="submit" 
                    size="lg" 
                    className="w-full md:w-auto"
                    disabled={isSubmitting}
                    data-testid="button-submit-application"
                  >
                    {isSubmitting ? "Submitting Application..." : "Submit Application"}
                  </Button>
                  <p className="text-sm text-gray-500 mt-2">
                    By submitting this application, you agree to our privacy policy and terms of service.
                  </p>
                </div>
              </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}