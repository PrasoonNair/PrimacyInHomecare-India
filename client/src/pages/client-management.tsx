import { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import { 
  Users, UserPlus, Search, Filter, MoreHorizontal, Phone, Mail, 
  Calendar, MapPin, Heart, FileText, Activity, TrendingUp,
  Edit, Eye, Star, Clock, AlertTriangle, CheckCircle,
  Package, CreditCard, Shield, MessageSquare, Download
} from 'lucide-react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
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
}

export default function ClientManagement() {
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [riskFilter, setRiskFilter] = useState<string>('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch client metrics
  const { data: metrics = {
    totalClients: 0,
    activeClients: 0,
    newThisMonth: 0,
    retentionRate: 0,
    avgSatisfaction: 0,
    avgMonthlyValue: 0,
    highRiskClients: 0,
    pendingOnboarding: 0
  }} = useQuery({
    queryKey: ["/api/clients/metrics"],
  });

  // Fetch clients with filtering
  const { data: clients = [] } = useQuery({
    queryKey: ["/api/clients/advanced", statusFilter, riskFilter, searchTerm],
    queryFn: () => {
      const params = new URLSearchParams();
      if (statusFilter !== 'all') params.append('status', statusFilter);
      if (riskFilter !== 'all') params.append('risk', riskFilter);
      if (searchTerm) params.append('search', searchTerm);
      return fetch(`/api/clients/advanced?${params.toString()}`).then(res => res.json());
    }
  });

  // Client mutations
  const updateClientMutation = useMutation({
    mutationFn: async ({ clientId, updates }: { clientId: string; updates: any }) => {
      const response = await fetch(`/api/clients/${clientId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates)
      });
      return response.json();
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

      {/* Client Metrics Dashboard */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-8 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Total Clients</p>
                <p className="text-2xl font-bold">{metrics.totalClients}</p>
              </div>
              <Users className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Active</p>
                <p className="text-2xl font-bold text-green-600">{metrics.activeClients}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">New This Month</p>
                <p className="text-2xl font-bold text-blue-600">{metrics.newThisMonth}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Retention Rate</p>
                <p className="text-2xl font-bold text-purple-600">{metrics.retentionRate}%</p>
              </div>
              <Heart className="h-8 w-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Avg Satisfaction</p>
                <p className="text-2xl font-bold text-yellow-600">{metrics.avgSatisfaction}</p>
              </div>
              <Star className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Avg Monthly Value</p>
                <p className="text-2xl font-bold text-green-600">₹{metrics.avgMonthlyValue.toLocaleString()}</p>
              </div>
              <CreditCard className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">High Risk</p>
                <p className="text-2xl font-bold text-red-600">{metrics.highRiskClients}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Pending</p>
                <p className="text-2xl font-bold text-orange-600">{metrics.pendingOnboarding}</p>
              </div>
              <Clock className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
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
    </div>
  );
}