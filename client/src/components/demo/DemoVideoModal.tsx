import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PlayCircle, Clock, CheckCircle, ArrowRight, User } from "lucide-react";

interface DemoVideoProps {
  role: string;
  triggerButton?: React.ReactNode;
}

interface DemoStep {
  title: string;
  description: string;
  duration: string;
  features: string[];
}

interface RoleDemo {
  title: string;
  description: string;
  videoUrl: string;
  totalDuration: string;
  steps: DemoStep[];
}

const roleDemoData: Record<string, RoleDemo> = {
  "general_manager": {
    title: "General Manager Dashboard Demo",
    description: "Cross-district performance monitoring and strategic oversight",
    videoUrl: "/demo-videos/gm-demo.mp4",
    totalDuration: "8 minutes",
    steps: [
      {
        title: "District Performance Overview",
        description: "Real-time monitoring across multiple districts",
        duration: "3 min",
        features: ["Multi-district metrics", "SLA compliance tracking", "Performance analytics", "Resource allocation"]
      },
      {
        title: "Strategic Reporting",
        description: "Generate executive reports and insights",
        duration: "3 min",
        features: ["Executive dashboards", "Trend analysis", "Financial reporting", "Operational insights"]
      },
      {
        title: "User Management",
        description: "Role assignment and access control",
        duration: "2 min",
        features: ["Role-based access", "User permissions", "Multi-role assignment", "System administration"]
      }
    ]
  },
  "administrator": {
    title: "Administrator Dashboard Demo",
    description: "District-level operations and workflow management",
    videoUrl: "/demo-videos/admin-demo.mp4",
    totalDuration: "7 minutes",
    steps: [
      {
        title: "Referral Management Kanban",
        description: "Visual workflow management system",
        duration: "3 min",
        features: ["Drag-and-drop workflow", "Status tracking", "Assignment management", "Priority handling"]
      },
      {
        title: "Care Team Allocation",
        description: "Staff scheduling and resource management",
        duration: "2 min",
        features: ["Team assignments", "Availability tracking", "Skill matching", "Workload balancing"]
      },
      {
        title: "Invoice Approvals",
        description: "Financial approval workflows",
        duration: "2 min",
        features: ["Invoice review", "Approval workflows", "Payment tracking", "GST compliance"]
      }
    ]
  },
  "implementor": {
    title: "Implementor Dashboard Demo",
    description: "In-home assessment and care planning workflow",
    videoUrl: "/demo-videos/implementor-demo.mp4",
    totalDuration: "6 minutes",
    steps: [
      {
        title: "Assessment Workflow",
        description: "Comprehensive care assessment process",
        duration: "3 min",
        features: ["Assessment forms", "Clinical evaluations", "Risk assessments", "Care recommendations"]
      },
      {
        title: "Care Planning",
        description: "Creating personalized care plans",
        duration: "2 min",
        features: ["Care plan creation", "Goal setting", "Task assignments", "Service scheduling"]
      },
      {
        title: "Follow-up Tracking",
        description: "Monitor care delivery and outcomes",
        duration: "1 min",
        features: ["Progress monitoring", "Outcome tracking", "Plan adjustments", "Quality assurance"]
      }
    ]
  },
  "care_team_member": {
    title: "Care Team Member Mobile Demo",
    description: "Mobile app for direct care delivery",
    videoUrl: "/demo-videos/care-team-demo.mp4",
    totalDuration: "5 minutes",
    steps: [
      {
        title: "GPS Check-in/Check-out",
        description: "Location-based attendance tracking",
        duration: "2 min",
        features: ["Location verification", "Time tracking", "Route optimization", "Visit confirmation"]
      },
      {
        title: "Task Management",
        description: "Complete care tasks and checklists",
        duration: "2 min",
        features: ["Task checklists", "Progress updates", "Photo documentation", "Client feedback"]
      },
      {
        title: "Incident Reporting",
        description: "Real-time incident reporting system",
        duration: "1 min",
        features: ["Incident forms", "Photo evidence", "Emergency alerts", "Supervisor notifications"]
      }
    ]
  },
  "client": {
    title: "Client Portal Demo",
    description: "Care recipient dashboard and family access",
    videoUrl: "/demo-videos/client-demo.mp4",
    totalDuration: "4 minutes",
    steps: [
      {
        title: "Care Schedule & Team",
        description: "View your care schedule and team assignments",
        duration: "2 min",
        features: ["Visit schedules", "Care team profiles", "Service details", "Appointment management"]
      },
      {
        title: "Service Agreements",
        description: "Digital service agreements and approvals",
        duration: "1 min",
        features: ["Agreement viewing", "Digital signatures", "Service modifications", "Plan updates"]
      },
      {
        title: "Feedback & Ratings",
        description: "Provide feedback on care delivery",
        duration: "1 min",
        features: ["Visit ratings", "Care feedback", "Quality surveys", "Improvement suggestions"]
      }
    ]
  },
  "family_member": {
    title: "Family Member Dashboard Demo",
    description: "Care oversight and family coordination",
    videoUrl: "/demo-videos/family-demo.mp4",
    totalDuration: "5 minutes",
    steps: [
      {
        title: "Real-time Care Monitoring",
        description: "Monitor care delivery and receive live updates",
        duration: "2 min",
        features: ["Live notifications", "Care status updates", "Visit confirmations", "Emergency alerts"]
      },
      {
        title: "Financial Management",
        description: "Manage payments and approve service agreements",
        duration: "2 min",
        features: ["Invoice management", "Payment tracking", "Service approvals", "Cost analysis"]
      },
      {
        title: "Care Team Communication",
        description: "Direct communication with care providers",
        duration: "1 min",
        features: ["Provider messaging", "Care feedback", "Concern reporting", "Family updates"]
      }
    ]
  }
};

export default function DemoVideoModal({ role, triggerButton }: DemoVideoProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);
  const demoData = roleDemoData[role];

  if (!demoData) {
    console.error(`Demo data not found for role: ${role}`);
    return null;
  }

  const handleTriggerClick = () => {
    setIsOpen(true);
  };

  const defaultTrigger = (
    <Button 
      variant="outline" 
      size="sm" 
      className="gap-2 hover:shadow-md transition-all duration-200"
      onClick={handleTriggerClick}
    >
      <PlayCircle className="w-4 h-4" />
      Demo
    </Button>
  );

  return (
    <>
      {triggerButton ? (
        <div onClick={handleTriggerClick} className="cursor-pointer">
          {triggerButton}
        </div>
      ) : (
        defaultTrigger
      )}
      
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <div>
                <DialogTitle className="text-xl font-bold">{demoData.title}</DialogTitle>
                <DialogDescription className="text-sm text-gray-600 mt-1">
                  {demoData.description}
                </DialogDescription>
              </div>
              <Badge variant="secondary" className="gap-1">
                <Clock className="w-3 h-3" />
                {demoData.totalDuration}
              </Badge>
            </div>
          </DialogHeader>

          <div className="space-y-6">
            {/* Video Player Placeholder */}
            <div className="relative bg-black rounded-lg overflow-hidden aspect-video">
              <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-gray-800 to-gray-900">
                <div className="text-center text-white">
                  <PlayCircle className="w-16 h-16 mx-auto mb-4 opacity-80" />
                  <h3 className="text-lg font-semibold mb-2">Interactive Demo Video</h3>
                  <p className="text-sm opacity-80">
                    Click play to start the {role.replace('_', ' ')} demonstration
                  </p>
                  <Button 
                    className="mt-4 bg-blue-600 hover:bg-blue-700 text-white" 
                    onClick={() => {
                      setCurrentStep(0);
                      console.log(`Starting demo for ${role} - Step 1`);
                    }}
                  >
                    <PlayCircle className="w-4 h-4 mr-2" />
                    Start Demo
                  </Button>
                </div>
              </div>
            </div>

            {/* Demo Steps */}
            <div className="space-y-4">
              <h4 className="font-semibold text-lg">What You'll Learn</h4>
              <div className="grid gap-4">
                {demoData.steps.map((step, index) => (
                  <Card 
                    key={index} 
                    className={`transition-all duration-200 ${
                      index === currentStep ? 'ring-2 ring-blue-500 shadow-lg' : 'hover:shadow-md'
                    }`}
                  >
                    <CardHeader className="pb-3">
                      <div className="flex items-center justify-between">
                        <CardTitle className="text-base flex items-center gap-2">
                          <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                            index === currentStep ? 'bg-blue-600 text-white' : 
                            index < currentStep ? 'bg-green-600 text-white' : 'bg-gray-200 text-gray-600'
                          }`}>
                            {index + 1}
                          </div>
                          {step.title}
                        </CardTitle>
                        <Badge variant="outline" className="text-xs">
                          {step.duration}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <p className="text-sm text-gray-600 mb-3">{step.description}</p>
                      <div className="flex flex-wrap gap-2">
                        {step.features.map((feature, fIndex) => (
                          <Badge key={fIndex} variant="secondary" className="text-xs">
                            <CheckCircle className="w-3 h-3 mr-1" />
                            {feature}
                          </Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Navigation */}
            <div className="flex justify-between items-center pt-6 border-t bg-gray-50 -mx-6 px-6 py-4 rounded-b-lg mt-6">
              <Button 
                variant="outline" 
                onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                disabled={currentStep === 0}
                className="hover:shadow-md transition-all duration-200 disabled:opacity-50"
              >
                Previous Step
              </Button>
              
              <div className="flex items-center gap-2">
                {demoData.steps.map((_, index) => (
                  <div 
                    key={index}
                    className={`w-3 h-3 rounded-full transition-all duration-300 cursor-pointer hover:scale-125 ${
                      index === currentStep ? 'bg-blue-600 shadow-lg scale-125' : 
                      index < currentStep ? 'bg-green-500' : 'bg-gray-300'
                    }`}
                    onClick={() => setCurrentStep(index)}
                  />
                ))}
              </div>
              
              <Button 
                onClick={() => setCurrentStep(Math.min(demoData.steps.length - 1, currentStep + 1))}
                disabled={currentStep === demoData.steps.length - 1}
                className="bg-blue-600 hover:bg-blue-700 text-white hover:shadow-md transition-all duration-200 disabled:opacity-50"
              >
                Next Step
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}