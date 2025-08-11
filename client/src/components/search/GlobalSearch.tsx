import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Search, Command, FileText, Users, Calendar, Settings, BarChart3, Package, MessageSquare, Zap, Brain, Shield, Bell, FolderOpen, Clock, TrendingUp, MapPin, Activity, AlertTriangle, Globe } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/hooks/useAuth';

interface SearchItem {
  id: string;
  title: string;
  description: string;
  category: string;
  icon: React.ReactNode;
  route: string;
  keywords: string[];
  roles: string[];
  priority: number;
}

interface GlobalSearchProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigate: (route: string) => void;
}

const GlobalSearch: React.FC<GlobalSearchProps> = ({ isOpen, onClose, onNavigate }) => {
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [popularSearches] = useState<string[]>([
    'client management', 'assessments', 'care packages', 'calendar', 
    'visit documentation', 'notifications', 'analytics', 'settings',
    'workflows', 'staff management', 'quality assurance', 'referrals',
    'care plans', 'shifts', 'tasks', 'training', 'finance', 'compliance'
  ]);
  const { user } = useAuth();

  // Load recent searches from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('search-recent');
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved));
      } catch (e) {
        console.warn('Failed to parse recent searches');
      }
    }
  }, []);

  // Save search to recent searches
  const saveRecentSearch = useCallback((searchTerm: string) => {
    if (!searchTerm.trim() || searchTerm.length < 2) return;
    
    setRecentSearches(prev => {
      const filtered = prev.filter(term => term !== searchTerm);
      const updated = [searchTerm, ...filtered].slice(0, 5);
      localStorage.setItem('search-recent', JSON.stringify(updated));
      return updated;
    });
  }, []);

  // Comprehensive search items based on application functionality
  const searchItems: SearchItem[] = useMemo(() => [
    // Dashboard & Overview
    {
      id: 'dashboard',
      title: 'Dashboard',
      description: 'Main dashboard with key metrics and overview',
      category: 'Navigation',
      icon: <BarChart3 className="w-4 h-4" />,
      route: '/',
      keywords: ['dashboard', 'home', 'overview', 'metrics', 'stats'],
      roles: ['general_manager', 'administrator', 'implementor', 'care_team_member', 'client', 'hr', 'finance', 'family_member'],
      priority: 10
    },

    // Client Management (Referrals)
    {
      id: 'clients',
      title: 'Client Management',
      description: 'Manage client referrals, assessments, and care plans',
      category: 'Client Care',
      icon: <Users className="w-4 h-4" />,
      route: '/referrals',
      keywords: ['clients', 'patients', 'residents', 'people', 'profiles', 'manage', 'referrals'],
      roles: ['general_manager', 'administrator', 'implementor', 'care_team_member'],
      priority: 9
    },

    // Care Packages
    {
      id: 'care-packages',
      title: 'Care Package Selection',
      description: 'Browse and select appropriate care packages',
      category: 'Care Services',
      icon: <Package className="w-4 h-4" />,
      route: '/care-package-selection',
      keywords: ['care packages', 'packages', 'services', 'plans', 'selection', 'pricing'],
      roles: ['implementor', 'administrator', 'general_manager'],
      priority: 8
    },

    // Assessments
    {
      id: 'assessments',
      title: 'Assessments',
      description: 'Conduct and manage client assessments',
      category: 'Clinical',
      icon: <FileText className="w-4 h-4" />,
      route: '/assessments/new',
      keywords: ['assessment', 'evaluation', 'clinical', 'adl', 'iadl', 'health'],
      roles: ['implementor', 'care_team_member', 'administrator'],
      priority: 8
    },

    // Calendar & Scheduling
    {
      id: 'calendar',
      title: 'Calendar & Scheduling',
      description: 'View and manage visit schedules',
      category: 'Scheduling',
      icon: <Calendar className="w-4 h-4" />,
      route: '/shift-calendar',
      keywords: ['calendar', 'schedule', 'appointments', 'visits', 'time', 'booking'],
      roles: ['general_manager', 'administrator', 'implementor', 'care_team_member'],
      priority: 7
    },

    // Visit Documentation
    {
      id: 'visits',
      title: 'Visit Documentation',
      description: 'Document client visits and progress notes',
      category: 'Clinical',
      icon: <FileText className="w-4 h-4" />,
      route: '/schedule/today',
      keywords: ['visits', 'documentation', 'notes', 'progress', 'clinical notes', 'visit notes'],
      roles: ['care_team_member', 'implementor', 'administrator'],
      priority: 7
    },

    // Emotion Tracking
    {
      id: 'emotions',
      title: 'Emotion Tracking',
      description: 'Monitor client mental wellness and mood trends',
      category: 'Wellness',
      icon: <Brain className="w-4 h-4" />,
      route: '/emotion-tracking',
      keywords: ['emotions', 'mood', 'mental health', 'wellness', 'feelings', 'tracking', 'sentiment'],
      roles: ['client', 'care_team_member', 'implementor', 'family_member'],
      priority: 6
    },

    // AI Insights
    {
      id: 'ai-insights',
      title: 'AI Insights',
      description: 'View AI-powered analytics and recommendations',
      category: 'Analytics',
      icon: <Brain className="w-4 h-4" />,
      route: '/analytics',
      keywords: ['ai', 'artificial intelligence', 'insights', 'recommendations', 'analytics', 'smart', 'automation'],
      roles: ['general_manager', 'administrator'],
      priority: 6
    },

    // Workflow Management
    {
      id: 'workflows',
      title: 'Workflow Management',
      description: 'Manage automated workflows and processes',
      category: 'Operations',
      icon: <Zap className="w-4 h-4" />,
      route: '/workflow-referrals',
      keywords: ['workflow', 'automation', 'processes', 'tasks', 'operations', 'sla', 'productivity'],
      roles: ['general_manager', 'administrator', 'implementor'],
      priority: 6
    },

    // Staff Management
    {
      id: 'staff',
      title: 'Staff Management',
      description: 'Manage team members and their assignments',
      category: 'HR',
      icon: <Users className="w-4 h-4" />,
      route: '/staff-management',
      keywords: ['staff', 'team', 'employees', 'hr', 'human resources', 'management', 'roles', 'permissions'],
      roles: ['general_manager', 'administrator', 'hr'],
      priority: 5
    },

    // Quality Assurance
    {
      id: 'qa',
      title: 'Quality Assurance',
      description: 'Monitor service quality and compliance',
      category: 'Quality',
      icon: <Shield className="w-4 h-4" />,
      route: '/quality-assurance',
      keywords: ['quality', 'assurance', 'compliance', 'monitoring', 'standards', 'feedback', 'nps'],
      roles: ['general_manager', 'administrator'],
      priority: 5
    },

    // Notifications
    {
      id: 'notifications',
      title: 'Notification Center',
      description: 'Manage alerts and communication preferences',
      category: 'Communication',
      icon: <Bell className="w-4 h-4" />,
      route: '/notifications',
      keywords: ['notifications', 'alerts', 'messages', 'communication', 'preferences', 'email', 'sms'],
      roles: ['general_manager', 'administrator', 'implementor', 'care_team_member', 'client', 'hr', 'finance'],
      priority: 4
    },

    // Document Management
    {
      id: 'documents',
      title: 'Document Management',
      description: 'Access and manage documents and files',
      category: 'Documents',
      icon: <FolderOpen className="w-4 h-4" />,
      route: '/documents',
      keywords: ['documents', 'files', 'management', 'storage', 'repository', 'clinical', 'training'],
      roles: ['general_manager', 'administrator', 'implementor', 'care_team_member', 'hr'],
      priority: 4
    },

    // Performance Analytics
    {
      id: 'analytics',
      title: 'Performance Analytics',
      description: 'View detailed performance metrics and reports',
      category: 'Analytics',
      icon: <BarChart3 className="w-4 h-4" />,
      route: '/analytics',
      keywords: ['analytics', 'performance', 'metrics', 'reports', 'statistics', 'kpi', 'trends', 'revenue'],
      roles: ['general_manager', 'administrator'],
      priority: 4
    },

    // Referral Management
    {
      id: 'referrals',
      title: 'Referral Management',
      description: 'Manage client referrals and assignments',
      category: 'Operations',
      icon: <FileText className="w-4 h-4" />,
      route: '/referrals',
      keywords: ['referrals', 'assignments', 'allocation', 'matching', 'automation', 'workflow'],
      roles: ['general_manager', 'administrator', 'implementor'],
      priority: 7
    },

    // Care Planning
    {
      id: 'care-plans',
      title: 'Care Planning',
      description: 'Create and manage client care plans',
      category: 'Clinical',
      icon: <FileText className="w-4 h-4" />,
      route: '/care-plans',
      keywords: ['care plans', 'planning', 'treatment', 'goals', 'objectives', 'clinical'],
      roles: ['implementor', 'care_team_member', 'administrator'],
      priority: 8
    },

    // Shift Management
    {
      id: 'shifts',
      title: 'Shift Management',
      description: 'Manage work schedules and shift assignments',
      category: 'Scheduling',
      icon: <Calendar className="w-4 h-4" />,
      route: '/shift-management',
      keywords: ['shifts', 'schedules', 'roster', 'assignments', 'availability', 'coverage'],
      roles: ['general_manager', 'administrator', 'care_team_member'],
      priority: 6
    },

    // Task Management
    {
      id: 'tasks',
      title: 'Task Management',
      description: 'Track and manage daily tasks and assignments',
      category: 'Operations',
      icon: <FileText className="w-4 h-4" />,
      route: '/task-management',
      keywords: ['tasks', 'assignments', 'todos', 'tracking', 'deadlines', 'priorities'],
      roles: ['general_manager', 'administrator', 'implementor', 'care_team_member'],
      priority: 5
    },

    // Training & Development
    {
      id: 'training',
      title: 'Training & Development',
      description: 'Access training materials and development programs',
      category: 'Learning',
      icon: <FileText className="w-4 h-4" />,
      route: '/document-management',
      keywords: ['training', 'development', 'learning', 'courses', 'certification', 'skills'],
      roles: ['general_manager', 'administrator', 'implementor', 'care_team_member', 'hr'],
      priority: 4
    },

    // Financial Management
    {
      id: 'finance',
      title: 'Financial Management',
      description: 'Manage invoices, payments, and financial reports',
      category: 'Finance',
      icon: <BarChart3 className="w-4 h-4" />,
      route: '/billing-invoicing',
      keywords: ['finance', 'invoices', 'payments', 'billing', 'revenue', 'financial', 'accounting'],
      roles: ['general_manager', 'administrator', 'finance'],
      priority: 4
    },

    // Compliance Monitoring
    {
      id: 'compliance',
      title: 'Compliance Monitoring',
      description: 'Monitor regulatory compliance and standards',
      category: 'Compliance',
      icon: <Shield className="w-4 h-4" />,
      route: '/compliance-qa',
      keywords: ['compliance', 'regulatory', 'standards', 'audit', 'monitoring', 'requirements'],
      roles: ['general_manager', 'administrator'],
      priority: 5
    },

    // Client Feedback
    {
      id: 'feedback',
      title: 'Client Feedback',
      description: 'Collect and analyze client feedback',
      category: 'Quality',
      icon: <MessageSquare className="w-4 h-4" />,
      route: '/quality-assurance',
      keywords: ['feedback', 'reviews', 'satisfaction', 'surveys', 'client input', 'nps'],
      roles: ['general_manager', 'administrator', 'implementor'],
      priority: 5
    },

    // Resource Forecasting
    {
      id: 'forecasting',
      title: 'Resource Forecasting',
      description: 'Forecast staffing and resource requirements',
      category: 'Planning',
      icon: <BarChart3 className="w-4 h-4" />,
      route: '/reports',
      keywords: ['forecasting', 'planning', 'resources', 'staffing', 'capacity', 'prediction'],
      roles: ['general_manager', 'administrator'],
      priority: 5
    },

    // Emergency Protocols
    {
      id: 'emergency',
      title: 'Emergency Protocols',
      description: 'Access emergency procedures and contacts',
      category: 'Safety',
      icon: <AlertTriangle className="w-4 h-4" />,
      route: '/emergency-management',
      keywords: ['emergency', 'protocols', 'procedures', 'safety', 'contacts', 'escalation'],
      roles: ['general_manager', 'administrator', 'implementor', 'care_team_member'],
      priority: 8
    },

    // District Management
    {
      id: 'districts',
      title: 'District Management',
      description: 'Manage multiple districts and locations',
      category: 'Geography',
      icon: <MapPin className="w-4 h-4" />,
      route: '/staff-management',
      keywords: ['districts', 'locations', 'geography', 'regions', 'coverage', 'areas'],
      roles: ['general_manager'],
      priority: 6
    },

    // Language Settings
    {
      id: 'language',
      title: 'Language Settings',
      description: 'Configure language preferences and translations',
      category: 'Localization',
      icon: <Globe className="w-4 h-4" />,
      route: '/settings',
      keywords: ['language', 'translation', 'localization', 'hindi', 'malayalam', 'english'],
      roles: ['general_manager', 'administrator', 'implementor', 'care_team_member', 'client', 'hr', 'finance', 'family_member'],
      priority: 3
    },

    // System Health
    {
      id: 'system-health',
      title: 'System Health',
      description: 'Monitor system performance and health',
      category: 'System',
      icon: <Activity className="w-4 h-4" />,
      route: '/system-dashboard',
      keywords: ['system', 'health', 'performance', 'monitoring', 'status', 'uptime'],
      roles: ['general_manager', 'administrator'],
      priority: 4
    },

    // Settings
    {
      id: 'settings',
      title: 'Settings',
      description: 'Configure system preferences and account settings',
      category: 'System',
      icon: <Settings className="w-4 h-4" />,
      route: '/settings',
      keywords: ['settings', 'preferences', 'configuration', 'account', 'profile'],
      roles: ['general_manager', 'administrator', 'implementor', 'care_team_member', 'client', 'hr', 'finance', 'family_member'],
      priority: 3
    }
  ], []);

  // Generate predictive suggestions
  const predictiveSuggestions = useMemo(() => {
    if (!query.trim()) {
      return {
        recent: recentSearches.slice(0, 3),
        popular: popularSearches.slice(0, 4),
        autocomplete: []
      };
    }

    const lowerQuery = query.toLowerCase();
    
    // Autocomplete from search items
    const autocomplete = searchItems
      .filter(item => user && item.roles.includes(user.role))
      .map(item => [
        item.title,
        ...item.keywords,
        ...item.description.split(' ').slice(0, 3)
      ])
      .flat()
      .filter((term): term is string => typeof term === 'string')
      .filter(term => term.toLowerCase().includes(lowerQuery) && term.toLowerCase() !== lowerQuery)
      .slice(0, 6);

    // Remove duplicates and sort by relevance
    const uniqueAutocomplete = Array.from(new Set(autocomplete))
      .sort((a, b) => {
        const aStarts = a.toLowerCase().startsWith(lowerQuery);
        const bStarts = b.toLowerCase().startsWith(lowerQuery);
        if (aStarts && !bStarts) return -1;
        if (!aStarts && bStarts) return 1;
        return a.length - b.length;
      })
      .slice(0, 4);

    return {
      recent: recentSearches.filter(term => 
        term.toLowerCase().includes(lowerQuery)
      ).slice(0, 2),
      popular: popularSearches.filter(term => 
        term.toLowerCase().includes(lowerQuery)
      ).slice(0, 2),
      autocomplete: uniqueAutocomplete
    };
  }, [query, recentSearches, popularSearches, searchItems, user]);



  // Filter items based on user role and search query
  const filteredItems = useMemo(() => {
    if (!user) return [];

    let items = searchItems.filter(item => 
      item.roles.includes(user.role)
    );

    if (query.trim()) {
      const lowerQuery = query.toLowerCase();
      items = items.filter(item =>
        item.title.toLowerCase().includes(lowerQuery) ||
        item.description.toLowerCase().includes(lowerQuery) ||
        item.keywords.some(keyword => keyword.toLowerCase().includes(lowerQuery)) ||
        item.category.toLowerCase().includes(lowerQuery)
      );
    }

    return items.sort((a, b) => {
      if (query.trim()) {
        // Prioritize exact matches in title
        const aExactTitle = a.title.toLowerCase().includes(query.toLowerCase());
        const bExactTitle = b.title.toLowerCase().includes(query.toLowerCase());
        if (aExactTitle && !bExactTitle) return -1;
        if (!aExactTitle && bExactTitle) return 1;
      }
      return b.priority - a.priority;
    });
  }, [searchItems, user, query]);

  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          setSelectedIndex(prev => (prev + 1) % filteredItems.length);
          break;
        case 'ArrowUp':
          e.preventDefault();
          setSelectedIndex(prev => (prev - 1 + filteredItems.length) % filteredItems.length);
          break;
        case 'Enter':
          e.preventDefault();
          if (filteredItems[selectedIndex]) {
            handleSelect(filteredItems[selectedIndex]);
          }
          break;
        case 'Escape':
          e.preventDefault();
          onClose();
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, filteredItems, selectedIndex, onClose]);

  // Reset selection when query changes
  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  // Reset when dialog opens
  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setShowSuggestions(false);
    }
  }, [isOpen]);

  // Show suggestions when input is focused or query is empty
  useEffect(() => {
    setShowSuggestions(query.trim().length === 0 || query.trim().length >= 1);
  }, [query]);

  const handleSelect = (item: SearchItem) => {
    // Verify user authentication and role permissions before navigation
    if (!user) {
      console.warn('User not authenticated - redirecting to login');
      onNavigate('/login');
      onClose();
      return;
    }

    if (!item.roles.includes(user.role)) {
      console.warn(`Access denied: User role '${user.role}' not authorized for '${item.title}'`);
      // Could show a toast notification here in the future
      return;
    }

    console.log(`Authenticated access granted: ${user.role} accessing ${item.title}`);
    saveRecentSearch(query.trim() || item.title);
    onNavigate(item.route);
    onClose();
  };

  const handleSuggestionSelect = (suggestion: string) => {
    setQuery(suggestion);
    setShowSuggestions(false);
    saveRecentSearch(suggestion);
  };

  const getCategoryColor = (category: string) => {
    const colors: Record<string, string> = {
      'Navigation': 'bg-blue-100 text-blue-700',
      'Client Care': 'bg-green-100 text-green-700',
      'Care Services': 'bg-purple-100 text-purple-700',
      'Clinical': 'bg-red-100 text-red-700',
      'Scheduling': 'bg-yellow-100 text-yellow-700',
      'Wellness': 'bg-pink-100 text-pink-700',
      'Analytics': 'bg-indigo-100 text-indigo-700',
      'Operations': 'bg-orange-100 text-orange-700',
      'HR': 'bg-teal-100 text-teal-700',
      'Quality': 'bg-emerald-100 text-emerald-700',
      'Communication': 'bg-cyan-100 text-cyan-700',
      'Documents': 'bg-amber-100 text-amber-700',
      'System': 'bg-gray-100 text-gray-700'
    };
    return colors[category] || 'bg-gray-100 text-gray-700';
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[600px] p-0">
        <DialogHeader className="p-4 pb-0">
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Command className="w-5 h-5" />
              Search Functionality
            </div>
            {user && (
              <div className="flex items-center gap-2 text-sm">
                <Shield className="w-4 h-4 text-green-600" />
                <span className="text-gray-600">Authenticated Access</span>
              </div>
            )}
          </DialogTitle>
        </DialogHeader>

        <div className="p-4">
          <div className="relative mb-4">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search for features, pages, or actions..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onFocus={() => setShowSuggestions(true)}
              className="pl-10"
              autoFocus
              data-testid="input-global-search"
            />
          </div>

          <div className="max-h-96 overflow-y-auto">
            {/* Predictive Suggestions */}
            {showSuggestions && query.trim().length < 2 && (
              <div className="space-y-4 mb-4">
                {/* Recent Searches */}
                {predictiveSuggestions.recent.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                      <Clock className="w-4 h-4" />
                      Recent Searches
                    </h4>
                    <div className="space-y-1">
                      {predictiveSuggestions.recent.map((term, index) => (
                        <div
                          key={`recent-${index}`}
                          className="p-2 rounded-md hover:bg-gray-50 cursor-pointer text-sm text-gray-600"
                          onClick={() => handleSuggestionSelect(term)}
                          data-testid={`recent-search-${index}`}
                        >
                          {term}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Popular Searches */}
                <div>
                  <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    Popular Searches
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {predictiveSuggestions.popular.map((term, index) => (
                      <Badge
                        key={`popular-${index}`}
                        variant="secondary"
                        className="cursor-pointer hover:bg-blue-100 hover:text-blue-700"
                        onClick={() => handleSuggestionSelect(term)}
                        data-testid={`popular-search-${index}`}
                      >
                        {term}
                      </Badge>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Autocomplete Suggestions */}
            {query.trim().length >= 1 && predictiveSuggestions.autocomplete.length > 0 && (
              <div className="mb-4">
                <h4 className="text-sm font-medium text-gray-700 mb-2">Suggestions</h4>
                <div className="space-y-1">
                  {predictiveSuggestions.autocomplete.map((suggestion, index) => (
                    <div
                      key={`autocomplete-${index}`}
                      className="p-2 rounded-md hover:bg-gray-50 cursor-pointer text-sm text-gray-600 flex items-center gap-2"
                      onClick={() => handleSuggestionSelect(suggestion)}
                      data-testid={`autocomplete-${index}`}
                    >
                      <Search className="w-3 h-3 text-gray-400" />
                      <span>
                        <span className="font-medium">{suggestion.slice(0, query.length)}</span>
                        {suggestion.slice(query.length)}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Search Results */}
            {filteredItems.length === 0 && query.trim().length >= 2 ? (
              <div className="text-center py-8 text-gray-500">
                <Search className="w-8 h-8 mx-auto mb-2 text-gray-300" />
                <p>No matching functionality found.</p>
                <p className="text-xs mt-1">Try searching for "client", "assessment", or "calendar"</p>
              </div>
            ) : filteredItems.length > 0 ? (
              <div>
                <h4 className="text-sm font-medium text-gray-700 mb-2">Results</h4>
                <div className="space-y-1">
                  {filteredItems.map((item, index) => (
                    <div
                      key={item.id}
                      className={`p-3 rounded-lg cursor-pointer transition-all ${
                        index === selectedIndex
                          ? 'bg-blue-50 border border-blue-200'
                          : 'hover:bg-gray-50'
                      }`}
                      onClick={() => handleSelect(item)}
                      data-testid={`search-result-${item.id}`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="mt-1 text-gray-600">
                          {item.icon}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-medium text-gray-900 truncate">
                              {item.title}
                            </h3>
                            <Badge 
                              variant="outline" 
                              className={`text-xs ${getCategoryColor(item.category)}`}
                            >
                              {item.category}
                            </Badge>
                          </div>
                          <p className="text-sm text-gray-600">
                            {item.description}
                          </p>
                        </div>
                        {index === selectedIndex && (
                          <div className="text-xs text-blue-600 mt-1">
                            ↵ Enter
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          <div className="mt-4 pt-3 border-t border-gray-200">
            <div className="flex items-center justify-between text-xs text-gray-500">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs">↑</kbd>
                  <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs">↓</kbd>
                  Navigate
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs">↵</kbd>
                  Select
                </span>
                <span className="flex items-center gap-1">
                  <kbd className="px-1.5 py-0.5 bg-gray-100 rounded text-xs">Esc</kbd>
                  Close
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span>
                  {query.trim() ? 
                    `${filteredItems.length} of ${searchItems.filter(item => user && item.roles.includes(user.role)).length} features` : 
                    `Search ${searchItems.filter(item => user && item.roles.includes(user.role)).length} features`
                  }
                </span>
                {user && (
                  <Badge variant="outline" className="text-xs bg-green-50 text-green-700 border-green-200">
                    {user.role}
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default GlobalSearch;