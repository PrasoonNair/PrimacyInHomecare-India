import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useLocation } from "wouter";
import { ArrowLeft, Heart, Plus, Clock, Users } from "lucide-react";

export default function CarePlanCreation() {
  const [, setLocation] = useLocation();

  const careServices = [
    { id: "medication", label: "Medication Management" },
    { id: "mobility", label: "Mobility Assistance" },
    { id: "hygiene", label: "Personal Hygiene" },
    { id: "nutrition", label: "Nutrition Support" },
    { id: "therapy", label: "Physical Therapy" },
    { id: "companionship", label: "Companionship" }
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto space-y-6">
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
              <h1 className="text-3xl font-bold text-gray-900">Create Care Plan</h1>
              <p className="text-gray-600">Develop personalized care strategy</p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Client Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Heart className="h-5 w-5 mr-2" />
                  Client Information
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="clientSelect">Select Client</Label>
                    <Select>
                      <SelectTrigger data-testid="select-client">
                        <SelectValue placeholder="Choose existing client" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="client1">Mrs. Priya Sharma (Age 72)</SelectItem>
                        <SelectItem value="client2">Mr. Rajesh Kumar (Age 68)</SelectItem>
                        <SelectItem value="client3">Mrs. Sunita Devi (Age 75)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="planType">Care Plan Type</Label>
                    <Select>
                      <SelectTrigger data-testid="select-plan-type">
                        <SelectValue placeholder="Select plan type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="basic">Basic Care</SelectItem>
                        <SelectItem value="comprehensive">Comprehensive Care</SelectItem>
                        <SelectItem value="specialized">Specialized Care</SelectItem>
                        <SelectItem value="rehabilitation">Rehabilitation</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="carePlanTitle">Care Plan Title</Label>
                  <Input id="carePlanTitle" placeholder="Enter descriptive title" data-testid="input-plan-title" />
                </div>
              </CardContent>
            </Card>

            {/* Care Services */}
            <Card>
              <CardHeader>
                <CardTitle>Care Services Required</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {careServices.map((service) => (
                    <div key={service.id} className="flex items-center space-x-2">
                      <Checkbox id={service.id} data-testid={`checkbox-${service.id}`} />
                      <Label htmlFor={service.id}>{service.label}</Label>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Schedule & Goals */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Clock className="h-5 w-5 mr-2" />
                  Schedule & Goals
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label htmlFor="startDate">Start Date</Label>
                    <Input id="startDate" type="date" data-testid="input-start-date" />
                  </div>
                  <div>
                    <Label htmlFor="frequency">Visit Frequency</Label>
                    <Select>
                      <SelectTrigger data-testid="select-frequency">
                        <SelectValue placeholder="Select frequency" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="daily">Daily</SelectItem>
                        <SelectItem value="weekly">3x per week</SelectItem>
                        <SelectItem value="biweekly">Bi-weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="duration">Session Duration</Label>
                    <Select>
                      <SelectTrigger data-testid="select-duration">
                        <SelectValue placeholder="Duration" />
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
                  <Label htmlFor="careGoals">Care Goals & Objectives</Label>
                  <Textarea 
                    id="careGoals" 
                    placeholder="Define specific, measurable care goals..."
                    data-testid="textarea-care-goals"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Care Team Assignment */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Users className="h-5 w-5 mr-2" />
                  Care Team Assignment
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="primaryCaregiver">Primary Caregiver</Label>
                    <Select>
                      <SelectTrigger data-testid="select-primary-caregiver">
                        <SelectValue placeholder="Assign primary caregiver" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="caregiver1">Nurse Anita Sharma</SelectItem>
                        <SelectItem value="caregiver2">Caregiver Ravi Kumar</SelectItem>
                        <SelectItem value="caregiver3">Therapist Dr. Meera</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="backupCaregiver">Backup Caregiver</Label>
                    <Select>
                      <SelectTrigger data-testid="select-backup-caregiver">
                        <SelectValue placeholder="Assign backup caregiver" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="backup1">Nurse Deepika Patel</SelectItem>
                        <SelectItem value="backup2">Caregiver Suresh Singh</SelectItem>
                        <SelectItem value="backup3">Aide Monica D'Souza</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div>
                  <Label htmlFor="specialInstructions">Special Instructions for Care Team</Label>
                  <Textarea 
                    id="specialInstructions" 
                    placeholder="Any specific instructions, preferences, or precautions..."
                    data-testid="textarea-special-instructions"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle>Plan Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full" data-testid="button-save-plan">
                  Save Care Plan
                </Button>
                <Button className="w-full" variant="outline" data-testid="button-preview-plan">
                  Preview Plan
                </Button>
                <Button className="w-full" variant="outline" data-testid="button-add-task">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Custom Task
                </Button>
              </CardContent>
            </Card>

            {/* Care Plan Templates */}
            <Card>
              <CardHeader>
                <CardTitle>Quick Templates</CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <Button variant="outline" size="sm" className="w-full justify-start" data-testid="button-template-elderly">
                  Elderly Care
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start" data-testid="button-template-post-surgery">
                  Post-Surgery
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start" data-testid="button-template-chronic">
                  Chronic Condition
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start" data-testid="button-template-rehabilitation">
                  Rehabilitation
                </Button>
              </CardContent>
            </Card>

            {/* Plan Guidelines */}
            <Card>
              <CardHeader>
                <CardTitle>Care Plan Guidelines</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 text-sm">
                  <div>
                    <h4 className="font-semibold">Essential Elements:</h4>
                    <ul className="list-disc list-inside space-y-1 text-gray-600">
                      <li>Clear, measurable goals</li>
                      <li>Appropriate care frequency</li>
                      <li>Qualified team assignment</li>
                      <li>Emergency protocols</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-semibold">Review Schedule:</h4>
                    <ul className="list-disc list-inside space-y-1 text-gray-600">
                      <li>Weekly progress reviews</li>
                      <li>Monthly plan adjustments</li>
                      <li>Quarterly comprehensive review</li>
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
          <Button data-testid="button-create-plan">
            Create Care Plan
          </Button>
        </div>
      </div>
    </div>
  );
}