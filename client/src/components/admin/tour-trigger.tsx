import { useState } from "react";
import { Button } from "@/components/ui/button";
import { 
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { HelpCircle, Play } from "lucide-react";
import OnboardingTour from "./onboarding-tour";

export default function TourTrigger() {
  const [showTour, setShowTour] = useState(false);

  const handleStartTour = () => {
    setShowTour(true);
  };

  const handleTourComplete = () => {
    setShowTour(false);
    // Mark tour as completed in localStorage
    localStorage.setItem("adminTourCompleted", "true");
  };

  const handleTourSkip = () => {
    setShowTour(false);
    localStorage.setItem("adminTourCompleted", "true");
  };

  return (
    <>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              onClick={handleStartTour}
              className="bg-blue-50 text-blue-600 border-blue-200 hover:bg-blue-100"
              data-testid="tour-trigger-button"
            >
              <Play className="w-4 h-4 mr-2" />
              Quick Tour
              <HelpCircle className="w-4 h-4 ml-2" />
            </Button>
          </TooltipTrigger>
          <TooltipContent>
            <p>Take a guided tour of the admin dashboard</p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>

      <OnboardingTour
        isVisible={showTour}
        onComplete={handleTourComplete}
        onSkip={handleTourSkip}
      />
    </>
  );
}