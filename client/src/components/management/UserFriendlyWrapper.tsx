import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { 
  Search, 
  Home, 
  Settings, 
  User, 
  Bell, 
  HelpCircle, 
  LogOut,
  Menu,
  X,
  ChevronRight,
  Star,
  Activity,
  BarChart3,
  Shield,
  Zap
} from "lucide-react";

interface BreadcrumbItem {
  label: string;
  route?: string;
}

interface UserFriendlyWrapperProps {
  children: React.ReactNode;
  title: string;
  description?: string;
  breadcrumbs?: BreadcrumbItem[];
  actions?: React.ReactNode[];
  showSearch?: boolean;
  className?: string;
}

export default function UserFriendlyWrapper({
  children,
  title,
  description,
  breadcrumbs = [],
  actions = [],
  showSearch = true,
  className = ""
}: UserFriendlyWrapperProps) {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigationItems = [
    {
      label: 'Dashboard',
      icon: <Home className="w-4 h-4" />,
      route: '/',
      description: 'Overview and quick actions'
    },
    {
      label: 'System Overview',
      icon: <Activity className="w-4 h-4" />,
      route: '/system-dashboard',
      description: 'All management systems'
    },
    {
      label: 'Analytics',
      icon: <BarChart3 className="w-4 h-4" />,
      route: '/reports',
      description: 'Reports and insights'
    },
    {
      label: 'Quality Assurance',
      icon: <Shield className="w-4 h-4" />,
      route: '/quality-assurance',
      description: 'Service quality monitoring'
    },
    {
      label: 'Automation',
      icon: <Zap className="w-4 h-4" />,
      route: '/workflow-referrals',
      description: 'Workflow automation'
    },
    {
      label: 'Settings',
      icon: <Settings className="w-4 h-4" />,
      route: '/settings',
      description: 'System preferences'
    }
  ];

  const handleSearch = (query: string) => {
    if (query.trim()) {
      // Navigate to search results or trigger global search
      console.log('Searching for:', query);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Top Navigation Bar */}
      <header className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Left Side - Menu and Logo */}
            <div className="flex items-center gap-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className="lg:hidden"
                data-testid="mobile-menu-toggle"
              >
                {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </Button>
              
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-sm">P</span>
                </div>
                <div className="hidden sm:block">
                  <h1 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Primacy Healthcare
                  </h1>
                  <p className="text-xs text-gray-600 dark:text-gray-400">
                    Management System
                  </p>
                </div>
              </div>
            </div>

            {/* Center - Search (Desktop) */}
            {showSearch && (
              <div className="hidden md:flex flex-1 max-w-md mx-6">
                <div className="relative w-full">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search systems, features, or help..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch(searchQuery)}
                    className="pl-10 bg-gray-50 dark:bg-gray-700 border-0"
                    data-testid="global-search"
                  />
                </div>
              </div>
            )}

            {/* Right Side - User Menu */}
            <div className="flex items-center gap-3">
              <Button variant="ghost" size="sm" data-testid="notifications">
                <Bell className="w-4 h-4" />
              </Button>
              <Button variant="ghost" size="sm" data-testid="help">
                <HelpCircle className="w-4 h-4" />
              </Button>
              
              <div className="flex items-center gap-2 px-3 py-1 bg-gray-100 dark:bg-gray-700 rounded-lg">
                <div className="w-6 h-6 bg-blue-600 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-medium">
                    {user?.firstName?.[0] || 'U'}
                  </span>
                </div>
                <div className="hidden sm:block text-sm">
                  <div className="font-medium text-gray-900 dark:text-white">
                    {user?.firstName || 'User'}
                  </div>
                  <div className="text-xs text-gray-600 dark:text-gray-400 capitalize">
                    {user?.role?.replace('_', ' ') || 'User'}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar Navigation */}
        <aside className={`
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} 
          lg:translate-x-0 transition-transform duration-300 ease-in-out
          fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white dark:bg-gray-800 
          border-r border-gray-200 dark:border-gray-700 lg:block
        `}>
          <div className="h-full overflow-y-auto pt-16 lg:pt-0">
            <nav className="p-4 space-y-2">
              {navigationItems.map(item => (
                <Button
                  key={item.route}
                  variant="ghost"
                  className="w-full justify-start h-auto p-3"
                  onClick={() => {
                    navigate(item.route);
                    setSidebarOpen(false);
                  }}
                  data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <div className="flex items-center gap-3">
                    {item.icon}
                    <div className="text-left">
                      <div className="font-medium text-sm">{item.label}</div>
                      <div className="text-xs text-gray-600 dark:text-gray-400">
                        {item.description}
                      </div>
                    </div>
                  </div>
                </Button>
              ))}
            </nav>

            {/* User Actions at Bottom */}
            <div className="absolute bottom-4 left-4 right-4 space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => navigate('/profile')}
                data-testid="profile-settings"
              >
                <User className="w-4 h-4 mr-2" />
                Profile Settings
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={() => window.location.href = '/api/logout'}
                data-testid="logout"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </Button>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 lg:ml-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            {/* Page Header */}
            <div className="mb-6">
              {/* Breadcrumbs */}
              {breadcrumbs.length > 0 && (
                <nav className="mb-4">
                  <ol className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                    <li>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="p-0 h-auto font-normal"
                        onClick={() => navigate('/')}
                      >
                        Home
                      </Button>
                    </li>
                    {breadcrumbs.map((item, index) => (
                      <li key={index} className="flex items-center">
                        <ChevronRight className="w-4 h-4 mx-2" />
                        {item.route ? (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="p-0 h-auto font-normal"
                            onClick={() => navigate(item.route!)}
                          >
                            {item.label}
                          </Button>
                        ) : (
                          <span className="font-medium text-gray-900 dark:text-white">
                            {item.label}
                          </span>
                        )}
                      </li>
                    ))}
                  </ol>
                </nav>
              )}

              {/* Page Title and Actions */}
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {title}
                  </h1>
                  {description && (
                    <p className="mt-1 text-gray-600 dark:text-gray-400">
                      {description}
                    </p>
                  )}
                </div>
                
                {actions.length > 0 && (
                  <div className="flex items-center gap-2">
                    {actions}
                  </div>
                )}
              </div>
            </div>

            {/* Mobile Search */}
            {showSearch && (
              <div className="md:hidden mb-6">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleSearch(searchQuery)}
                    className="pl-10"
                    data-testid="mobile-search"
                  />
                </div>
              </div>
            )}

            {/* Page Content */}
            <div className={className}>
              {children}
            </div>
          </div>
        </main>
      </div>

      {/* Sidebar Overlay for Mobile */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}