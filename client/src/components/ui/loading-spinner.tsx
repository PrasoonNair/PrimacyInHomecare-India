import { cn } from "@/lib/utils";

interface LoadingSpinnerProps {
  size?: "sm" | "md" | "lg" | "xl";
  className?: string;
  message?: string;
}

const sizeClasses = {
  sm: "h-4 w-4 border-2",
  md: "h-8 w-8 border-3",
  lg: "h-12 w-12 border-4",
  xl: "h-16 w-16 border-4"
};

export function LoadingSpinner({ size = "md", className, message }: LoadingSpinnerProps) {
  return (
    <div className="flex flex-col items-center justify-center gap-3">
      <div 
        className={cn(
          "animate-spin rounded-full border-solid border-primary-200 border-t-primary-500",
          sizeClasses[size],
          className
        )}
        role="status"
        aria-label="Loading"
        data-testid="loading-spinner"
      />
      {message && (
        <p className="text-sm text-muted-foreground font-montserrat">{message}</p>
      )}
    </div>
  );
}

export function FullPageLoader({ message = "Loading..." }: { message?: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary-50 to-secondary-50">
      <div className="bg-white p-8 rounded-lg shadow-material-2">
        <LoadingSpinner size="lg" message={message} />
      </div>
    </div>
  );
}

export function InlineLoader({ message }: { message?: string }) {
  return (
    <div className="inline-flex items-center gap-2">
      <LoadingSpinner size="sm" />
      {message && <span className="text-sm text-muted-foreground">{message}</span>}
    </div>
  );
}