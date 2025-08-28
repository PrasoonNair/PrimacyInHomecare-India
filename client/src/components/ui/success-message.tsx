import { CheckCircle } from "lucide-react";
import { useEffect } from "react";

interface SuccessMessageProps {
  title?: string;
  message?: string;
  autoHide?: boolean;
  onClose?: () => void;
}

export function SuccessMessage({ 
  title = "Success!", 
  message = "Operation completed successfully.",
  autoHide = true,
  onClose
}: SuccessMessageProps) {
  useEffect(() => {
    if (autoHide && onClose) {
      const timer = setTimeout(onClose, 3000);
      return () => clearTimeout(timer);
    }
  }, [autoHide, onClose]);

  return (
    <div className="fixed top-4 right-4 z-50 animate-fade-in">
      <div className="bg-green-50 border border-green-200 rounded-lg p-4 shadow-lg max-w-sm">
        <div className="flex items-start gap-3">
          <div className="p-1 bg-green-100 rounded-full">
            <CheckCircle className="h-5 w-5 text-green-600" />
          </div>
          <div className="flex-1">
            <h4 className="font-medium text-green-900">{title}</h4>
            <p className="text-sm text-green-700 mt-1">{message}</p>
          </div>
        </div>
      </div>
    </div>
  );
}