import { useState, ReactNode } from "react";
import { ModernHeader } from "@/components/ui/modern-header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import { 
  TrendingUp, 
  TrendingDown, 
  Minus,
  ArrowUpRight,
  ArrowDownRight,
  Clock,
  Users,
  Activity,
  AlertTriangle,
  CheckCircle,
  Calendar,
  BarChart3,
  Zap
} from "lucide-react";

interface ModernDashboardLayoutProps {
  children: ReactNode;
  title: string;
  subtitle?: string;
  role?: string;
  allowedRoles?: string[];
  showQuickActions?: boolean;
  quickActions?: Array<{
    label: string;
    icon?: ReactNode;
    onClick: () => void;
    variant?: "default" | "secondary" | "destructive" | "outline";
  }>;
  metrics?: Array<{
    title: string;
    value: string | number;
    change?: number;
    changeType?: "increase" | "decrease" | "neutral";
    icon: ReactNode;
    color: "blue" | "green" | "orange" | "red" | "purple";
    description?: string;
  }>;
  alerts?: Array<{
    id: string;
    type: "info" | "warning" | "error" | "success";
    title: string;
    message: string;
    action?: string;
    onAction?: () => void;
  }>;
}

const colorClasses = {
  blue: {
    bg: "bg-blue-50 dark:bg-blue-950",
    text: "text-blue-600 dark:text-blue-400",
    icon: "text-blue-600",
    border: "border-blue-200"
  },
  green: {
    bg: "bg-green-50 dark:bg-green-950", 
    text: "text-green-600 dark:text-green-400",
    icon: "text-green-600",
    border: "border-green-200"
  },
  orange: {
    bg: "bg-orange-50 dark:bg-orange-950",
    text: "text-orange-600 dark:text-orange-400", 
    icon: "text-orange-600",
    border: "border-orange-200"
  },
  red: {
    bg: "bg-red-50 dark:bg-red-950",
    text: "text-red-600 dark:text-red-400",
    icon: "text-red-600", 
    border: "border-red-200"
  },
  purple: {
    bg: "bg-purple-50 dark:bg-purple-950",
    text: "text-purple-600 dark:text-purple-400",
    icon: "text-purple-600",
    border: "border-purple-200"
  }
};

const alertIcons = {
  info: <Activity className="h-4 w-4" />,
  warning: <AlertTriangle className="h-4 w-4" />,
  error: <AlertTriangle className="h-4 w-4" />,
  success: <CheckCircle className="h-4 w-4" />
};

const alertStyles = {
  info: "border-blue-200 bg-blue-50 text-blue-800 dark:border-blue-800 dark:bg-blue-950 dark:text-blue-200",
  warning: "border-orange-200 bg-orange-50 text-orange-800 dark:border-orange-800 dark:bg-orange-950 dark:text-orange-200", 
  error: "border-red-200 bg-red-50 text-red-800 dark:border-red-800 dark:bg-red-950 dark:text-red-200",
  success: "border-green-200 bg-green-50 text-green-800 dark:border-green-800 dark:bg-green-950 dark:text-green-200"
};

export function ModernDashboardLayout({
  children,
  title,
  subtitle,
  role,
  allowedRoles,
  showQuickActions = true,
  quickActions = [],
  metrics = [],
  alerts = []
}: ModernDashboardLayoutProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const formatChange = (change: number) => {
    const absChange = Math.abs(change);
    const sign = change >= 0 ? "+" : "-";
    return `${sign}${absChange}%`;
  };

  const getChangeIcon = (changeType?: "increase" | "decrease" | "neutral") => {
    switch (changeType) {
      case "increase":
        return <ArrowUpRight className="h-3 w-3" />;
      case "decrease":
        return <ArrowDownRight className="h-3 w-3" />;
      default:
        return <Minus className="h-3 w-3" />;
    }
  };

  const getChangeColor = (changeType?: "increase" | "decrease" | "neutral") => {
    switch (changeType) {
      case "increase":
        return "text-green-600";
      case "decrease":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <ModernHeader 
        role={role}
        onMobileMenuToggle={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
        isMobileMenuOpen={isMobileMenuOpen}
      />
      
      <main className="container mx-auto px-4 py-6">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100" data-testid="page-title">
                {title}
              </h1>
              {subtitle && (
                <p className="text-gray-600 dark:text-gray-400 mt-1" data-testid="page-subtitle">
                  {subtitle}
                </p>
              )}
            </div>
            
            {/* Quick Actions */}
            {showQuickActions && quickActions.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {quickActions.map((action, index) => (
                  <Button
                    key={index}
                    variant={action.variant || "default"}
                    onClick={action.onClick}
                    className="flex items-center gap-2"
                    data-testid={`quick-action-${index}`}
                  >
                    {action.icon}
                    {action.label}
                  </Button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Alerts Section */}
        {alerts.length > 0 && (
          <div className="mb-6 space-y-3">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className={cn(
                  "flex items-start gap-3 p-4 rounded-lg border",
                  alertStyles[alert.type]
                )}
                data-testid={`alert-${alert.id}`}
              >
                <div className="flex-shrink-0 mt-0.5">
                  {alertIcons[alert.type]}
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium">{alert.title}</h4>
                  <p className="text-sm opacity-90 mt-1">{alert.message}</p>
                </div>
                {alert.action && alert.onAction && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={alert.onAction}
                    className="flex-shrink-0"
                  >
                    {alert.action}
                  </Button>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Metrics Grid */}
        {metrics.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
            {metrics.map((metric, index) => (
              <Card
                key={index}
                className="hover:shadow-lg transition-shadow duration-200"
                data-testid={`metric-card-${index}`}
              >
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                        {metric.title}
                      </p>
                      <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 mt-1">
                        {metric.value}
                      </p>
                      {metric.change !== undefined && (
                        <div className={cn(
                          "flex items-center gap-1 mt-2 text-sm",
                          getChangeColor(metric.changeType)
                        )}>
                          {getChangeIcon(metric.changeType)}
                          <span>{formatChange(metric.change)}</span>
                          <span className="text-gray-500">vs last period</span>
                        </div>
                      )}
                      {metric.description && (
                        <p className="text-xs text-gray-500 mt-2">
                          {metric.description}
                        </p>
                      )}
                    </div>
                    <div className={cn(
                      "w-12 h-12 rounded-lg flex items-center justify-center",
                      colorClasses[metric.color].bg
                    )}>
                      <div className={colorClasses[metric.color].icon}>
                        {metric.icon}
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Main Content */}
        <div className="space-y-6">
          {children}
        </div>
      </main>
    </div>
  );
}