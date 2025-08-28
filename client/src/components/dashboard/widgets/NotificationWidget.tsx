import React from 'react';
import { CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Bell, AlertTriangle, Info, CheckCircle } from 'lucide-react';
import { WidgetProps } from '../WidgetSystem';
import { useQuery } from '@tanstack/react-query';
import { cn } from '@/lib/utils';

interface Notification {
  id: string;
  type: 'alert' | 'warning' | 'info' | 'success';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
}

const NotificationWidget: React.FC<WidgetProps> = ({ widget }) => {
  const { data: notifications } = useQuery({
    queryKey: ['/api/widgets/notifications'],
    refetchInterval: 15000,
  });

  const defaultNotifications: Notification[] = [
    {
      id: '1',
      type: 'alert',
      title: 'Critical Alert',
      message: 'Client emergency button activated',
      timestamp: '2 mins ago',
      read: false
    },
    {
      id: '2',
      type: 'warning',
      title: 'Medication Reminder',
      message: 'Client #789 medication due in 30 minutes',
      timestamp: '15 mins ago',
      read: false
    },
    {
      id: '3',
      type: 'info',
      title: 'System Update',
      message: 'New features available in the dashboard',
      timestamp: '1 hour ago',
      read: true
    },
    {
      id: '4',
      type: 'success',
      title: 'Task Completed',
      message: 'All morning visits completed successfully',
      timestamp: '2 hours ago',
      read: true
    }
  ];

  const displayNotifications = notifications || defaultNotifications;

  const getIcon = (type: string) => {
    switch (type) {
      case 'alert': 
        return <AlertTriangle className="h-4 w-4 text-red-600" />;
      case 'warning': 
        return <Bell className="h-4 w-4 text-orange-600" />;
      case 'info': 
        return <Info className="h-4 w-4 text-blue-600" />;
      case 'success': 
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      default: 
        return <Bell className="h-4 w-4 text-gray-600" />;
    }
  };

  const getNotificationStyle = (type: string, read: boolean) => {
    const baseStyle = "p-3 rounded-lg transition-all hover:shadow-sm";
    if (read) return cn(baseStyle, "bg-gray-50 opacity-70");
    
    switch (type) {
      case 'alert': 
        return cn(baseStyle, "bg-red-50 border-l-4 border-red-500");
      case 'warning': 
        return cn(baseStyle, "bg-orange-50 border-l-4 border-orange-500");
      case 'info': 
        return cn(baseStyle, "bg-blue-50 border-l-4 border-blue-500");
      case 'success': 
        return cn(baseStyle, "bg-green-50 border-l-4 border-green-500");
      default: 
        return cn(baseStyle, "bg-gray-50");
    }
  };

  const maxNotifications = widget.size === 'small' ? 2 : widget.size === 'medium' ? 4 : 6;

  return (
    <>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-gray-600 flex items-center justify-between">
          <span>Notifications</span>
          {displayNotifications.filter(n => !n.read).length > 0 && (
            <span className="bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
              {displayNotifications.filter(n => !n.read).length}
            </span>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {displayNotifications.slice(0, maxNotifications).map((notification) => (
            <div 
              key={notification.id} 
              className={getNotificationStyle(notification.type, notification.read)}
            >
              <div className="flex items-start gap-2">
                {getIcon(notification.type)}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">
                    {notification.title}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    {notification.message}
                  </p>
                  <p className="text-xs text-gray-400 mt-1">
                    {notification.timestamp}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </>
  );
};

export default NotificationWidget;