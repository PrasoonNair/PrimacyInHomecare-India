// Widget exports and configuration
import StatsWidget from './StatsWidget';
import ChartWidget from './ChartWidget';
import ActivityWidget from './ActivityWidget';
import TaskListWidget from './TaskListWidget';
import NotificationWidget from './NotificationWidget';
import CalendarWidget from './CalendarWidget';
import { WidgetConfig } from '../WidgetSystem';
import { 
  BarChart3, 
  Activity, 
  ListTodo, 
  Bell, 
  Calendar, 
  TrendingUp 
} from 'lucide-react';

export const availableWidgets: WidgetConfig[] = [
  {
    type: 'stats',
    title: 'Key Statistics',
    description: 'View important metrics at a glance',
    defaultSize: 'small',
    component: StatsWidget,
    icon: TrendingUp
  },
  {
    type: 'chart',
    title: 'Performance Chart',
    description: 'Visual representation of performance data',
    defaultSize: 'medium',
    component: ChartWidget,
    icon: BarChart3
  },
  {
    type: 'activity',
    title: 'Recent Activity',
    description: 'Track recent system activities',
    defaultSize: 'medium',
    component: ActivityWidget,
    icon: Activity
  },
  {
    type: 'tasks',
    title: 'Task List',
    description: 'View and manage your tasks',
    defaultSize: 'medium',
    component: TaskListWidget,
    icon: ListTodo
  },
  {
    type: 'notifications',
    title: 'Notifications',
    description: 'Important alerts and updates',
    defaultSize: 'small',
    component: NotificationWidget,
    icon: Bell
  },
  {
    type: 'calendar',
    title: 'Calendar Events',
    description: "Today's schedule and appointments",
    defaultSize: 'medium',
    component: CalendarWidget,
    icon: Calendar
  }
];

export {
  StatsWidget,
  ChartWidget,
  ActivityWidget,
  TaskListWidget,
  NotificationWidget,
  CalendarWidget
};