import React from 'react';
import { CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Clock, User, FileText, Calendar } from 'lucide-react';
import { WidgetProps } from '../WidgetSystem';
import { useQuery } from '@tanstack/react-query';
import { formatDistanceToNow } from 'date-fns';

interface Activity {
  id: string;
  type: 'visit' | 'referral' | 'task' | 'client';
  message: string;
  timestamp: string;
  user?: string;
  icon?: 'clock' | 'user' | 'file' | 'calendar';
}

const ActivityWidget: React.FC<WidgetProps> = ({ widget }) => {
  const { data: activities } = useQuery({
    queryKey: ['/api/widgets/activities'],
    refetchInterval: 20000, // Refresh every 20 seconds
  });

  const defaultActivities: Activity[] = [
    {
      id: '1',
      type: 'visit',
      message: 'Visit completed for Client #123',
      timestamp: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
      user: 'Sunitha Nair',
      icon: 'clock'
    },
    {
      id: '2',
      type: 'referral',
      message: 'New referral received',
      timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
      user: 'System',
      icon: 'file'
    },
    {
      id: '3',
      type: 'task',
      message: 'Task assigned: Medication review',
      timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
      user: 'Admin',
      icon: 'calendar'
    },
    {
      id: '4',
      type: 'client',
      message: 'New client registered',
      timestamp: new Date(Date.now() - 1000 * 60 * 45).toISOString(),
      user: 'Priya Menon',
      icon: 'user'
    }
  ];

  const displayActivities = activities || defaultActivities;

  const getIcon = (icon?: string) => {
    switch (icon) {
      case 'clock': return <Clock className="h-4 w-4" />;
      case 'user': return <User className="h-4 w-4" />;
      case 'file': return <FileText className="h-4 w-4" />;
      case 'calendar': return <Calendar className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getActivityColor = (type: string) => {
    switch (type) {
      case 'visit': return 'text-blue-600 bg-blue-50';
      case 'referral': return 'text-green-600 bg-green-50';
      case 'task': return 'text-orange-600 bg-orange-50';
      case 'client': return 'text-purple-600 bg-purple-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-gray-600">
          Recent Activity
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {displayActivities.slice(0, widget.size === 'small' ? 3 : 5).map((activity) => (
            <div key={activity.id} className="flex items-start gap-3">
              <div className={`p-2 rounded-lg ${getActivityColor(activity.type)}`}>
                {getIcon(activity.icon)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">
                  {activity.message}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-gray-500">
                    {activity.user}
                  </span>
                  <span className="text-xs text-gray-400">•</span>
                  <span className="text-xs text-gray-500">
                    {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </>
  );
};

export default ActivityWidget;