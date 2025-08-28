import { ReactNode, TouchEvent, useState } from "react";
import { cn } from "@/lib/utils";

interface TouchOptimizedProps {
  children: ReactNode;
  onTap?: () => void;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onSwipeUp?: () => void;
  onSwipeDown?: () => void;
  className?: string;
  hapticFeedback?: boolean;
  rippleEffect?: boolean;
}

export function TouchOptimized({
  children,
  onTap,
  onSwipeLeft,
  onSwipeRight,
  onSwipeUp,
  onSwipeDown,
  className,
  hapticFeedback = false,
  rippleEffect = false
}: TouchOptimizedProps) {
  const [ripples, setRipples] = useState<Array<{ id: number; x: number; y: number }>>([]);
  const [touchStart, setTouchStart] = useState<{ x: number; y: number } | null>(null);

  const handleTouchStart = (e: TouchEvent) => {
    const touch = e.touches[0];
    setTouchStart({ x: touch.clientX, y: touch.clientY });

    // Create ripple effect
    if (rippleEffect) {
      const rect = (e.target as HTMLElement).getBoundingClientRect();
      const x = touch.clientX - rect.left;
      const y = touch.clientY - rect.top;
      const id = Date.now();

      setRipples(prev => [...prev, { id, x, y }]);

      // Remove ripple after animation
      setTimeout(() => {
        setRipples(prev => prev.filter(ripple => ripple.id !== id));
      }, 600);
    }

    // Haptic feedback
    if (hapticFeedback && 'vibrate' in navigator) {
      navigator.vibrate(10);
    }
  };

  const handleTouchEnd = (e: TouchEvent) => {
    if (!touchStart) return;

    const touch = e.changedTouches[0];
    const deltaX = touch.clientX - touchStart.x;
    const deltaY = touch.clientY - touchStart.y;
    const threshold = 50;

    // Determine gesture
    if (Math.abs(deltaX) > Math.abs(deltaY)) {
      // Horizontal swipe
      if (Math.abs(deltaX) > threshold) {
        if (deltaX > 0 && onSwipeRight) {
          onSwipeRight();
        } else if (deltaX < 0 && onSwipeLeft) {
          onSwipeLeft();
        }
      } else if (onTap) {
        onTap();
      }
    } else {
      // Vertical swipe
      if (Math.abs(deltaY) > threshold) {
        if (deltaY > 0 && onSwipeDown) {
          onSwipeDown();
        } else if (deltaY < 0 && onSwipeUp) {
          onSwipeUp();
        }
      } else if (onTap) {
        onTap();
      }
    }

    setTouchStart(null);
  };

  return (
    <div
      className={cn("relative overflow-hidden", className)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      style={{ touchAction: 'manipulation' }}
    >
      {children}
      
      {/* Ripple effects */}
      {ripples.map(ripple => (
        <div
          key={ripple.id}
          className="absolute pointer-events-none rounded-full bg-white/30 animate-ping"
          style={{
            left: ripple.x - 10,
            top: ripple.y - 10,
            width: 20,
            height: 20,
            animation: 'ripple 0.6s ease-out'
          }}
        />
      ))}
    </div>
  );
}

// Touch-optimized button component
interface TouchButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  className?: string;
  hapticFeedback?: boolean;
}

export function TouchButton({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  disabled = false,
  className,
  hapticFeedback = true
}: TouchButtonProps) {
  const baseClasses = `
    inline-flex items-center justify-center font-medium rounded-lg
    transition-all duration-200 active:scale-95 
    touch-manipulation select-none
    focus:outline-none focus:ring-2 focus:ring-offset-2
  `;

  const variantClasses = {
    primary: `
      bg-primary text-white 
      hover:bg-primary/90 active:bg-primary/80
      focus:ring-primary/50
    `,
    secondary: `
      bg-gray-100 text-gray-900 
      hover:bg-gray-200 active:bg-gray-300
      focus:ring-gray-500/50
    `,
    ghost: `
      bg-transparent text-gray-700 
      hover:bg-gray-100 active:bg-gray-200
      focus:ring-gray-500/50
    `
  };

  const sizeClasses = {
    sm: "min-h-[40px] min-w-[40px] px-3 text-sm",
    md: "min-h-[44px] min-w-[44px] px-4 text-base",
    lg: "min-h-[48px] min-w-[48px] px-6 text-lg"
  };

  const handleClick = () => {
    if (disabled) return;
    
    // Haptic feedback
    if (hapticFeedback && 'vibrate' in navigator) {
      navigator.vibrate(10);
    }
    
    onClick?.();
  };

  return (
    <TouchOptimized
      onTap={handleClick}
      hapticFeedback={hapticFeedback}
      rippleEffect={true}
      className={cn(
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
    >
      {children}
    </TouchOptimized>
  );
}

// Touch-optimized card with swipe gestures
interface TouchCardProps {
  children: ReactNode;
  onSwipeLeft?: () => void;
  onSwipeRight?: () => void;
  onTap?: () => void;
  className?: string;
}

export function TouchCard({
  children,
  onSwipeLeft,
  onSwipeRight,
  onTap,
  className
}: TouchCardProps) {
  return (
    <TouchOptimized
      onSwipeLeft={onSwipeLeft}
      onSwipeRight={onSwipeRight}
      onTap={onTap}
      className={cn(
        "bg-white rounded-lg border border-gray-200 p-4",
        "transition-all duration-200 active:scale-[0.98]",
        "touch-manipulation",
        className
      )}
    >
      {children}
    </TouchOptimized>
  );
}

// Touch-optimized input with better mobile UX
interface TouchInputProps {
  type?: string;
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
  onFocus?: () => void;
  onBlur?: () => void;
  className?: string;
  disabled?: boolean;
  autoFocus?: boolean;
}

export function TouchInput({
  type = "text",
  placeholder,
  value,
  onChange,
  onFocus,
  onBlur,
  className,
  disabled = false,
  autoFocus = false
}: TouchInputProps) {
  const handleFocus = () => {
    // Scroll input into view on mobile
    setTimeout(() => {
      (document.activeElement as HTMLElement)?.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });
    }, 300);
    
    onFocus?.();
  };

  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
      onFocus={handleFocus}
      onBlur={onBlur}
      disabled={disabled}
      autoFocus={autoFocus}
      className={cn(
        "w-full min-h-[44px] px-4 py-3",
        "border border-gray-300 rounded-lg",
        "text-base bg-white", // 16px prevents zoom on iOS
        "focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent",
        "transition-all duration-200",
        "touch-manipulation",
        disabled && "opacity-50 cursor-not-allowed bg-gray-100",
        className
      )}
      style={{ 
        fontSize: '16px', // Prevent zoom on iOS
        WebkitAppearance: 'none' // Remove iOS default styling
      }}
    />
  );
}