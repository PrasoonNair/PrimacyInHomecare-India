import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { ModernHeader } from "@/components/ui/modern-header";
import { CopyrightFooter } from "@/components/ui/copyright-footer";
import { 
  Users, 
  Plus, 
  Search, 
  Filter, 
  Edit, 
  Eye, 
  Package, 
  Calendar, 
  Phone, 
  Mail,
  MapPin,
  AlertCircle,
  CheckCircle,
  Clock,
  Heart,
  FileText,
  Star,
  ChevronRight
} from "lucide-react";
import { z } from "zod";

interface Client {
  id: string;
  userId: string;
  user: {
    firstName: string;
    lastName: string;
    email: string;
    phoneNumber: string;
    address: string;
    district: string;
  };
  age: number;
  medicalConditions: string;
  emergencyContact: string;
  emergencyContactPhone: string;
  careNeeds: string;
  riskLevel: string;
  currentCarePackage?: {
    id: string;
    name: string;
    startDate: string;
    status: string;
    monthlyHours: number;
    costPerHour: number;
  };
  carePlans: any[];
  upcomingVisits: number;
  createdAt: string;
  updatedAt: string;
}

interface CarePackage {
  id: string;
  name: string;
  description: string;
  baseHoursPerWeek: number;
  baseCostPerHour: number;
  includedServices: string[];
  optionalServices: string[];
  targetConditions: string[];
  category: string;
  isActive: boolean;
}

const riskLevels = [
  { value: "low", label: "Low Risk", color: "bg-green-100 text-green-800" },
  { value: "medium", label: "Medium Risk", color: "bg-yellow-100 text-yellow-800" },
  { value: "high", label: "High Risk", color: "bg-orange-100 text-orange-800" },
  { value: "critical", label: "Critical Risk", color: "bg-red-100 text-red-800" }
];

export default function ClientManagement() {
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();
  const queryClient = useQueryClient();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRisk, setFilterRisk] = useState("");
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [showPackageSelection, setShowPackageSelection] = useState(false);
  const [showClientForm, setShowClientForm] = useState(false);

  // Redirect if not authorized
  useEffect(() => {
    if (!isAuthenticated || !["general_manager", "administrator", "implementor"].includes(user?.role || "")) {
      toast({
        title: "Access Denied",
        description: "You don't have permission to access client management.",
        variant: "destructive",
      });
      setLocation("/");
    }
  }, [isAuthenticated, user, toast, setLocation]);

  // Fetch clients
  const { data: clients = [], isLoading } = useQuery<Client[]>({
    queryKey: ['/api/clients'],
    enabled: isAuthenticated && ["general_manager", "administrator", "implementor"].includes(user?.role || ""),
  });

  // Fetch care packages
  const { data: carePackages = [] } = useQuery<CarePackage[]>({
    queryKey: ['/api/care-packages'],
    enabled: isAuthenticated,
  });

  // Filter clients based on search and risk level
  const filteredClients = clients.filter(client => {
    const matchesSearch = !searchTerm || 
      `${client.user.firstName} ${client.user.lastName}`.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.user.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.medicalConditions?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRisk = !filterRisk || client.riskLevel === filterRisk;
    
    return matchesSearch && matchesRisk;
  });

  // Assign care package mutation
  const assignPackageMutation = useMutation({
    mutationFn: ({ clientId, packageId }: { clientId: string; packageId: string }) =>
      apiRequest('POST', `/api/clients/${clientId}/assign-package`, { packageId }),
    onSuccess: () => {
      toast({
        title: "Package Assigned",
        description: "Care package has been successfully assigned to the client.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/clients'] });
      setShowPackageSelection(false);
      setSelectedClient(null);
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to assign care package. Please try again.",
        variant: "destructive",
      });
    }
  });

  const getRiskBadgeColor = (riskLevel: string) => {
    const risk = riskLevels.find(r => r.value === riskLevel);
    return risk?.color || "bg-gray-100 text-gray-800";
  };

  const handleViewClient = (client: Client) => {
    setSelectedClient(client);
  };

  const handleAssignPackage = (client: Client) => {
    setSelectedClient(client);
    setShowPackageSelection(true);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 font-montserrat">
      <ModernHeader 
        role={user?.role}
        onMobileMenuToggle={() => {}}
        isMobileMenuOpen={false}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-montserrat font-bold" style={{ color: '#333333' }}>
            Client Management
          </h1>
          <p className="text-gray-600 mt-2">Manage clients and their care packages</p>
        </div>

        {/* Filters and Search */}
        <Card className="mb-6">
          <CardContent className="p-6">
            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search clients by name, email, or medical conditions..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10 font-montserrat"
                  />
                </div>
              </div>
              <Select value={filterRisk} onValueChange={setFilterRisk}>
                <SelectTrigger className="w-full md:w-48 font-montserrat">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue placeholder="Filter by risk level" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="">All Risk Levels</SelectItem>
                  {riskLevels.map(risk => (
                    <SelectItem key={risk.value} value={risk.value}>
                      {risk.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button 
                onClick={() => setShowClientForm(true)}
                style={{ backgroundColor: '#389b8e', color: 'white' }}
                className="font-montserrat"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Client
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Clients Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          {filteredClients.map((client) => (
            <Card key={client.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-12 h-12 rounded-full flex items-center justify-center text-white font-bold"
                      style={{ backgroundColor: '#389b8e' }}
                    >
                      {client.user.firstName?.[0]}{client.user.lastName?.[0]}
                    </div>
                    <div>
                      <CardTitle className="text-lg font-montserrat font-bold" style={{ color: '#333333' }}>
                        {client.user.firstName} {client.user.lastName}
                      </CardTitle>
                      <CardDescription className="text-sm font-montserrat">
                        Age {client.age} • {client.user.district}
                      </CardDescription>
                    </div>
                  </div>
                  <Badge className={`font-montserrat ${getRiskBadgeColor(client.riskLevel)}`}>
                    {riskLevels.find(r => r.value === client.riskLevel)?.label}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-sm">
                    <Mail className="h-4 w-4 text-gray-400" />
                    <span className="font-montserrat">{client.user.email}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <Phone className="h-4 w-4 text-gray-400" />
                    <span className="font-montserrat">{client.user.phoneNumber || 'No phone'}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="h-4 w-4 text-gray-400" />
                    <span className="font-montserrat text-gray-600">{client.user.address || 'No address'}</span>
                  </div>
                </div>

                {/* Current Care Package */}
                {client.currentCarePackage ? (
                  <div className="p-3 bg-green-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-1">
                      <Package className="h-4 w-4" style={{ color: '#88af49' }} />
                      <span className="font-semibold text-sm font-montserrat" style={{ color: '#88af49' }}>
                        Current Package
                      </span>
                    </div>
                    <p className="text-sm font-montserrat font-medium">{client.currentCarePackage.name}</p>
                    <p className="text-xs text-gray-600 font-montserrat">
                      {client.currentCarePackage.monthlyHours}h/month • ₹{client.currentCarePackage.costPerHour}/hr
                    </p>
                  </div>
                ) : (
                  <div className="p-3 bg-orange-50 rounded-lg">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="h-4 w-4" style={{ color: '#fe8e29' }} />
                      <span className="text-sm font-montserrat font-medium" style={{ color: '#fe8e29' }}>
                        No Package Assigned
                      </span>
                    </div>
                  </div>
                )}

                {/* Quick Stats */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center p-2 bg-blue-50 rounded">
                    <p className="text-lg font-bold font-montserrat" style={{ color: '#389b8e' }}>
                      {client.carePlans?.length || 0}
                    </p>
                    <p className="text-xs text-gray-600 font-montserrat">Care Plans</p>
                  </div>
                  <div className="text-center p-2 bg-purple-50 rounded">
                    <p className="text-lg font-bold font-montserrat" style={{ color: '#389b8e' }}>
                      {client.upcomingVisits || 0}
                    </p>
                    <p className="text-xs text-gray-600 font-montserrat">Upcoming Visits</p>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => handleViewClient(client)}
                    className="flex-1 font-montserrat"
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    View
                  </Button>
                  <Button 
                    size="sm" 
                    onClick={() => handleAssignPackage(client)}
                    className="flex-1 font-montserrat"
                    style={{ backgroundColor: '#fe8e29', color: 'white' }}
                  >
                    <Package className="h-4 w-4 mr-1" />
                    {client.currentCarePackage ? 'Change' : 'Assign'}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredClients.length === 0 && (
          <Card className="text-center py-12">
            <CardContent>
              <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold font-montserrat mb-2" style={{ color: '#333333' }}>
                No clients found
              </h3>
              <p className="text-gray-600 font-montserrat">
                {searchTerm || filterRisk ? 'Try adjusting your search filters.' : 'Start by adding your first client.'}
              </p>
            </CardContent>
          </Card>
        )}

        {/* Care Package Selection Modal */}
        {showPackageSelection && selectedClient && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
              <CardHeader>
                <CardTitle className="font-montserrat font-bold" style={{ color: '#333333' }}>
                  Select Care Package for {selectedClient.user.firstName} {selectedClient.user.lastName}
                </CardTitle>
                <CardDescription className="font-montserrat">
                  Choose a care package that best fits the client's needs and medical conditions.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  {carePackages.filter(pkg => pkg.isActive).map((carePackage) => (
                    <Card key={carePackage.id} className="border-2 hover:border-primary cursor-pointer transition-colors">
                      <CardHeader>
                        <CardTitle className="flex items-center justify-between font-montserrat">
                          <span style={{ color: '#333333' }}>{carePackage.name}</span>
                          <Badge variant="outline" className="font-montserrat">
                            {carePackage.category}
                          </Badge>
                        </CardTitle>
                        <CardDescription className="font-montserrat">
                          {carePackage.description}
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-3">
                          <div className="flex justify-between text-sm">
                            <span className="font-montserrat">Base Hours/Week:</span>
                            <span className="font-montserrat font-semibold">{carePackage.baseHoursPerWeek}h</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="font-montserrat">Cost per Hour:</span>
                            <span className="font-montserrat font-semibold">₹{carePackage.baseCostPerHour}</span>
                          </div>
                          
                          {/* Included Services */}
                          <div>
                            <p className="font-semibold text-sm font-montserrat mb-2" style={{ color: '#333333' }}>
                              Included Services:
                            </p>
                            <div className="flex flex-wrap gap-1">
                              {carePackage.includedServices.slice(0, 3).map((service, idx) => (
                                <Badge key={idx} variant="secondary" className="text-xs font-montserrat">
                                  {service}
                                </Badge>
                              ))}
                              {carePackage.includedServices.length > 3 && (
                                <Badge variant="outline" className="text-xs font-montserrat">
                                  +{carePackage.includedServices.length - 3} more
                                </Badge>
                              )}
                            </div>
                          </div>

                          {/* Target Conditions */}
                          {carePackage.targetConditions?.length > 0 && (
                            <div>
                              <p className="font-semibold text-sm font-montserrat mb-2" style={{ color: '#333333' }}>
                                Target Conditions:
                              </p>
                              <div className="flex flex-wrap gap-1">
                                {carePackage.targetConditions.slice(0, 2).map((condition, idx) => (
                                  <Badge key={idx} className="text-xs font-montserrat" style={{ backgroundColor: '#88af49', color: 'white' }}>
                                    {condition}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}

                          <Button 
                            className="w-full font-montserrat"
                            onClick={() => assignPackageMutation.mutate({ 
                              clientId: selectedClient.id, 
                              packageId: carePackage.id 
                            })}
                            disabled={assignPackageMutation.isPending}
                            style={{ backgroundColor: '#389b8e', color: 'white' }}
                          >
                            {assignPackageMutation.isPending ? (
                              <>
                                <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                                Assigning...
                              </>
                            ) : (
                              <>
                                <CheckCircle className="h-4 w-4 mr-2" />
                                Select Package
                              </>
                            )}
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                <div className="flex justify-end gap-3">
                  <Button 
                    variant="outline" 
                    onClick={() => {
                      setShowPackageSelection(false);
                      setSelectedClient(null);
                    }}
                    className="font-montserrat"
                  >
                    Cancel
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>

      <CopyrightFooter className="px-4 py-8" />
    </div>
  );
}