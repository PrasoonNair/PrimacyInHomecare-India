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
  Users, 
  FileText, 
  Calendar, 
  DollarSign, 
  BarChart3, 
  Settings, 
  Bell, 
  Home,
  Zap,
  Star,
  Clock,
  Target,
  Building2,
  Shield,
  Heart,
  Briefcase,
  UserCheck,
  Activity,
  TrendingUp,
  Plus,
  Filter,
  ArrowRight
} from "lucide-react";

interface QuickAction {
  id: string;
  label: string;
  icon: React.ReactNode;
  route: string;
  category: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  userRoles: string[];
}

const quickActions: QuickAction[] = [
  // High Priority - Daily Operations
  {
    id: 'new-referral',
    label: 'New Referral',
    icon: <Plus className="w-4 h-4" />,
    route: '/referrals/new',
    category: 'Daily Operations',
    description: 'Create a new client referral',
    priority: 'high',
    userRoles: ['general_manager', 'administrator', 'implementor']
  },
  {
    id: 'today-schedule',
    label: 'Today\'s Schedule',
    icon: <Calendar className="w-4 h-4" />,
    route: '/schedule/today',
    category: 'Daily Operations',
    description: 'View today\'s appointments and visits',
    priority: 'high',
    userRoles: ['care_team_member', 'implementor', 'administrator']
  },
  {
    id: 'assessment-queue',
    label: 'Assessment Queue',
    icon: <Clock className="w-4 h-4" />,
    route: '/assessments/new',
    category: 'Daily Operations',
    description: 'Complete pending assessments',
    priority: 'high',
    userRoles: ['implementor']
  },
  {
    id: 'my-care-plan',
    label: 'My Care Plan',
    icon: <Heart className="w-4 h-4" />,
    route: '/my-care-plan',
    category: 'Care Management',
    description: 'View your personalized care plan',
    priority: 'high',
    userRoles: ['client']
  },

  // Medium Priority - Management
  {
    id: 'staff-management',
    label: 'Staff Management',
    icon: <Users className="w-4 h-4" />,
    route: '/staff-management',
    category: 'Management',
    description: 'Manage team members and assignments',
    priority: 'medium',
    userRoles: ['general_manager', 'administrator', 'hr']
  },
  {
    id: 'salary-management',
    label: 'Salary Management',
    icon: <DollarSign className="w-4 h-4" />,
    route: '/hr-dashboard',
    category: 'Management',
    description: 'Review salary recommendations and approvals',
    priority: 'medium',
    userRoles: ['general_manager', 'administrator', 'hr']
  },
  {
    id: 'care-plans',
    label: 'Care Plans',
    icon: <FileText className="w-4 h-4" />,
    route: '/care-plans',
    category: 'Care Management',
    description: 'Create and manage care plans',
    priority: 'medium',
    userRoles: ['implementor', 'care_team_member']
  },
  {
    id: 'billing-invoicing',
    label: 'Billing & Invoicing',
    icon: <Briefcase className="w-4 h-4" />,
    route: '/billing-invoicing',
    category: 'Financial',
    description: 'Manage invoices and payments',
    priority: 'medium',
    userRoles: ['finance', 'administrator', 'general_manager']
  },

  // Low Priority - Analytics & Settings
  {
    id: 'reports',
    label: 'Reports & Analytics',
    icon: <BarChart3 className="w-4 h-4" />,
    route: '/reports',
    category: 'Analytics',
    description: 'View comprehensive reports',
    priority: 'low',
    userRoles: ['general_manager', 'administrator', 'finance']
  },
  {
    id: 'quality-assurance',
    label: 'Quality Assurance',
    icon: <Shield className="w-4 h-4" />,
    route: '/quality-assurance',
    category: 'Compliance',
    description: 'Monitor service quality and compliance',
    priority: 'low',
    userRoles: ['administrator', 'general_manager']
  },
  {
    id: 'system-settings',
    label: 'System Settings',
    icon: <Settings className="w-4 h-4" />,
    route: '/system-dashboard',
    category: 'Configuration',
    description: 'Configure system preferences',
    priority: 'low',
    userRoles: ['general_manager', 'administrator']
  },
  {
    id: 'emergency-management',
    label: 'Emergency Management',
    icon: <Zap className="w-4 h-4" />,
    route: '/emergency-management',
    category: 'Emergency',
    description: 'Handle emergency situations and alerts',
    priority: 'high',
    userRoles: ['general_manager', 'administrator', 'care_team_member']
  }
];

interface UnifiedNavigationProps {
  className?: string;
}

export default function UnifiedNavigation({ className = "" }: UnifiedNavigationProps) {
  const { user } = useAuth();
  const [, navigate] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  // Filter actions based on user role and search
  const filteredActions = quickActions.filter(action => {
    const matchesRole = !user?.role || action.userRoles.includes(user.role);
    const matchesSearch = !searchQuery || 
      action.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
      action.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === "all" || action.category === selectedCategory;
    
    return matchesRole && matchesSearch && matchesCategory;
  });

  // Get unique categories for the current user
  const availableCategories = Array.from(new Set(
    quickActions
      .filter(action => !user?.role || action.userRoles.includes(user.role))
      .map(action => action.category)
  ));

  const handleActionClick = (route: string) => {
    navigate(route);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-l-red-500 bg-red-50 dark:bg-red-950/20';
      case 'medium': return 'border-l-orange-500 bg-orange-50 dark:bg-orange-950/20';
      case 'low': return 'border-l-green-500 bg-green-50 dark:bg-green-950/20';
      default: return 'border-l-gray-500 bg-gray-50 dark:bg-gray-950/20';
    }
  };

  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high': return <Badge variant="destructive" className="text-xs">Urgent</Badge>;
      case 'medium': return <Badge variant="secondary" className="text-xs">Important</Badge>;
      case 'low': return <Badge variant="outline" className="text-xs">Optional</Badge>;
      default: return null;
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Welcome Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Home className="w-5 h-5" />
            Welcome, {user?.firstName || 'User'}
          </CardTitle>
          <CardDescription>
            Quick access to your most important tasks and workflows
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                <Input
                  placeholder="Search for tasks, reports, or features..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="search-navigation"
                />
              </div>
            </div>
            <Button variant="outline" size="sm">
              <Filter className="w-4 h-4 mr-2" />
              Filter
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>
            Access your most frequently used features based on your role
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={selectedCategory} onValueChange={setSelectedCategory}>
            <TabsList className="grid w-full grid-cols-4 lg:grid-cols-6">
              <TabsTrigger value="all" className="text-xs">All</TabsTrigger>
              {availableCategories.slice(0, 5).map(category => (
                <TabsTrigger key={category} value={category} className="text-xs">
                  {category}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value={selectedCategory} className="mt-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredActions.map(action => (
                  <Card 
                    key={action.id} 
                    className={`cursor-pointer transition-all hover:shadow-md border-l-4 ${getPriorityColor(action.priority)}`}
                    onClick={() => handleActionClick(action.route)}
                    data-testid={`quick-action-${action.id}`}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-3">
                          <div className="p-2 bg-white dark:bg-gray-800 rounded-lg shadow-sm">
                            {action.icon}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-semibold text-sm">{action.label}</h4>
                            <p className="text-xs text-gray-600 dark:text-gray-400">{action.category}</p>
                          </div>
                        </div>
                        {getPriorityBadge(action.priority)}
                      </div>
                      <p className="text-sm text-gray-700 dark:text-gray-300 mb-3">
                        {action.description}
                      </p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-500">Click to open</span>
                        <ArrowRight className="w-4 h-4 text-gray-400" />
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {filteredActions.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <Search className="w-12 h-12 mx-auto mb-4 text-gray-300" />
                  <h3 className="text-lg font-medium mb-2">No actions found</h3>
                  <p className="text-sm">Try adjusting your search or category filter</p>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>

      {/* Role-Specific Dashboard Access */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Your Dashboard
          </CardTitle>
          <CardDescription>
            Access your role-specific dashboard with personalized metrics
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Button 
              className="h-auto p-4 justify-start" 
              onClick={() => navigate('/')}
              data-testid="main-dashboard-access"
            >
              <div className="flex items-center gap-3">
                <Activity className="w-5 h-5" />
                <div className="text-left">
                  <div className="font-semibold">Main Dashboard</div>
                  <div className="text-xs opacity-75">Your personalized home</div>
                </div>
              </div>
            </Button>
            
            {user?.role === 'hr' && (
              <Button 
                variant="outline" 
                className="h-auto p-4 justify-start"
                onClick={() => navigate('/hr-dashboard')}
                data-testid="hr-dashboard-access"
              >
                <div className="flex items-center gap-3">
                  <Users className="w-5 h-5" />
                  <div className="text-left">
                    <div className="font-semibold">HR Dashboard</div>
                    <div className="text-xs opacity-75">Staff & salary management</div>
                  </div>
                </div>
              </Button>
            )}
            
            {(user?.role === 'general_manager' || user?.role === 'administrator') && (
              <Button 
                variant="outline" 
                className="h-auto p-4 justify-start"
                onClick={() => navigate('/system-dashboard')}
                data-testid="system-dashboard-access"
              >
                <div className="flex items-center gap-3">
                  <Settings className="w-5 h-5" />
                  <div className="text-left">
                    <div className="font-semibold">System Dashboard</div>
                    <div className="text-xs opacity-75">System-wide management</div>
                  </div>
                </div>
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}