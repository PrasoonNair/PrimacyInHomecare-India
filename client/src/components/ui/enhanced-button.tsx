import React from 'react';
import { Button, ButtonProps } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface EnhancedButtonProps extends ButtonProps {
  loading?: boolean;
  icon?: React.ReactNode;
  badge?: string | number;
  tooltip?: string;
}

export function EnhancedButton({ 
  loading = false, 
  icon, 
  badge,
  tooltip,
  children, 
  className, 
  disabled,
  ...props 
}: EnhancedButtonProps) {
  return (
    <Button
      className={cn(
        "relative transition-all duration-200 hover:shadow-md active:scale-95",
        loading && "opacity-70 cursor-not-allowed",
        className
      )}
      disabled={disabled || loading}
      title={tooltip}
      {...props}
    >
      {loading && (
        <div className="absolute inset-0 flex items-center justify-center bg-inherit rounded-md">
          <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
        </div>
      )}
      
      <div className={cn("flex items-center gap-2", loading && "invisible")}>
        {icon && <span className="flex-shrink-0">{icon}</span>}
        {children}
        {badge && (
          <span className="bg-red-500 text-white text-xs rounded-full px-1.5 py-0.5 min-w-[1.25rem] h-5 flex items-center justify-center">
            {badge}
          </span>
        )}
      </div>
    </Button>
  );
}