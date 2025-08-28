import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  children?: React.ReactNode;
}

const sizeClasses = {
  sm: "w-4 h-4",
  md: "w-6 h-6", 
  lg: "w-8 h-8",
  xl: "w-12 h-12"
};

export function LoadingSpinner({ size = "md", className, children }: LoadingSpinnerProps) {
  return (
    <div className="flex items-center justify-center gap-2">
      <Loader2 className={cn("animate-spin", sizeClasses[size], className)} />
      {children && <span className="text-sm text-gray-600 dark:text-gray-400">{children}</span>}
    </div>
  );
}

export function LoadingPage({ message = "Loading..." }: { message?: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
      <div className="text-center space-y-4">
        <LoadingSpinner size="xl" />
        <p className="text-gray-600 dark:text-gray-400 text-lg">{message}</p>
      </div>
    </div>
  );
}

export function LoadingCard({ message = "Loading..." }: { message?: string }) {
  return (
    <div className="flex items-center justify-center p-8 bg-white dark:bg-gray-800 rounded-lg border">
      <LoadingSpinner className="mr-3">
        {message}
      </LoadingSpinner>
    </div>
  );
}