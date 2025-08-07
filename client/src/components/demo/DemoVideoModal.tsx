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
  "hr": {
    title: "HR Dashboard Demo",
    description: "Human resources management and workforce analytics",
    videoUrl: "/demo-videos/hr-demo.mp4",
    totalDuration: "6 minutes",
    steps: [
      {
        title: "Workforce Analytics",
        description: "Staff performance and productivity metrics",
        duration: "2 min",
        features: ["Performance tracking", "Attendance monitoring", "Productivity metrics", "Skill assessments"]
      },
      {
        title: "Recruitment Management",
        description: "Hiring pipeline and candidate tracking",
        duration: "2 min",
        features: ["Candidate tracking", "Interview scheduling", "Skill matching", "Onboarding workflows"]
      },
      {
        title: "Training & Development",
        description: "Staff training and certification management",
        duration: "2 min",
        features: ["Training schedules", "Certification tracking", "Skill development", "Performance reviews"]
      }
    ]
  },
  "finance": {
    title: "Finance Dashboard Demo",
    description: "Financial operations and billing management",
    videoUrl: "/demo-videos/finance-demo.mp4",
    totalDuration: "6 minutes",
    steps: [
      {
        title: "Billing Management",
        description: "Invoice generation and payment tracking",
        duration: "2 min",
        features: ["Invoice generation", "Payment tracking", "GST compliance", "Financial reporting"]
      },
      {
        title: "Budget Analysis",
        description: "District budget monitoring and forecasting",
        duration: "2 min",
        features: ["Budget tracking", "Cost analysis", "Forecasting", "Variance reports"]
      },
      {
        title: "Financial Reporting",
        description: "Comprehensive financial reports and analytics",
        duration: "2 min",
        features: ["P&L statements", "Cash flow analysis", "Revenue tracking", "Expense management"]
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
  const [isPlaying, setIsPlaying] = useState(false);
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
            {/* Enhanced Video Player Interface */}
            <div className="relative bg-gradient-to-br from-gray-900 to-black rounded-lg overflow-hidden aspect-video shadow-2xl">
              <div className="absolute inset-0 flex items-center justify-center">
                {/* Animated Background */}
                <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 to-purple-600/20 animate-pulse"></div>
                
                <div className="text-center text-white z-10">
                  <div className="relative">
                    <PlayCircle className="w-20 h-20 mx-auto mb-4 text-blue-400 drop-shadow-lg" />
                    <div className="absolute inset-0 bg-blue-400/30 rounded-full blur-xl"></div>
                  </div>
                  
                  <h3 className="text-2xl font-bold mb-2 bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                    {demoData.title}
                  </h3>
                  <p className="text-base opacity-90 mb-4 max-w-md mx-auto">
                    Experience a comprehensive walkthrough of the {role.replace('_', ' ')} interface and workflows
                  </p>
                  
                  <div className="flex flex-col sm:flex-row gap-3 justify-center items-center">
                    <Button 
                      className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105" 
                      onClick={() => {
                        setCurrentStep(0);
                        setIsPlaying(true);
                        console.log(`Starting demo for ${role} - Step 1`);
                      }}
                    >
                      <PlayCircle className="w-5 h-5 mr-2" />
                      {isPlaying ? 'Continue Tour' : 'Start Interactive Demo'}
                    </Button>
                    
                    <Badge variant="secondary" className="bg-black/40 text-white border-gray-600">
                      <Clock className="w-3 h-3 mr-1" />
                      {demoData.totalDuration} • {demoData.steps.length} sections
                    </Badge>
                  </div>
                </div>
              </div>
            </div>

            {/* Enhanced Demo Steps */}
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                  Learning Path Overview
                </h4>
                <Badge variant="outline" className="font-medium">
                  {currentStep + 1} of {demoData.steps.length}
                </Badge>
              </div>
              
              <div className="grid gap-4">
                {demoData.steps.map((step, index) => (
                  <Card 
                    key={index} 
                    className={`transition-all duration-300 cursor-pointer transform hover:scale-[1.02] ${
                      index === currentStep 
                        ? 'ring-2 ring-blue-500 shadow-lg bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950' 
                        : index < currentStep 
                          ? 'bg-green-50 dark:bg-green-950/20 border-green-200 dark:border-green-800' 
                          : 'hover:shadow-md'
                    }`}
                    onClick={() => setCurrentStep(index)}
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

            {/* Enhanced Navigation Controls */}
            <div className="flex justify-between items-center pt-6 border-t bg-gradient-to-r from-gray-50 to-blue-50 dark:from-gray-900 dark:to-blue-950 -mx-6 px-6 py-4 rounded-b-lg mt-6">
              <Button 
                variant="outline" 
                onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                disabled={currentStep === 0}
                className="hover:shadow-md transition-all duration-300 disabled:opacity-50 border-gray-300 hover:border-blue-400"
              >
                Previous Step
              </Button>
              
              {/* Enhanced Progress Indicators */}
              <div className="flex items-center gap-3">
                {demoData.steps.map((_, index) => (
                  <div 
                    key={index}
                    className={`relative transition-all duration-300 cursor-pointer hover:scale-125 ${
                      index === currentStep ? 'scale-125' : ''
                    }`}
                    onClick={() => setCurrentStep(index)}
                  >
                    <div className={`w-4 h-4 rounded-full transition-all duration-300 ${
                      index === currentStep 
                        ? 'bg-gradient-to-r from-blue-600 to-purple-600 shadow-lg ring-2 ring-blue-300' 
                        : index < currentStep 
                          ? 'bg-gradient-to-r from-green-500 to-emerald-500 shadow-md' 
                          : 'bg-gray-300 hover:bg-gray-400'
                    }`} />
                    {index === currentStep && (
                      <div className="absolute inset-0 bg-blue-400/50 rounded-full animate-ping" />
                    )}
                  </div>
                ))}
              </div>
              
              <Button 
                onClick={() => setCurrentStep(Math.min(demoData.steps.length - 1, currentStep + 1))}
                disabled={currentStep === demoData.steps.length - 1}
                className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white hover:shadow-lg transition-all duration-300 disabled:opacity-50 transform hover:scale-105"
              >
                {currentStep === demoData.steps.length - 1 ? 'Complete Tour' : 'Next Step'}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}