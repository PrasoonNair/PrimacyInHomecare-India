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
import { CalendarIcon, Plus, Minus } from "lucide-react";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { useI18n } from "@/lib/i18n";

// Referral form schema
const referralFormSchema = z.object({
  // Client Information
  clientName: z.string().min(2, "Client name must be at least 2 characters"),
  clientAge: z.number().min(0).max(120, "Age must be between 0 and 120"),
  clientGender: z.enum(["male", "female", "other"]),
  clientPhone: z.string().min(10, "Phone number must be at least 10 digits"),
  clientEmail: z.string().email().optional().or(z.literal("")),
  
  // Address Information
  address: z.string().min(10, "Address must be at least 10 characters"),
  district: z.string().min(2, "District is required"),
  state: z.string().min(2, "State is required"),
  pincode: z.string().min(6, "Pincode must be 6 digits"),
  
  // Medical Information
  primaryCondition: z.string().min(5, "Primary condition must be described"),
  secondaryConditions: z.string().optional(),
  medications: z.string().optional(),
  allergies: z.string().optional(),
  mobilityLevel: z.enum(["independent", "assisted", "wheelchair", "bedridden"]),
  
  // Care Requirements
  careType: z.enum(["nursing", "physiotherapy", "occupational_therapy", "medical_social_work", "home_health_aide"]),
  frequency: z.enum(["daily", "alternate_days", "weekly", "bi_weekly", "monthly"]),
  duration: z.string().min(1, "Duration is required"),
  urgency: z.enum(["routine", "urgent", "emergency"]),
  
  // Family/Caregiver Information
  primaryCaregiverName: z.string().min(2, "Caregiver name is required"),
  primaryCaregiverPhone: z.string().min(10, "Caregiver phone is required"),
  primaryCaregiverRelation: z.string().min(2, "Relationship is required"),
  
  // Insurance and Financial
  insuranceProvider: z.string().optional(),
  insuranceNumber: z.string().optional(),
  paymentMethod: z.enum(["insurance", "private_pay", "government_scheme", "other"]),
  
  // Additional Information
  specialInstructions: z.string().optional(),
  preferredLanguage: z.enum(["english", "hindi", "malayalam", "tamil", "telugu", "other"]),
  accessibilityNeeds: z.string().optional(),
});

type ReferralFormData = z.infer<typeof referralFormSchema>;

interface ReferralFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function ReferralForm({ onSuccess, onCancel }: ReferralFormProps) {
  const { toast } = useToast();
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<ReferralFormData>({
    resolver: zodResolver(referralFormSchema),
    defaultValues: {
      clientGender: "male",
      mobilityLevel: "independent",
      careType: "nursing",
      frequency: "weekly",
      urgency: "routine",
      paymentMethod: "private_pay",
      preferredLanguage: "english",
    },
  });

  const createReferralMutation = useMutation({
    mutationFn: async (data: ReferralFormData) => {
      // Create complete referral with client data
      const referralWithClientData = {
        clientName: data.clientName,
        clientAge: data.clientAge,
        clientGender: data.clientGender,
        clientPhone: data.clientPhone,
        clientEmail: data.clientEmail || '',
        address: data.address,
        district: data.district,
        state: data.state,
        pincode: data.pincode,
        primaryCondition: data.primaryCondition,
        secondaryConditions: data.secondaryConditions || '',
        medications: data.medications || '',
        allergies: data.allergies || '',
        mobilityLevel: data.mobilityLevel,
        careType: data.careType,
        frequency: data.frequency,
        duration: data.duration,
        urgency: data.urgency,
        primaryCaregiverName: data.primaryCaregiverName,
        primaryCaregiverPhone: data.primaryCaregiverPhone,
        primaryCaregiverRelation: data.primaryCaregiverRelation,
        insuranceProvider: data.insuranceProvider || '',
        insuranceNumber: data.insuranceNumber || '',
        paymentMethod: data.paymentMethod,
        specialInstructions: data.specialInstructions || '',
        preferredLanguage: data.preferredLanguage,
        accessibilityNeeds: data.accessibilityNeeds || ''
      };
      
      return await apiRequest("/api/referrals/create-with-client", "POST", referralWithClientData);
    },
    onSuccess: () => {
      toast({
        title: t("success"),
        description: t("createReferralSuccess"),
      });
      queryClient.invalidateQueries({ queryKey: ["/api/referrals"] });
      form.reset();
      onSuccess?.();
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: t("unauthorized"),
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: t("error"),
        description: "Failed to create referral. Please try again.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = async (data: ReferralFormData) => {
    setIsSubmitting(true);
    try {
      await createReferralMutation.mutateAsync(data);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <Card className="shadow-material-1">
        <CardHeader className="border-b border-gray-200">
          <CardTitle className="text-xl font-semibold text-gray-900">
            {t("clientReferral")}
          </CardTitle>
          <p className="text-sm text-gray-600">
            Complete this form to create a new referral for in-home care services
          </p>
        </CardHeader>
        <CardContent className="p-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              
              {/* Client Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">{t("clientInformation")}</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="clientName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("fullName")} *</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter client's full name" {...field} data-testid="input-client-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="clientAge"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("age")} *</FormLabel>
                        <FormControl>
                          <Input 
                            type="number" 
                            placeholder="Enter age" 
                            {...field} 
                            onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                            data-testid="input-client-age"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="clientGender"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("gender")} *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-gender">
                              <SelectValue placeholder={t("selectGender")} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="male">{t("male")}</SelectItem>
                            <SelectItem value="female">{t("female")}</SelectItem>
                            <SelectItem value="other">{t("other")}</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="clientPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("phoneNumber")} *</FormLabel>
                        <FormControl>
                          <Input placeholder={t("enterPhoneNumber")} {...field} data-testid="input-client-phone" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="clientEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("email")} ({t("optional")})</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder={t("enterEmail")} {...field} data-testid="input-client-email" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <Separator />

              {/* Address Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">{t("addressInformation")}</h3>
                <div className="grid grid-cols-1 gap-4">
                  <FormField
                    control={form.control}
                    name="address"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Complete Address *</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Enter complete address including house number, street, locality" 
                            {...field} 
                            data-testid="textarea-address"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <FormField
                      control={form.control}
                      name="district"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>District *</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter district" {...field} data-testid="input-district" />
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
                            <Input placeholder="Enter state" {...field} data-testid="input-state" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="pincode"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Pincode *</FormLabel>
                          <FormControl>
                            <Input placeholder="Enter pincode" {...field} data-testid="input-pincode" />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                </div>
              </div>

              <Separator />

              {/* Medical Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Medical Information</h3>
                <div className="grid grid-cols-1 gap-4">
                  <FormField
                    control={form.control}
                    name="primaryCondition"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Primary Medical Condition *</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Describe the primary medical condition requiring care" 
                            {...field} 
                            data-testid="textarea-primary-condition"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="secondaryConditions"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Secondary Conditions (Optional)</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="List any secondary medical conditions" 
                            {...field} 
                            data-testid="textarea-secondary-conditions"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="medications"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Current Medications (Optional)</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="List current medications and dosages" 
                              {...field} 
                              data-testid="textarea-medications"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="allergies"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Allergies (Optional)</FormLabel>
                          <FormControl>
                            <Textarea 
                              placeholder="List known allergies and reactions" 
                              {...field} 
                              data-testid="textarea-allergies"
                            />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={form.control}
                    name="mobilityLevel"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mobility Level *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-mobility">
                              <SelectValue placeholder="Select mobility level" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="independent">Independent</SelectItem>
                            <SelectItem value="assisted">Assisted Walking</SelectItem>
                            <SelectItem value="wheelchair">Wheelchair Bound</SelectItem>
                            <SelectItem value="bedridden">Bedridden</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <Separator />

              {/* Care Requirements */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Care Requirements</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="careType"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Type of Care Needed *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-care-type">
                              <SelectValue placeholder="Select care type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="nursing">Skilled Nursing</SelectItem>
                            <SelectItem value="physiotherapy">Physiotherapy</SelectItem>
                            <SelectItem value="occupational_therapy">Occupational Therapy</SelectItem>
                            <SelectItem value="medical_social_work">Medical Social Work</SelectItem>
                            <SelectItem value="home_health_aide">Home Health Aide</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="frequency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Frequency *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-frequency">
                              <SelectValue placeholder="Select frequency" />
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
                        <FormLabel>Expected Duration *</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., 3 months, 6 weeks, ongoing" {...field} data-testid="input-duration" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="urgency"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Urgency Level *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-urgency">
                              <SelectValue placeholder="Select urgency" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="routine">Routine</SelectItem>
                            <SelectItem value="urgent">Urgent (within 48 hours)</SelectItem>
                            <SelectItem value="emergency">Emergency (within 24 hours)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <Separator />

              {/* Family/Caregiver Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Primary Caregiver Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="primaryCaregiverName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Caregiver Name *</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter caregiver's name" {...field} data-testid="input-caregiver-name" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="primaryCaregiverPhone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Caregiver Phone *</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter caregiver's phone" {...field} data-testid="input-caregiver-phone" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="primaryCaregiverRelation"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Relationship to Client *</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g., Spouse, Son, Daughter" {...field} data-testid="input-caregiver-relation" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <Separator />

              {/* Insurance and Payment */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Insurance & Payment Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="paymentMethod"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Payment Method *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-payment">
                              <SelectValue placeholder="Select payment method" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="insurance">Health Insurance</SelectItem>
                            <SelectItem value="private_pay">Private Pay</SelectItem>
                            <SelectItem value="government_scheme">Government Scheme</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="insuranceProvider"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Insurance Provider (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter insurance provider name" {...field} data-testid="input-insurance-provider" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="insuranceNumber"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Insurance Number (Optional)</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter policy/insurance number" {...field} data-testid="input-insurance-number" />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              <Separator />

              {/* Additional Information */}
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900">Additional Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="preferredLanguage"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Preferred Language *</FormLabel>
                        <Select onValueChange={field.onChange} defaultValue={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-language">
                              <SelectValue placeholder="Select preferred language" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="english">English</SelectItem>
                            <SelectItem value="hindi">Hindi</SelectItem>
                            <SelectItem value="malayalam">Malayalam</SelectItem>
                            <SelectItem value="tamil">Tamil</SelectItem>
                            <SelectItem value="telugu">Telugu</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="specialInstructions"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Special Instructions (Optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Any special instructions or additional information for the care team" 
                          {...field} 
                          data-testid="textarea-special-instructions"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="accessibilityNeeds"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Accessibility Needs (Optional)</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Describe any accessibility requirements or home modifications needed" 
                          {...field} 
                          data-testid="textarea-accessibility"
                        />
                      </FormControl>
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
                  data-testid="button-submit-referral"
                >
                  {isSubmitting ? t("creating") : t("createReferral")}
                </Button>
                {onCancel && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={onCancel}
                    disabled={isSubmitting}
                    className="flex-1"
                    data-testid="button-cancel-referral"
                  >
                    {t("cancel")}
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