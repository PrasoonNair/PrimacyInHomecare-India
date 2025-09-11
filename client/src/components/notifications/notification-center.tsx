import { useState, useEffect } from "react";
import { Bell, X, AlertTriangle, CheckCircle, Info, AlertCircle, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";

export interface Notification {
  id: string;
  type: "info" | "warning" | "critical" | "success";
  title: string;
  message: string;
  timestamp: Date;
  read: boolean;
  actionUrl?: string;
  actionLabel?: string;
}

const notificationIcons = {
  info: <Info className="h-4 w-4 text-primary" />,
  warning: <AlertTriangle className="h-4 w-4 text-orange-500" />,
  critical: <AlertCircle className="h-4 w-4 text-destructive" />,
  success: <CheckCircle className="h-4 w-4 text-accent" />
};

const notificationColors = {
  info: "bg-primary/10 border border-primary/20",
  warning: "bg-orange-50 border border-orange-200",
  critical: "bg-destructive/10 border border-destructive/20 pulse-glow",
  success: "bg-accent/10 border border-accent/20"
};

export function NotificationCenter() {
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: "1",
      type: "critical",
      title: "Emergency Alert",
      message: "Client Mrs. Sharma requires immediate medical attention",
      timestamp: new Date(Date.now() - 5 * 60000),
      read: false,
      actionUrl: "/emergency-response",
      actionLabel: "Respond"
    },
    {
      id: "2",
      type: "warning",
      title: "Medication Due",
      message: "Mr. Patel's afternoon medication is due in 30 minutes",
      timestamp: new Date(Date.now() - 10 * 60000),
      read: false
    },
    {
      id: "3",
      type: "info",
      title: "Shift Change",
      message: "Your shift handover is scheduled for 3:00 PM",
      timestamp: new Date(Date.now() - 30 * 60000),
      read: true
    },
    {
      id: "4",
      type: "success",
      title: "Task Completed",
      message: "Care plan for Mrs. Khan has been approved",
      timestamp: new Date(Date.now() - 60 * 60000),
      read: true
    }
  ]);

  const [open, setOpen] = useState(false);
  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
  };

  const markAllAsRead = () => {
    setNotifications(prev => 
      prev.map(n => ({ ...n, read: true }))
    );
  };

  const clearNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  // Simulate real-time notifications
  useEffect(() => {
    const interval = setInterval(() => {
      // Check for critical notifications every 30 seconds
      const random = Math.random();
      if (random > 0.95) {
        const newNotification: Notification = {
          id: Date.now().toString(),
          type: "critical",
          title: "Urgent: Fall Detected",
          message: "Automatic fall detection triggered for client",
          timestamp: new Date(),
          read: false,
          actionUrl: "/emergency",
          actionLabel: "View Details"
        };
        setNotifications(prev => [newNotification, ...prev]);
      } else if (random > 0.85) {
        const newNotification: Notification = {
          id: Date.now().toString(),
          type: "warning",
          title: "Staff Assignment",
          message: "New client visit assigned to your schedule",
          timestamp: new Date(),
          read: false
        };
        setNotifications(prev => [newNotification, ...prev]);
      }
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button 
          variant="ghost" 
          size="icon" 
          className="relative hover:bg-accent/50 transition-all duration-200 rounded-xl interactive"
          data-testid="button-notifications"
        >
          <Bell className="h-5 w-5" />
          {unreadCount > 0 && (
            <Badge 
              className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center pulse-glow rounded-full shadow-lg"
              variant="destructive"
            >
              {unreadCount > 9 ? '9+' : unreadCount}
            </Badge>
          )}
        </Button>
      </PopoverTrigger>
      <PopoverContent 
        className="w-96 p-0 healthcare-card border-border/20 shadow-xl" 
        align="end"
        data-testid="notification-panel"
      >
        <div className="flex items-center justify-between p-6 border-b border-border/20 bg-gradient-to-r from-primary/5 to-secondary/5">
          <h3 className="font-semibold text-lg">Notifications</h3>
          <div className="flex gap-2">
            {unreadCount > 0 && (
              <Button 
                variant="ghost" 
                size="sm"
                onClick={markAllAsRead}
                className="text-xs hover:bg-accent/50 rounded-lg"
                data-testid="button-mark-all-read"
              >
                Mark all read
              </Button>
            )}
          </div>
        </div>
        
        <ScrollArea className="h-[400px]">
          {notifications.length === 0 ? (
            <div className="p-8 text-center text-muted-foreground">
              No notifications
            </div>
          ) : (
            <div className="divide-y">
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={cn(
                    `notification-item ${notification.type} interactive cursor-pointer transition-all duration-200`,
                    !notification.read && "border-l-4"
                  )}
                  onClick={() => markAsRead(notification.id)}
                >
                  <div className="flex items-start gap-3">
                    <div className={cn(
                      "p-2.5 rounded-xl transition-all duration-200",
                      notificationColors[notification.type]
                    )}>
                      {notificationIcons[notification.type]}
                    </div>
                    <div className="flex-1 space-y-1">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium">
                          {notification.title}
                        </p>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-4 w-4"
                          onClick={(e) => {
                            e.stopPropagation();
                            clearNotification(notification.id);
                          }}
                          data-testid={`button-clear-${notification.id}`}
                        >
                          <X className="h-3 w-3" />
                        </Button>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {notification.message}
                      </p>
                      <div className="flex items-center justify-between pt-1">
                        <p className="text-xs text-muted-foreground">
                          {format(notification.timestamp, "MMM d, h:mm a")}
                        </p>
                        {notification.actionUrl && (
                          <Button
                            variant="link"
                            size="sm"
                            className="h-auto p-0 text-xs"
                            data-testid={`button-action-${notification.id}`}
                          >
                            {notification.actionLabel || "View"}
                            <ChevronRight className="h-3 w-3 ml-1" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </ScrollArea>
      </PopoverContent>
    </Popover>
  );
}