import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useLocation } from "wouter";
import { ArrowLeft, FileText, Send, CheckCircle, User, Activity } from "lucide-react";
import { CarePackageSelector } from "@/components/care-packages/CarePackageSelector";
import { ServiceAgreement } from "@/components/care-packages/ServiceAgreement";
import { PackageBillingIntegration } from "@/components/care-packages/PackageBillingIntegration";

export default function CarePackageSelection() {
  const [, setLocation] = useLocation();
  const [currentStep, setCurrentStep] = useState<'assessment' | 'packages' | 'agreement'>('assessment');

  // Mock assessment data
  const assessmentData = {
    clientName: "Mrs. Priya Sharma",
    age: 72,
    assessmentDate: "2025-08-07",
    adlScore: 65,
    iadlScore: 55,
    cognitiveStatus: "mild impairment",
    mobilityLevel: "moderate assistance required",
    medicalNeeds: ["Diabetes management", "Hypertension monitoring", "Arthritis care"],
    socialNeeds: ["Companionship", "Social activities"],
    hasChronicConditions: true,
    requiresSpecializedCare: false,
    assessmentSummary: "Client requires moderate assistance with daily activities. Cognitive function shows mild impairment. Recommended comprehensive care package with focus on medical management and daily living support."
  };

  const steps = [
    { id: 'assessment', label: 'Assessment Review', icon: FileText },
    { id: 'packages', label: 'Select Package', icon: Activity },
    { id: 'agreement', label: 'Service Agreement', icon: Send }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setLocation("/implementor-dashboard")}
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Button>
              <div>
                <h1 className="text-2xl font-bold">Care Package Selection</h1>
                <p className="text-gray-600">Select and send care packages based on assessment</p>
              </div>
            </div>
            <Badge variant="outline" className="text-sm px-3 py-1">
              Client: {assessmentData.clientName}
            </Badge>
          </div>
        </div>

        {/* Progress Steps */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              {steps.map((step, index) => {
                const Icon = step.icon;
                const isActive = currentStep === step.id;
                const isCompleted = steps.findIndex(s => s.id === currentStep) > index;
                
                return (
                  <div key={step.id} className="flex items-center flex-1">
                    <div className="flex items-center">
                      <div className={`
                        w-10 h-10 rounded-full flex items-center justify-center
                        ${isActive ? 'bg-blue-600 text-white' : 
                          isCompleted ? 'bg-green-600 text-white' : 
                          'bg-gray-200 text-gray-600'}
                      `}>
                        {isCompleted ? <CheckCircle className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                      </div>
                      <span className={`ml-3 font-medium ${
                        isActive ? 'text-blue-600' : 
                        isCompleted ? 'text-green-600' : 
                        'text-gray-500'
                      }`}>
                        {step.label}
                      </span>
                    </div>
                    {index < steps.length - 1 && (
                      <div className={`flex-1 h-1 mx-4 ${
                        isCompleted ? 'bg-green-600' : 'bg-gray-200'
                      }`} />
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>

        {/* Main Content */}
        <div className="bg-white rounded-lg shadow-sm p-6">
          {currentStep === 'assessment' && (
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <User className="h-5 w-5" />
                    Assessment Summary
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-semibold mb-3">Client Information</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Name:</span>
                          <span className="font-medium">{assessmentData.clientName}</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Age:</span>
                          <span className="font-medium">{assessmentData.age} years</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Assessment Date:</span>
                          <span className="font-medium">{assessmentData.assessmentDate}</span>
                        </div>
                      </div>
                    </div>
                    
                    <div>
                      <h4 className="font-semibold mb-3">Functional Assessment</h4>
                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between mb-1">
                            <span className="text-sm text-gray-600">ADL Score</span>
                            <span className="text-sm font-medium">{assessmentData.adlScore}/100</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-blue-600 h-2 rounded-full"
                              style={{ width: `${assessmentData.adlScore}%` }}
                            />
                          </div>
                        </div>
                        <div>
                          <div className="flex justify-between mb-1">
                            <span className="text-sm text-gray-600">IADL Score</span>
                            <span className="text-sm font-medium">{assessmentData.iadlScore}/100</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div 
                              className="bg-green-600 h-2 rounded-full"
                              style={{ width: `${assessmentData.iadlScore}%` }}
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                    <h4 className="font-semibold mb-2">Assessment Summary</h4>
                    <p className="text-sm text-gray-700">{assessmentData.assessmentSummary}</p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
                    <div>
                      <h4 className="font-semibold mb-2">Medical Needs</h4>
                      <ul className="space-y-1">
                        {assessmentData.medicalNeeds.map((need, index) => (
                          <li key={index} className="flex items-center gap-2 text-sm">
                            <CheckCircle className="h-4 w-4 text-green-600" />
                            {need}
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div>
                      <h4 className="font-semibold mb-2">Key Information</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex items-center gap-2">
                          <Badge variant={assessmentData.cognitiveStatus === "normal" ? "default" : "secondary"}>
                            Cognitive: {assessmentData.cognitiveStatus}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-2">
                          <Badge variant="outline">
                            Mobility: {assessmentData.mobilityLevel}
                          </Badge>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <div className="flex justify-end">
                <Button onClick={() => setCurrentStep('packages')}>
                  Proceed to Package Selection
                </Button>
              </div>
            </div>
          )}

          {currentStep === 'packages' && (
            <div className="space-y-6">
              <CarePackageSelector assessment={assessmentData} />
              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setCurrentStep('assessment')}>
                  Back to Assessment
                </Button>
                <Button onClick={() => setCurrentStep('agreement')}>
                  Proceed to Agreement
                </Button>
              </div>
            </div>
          )}

          {currentStep === 'agreement' && (
            <div className="space-y-6">
              <ServiceAgreement
                clientName={assessmentData.clientName}
                packageName="Comprehensive Care"
                services={[]}
                price="₹35,000/month"
                startDate="2025-08-15"
                duration="6 months"
                assessmentSummary={assessmentData.assessmentSummary}
              />
              <div className="flex justify-between">
                <Button variant="outline" onClick={() => setCurrentStep('packages')}>
                  Back to Packages
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}