import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  Heart, 
  Shield, 
  Activity, 
  Brain,
  Users,
  Clock,
  Star,
  CheckCircle,
  Info,
  Send,
  MessageSquare,
  Mail,
  Phone,
  IndianRupee
} from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface CarePackage {
  id: string;
  name: string;
  description: string;
  recommended: boolean;
  matchScore: number;
  priceRange: string;
  duration: string;
  frequency: string;
  services: string[];
  benefits: string[];
  icon: React.ReactNode;
  color: string;
}

interface ClientAssessment {
  adlScore: number;
  iadlScore: number;
  cognitiveStatus: string;
  mobilityLevel: string;
  medicalNeeds: string[];
  socialNeeds: string[];
  hasChronicConditions: boolean;
  requiresSpecializedCare: boolean;
}

export function CarePackageSelector({ assessment }: { assessment?: ClientAssessment }) {
  const { toast } = useToast();
  const [selectedPackage, setSelectedPackage] = useState<string>("");
  const [additionalServices, setAdditionalServices] = useState<string[]>([]);
  const [invitationMethod, setInvitationMethod] = useState<string>("email");
  const [familyMembers, setFamilyMembers] = useState([
    { name: "Spouse", contact: "", selected: false },
    { name: "Adult Child", contact: "", selected: false },
    { name: "Sibling", contact: "", selected: false },
    { name: "Other", contact: "", selected: false }
  ]);

  // Care packages with AI-based recommendations
  const carePackages: CarePackage[] = [
    {
      id: "essential",
      name: "Essential Care",
      description: "Basic daily support for independent seniors",
      recommended: assessment?.adlScore ? assessment.adlScore >= 80 : false,
      matchScore: 85,
      priceRange: "₹15,000 - ₹25,000/month",
      duration: "4-6 hours/day",
      frequency: "5 days/week",
      services: [
        "Medication reminders",
        "Meal preparation",
        "Light housekeeping",
        "Companionship",
        "Grocery shopping"
      ],
      benefits: [
        "Maintains independence",
        "Cost-effective",
        "Flexible scheduling",
        "Regular monitoring"
      ],
      icon: <Heart className="h-6 w-6" />,
      color: "blue"
    },
    {
      id: "comprehensive",
      name: "Comprehensive Care",
      description: "Full support for seniors with moderate care needs",
      recommended: assessment?.adlScore ? assessment.adlScore >= 50 && assessment.adlScore < 80 : false,
      matchScore: 92,
      priceRange: "₹30,000 - ₹45,000/month",
      duration: "8-12 hours/day",
      frequency: "6 days/week",
      services: [
        "Personal hygiene assistance",
        "Medication management",
        "Meal preparation & feeding support",
        "Mobility assistance",
        "Physical therapy exercises",
        "Doctor visit coordination",
        "24/7 emergency support"
      ],
      benefits: [
        "Complete daily support",
        "Medical coordination",
        "Family peace of mind",
        "Progress tracking"
      ],
      icon: <Shield className="h-6 w-6" />,
      color: "green"
    },
    {
      id: "specialized",
      name: "Specialized Medical Care",
      description: "Advanced care for complex medical conditions",
      recommended: assessment?.requiresSpecializedCare || false,
      matchScore: 78,
      priceRange: "₹50,000 - ₹75,000/month",
      duration: "24/7 care",
      frequency: "Daily",
      services: [
        "Skilled nursing care",
        "IV therapy & injections",
        "Wound care management",
        "Post-surgery recovery",
        "Chronic disease management",
        "Rehabilitation therapy",
        "Medical equipment management",
        "Doctor consultations"
      ],
      benefits: [
        "Hospital-level care at home",
        "Specialized medical team",
        "Emergency response",
        "Advanced monitoring"
      ],
      icon: <Activity className="h-6 w-6" />,
      color: "purple"
    },
    {
      id: "dementia",
      name: "Dementia & Memory Care",
      description: "Specialized support for cognitive challenges",
      recommended: assessment?.cognitiveStatus === "impaired",
      matchScore: 88,
      priceRange: "₹40,000 - ₹60,000/month",
      duration: "12-24 hours/day",
      frequency: "Daily",
      services: [
        "Cognitive stimulation activities",
        "Safety supervision",
        "Behavioral management",
        "Memory exercises",
        "Structured daily routines",
        "Family counseling",
        "Wandering prevention",
        "Specialized caregiver training"
      ],
      benefits: [
        "Specialized dementia training",
        "Safe environment",
        "Cognitive engagement",
        "Family support"
      ],
      icon: <Brain className="h-6 w-6" />,
      color: "orange"
    },
    {
      id: "respite",
      name: "Respite Care",
      description: "Temporary relief for family caregivers",
      recommended: false,
      matchScore: 70,
      priceRange: "₹2,000 - ₹3,500/day",
      duration: "As needed",
      frequency: "Flexible",
      services: [
        "Short-term care coverage",
        "Weekend support",
        "Holiday coverage",
        "Emergency backup care",
        "Overnight care"
      ],
      benefits: [
        "Caregiver relief",
        "Flexible scheduling",
        "No long-term commitment",
        "Emergency availability"
      ],
      icon: <Users className="h-6 w-6" />,
      color: "teal"
    }
  ];

  // Additional services
  const additionalServiceOptions = [
    { id: "physio", name: "Physiotherapy Sessions", price: "₹500/session" },
    { id: "doctor", name: "Doctor Home Visits", price: "₹1,000/visit" },
    { id: "lab", name: "Lab Tests at Home", price: "₹800/test" },
    { id: "equipment", name: "Medical Equipment Rental", price: "₹2,000/month" },
    { id: "nutrition", name: "Nutritionist Consultation", price: "₹1,500/month" },
    { id: "transport", name: "Medical Transportation", price: "₹500/trip" }
  ];

  const sendInvitations = () => {
    const selectedFamilyMembers = familyMembers.filter(fm => fm.selected && fm.contact);
    
    if (!selectedPackage) {
      toast({
        title: "Please select a care package",
        description: "Choose a care package before sending invitations",
        variant: "destructive"
      });
      return;
    }

    if (selectedFamilyMembers.length === 0) {
      toast({
        title: "No recipients selected",
        description: "Please select at least one family member to invite",
        variant: "destructive"
      });
      return;
    }

    // Simulate sending invitations
    const pkg = carePackages.find(p => p.id === selectedPackage);
    toast({
      title: "Invitations Sent Successfully!",
      description: `Service agreement for ${pkg?.name} has been sent to ${selectedFamilyMembers.length} family member(s) via ${invitationMethod}`,
    });

    // Log the action
    console.log("Sending invitations:", {
      package: pkg,
      recipients: selectedFamilyMembers,
      method: invitationMethod,
      additionalServices
    });
  };

  const getPackageColor = (color: string) => {
    const colors: Record<string, string> = {
      blue: "border-blue-200 bg-blue-50",
      green: "border-green-200 bg-green-50",
      purple: "border-purple-200 bg-purple-50",
      orange: "border-orange-200 bg-orange-50",
      teal: "border-teal-200 bg-teal-50"
    };
    return colors[color] || colors.blue;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold mb-2">Recommended Care Packages</h2>
        <p className="text-gray-600">Based on the comprehensive assessment, we recommend the following care packages</p>
      </div>

      {/* AI Recommendation Banner */}
      <Card className="border-blue-400 bg-gradient-to-r from-blue-50 to-indigo-50">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <Info className="h-5 w-5 text-blue-600 mt-1" />
            <div>
              <p className="font-semibold text-blue-900">AI-Powered Recommendations</p>
              <p className="text-sm text-blue-700 mt-1">
                Our system has analyzed the assessment results and matched care packages based on ADL/IADL scores, 
                medical needs, and lifestyle requirements. Packages marked with a star are highly recommended.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Care Packages */}
      <div className="space-y-4">
        {carePackages.map((pkg) => (
          <Card 
            key={pkg.id} 
            className={`cursor-pointer transition-all ${
              selectedPackage === pkg.id ? 'ring-2 ring-blue-500' : ''
            } ${pkg.recommended ? getPackageColor(pkg.color) : ''}`}
            onClick={() => setSelectedPackage(pkg.id)}
          >
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg bg-${pkg.color}-100`}>
                    {pkg.icon}
                  </div>
                  <div>
                    <CardTitle className="flex items-center gap-2">
                      {pkg.name}
                      {pkg.recommended && (
                        <Badge variant="default" className="flex items-center gap-1">
                          <Star className="h-3 w-3" />
                          Recommended
                        </Badge>
                      )}
                    </CardTitle>
                    <CardDescription>{pkg.description}</CardDescription>
                  </div>
                </div>
                <div className="text-right">
                  <div className="flex items-center gap-1 text-sm text-gray-600">
                    <Activity className="h-4 w-4" />
                    {pkg.matchScore}% match
                  </div>
                  <p className="font-semibold text-lg mt-1">{pkg.priceRange}</p>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="font-medium text-sm mb-2">Services Included:</p>
                  <ul className="space-y-1">
                    {pkg.services.map((service, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                        <span>{service}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-medium text-sm mb-2">Key Benefits:</p>
                  <ul className="space-y-1">
                    {pkg.benefits.map((benefit, index) => (
                      <li key={index} className="flex items-start gap-2 text-sm">
                        <Star className="h-4 w-4 text-yellow-600 mt-0.5" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mt-3 space-y-1">
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="h-4 w-4 text-gray-500" />
                      <span>{pkg.duration} • {pkg.frequency}</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Additional Services */}
      <Card>
        <CardHeader>
          <CardTitle>Additional Services (Optional)</CardTitle>
          <CardDescription>Enhance your care package with these add-on services</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {additionalServiceOptions.map((service) => (
              <div key={service.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Checkbox
                    id={service.id}
                    checked={additionalServices.includes(service.id)}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setAdditionalServices([...additionalServices, service.id]);
                      } else {
                        setAdditionalServices(additionalServices.filter(s => s !== service.id));
                      }
                    }}
                  />
                  <Label htmlFor={service.id} className="cursor-pointer">
                    {service.name}
                  </Label>
                </div>
                <span className="text-sm font-medium">{service.price}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Invitation Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Send Service Agreement & Invitations</CardTitle>
          <CardDescription>Invite client and family members to review and approve the care package</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Communication Method */}
          <div>
            <Label>Invitation Method</Label>
            <RadioGroup value={invitationMethod} onValueChange={setInvitationMethod} className="mt-2">
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="email" id="email" />
                <Label htmlFor="email" className="flex items-center gap-2 cursor-pointer">
                  <Mail className="h-4 w-4" />
                  Email
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="whatsapp" id="whatsapp" />
                <Label htmlFor="whatsapp" className="flex items-center gap-2 cursor-pointer">
                  <MessageSquare className="h-4 w-4" />
                  WhatsApp
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <RadioGroupItem value="sms" id="sms" />
                <Label htmlFor="sms" className="flex items-center gap-2 cursor-pointer">
                  <Phone className="h-4 w-4" />
                  SMS
                </Label>
              </div>
            </RadioGroup>
          </div>

          {/* Family Members */}
          <div>
            <Label>Select Recipients</Label>
            <div className="space-y-2 mt-2">
              {familyMembers.map((member, index) => (
                <div key={index} className="flex items-center gap-3 p-3 border rounded-lg">
                  <Checkbox
                    checked={member.selected}
                    onCheckedChange={(checked) => {
                      const updated = [...familyMembers];
                      updated[index].selected = checked as boolean;
                      setFamilyMembers(updated);
                    }}
                  />
                  <div className="flex-1 grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-sm">{member.name}</Label>
                    </div>
                    <input
                      type="text"
                      placeholder={
                        invitationMethod === 'email' ? 'email@example.com' : 
                        invitationMethod === 'whatsapp' ? '+91 98765 43210' : 
                        '+91 98765 43210'
                      }
                      className="px-3 py-1 border rounded text-sm"
                      value={member.contact}
                      onChange={(e) => {
                        const updated = [...familyMembers];
                        updated[index].contact = e.target.value;
                        setFamilyMembers(updated);
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Send Button */}
          <Button 
            className="w-full" 
            size="lg"
            onClick={sendInvitations}
            disabled={!selectedPackage}
          >
            <Send className="h-4 w-4 mr-2" />
            Send Service Agreement & Invitations
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

export default CarePackageSelector;