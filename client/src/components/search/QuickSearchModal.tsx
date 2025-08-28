import { useState, useEffect, useCallback } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { 
  Search, 
  Users, 
  FileText, 
  Calendar,
  CreditCard,
  Heart,
  Activity,
  Clock,
  TrendingUp,
  AlertCircle,
  ChevronRight,
  Command,
  Building,
  Phone,
  MapPin,
  Star,
  Filter,
  X,
  Zap
} from "lucide-react";
import { useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useDebounce } from "@/hooks/useDebounce";

interface SearchResult {
  id: string;
  title: string;
  subtitle?: string;
  type: 'client' | 'referral' | 'invoice' | 'shift' | 'care-plan' | 'staff' | 'alert' | 'task' | 'report';
  icon: React.ReactNode;
  url: string;
  metadata?: Record<string, any>;
  priority?: number;
}

interface QuickSearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function QuickSearchModal({ isOpen, onClose }: QuickSearchModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [filters, setFilters] = useState({
    status: 'all',
    district: 'all',
    priority: 'all'
  });
  const [, navigate] = useLocation();
  const debouncedQuery = useDebounce(searchQuery, 300);

  // Load recent searches from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('recentSearches');
    if (saved) {
      setRecentSearches(JSON.parse(saved));
    }
  }, []);

  // Global keyboard shortcut (Cmd/Ctrl + K)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        // This would be handled by parent component
      }
      
      // Navigation with arrow keys
      if (isOpen) {
        if (e.key === 'ArrowDown') {
          e.preventDefault();
          setSelectedIndex(prev => Math.min(prev + 1, filteredResults.length - 1));
        }
        if (e.key === 'ArrowUp') {
          e.preventDefault();
          setSelectedIndex(prev => Math.max(prev - 1, 0));
        }
        if (e.key === 'Enter' && filteredResults.length > 0) {
          e.preventDefault();
          handleResultClick(filteredResults[selectedIndex]);
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, selectedIndex, filteredResults]);

  // Fetch search results
  const { data: searchResults = [], isLoading } = useQuery<SearchResult[]>({
    queryKey: ['/api/search', { query: debouncedQuery, category: selectedCategory, filters }],
    enabled: debouncedQuery.length > 0,
  });

  // Save search to recent
  const saveToRecent = (query: string) => {
    const updated = [query, ...recentSearches.filter(q => q !== query)].slice(0, 10);
    setRecentSearches(updated);
    localStorage.setItem('recentSearches', JSON.stringify(updated));
  };

  // Handle result click
  const handleResultClick = (result: SearchResult) => {
    saveToRecent(searchQuery);
    navigate(result.url);
    onClose();
    setSearchQuery("");
    setSelectedIndex(0);
  };

  // Comprehensive mock search results
  const mockResults: SearchResult[] = searchQuery ? [
    // Clients
    {
      id: 'client-1',
      title: 'Rajesh Kumar',
      subtitle: 'Client • Mumbai • Active • Age 72',
      type: 'client',
      icon: <Users className="w-4 h-4" />,
      url: '/clients/1',
      metadata: { status: 'active', lastVisit: '2 days ago', rating: 4.8 }
    },
    {
      id: 'client-2',
      title: 'Sunita Sharma',
      subtitle: 'Client • Delhi • Pending Assessment',
      type: 'client',
      icon: <Users className="w-4 h-4" />,
      url: '/clients/2',
      metadata: { status: 'pending', phone: '+91 98765 43210' }
    },
    // Referrals
    {
      id: 'ref-1',
      title: 'New Referral - Meera Patel',
      subtitle: 'Referral • High Priority • Geriatric Care',
      type: 'referral',
      icon: <FileText className="w-4 h-4" />,
      url: '/referrals/1',
      metadata: { priority: 'high', createdAt: 'Today, 2:30 PM' }
    },
    // Invoices
    {
      id: 'inv-1',
      title: 'Invoice #INV-2025-001',
      subtitle: '₹45,000 • Rajesh Kumar • Due in 5 days',
      type: 'invoice',
      icon: <CreditCard className="w-4 h-4" />,
      url: '/billing/invoices/1',
      metadata: { amount: 45000, dueDate: '5 days' }
    },
    {
      id: 'inv-2',
      title: 'Invoice #INV-2025-002',
      subtitle: '₹32,500 • Sunita Sharma • Paid',
      type: 'invoice',
      icon: <CreditCard className="w-4 h-4 text-green-500" />,
      url: '/billing/invoices/2',
      metadata: { amount: 32500, status: 'paid' }
    },
    // Shifts
    {
      id: 'shift-1',
      title: 'Morning Shift - Tomorrow',
      subtitle: '09:00 AM - 01:00 PM • Mumbai Central • Available',
      type: 'shift',
      icon: <Calendar className="w-4 h-4" />,
      url: '/shifts/1',
      metadata: { time: '09:00 AM', location: 'Mumbai Central' }
    },
    {
      id: 'shift-2',
      title: 'Evening Shift - Today',
      subtitle: '05:00 PM - 09:00 PM • Delhi South • Assigned to Priya',
      type: 'shift',
      icon: <Calendar className="w-4 h-4 text-blue-500" />,
      url: '/shifts/2',
      metadata: { assignee: 'Priya Mehta' }
    },
    // Care Plans
    {
      id: 'care-1',
      title: 'Geriatric Care Plan - Mrs. Patel',
      subtitle: 'Care Plan • Active • Updated yesterday',
      type: 'care-plan',
      icon: <Heart className="w-4 h-4" />,
      url: '/care-plans/1',
      metadata: { lastUpdate: 'yesterday', compliance: 95 }
    },
    {
      id: 'care-2',
      title: 'Post-Surgery Recovery - Mr. Singh',
      subtitle: 'Care Plan • Review Pending • High Priority',
      type: 'care-plan',
      icon: <Heart className="w-4 h-4 text-orange-500" />,
      url: '/care-plans/2',
      metadata: { status: 'review', priority: 'high' }
    },
    // Staff
    {
      id: 'staff-1',
      title: 'Nurse Priya Mehta',
      subtitle: 'Care Team • Available • Mumbai • 4.8★',
      type: 'staff',
      icon: <Activity className="w-4 h-4" />,
      url: '/staff/1',
      metadata: { rating: 4.8, certifications: ['RN', 'CPR'] }
    },
    {
      id: 'staff-2',
      title: 'Dr. Amit Sharma',
      subtitle: 'Medical Director • Delhi • On Duty',
      type: 'staff',
      icon: <Activity className="w-4 h-4 text-green-500" />,
      url: '/staff/2',
      metadata: { specialization: 'Geriatrics' }
    },
    // Alerts
    {
      id: 'alert-1',
      title: 'Medication Alert - Mr. Singh',
      subtitle: 'Critical • Medication due in 30 minutes',
      type: 'alert',
      icon: <AlertCircle className="w-4 h-4 text-red-500" />,
      url: '/alerts/1',
      metadata: { severity: 'critical', time: '30 min' }
    },
    {
      id: 'alert-2',
      title: 'Staff Shortage Alert',
      subtitle: 'Warning • Tomorrow morning shift',
      type: 'alert',
      icon: <AlertCircle className="w-4 h-4 text-yellow-500" />,
      url: '/alerts/2',
      metadata: { severity: 'warning' }
    },
    // Tasks
    {
      id: 'task-1',
      title: 'Complete Assessment - Mrs. Gupta',
      subtitle: 'Task • Due Today • High Priority',
      type: 'task',
      icon: <Clock className="w-4 h-4" />,
      url: '/tasks/1',
      metadata: { dueDate: 'today', priority: 'high' }
    },
    // Reports
    {
      id: 'report-1',
      title: 'Monthly Performance Report',
      subtitle: 'Report • January 2025 • Ready',
      type: 'report',
      icon: <TrendingUp className="w-4 h-4" />,
      url: '/reports/1',
      metadata: { month: 'January', status: 'ready' }
    }
  ] : [];

  // Filter results based on selected category and filters
  const filteredResults = mockResults.filter(result => {
    if (selectedCategory !== 'all' && result.type !== selectedCategory) return false;
    if (filters.status !== 'all' && result.metadata?.status !== filters.status) return false;
    if (filters.priority !== 'all' && result.metadata?.priority !== filters.priority) return false;
    return true;
  });

  const categories = [
    { value: 'all', label: 'All', icon: <Search className="w-3 h-3" />, count: mockResults.length },
    { value: 'client', label: 'Clients', icon: <Users className="w-3 h-3" />, count: mockResults.filter(r => r.type === 'client').length },
    { value: 'referral', label: 'Referrals', icon: <FileText className="w-3 h-3" />, count: mockResults.filter(r => r.type === 'referral').length },
    { value: 'invoice', label: 'Invoices', icon: <CreditCard className="w-3 h-3" />, count: mockResults.filter(r => r.type === 'invoice').length },
    { value: 'shift', label: 'Shifts', icon: <Calendar className="w-3 h-3" />, count: mockResults.filter(r => r.type === 'shift').length },
    { value: 'care-plan', label: 'Care Plans', icon: <Heart className="w-3 h-3" />, count: mockResults.filter(r => r.type === 'care-plan').length },
    { value: 'staff', label: 'Staff', icon: <Activity className="w-3 h-3" />, count: mockResults.filter(r => r.type === 'staff').length },
    { value: 'alert', label: 'Alerts', icon: <AlertCircle className="w-3 h-3" />, count: mockResults.filter(r => r.type === 'alert').length }
  ];

  const quickActions = [
    { 
      title: 'Create New Referral', 
      icon: <FileText className="w-4 h-4" />, 
      url: '/referrals/new',
      color: 'bg-blue-100 dark:bg-blue-900'
    },
    { 
      title: 'Add Client', 
      icon: <Users className="w-4 h-4" />, 
      url: '/clients/new',
      color: 'bg-green-100 dark:bg-green-900'
    },
    { 
      title: 'Schedule Shift', 
      icon: <Calendar className="w-4 h-4" />, 
      url: '/shifts/schedule',
      color: 'bg-purple-100 dark:bg-purple-900'
    },
    { 
      title: 'Generate Invoice', 
      icon: <CreditCard className="w-4 h-4" />, 
      url: '/billing/new',
      color: 'bg-orange-100 dark:bg-orange-900'
    },
    { 
      title: 'Create Care Plan', 
      icon: <Heart className="w-4 h-4" />, 
      url: '/care-plans/new',
      color: 'bg-pink-100 dark:bg-pink-900'
    },
    { 
      title: 'Add Staff Member', 
      icon: <Activity className="w-4 h-4" />, 
      url: '/staff/new',
      color: 'bg-indigo-100 dark:bg-indigo-900'
    }
  ];

  const trendingSearches = [
    'Active Shifts Today',
    'Pending Invoices',
    'New Referrals',
    'Care Plan Reviews',
    'Staff Schedule',
    'Critical Alerts',
    'Client Assessments',
    'Performance Reports'
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl p-0 gap-0 h-[80vh]">
        {/* Search Header */}
        <div className="p-4 border-b">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
            <Input
              autoFocus
              placeholder="Search everything - clients, referrals, invoices, shifts, care plans, staff..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setSelectedIndex(0);
              }}
              className="pl-10 pr-20 h-12 text-lg"
              data-testid="input-quick-search"
            />
            <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="p-1 hover:bg-gray-100 dark:hover:bg-gray-800 rounded"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
              <kbd className="px-2 py-1 text-xs bg-gray-100 dark:bg-gray-800 rounded">ESC</kbd>
            </div>
          </div>

          {/* Category Tabs with Counts */}
          <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
            {categories.map(cat => (
              <button
                key={cat.value}
                onClick={() => {
                  setSelectedCategory(cat.value);
                  setSelectedIndex(0);
                }}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm whitespace-nowrap transition-colors ${
                  selectedCategory === cat.value 
                    ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' 
                    : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                }`}
                data-testid={`category-${cat.value}`}
              >
                {cat.icon}
                <span>{cat.label}</span>
                {searchQuery && cat.count > 0 && (
                  <Badge variant="secondary" className="ml-1 px-1.5 py-0 h-5">
                    {cat.count}
                  </Badge>
                )}
              </button>
            ))}
          </div>

          {/* Advanced Filters */}
          {searchQuery && (
            <div className="mt-2 flex gap-2 text-sm">
              <select
                value={filters.status}
                onChange={(e) => setFilters({...filters, status: e.target.value})}
                className="px-2 py-1 border rounded"
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="pending">Pending</option>
                <option value="completed">Completed</option>
              </select>
              <select
                value={filters.district}
                onChange={(e) => setFilters({...filters, district: e.target.value})}
                className="px-2 py-1 border rounded"
              >
                <option value="all">All Districts</option>
                <option value="mumbai">Mumbai</option>
                <option value="delhi">Delhi</option>
                <option value="bangalore">Bangalore</option>
              </select>
              <select
                value={filters.priority}
                onChange={(e) => setFilters({...filters, priority: e.target.value})}
                className="px-2 py-1 border rounded"
              >
                <option value="all">All Priority</option>
                <option value="high">High</option>
                <option value="medium">Medium</option>
                <option value="low">Low</option>
              </select>
            </div>
          )}
        </div>

        {/* Search Results */}
        <ScrollArea className="flex-1">
          {searchQuery ? (
            <div className="p-2">
              {isLoading ? (
                <div className="p-8 text-center text-gray-500">
                  <div className="animate-spin w-6 h-6 border-2 border-blue-500 border-t-transparent rounded-full mx-auto mb-2" />
                  Searching...
                </div>
              ) : filteredResults.length > 0 ? (
                <div className="space-y-1">
                  {filteredResults.map((result, index) => (
                    <button
                      key={result.id}
                      onClick={() => handleResultClick(result)}
                      className={`w-full p-3 flex items-center gap-3 rounded-lg transition-colors text-left ${
                        index === selectedIndex 
                          ? 'bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800' 
                          : 'hover:bg-gray-50 dark:hover:bg-gray-800'
                      }`}
                      data-testid={`search-result-${result.id}`}
                    >
                      <div className="p-2 bg-gray-100 dark:bg-gray-800 rounded">
                        {result.icon}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{result.title}</span>
                          {result.metadata?.rating && (
                            <div className="flex items-center gap-0.5">
                              <Star className="w-3 h-3 fill-yellow-400 text-yellow-400" />
                              <span className="text-xs">{result.metadata.rating}</span>
                            </div>
                          )}
                        </div>
                        {result.subtitle && (
                          <div className="text-sm text-gray-500 flex items-center gap-2">
                            {result.subtitle}
                            {result.metadata?.phone && (
                              <span className="flex items-center gap-1">
                                <Phone className="w-3 h-3" />
                                {result.metadata.phone}
                              </span>
                            )}
                          </div>
                        )}
                        {result.metadata && (
                          <div className="flex gap-2 mt-1">
                            {result.metadata.lastVisit && (
                              <Badge variant="outline" className="text-xs">
                                Last: {result.metadata.lastVisit}
                              </Badge>
                            )}
                            {result.metadata.compliance && (
                              <Badge variant="outline" className="text-xs">
                                {result.metadata.compliance}% Compliance
                              </Badge>
                            )}
                            {result.metadata.certifications && (
                              <div className="flex gap-1">
                                {result.metadata.certifications.map((cert: string) => (
                                  <Badge key={cert} variant="secondary" className="text-xs">
                                    {cert}
                                  </Badge>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400" />
                    </button>
                  ))}
                </div>
              ) : (
                <div className="p-8 text-center text-gray-500">
                  <Search className="w-12 h-12 mx-auto mb-3 opacity-20" />
                  <p>No results found for "{searchQuery}"</p>
                  <p className="text-sm mt-1">Try adjusting your filters or search terms</p>
                </div>
              )}
            </div>
          ) : (
            <div className="p-4 space-y-6">
              {/* Quick Actions Grid */}
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-3 flex items-center gap-2">
                  <Zap className="w-4 h-4" />
                  Quick Actions
                </h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                  {quickActions.map((action) => (
                    <button
                      key={action.title}
                      onClick={() => {
                        navigate(action.url);
                        onClose();
                      }}
                      className="p-3 flex items-center gap-3 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
                      data-testid={`quick-action-${action.title.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <div className={`p-2 ${action.color} rounded`}>
                        {action.icon}
                      </div>
                      <span className="text-sm font-medium">{action.title}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Recent Searches */}
              {recentSearches.length > 0 && (
                <div>
                  <h3 className="text-sm font-medium text-gray-500 mb-3 flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    Recent Searches
                  </h3>
                  <div className="grid grid-cols-2 gap-1">
                    {recentSearches.map((search, idx) => (
                      <button
                        key={idx}
                        onClick={() => setSearchQuery(search)}
                        className="p-2 flex items-center gap-2 hover:bg-gray-50 dark:hover:bg-gray-800 rounded transition-colors text-left text-sm"
                        data-testid={`recent-search-${idx}`}
                      >
                        <Clock className="w-3 h-3 text-gray-400" />
                        <span className="truncate">{search}</span>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Trending Searches */}
              <div>
                <h3 className="text-sm font-medium text-gray-500 mb-3 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4" />
                  Trending Searches
                </h3>
                <div className="flex flex-wrap gap-2">
                  {trendingSearches.map((trend) => (
                    <button
                      key={trend}
                      onClick={() => setSearchQuery(trend)}
                      className="px-3 py-1.5 bg-gray-100 dark:bg-gray-800 rounded-full text-sm hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors flex items-center gap-1"
                      data-testid={`trending-${trend.toLowerCase().replace(/\s+/g, '-')}`}
                    >
                      <TrendingUp className="w-3 h-3" />
                      {trend}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </ScrollArea>

        {/* Footer with Keyboard Shortcuts */}
        <div className="p-3 border-t flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1">
              <Command className="w-3 h-3" />K to open
            </span>
            <span>↑↓ to navigate</span>
            <span>Enter to select</span>
            <span>ESC to close</span>
          </div>
          <span>{filteredResults.length} results</span>
        </div>
      </DialogContent>
    </Dialog>
  );
}