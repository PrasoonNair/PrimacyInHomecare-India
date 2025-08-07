import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useLocation } from "wouter";
import { ArrowLeft, Save, User, MapPin, Calendar, FileText } from "lucide-react";

export default function NewAssessment() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Button 
              variant="outline" 
              onClick={() => setLocation("/?role=implementor&quick=true")}
              data-testid="button-back-dashboard"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Dashboard
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">New Client Assessment</h1>
              <p className="text-gray-600">Conduct comprehensive client evaluation</p>
            </div>
          </div>
        </div>

        {/* Assessment Form */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form */}
          <div className="lg:col-span-2 space-y-6">
            {/* Client Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <User className="h-5 w-5 mr-2" />
                  Client Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="clientName">Full Name</Label>
                    <Input id="clientName" placeholder="Enter client name" data-testid="input-client-name" />
                  </div>
                  <div>
                    <Label htmlFor="clientAge">Age</Label>
                    <Input id="clientAge" type="number" placeholder="Age" data-testid="input-client-age" />
                  </div>
                  <div>
                    <Label htmlFor="gender">Gender</Label>
                    <Select>
                      <SelectTrigger data-testid="select-gender">
                        <SelectValue placeholder="Select gender" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="male">Male</SelectItem>
                        <SelectItem value="female">Female</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="contact">Contact Number</Label>
                    <Input id="contact" placeholder="Phone number" data-testid="input-contact" />
                  </div>
                </div>
                <div>
                  <Label htmlFor="address">Address</Label>
                  <Textarea id="address" placeholder="Complete address" data-testid="textarea-address" />
                </div>
              </CardContent>
            </Card>

            {/* Medical Assessment */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="h-5 w-5 mr-2" />
                  Medical Assessment
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="medicalHistory">Medical History</Label>
                  <Textarea id="medicalHistory" placeholder="Hypertension, Diabetes, Cardiac Issues, Stroke, Respiratory Problems, etc." data-testid="textarea-medical-history" />
                </div>
                <div>
                  <Label htmlFor="currentMedications">Current Medications & Allergies</Label>
                  <Textarea id="currentMedications" placeholder="List all current medications, dosages, and known allergies" data-testid="textarea-current-medications" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="mobility">Mobility Level</Label>
                    <Select>
                      <SelectTrigger data-testid="select-mobility">
                        <SelectValue placeholder="Select mobility level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="independent">Independent</SelectItem>
                        <SelectItem value="assisted">Assisted</SelectItem>
                        <SelectItem value="wheelchair">Wheelchair</SelectItem>
                        <SelectItem value="bedridden">Bedridden</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="careLevel">Care Level Required</Label>
                    <Select>
                      <SelectTrigger data-testid="select-care-level">
                        <SelectValue placeholder="Select care level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="basic">Basic Care</SelectItem>
                        <SelectItem value="intermediate">Intermediate Care</SelectItem>
                        <SelectItem value="advanced">Advanced Care</SelectItem>
                        <SelectItem value="specialized">Specialized Care</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="cognitiveStatus">Cognitive Status</Label>
                    <Select>
                      <SelectTrigger data-testid="select-cognitive">
                        <SelectValue placeholder="Select cognitive status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="alert">Alert & Oriented</SelectItem>
                        <SelectItem value="forgetful">Forgetful</SelectItem>
                        <SelectItem value="confused">Confused</SelectItem>
                        <SelectItem value="dementia">Dementia/Cognitive Impairment</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="mentalHealth">Mental Health Status</Label>
                    <Select>
                      <SelectTrigger data-testid="select-mental-health">
                        <SelectValue placeholder="Select mental health status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="stable">Stable</SelectItem>
                        <SelectItem value="anxious">Anxious</SelectItem>
                        <SelectItem value="depressed">Depressed</SelectItem>
                        <SelectItem value="agitated">Agitated</SelectItem>
                        <SelectItem value="withdrawn">Withdrawn</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* ADL/IADL Assessment */}
            <Card>
              <CardHeader>
                <CardTitle>Activities of Daily Living (ADL/IADL)</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center font-semibold">Activity</div>
                  <div className="text-center font-semibold">Independence Level</div>
                  <div className="text-center font-semibold">Notes</div>
                </div>
                
                {/* ADL Items */}
                {[
                  { id: 'bathing', label: 'Bathing' },
                  { id: 'dressing', label: 'Dressing' },
                  { id: 'toileting', label: 'Toileting' },
                  { id: 'eating', label: 'Eating' },
                  { id: 'mobility', label: 'Mobility' },
                  { id: 'transferring', label: 'Transferring' }
                ].map((item) => (
                  <div key={item.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                    <Label>{item.label}</Label>
                    <Select>
                      <SelectTrigger data-testid={`select-adl-${item.id}`}>
                        <SelectValue placeholder="Select level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="independent">Independent</SelectItem>
                        <SelectItem value="assistance">Needs Assistance</SelectItem>
                        <SelectItem value="dependent">Fully Dependent</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input placeholder="Notes" data-testid={`input-adl-${item.id}-notes`} />
                  </div>
                ))}
                
                {/* IADL Items */}
                <div className="pt-4 border-t">
                  <h4 className="font-semibold mb-3">Instrumental Activities of Daily Living (IADL)</h4>
                  {[
                    { id: 'meal-prep', label: 'Meal Preparation' },
                    { id: 'medication', label: 'Medication Management' },
                    { id: 'housekeeping', label: 'Housekeeping' },
                    { id: 'transportation', label: 'Transportation' },
                    { id: 'shopping', label: 'Shopping' },
                    { id: 'communication', label: 'Phone/Communication' }
                  ].map((item) => (
                    <div key={item.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center mb-2">
                      <Label>{item.label}</Label>
                      <Select>
                        <SelectTrigger data-testid={`select-iadl-${item.id}`}>
                          <SelectValue placeholder="Select level" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="independent">Independent</SelectItem>
                          <SelectItem value="assistance">Needs Assistance</SelectItem>
                          <SelectItem value="dependent">Fully Dependent</SelectItem>
                        </SelectContent>
                      </Select>
                      <Input placeholder="Notes" data-testid={`input-iadl-${item.id}-notes`} />
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Risk Assessment */}
            <Card>
              <CardHeader>
                <CardTitle>Risk Assessment</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center font-semibold">Risk Area</div>
                  <div className="text-center font-semibold">Risk Level</div>
                  <div className="text-center font-semibold">Mitigation Plan</div>
                </div>
                
                {[
                  { id: 'falls', label: 'Falls Risk' },
                  { id: 'medication', label: 'Medication Errors' },
                  { id: 'pressure', label: 'Pressure Sores' },
                  { id: 'wandering', label: 'Wandering/Elopement' },
                  { id: 'aggressive', label: 'Aggressive Behaviour' },
                  { id: 'suicidal', label: 'Suicidal Thoughts' },
                  { id: 'neglect', label: 'Neglect or Abuse' },
                  { id: 'nutrition', label: 'Nutrition Risk' },
                  { id: 'dehydration', label: 'Dehydration Risk' },
                  { id: 'infection', label: 'Infection Control' }
                ].map((risk) => (
                  <div key={risk.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                    <Label>{risk.label}</Label>
                    <Select>
                      <SelectTrigger data-testid={`select-risk-${risk.id}`}>
                        <SelectValue placeholder="Select level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                      </SelectContent>
                    </Select>
                    <Input placeholder="Mitigation plan" data-testid={`input-risk-${risk.id}-plan`} />
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Care Needs Summary & Services */}
            <Card>
              <CardHeader>
                <CardTitle>Care Needs Summary & Preferred Services</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="careNeeds">Care Needs Summary</Label>
                  <Textarea 
                    id="careNeeds" 
                    placeholder="Briefly summarise client needs and proposed care services (personal care, nursing, physiotherapy, social support, etc.)"
                    rows={4}
                    data-testid="textarea-care-needs" 
                  />
                </div>
                
                <div>
                  <Label htmlFor="schedule">Preferred Schedule & Times</Label>
                  <Textarea 
                    id="schedule" 
                    placeholder="Preferred days and times for visits. Minimum 2 hours per shift."
                    rows={3}
                    data-testid="textarea-schedule" 
                  />
                </div>

                <div>
                  <Label className="text-base font-semibold">Services Requested</Label>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 mt-2">
                    {[
                      'Personal Care',
                      'Nursing Care',
                      'Physiotherapy',
                      'Meal Preparation',
                      'Housekeeping',
                      'Medication Management',
                      'Companionship',
                      '24/7 On-Call',
                      'Care Coordination'
                    ].map((service) => (
                      <div key={service} className="flex items-center space-x-2">
                        <input 
                          type="checkbox" 
                          id={service.replace(/\s+/g, '-').toLowerCase()}
                          className="rounded"
                          data-testid={`checkbox-service-${service.replace(/\s+/g, '-').toLowerCase()}`}
                        />
                        <Label htmlFor={service.replace(/\s+/g, '-').toLowerCase()} className="text-sm">{service}</Label>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Consent & Documentation */}
            <Card>
              <CardHeader>
                <CardTitle>Consent & Additional Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center space-x-2">
                  <input 
                    type="checkbox" 
                    id="consent"
                    className="rounded"
                    data-testid="checkbox-consent"
                  />
                  <Label htmlFor="consent">Client / Guardian agrees to the care plan and authorises care delivery as discussed</Label>
                </div>
                
                <div>
                  <Label htmlFor="additionalInfo">Additional Notes / Information</Label>
                  <Textarea 
                    id="additionalInfo" 
                    placeholder="Any additional information, cultural considerations, family preferences, etc."
                    rows={3}
                    data-testid="textarea-additional-info" 
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="guardianName">Client / Guardian Name</Label>
                    <Input id="guardianName" placeholder="Full name" data-testid="input-guardian-name" />
                  </div>
                  <div>
                    <Label htmlFor="assessmentDate">Assessment Date</Label>
                    <Input id="assessmentDate" type="date" defaultValue={new Date().toISOString().split('T')[0]} data-testid="input-assessment-date" />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Care Requirements */}
            <Card>
              <CardHeader>
                <CardTitle>Care Requirements</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="frequency">Visit Frequency</Label>
                    <Select>
                      <SelectTrigger data-testid="select-frequency">
                        <SelectValue placeholder="Select frequency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="biweekly">Bi-weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="duration">Session Duration</Label>
                    <Select>
                      <SelectTrigger data-testid="select-duration">
                        <SelectValue placeholder="Select duration" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="30">30 minutes</SelectItem>
                        <SelectItem value="60">1 hour</SelectItem>
                        <SelectItem value="120">2 hours</SelectItem>
                        <SelectItem value="240">4 hours</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="specialRequirements">Special Requirements</Label>
                  <Textarea id="specialRequirements" placeholder="Any special care requirements or considerations" data-testid="textarea-special-requirements" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full" data-testid="button-save-draft">
                  <Save className="h-4 w-4 mr-2" />
                  Save Draft
                </Button>
                <Button className="w-full" variant="outline" data-testid="button-schedule-followup">
                  <Calendar className="h-4 w-4 mr-2" />
                  Schedule Follow-up
                </Button>
                <Button className="w-full" variant="outline" data-testid="button-location-map">
                  <MapPin className="h-4 w-4 mr-2" />
                  View Location
                </Button>
              </CardContent>
            </Card>

            {/* Assessment Guidelines */}
            <Card>
              <CardHeader>
                <CardTitle>Assessment Guidelines</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div>
                    <h4 className="font-semibold">Required Information:</h4>
                    <ul className="list-disc list-inside space-y-1 text-gray-600">
                      <li>Complete medical history</li>
                      <li>Current medications</li>
                      <li>Mobility assessment</li>
                      <li>Home environment evaluation</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold">Next Steps:</h4>
                    <ul className="list-disc list-inside space-y-1 text-gray-600">
                      <li>Create personalized care plan</li>
                      <li>Assign care team members</li>
                      <li>Schedule initial care visit</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex justify-end space-x-4">
          <Button variant="outline" onClick={() => setLocation("/?role=implementor&quick=true")} data-testid="button-cancel">
            Cancel
          </Button>
          <Button data-testid="button-complete-assessment">
            Complete Assessment
          </Button>
        </div>
      </div>
    </div>
  );
}