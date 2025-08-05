import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import PriorityBadge, { PriorityCard, type Priority } from "@/components/ui/priority-badge";
import { cn } from "@/lib/utils";
import { 
  Calendar, 
  Clock, 
  User, 
  MoreHorizontal, 
  CheckCircle2,
  AlertCircle,
  PlayCircle,
  PauseCircle
} from "lucide-react";
import { useState } from "react";

interface TaskCardProps {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  status: "pending" | "in_progress" | "completed" | "overdue" | "cancelled";
  assignedTo?: string;
  dueDate?: string;
  estimatedTime?: string;
  completedAt?: string;
  tags?: string[];
  onStatusChange?: (id: string, status: string) => void;
  onPriorityChange?: (id: string, priority: Priority) => void;
  onClick?: () => void;
  className?: string;
  compact?: boolean;
}

const statusConfig = {
  pending: {
    label: "Pending",
    color: "bg-gray-100 text-gray-700 border-gray-300",
    icon: Clock,
    textColor: "text-gray-600"
  },
  in_progress: {
    label: "In Progress", 
    color: "bg-blue-100 text-blue-700 border-blue-300",
    icon: PlayCircle,
    textColor: "text-blue-600"
  },
  completed: {
    label: "Completed",
    color: "bg-green-100 text-green-700 border-green-300", 
    icon: CheckCircle2,
    textColor: "text-green-600"
  },
  overdue: {
    label: "Overdue",
    color: "bg-red-100 text-red-700 border-red-300",
    icon: AlertCircle,
    textColor: "text-red-600"
  },
  cancelled: {
    label: "Cancelled",
    color: "bg-gray-100 text-gray-600 border-gray-300",
    icon: PauseCircle,
    textColor: "text-gray-500"
  }
};

export default function TaskCard({
  id,
  title,
  description,
  priority,
  status,
  assignedTo,
  dueDate,
  estimatedTime,
  completedAt,
  tags = [],
  onStatusChange,
  onPriorityChange,
  onClick,
  className,
  compact = false
}: TaskCardProps) {
  const [isCompleted, setIsCompleted] = useState(status === "completed");
  const statusInfo = statusConfig[status];
  const StatusIcon = statusInfo.icon;

  const handleCheckboxChange = (checked: boolean) => {
    const newStatus = checked ? "completed" : "pending";
    setIsCompleted(checked);
    onStatusChange?.(id, newStatus);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isOverdue = dueDate && new Date(dueDate) < new Date() && status !== "completed";

  if (compact) {
    return (
      <div
        className={cn(
          "flex items-center gap-3 p-3 border rounded-lg hover:shadow-sm transition-all cursor-pointer",
          status === "completed" && "opacity-60 bg-gray-50",
          isOverdue && "border-red-300 bg-red-50",
          className
        )}
        onClick={onClick}
        data-testid={`task-card-compact-${id}`}
      >
        <Checkbox
          checked={isCompleted}
          onCheckedChange={handleCheckboxChange}
          className="flex-shrink-0"
          data-testid={`task-checkbox-${id}`}
        />
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <h4 className={cn(
              "font-medium text-sm truncate",
              isCompleted && "line-through text-gray-500"
            )}>
              {title}
            </h4>
            <PriorityBadge priority={priority} size="sm" showIcon={false} />
          </div>
          
          {(dueDate || assignedTo) && (
            <div className="flex items-center gap-4 text-xs text-gray-500">
              {dueDate && (
                <div className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" />
                  <span className={isOverdue ? "text-red-600 font-medium" : ""}>
                    {formatDate(dueDate)}
                  </span>
                </div>
              )}
              {assignedTo && (
                <div className="flex items-center gap-1">
                  <User className="w-3 h-3" />
                  <span>{assignedTo}</span>
                </div>
              )}
            </div>
          )}
        </div>

        <Badge variant="outline" className={statusInfo.color}>
          <StatusIcon className="w-3 h-3 mr-1" />
          {statusInfo.label}
        </Badge>
      </div>
    );
  }

  return (
    <PriorityCard priority={priority} className={className}>
      <Card className="border-0 shadow-none bg-transparent">
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3 flex-1">
              <Checkbox
                checked={isCompleted}
                onCheckedChange={handleCheckboxChange}
                className="mt-1 flex-shrink-0"
                data-testid={`task-checkbox-${id}`}
              />
              
              <div className="flex-1 min-w-0">
                <h3 className={cn(
                  "font-semibold text-gray-900 mb-1",
                  isCompleted && "line-through text-gray-500"
                )}>
                  {title}
                </h3>
                {description && (
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {description}
                  </p>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-2">
              <PriorityBadge priority={priority} size="sm" />
              <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                <MoreHorizontal className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="pt-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4 text-sm text-gray-500">
              {dueDate && (
                <div className="flex items-center gap-1">
                  <Calendar className="w-4 h-4" />
                  <span className={isOverdue ? "text-red-600 font-medium" : ""}>
                    Due {formatDate(dueDate)}
                  </span>
                </div>
              )}
              
              {estimatedTime && (
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  <span>{estimatedTime}</span>
                </div>
              )}
              
              {assignedTo && (
                <div className="flex items-center gap-1">
                  <User className="w-4 h-4" />
                  <span>{assignedTo}</span>
                </div>
              )}
            </div>

            <Badge variant="outline" className={statusInfo.color}>
              <StatusIcon className="w-3 h-3 mr-1" />
              {statusInfo.label}
            </Badge>
          </div>

          {tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-3">
              {tags.map((tag) => (
                <Badge 
                  key={tag} 
                  variant="secondary" 
                  className="text-xs bg-gray-100 text-gray-700"
                >
                  {tag}
                </Badge>
              ))}
            </div>
          )}

          {completedAt && status === "completed" && (
            <div className="mt-3 text-xs text-green-600 flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" />
              Completed {formatDate(completedAt)}
            </div>
          )}
        </CardContent>
      </Card>
    </PriorityCard>
  );
}