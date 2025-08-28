import { forwardRef } from "react";
import { Button, ButtonProps } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface TouchButtonProps extends ButtonProps {
  hapticFeedback?: boolean;
}

export const TouchButton = forwardRef<HTMLButtonElement, TouchButtonProps>(
  ({ hapticFeedback = false, className, onClick, children, ...props }, ref) => {
    const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
      if (hapticFeedback && navigator.vibrate) {
        navigator.vibrate(10); // Brief haptic feedback
      }
      onClick?.(e);
    };

    return (
      <Button
        ref={ref}
        className={cn(
          "touch-manipulation min-h-[44px] min-w-[44px]", // Touch-friendly minimum size
          className
        )}
        onClick={handleClick}
        {...props}
      >
        {children}
      </Button>
    );
  }
);

TouchButton.displayName = "TouchButton";