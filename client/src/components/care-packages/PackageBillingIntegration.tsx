import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Calculator, Clock, DollarSign } from "lucide-react";
import { BillingCalculator } from "@/components/salary/BillingCalculator";

interface CarePackage {
  id: string;
  name: string;
  hoursPerWeek: number;
  description: string;
  services: string[];
  billingRate?: number;
  totalCost?: number;
}

interface PackageBillingIntegrationProps {
  packages: CarePackage[];
  onPackageSelect?: (packageId: string, cost: number) => void;
  selectedPackageId?: string;
}

export function PackageBillingIntegration({ 
  packages, 
  onPackageSelect, 
  selectedPackageId 
}: PackageBillingIntegrationProps) {
  const [enhancedPackages, setEnhancedPackages] = useState<CarePackage[]>([]);
  const [showCalculator, setShowCalculator] = useState(false);

  // Calculate billing for each package
  useEffect(() => {
    const calculatePackageBilling = (hours: number) => {
      if (hours <= 6) return { rate: 300, type: "1:1 Care" };
      if (hours === 8) return { rate: 250, type: "8-Hour Package" };
      if (hours === 12) return { rate: 180, type: "12-Hour Package" };
      if (hours === 24) return { rate: 80, type: "24-Hour Package" };
      
      // Interpolated rate for custom hours
      const interpolatedRate = 300 - ((300 - 80) / (24 - 6)) * (hours - 6);
      return { rate: Math.round(interpolatedRate), type: "Custom Package" };
    };

    const enhanced = packages.map(pkg => {
      const billing = calculatePackageBilling(pkg.hoursPerWeek);
      return {
        ...pkg,
        billingRate: billing.rate,
        totalCost: billing.rate * pkg.hoursPerWeek
      };
    });

    setEnhancedPackages(enhanced);
  }, [packages]);

  const getPackageColor = (hours: number) => {
    if (hours <= 6) return "bg-blue-50 border-blue-200 dark:bg-blue-900/20";
    if (hours === 8) return "bg-green-50 border-green-200 dark:bg-green-900/20";
    if (hours === 12) return "bg-orange-50 border-orange-200 dark:bg-orange-900/20";
    if (hours === 24) return "bg-purple-50 border-purple-200 dark:bg-purple-900/20";
    return "bg-gray-50 border-gray-200 dark:bg-gray-900/20";
  };

  const getPackageBadgeColor = (hours: number) => {
    if (hours <= 6) return "bg-blue-100 text-blue-800";
    if (hours === 8) return "bg-green-100 text-green-800";
    if (hours === 12) return "bg-orange-100 text-orange-800";
    if (hours === 24) return "bg-purple-100 text-purple-800";
    return "bg-gray-100 text-gray-800";
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center">
              <DollarSign className="h-5 w-5 mr-2" />
              Care Package Billing
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowCalculator(!showCalculator)}
              data-testid="button-toggle-calculator"
            >
              <Calculator className="h-4 w-4 mr-2" />
              {showCalculator ? "Hide" : "Show"} Calculator
            </Button>
          </CardTitle>
          <CardDescription>
            Pre-configured care packages with integrated billing based on Primacy's tiered pricing model
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {showCalculator && (
            <div className="mb-6">
              <BillingCalculator showTitle={false} />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {enhancedPackages.map((pkg) => (
              <Card 
                key={pkg.id} 
                className={`transition-all cursor-pointer ${
                  selectedPackageId === pkg.id 
                    ? "ring-2 ring-blue-500 border-blue-500" 
                    : "hover:shadow-md"
                } ${getPackageColor(pkg.hoursPerWeek)}`}
                onClick={() => onPackageSelect?.(pkg.id, pkg.totalCost || 0)}
                data-testid={`package-card-${pkg.id}`}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{pkg.name}</CardTitle>
                    <Badge 
                      className={getPackageBadgeColor(pkg.hoursPerWeek)}
                      data-testid={`package-badge-${pkg.id}`}
                    >
                      {pkg.hoursPerWeek}h/week
                    </Badge>
                  </div>
                  <CardDescription className="text-sm">
                    {pkg.description}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Hourly Rate:</span>
                      <span className="font-semibold">₹{pkg.billingRate}/hr</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Weekly Hours:</span>
                      <span className="font-semibold">{pkg.hoursPerWeek} hrs</span>
                    </div>
                    <Separator />
                    <div className="flex items-center justify-between">
                      <span className="font-medium">Weekly Cost:</span>
                      <span className="text-lg font-bold text-green-600">
                        ₹{pkg.totalCost?.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  {pkg.services.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        Included Services:
                      </div>
                      <div className="flex flex-wrap gap-1">
                        {pkg.services.slice(0, 3).map((service, index) => (
                          <Badge 
                            key={index} 
                            variant="secondary" 
                            className="text-xs"
                          >
                            {service}
                          </Badge>
                        ))}
                        {pkg.services.length > 3 && (
                          <Badge variant="secondary" className="text-xs">
                            +{pkg.services.length - 3} more
                          </Badge>
                        )}
                      </div>
                    </div>
                  )}

                  <div className="pt-2">
                    <div className="text-xs text-gray-500 flex items-center">
                      <Clock className="h-3 w-3 mr-1" />
                      Monthly: ₹{((pkg.totalCost || 0) * 4.33).toLocaleString()}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {enhancedPackages.length === 0 && (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <DollarSign className="h-12 w-12 mx-auto mb-4 opacity-50" />
              <p>No care packages available</p>
              <p className="text-sm">Contact your administrator to set up care packages</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Pricing Model Reference</CardTitle>
          <CardDescription>
            Primacy In-Home Care standardized billing rates
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="font-semibold text-blue-800 dark:text-blue-200">₹300/hr</div>
              <div className="text-gray-600 dark:text-gray-400">2-6 hours</div>
              <div className="text-xs">1:1 Care</div>
            </div>
            <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
              <div className="font-semibold text-green-800 dark:text-green-200">₹250/hr</div>
              <div className="text-gray-600 dark:text-gray-400">8 hours</div>
              <div className="text-xs">Extended Care</div>
            </div>
            <div className="text-center p-3 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
              <div className="font-semibold text-orange-800 dark:text-orange-200">₹180/hr</div>
              <div className="text-gray-600 dark:text-gray-400">12 hours</div>
              <div className="text-xs">Day Shift</div>
            </div>
            <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
              <div className="font-semibold text-purple-800 dark:text-purple-200">₹80/hr</div>
              <div className="text-gray-600 dark:text-gray-400">24 hours</div>
              <div className="text-xs">Live-in Care</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}