import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, Circle, ChevronRight, X } from "lucide-react";
import { useLocation } from "wouter";

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  action: string;
  path: string;
  completed: boolean;
}

export function OnboardingGuide() {
  const [, setLocation] = useLocation();
  const [isVisible, setIsVisible] = useState(true);
  const [steps, setSteps] = useState<OnboardingStep[]>([
    {
      id: "profile",
      title: "Complete Your Profile",
      description: "Add your details and preferences",
      action: "Update Profile",
      path: "/settings",
      completed: false
    },
    {
      id: "team",
      title: "Set Up Your Team",
      description: "Add care team members and assign roles",
      action: "Add Team Members",
      path: "/care-teams",
      completed: false
    },
    {
      id: "client",
      title: "Add Your First Client",
      description: "Create a client profile to start care management",
      action: "Add Client",
      path: "/client-management",
      completed: false
    },
    {
      id: "schedule",
      title: "Create a Schedule",
      description: "Set up visit schedules for your clients",
      action: "Create Schedule",
      path: "/shift-calendar",
      completed: false
    }
  ]);

  const completedSteps = steps.filter(s => s.completed).length;
  const progress = (completedSteps / steps.length) * 100;

  if (!isVisible) return null;

  return (
    <Card className="shadow-lg border-primacy-blue/20 bg-gradient-to-r from-blue-50 to-white">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">Getting Started Guide</CardTitle>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setIsVisible(false)}
            className="h-8 w-8"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>
        <Progress value={progress} className="h-2 mt-2" />
        <p className="text-sm text-gray-600 mt-2">
          {completedSteps} of {steps.length} steps completed
        </p>
      </CardHeader>
      <CardContent className="space-y-3">
        {steps.map((step) => (
          <div 
            key={step.id}
            className={`flex items-center gap-4 p-3 rounded-lg transition-colors ${
              step.completed ? 'bg-green-50' : 'bg-gray-50 hover:bg-gray-100'
            }`}
          >
            <div className="flex-shrink-0">
              {step.completed ? (
                <CheckCircle className="h-6 w-6 text-green-600" />
              ) : (
                <Circle className="h-6 w-6 text-gray-400" />
              )}
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-sm">{step.title}</h4>
              <p className="text-xs text-gray-600">{step.description}</p>
            </div>
            {!step.completed && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => setLocation(step.path)}
                className="text-primacy-blue hover:bg-blue-50"
                data-testid={`onboarding-${step.id}`}
              >
                {step.action}
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}