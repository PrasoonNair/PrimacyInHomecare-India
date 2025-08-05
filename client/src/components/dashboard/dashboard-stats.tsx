import { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: ReactNode;
  change?: {
    value: string;
    trend: "up" | "down" | "neutral";
  };
  color?: "blue" | "green" | "purple" | "orange" | "red" | "gray";
  className?: string;
}

export function StatCard({ 
  title, 
  value, 
  icon, 
  change, 
  color = "blue",
  className 
}: StatCardProps) {
  const colorClasses = {
    blue: "border-l-blue-500 bg-blue-50 dark:bg-blue-950/20",
    green: "border-l-green-500 bg-green-50 dark:bg-green-950/20", 
    purple: "border-l-purple-500 bg-purple-50 dark:bg-purple-950/20",
    orange: "border-l-orange-500 bg-orange-50 dark:bg-orange-950/20",
    red: "border-l-red-500 bg-red-50 dark:bg-red-950/20",
    gray: "border-l-gray-500 bg-gray-50 dark:bg-gray-950/20"
  };

  const iconColorClasses = {
    blue: "text-blue-600 dark:text-blue-400",
    green: "text-green-600 dark:text-green-400",
    purple: "text-purple-600 dark:text-purple-400", 
    orange: "text-orange-600 dark:text-orange-400",
    red: "text-red-600 dark:text-red-400",
    gray: "text-gray-600 dark:text-gray-400"
  };

  const trendColorClasses = {
    up: "text-green-600 dark:text-green-400",
    down: "text-red-600 dark:text-red-400",
    neutral: "text-gray-600 dark:text-gray-400"
  };

  return (
    <Card className={cn(
      "border-l-4 shadow-material-1",
      colorClasses[color],
      className
    )}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
              {title}
            </p>
            <p className="text-2xl font-bold text-gray-900 dark:text-white mt-1">
              {value}
            </p>
            {change && (
              <p className={cn(
                "text-sm mt-1",
                trendColorClasses[change.trend]
              )}>
                {change.value}
              </p>
            )}
          </div>
          <div className={cn("text-3xl", iconColorClasses[color])}>
            {icon}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface DashboardStatsProps {
  stats: Array<Omit<StatCardProps, "className">>;
  columns?: 2 | 3 | 4 | 5;
  className?: string;
}

export default function DashboardStats({ 
  stats, 
  columns = 4, 
  className 
}: DashboardStatsProps) {
  const gridClasses = {
    2: "grid-cols-1 md:grid-cols-2",
    3: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3", 
    4: "grid-cols-1 md:grid-cols-2 lg:grid-cols-4",
    5: "grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5"
  };

  return (
    <div className={cn(
      "grid gap-6 mb-8",
      gridClasses[columns],
      className
    )}>
      {stats.map((stat, index) => (
        <StatCard key={index} {...stat} />
      ))}
    </div>
  );
}