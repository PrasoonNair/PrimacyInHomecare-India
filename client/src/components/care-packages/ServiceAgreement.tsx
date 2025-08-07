import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  FileText, 
  Download, 
  CheckCircle, 
  Clock,
  IndianRupee,
  Calendar,
  User,
  Shield,
  AlertCircle,
  Signature
} from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";

interface ServiceAgreementProps {
  clientName: string;
  packageName: string;
  services: string[];
  price: string;
  startDate: string;
  duration: string;
  assessmentSummary?: string;
}

export function ServiceAgreement({ 
  clientName = "Mr. Rajesh Kumar",
  packageName = "Comprehensive Care",
  services = [],
  price = "₹35,000/month",
  startDate = "2025-08-15",
  duration = "6 months",
  assessmentSummary = "Based on assessment, client requires moderate assistance with daily activities"
}: ServiceAgreementProps) {
  const { toast } = useToast();
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [signature, setSignature] = useState("");
  const [agreementStatus, setAgreementStatus] = useState<'pending' | 'signed' | 'approved'>('pending');

  const handleSign = () => {
    if (!termsAccepted) {
      toast({
        title: "Please accept terms",
        description: "You must accept the terms and conditions before signing",
        variant: "destructive"
      });
      return;
    }

    if (!signature) {
      toast({
        title: "Signature required",
        description: "Please provide your digital signature",
        variant: "destructive"
      });
      return;
    }

    setAgreementStatus('signed');
    toast({
      title: "Agreement Signed Successfully!",
      description: "The service agreement has been signed and sent for approval",
    });
  };

  const handleApprove = () => {
    setAgreementStatus('approved');
    toast({
      title: "Agreement Approved!",
      description: "Service will begin on the scheduled date",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <Card className="border-blue-200 bg-gradient-to-r from-blue-50 to-indigo-50">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-blue-900">Service Agreement</h1>
              <p className="text-blue-700 mt-1">Home Care Services Contract</p>
            </div>
            <div className="text-right">
              <Badge variant={
                agreementStatus === 'approved' ? 'default' :
                agreementStatus === 'signed' ? 'secondary' :
                'outline'
              }>
                {agreementStatus === 'approved' ? 'Approved' :
                 agreementStatus === 'signed' ? 'Signed - Pending Approval' :
                 'Pending Signature'}
              </Badge>
              <p className="text-sm text-gray-600 mt-1">Agreement ID: #SA-2025-0807</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Client Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Client Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm text-gray-600">Client Name</Label>
              <p className="font-medium">{clientName}</p>
            </div>
            <div>
              <Label className="text-sm text-gray-600">Agreement Date</Label>
              <p className="font-medium">{new Date().toLocaleDateString()}</p>
            </div>
            <div>
              <Label className="text-sm text-gray-600">Service Start Date</Label>
              <p className="font-medium">{startDate}</p>
            </div>
            <div>
              <Label className="text-sm text-gray-600">Contract Duration</Label>
              <p className="font-medium">{duration}</p>
            </div>
          </div>
          {assessmentSummary && (
            <div className="mt-4 p-3 bg-gray-50 rounded-lg">
              <Label className="text-sm text-gray-600">Assessment Summary</Label>
              <p className="text-sm mt-1">{assessmentSummary}</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Selected Package Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Selected Care Package
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg border border-green-200">
              <div>
                <h3 className="font-semibold text-lg">{packageName}</h3>
                <p className="text-sm text-gray-600 mt-1">Full support package with medical coordination</p>
              </div>
              <div className="text-right">
                <p className="text-2xl font-bold text-green-600">{price}</p>
                <p className="text-sm text-gray-600">Billed monthly</p>
              </div>
            </div>

            <div>
              <Label className="text-sm font-medium mb-2">Services Included:</Label>
              <ul className="space-y-2 mt-2">
                {(services.length > 0 ? services : [
                  "Personal hygiene assistance",
                  "Medication management",
                  "Meal preparation & feeding support",
                  "Mobility assistance",
                  "Physical therapy exercises",
                  "Doctor visit coordination",
                  "24/7 emergency support"
                ]).map((service, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm">
                    <CheckCircle className="h-4 w-4 text-green-600 mt-0.5" />
                    <span>{service}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Terms and Conditions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Terms and Conditions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="h-48 overflow-y-auto border rounded-lg p-4 bg-gray-50 text-sm">
              <h4 className="font-semibold mb-2">1. Service Provision</h4>
              <p className="mb-3">PRIMACY IN-HOME CARE agrees to provide the services outlined in this agreement to the best of our ability, maintaining the highest standards of care and professionalism.</p>
              
              <h4 className="font-semibold mb-2">2. Payment Terms</h4>
              <p className="mb-3">Payment is due monthly in advance. The first payment must be made before service commencement. Late payments may result in service suspension.</p>
              
              <h4 className="font-semibold mb-2">3. Service Hours</h4>
              <p className="mb-3">Services will be provided as per the agreed schedule. Any changes to the schedule must be communicated at least 24 hours in advance.</p>
              
              <h4 className="font-semibold mb-2">4. Emergency Services</h4>
              <p className="mb-3">24/7 emergency support is available for enrolled clients. Emergency services may incur additional charges as per the rate card.</p>
              
              <h4 className="font-semibold mb-2">5. Cancellation Policy</h4>
              <p className="mb-3">Either party may terminate this agreement with 30 days written notice. Refunds will be processed for unused services on a pro-rata basis.</p>
              
              <h4 className="font-semibold mb-2">6. Confidentiality</h4>
              <p className="mb-3">All client information will be kept strictly confidential and will only be shared with authorized healthcare providers as necessary for care provision.</p>
            </div>

            <div className="flex items-start gap-3">
              <Checkbox
                id="terms"
                checked={termsAccepted}
                onCheckedChange={(checked) => setTermsAccepted(checked as boolean)}
              />
              <Label htmlFor="terms" className="text-sm cursor-pointer">
                I have read and agree to the terms and conditions of this service agreement
              </Label>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Signature Section */}
      {agreementStatus === 'pending' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Signature className="h-5 w-5" />
              Digital Signature
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="signature">Type your full name to sign digitally</Label>
              <input
                id="signature"
                type="text"
                placeholder="Enter your full name"
                className="w-full mt-2 px-3 py-2 border rounded-lg"
                value={signature}
                onChange={(e) => setSignature(e.target.value)}
              />
            </div>

            <div className="flex items-start gap-2 p-3 bg-yellow-50 border border-yellow-200 rounded-lg">
              <AlertCircle className="h-5 w-5 text-yellow-600 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-yellow-800">Important Notice</p>
                <p className="text-yellow-700 mt-1">
                  By signing this agreement, you confirm that all information provided is accurate 
                  and you agree to the terms and conditions outlined above.
                </p>
              </div>
            </div>

            <div className="flex gap-3">
              <Button 
                className="flex-1" 
                onClick={handleSign}
                disabled={!termsAccepted || !signature}
              >
                <CheckCircle className="h-4 w-4 mr-2" />
                Sign Agreement
              </Button>
              <Button variant="outline" className="flex-1">
                <Download className="h-4 w-4 mr-2" />
                Download PDF
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Signed Status */}
      {agreementStatus === 'signed' && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <CheckCircle className="h-8 w-8 text-green-600" />
              <div>
                <h3 className="font-semibold text-green-900">Agreement Signed Successfully</h3>
                <p className="text-green-700">Signed by {signature} on {new Date().toLocaleString()}</p>
                <p className="text-sm text-green-600 mt-1">Awaiting approval from care coordinator</p>
              </div>
            </div>
            {/* For demo purposes - show approve button */}
            <Button 
              className="mt-4" 
              onClick={handleApprove}
              variant="default"
            >
              Approve Agreement (Demo)
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Approved Status */}
      {agreementStatus === 'approved' && (
        <Card className="border-green-400 bg-gradient-to-r from-green-50 to-emerald-50">
          <CardContent className="pt-6">
            <div className="text-center">
              <CheckCircle className="h-16 w-16 text-green-600 mx-auto mb-4" />
              <h2 className="text-2xl font-bold text-green-900 mb-2">Agreement Approved!</h2>
              <p className="text-green-700">Your care services will begin on {startDate}</p>
              <p className="text-sm text-gray-600 mt-2">
                A care coordinator will contact you within 24 hours to finalize the schedule
              </p>
              <div className="flex gap-3 justify-center mt-6">
                <Button variant="outline">
                  <Download className="h-4 w-4 mr-2" />
                  Download Agreement
                </Button>
                <Button>
                  <Calendar className="h-4 w-4 mr-2" />
                  Schedule First Visit
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Payment Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <IndianRupee className="h-5 w-5" />
            Payment Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm text-gray-600">Payment Method</Label>
              <p className="font-medium">Monthly Bank Transfer / UPI</p>
            </div>
            <div>
              <Label className="text-sm text-gray-600">First Payment Due</Label>
              <p className="font-medium">Before {startDate}</p>
            </div>
            <div>
              <Label className="text-sm text-gray-600">Monthly Amount</Label>
              <p className="font-medium">{price}</p>
            </div>
            <div>
              <Label className="text-sm text-gray-600">GST (18%)</Label>
              <p className="font-medium">Included in price</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default ServiceAgreement;