import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

interface EnhancedCardProps extends React.HTMLAttributes<HTMLDivElement> {
  hover?: boolean;
  loading?: boolean;
  status?: 'success' | 'warning' | 'error' | 'info';
  badge?: string;
  icon?: React.ReactNode;
  trend?: { value: string; positive: boolean };
}

const statusStyles = {
  success: 'border-l-4 border-l-green-500',
  warning: 'border-l-4 border-l-yellow-500',
  error: 'border-l-4 border-l-red-500',
  info: 'border-l-4 border-l-blue-500',
};

export function EnhancedCard({ 
  hover = true,
  loading = false,
  status,
  badge,
  icon,
  trend,
  className,
  children,
  ...props 
}: EnhancedCardProps) {
  return (
    <Card
      className={cn(
        "relative overflow-hidden",
        hover && "transition-all duration-200 hover:shadow-xl hover:-translate-y-1",
        status && statusStyles[status],
        loading && "animate-pulse",
        className
      )}
      {...props}
    >
      {loading && (
        <div className="absolute inset-0 bg-gray-100 opacity-50 z-10" />
      )}
      
      {badge && (
        <div className="absolute top-3 right-3">
          <Badge variant="outline" className="text-xs">
            {badge}
          </Badge>
        </div>
      )}
      
      <div className="relative">
        {children}
        
        {trend && (
          <div className={cn(
            "absolute bottom-3 right-3 text-xs px-2 py-1 rounded-full",
            trend.positive ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
          )}>
            {trend.positive ? '↗' : '↘'} {trend.value}
          </div>
        )}
      </div>
    </Card>
  );
}

interface StatCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: React.ReactNode;
  trend?: { value: string; positive: boolean };
  color?: 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'indigo';
}

const colorStyles = {
  blue: { icon: 'bg-gradient-to-br from-blue-100 to-blue-200', border: 'border-l-blue-500' },
  green: { icon: 'bg-gradient-to-br from-green-100 to-green-200', border: 'border-l-green-500' },
  yellow: { icon: 'bg-gradient-to-br from-yellow-100 to-yellow-200', border: 'border-l-yellow-500' },
  red: { icon: 'bg-gradient-to-br from-red-100 to-red-200', border: 'border-l-red-500' },
  purple: { icon: 'bg-gradient-to-br from-purple-100 to-purple-200', border: 'border-l-purple-500' },
  indigo: { icon: 'bg-gradient-to-br from-indigo-100 to-indigo-200', border: 'border-l-indigo-500' },
};

export function StatCard({ 
  title, 
  value, 
  subtitle, 
  icon, 
  trend, 
  color = 'blue' 
}: StatCardProps) {
  const styles = colorStyles[color];
  
  return (
    <EnhancedCard className={cn("border-l-4", styles.border)} trend={trend}>
      <CardContent className="p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm font-medium text-gray-600">{title}</p>
            <p className="text-3xl font-bold text-gray-900 mb-1">{value}</p>
            {subtitle && (
              <p className="text-xs text-gray-500">{subtitle}</p>
            )}
          </div>
          {icon && (
            <div className={cn("p-3 rounded-lg shadow-inner", styles.icon)}>
              {icon}
            </div>
          )}
        </div>
      </CardContent>
    </EnhancedCard>
  );
}