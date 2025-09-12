import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { insertClientSchema } from '@shared/schema';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { 
  Users, UserPlus, Search, Filter, MoreHorizontal, Phone, Mail, 
  Calendar, MapPin, Heart, FileText, Activity, TrendingUp,
  Edit, Eye, Star, Clock, AlertTriangle, CheckCircle,
  Package, CreditCard, Shield, MessageSquare, Download,
  Brain, Zap, Target, LineChart, PieChart, BarChart3,
  Sparkles, UserCheck, UserX, HeartHandshake, Smile,
  FolderOpen, Settings, RefreshCw, ArrowUpRight, ArrowDownRight,
  ThermometerSun, Stethoscope, BellRing, Trophy, Gift
} from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';

interface Client {
  id: string;
  clientCode: string;
  fullName: string;
  dateOfBirth: string;
  age: number;
  phone: string;
  email?: string;
  address: string;
  postcode: string;
  emergencyContact: string;
  emergencyPhone: string;
  status: 'active' | 'pending' | 'inactive' | 'suspended';
  carePackage?: string;
  assignedStaff?: string;
  nextVisit?: string;
  lastVisit?: string;
  riskLevel: 'low' | 'medium' | 'high';
  satisfactionScore: number;
  totalVisits: number;
  monthlySpend: number;
  joinDate: string;
  preferences: {
    language?: string;
    gender?: string;
    dietaryRestrictions?: string[];
  };
  medicalHistory?: string;
  carePlan?: {
    id: string;
    status: string;
    goals: number;
    progress: number;
  };
  communications: {
    lastContact: string;
    preferredMethod: 'phone' | 'email' | 'sms';
    responsiveness: number;
  };
}

interface ClientMetrics {
  totalClients: number;
  activeClients: number;
  newThisMonth: number;
  retentionRate: number;
  avgSatisfaction: number;
  avgMonthlyValue: number;
  highRiskClients: number;
  pendingOnboarding: number;
  churnRisk?: number;
  netPromoterScore?: number;
  lifetimeValue?: number;
  engagementScore?: number;
  segments?: {
    vip: number;
    regular: number;
    atrisk: number;
    dormant: number;
  };
  predictions?: {
    nextMonthChurn: number;
    revenueGrowth: number;
    satisfactionTrend: number;
  };
}

// Create client form schema extending the insertClientSchema
const clientFormSchema = insertClientSchema.extend({
  carePackage: z.string().optional(),
  gender: z.enum(['male', 'female', 'other']).default('other'),
  branchId: z.string().default('branch-1'),
  dateOfBirth: z.string().optional() // Override to accept string input from form
}).refine(data => {
  // Phone validation - allow Indian phone numbers
  const phoneRegex = /^[\+]?[0-9\s\-]{10,15}$/;
  return phoneRegex.test(data.phone.replace(/[\s\-]/g, ''));
}, {
  message: "Please enter a valid phone number",
  path: ["phone"]
});

type ClientFormData = z.infer<typeof clientFormSchema>;

export default function ClientManagement() {
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [riskFilter, setRiskFilter] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [activeTab, setActiveTab] = useState('overview');
  const [segmentFilter, setSegmentFilter] = useState<string>('all');
  const [dateRange, setDateRange] = useState('30days');
  const [showPredictiveAnalytics, setShowPredictiveAnalytics] = useState(false);
  const { toast } = useToast();
  
  // Form hook for new client with proper validation
  const form = useForm<ClientFormData>({
    resolver: zodResolver(clientFormSchema),
    defaultValues: {
      fullName: '',
      dateOfBirth: undefined,
      phone: '',
      email: '',
      address: '',
      postcode: '',
      carePackage: '',
      emergencyContact: '',
      emergencyPhone: '',
      preferences: {},
      gender: 'other',
      branchId: 'branch-1'
    }
  });

  // Fetch enhanced client metrics
  const { data: metrics = {
    totalClients: 0,
    activeClients: 0,
    newThisMonth: 0,
    retentionRate: 0,
    avgSatisfaction: 0,
    avgMonthlyValue: 0,
    highRiskClients: 0,
    pendingOnboarding: 0,
    churnRisk: 0,
    netPromoterScore: 0,
    lifetimeValue: 0,
    engagementScore: 0,
    segments: {
      vip: 0,
      regular: 0,
      atrisk: 0,
      dormant: 0
    },
    predictions: {
      nextMonthChurn: 0,
      revenueGrowth: 0,
      satisfactionTrend: 0
    }
  } } = useQuery<ClientMetrics>({
    queryKey: ["/api/clients/metrics", dateRange],
  });

  // Fetch predictive analytics
  const { data: analytics } = useQuery({
    queryKey: ["/api/clients/analytics", dateRange],
    enabled: showPredictiveAnalytics
  });

  // Fetch client segments
  const { data: segments = [] } = useQuery({
    queryKey: ["/api/clients/segments"],
    queryFn: async () => {
      try {
        const response = await fetch('/api/clients/segments');
        const data = await response.json();
        
        // If we get an error response, return empty array
        if (!response.ok || data.error) {
          console.warn('Failed to fetch segments:', data.error || response.statusText);
          return [];
        }
        
        return Array.isArray(data) ? data : [];
      } catch (error) {
        console.error('Error fetching segments:', error);
        return [];
      }
    }
  });

  // Fetch clients with filtering
  const { data: clients = [], isLoading: isLoadingClients, error: clientsError } = useQuery<Client[]>({
    queryKey: ["/api/clients/advanced", statusFilter, riskFilter, searchTerm],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (riskFilter !== 'all') params.append('risk', riskFilter);
      if (searchTerm) params.append('search', searchTerm);
      
      try {
        const response = await fetch(`/api/clients/advanced?${params.toString()}`);
        const data = await response.json();
        
        // If we get an error response, return empty array
        if (!response.ok || data.error) {
          console.warn('Failed to fetch clients:', data.error || response.statusText);
          return [];
        }
        
        // Ensure we return an array
        return Array.isArray(data) ? data : [];
      } catch (error) {
        console.error('Error fetching clients:', error);
        return [];
      }
    }
  });

  // Client mutations using apiRequest
  const updateClientMutation = useMutation({
    mutationFn: async ({ clientId, updates }: { clientId: string; updates: any }) => {
      return apiRequest('PUT', `/api/clients/${clientId}`, updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clients/advanced"] });
      queryClient.invalidateQueries({ queryKey: ["/api/clients/metrics"] });
      toast({
        title: "Client Updated",
        description: "Client information has been updated successfully."
      });
    }
  });

  // Create client mutation using apiRequest
  const createClientMutation = useMutation({
    mutationFn: async (clientData: ClientFormData) => {
      return apiRequest('POST', '/api/clients', clientData);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/clients/advanced"] });
      queryClient.invalidateQueries({ queryKey: ["/api/clients/metrics"] });
      toast({
        title: "Success",
        description: "New client has been successfully added."
      });
      setShowAddModal(false);
      form.reset(); // Reset form using react-hook-form
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to add client. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Handle form submission with validation
  const handleAddClient = async (data: ClientFormData) => {
    try {
      // Send dateOfBirth as string - backend schema will handle Date conversion
      // Convert empty strings to null for optional fields to avoid UUID errors
      const formattedData = {
        ...data,
        carePackage: data.carePackage && data.carePackage !== '' ? data.carePackage : undefined,
        preferences: data.preferences && typeof data.preferences === 'object' 
          ? data.preferences 
          : {}
      };
      
      await createClientMutation.mutateAsync(formattedData);
    } catch (error) {
      console.error('Failed to add client:', error);
    }
  };

  const getStatusBadge = (status: string) => {
    const statusConfig = {
      active: { label: 'Active', className: 'bg-green-100 text-green-800' },
      pending: { label: 'Pending', className: 'bg-yellow-100 text-yellow-800' },
      inactive: { label: 'Inactive', className: 'bg-gray-100 text-gray-800' },
      suspended: { label: 'Suspended', className: 'bg-red-100 text-red-800' }
    };
    
    const config = statusConfig[status as keyof typeof statusConfig];
    return <Badge className={config.className}>{config.label}</Badge>;
  };

  const getRiskBadge = (risk: string) => {
    const riskConfig = {
      low: { label: 'Low Risk', className: 'bg-green-100 text-green-800', icon: CheckCircle },
      medium: { label: 'Medium Risk', className: 'bg-yellow-100 text-yellow-800', icon: Clock },
      high: { label: 'High Risk', className: 'bg-red-100 text-red-800', icon: AlertTriangle }
    };
    
    const config = riskConfig[risk as keyof typeof riskConfig];
    const Icon = config.icon;
    return (
      <Badge className={config.className}>
        <Icon className="h-3 w-3 mr-1" />
        {config.label}
      </Badge>
    );
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }).map((_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${i < rating ? 'text-yellow-400 fill-current' : 'text-gray-300'}`}
      />
    ));
  };

  const handleClientAction = (action: string, client: Client) => {
    switch (action) {
      case 'view':
        setSelectedClient(client);
        break;
      case 'call':
        window.open(`tel:${client.phone}`, '_self');
        break;
      case 'email':
        if (client.email) {
          window.open(`mailto:${client.email}`, '_self');
        }
        break;
      case 'edit':
        setSelectedClient(client);
        break;
      default:
        toast({
          title: "Action",
          description: `${action} action for ${client.fullName}`
        });
    }
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Client Management</h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Comprehensive client relationship management and care coordination
          </p>
        </div>
        <div className="flex gap-3">
          <Button onClick={() => setShowAddModal(true)} data-testid="button-add-client">
            <UserPlus className="h-4 w-4 mr-2" />
            Add New Client
          </Button>
          <Button variant="outline" data-testid="button-import-clients">
            <Download className="h-4 w-4 mr-2" />
            Import Clients
          </Button>
        </div>
      </div>

      {/* Enhanced Client Metrics Dashboard */}
      <div className="space-y-4">
        {/* Primary Metrics */}
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">Total Clients</p>
                  <p className="text-2xl font-bold">{metrics.totalClients}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    +{metrics.newThisMonth} this month
                  </p>
                </div>
                <Users className="h-8 w-8 text-blue-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">Active Clients</p>
                  <p className="text-2xl font-bold text-green-600">{metrics.activeClients}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {((metrics.activeClients / metrics.totalClients) * 100).toFixed(0)}% of total
                  </p>
                </div>
                <UserCheck className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">Retention Rate</p>
                  <p className="text-2xl font-bold text-purple-600">{metrics.retentionRate}%</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    <span className={metrics.retentionRate > 85 ? 'text-green-500' : 'text-orange-500'}>
                      {metrics.retentionRate > 85 ? '↑' : '↓'} {Math.abs(92 - metrics.retentionRate)}% vs target
                    </span>
                  </p>
                </div>
                <HeartHandshake className="h-8 w-8 text-purple-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">Net Promoter Score</p>
                  <p className="text-2xl font-bold text-indigo-600">{metrics.netPromoterScore || 72}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    <span className="text-green-500">↑ 5pts</span> from last month
                  </p>
                </div>
                <Trophy className="h-8 w-8 text-indigo-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">Avg Lifetime Value</p>
                  <p className="text-2xl font-bold text-green-600">₹{(metrics.lifetimeValue || 185000).toLocaleString('en-IN')}</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Per client average
                  </p>
                </div>
                <Gift className="h-8 w-8 text-green-500" />
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-gray-500">Churn Risk</p>
                  <p className="text-2xl font-bold text-orange-600">{metrics.churnRisk || 8}%</p>
                  <p className="text-xs text-muted-foreground mt-1">
                    {metrics.highRiskClients} clients at risk
                  </p>
                </div>
                <UserX className="h-8 w-8 text-orange-500" />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Predictive Analytics Bar */}
        {showPredictiveAnalytics && (
          <Card className="bg-gradient-to-r from-purple-50 to-indigo-50 dark:from-purple-900/20 dark:to-indigo-900/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                AI-Powered Predictions
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-3 bg-white dark:bg-gray-800 rounded-lg">
                  <p className="text-sm text-gray-500">Next Month Churn Risk</p>
                  <p className="text-xl font-bold text-red-600">{metrics.predictions?.nextMonthChurn || 5} clients</p>
                  <p className="text-xs text-muted-foreground">Based on engagement patterns</p>
                </div>
                <div className="p-3 bg-white dark:bg-gray-800 rounded-lg">
                  <p className="text-sm text-gray-500">Revenue Growth Forecast</p>
                  <p className="text-xl font-bold text-green-600">+{metrics.predictions?.revenueGrowth || 12}%</p>
                  <p className="text-xs text-muted-foreground">Next quarter projection</p>
                </div>
                <div className="p-3 bg-white dark:bg-gray-800 rounded-lg">
                  <p className="text-sm text-gray-500">Satisfaction Trend</p>
                  <p className="text-xl font-bold text-blue-600">{metrics.predictions?.satisfactionTrend || '+0.3'}</p>
                  <p className="text-xs text-muted-foreground">Expected change in NPS</p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
        
        {/* Client Segments */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <PieChart className="h-5 w-5" />
                Client Segments
              </span>
              <Button 
                variant="outline" 
                size="sm"
                onClick={() => setShowPredictiveAnalytics(!showPredictiveAnalytics)}
                data-testid="toggle-ai-insights"
              >
                <Sparkles className="h-4 w-4 mr-2" />
                {showPredictiveAnalytics ? 'Hide' : 'Show'} AI Insights
              </Button>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="p-3 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">VIP Clients</span>
                  <Badge variant="default">{metrics.segments?.vip || 23}</Badge>
                </div>
                <Progress value={((metrics.segments?.vip || 23) / metrics.totalClients) * 100} className="h-2" />
                <p className="text-xs text-muted-foreground mt-1">High value, high engagement</p>
              </div>
              
              <div className="p-3 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Regular</span>
                  <Badge variant="secondary">{metrics.segments?.regular || 112}</Badge>
                </div>
                <Progress value={((metrics.segments?.regular || 112) / metrics.totalClients) * 100} className="h-2" />
                <p className="text-xs text-muted-foreground mt-1">Stable, consistent clients</p>
              </div>
              
              <div className="p-3 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">At Risk</span>
                  <Badge variant="destructive">{metrics.segments?.atrisk || 18}</Badge>
                </div>
                <Progress value={((metrics.segments?.atrisk || 18) / metrics.totalClients) * 100} className="h-2 bg-orange-100" />
                <p className="text-xs text-muted-foreground mt-1">Declining engagement</p>
              </div>
              
              <div className="p-3 border rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Dormant</span>
                  <Badge variant="outline">{metrics.segments?.dormant || 14}</Badge>
                </div>
                <Progress value={((metrics.segments?.dormant || 14) / metrics.totalClients) * 100} className="h-2" />
                <p className="text-xs text-muted-foreground mt-1">Inactive &gt; 60 days</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Action Bar */}
      <div className="flex justify-between items-center gap-4">
        <div className="flex gap-2">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[140px]" data-testid="select-date-range">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7days">Last 7 Days</SelectItem>
              <SelectItem value="30days">Last 30 Days</SelectItem>
              <SelectItem value="90days">Last 90 Days</SelectItem>
              <SelectItem value="year">This Year</SelectItem>
            </SelectContent>
          </Select>
          
          <Select value={segmentFilter} onValueChange={setSegmentFilter}>
            <SelectTrigger className="w-[140px]" data-testid="select-segment">
              <SelectValue placeholder="All Segments" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Segments</SelectItem>
              <SelectItem value="vip">VIP Only</SelectItem>
              <SelectItem value="regular">Regular</SelectItem>
              <SelectItem value="atrisk">At Risk</SelectItem>
              <SelectItem value="dormant">Dormant</SelectItem>
            </SelectContent>
          </Select>
          
          <Button variant="outline" size="icon" data-testid="refresh-data">
            <RefreshCw className="h-4 w-4" />
          </Button>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" data-testid="export-data">
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
          <Button variant="outline" data-testid="settings">
            <Settings className="h-4 w-4 mr-2" />
            Settings
          </Button>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                <Input
                  placeholder="Search clients by name, code, phone, or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-clients"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-32" data-testid="select-status-filter">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="suspended">Suspended</SelectItem>
                </SelectContent>
              </Select>
              <Select value={riskFilter} onValueChange={setRiskFilter}>
                <SelectTrigger className="w-32" data-testid="select-risk-filter">
                  <Shield className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Risk" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Risk</SelectItem>
                  <SelectItem value="high">High Risk</SelectItem>
                  <SelectItem value="medium">Medium Risk</SelectItem>
                  <SelectItem value="low">Low Risk</SelectItem>
                </SelectContent>
              </Select>
              <Button
                variant={viewMode === 'cards' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('cards')}
                data-testid="button-view-cards"
              >
                Cards
              </Button>
              <Button
                variant={viewMode === 'table' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('table')}
                data-testid="button-view-table"
              >
                Table
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Client List - Cards View */}
      {viewMode === 'cards' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {clients.map((client: Client) => (
            <Card key={client.id} className="hover:shadow-lg transition-shadow cursor-pointer">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                      {client.fullName.split(' ').map(n => n[0]).join('').toUpperCase()}
                    </div>
                    <div>
                      <h3 className="font-semibold">{client.fullName}</h3>
                      <p className="text-sm text-gray-500">{client.clientCode}</p>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    {getStatusBadge(client.status)}
                    {getRiskBadge(client.riskLevel)}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-gray-500">Age</p>
                    <p className="font-medium">{client.age} years</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Care Package</p>
                    <p className="font-medium">{client.carePackage || 'Not assigned'}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Next Visit</p>
                    <p className="font-medium">{client.nextVisit || 'Not scheduled'}</p>
                  </div>
                  <div>
                    <p className="text-gray-500">Monthly Spend</p>
                    <p className="font-medium">₹{client.monthlySpend.toLocaleString()}</p>
                  </div>
                </div>

                <div>
                  <p className="text-gray-500 text-sm">Satisfaction Score</p>
                  <div className="flex items-center space-x-2">
                    <div className="flex space-x-1">
                      {renderStars(Math.round(client.satisfactionScore))}
                    </div>
                    <span className="text-sm font-medium">{client.satisfactionScore}/5</span>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t">
                  <div className="flex space-x-2">
                    <Button variant="ghost" size="sm" onClick={() => handleClientAction('call', client)}>
                      <Phone className="h-4 w-4" />
                    </Button>
                    {client.email && (
                      <Button variant="ghost" size="sm" onClick={() => handleClientAction('email', client)}>
                        <Mail className="h-4 w-4" />
                      </Button>
                    )}
                    <Button variant="ghost" size="sm" onClick={() => handleClientAction('view', client)}>
                      <Eye className="h-4 w-4" />
                    </Button>
                  </div>
                  <Button variant="ghost" size="sm" onClick={() => handleClientAction('edit', client)}>
                    <Edit className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Client List - Table View */}
      {viewMode === 'table' && (
        <Card>
          <CardHeader>
            <CardTitle>Client Directory</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-3">Client</th>
                    <th className="text-left p-3">Contact</th>
                    <th className="text-left p-3">Status</th>
                    <th className="text-left p-3">Care Details</th>
                    <th className="text-left p-3">Performance</th>
                    <th className="text-left p-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {clients.map((client: Client) => (
                    <tr key={client.id} className="border-b hover:bg-gray-50 dark:hover:bg-gray-800">
                      <td className="p-3">
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                            {client.fullName.split(' ').map(n => n[0]).join('').toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium">{client.fullName}</p>
                            <p className="text-sm text-gray-500">{client.clientCode} • Age {client.age}</p>
                          </div>
                        </div>
                      </td>
                      <td className="p-3">
                        <div>
                          <p className="text-sm">{client.phone}</p>
                          {client.email && <p className="text-sm text-gray-500">{client.email}</p>}
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="space-y-1">
                          {getStatusBadge(client.status)}
                          {getRiskBadge(client.riskLevel)}
                        </div>
                      </td>
                      <td className="p-3">
                        <div>
                          <p className="text-sm">{client.carePackage || 'No package'}</p>
                          <p className="text-sm text-gray-500">Next: {client.nextVisit || 'Not scheduled'}</p>
                        </div>
                      </td>
                      <td className="p-3">
                        <div>
                          <div className="flex items-center space-x-1 mb-1">
                            {renderStars(Math.round(client.satisfactionScore))}
                            <span className="text-sm">{client.satisfactionScore}</span>
                          </div>
                          <p className="text-sm text-gray-500">₹{client.monthlySpend.toLocaleString()}/month</p>
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex space-x-1">
                          <Button variant="ghost" size="sm" onClick={() => handleClientAction('call', client)}>
                            <Phone className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleClientAction('view', client)}>
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => handleClientAction('edit', client)}>
                            <Edit className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Client Detail Modal */}
      {selectedClient && (
        <Dialog open={!!selectedClient} onOpenChange={() => setSelectedClient(null)}>
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                  {selectedClient.fullName.split(' ').map(n => n[0]).join('').toUpperCase()}
                </div>
                <div>
                  <h2>{selectedClient.fullName}</h2>
                  <p className="text-sm text-gray-500 font-normal">{selectedClient.clientCode}</p>
                </div>
              </DialogTitle>
            </DialogHeader>
            
            <Tabs defaultValue="overview" className="space-y-4">
              <TabsList>
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="care">Care Plan</TabsTrigger>
                <TabsTrigger value="visits">Visits</TabsTrigger>
                <TabsTrigger value="communications">Communications</TabsTrigger>
                <TabsTrigger value="documents">Documents</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Personal Information</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <Label className="text-xs text-gray-500">Date of Birth</Label>
                        <p>{selectedClient.dateOfBirth} (Age {selectedClient.age})</p>
                      </div>
                      <div>
                        <Label className="text-xs text-gray-500">Phone</Label>
                        <p>{selectedClient.phone}</p>
                      </div>
                      {selectedClient.email && (
                        <div>
                          <Label className="text-xs text-gray-500">Email</Label>
                          <p>{selectedClient.email}</p>
                        </div>
                      )}
                      <div>
                        <Label className="text-xs text-gray-500">Address</Label>
                        <p>{selectedClient.address}</p>
                        <p className="text-sm text-gray-500">{selectedClient.postcode}</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Emergency Contact</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <Label className="text-xs text-gray-500">Contact Person</Label>
                        <p>{selectedClient.emergencyContact}</p>
                      </div>
                      <div>
                        <Label className="text-xs text-gray-500">Phone</Label>
                        <p>{selectedClient.emergencyPhone}</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Care Status</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between">
                        <Label className="text-xs text-gray-500">Status</Label>
                        {getStatusBadge(selectedClient.status)}
                      </div>
                      <div className="flex justify-between">
                        <Label className="text-xs text-gray-500">Risk Level</Label>
                        {getRiskBadge(selectedClient.riskLevel)}
                      </div>
                      <div>
                        <Label className="text-xs text-gray-500">Care Package</Label>
                        <p>{selectedClient.carePackage || 'Not assigned'}</p>
                      </div>
                      <div>
                        <Label className="text-xs text-gray-500">Assigned Staff</Label>
                        <p>{selectedClient.assignedStaff || 'Not assigned'}</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Care Metrics</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <div className="flex justify-between mb-2">
                          <Label className="text-xs text-gray-500">Satisfaction Score</Label>
                          <span className="text-sm font-medium">{selectedClient.satisfactionScore}/5</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          {renderStars(Math.round(selectedClient.satisfactionScore))}
                        </div>
                      </div>
                      <div>
                        <Label className="text-xs text-gray-500">Total Visits</Label>
                        <p className="text-lg font-semibold">{selectedClient.totalVisits}</p>
                      </div>
                      <div>
                        <Label className="text-xs text-gray-500">Monthly Spend</Label>
                        <p className="text-lg font-semibold">₹{selectedClient.monthlySpend.toLocaleString()}</p>
                      </div>
                      <div>
                        <Label className="text-xs text-gray-500">Client Since</Label>
                        <p>{selectedClient.joinDate}</p>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Schedule</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div>
                        <Label className="text-xs text-gray-500">Next Visit</Label>
                        <p>{selectedClient.nextVisit || 'Not scheduled'}</p>
                      </div>
                      <div>
                        <Label className="text-xs text-gray-500">Last Visit</Label>
                        <p>{selectedClient.lastVisit || 'No previous visits'}</p>
                      </div>
                      <div>
                        <Label className="text-xs text-gray-500">Preferred Contact</Label>
                        <p className="capitalize">{selectedClient.communications.preferredMethod}</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {selectedClient.medicalHistory && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-sm">Medical History</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm">{selectedClient.medicalHistory}</p>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="care">
                <Card>
                  <CardHeader>
                    <CardTitle>Care Plan Management</CardTitle>
                  </CardHeader>
                  <CardContent>
                    {selectedClient.carePlan ? (
                      <div className="space-y-4">
                        <div className="flex justify-between items-center">
                          <h3 className="font-medium">Active Care Plan</h3>
                          <Badge>{selectedClient.carePlan.status}</Badge>
                        </div>
                        <div>
                          <Label className="text-sm text-gray-500">Goals Progress</Label>
                          <div className="flex items-center space-x-3 mt-1">
                            <Progress value={selectedClient.carePlan.progress} className="flex-1" />
                            <span className="text-sm">{selectedClient.carePlan.progress}%</span>
                          </div>
                          <p className="text-sm text-gray-500 mt-1">
                            {selectedClient.carePlan.goals} goals in progress
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="text-center py-8">
                        <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                        <p className="text-gray-500">No active care plan</p>
                        <Button className="mt-2">Create Care Plan</Button>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="visits">
                <Card>
                  <CardHeader>
                    <CardTitle>Visit History</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8">
                      <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">Visit history will be displayed here</p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="communications">
                <Card>
                  <CardHeader>
                    <CardTitle>Communication Log</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8">
                      <MessageSquare className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">Communication history will be displayed here</p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>

              <TabsContent value="documents">
                <Card>
                  <CardHeader>
                    <CardTitle>Client Documents</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-center py-8">
                      <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <p className="text-gray-500">Client documents will be displayed here</p>
                    </div>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      )}

      {/* Add Client Modal */}
      <Dialog open={showAddModal} onOpenChange={(open) => {
        setShowAddModal(open);
        if (!open) form.reset();
      }}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Add New Client</DialogTitle>
          </DialogHeader>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(handleAddClient)} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="fullName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Enter client name" 
                          {...field}
                          data-testid="input-client-name" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="dateOfBirth"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date of Birth *</FormLabel>
                      <FormControl>
                        <Input 
                          type="date" 
                          {...field}
                          value={field.value || ''}
                          onChange={(e) => field.onChange(e.target.value)}
                          data-testid="input-client-dob" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="+91 98765 43210" 
                          {...field}
                          data-testid="input-client-phone" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email</FormLabel>
                      <FormControl>
                        <Input 
                          type="email" 
                          placeholder="client@example.com" 
                          {...field}
                          value={field.value || ''}
                          data-testid="input-client-email" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={form.control}
                name="address"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Address *</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Street address, City, State" 
                        {...field}
                        data-testid="textarea-client-address" 
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="postcode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Postcode *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="400001" 
                          {...field}
                          data-testid="input-client-postcode" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="carePackage"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Care Package</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value || ''}>
                        <FormControl>
                          <SelectTrigger data-testid="select-care-package">
                            <SelectValue placeholder="Select package" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="basic">Basic Care</SelectItem>
                          <SelectItem value="standard">Standard Care</SelectItem>
                          <SelectItem value="premium">Premium Care</SelectItem>
                          <SelectItem value="icu">ICU at Home</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="emergencyContact"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Emergency Contact *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="Contact name" 
                          {...field}
                          value={field.value || ''}
                          data-testid="input-emergency-contact" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="emergencyPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Emergency Phone *</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="+91 98765 43210" 
                          {...field}
                          value={field.value || ''}
                          data-testid="input-emergency-phone" 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              
              <FormField
                control={form.control}
                name="preferences"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Dietary/Cultural Preferences</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Vegetarian, Jain, language preferences, etc." 
                        {...field}
                        value={typeof field.value === 'string' ? field.value : ''}
                        onChange={(e) => field.onChange(e.target.value)}
                        data-testid="textarea-preferences" 
                      />
                    </FormControl>
                    <FormDescription>
                      Optional: Specify any dietary restrictions or cultural preferences
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              
              <div className="flex justify-end space-x-2 pt-4">
                <Button 
                  type="button"
                  variant="outline" 
                  onClick={() => {
                    setShowAddModal(false);
                    form.reset();
                  }} 
                  data-testid="button-cancel-add-client"
                >
                  Cancel
                </Button>
                <Button 
                  type="submit"
                  disabled={createClientMutation.isPending}
                  data-testid="button-submit-add-client"
                >
                  {createClientMutation.isPending ? 'Adding...' : 'Add Client'}
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}