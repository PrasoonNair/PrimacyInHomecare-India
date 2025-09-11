import { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  Bell,
  BellOff,
  Check,
  CheckCheck,
  Info,
  AlertTriangle,
  AlertCircle,
  CheckCircle,
  X,
  Volume2,
  VolumeX,
  Filter,
  Archive,
  Trash2,
  ExternalLink,
  Clock,
  Star,
  Settings,
  ChevronRight
} from "lucide-react";
import { formatDistanceToNow, format } from 'date-fns';
import { websocketService, type NotificationData } from '@/services/websocket-service';
import { useToast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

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

interface NotificationCenterProps {
  variant?: 'popover' | 'sheet';
  showBadge?: boolean;
}

export function NotificationCenter({ 
  variant = 'popover',
  showBadge = true 
}: NotificationCenterProps = {}) {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isOpen, setIsOpen] = useState(false);
  const [filter, setFilter] = useState<'all' | 'unread' | 'starred'>('all');
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [desktopNotifications, setDesktopNotifications] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const { toast } = useToast();

  // Subscribe to WebSocket notifications
  useEffect(() => {
    // Check if websocketService is available
    if (typeof websocketService !== 'undefined') {
      const unsubscribeNotification = websocketService.subscribe('notification', (data: NotificationData) => {
        const newNotification: Notification = {
          id: data.id,
          type: data.severity === 'error' ? 'critical' : data.severity === 'warning' ? 'warning' : data.severity === 'success' ? 'success' : 'info',
          title: data.title,
          message: data.message,
          timestamp: new Date(data.timestamp),
          read: data.read,
          actionUrl: data.actionUrl,
          actionLabel: 'View'
        };
        
        setNotifications(prev => [newNotification, ...prev].slice(0, 100));
        if (!data.read) {
          setUnreadCount(prev => prev + 1);
        }
        
        // Show desktop notification if enabled
        if (desktopNotifications && 'Notification' in window && Notification.permission === 'granted') {
          new Notification(data.title, {
            body: data.message,
            icon: '/icon.png',
            tag: data.id
          });
        }
      });

      const unsubscribeConnection = websocketService.subscribe('connection', (data: { connected: boolean }) => {
        setIsConnected(data.connected);
      });

      return () => {
        unsubscribeNotification();
        unsubscribeConnection();
      };
    }
  }, [desktopNotifications]);

  // Load saved preferences
  useEffect(() => {
    const savedSound = localStorage.getItem('notification_sound_enabled');
    if (savedSound !== null) {
      setSoundEnabled(savedSound === 'true');
    }

    const savedDesktop = localStorage.getItem('desktop_notifications_enabled');
    if (savedDesktop === 'true') {
      setDesktopNotifications(true);
      requestNotificationPermission();
    }

    // Load sample notifications for demo
    loadSampleNotifications();
  }, []);

  const loadSampleNotifications = () => {
    const sampleNotifications: Notification[] = [
      {
        id: '1',
        type: 'critical',
        title: 'Emergency Alert',
        message: 'Client Mrs. Sharma requires immediate medical attention',
        timestamp: new Date(Date.now() - 5 * 60000),
        read: false,
        actionUrl: '/emergency-response',
        actionLabel: 'Respond'
      },
      {
        id: '2',
        type: 'warning',
        title: 'Medication Due',
        message: "Mr. Patel's afternoon medication is due in 30 minutes",
        timestamp: new Date(Date.now() - 10 * 60000),
        read: false
      },
      {
        id: '3',
        type: 'info',
        title: 'Shift Change',
        message: 'Your shift handover is scheduled for 3:00 PM',
        timestamp: new Date(Date.now() - 30 * 60000),
        read: true
      },
      {
        id: '4',
        type: 'success',
        title: 'Task Completed',
        message: 'Care plan for Mrs. Khan has been approved',
        timestamp: new Date(Date.now() - 60 * 60000),
        read: true
      }
    ];
    
    setNotifications(sampleNotifications);
    setUnreadCount(sampleNotifications.filter(n => !n.read).length);
  };

  const requestNotificationPermission = async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      const permission = await Notification.requestPermission();
      if (permission === 'granted') {
        toast({
          title: "Desktop notifications enabled",
          description: "You'll receive desktop notifications for important events",
        });
      }
    }
  };

  const toggleSoundEnabled = (enabled: boolean) => {
    setSoundEnabled(enabled);
    localStorage.setItem('notification_sound_enabled', enabled.toString());
    localStorage.setItem('alert_sound_enabled', enabled.toString());
  };

  const toggleDesktopNotifications = async (enabled: boolean) => {
    if (enabled) {
      await requestNotificationPermission();
    }
    setDesktopNotifications(enabled);
    localStorage.setItem('desktop_notifications_enabled', enabled.toString());
  };

  const markAsRead = (id: string) => {
    setNotifications(prev => 
      prev.map(n => n.id === id ? { ...n, read: true } : n)
    );
    const notification = notifications.find(n => n.id === id);
    if (notification && !notification.read) {
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
    setUnreadCount(0);
  };

  const clearNotification = (id: string) => {
    const notification = notifications.find(n => n.id === id);
    setNotifications(prev => prev.filter(n => n.id !== id));
    if (notification && !notification.read) {
      setUnreadCount(prev => Math.max(0, prev - 1));
    }
  };

  const clearAll = () => {
    setNotifications([]);
    setUnreadCount(0);
  };

  const getSeverityIcon = (type: string) => {
    switch (type) {
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'warning':
        return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
      case 'critical':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Info className="h-4 w-4 text-blue-500" />;
    }
  };

  const getSeverityColor = (type: string) => {
    switch (type) {
      case 'success':
        return 'bg-green-50 border-green-200 hover:bg-green-100';
      case 'warning':
        return 'bg-yellow-50 border-yellow-200 hover:bg-yellow-100';
      case 'critical':
        return 'bg-red-50 border-red-200 hover:bg-red-100';
      default:
        return 'bg-blue-50 border-blue-200 hover:bg-blue-100';
    }
  };

  const filteredNotifications = notifications.filter(n => {
    if (filter === 'unread') return !n.read;
    if (filter === 'starred') return false; // Implement starred functionality if needed
    return true;
  });

  const NotificationContent = () => (
    <div className="w-full">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center space-x-2">
          <h4 className="text-lg font-semibold">Notifications</h4>
          {unreadCount > 0 && (
            <Badge variant="destructive" className="rounded-full">
              {unreadCount}
            </Badge>
          )}
        </div>
        <div className="flex items-center space-x-2">
          {isConnected ? (
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              <span className="text-xs text-green-600">Live</span>
            </div>
          ) : (
            <div className="flex items-center space-x-1">
              <div className="w-2 h-2 bg-gray-400 rounded-full" />
              <span className="text-xs text-gray-500">Offline</span>
            </div>
          )}
        </div>
      </div>

      {/* Settings */}
      <div className="flex items-center justify-between mb-4 p-2 bg-gray-50 rounded-lg">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Switch
              id="sound"
              checked={soundEnabled}
              onCheckedChange={toggleSoundEnabled}
              className="scale-90"
            />
            <Label htmlFor="sound" className="text-xs cursor-pointer">
              {soundEnabled ? <Volume2 className="h-3 w-3" /> : <VolumeX className="h-3 w-3" />}
            </Label>
          </div>
          <div className="flex items-center space-x-2">
            <Switch
              id="desktop"
              checked={desktopNotifications}
              onCheckedChange={toggleDesktopNotifications}
              className="scale-90"
            />
            <Label htmlFor="desktop" className="text-xs cursor-pointer">
              Desktop
            </Label>
          </div>
        </div>
        <div className="flex items-center space-x-1">
          <Button
            variant="ghost"
            size="sm"
            onClick={markAllAsRead}
            disabled={unreadCount === 0}
            className="h-7 px-2"
            data-testid="button-mark-all-read"
          >
            <CheckCheck className="h-3 w-3" />
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={clearAll}
            disabled={notifications.length === 0}
            className="h-7 px-2"
            data-testid="button-clear-all"
          >
            <Trash2 className="h-3 w-3" />
          </Button>
        </div>
      </div>

      {/* Filter Tabs */}
      <Tabs value={filter} onValueChange={(value) => setFilter(value as any)} className="mb-4">
        <TabsList className="grid w-full grid-cols-3 h-8">
          <TabsTrigger value="all" className="text-xs">
            All ({notifications.length})
          </TabsTrigger>
          <TabsTrigger value="unread" className="text-xs">
            Unread ({unreadCount})
          </TabsTrigger>
          <TabsTrigger value="starred" className="text-xs">
            Starred (0)
          </TabsTrigger>
        </TabsList>
      </Tabs>

      {/* Notifications List */}
      <ScrollArea className="h-[400px] pr-3">
        {filteredNotifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-32 text-gray-500">
            <BellOff className="h-8 w-8 mb-2" />
            <p className="text-sm">No notifications</p>
          </div>
        ) : (
          <div className="space-y-2">
            {filteredNotifications.map(notification => (
              <div
                key={notification.id}
                className={cn(
                  "p-3 rounded-lg border transition-all cursor-pointer",
                  getSeverityColor(notification.type),
                  !notification.read && "font-medium"
                )}
                onClick={() => markAsRead(notification.id)}
                data-testid={`notification-${notification.id}`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-2 flex-1">
                    {getSeverityIcon(notification.type)}
                    <div className="flex-1">
                      <p className="text-sm font-medium">{notification.title}</p>
                      <p className="text-xs text-gray-600 mt-1">{notification.message}</p>
                      <div className="flex items-center space-x-2 mt-2">
                        <span className="text-xs text-gray-500">
                          <Clock className="h-3 w-3 inline mr-1" />
                          {formatDistanceToNow(notification.timestamp, { addSuffix: true })}
                        </span>
                        {notification.actionUrl && (
                          <a
                            href={notification.actionUrl}
                            className="text-xs text-blue-600 hover:text-blue-800 flex items-center"
                            onClick={(e) => e.stopPropagation()}
                          >
                            {notification.actionLabel || 'View'} <ChevronRight className="h-3 w-3 ml-1" />
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="h-6 w-6 p-0"
                    onClick={(e) => {
                      e.stopPropagation();
                      clearNotification(notification.id);
                    }}
                    data-testid={`button-clear-${notification.id}`}
                  >
                    <X className="h-3 w-3" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );

  const triggerButton = (
    <Button
      variant="ghost"
      size="icon"
      className="relative hover:bg-accent/50 transition-all duration-200 rounded-xl interactive"
      data-testid="button-notifications"
    >
      <Bell className="h-5 w-5" />
      {showBadge && unreadCount > 0 && (
        <Badge
          variant="destructive"
          className="absolute -top-1 -right-1 h-5 w-5 p-0 flex items-center justify-center pulse-glow rounded-full shadow-lg"
        >
          {unreadCount > 9 ? '9+' : unreadCount}
        </Badge>
      )}
    </Button>
  );

  if (variant === 'sheet') {
    return (
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          {triggerButton}
        </SheetTrigger>
        <SheetContent className="w-[400px] sm:w-[540px]">
          <SheetHeader>
            <SheetTitle>Notification Center</SheetTitle>
            <SheetDescription>
              Stay updated with important events and alerts
            </SheetDescription>
          </SheetHeader>
          <div className="mt-6">
            <NotificationContent />
          </div>
        </SheetContent>
      </Sheet>
    );
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        {triggerButton}
      </PopoverTrigger>
      <PopoverContent 
        className="w-96 p-0 healthcare-card border-border/20 shadow-xl" 
        align="end"
        data-testid="notification-panel"
      >
        <NotificationContent />
      </PopoverContent>
    </Popover>
  );
}