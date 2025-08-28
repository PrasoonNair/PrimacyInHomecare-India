import React from 'react';
import { CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Calendar, Clock } from 'lucide-react';
import { WidgetProps } from '../WidgetSystem';
import { useQuery } from '@tanstack/react-query';
import { format } from 'date-fns';

interface Event {
  id: string;
  title: string;
  time: string;
  type: 'visit' | 'meeting' | 'training' | 'other';
  location?: string;
}

const CalendarWidget: React.FC<WidgetProps> = ({ widget }) => {
  const { data: events } = useQuery({
    queryKey: ['/api/widgets/calendar'],
    refetchInterval: 60000,
  });

  const today = new Date();
  const defaultEvents: Event[] = [
    {
      id: '1',
      title: 'Morning Care Visit - Client #123',
      time: '09:00 AM',
      type: 'visit',
      location: 'Thiruvananthapuram'
    },
    {
      id: '2',
      title: 'Team Meeting',
      time: '11:00 AM',
      type: 'meeting',
      location: 'Office'
    },
    {
      id: '3',
      title: 'Afternoon Care Visit - Client #456',
      time: '02:00 PM',
      type: 'visit',
      location: 'Kochi'
    },
    {
      id: '4',
      title: 'Training: New Care Protocols',
      time: '04:00 PM',
      type: 'training',
      location: 'Online'
    }
  ];

  const displayEvents = events || defaultEvents;

  const getEventColor = (type: string) => {
    switch (type) {
      case 'visit': return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'meeting': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'training': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const maxEvents = widget.size === 'small' ? 3 : widget.size === 'medium' ? 5 : 7;

  return (
    <>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-gray-600">
            Today's Schedule
          </CardTitle>
          <div className="flex items-center gap-1 text-xs text-gray-500">
            <Calendar className="h-3 w-3" />
            {format(today, 'MMM dd, yyyy')}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {displayEvents.slice(0, maxEvents).map((event) => (
            <div 
              key={event.id} 
              className={`p-2 rounded-lg border ${getEventColor(event.type)}`}
            >
              <div className="flex items-start gap-2">
                <Clock className="h-3 w-3 mt-0.5" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {event.title}
                  </p>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-xs font-medium">{event.time}</span>
                    {event.location && (
                      <>
                        <span className="text-xs">•</span>
                        <span className="text-xs">{event.location}</span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </>
  );
};

export default CalendarWidget;