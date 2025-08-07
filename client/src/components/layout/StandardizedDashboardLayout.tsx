import React, { ReactNode } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AIInsightsEngine from "@/components/ai/AIInsightsEngine";
import { 
  Activity,
  BarChart3,
  Bell,
  Calendar,
  FileText,
  Home,
  Settings,
  Users,
  TrendingUp,
  AlertCircle,
  ChevronRight
} from 'lucide-react';

interface DashboardSection {
  id: string;
  title: string;
  icon: ReactNode;
  content: ReactNode;
  priority?: number;
}

interface QuickAction {
  id: string;
  label: string;
  icon: ReactNode;
  action: () => void;
  variant?: 'default' | 'secondary' | 'outline' | 'ghost';
  badge?: string;
}

interface StandardizedDashboardLayoutProps {
  role: string;
  userName?: string;
  title: string;
  subtitle?: string;
  quickStats?: Array<{
    label: string;
    value: string | number;
    icon: ReactNode;
    color?: string;
    trend?: {
      value: number;
      isPositive: boolean;
    };
  }>;
  quickActions?: QuickAction[];
  sections?: DashboardSection[];
  children?: ReactNode;
  showAIInsights?: boolean;
  showNotifications?: boolean;
  customHeader?: ReactNode;
}

export default function StandardizedDashboardLayout({
  role,
  userName = 'User',
  title,
  subtitle,
  quickStats = [],
  quickActions = [],
  sections = [],
  children,
  showAIInsights = true,
  showNotifications = true,
  customHeader
}: StandardizedDashboardLayoutProps) {
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 17) return 'Good afternoon';
    return 'Good evening';
  };

  const getRoleColor = (role: string) => {
    const colors: Record<string, string> = {
      general_manager: 'bg-purple-600',
      administrator: 'bg-blue-600',
      implementor: 'bg-green-600',
      care_team_member: 'bg-teal-600',
      client: 'bg-pink-600',
      family_member: 'bg-orange-600',
      hr: 'bg-indigo-600',
      finance: 'bg-yellow-600'
    };
    return colors[role] || 'bg-gray-600';
  };

  const getRoleBadge = (role: string) => {
    const labels: Record<string, string> = {
      general_manager: 'General Manager',
      administrator: 'Administrator',
      implementor: 'Implementor',
      care_team_member: 'Care Team',
      client: 'Client',
      family_member: 'Family Member',
      hr: 'HR Manager',
      finance: 'Finance'
    };
    return labels[role] || role;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {/* Standardized Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="py-6">
            {customHeader || (
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
                <div>
                  <div className="flex items-center space-x-3 mb-2">
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">
                      {title}
                    </h1>
                    <Badge className={`${getRoleColor(role)} text-white`}>
                      {getRoleBadge(role)}
                    </Badge>
                  </div>
                  <p className="text-gray-600">
                    {getGreeting()}, {userName}! {subtitle}
                  </p>
                </div>
                
                {/* Quick Actions */}
                {quickActions.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {quickActions.slice(0, 3).map((action) => (
                      <Button
                        key={action.id}
                        variant={action.variant || 'outline'}
                        size="sm"
                        onClick={action.action}
                        className="relative"
                        data-testid={`action-${action.id}`}
                      >
                        {action.icon}
                        <span className="ml-2">{action.label}</span>
                        {action.badge && (
                          <Badge className="ml-2 bg-red-500 text-white">
                            {action.badge}
                          </Badge>
                        )}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Quick Stats Bar */}
      {quickStats.length > 0 && (
        <div className="bg-white border-b">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {quickStats.map((stat, index) => (
                <div
                  key={index}
                  className="flex items-center space-x-3 p-3 rounded-lg bg-gray-50 hover:bg-gray-100 transition-colors"
                  data-testid={`stat-${stat.label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <div className={`p-2 rounded-lg ${stat.color || 'bg-blue-100 text-blue-600'}`}>
                    {stat.icon}
                  </div>
                  <div className="flex-1">
                    <p className="text-sm text-gray-600">{stat.label}</p>
                    <div className="flex items-center space-x-2">
                      <p className="text-lg font-bold text-gray-900">{stat.value}</p>
                      {stat.trend && (
                        <span className={`text-xs flex items-center ${
                          stat.trend.isPositive ? 'text-green-600' : 'text-red-600'
                        }`}>
                          <TrendingUp className={`w-3 h-3 ${!stat.trend.isPositive && 'rotate-180'}`} />
                          {Math.abs(stat.trend.value)}%
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content - Takes 2/3 width */}
          <div className="lg:col-span-2 space-y-6">
            {/* Dynamic Sections */}
            {sections.length > 0 ? (
              <Tabs defaultValue={sections[0].id} className="space-y-4">
                <TabsList className="grid w-full" style={{ gridTemplateColumns: `repeat(${Math.min(sections.length, 5)}, 1fr)` }}>
                  {sections.map((section) => (
                    <TabsTrigger key={section.id} value={section.id}>
                      <div className="flex items-center space-x-2">
                        {section.icon}
                        <span className="hidden sm:inline">{section.title}</span>
                      </div>
                    </TabsTrigger>
                  ))}
                </TabsList>
                
                {sections.map((section) => (
                  <TabsContent key={section.id} value={section.id}>
                    {section.content}
                  </TabsContent>
                ))}
              </Tabs>
            ) : (
              children
            )}
          </div>

          {/* Sidebar - Takes 1/3 width */}
          <div className="space-y-6">
            {/* AI Insights */}
            {showAIInsights && (
              <AIInsightsEngine role={role} compact={false} />
            )}

            {/* Notifications Panel */}
            {showNotifications && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center">
                      <Bell className="w-5 h-5 mr-2" />
                      Notifications
                    </div>
                    <Badge variant="secondary">3 new</Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-start space-x-3 p-3 bg-blue-50 rounded-lg">
                      <AlertCircle className="w-4 h-4 text-blue-600 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">System Update</p>
                        <p className="text-xs text-gray-600">New features available</p>
                      </div>
                    </div>
                    <div className="flex items-start space-x-3 p-3 bg-yellow-50 rounded-lg">
                      <AlertCircle className="w-4 h-4 text-yellow-600 mt-0.5" />
                      <div className="flex-1">
                        <p className="text-sm font-medium">Action Required</p>
                        <p className="text-xs text-gray-600">2 pending approvals</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Quick Links */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Links</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <Button variant="ghost" className="w-full justify-start" size="sm">
                    <Calendar className="w-4 h-4 mr-2" />
                    View Calendar
                    <ChevronRight className="w-4 h-4 ml-auto" />
                  </Button>
                  <Button variant="ghost" className="w-full justify-start" size="sm">
                    <FileText className="w-4 h-4 mr-2" />
                    Reports
                    <ChevronRight className="w-4 h-4 ml-auto" />
                  </Button>
                  <Button variant="ghost" className="w-full justify-start" size="sm">
                    <Settings className="w-4 h-4 mr-2" />
                    Settings
                    <ChevronRight className="w-4 h-4 ml-auto" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}