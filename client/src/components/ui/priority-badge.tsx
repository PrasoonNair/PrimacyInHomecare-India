import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { AlertTriangle, Clock, Flame, Shield, Zap } from "lucide-react";

export type Priority = "critical" | "urgent" | "high" | "medium" | "standard" | "low";

interface PriorityBadgeProps {
  priority: Priority;
  size?: "sm" | "md" | "lg";
  showIcon?: boolean;
  className?: string;
}

const priorityConfig = {
  critical: {
    label: "Critical",
    color: "bg-red-600 text-white hover:bg-red-700",
    icon: Flame,
    description: "Immediate action required",
    textColor: "text-red-600",
    bgColor: "bg-red-50",
    borderColor: "border-red-200",
    pulseColor: "bg-red-400"
  },
  urgent: {
    label: "Urgent", 
    color: "bg-orange-500 text-white hover:bg-orange-600",
    icon: AlertTriangle,
    description: "High priority - action needed soon",
    textColor: "text-orange-600",
    bgColor: "bg-orange-50",
    borderColor: "border-orange-200",
    pulseColor: "bg-orange-400"
  },
  high: {
    label: "High",
    color: "bg-yellow-500 text-white hover:bg-yellow-600",
    icon: Zap,
    description: "Important task - address today",
    textColor: "text-yellow-600",
    bgColor: "bg-yellow-50",
    borderColor: "border-yellow-200",
    pulseColor: "bg-yellow-400"
  },
  medium: {
    label: "Medium",
    color: "bg-blue-500 text-white hover:bg-blue-600",
    icon: Clock,
    description: "Normal priority - complete this week",
    textColor: "text-blue-600",
    bgColor: "bg-blue-50",
    borderColor: "border-blue-200",
    pulseColor: "bg-blue-400"
  },
  standard: {
    label: "Standard",
    color: "bg-gray-500 text-white hover:bg-gray-600",
    icon: Clock,
    description: "Routine task - normal timeline",
    textColor: "text-gray-600",
    bgColor: "bg-gray-50",
    borderColor: "border-gray-200",
    pulseColor: "bg-gray-400"
  },
  low: {
    label: "Low",
    color: "bg-green-500 text-white hover:bg-green-600",
    icon: Shield,
    description: "Low priority - when time permits",
    textColor: "text-green-600",
    bgColor: "bg-green-50",
    borderColor: "border-green-200",
    pulseColor: "bg-green-400"
  }
};

const sizeConfig = {
  sm: "text-xs px-2 py-1",
  md: "text-sm px-3 py-1.5",
  lg: "text-base px-4 py-2"
};

export default function PriorityBadge({ 
  priority, 
  size = "md", 
  showIcon = true, 
  className 
}: PriorityBadgeProps) {
  const config = priorityConfig[priority];
  const Icon = config.icon;
  
  return (
    <div className="flex items-center gap-2">
      <Badge
        className={cn(
          config.color,
          sizeConfig[size],
          "font-medium transition-all duration-200 shadow-sm",
          priority === "critical" && "animate-pulse",
          className
        )}
        data-testid={`priority-badge-${priority}`}
      >
        {showIcon && <Icon className="w-3 h-3 mr-1" />}
        {config.label}
      </Badge>
    </div>
  );
}

export function PriorityCard({ 
  priority, 
  children, 
  className 
}: { 
  priority: Priority;
  children: React.ReactNode;
  className?: string;
}) {
  const config = priorityConfig[priority];
  
  return (
    <div
      className={cn(
        "rounded-lg border-l-4 p-4 relative overflow-hidden",
        config.bgColor,
        config.borderColor,
        priority === "critical" && "shadow-lg shadow-red-100",
        priority === "urgent" && "shadow-lg shadow-orange-100",
        className
      )}
      data-testid={`priority-card-${priority}`}
    >
      {priority === "critical" && (
        <div className="absolute top-0 right-0 w-2 h-full bg-gradient-to-b from-red-400 to-red-600 animate-pulse" />
      )}
      {children}
    </div>
  );
}

export function PriorityIndicator({ 
  priority, 
  size = 12 
}: { 
  priority: Priority;
  size?: number;
}) {
  const config = priorityConfig[priority];
  
  return (
    <div
      className={cn(
        "rounded-full",
        config.color.split(' ')[0], // Extract just the background color
        priority === "critical" && "animate-pulse"
      )}
      style={{ width: size, height: size }}
      title={`${config.label} Priority: ${config.description}`}
      data-testid={`priority-indicator-${priority}`}
    />
  );
}

export function getPriorityConfig(priority: Priority) {
  return priorityConfig[priority];
}

export function getPriorityValue(priority: Priority): number {
  const values = {
    critical: 6,
    urgent: 5,
    high: 4,
    medium: 3,
    standard: 2,
    low: 1
  };
  return values[priority] || 0;
}

export function sortByPriority<T extends { priority: Priority }>(items: T[]): T[] {
  return items.sort((a, b) => getPriorityValue(b.priority) - getPriorityValue(a.priority));
}