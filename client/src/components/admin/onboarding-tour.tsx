import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  X, 
  ArrowRight, 
  ArrowLeft, 
  Play, 
  Users, 
  FileText, 
  TrendingUp,
  Settings,
  Shield,
  Activity,
  CheckCircle
} from "lucide-react";

interface TourStep {
  id: string;
  title: string;
  description: string;
  icon: React.ReactNode;
  targetSelector: string;
  position: 'top' | 'bottom' | 'left' | 'right';
  highlight?: boolean;
}

const tourSteps: TourStep[] = [
  {
    id: "welcome",
    title: "Welcome to Super Admin Dashboard",
    description: "You now have full administrative control over the PRIMACY IN-HOME CARE system. Let's take a quick tour of the key features.",
    icon: <Shield className="w-5 h-5" />,
    targetSelector: "body",
    position: "bottom"
  },
  {
    id: "system-health",
    title: "System Health Monitor",
    description: "Monitor real-time system status including database, API, authentication, and storage health.",
    icon: <Activity className="w-5 h-5" />,
    targetSelector: "[data-testid='system-health-card']",
    position: "bottom",
    highlight: true
  },
  {
    id: "quick-actions",
    title: "Quick Action Buttons",
    description: "Instantly create new referrals, add team members, generate reports, and access key functions.",
    icon: <Play className="w-5 h-5" />,
    targetSelector: "[data-testid='admin-quick-new-referral']",
    position: "bottom",
    highlight: true
  },
  {
    id: "add-team-member",
    title: "Team Member Management",
    description: "Add new staff with specific roles: General Manager, Administrator, Care Team Member, and more.",
    icon: <Users className="w-5 h-5" />,
    targetSelector: "[data-testid='admin-quick-add-member']",
    position: "bottom",
    highlight: true
  },
  {
    id: "user-management",
    title: "User Management Panel",
    description: "Control user permissions, manage roles, and oversee all system users from this centralized panel.",
    icon: <Shield className="w-5 h-5" />,
    targetSelector: "[data-testid='button-manage-users']",
    position: "left",
    highlight: true
  },
  {
    id: "system-settings",
    title: "System Configuration",
    description: "Access system settings, database management, and audit logs for complete system control.",
    icon: <Settings className="w-5 h-5" />,
    targetSelector: "[data-testid='button-system-settings']",
    position: "left",
    highlight: true
  },
  {
    id: "reports",
    title: "Reports & Analytics",
    description: "Generate comprehensive reports, view performance metrics, and export system data.",
    icon: <TrendingUp className="w-5 h-5" />,
    targetSelector: "[data-testid='button-system-reports']",
    position: "left",
    highlight: true
  },
  {
    id: "complete",
    title: "Tour Complete!",
    description: "You're all set! You now have full access to create referrals, manage team members, and control all system operations.",
    icon: <CheckCircle className="w-5 h-5" />,
    targetSelector: "body",
    position: "bottom"
  }
];

interface OnboardingTourProps {
  isVisible: boolean;
  onComplete: () => void;
  onSkip: () => void;
}

export default function OnboardingTour({ isVisible, onComplete, onSkip }: OnboardingTourProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [tooltipPosition, setTooltipPosition] = useState({ top: 0, left: 0 });

  useEffect(() => {
    if (!isVisible) return;

    const updateTooltipPosition = () => {
      const step = tourSteps[currentStep];
      const targetElement = document.querySelector(step.targetSelector);
      
      if (targetElement) {
        const rect = targetElement.getBoundingClientRect();
        const scrollTop = window.pageYOffset || document.documentElement.scrollTop;
        const scrollLeft = window.pageXOffset || document.documentElement.scrollLeft;
        
        let top = 0, left = 0;
        
        switch (step.position) {
          case 'top':
            top = rect.top + scrollTop - 20;
            left = rect.left + scrollLeft + rect.width / 2;
            break;
          case 'bottom':
            top = rect.bottom + scrollTop + 20;
            left = rect.left + scrollLeft + rect.width / 2;
            break;
          case 'left':
            top = rect.top + scrollTop + rect.height / 2;
            left = rect.left + scrollLeft - 20;
            break;
          case 'right':
            top = rect.top + scrollTop + rect.height / 2;
            left = rect.right + scrollLeft + 20;
            break;
        }
        
        setTooltipPosition({ top, left });
        
        // Highlight target element
        if (step.highlight) {
          targetElement.classList.add('tour-highlight');
        }
      } else {
        // Center tooltip if target not found
        setTooltipPosition({ 
          top: window.innerHeight / 2, 
          left: window.innerWidth / 2 
        });
      }
    };

    updateTooltipPosition();
    window.addEventListener('resize', updateTooltipPosition);
    window.addEventListener('scroll', updateTooltipPosition);

    return () => {
      window.removeEventListener('resize', updateTooltipPosition);
      window.removeEventListener('scroll', updateTooltipPosition);
      // Remove all highlights
      document.querySelectorAll('.tour-highlight').forEach(el => {
        el.classList.remove('tour-highlight');
      });
    };
  }, [currentStep, isVisible]);

  if (!isVisible) return null;

  const currentStepData = tourSteps[currentStep];
  const isFirstStep = currentStep === 0;
  const isLastStep = currentStep === tourSteps.length - 1;

  const handleNext = () => {
    if (isLastStep) {
      onComplete();
    } else {
      setCurrentStep(prev => prev + 1);
    }
  };

  const handlePrevious = () => {
    if (!isFirstStep) {
      setCurrentStep(prev => prev - 1);
    }
  };

  const handleSkip = () => {
    document.querySelectorAll('.tour-highlight').forEach(el => {
      el.classList.remove('tour-highlight');
    });
    onSkip();
  };

  return (
    <>
      {/* Overlay */}
      <div className="fixed inset-0 bg-black bg-opacity-50 z-40" />
      
      {/* Tooltip */}
      <div
        className="fixed z-50 w-80 transform -translate-x-1/2 -translate-y-1/2"
        style={{
          top: tooltipPosition.top,
          left: tooltipPosition.left,
        }}
      >
        <Card className="shadow-2xl border-2 border-primary-200">
          <CardContent className="p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-primary-100 rounded-lg text-primary-600">
                  {currentStepData.icon}
                </div>
                <Badge variant="secondary" className="text-xs">
                  Step {currentStep + 1} of {tourSteps.length}
                </Badge>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSkip}
                className="text-gray-400 hover:text-gray-600"
                data-testid="tour-close-button"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>

            {/* Content */}
            <div className="mb-6">
              <h3 className="font-semibold text-lg mb-2 text-gray-900">
                {currentStepData.title}
              </h3>
              <p className="text-gray-600 text-sm leading-relaxed">
                {currentStepData.description}
              </p>
            </div>

            {/* Progress Bar */}
            <div className="mb-4">
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>Progress</span>
                <span>{Math.round(((currentStep + 1) / tourSteps.length) * 100)}%</span>
              </div>
              <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-primary-500 transition-all duration-300 ease-out"
                  style={{ width: `${((currentStep + 1) / tourSteps.length) * 100}%` }}
                />
              </div>
            </div>

            {/* Navigation */}
            <div className="flex justify-between items-center">
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handlePrevious}
                  disabled={isFirstStep}
                  data-testid="tour-previous-button"
                >
                  <ArrowLeft className="w-4 h-4 mr-1" />
                  Previous
                </Button>
              </div>
              
              <div className="flex gap-2">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleSkip}
                  className="text-gray-500"
                  data-testid="tour-skip-button"
                >
                  Skip Tour
                </Button>
                <Button
                  onClick={handleNext}
                  size="sm"
                  className="bg-primary-500 text-white hover:bg-primary-600"
                  data-testid="tour-next-button"
                >
                  {isLastStep ? (
                    <>
                      <CheckCircle className="w-4 h-4 mr-1" />
                      Finish
                    </>
                  ) : (
                    <>
                      Next
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </>
                  )}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </>
  );
}