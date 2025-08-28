import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Calculator, TrendingUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface BillingCalculatorProps {
  onQuoteGenerated?: (quote: PricingQuote) => void;
  defaultHours?: number;
  showTitle?: boolean;
}

interface PricingQuote {
  hours: number;
  hourlyRate: number;
  totalCost: number;
  currency: string;
  packageType: string;
}

export function BillingCalculator({ 
  onQuoteGenerated, 
  defaultHours = 8, 
  showTitle = true 
}: BillingCalculatorProps) {
  const { toast } = useToast();
  const [hours, setHours] = useState(defaultHours);

  const pricingMutation = useMutation({
    mutationFn: async (hoursInput: number) => {
      const response = await apiRequest("POST", "/api/pricing/quote", { hours: hoursInput });
      return response.json() as Promise<PricingQuote>;
    },
    onSuccess: (data) => {
      toast({
        title: "Quote Generated",
        description: `${data.packageType}: ₹${data.totalCost} (₹${data.hourlyRate}/hr)`,
      });
      onQuoteGenerated?.(data);
    },
    onError: (error: any) => {
      toast({
        title: "Quote Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleCalculate = () => {
    if (hours < 2 || hours > 24) {
      toast({
        title: "Invalid Hours",
        description: "Please enter hours between 2 and 24.",
        variant: "destructive",
      });
      return;
    }
    pricingMutation.mutate(hours);
  };

  const getRateInfo = (hours: number) => {
    if (hours <= 6) return { rate: 300, type: "1:1 Care" };
    if (hours === 8) return { rate: 250, type: "8-Hour Package" };
    if (hours === 12) return { rate: 180, type: "12-Hour Package" };
    if (hours === 24) return { rate: 80, type: "24-Hour Package" };
    
    // Interpolated rate
    const interpolatedRate = 300 - ((300 - 80) / (24 - 6)) * (hours - 6);
    return { rate: Math.round(interpolatedRate), type: "Custom Package" };
  };

  const rateInfo = getRateInfo(hours);

  return (
    <Card>
      {showTitle && (
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calculator className="h-5 w-5 mr-2" />
            Billing Calculator
          </CardTitle>
          <CardDescription>
            Calculate billing using Primacy's tiered pricing model
          </CardDescription>
        </CardHeader>
      )}
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="hours-input">Care Hours</Label>
          <Input
            id="hours-input"
            type="number"
            min="2"
            max="24"
            value={hours}
            onChange={(e) => setHours(Number(e.target.value))}
            data-testid="input-billing-hours"
          />
          <div className="text-xs text-gray-500">
            <div className="grid grid-cols-2 gap-2">
              <div>2-6 hrs: ₹300/hr</div>
              <div>8 hrs: ₹250/hr</div>
              <div>12 hrs: ₹180/hr</div>
              <div>24 hrs: ₹80/hr</div>
            </div>
          </div>
        </div>

        {hours >= 2 && hours <= 24 && (
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="flex justify-between items-center mb-2">
              <span className="text-sm font-medium">Preview:</span>
              <Badge variant="secondary">{rateInfo.type}</Badge>
            </div>
            <div className="text-lg font-semibold">
              ₹{rateInfo.rate}/hr × {hours} hrs = ₹{rateInfo.rate * hours}
            </div>
          </div>
        )}

        <Button 
          onClick={handleCalculate}
          disabled={pricingMutation.isPending || hours < 2 || hours > 24}
          className="w-full"
          data-testid="button-calculate-billing"
        >
          {pricingMutation.isPending ? "Calculating..." : "Calculate Quote"}
        </Button>

        {pricingMutation.data && (
          <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">Package Type:</span>
              <Badge variant="secondary">{pricingMutation.data.packageType}</Badge>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600 dark:text-gray-400">Hourly Rate:</span>
              <span className="font-semibold">₹{pricingMutation.data.hourlyRate}/hr</span>
            </div>
            <Separator />
            <div className="flex justify-between items-center text-lg font-bold">
              <span>Total Cost:</span>
              <span>₹{pricingMutation.data.totalCost}</span>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}