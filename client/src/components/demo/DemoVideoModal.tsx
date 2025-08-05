import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { PlayCircle, X, Clock, User, CheckCircle, ArrowRight } from 'lucide-react';

interface DemoStep {
  title: string;
  description: string;
  duration: string;
  features: string[];
}

interface DemoVideoProps {
  role: 'general_manager' | 'administrator' | 'implementor' | 'care_team_member' | 'client' | 'family_member';
  triggerButton?: React.ReactNode;
}

const roleDemoData = {
  general_manager: {
    title: "General Manager (Super Admin) Demo",
    description: "Complete system oversight and multi-district management capabilities",
    videoUrl: "/demo-videos/general-manager-demo.mp4",
    totalDuration: "8 minutes",
    steps: [
      {
        title: "Cross-District Performance Dashboard",
        description: "Monitor performance metrics across all districts with real-time KPI tracking",
        duration: "2 min",
        features: ["District comparison charts", "SLA compliance monitoring", "Performance alerts", "Strategic reporting"]
      },
      {
        title: "Role & User Management",
        description: "Grant and manage multiple roles for users across the system",
        duration: "2 min", 
        features: ["Multi-role assignment", "District transfers", "Permission management", "User oversight"]
      },
      {
        title: "System-Wide Reports & Analytics",
        description: "Access comprehensive reports and analytics across all operations",
        duration: "2 min",
        features: ["Financial reports", "Operational metrics", "Quality indicators", "Trend analysis"]
      },
      {
        title: "Strategic Planning Tools",
        description: "Long-term planning and resource allocation management",
        duration: "2 min",
        features: ["Resource planning", "Budget oversight", "Strategic initiatives", "Growth planning"]
      }
    ]
  },
  administrator: {
    title: "Administrator Dashboard Demo",
    description: "District-level operations and workflow management",
    videoUrl: "/demo-videos/administrator-demo.mp4",
    totalDuration: "6 minutes",
    steps: [
      {
        title: "Referral Management Kanban",
        description: "Manage referrals through visual workflow stages",
        duration: "2 min",
        features: ["Drag-and-drop interface", "Status tracking", "Assignment management", "Priority handling"]
      },
      {
        title: "Care Team Allocation",
        description: "Assign and manage care teams for optimal service delivery",
        duration: "2 min",
        features: ["Team assignments", "Workload balancing", "Skill matching", "Performance tracking"]
      },
      {
        title: "Shift Calendar Management",
        description: "Schedule and manage shifts with staff allocation",
        duration: "2 min",
        features: ["Monthly calendar view", "Shift scheduling", "Staff assignments", "Conflict resolution"]
      }
    ]
  },
  implementor: {
    title: "Implementor Dashboard Demo", 
    description: "In-home assessments and care coordination",
    videoUrl: "/demo-videos/implementor-demo.mp4",
    totalDuration: "7 minutes",
    steps: [
      {
        title: "Assessment Workflow",
        description: "Complete in-home assessment process from start to finish",
        duration: "3 min",
        features: ["Assessment forms", "Photo documentation", "Care plan creation", "Family consultation"]
      },
      {
        title: "Care Plan Development",
        description: "Create comprehensive care plans based on assessments",
        duration: "2 min",
        features: ["Care package selection", "Service agreements", "Family approvals", "Implementation timeline"]
      },
      {
        title: "Follow-up Management",
        description: "Track and manage ongoing client follow-ups",
        duration: "2 min",
        features: ["Schedule follow-ups", "Progress tracking", "Plan adjustments", "Family communication"]
      }
    ]
  },
  care_team_member: {
    title: "Care Team Member Mobile Demo",
    description: "Mobile app for field operations and client care",
    videoUrl: "/demo-videos/care-team-demo.mp4", 
    totalDuration: "5 minutes",
    steps: [
      {
        title: "GPS Check-in & Navigation",
        description: "Location-based check-in and navigation to client locations",
        duration: "1.5 min",
        features: ["GPS check-in", "Route optimization", "Location verification", "Travel time tracking"]
      },
      {
        title: "Task Management & Completion",
        description: "View and complete assigned care tasks",
        duration: "2 min", 
        features: ["Task lists", "Care instructions", "Progress updates", "Photo documentation"]
      },
      {
        title: "Incident Reporting",
        description: "Real-time incident reporting and emergency alerts",
        duration: "1.5 min",
        features: ["Incident forms", "Emergency contacts", "Photo evidence", "Immediate escalation"]
      }
    ]
  },
  client: {
    title: "Client Portal Demo",
    description: "Personal care management and family coordination",
    videoUrl: "/demo-videos/client-demo.mp4",
    totalDuration: "4 minutes", 
    steps: [
      {
        title: "Care Schedule Overview",
        description: "View upcoming care visits and team assignments",
        duration: "1.5 min",
        features: ["Visit calendar", "Caregiver profiles", "Service details", "Schedule changes"]
      },
      {
        title: "Health Progress Tracking",
        description: "Monitor care goals and health improvements",
        duration: "1.5 min",
        features: ["Progress charts", "Goal tracking", "Health metrics", "Achievement milestones"]
      },
      {
        title: "Family Communication",
        description: "Communicate with care team and family members",
        duration: "1 min",
        features: ["Message center", "Care updates", "Family notifications", "Feedback system"]
      }
    ]
  },
  family_member: {
    title: "Family Member Dashboard Demo",
    description: "Care oversight and financial management",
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

  const defaultTrigger = (
    <Button variant="outline" size="sm" className="gap-2">
      <PlayCircle className="w-4 h-4" />
      Demo
    </Button>
  );

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {triggerButton || defaultTrigger}
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-xl font-bold">{demoData.title}</DialogTitle>
              <DialogDescription className="text-sm text-gray-600 mt-1">{demoData.description}</DialogDescription>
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
                <p className="text-sm opacity-80">Click play to start the {role.replace('_', ' ')} demonstration</p>
                <Button className="mt-4" onClick={() => setCurrentStep(0)}>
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
                  className={`cursor-pointer transition-all ${
                    currentStep === index ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:shadow-md'
                  }`}
                  onClick={() => setCurrentStep(index)}
                >
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base flex items-center gap-2">
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                          currentStep === index ? 'bg-blue-600 text-white' : 'bg-gray-200 text-gray-600'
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
                    index === currentStep ? 'bg-blue-600 shadow-lg scale-125' : index < currentStep ? 'bg-green-500' : 'bg-gray-300'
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
  );
}