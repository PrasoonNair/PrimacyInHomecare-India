import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface MobileOptimizedProps {
  children: ReactNode;
  className?: string;
  touchTarget?: boolean;
  fullWidth?: boolean;
}

export function MobileOptimized({ 
  children, 
  className, 
  touchTarget = false,
  fullWidth = false 
}: MobileOptimizedProps) {
  return (
    <div
      className={cn(
        // Base mobile optimizations
        "relative",
        // Touch target optimization
        touchTarget && "min-h-[44px] min-w-[44px] p-2",
        // Full width on mobile
        fullWidth && "w-full",
        // Custom classes
        className
      )}
      style={{
        // Prevent zoom on input focus (iOS)
        fontSize: touchTarget ? '16px' : undefined,
        // Hardware acceleration
        transform: 'translateZ(0)',
        // Smooth scrolling
        WebkitOverflowScrolling: 'touch'
      }}
    >
      {children}
    </div>
  );
}

interface MobileCardProps {
  children: ReactNode;
  className?: string;
  padding?: 'sm' | 'md' | 'lg';
}

export function MobileCard({ children, className, padding = 'md' }: MobileCardProps) {
  const paddingClasses = {
    sm: 'p-3',
    md: 'p-4 md:p-6',
    lg: 'p-6 md:p-8'
  };

  return (
    <div
      className={cn(
        "bg-white rounded-lg border border-gray-200 shadow-sm",
        "transition-all duration-200",
        "hover:shadow-md active:scale-[0.98]",
        paddingClasses[padding],
        className
      )}
    >
      {children}
    </div>
  );
}

interface MobileButtonProps {
  children: ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  disabled?: boolean;
  className?: string;
}

export function MobileButton({
  children,
  onClick,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  disabled = false,
  className
}: MobileButtonProps) {
  const baseClasses = "inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 active:scale-95 touch-manipulation";
  
  const variantClasses = {
    primary: "bg-primary text-white hover:bg-primary/90 active:bg-primary/80",
    secondary: "bg-gray-100 text-gray-900 hover:bg-gray-200 active:bg-gray-300",
    outline: "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50 active:bg-gray-100"
  };
  
  const sizeClasses = {
    sm: "min-h-[40px] px-3 text-sm",
    md: "min-h-[44px] px-4 text-base",
    lg: "min-h-[48px] px-6 text-lg"
  };

  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={cn(
        baseClasses,
        variantClasses[variant],
        sizeClasses[size],
        fullWidth && "w-full",
        disabled && "opacity-50 cursor-not-allowed",
        className
      )}
      style={{ fontSize: '16px' }} // Prevent zoom on iOS
    >
      {children}
    </button>
  );
}

interface MobileInputProps {
  type?: string;
  placeholder?: string;
  value?: string;
  onChange?: (value: string) => void;
  className?: string;
  disabled?: boolean;
}

export function MobileInput({
  type = "text",
  placeholder,
  value,
  onChange,
  className,
  disabled = false
}: MobileInputProps) {
  return (
    <input
      type={type}
      placeholder={placeholder}
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
      disabled={disabled}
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
      style={{ fontSize: '16px' }} // Prevent zoom on iOS
    />
  );
}

// Mobile-specific grid system
interface MobileGridProps {
  children: ReactNode;
  columns?: 1 | 2 | 3;
  gap?: 'sm' | 'md' | 'lg';
  className?: string;
}

export function MobileGrid({ children, columns = 1, gap = 'md', className }: MobileGridProps) {
  const columnClasses = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
  };
  
  const gapClasses = {
    sm: 'gap-2',
    md: 'gap-4',
    lg: 'gap-6'
  };

  return (
    <div
      className={cn(
        "grid",
        columnClasses[columns],
        gapClasses[gap],
        className
      )}
    >
      {children}
    </div>
  );
}

// Mobile navigation components
interface MobileNavProps {
  children: ReactNode;
  className?: string;
}

export function MobileNav({ children, className }: MobileNavProps) {
  return (
    <nav
      className={cn(
        "fixed bottom-0 left-0 right-0 z-50",
        "bg-white border-t border-gray-200",
        "safe-bottom", // Safe area for iOS
        className
      )}
    >
      <div className="flex justify-around items-center py-2">
        {children}
      </div>
    </nav>
  );
}

interface MobileNavItemProps {
  icon: ReactNode;
  label: string;
  active?: boolean;
  onClick?: () => void;
}

export function MobileNavItem({ icon, label, active = false, onClick }: MobileNavItemProps) {
  return (
    <button
      onClick={onClick}
      className={cn(
        "flex flex-col items-center justify-center",
        "min-h-[44px] min-w-[44px] px-3 py-1",
        "text-xs font-medium transition-colors duration-200",
        "touch-manipulation",
        active ? "text-primary" : "text-gray-600 hover:text-gray-900"
      )}
    >
      <div className="mb-1">{icon}</div>
      <span>{label}</span>
    </button>
  );
}

// Loading components for mobile
export function MobileLoader() {
  return (
    <div className="flex items-center justify-center p-8">
      <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
    </div>
  );
}

// Mobile-optimized modal/sheet
interface MobileSheetProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
}

export function MobileSheet({ isOpen, onClose, title, children }: MobileSheetProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black/20 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Sheet */}
      <div className="fixed bottom-0 left-0 right-0 bg-white rounded-t-xl max-h-[90vh] overflow-hidden">
        {/* Handle */}
        <div className="flex justify-center py-3">
          <div className="w-12 h-1 bg-gray-300 rounded-full" />
        </div>
        
        {/* Header */}
        {title && (
          <div className="px-4 pb-3 border-b border-gray-200">
            <h3 className="text-lg font-semibold">{title}</h3>
          </div>
        )}
        
        {/* Content */}
        <div className="p-4 overflow-y-auto max-h-[calc(90vh-120px)]">
          {children}
        </div>
      </div>
    </div>
  );
}