import React from 'react';
import { CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { CheckCircle2, Circle, AlertCircle } from 'lucide-react';
import { WidgetProps } from '../WidgetSystem';
import { useQuery } from '@tanstack/react-query';

interface Task {
  id: string;
  title: string;
  priority: 'high' | 'medium' | 'low';
  status: 'pending' | 'in-progress' | 'completed';
  dueDate?: string;
  assignee?: string;
}

const TaskListWidget: React.FC<WidgetProps> = ({ widget }) => {
  const { data: tasks } = useQuery({
    queryKey: ['/api/widgets/tasks'],
    refetchInterval: 30000,
  });

  const defaultTasks: Task[] = [
    {
      id: '1',
      title: 'Complete morning medication rounds',
      priority: 'high',
      status: 'in-progress',
      dueDate: '10:00 AM',
      assignee: 'Care Team'
    },
    {
      id: '2',
      title: 'Review care plan for Client #456',
      priority: 'medium',
      status: 'pending',
      dueDate: '2:00 PM',
      assignee: 'Implementor'
    },
    {
      id: '3',
      title: 'Submit weekly reports',
      priority: 'medium',
      status: 'pending',
      dueDate: '5:00 PM',
      assignee: 'Admin'
    },
    {
      id: '4',
      title: 'Emergency response drill',
      priority: 'high',
      status: 'completed',
      dueDate: 'Completed',
      assignee: 'All Staff'
    }
  ];

  const displayTasks = tasks || defaultTasks;

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive';
      case 'medium': return 'secondary';
      case 'low': return 'outline';
      default: return 'outline';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': 
        return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case 'in-progress': 
        return <AlertCircle className="h-4 w-4 text-blue-600" />;
      default: 
        return <Circle className="h-4 w-4 text-gray-400" />;
    }
  };

  const maxTasks = widget.size === 'small' ? 3 : widget.size === 'medium' ? 5 : 7;

  return (
    <>
      <CardHeader className="pb-2">
        <CardTitle className="text-sm font-medium text-gray-600">
          Today's Tasks
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {displayTasks.slice(0, maxTasks).map((task) => (
            <div 
              key={task.id} 
              className="flex items-center gap-2 p-2 rounded-lg hover:bg-gray-50 transition-colors"
            >
              {getStatusIcon(task.status)}
              <div className="flex-1 min-w-0">
                <p className={`text-sm font-medium truncate ${
                  task.status === 'completed' ? 'line-through text-gray-400' : 'text-gray-900'
                }`}>
                  {task.title}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xs text-gray-500">{task.assignee}</span>
                  {task.dueDate && (
                    <>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-xs text-gray-500">{task.dueDate}</span>
                    </>
                  )}
                </div>
              </div>
              <Badge variant={getPriorityColor(task.priority)} className="text-xs">
                {task.priority}
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </>
  );
};

export default TaskListWidget;