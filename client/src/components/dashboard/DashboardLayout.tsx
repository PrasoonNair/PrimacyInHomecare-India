import { ReactNode } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { LucideIcon } from 'lucide-react';

export interface MetricCard {
  title: string;
  value: string | number;
  subtitle?: string;
  icon?: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  color?: string;
}

interface DashboardLayoutProps {
  title: string;
  subtitle?: string;
  metrics?: MetricCard[];
  isLoading?: boolean;
  error?: string;
  children?: ReactNode;
  actions?: ReactNode;
}

export function DashboardLayout({
  title,
  subtitle,
  metrics = [],
  isLoading = false,
  error,
  children,
  actions
}: DashboardLayoutProps) {
  if (error) {
    return (
      <Alert variant="destructive" className="m-4">
        <AlertDescription>{error}</AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="container mx-auto p-6 space-y-6" data-testid="dashboard-layout">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold" data-testid="dashboard-title">{title}</h1>
          {subtitle && (
            <p className="text-muted-foreground mt-1" data-testid="dashboard-subtitle">
              {subtitle}
            </p>
          )}
        </div>
        {actions && <div className="flex gap-2">{actions}</div>}
      </div>

      {/* Metrics Grid */}
      {metrics.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {metrics.map((metric, index) => (
            <Card key={index} data-testid={`metric-card-${index}`}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {metric.title}
                </CardTitle>
                {metric.icon && (
                  <metric.icon className={`h-4 w-4 ${metric.color || 'text-muted-foreground'}`} />
                )}
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <Skeleton className="h-8 w-24" />
                ) : (
                  <>
                    <div className="text-2xl font-bold" data-testid={`metric-value-${index}`}>
                      {metric.value}
                    </div>
                    {metric.subtitle && (
                      <p className="text-xs text-muted-foreground">
                        {metric.subtitle}
                      </p>
                    )}
                    {metric.trend && (
                      <p className={`text-xs ${metric.trend.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                        {metric.trend.isPositive ? '↑' : '↓'} {Math.abs(metric.trend.value)}%
                      </p>
                    )}
                  </>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Additional Content */}
      {children}
    </div>
  );
}

// Reusable Section Component
interface DashboardSectionProps {
  title: string;
  description?: string;
  children: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function DashboardSection({
  title,
  description,
  children,
  actions,
  className = ''
}: DashboardSectionProps) {
  return (
    <Card className={className}>
      <CardHeader>
        <div className="flex justify-between items-center">
          <div>
            <CardTitle>{title}</CardTitle>
            {description && (
              <p className="text-sm text-muted-foreground mt-1">
                {description}
              </p>
            )}
          </div>
          {actions}
        </div>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  );
}

// Reusable List Component
interface ListItem {
  id: string;
  title: string;
  subtitle?: string;
  badge?: {
    text: string;
    variant?: 'default' | 'secondary' | 'destructive' | 'outline';
  };
  actions?: ReactNode;
}

interface DashboardListProps {
  items: ListItem[];
  emptyMessage?: string;
  isLoading?: boolean;
}

export function DashboardList({
  items,
  emptyMessage = 'No items to display',
  isLoading = false
}: DashboardListProps) {
  if (isLoading) {
    return (
      <div className="space-y-2">
        {[1, 2, 3].map(i => (
          <Skeleton key={i} className="h-16 w-full" />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <p className="text-center text-muted-foreground py-8">
        {emptyMessage}
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {items.map(item => (
        <div
          key={item.id}
          className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50"
          data-testid={`list-item-${item.id}`}
        >
          <div className="flex-1">
            <p className="font-medium">{item.title}</p>
            {item.subtitle && (
              <p className="text-sm text-muted-foreground">{item.subtitle}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {item.badge && (
              <Badge variant={item.badge.variant || 'default'}>
                {item.badge.text}
              </Badge>
            )}
            {item.actions}
          </div>
        </div>
      ))}
    </div>
  );
}