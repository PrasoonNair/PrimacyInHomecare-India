import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Calculator, FileText, Clock, DollarSign, Users, TrendingUp, Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { ModernHeader } from "@/components/ui/modern-header";

interface WageCalculation {
  annualSalary: number;
  annualSalaryCapped: number;
  weeklyHours: number;
  totalAnnualHours: number;
  hourlyWage: number;
  currency: string;
}

interface PricingQuote {
  hours: number;
  hourlyRate: number;
  totalCost: number;
  currency: string;
  packageType: string;
}

interface SalaryRecommendation {
  id: string;
  userId: string;
  role: string;
  experienceYears?: number;
  currentSalary?: string;
  recommendedSalary: string;
  minSalary: string;
  maxSalary: string;
  hourlyRate: string;
  weeklyHours: number;
  calculationMethod?: string;
  performanceScore?: string;
  approvalStatus: string;
  createdAt: string;
}

function SalaryManagement() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Wage Calculator State
  const [wageForm, setWageForm] = useState({
    annualSalary: 24000,
    weeklyHours: 48,
  });

  // Pricing Calculator State
  const [pricingForm, setPricingForm] = useState({
    hours: 8,
  });

  // Salary Recommendation State
  const [recommendationForm, setRecommendationForm] = useState({
    userId: "",
    role: "care_team_member",
    experienceYears: 0,
    currentSalary: 0,
    performanceScore: 5,
  });

  // Wage Calculator Mutation
  const wageCalculatorMutation = useMutation({
    mutationFn: async (data: typeof wageForm) => {
      const response = await apiRequest("POST", "/api/wage/compute", data);
      return (response as any) as WageCalculation;
    },
    onSuccess: (data) => {
      toast({
        title: "Wage Calculated",
        description: `Hourly rate: ₹${data.hourlyWage}/hr (${data.currency})`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Calculation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Pricing Calculator Mutation
  const pricingCalculatorMutation = useMutation({
    mutationFn: async (data: typeof pricingForm) => {
      const response = await apiRequest("POST", "/api/pricing/quote", data);
      return (response as any) as PricingQuote;
    },
    onSuccess: (data) => {
      toast({
        title: "Quote Generated",
        description: `${data.packageType}: ₹${data.totalCost} (₹${data.hourlyRate}/hr)`,
      });
    },
    onError: (error: any) => {
      toast({
        title: "Quote Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Salary Recommendation Mutation
  const recommendationMutation = useMutation({
    mutationFn: async (data: typeof recommendationForm) => {
      const response = await apiRequest("POST", "/api/salary/recommend", data);
      return (response as any) as SalaryRecommendation;
    },
    onSuccess: () => {
      toast({
        title: "Salary Recommendation Created",
        description: "The recommendation has been saved and is pending approval.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/salary/recommendations"] });
      setRecommendationForm(prev => ({ ...prev, userId: "" }));
    },
    onError: (error: any) => {
      toast({
        title: "Recommendation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Fetch staff for recommendations
  const { data: staff = [] } = useQuery({
    queryKey: ["/api/users", { role: "care_team_member,implementor,administrator" }],
    retry: false,
  });

  // Handle wage calculation
  const handleWageCalculation = () => {
    wageCalculatorMutation.mutate(wageForm);
  };

  // Handle pricing calculation
  const handlePricingCalculation = () => {
    pricingCalculatorMutation.mutate(pricingForm);
  };

  // Handle salary recommendation
  const handleSalaryRecommendation = () => {
    if (!recommendationForm.userId) {
      toast({
        title: "Select Staff Member",
        description: "Please select a staff member for the recommendation.",
        variant: "destructive",
      });
      return;
    }
    recommendationMutation.mutate(recommendationForm);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <ModernHeader />
      
      <div className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Salary & Billing Management
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage staff salaries, calculate wages, and generate billing quotes based on Primacy's tiered pricing model.
          </p>
        </div>

        <Tabs defaultValue="calculators" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="calculators" data-testid="tab-calculators">
              <Calculator className="h-4 w-4 mr-2" />
              Calculators
            </TabsTrigger>
            <TabsTrigger value="recommendations" data-testid="tab-recommendations">
              <TrendingUp className="h-4 w-4 mr-2" />
              Recommendations
            </TabsTrigger>
            <TabsTrigger value="timesheets" data-testid="tab-timesheets">
              <Clock className="h-4 w-4 mr-2" />
              Timesheets
            </TabsTrigger>
            <TabsTrigger value="documentation" data-testid="tab-documentation">
              <FileText className="h-4 w-4 mr-2" />
              Documentation
            </TabsTrigger>
          </TabsList>

          <TabsContent value="calculators" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Wage Calculator */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <DollarSign className="h-5 w-5 mr-2" />
                    Staff Wage Calculator
                  </CardTitle>
                  <CardDescription>
                    Calculate hourly wage based on annual salary (₹24,000 cap)
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="annual-salary">Annual Salary (₹)</Label>
                    <Input
                      id="annual-salary"
                      type="number"
                      value={wageForm.annualSalary}
                      onChange={(e) => setWageForm(prev => ({ 
                        ...prev, 
                        annualSalary: Number(e.target.value) 
                      }))}
                      data-testid="input-annual-salary"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="weekly-hours">Weekly Hours</Label>
                    <Input
                      id="weekly-hours"
                      type="number"
                      value={wageForm.weeklyHours}
                      onChange={(e) => setWageForm(prev => ({ 
                        ...prev, 
                        weeklyHours: Number(e.target.value) 
                      }))}
                      data-testid="input-weekly-hours"
                    />
                  </div>

                  <Button 
                    onClick={handleWageCalculation}
                    disabled={wageCalculatorMutation.isPending}
                    className="w-full"
                    data-testid="button-calculate-wage"
                  >
                    {wageCalculatorMutation.isPending ? "Calculating..." : "Calculate Wage"}
                  </Button>

                  {wageCalculatorMutation.data && (
                    <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg space-y-2">
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600 dark:text-gray-400">Hourly Rate:</span>
                          <div className="font-semibold">₹{wageCalculatorMutation.data.hourlyWage}/hr</div>
                        </div>
                        <div>
                          <span className="text-gray-600 dark:text-gray-400">Annual Hours:</span>
                          <div className="font-semibold">{wageCalculatorMutation.data.totalAnnualHours}</div>
                        </div>
                        <div>
                          <span className="text-gray-600 dark:text-gray-400">Capped Salary:</span>
                          <div className="font-semibold">₹{wageCalculatorMutation.data.annualSalaryCapped}</div>
                        </div>
                        <div>
                          <span className="text-gray-600 dark:text-gray-400">Weekly Hours:</span>
                          <div className="font-semibold">{wageCalculatorMutation.data.weeklyHours}</div>
                        </div>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Pricing Calculator */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Calculator className="h-5 w-5 mr-2" />
                    Package Pricing Calculator
                  </CardTitle>
                  <CardDescription>
                    Calculate billing rates using Primacy's tiered pricing model
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="care-hours">Care Hours</Label>
                    <Input
                      id="care-hours"
                      type="number"
                      min="2"
                      max="24"
                      value={pricingForm.hours}
                      onChange={(e) => setPricingForm(prev => ({ 
                        ...prev, 
                        hours: Number(e.target.value) 
                      }))}
                      data-testid="input-care-hours"
                    />
                    <div className="text-xs text-gray-500 space-y-1">
                      <div>2-6 hrs: ₹300/hr | 8 hrs: ₹250/hr | 12 hrs: ₹180/hr | 24 hrs: ₹80/hr</div>
                      <div>Interpolation between 6-24 hrs: rate = 300 - ((300-80)/(24-6)) × (hours-6)</div>
                    </div>
                  </div>

                  <Button 
                    onClick={handlePricingCalculation}
                    disabled={pricingCalculatorMutation.isPending}
                    className="w-full"
                    data-testid="button-calculate-pricing"
                  >
                    {pricingCalculatorMutation.isPending ? "Calculating..." : "Generate Quote"}
                  </Button>

                  {pricingCalculatorMutation.data && (
                    <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg space-y-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Package Type:</span>
                        <Badge variant="secondary">{pricingCalculatorMutation.data.packageType}</Badge>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-600 dark:text-gray-400">Hourly Rate:</span>
                        <span className="font-semibold">₹{pricingCalculatorMutation.data.hourlyRate}/hr</span>
                      </div>
                      <Separator />
                      <div className="flex justify-between items-center text-lg font-bold">
                        <span>Total Cost:</span>
                        <span>₹{pricingCalculatorMutation.data.totalCost}</span>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Billing Rate Reference */}
            <Card>
              <CardHeader>
                <CardTitle>Billing Rate Reference</CardTitle>
                <CardDescription>
                  Primacy In-Home Care standard billing rates and wage structure
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-semibold mb-3">Package Billing Rates</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>2-6 hours (1:1 care):</span>
                        <span className="font-semibold">₹300/hr</span>
                      </div>
                      <div className="flex justify-between">
                        <span>8 hours:</span>
                        <span className="font-semibold">₹250/hr</span>
                      </div>
                      <div className="flex justify-between">
                        <span>12 hours:</span>
                        <span className="font-semibold">₹180/hr</span>
                      </div>
                      <div className="flex justify-between">
                        <span>24 hours:</span>
                        <span className="font-semibold">₹80/hr</span>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h4 className="font-semibold mb-3">Wage Structure</h4>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span>Max Annual Salary:</span>
                        <span className="font-semibold">₹24,000</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Standard Weekly Hours:</span>
                        <span className="font-semibold">48 hours</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Hourly Rate at Cap:</span>
                        <span className="font-semibold">₹9.62/hr</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Annual Working Hours:</span>
                        <span className="font-semibold">2,496 hours</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Formula:</span>
                        <span className="font-mono text-xs">₹24,000 ÷ 2,496 hrs</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="recommendations" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <TrendingUp className="h-5 w-5 mr-2" />
                  Generate Salary Recommendation
                </CardTitle>
                <CardDescription>
                  Calculate salary recommendations using Primacy wage logic (₹24,000 annual cap)
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="staff-select">Staff Member</Label>
                    <Select
                      value={recommendationForm.userId}
                      onValueChange={(value) => setRecommendationForm(prev => ({ 
                        ...prev, 
                        userId: value 
                      }))}
                    >
                      <SelectTrigger data-testid="select-staff-member">
                        <SelectValue placeholder="Select staff member" />
                      </SelectTrigger>
                      <SelectContent>
                        {(staff as any[]).map((member: any) => (
                          <SelectItem key={member.id} value={member.id}>
                            {member.firstName} {member.lastName} - {member.role}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="role-select">Role</Label>
                    <Select
                      value={recommendationForm.role}
                      onValueChange={(value) => setRecommendationForm(prev => ({ 
                        ...prev, 
                        role: value 
                      }))}
                    >
                      <SelectTrigger data-testid="select-role">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="care_team_member">Care Team Member</SelectItem>
                        <SelectItem value="nurse">Nurse</SelectItem>
                        <SelectItem value="supervisor">Supervisor</SelectItem>
                        <SelectItem value="implementor">Implementor</SelectItem>
                        <SelectItem value="administrator">Administrator</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="experience">Experience (Years)</Label>
                    <Input
                      id="experience"
                      type="number"
                      min="0"
                      max="50"
                      value={recommendationForm.experienceYears}
                      onChange={(e) => setRecommendationForm(prev => ({ 
                        ...prev, 
                        experienceYears: Number(e.target.value) 
                      }))}
                      data-testid="input-experience"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="current-salary">Current Salary (₹)</Label>
                    <Input
                      id="current-salary"
                      type="number"
                      min="0"
                      value={recommendationForm.currentSalary}
                      onChange={(e) => setRecommendationForm(prev => ({ 
                        ...prev, 
                        currentSalary: Number(e.target.value) 
                      }))}
                      data-testid="input-current-salary"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="performance">Performance Score (1-10)</Label>
                    <Input
                      id="performance"
                      type="number"
                      min="1"
                      max="10"
                      value={recommendationForm.performanceScore}
                      onChange={(e) => setRecommendationForm(prev => ({ 
                        ...prev, 
                        performanceScore: Number(e.target.value) 
                      }))}
                      data-testid="input-performance"
                    />
                  </div>
                </div>

                <Button 
                  onClick={handleSalaryRecommendation}
                  disabled={recommendationMutation.isPending}
                  className="w-full"
                  data-testid="button-generate-recommendation"
                >
                  {recommendationMutation.isPending ? "Generating..." : "Generate Recommendation"}
                </Button>

                {/* Salary Calculation Guide */}
                <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg">
                  <h4 className="font-semibold text-amber-900 dark:text-amber-100 mb-2">
                    Salary Calculation Logic (Based on Primacy Wage Document)
                  </h4>
                  <div className="text-sm space-y-2 text-amber-800 dark:text-amber-200">
                    <div><strong>Base Salaries:</strong></div>
                    <div className="ml-4 space-y-1">
                      <div>• Care Team Members: ₹18,000/year</div>
                      <div>• Nurses: ₹50,000/year (capped at ₹24,000)</div>
                      <div>• Supervisors: ₹35,000/year (capped at ₹24,000)</div>
                    </div>
                    <div><strong>Adjustments:</strong></div>
                    <div className="ml-4 space-y-1">
                      <div>• Experience: +₹1,000 per year</div>
                      <div>• Performance: ±5% per point from baseline (5)</div>
                      <div>• Annual salary capped at ₹24,000</div>
                    </div>
                    <div><strong>Hourly Rate Formula:</strong></div>
                    <div className="ml-4 font-mono text-xs space-y-1">
                      <div>hourly_wage = min(annual_salary, 24000) / (weekly_hours × 52)</div>
                      <div><strong>Examples:</strong></div>
                      <div>• ₹18,000 @ 48 hrs/week = ₹7.21/hr</div>
                      <div>• ₹24,000 @ 48 hrs/week = ₹9.62/hr</div>
                      <div>• ₹24,000 @ 36 hrs/week = ₹12.82/hr</div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="timesheets" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Clock className="h-5 w-5 mr-2" />
                  Timesheet Management
                </CardTitle>
                <CardDescription>
                  Track work hours and calculate earnings based on hourly rates
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Clock className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    Timesheet Feature Coming Soon
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    Advanced timesheet management with shift tracking, overtime calculation, and approval workflows.
                  </p>
                  <Button variant="outline" data-testid="button-notify-timesheet">
                    Notify When Available
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="documentation" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <FileText className="h-5 w-5 mr-2" />
                  Compliance Documentation
                </CardTitle>
                <CardDescription>
                  Upload and manage salary-related documentation for compliance and verification
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border-2 border-dashed border-gray-300 dark:border-gray-700 rounded-lg p-8 text-center">
                  <Upload className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    Upload Documents
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    Upload salary contracts, wage agreements, and compliance documentation
                  </p>
                  <Button data-testid="button-upload-document">
                    <Upload className="h-4 w-4 mr-2" />
                    Choose Files
                  </Button>
                </div>

                <div className="space-y-3">
                  <h4 className="font-semibold">Document Categories</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {[
                      "Employment Contracts",
                      "Wage Agreements", 
                      "Performance Reviews",
                      "Salary Adjustments",
                      "Compliance Reports",
                      "Tax Documentation"
                    ].map((category) => (
                      <div key={category} className="flex items-center p-3 border rounded-lg">
                        <FileText className="h-4 w-4 mr-3 text-gray-400" />
                        <span className="text-sm">{category}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}

export default SalaryManagement;