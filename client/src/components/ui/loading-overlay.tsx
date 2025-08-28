import { Loader2 } from "lucide-react";

interface LoadingOverlayProps {
  message?: string;
  fullScreen?: boolean;
}

export function LoadingOverlay({ message = "Loading...", fullScreen = false }: LoadingOverlayProps) {
  const containerClass = fullScreen 
    ? "fixed inset-0 bg-white/90 dark:bg-gray-900/90 backdrop-blur-sm z-50" 
    : "absolute inset-0 bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm rounded-lg";

  return (
    <div className={`${containerClass} flex items-center justify-center`}>
      <div className="text-center space-y-4">
        <div className="relative">
          <Loader2 className="h-12 w-12 animate-spin text-primacy-blue mx-auto" />
          <div className="absolute inset-0 blur-xl bg-primacy-blue/20 animate-pulse" />
        </div>
        <p className="text-lg font-medium text-gray-700 dark:text-gray-300 animate-fade-in">
          {message}
        </p>
      </div>
    </div>
  );
}