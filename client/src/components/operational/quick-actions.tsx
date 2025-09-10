import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  Phone, 
  FileText, 
  Navigation, 
  Camera, 
  MessageCircle, 
  AlertTriangle,
  Clipboard,
  Clock,
  MapPin,
  CheckCircle
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useState } from "react";

interface QuickAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  color: string;
  action: () => void;
  category: "emergency" | "documentation" | "communication" | "navigation";
}

export function QuickActionsWidget() {
  const { toast } = useToast();
  const [recentActions, setRecentActions] = useState<string[]>([]);

  const handleQuickAction = (actionId: string, label: string) => {
    setRecentActions(prev => [actionId, ...prev.slice(0, 4)]);
    toast({
      title: "Action Initiated",
      description: `${label} has been started`,
    });
  };

  const quickActions: QuickAction[] = [
    {
      id: "emergency",
      label: "Emergency Alert",
      icon: <AlertTriangle className="h-4 w-4" />,
      color: "bg-red-500 hover:bg-red-600 text-white",
      category: "emergency",
      action: () => {
        handleQuickAction("emergency", "Emergency Alert");
        // Trigger emergency protocol
        window.location.href = "/emergency-protocol";
      }
    },
    {
      id: "checkin",
      label: "Check In",
      icon: <MapPin className="h-4 w-4" />,
      color: "bg-green-500 hover:bg-green-600 text-white",
      category: "documentation",
      action: () => {
        handleQuickAction("checkin", "Visit Check-in");
        // Get current location and log check-in
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition((position) => {
            console.log("Checked in at:", position.coords);
            toast({
              title: "Checked In Successfully",
              description: `Location: ${position.coords.latitude.toFixed(4)}, ${position.coords.longitude.toFixed(4)}`,
            });
          });
        }
      }
    },
    {
      id: "call-support",
      label: "Call Support",
      icon: <Phone className="h-4 w-4" />,
      color: "bg-blue-500 hover:bg-blue-600 text-white",
      category: "communication",
      action: () => {
        handleQuickAction("call-support", "Support Call");
        window.location.href = "tel:+91-1800-123-4567";
      }
    },
    {
      id: "incident",
      label: "Report Incident",
      icon: <FileText className="h-4 w-4" />,
      color: "bg-orange-500 hover:bg-orange-600 text-white",
      category: "documentation",
      action: () => {
        handleQuickAction("incident", "Incident Report");
        window.location.href = "/forms/incident-report";
      }
    },
    {
      id: "navigation",
      label: "Navigate to Client",
      icon: <Navigation className="h-4 w-4" />,
      color: "bg-purple-500 hover:bg-purple-600 text-white",
      category: "navigation",
      action: () => {
        handleQuickAction("navigation", "Navigation");
        // Open navigation with next client address
        const nextClientAddress = "123 MG Road, Mumbai";
        window.open(`https://maps.google.com/?q=${encodeURIComponent(nextClientAddress)}`, "_blank");
      }
    },
    {
      id: "photo",
      label: "Take Photo",
      icon: <Camera className="h-4 w-4" />,
      color: "bg-indigo-500 hover:bg-indigo-600 text-white",
      category: "documentation",
      action: () => {
        handleQuickAction("photo", "Photo Capture");
        // Trigger camera for documentation
        const input = document.createElement("input");
        input.type = "file";
        input.accept = "image/*";
        input.capture = "environment";
        input.click();
      }
    },
    {
      id: "message",
      label: "Message Team",
      icon: <MessageCircle className="h-4 w-4" />,
      color: "bg-teal-500 hover:bg-teal-600 text-white",
      category: "communication",
      action: () => {
        handleQuickAction("message", "Team Message");
        window.location.href = "/messages";
      }
    },
    {
      id: "handover",
      label: "Shift Handover",
      icon: <Clipboard className="h-4 w-4" />,
      color: "bg-gray-500 hover:bg-gray-600 text-white",
      category: "documentation",
      action: () => {
        handleQuickAction("handover", "Shift Handover");
        window.location.href = "/shift-handover";
      }
    }
  ];

  return (
    <Card className="w-full" data-testid="card-quick-actions">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>Quick Actions</span>
          <Clock className="h-4 w-4 text-muted-foreground" />
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {quickActions.map((action) => (
            <Button
              key={action.id}
              onClick={action.action}
              className={`${action.color} flex flex-col items-center justify-center h-20 gap-2`}
              data-testid={`button-quick-${action.id}`}
            >
              {action.icon}
              <span className="text-xs text-center">{action.label}</span>
            </Button>
          ))}
        </div>
        
        {recentActions.length > 0 && (
          <div className="mt-4 pt-4 border-t">
            <p className="text-sm text-muted-foreground mb-2">Recent Actions</p>
            <div className="flex gap-2 flex-wrap">
              {recentActions.map((actionId, index) => {
                const action = quickActions.find(a => a.id === actionId);
                return action ? (
                  <div
                    key={`${actionId}-${index}`}
                    className="flex items-center gap-1 text-xs text-muted-foreground"
                  >
                    <CheckCircle className="h-3 w-3 text-green-500" />
                    <span>{action.label}</span>
                  </div>
                ) : null;
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}