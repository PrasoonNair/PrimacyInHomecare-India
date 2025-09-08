import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Edit, Save, Package, DollarSign, Settings, Crown, Star, Award } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface CarePackage {
  id: string;
  tier: 'bronze' | 'silver' | 'gold';
  name: string;
  description: string;
  features: string[];
  staffRequirements: {
    caregiver: boolean;
    coordinator: boolean;
    onCallNurse: boolean;
    doctorAccess: boolean;
  };
  serviceInclusions: {
    personalCare: boolean;
    medicationManagement: boolean;
    coordinatedCare: boolean;
    emergencySupport: boolean;
    hospitalCoordination: boolean;
    weeklyMeetings: boolean;
    monthlyReviews: boolean;
  };
  autoRecommendCriteria: {
    maxServices: number;
    requiresCoordination: boolean;
    highRisk: boolean;
    medicalDependency: boolean;
  };
  isActive: boolean;
  sortOrder: number;
}

interface PackagePricing {
  id: string;
  packageId: string;
  franchiseId?: string;
  districtId?: string;
  branchId?: string;
  hourlyRate: number;
  monthlyRate: number;
  annualRate: number;
  setupFee: number;
  depositAmount: number;
  currency: string;
  isActive: boolean;
}

const DEFAULT_PACKAGES = [
  {
    tier: 'bronze',
    name: 'Bronze Package - Basic In-Home Care',
    description: '1:1 in-home care support with daily living assistance and medication reminders',
    features: [
      'Personal care assistance',
      'Mobility support', 
      'Feeding assistance',
      'Hygiene support',
      'Medication reminders',
      'Care notes with live family access'
    ],
    staffRequirements: {
      caregiver: true,
      coordinator: false,
      onCallNurse: false,
      doctorAccess: false
    },
    serviceInclusions: {
      personalCare: true,
      medicationManagement: true,
      coordinatedCare: false,
      emergencySupport: false,
      hospitalCoordination: false,
      weeklyMeetings: false,
      monthlyReviews: false
    },
    autoRecommendCriteria: {
      maxServices: 2,
      requiresCoordination: false,
      highRisk: false,
      medicalDependency: false
    },
    isActive: true,
    sortOrder: 1
  },
  {
    tier: 'silver',
    name: 'Silver Package - Enhanced Care + Coordination',
    description: 'All Bronze features plus support coordination and integrated care plan monitoring',
    features: [
      'All Bronze package features',
      'Support coordination by social worker/nurse',
      'Integrated care plan monitoring',
      'Monthly family meetings',
      'CMS scheduling with auto-reminders',
      'Weekly progress checks',
      'Bundled add-on services at discounted rates'
    ],
    staffRequirements: {
      caregiver: true,
      coordinator: true,
      onCallNurse: false,
      doctorAccess: false
    },
    serviceInclusions: {
      personalCare: true,
      medicationManagement: true,
      coordinatedCare: true,
      emergencySupport: false,
      hospitalCoordination: false,
      weeklyMeetings: true,
      monthlyReviews: true
    },
    autoRecommendCriteria: {
      maxServices: 4,
      requiresCoordination: true,
      highRisk: false,
      medicalDependency: false
    },
    isActive: true,
    sortOrder: 2
  },
  {
    tier: 'gold',
    name: 'Gold Package - Premium 360° Care',
    description: 'Complete care solution with 24/7 support, priority services, and comprehensive coordination',
    features: [
      'All Silver package features',
      '24/7 emergency hotline',
      'Priority doctor/nurse home visits (4 hours)',
      'Regular wellness checks (BP, sugar, vitals)',
      'End-to-end hospital coordination',
      'Crisis escalation workflows',
      'Yearly subscription options',
      'Premium family support'
    ],
    staffRequirements: {
      caregiver: true,
      coordinator: true,
      onCallNurse: true,
      doctorAccess: true
    },
    serviceInclusions: {
      personalCare: true,
      medicationManagement: true,
      coordinatedCare: true,
      emergencySupport: true,
      hospitalCoordination: true,
      weeklyMeetings: true,
      monthlyReviews: true
    },
    autoRecommendCriteria: {
      maxServices: 999,
      requiresCoordination: true,
      highRisk: true,
      medicalDependency: true
    },
    isActive: true,
    sortOrder: 3
  }
];

export default function PackageManagement() {
  const { toast } = useToast();
  const [selectedPackage, setSelectedPackage] = useState<CarePackage | null>(null);
  const [editingPackage, setEditingPackage] = useState<CarePackage | null>(null);
  const [editingPricing, setEditingPricing] = useState<PackagePricing | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isPricingOpen, setIsPricingOpen] = useState(false);

  // Fetch packages
  const { data: packages = [], isLoading } = useQuery({
    queryKey: ['/api/care-packages'],
    queryFn: async () => {
      const res = await fetch('/api/care-packages', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      return res.json();
    }
  });

  // Fetch pricing
  const { data: pricing = [] } = useQuery({
    queryKey: ['/api/package-pricing'],
    queryFn: async () => {
      const res = await fetch('/api/package-pricing', {
        headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
      });
      return res.json();
    }
  });

  // Initialize packages mutation
  const initializePackagesMutation = useMutation({
    mutationFn: async () => {
      const promises = DEFAULT_PACKAGES.map(pkg => 
        apiRequest('/api/care-packages', {
          method: 'POST',
          body: JSON.stringify(pkg)
        })
      );
      return Promise.all(promises);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/care-packages'] });
      toast({
        title: "Packages initialized",
        description: "Default care packages have been created successfully"
      });
    }
  });

  // Update package mutation
  const updatePackageMutation = useMutation({
    mutationFn: async (pkg: CarePackage) => {
      return apiRequest(`/api/care-packages/${pkg.id}`, {
        method: 'PUT',
        body: JSON.stringify(pkg)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/care-packages'] });
      setIsEditOpen(false);
      toast({
        title: "Package updated",
        description: "The care package has been updated successfully"
      });
    }
  });

  // Create pricing mutation
  const createPricingMutation = useMutation({
    mutationFn: async (pricingData: any) => {
      return apiRequest('/api/package-pricing', {
        method: 'POST',
        body: JSON.stringify(pricingData)
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/package-pricing'] });
      setIsPricingOpen(false);
      toast({
        title: "Pricing created",
        description: "Package pricing has been set successfully"
      });
    }
  });

  const tierIcons = {
    bronze: Award,
    silver: Star,
    gold: Crown
  };

  const tierColors = {
    bronze: 'bg-amber-100 text-amber-800 border-amber-200',
    silver: 'bg-gray-100 text-gray-800 border-gray-200',
    gold: 'bg-yellow-100 text-yellow-800 border-yellow-200'
  };

  const getPackagePricing = (packageId: string) => {
    return pricing.filter((p: PackagePricing) => p.packageId === packageId);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Package Management</h1>
          <p className="text-muted-foreground">Configure Bronze, Silver, and Gold care packages</p>
        </div>
        <div className="space-x-2">
          {packages.length === 0 && (
            <Button onClick={() => initializePackagesMutation.mutate()} variant="outline">
              <Plus className="h-4 w-4 mr-2" />
              Initialize Default Packages
            </Button>
          )}
          <Dialog open={isPricingOpen} onOpenChange={setIsPricingOpen}>
            <DialogTrigger asChild>
              <Button>
                <DollarSign className="h-4 w-4 mr-2" />
                Add Pricing
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Add Package Pricing</DialogTitle>
                <DialogDescription>Configure pricing for a care package</DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Package</Label>
                  <Select 
                    value={editingPricing?.packageId || ""} 
                    onValueChange={(value) => setEditingPricing(prev => ({ ...prev!, packageId: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select package" />
                    </SelectTrigger>
                    <SelectContent>
                      {packages.map((pkg: CarePackage) => (
                        <SelectItem key={pkg.id} value={pkg.id}>
                          {pkg.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Hourly Rate (₹)</Label>
                    <Input
                      type="number"
                      value={editingPricing?.hourlyRate || ""}
                      onChange={(e) => setEditingPricing(prev => ({ ...prev!, hourlyRate: Number(e.target.value) }))}
                      placeholder="275"
                    />
                  </div>
                  <div>
                    <Label>Monthly Rate (₹)</Label>
                    <Input
                      type="number"
                      value={editingPricing?.monthlyRate || ""}
                      onChange={(e) => setEditingPricing(prev => ({ ...prev!, monthlyRate: Number(e.target.value) }))}
                      placeholder="15000"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Setup Fee (₹)</Label>
                    <Input
                      type="number"
                      value={editingPricing?.setupFee || ""}
                      onChange={(e) => setEditingPricing(prev => ({ ...prev!, setupFee: Number(e.target.value) }))}
                      placeholder="500"
                    />
                  </div>
                  <div>
                    <Label>Deposit (₹)</Label>
                    <Input
                      type="number"
                      value={editingPricing?.depositAmount || ""}
                      onChange={(e) => setEditingPricing(prev => ({ ...prev!, depositAmount: Number(e.target.value) }))}
                      placeholder="5000"
                    />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsPricingOpen(false)}>
                  Cancel
                </Button>
                <Button 
                  onClick={() => createPricingMutation.mutate({
                    ...editingPricing,
                    currency: 'INR',
                    isActive: true
                  })}
                  disabled={!editingPricing?.packageId}
                >
                  Save Pricing
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
        </div>
      ) : (
        <Tabs defaultValue="packages">
          <TabsList>
            <TabsTrigger value="packages">Care Packages</TabsTrigger>
            <TabsTrigger value="pricing">Pricing Configuration</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="packages">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {packages.map((pkg: CarePackage) => {
                const TierIcon = tierIcons[pkg.tier as keyof typeof tierIcons];
                return (
                  <Card key={pkg.id} className={`relative ${tierColors[pkg.tier as keyof typeof tierColors]}`} data-testid={`card-package-${pkg.tier}`}>
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center space-x-2">
                          <TierIcon className="h-6 w-6" />
                          <div>
                            <CardTitle className="text-lg">{pkg.name}</CardTitle>
                            <CardDescription className="text-sm">
                              {pkg.description}
                            </CardDescription>
                          </div>
                        </div>
                        <Badge variant={pkg.isActive ? "default" : "secondary"}>
                          {pkg.isActive ? "Active" : "Inactive"}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div>
                          <h4 className="font-medium text-sm mb-2">Key Features</h4>
                          <ul className="text-xs space-y-1">
                            {pkg.features?.slice(0, 3).map((feature, idx) => (
                              <li key={idx} className="flex items-center">
                                <span className="w-1 h-1 bg-current rounded-full mr-2"></span>
                                {feature}
                              </li>
                            ))}
                            {pkg.features?.length > 3 && (
                              <li className="text-muted-foreground">
                                +{pkg.features.length - 3} more features
                              </li>
                            )}
                          </ul>
                        </div>
                        
                        <div className="pt-2 border-t">
                          <div className="flex justify-between text-xs">
                            <span className="font-medium">Staff Requirements:</span>
                          </div>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {pkg.staffRequirements?.caregiver && (
                              <Badge variant="outline" className="text-xs">Caregiver</Badge>
                            )}
                            {pkg.staffRequirements?.coordinator && (
                              <Badge variant="outline" className="text-xs">Coordinator</Badge>
                            )}
                            {pkg.staffRequirements?.onCallNurse && (
                              <Badge variant="outline" className="text-xs">On-call Nurse</Badge>
                            )}
                            {pkg.staffRequirements?.doctorAccess && (
                              <Badge variant="outline" className="text-xs">Doctor Access</Badge>
                            )}
                          </div>
                        </div>

                        <div className="flex space-x-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => {
                              setEditingPackage(pkg);
                              setIsEditOpen(true);
                            }}
                          >
                            <Edit className="h-4 w-4 mr-1" />
                            Edit
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => {
                              setEditingPricing({
                                id: '',
                                packageId: pkg.id,
                                hourlyRate: 0,
                                monthlyRate: 0,
                                annualRate: 0,
                                setupFee: 0,
                                depositAmount: 0,
                                currency: 'INR',
                                isActive: true
                              });
                              setIsPricingOpen(true);
                            }}
                          >
                            <DollarSign className="h-4 w-4 mr-1" />
                            Pricing
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="pricing">
            <div className="space-y-6">
              {packages.map((pkg: CarePackage) => {
                const packagePricing = getPackagePricing(pkg.id);
                const TierIcon = tierIcons[pkg.tier as keyof typeof tierIcons];
                
                return (
                  <Card key={pkg.id}>
                    <CardHeader>
                      <div className="flex items-center space-x-2">
                        <TierIcon className="h-5 w-5" />
                        <CardTitle>{pkg.name}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      {packagePricing.length === 0 ? (
                        <div className="text-center py-8 text-muted-foreground">
                          <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
                          <p>No pricing configured for this package</p>
                          <Button 
                            className="mt-4" 
                            variant="outline"
                            onClick={() => {
                              setEditingPricing({
                                id: '',
                                packageId: pkg.id,
                                hourlyRate: pkg.tier === 'bronze' ? 275 : pkg.tier === 'silver' ? 350 : 425,
                                monthlyRate: pkg.tier === 'bronze' ? 15000 : pkg.tier === 'silver' ? 19500 : 24000,
                                annualRate: 0,
                                setupFee: 500,
                                depositAmount: 5000,
                                currency: 'INR',
                                isActive: true
                              });
                              setIsPricingOpen(true);
                            }}
                          >
                            Add Pricing
                          </Button>
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                          {packagePricing.map((price: PackagePricing) => (
                            <div key={price.id} className="border rounded-lg p-4">
                              <div className="text-sm font-medium mb-2">
                                {price.franchiseId ? 'Franchise Pricing' : 'Standard Pricing'}
                              </div>
                              <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                  <span>Hourly:</span>
                                  <span className="font-medium">₹{price.hourlyRate}</span>
                                </div>
                                <div className="flex justify-between">
                                  <span>Monthly:</span>
                                  <span className="font-medium">₹{price.monthlyRate}</span>
                                </div>
                                {price.setupFee > 0 && (
                                  <div className="flex justify-between">
                                    <span>Setup:</span>
                                    <span className="font-medium">₹{price.setupFee}</span>
                                  </div>
                                )}
                                {price.depositAmount > 0 && (
                                  <div className="flex justify-between">
                                    <span>Deposit:</span>
                                    <span className="font-medium">₹{price.depositAmount}</span>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="analytics">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Package Distribution</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-muted-foreground">
                    <Package className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Package analytics will appear here once clients start selecting packages</p>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Revenue by Package</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-muted-foreground">
                    <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Revenue analytics will appear here once billing starts</p>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Auto-Recommendations</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-center py-8 text-muted-foreground">
                    <Settings className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>Recommendation accuracy will appear here once the system starts making recommendations</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      )}

      {/* Edit Package Dialog */}
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Edit Care Package</DialogTitle>
            <DialogDescription>
              Modify the package configuration and features
            </DialogDescription>
          </DialogHeader>
          {editingPackage && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Package Name</Label>
                  <Input
                    value={editingPackage.name}
                    onChange={(e) => setEditingPackage({ ...editingPackage, name: e.target.value })}
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Switch
                    checked={editingPackage.isActive}
                    onCheckedChange={(checked) => setEditingPackage({ ...editingPackage, isActive: checked })}
                  />
                  <Label>Active</Label>
                </div>
              </div>
              
              <div>
                <Label>Description</Label>
                <Textarea
                  value={editingPackage.description}
                  onChange={(e) => setEditingPackage({ ...editingPackage, description: e.target.value })}
                  rows={3}
                />
              </div>

              <div>
                <Label>Features (one per line)</Label>
                <Textarea
                  value={editingPackage.features?.join('\n') || ''}
                  onChange={(e) => setEditingPackage({ 
                    ...editingPackage, 
                    features: e.target.value.split('\n').filter(f => f.trim()) 
                  })}
                  rows={6}
                  placeholder="Enter each feature on a new line"
                />
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div>
                  <Label className="text-base font-medium">Staff Requirements</Label>
                  <div className="space-y-3 mt-2">
                    {Object.entries(editingPackage.staffRequirements || {}).map(([key, value]) => (
                      <div key={key} className="flex items-center space-x-2">
                        <Switch
                          checked={value}
                          onCheckedChange={(checked) => setEditingPackage({
                            ...editingPackage,
                            staffRequirements: {
                              ...editingPackage.staffRequirements,
                              [key]: checked
                            }
                          })}
                        />
                        <Label className="capitalize">
                          {key.replace(/([A-Z])/g, ' $1').toLowerCase()}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <Label className="text-base font-medium">Service Inclusions</Label>
                  <div className="space-y-3 mt-2">
                    {Object.entries(editingPackage.serviceInclusions || {}).map(([key, value]) => (
                      <div key={key} className="flex items-center space-x-2">
                        <Switch
                          checked={value}
                          onCheckedChange={(checked) => setEditingPackage({
                            ...editingPackage,
                            serviceInclusions: {
                              ...editingPackage.serviceInclusions,
                              [key]: checked
                            }
                          })}
                        />
                        <Label className="capitalize">
                          {key.replace(/([A-Z])/g, ' $1').toLowerCase()}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEditOpen(false)}>
              Cancel
            </Button>
            <Button onClick={() => updatePackageMutation.mutate(editingPackage!)}>
              <Save className="h-4 w-4 mr-2" />
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}