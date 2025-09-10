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
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { ArrowLeft, Save, UserPlus } from "lucide-react";
import { Link } from "wouter";

export default function ClientRegistrationForm() {
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    enquirer_name: "",
    relationship: "",
    client_name: "",
    phone: "",
    email: "",
    pin_code: "",
    preferred_language: "English",
    needs_summary: "",
    referral_source: "",
    consent_to_contact: false,
    // Additional fields for full registration
    age: "",
    gender: "Male",
    address: "",
    emergency_contact: "",
    aadhaar: "",
    pan: "",
    medical_history: "",
    current_supports: "",
    risk_flags: []
  });

  const submitFormMutation = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/forms/enquiry/submit', {
        data: data,
        clientId: `CLIENT-${Date.now()}`
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Client registered successfully",
        description: "The client has been registered and is ready for assessment"
      });
      setLocation("/client-management");
    },
    onError: (error: any) => {
      toast({
        title: "Registration failed",
        description: error.message || "Failed to register client",
        variant: "destructive"
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.client_name || !formData.phone || !formData.pin_code) {
      toast({
        title: "Missing required fields",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }
    submitFormMutation.mutate(formData);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <Link href="/client-management">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Client Management
          </Button>
        </Link>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-6 w-6" />
            Client Registration & Intake Form
          </CardTitle>
          <CardDescription>
            Complete client registration and initial intake assessment
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Enquirer Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Enquirer Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="date">Date *</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    required
                    data-testid="input-date"
                  />
                </div>
                <div>
                  <Label htmlFor="enquirer_name">Enquirer Name</Label>
                  <Input
                    id="enquirer_name"
                    value={formData.enquirer_name}
                    onChange={(e) => setFormData({ ...formData, enquirer_name: e.target.value })}
                    placeholder="Name of person making enquiry"
                    data-testid="input-enquirer-name"
                  />
                </div>
                <div>
                  <Label htmlFor="relationship">Relationship to Client</Label>
                  <Input
                    id="relationship"
                    value={formData.relationship}
                    onChange={(e) => setFormData({ ...formData, relationship: e.target.value })}
                    placeholder="e.g., Son, Daughter, Spouse"
                    data-testid="input-relationship"
                  />
                </div>
                <div>
                  <Label htmlFor="referral_source">Referral Source</Label>
                  <Input
                    id="referral_source"
                    value={formData.referral_source}
                    onChange={(e) => setFormData({ ...formData, referral_source: e.target.value })}
                    placeholder="How did you hear about us?"
                    data-testid="input-referral-source"
                  />
                </div>
              </div>
            </div>

            {/* Client Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Client Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="client_name">Client Name *</Label>
                  <Input
                    id="client_name"
                    value={formData.client_name}
                    onChange={(e) => setFormData({ ...formData, client_name: e.target.value })}
                    placeholder="Full name of client"
                    required
                    data-testid="input-client-name"
                  />
                </div>
                <div>
                  <Label htmlFor="age">Age</Label>
                  <Input
                    id="age"
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: e.target.value })}
                    placeholder="Age in years"
                    min="0"
                    max="150"
                    data-testid="input-age"
                  />
                </div>
                <div>
                  <Label htmlFor="gender">Gender</Label>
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
                  <Label htmlFor="preferred_language">Preferred Language</Label>
                  <Select value={formData.preferred_language} onValueChange={(value) => setFormData({ ...formData, preferred_language: value })}>
                    <SelectTrigger id="preferred_language" data-testid="select-language">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="English">English</SelectItem>
                      <SelectItem value="Hindi">Hindi</SelectItem>
                      <SelectItem value="Marathi">Marathi</SelectItem>
                      <SelectItem value="Gujarati">Gujarati</SelectItem>
                      <SelectItem value="Tamil">Tamil</SelectItem>
                      <SelectItem value="Telugu">Telugu</SelectItem>
                      <SelectItem value="Bengali">Bengali</SelectItem>
                      <SelectItem value="Kannada">Kannada</SelectItem>
                      <SelectItem value="Malayalam">Malayalam</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Contact Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    placeholder="+91 XXXXX XXXXX"
                    required
                    data-testid="input-phone"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    placeholder="email@example.com"
                    data-testid="input-email"
                  />
                </div>
                <div>
                  <Label htmlFor="pin_code">PIN Code *</Label>
                  <Input
                    id="pin_code"
                    value={formData.pin_code}
                    onChange={(e) => setFormData({ ...formData, pin_code: e.target.value })}
                    placeholder="6-digit PIN code"
                    required
                    pattern="[0-9]{6}"
                    data-testid="input-pincode"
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
              </div>
              <div>
                <Label htmlFor="address">Full Address</Label>
                <Textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="Complete address including landmarks"
                  rows={3}
                  data-testid="textarea-address"
                />
              </div>
            </div>

            {/* Government IDs */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Government Identification</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="aadhaar">Aadhaar Number</Label>
                  <Input
                    id="aadhaar"
                    value={formData.aadhaar}
                    onChange={(e) => setFormData({ ...formData, aadhaar: e.target.value })}
                    placeholder="12-digit Aadhaar number"
                    pattern="[0-9]{12}"
                    data-testid="input-aadhaar"
                  />
                </div>
                <div>
                  <Label htmlFor="pan">PAN Number</Label>
                  <Input
                    id="pan"
                    value={formData.pan}
                    onChange={(e) => setFormData({ ...formData, pan: e.target.value.toUpperCase() })}
                    placeholder="PAN card number"
                    pattern="[A-Z]{5}[0-9]{4}[A-Z]{1}"
                    data-testid="input-pan"
                  />
                </div>
              </div>
            </div>

            {/* Medical Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Medical & Care Information</h3>
              <div>
                <Label htmlFor="needs_summary">Summary of Care Needs</Label>
                <Textarea
                  id="needs_summary"
                  value={formData.needs_summary}
                  onChange={(e) => setFormData({ ...formData, needs_summary: e.target.value })}
                  placeholder="Brief description of care requirements and support needed"
                  rows={3}
                  data-testid="textarea-needs-summary"
                />
              </div>
              <div>
                <Label htmlFor="medical_history">Medical History</Label>
                <Textarea
                  id="medical_history"
                  value={formData.medical_history}
                  onChange={(e) => setFormData({ ...formData, medical_history: e.target.value })}
                  placeholder="Current medical conditions, medications, recent hospitalizations"
                  rows={3}
                  data-testid="textarea-medical-history"
                />
              </div>
              <div>
                <Label htmlFor="current_supports">Current Support Services</Label>
                <Textarea
                  id="current_supports"
                  value={formData.current_supports}
                  onChange={(e) => setFormData({ ...formData, current_supports: e.target.value })}
                  placeholder="Any existing care services or support systems"
                  rows={2}
                  data-testid="textarea-current-supports"
                />
              </div>
            </div>

            {/* Consent */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold">Consent</h3>
              <div className="flex items-center space-x-2">
                <Checkbox
                  id="consent"
                  checked={formData.consent_to_contact}
                  onCheckedChange={(checked) => setFormData({ ...formData, consent_to_contact: checked as boolean })}
                  data-testid="checkbox-consent"
                />
                <Label htmlFor="consent" className="cursor-pointer">
                  I give consent to contact the client and process their information for care services
                </Label>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end space-x-4 pt-6">
              <Button type="button" variant="outline" onClick={() => setLocation("/client-management")}>
                Cancel
              </Button>
              <Button type="submit" disabled={submitFormMutation.isPending} data-testid="button-submit">
                <Save className="h-4 w-4 mr-2" />
                {submitFormMutation.isPending ? "Registering..." : "Register Client"}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}