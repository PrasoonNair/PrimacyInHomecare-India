import { ReactNode, forwardRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import primacyLogo from "@/assets/primacy-logo-new.jpeg";
import { 
  TrendingUp, 
  TrendingDown, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  Users,
  Activity,
  Bell,
  LogOut,
  Settings,
  HelpCircle
} from "lucide-react";

interface DashboardHeaderProps {
  title: string;
  subtitle: string;
  roleIcon: ReactNode;
  user?: {
    name?: string;
    email?: string;
    profileImage?: string;
  };
  notifications?: number;
  onLogout?: () => void;
  children?: ReactNode;
}

export function DashboardHeader({ 
  title, 
  subtitle, 
  roleIcon, 
  user, 
  notifications = 0,
  onLogout,
  children 
}: DashboardHeaderProps) {
  const handleLogout = () => {
    if (onLogout) {
      onLogout();
    } else {
      window.location.href = '/api/logout';
    }
  };

  return (
    <div className="bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-6">
          <div className="flex items-center gap-4">
            <img 
              src={primacyLogo} 
              alt="Primacy In-Home Care" 
              className="h-16 w-auto"
            />
            <div className="border-l border-gray-300 pl-4">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg flex items-center justify-center text-white">
                  {roleIcon}
                </div>
                <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
              </div>
              <p className="text-gray-600">{subtitle}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-4">
            {/* Language Selector (children) */}
            {children}
            
            {/* Notifications */}
            <Button variant="ghost" size="sm" className="relative">
              <Bell className="w-4 h-4" />
              {notifications > 0 && (
                <Badge className="absolute -top-1 -right-1 w-5 h-5 text-xs p-0 flex items-center justify-center bg-red-500">
                  {notifications > 99 ? '99+' : notifications}
                </Badge>
              )}
            </Button>
            
            {/* Settings */}
            <Button variant="ghost" size="sm">
              <Settings className="w-4 h-4" />
            </Button>
            
            {/* Help */}
            <Button variant="ghost" size="sm">
              <HelpCircle className="w-4 h-4" />
            </Button>
            
            <Separator orientation="vertical" className="h-6" />
            
            {/* User Profile */}
            <div className="flex items-center space-x-3">
              <Avatar className="w-8 h-8">
                <AvatarImage src={user?.profileImage} />
                <AvatarFallback>
                  {user?.name ? user.name.split(' ').map(n => n[0]).join('').toUpperCase() : 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="hidden md:block text-sm">
                <p className="font-medium text-gray-900">{user?.name || 'User'}</p>
                <p className="text-gray-500 text-xs">{user?.email}</p>
              </div>
            </div>
            
            {/* Logout */}
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleLogout}
              className="text-gray-600 hover:text-red-600"
            >
              <LogOut className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

interface MetricCardProps {
  title: string;
  value: string | number;
  description?: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  icon: ReactNode;
  color?: 'blue' | 'green' | 'yellow' | 'red' | 'purple' | 'indigo';
  progress?: number;
  target?: number;
  onClick?: () => void;
}

export function MetricCard({ 
  title, 
  value, 
  description, 
  trend, 
  icon, 
  color = 'blue',
  progress,
  target,
  onClick 
}: MetricCardProps) {
  const colorClasses = {
    blue: 'bg-blue-50 text-blue-600 border-blue-200',
    green: 'bg-green-50 text-green-600 border-green-200',
    yellow: 'bg-yellow-50 text-yellow-600 border-yellow-200',
    red: 'bg-red-50 text-red-600 border-red-200',
    purple: 'bg-purple-50 text-purple-600 border-purple-200',
    indigo: 'bg-indigo-50 text-indigo-600 border-indigo-200',
  };

  const progressColor = {
    blue: 'bg-blue-500',
    green: 'bg-green-500',
    yellow: 'bg-yellow-500',
    red: 'bg-red-500',
    purple: 'bg-purple-500',
    indigo: 'bg-indigo-500',
  };

  return (
    <Card 
      className={`transition-all duration-200 hover:shadow-lg cursor-pointer border-l-4 ${colorClasses[color]}`}
      onClick={onClick}
    >
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-medium text-gray-600">{title}</CardTitle>
          <div className={`p-2 rounded-lg ${colorClasses[color]}`}>
            {icon}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          <div className="flex items-baseline space-x-2">
            <span className="text-2xl font-bold text-gray-900">{value}</span>
            {trend && (
              <div className={`flex items-center text-sm ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                {trend.isPositive ? <TrendingUp className="w-4 h-4" /> : <TrendingDown className="w-4 h-4" />}
                <span className="ml-1">{Math.abs(trend.value)}%</span>
              </div>
            )}
          </div>
          
          {progress !== undefined && (
            <div className="space-y-1">
              <Progress value={progress} className="h-2" />
              <div className="flex justify-between text-xs text-gray-500">
                <span>{progress}%</span>
                {target && <span>Target: {target}%</span>}
              </div>
            </div>
          )}
          
          {description && (
            <p className="text-sm text-gray-500">{description}</p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

interface StatusIndicatorProps {
  status: 'healthy' | 'warning' | 'error' | 'pending' | 'active' | 'inactive';
  label: string;
  description?: string;
}

export function StatusIndicator({ status, label, description }: StatusIndicatorProps) {
  const statusConfig = {
    healthy: { color: 'text-green-600', bg: 'bg-green-100', icon: CheckCircle },
    warning: { color: 'text-yellow-600', bg: 'bg-yellow-100', icon: AlertTriangle },
    error: { color: 'text-red-600', bg: 'bg-red-100', icon: AlertTriangle },
    pending: { color: 'text-blue-600', bg: 'bg-blue-100', icon: Clock },
    active: { color: 'text-green-600', bg: 'bg-green-100', icon: Activity },
    inactive: { color: 'text-gray-600', bg: 'bg-gray-100', icon: Clock },
  };

  const config = statusConfig[status];
  const Icon = config.icon;

  return (
    <div className="flex items-center space-x-3">
      <div className={`p-2 rounded-full ${config.bg}`}>
        <Icon className={`w-4 h-4 ${config.color}`} />
      </div>
      <div>
        <p className={`font-medium ${config.color}`}>{label}</p>
        {description && <p className="text-sm text-gray-500">{description}</p>}
      </div>
    </div>
  );
}

interface ActionButtonProps {
  icon: ReactNode;
  label: string;
  description?: string;
  onClick: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
}

export const ActionButton = forwardRef<HTMLButtonElement, ActionButtonProps>(({ 
  icon, 
  label, 
  description, 
  onClick, 
  variant = 'primary',
  disabled = false 
}, ref) => {
  const variantClasses = {
    primary: 'bg-blue-500 hover:bg-blue-600 text-white',
    secondary: 'bg-gray-100 hover:bg-gray-200 text-gray-700',
    danger: 'bg-red-500 hover:bg-red-600 text-white',
  };

  return (
    <Button 
      ref={ref}
      onClick={onClick}
      disabled={disabled}
      className={`flex items-center space-x-3 p-4 h-auto justify-start ${variantClasses[variant]} transition-all duration-200 hover:shadow-md`}
    >
      <div className="flex-shrink-0">
        {icon}
      </div>
      <div className="text-left">
        <p className="font-medium">{label}</p>
        {description && <p className="text-sm opacity-80">{description}</p>}
      </div>
    </Button>
  );
});

ActionButton.displayName = "ActionButton";

interface QuickStatsProps {
  stats: Array<{
    label: string;
    value: string | number;
    icon: ReactNode;
    color?: string;
  }>;
}

export function QuickStats({ stats }: QuickStatsProps) {
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
      {stats.map((stat, index) => (
        <div key={index} className="bg-white rounded-lg border p-4 text-center">
          <div className={`inline-flex items-center justify-center w-8 h-8 rounded-full mb-2 ${stat.color || 'bg-blue-100 text-blue-600'}`}>
            {stat.icon}
          </div>
          <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
          <p className="text-sm text-gray-500">{stat.label}</p>
        </div>
      ))}
    </div>
  );
}