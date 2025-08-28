import { AlertCircle, RefreshCw, Home } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useLocation } from "wouter";

interface ErrorMessageProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  showHomeButton?: boolean;
}

export function ErrorMessage({ 
  title = "Something went wrong", 
  message = "We encountered an error while processing your request. Please try again.",
  onRetry,
  showHomeButton = true
}: ErrorMessageProps) {
  const [, setLocation] = useLocation();

  return (
    <Card className="w-full max-w-md mx-auto shadow-lg border-red-200 bg-red-50">
      <CardContent className="p-8 text-center">
        <div className="flex justify-center mb-4">
          <div className="p-3 bg-red-100 rounded-full">
            <AlertCircle className="h-8 w-8 text-red-600" />
          </div>
        </div>
        
        <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-600 mb-6">{message}</p>
        
        <div className="flex gap-3 justify-center">
          {onRetry && (
            <Button 
              onClick={onRetry}
              className="bg-primacy-blue hover:bg-primacy-blue/90"
              data-testid="error-retry-button"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          )}
          {showHomeButton && (
            <Button 
              variant="outline"
              onClick={() => setLocation("/")}
              data-testid="error-home-button"
            >
              <Home className="w-4 h-4 mr-2" />
              Go Home
            </Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}