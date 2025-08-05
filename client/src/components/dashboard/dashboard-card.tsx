import { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface DashboardCardProps {
  title: string;
  description?: string;
  children: ReactNode;
  className?: string;
  headerAction?: ReactNode;
  variant?: "default" | "stat" | "compact";
}

export default function DashboardCard({
  title,
  description,
  children,
  className,
  headerAction,
  variant = "default"
}: DashboardCardProps) {
  const cardVariants = {
    default: "shadow-material-1 hover:shadow-material-2 transition-shadow",
    stat: "shadow-material-1 border-l-4 border-l-primary-500",
    compact: "shadow-sm"
  };

  return (
    <Card className={cn(cardVariants[variant], className)}>
      <CardHeader className={variant === "compact" ? "pb-3" : undefined}>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className={cn(
              variant === "compact" ? "text-lg" : "text-xl",
              "text-gray-900 dark:text-white"
            )}>
              {title}
            </CardTitle>
            {description && (
              <CardDescription className="text-gray-600 dark:text-gray-400">
                {description}
              </CardDescription>
            )}
          </div>
          {headerAction && (
            <div className="flex-shrink-0">
              {headerAction}
            </div>
          )}
        </div>
      </CardHeader>
      <CardContent>
        {children}
      </CardContent>
    </Card>
  );
}