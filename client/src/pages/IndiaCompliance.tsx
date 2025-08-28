import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Shield, 
  FileCheck, 
  Heart, 
  Activity, 
  Calendar,
  Clock,
  MapPin,
  Phone,
  AlertTriangle,
  CheckCircle
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ConsentArtifact {
  id: string;
  subjectId: string;
  purpose: string;
  consentType: string;
  dataCategories: string[];
  consentText: string;
  grantedAt: string;
  expiresAt?: string;
  revokedAt?: string;
}

interface AbhaLink {
  id: string;
  clientId: string;
  abhaNumber: string;
  abhaAddress: string;
  verifiedAt?: string;
  verificationMethod?: string;
}

interface Episode {
  id: string;
  clientId: string;
  episodeType: string;
  startDate: string;
  endDate?: string;
  status: string;
  diagnosisCodes: string[];
}

export default function IndiaCompliance() {
  const [activeTab, setActiveTab] = useState("dpdp");
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Consent Management State
  const [consentForm, setConsentForm] = useState({
    subjectId: "client_demo_01",
    purpose: "healthcare_service",
    consentType: "explicit",
    dataCategories: ["personal_data", "health_data", "biometric_data"],
    consentText: "I hereby consent to the collection, processing, and storage of my personal and health data for the purpose of receiving in-home healthcare services from Primacy In-Home Care Kerala.",
    expiresAt: ""
  });

  // ABHA Integration State
  const [abhaForm, setAbhaForm] = useState({
    clientId: "client_demo_01",
    abhaNumber: "",
    abhaAddress: ""
  });

  // Episode Management State
  const [episodeForm, setEpisodeForm] = useState({
    clientId: "client_demo_01",
    episodeType: "acute_care",
    diagnosisCodes: ["Z51.11"] // Encounter for antineoplastic chemotherapy
  });

  // Mutations
  const createConsentMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/compliance/consent", data);
    },
    onSuccess: () => {
      toast({
        title: "Consent Created",
        description: "DPDP consent artifact has been successfully created.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/compliance/consent"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create consent artifact.",
        variant: "destructive",
      });
    },
  });

  const linkAbhaMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/abdm/abha/link", data);
    },
    onSuccess: () => {
      toast({
        title: "ABHA Linked",
        description: "ABHA number has been successfully linked.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/abdm/abha"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to link ABHA number.",
        variant: "destructive",
      });
    },
  });

  const createEpisodeMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/episodes", data);
    },
    onSuccess: () => {
      toast({
        title: "Episode Created",
        description: "Care episode has been successfully created.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/episodes"] });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to create care episode.",
        variant: "destructive",
      });
    },
  });

  const handleCreateConsent = () => {
    createConsentMutation.mutate({
      ...consentForm,
      expiresAt: consentForm.expiresAt ? new Date(consentForm.expiresAt).toISOString() : null,
      deviceFingerprint: navigator.userAgent.substring(0, 100)
    });
  };

  const handleLinkAbha = () => {
    linkAbhaMutation.mutate(abhaForm);
  };

  const handleCreateEpisode = () => {
    createEpisodeMutation.mutate({
      ...episodeForm,
      startDate: new Date().toISOString(),
      status: "active"
    });
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">
          🇮🇳 India Healthcare Compliance Dashboard
        </h1>
        <p className="text-gray-600 text-lg">
          Comprehensive compliance management for DPDP Act 2023, NABH standards, and ABDM integration
        </p>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 bg-blue-50">
          <TabsTrigger 
            value="dpdp" 
            className="flex items-center gap-2 data-[state=active]:bg-blue-600 data-[state=active]:text-white"
          >
            <Shield className="h-4 w-4" />
            DPDP Compliance
          </TabsTrigger>
          <TabsTrigger 
            value="abdm" 
            className="flex items-center gap-2 data-[state=active]:bg-green-600 data-[state=active]:text-white"
          >
            <FileCheck className="h-4 w-4" />
            ABDM Integration
          </TabsTrigger>
          <TabsTrigger 
            value="episodes" 
            className="flex items-center gap-2 data-[state=active]:bg-orange-600 data-[state=active]:text-white"
          >
            <Heart className="h-4 w-4" />
            Care Episodes
          </TabsTrigger>
          <TabsTrigger 
            value="vitals" 
            className="flex items-center gap-2 data-[state=active]:bg-purple-600 data-[state=active]:text-white"
          >
            <Activity className="h-4 w-4" />
            Vitals Monitoring
          </TabsTrigger>
        </TabsList>

        {/* DPDP Compliance Tab */}
        <TabsContent value="dpdp" className="space-y-6">
          <Card className="border-blue-200 shadow-lg">
            <CardHeader className="bg-blue-50">
              <CardTitle className="flex items-center gap-2 text-blue-800">
                <Shield className="h-5 w-5" />
                DPDP Act 2023 - Consent Management
              </CardTitle>
              <CardDescription>
                Digital Personal Data Protection compliance for healthcare data processing
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="subjectId">Data Subject ID</Label>
                  <Input
                    id="subjectId"
                    value={consentForm.subjectId}
                    onChange={(e) => setConsentForm({...consentForm, subjectId: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="purpose">Processing Purpose</Label>
                  <Input
                    id="purpose"
                    value={consentForm.purpose}
                    onChange={(e) => setConsentForm({...consentForm, purpose: e.target.value})}
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="consentText">Consent Text</Label>
                <Textarea
                  id="consentText"
                  value={consentForm.consentText}
                  onChange={(e) => setConsentForm({...consentForm, consentText: e.target.value})}
                  rows={4}
                />
              </div>

              <div>
                <Label htmlFor="expiresAt">Consent Expiry (Optional)</Label>
                <Input
                  id="expiresAt"
                  type="datetime-local"
                  value={consentForm.expiresAt}
                  onChange={(e) => setConsentForm({...consentForm, expiresAt: e.target.value})}
                />
              </div>

              <div className="flex flex-wrap gap-2">
                <Badge variant="outline" className="text-blue-700 border-blue-300">
                  Personal Data
                </Badge>
                <Badge variant="outline" className="text-green-700 border-green-300">
                  Health Data
                </Badge>
                <Badge variant="outline" className="text-purple-700 border-purple-300">
                  Biometric Data
                </Badge>
              </div>

              <Button 
                onClick={handleCreateConsent}
                disabled={createConsentMutation.isPending}
                className="w-full bg-blue-600 hover:bg-blue-700"
              >
                {createConsentMutation.isPending ? "Creating..." : "Create Consent Artifact"}
              </Button>
            </CardContent>
          </Card>

          <Card className="border-blue-200">
            <CardHeader>
              <CardTitle>DPDP Compliance Features</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span>Explicit Consent Recording</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span>Right to Withdraw Consent</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span>Data Purpose Limitation</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span>Consent Expiry Management</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ABDM Integration Tab */}
        <TabsContent value="abdm" className="space-y-6">
          <Card className="border-green-200 shadow-lg">
            <CardHeader className="bg-green-50">
              <CardTitle className="flex items-center gap-2 text-green-800">
                <FileCheck className="h-5 w-5" />
                ABDM - Ayushman Bharat Digital Mission
              </CardTitle>
              <CardDescription>
                National health identifier integration for seamless healthcare delivery
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="clientId">Client ID</Label>
                  <Input
                    id="clientId"
                    value={abhaForm.clientId}
                    onChange={(e) => setAbhaForm({...abhaForm, clientId: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="abhaNumber">ABHA Number (14 digits)</Label>
                  <Input
                    id="abhaNumber"
                    placeholder="91-1234-5678-9012"
                    value={abhaForm.abhaNumber}
                    onChange={(e) => setAbhaForm({...abhaForm, abhaNumber: e.target.value})}
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="abhaAddress">ABHA Address</Label>
                <Input
                  id="abhaAddress"
                  placeholder="username@sbx"
                  value={abhaForm.abhaAddress}
                  onChange={(e) => setAbhaForm({...abhaForm, abhaAddress: e.target.value})}
                />
              </div>

              <Button 
                onClick={handleLinkAbha}
                disabled={linkAbhaMutation.isPending}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                {linkAbhaMutation.isPending ? "Linking..." : "Link ABHA Number"}
              </Button>
            </CardContent>
          </Card>

          <Card className="border-green-200">
            <CardHeader>
              <CardTitle>ABDM Integration Benefits</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span>Unique Health Identity</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span>Interoperable Health Records</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span>Consent-based Data Sharing</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  <span>National Health Stack Integration</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Care Episodes Tab */}
        <TabsContent value="episodes" className="space-y-6">
          <Card className="border-orange-200 shadow-lg">
            <CardHeader className="bg-orange-50">
              <CardTitle className="flex items-center gap-2 text-orange-800">
                <Heart className="h-5 w-5" />
                Care Episode Management
              </CardTitle>
              <CardDescription>
                Structured care delivery with clinical documentation
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="clientIdEpisode">Client ID</Label>
                  <Input
                    id="clientIdEpisode"
                    value={episodeForm.clientId}
                    onChange={(e) => setEpisodeForm({...episodeForm, clientId: e.target.value})}
                  />
                </div>
                <div>
                  <Label htmlFor="episodeType">Episode Type</Label>
                  <Input
                    id="episodeType"
                    value={episodeForm.episodeType}
                    onChange={(e) => setEpisodeForm({...episodeForm, episodeType: e.target.value})}
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="diagnosisCodes">ICD-10 Diagnosis Codes</Label>
                <Input
                  id="diagnosisCodes"
                  placeholder="Z51.11, M79.3"
                  value={episodeForm.diagnosisCodes.join(", ")}
                  onChange={(e) => setEpisodeForm({
                    ...episodeForm, 
                    diagnosisCodes: e.target.value.split(", ").filter(Boolean)
                  })}
                />
              </div>

              <Button 
                onClick={handleCreateEpisode}
                disabled={createEpisodeMutation.isPending}
                className="w-full bg-orange-600 hover:bg-orange-700"
              >
                {createEpisodeMutation.isPending ? "Creating..." : "Create Care Episode"}
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Vitals Monitoring Tab */}
        <TabsContent value="vitals" className="space-y-6">
          <Card className="border-purple-200 shadow-lg">
            <CardHeader className="bg-purple-50">
              <CardTitle className="flex items-center gap-2 text-purple-800">
                <Activity className="h-5 w-5" />
                Remote Patient Monitoring
              </CardTitle>
              <CardDescription>
                Real-time vital signs monitoring with alert thresholds
              </CardDescription>
            </CardHeader>
            <CardContent className="p-6">
              <div className="grid grid-cols-3 gap-4">
                <Card className="p-4 text-center">
                  <div className="text-2xl font-bold text-red-600">120/80</div>
                  <div className="text-sm text-gray-600">Blood Pressure</div>
                  <Badge className="mt-2 bg-green-100 text-green-800">Normal</Badge>
                </Card>
                <Card className="p-4 text-center">
                  <div className="text-2xl font-bold text-blue-600">98%</div>
                  <div className="text-sm text-gray-600">SpO2</div>
                  <Badge className="mt-2 bg-green-100 text-green-800">Normal</Badge>
                </Card>
                <Card className="p-4 text-center">
                  <div className="text-2xl font-bold text-orange-600">72 bpm</div>
                  <div className="text-sm text-gray-600">Heart Rate</div>
                  <Badge className="mt-2 bg-green-100 text-green-800">Normal</Badge>
                </Card>
              </div>
              
              <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  <AlertTriangle className="h-5 w-5 text-yellow-600" />
                  <span className="font-semibold text-yellow-800">Alert Thresholds Active</span>
                </div>
                <ul className="text-sm text-yellow-700 space-y-1">
                  <li>• Blood Pressure: Alert if &gt;140/90 or &lt;90/60</li>
                  <li>• SpO2: Alert if &lt;92% (Critical if &lt;88%)</li>
                  <li>• Heart Rate: Alert if &gt;100 bpm or &lt;60 bpm</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <Card className="mt-8 border-gray-200">
        <CardHeader>
          <CardTitle>🇮🇳 India Healthcare Compliance Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-4 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-blue-600">DPDP Act 2023</div>
              <div className="text-sm text-gray-600">Data Protection Compliance</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-green-600">ABDM Ready</div>
              <div className="text-sm text-gray-600">Digital Health Mission</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-orange-600">NABH Standards</div>
              <div className="text-sm text-gray-600">Quality Accreditation</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">RPM Enabled</div>
              <div className="text-sm text-gray-600">Remote Monitoring</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}