import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { DollarSign } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface WageCalculatorProps {
  onWageCalculated?: (wage: WageCalculation) => void;
  defaultSalary?: number;
  defaultHours?: number;
  showTitle?: boolean;
}

interface WageCalculation {
  annualSalary: number;
  annualSalaryCapped: number;
  weeklyHours: number;
  totalAnnualHours: number;
  hourlyWage: number;
  currency: string;
}

export function WageCalculator({ 
  onWageCalculated, 
  defaultSalary = 24000, 
  defaultHours = 48, 
  showTitle = true 
}: WageCalculatorProps) {
  const { toast } = useToast();
  const [annualSalary, setAnnualSalary] = useState(defaultSalary);
  const [weeklyHours, setWeeklyHours] = useState(defaultHours);

  const wageMutation = useMutation({
    mutationFn: async (data: { annualSalary: number; weeklyHours: number }) => {
      const response = await apiRequest("POST", "/api/wage/compute", data);
      return response.json() as Promise<WageCalculation>;
    },
    onSuccess: (data) => {
      toast({
        title: "Wage Calculated",
        description: `Hourly rate: ₹${data.hourlyWage}/hr`,
      });
      onWageCalculated?.(data);
    },
    onError: (error: any) => {
      toast({
        title: "Calculation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleCalculate = () => {
    if (weeklyHours <= 0 || weeklyHours > 168) {
      toast({
        title: "Invalid Hours",
        description: "Please enter valid weekly hours (1-168).",
        variant: "destructive",
      });
      return;
    }
    wageMutation.mutate({ annualSalary, weeklyHours });
  };

  const cappedSalary = Math.min(annualSalary, 24000);
  const estimatedHourlyRate = cappedSalary / (weeklyHours * 52);

  return (
    <Card>
      {showTitle && (
        <CardHeader>
          <CardTitle className="flex items-center">
            <DollarSign className="h-5 w-5 mr-2" />
            Wage Calculator
          </CardTitle>
          <CardDescription>
            Calculate hourly wage based on annual salary (₹24,000 cap)
          </CardDescription>
        </CardHeader>
      )}
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="annual-salary">Annual Salary (₹)</Label>
          <Input
            id="annual-salary"
            type="number"
            min="0"
            value={annualSalary}
            onChange={(e) => setAnnualSalary(Number(e.target.value))}
            data-testid="input-annual-salary"
          />
          {annualSalary > 24000 && (
            <p className="text-xs text-orange-600">
              Amount will be capped at ₹24,000 (company policy)
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="weekly-hours">Weekly Hours</Label>
          <Input
            id="weekly-hours"
            type="number"
            min="1"
            max="168"
            value={weeklyHours}
            onChange={(e) => setWeeklyHours(Number(e.target.value))}
            data-testid="input-weekly-hours"
          />
          <p className="text-xs text-gray-500">
            Standard: 48 hours/week (₹9.62/hr at ₹24,000 cap)
          </p>
        </div>

        {weeklyHours > 0 && (
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="text-sm space-y-1">
              <div className="flex justify-between">
                <span>Capped Salary:</span>
                <span className="font-semibold">₹{cappedSalary.toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Annual Hours:</span>
                <span className="font-semibold">{(weeklyHours * 52).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>Est. Hourly Rate:</span>
                <span className="font-semibold">₹{estimatedHourlyRate.toFixed(2)}/hr</span>
              </div>
            </div>
          </div>
        )}

        <Button 
          onClick={handleCalculate}
          disabled={wageMutation.isPending || weeklyHours <= 0}
          className="w-full"
          data-testid="button-calculate-wage"
        >
          {wageMutation.isPending ? "Calculating..." : "Calculate Wage"}
        </Button>

        {wageMutation.data && (
          <div className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg space-y-2">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-gray-600 dark:text-gray-400">Hourly Rate:</span>
                <div className="font-semibold">₹{wageMutation.data.hourlyWage}/hr</div>
              </div>
              <div>
                <span className="text-gray-600 dark:text-gray-400">Annual Hours:</span>
                <div className="font-semibold">{wageMutation.data.totalAnnualHours}</div>
              </div>
              <div>
                <span className="text-gray-600 dark:text-gray-400">Capped Salary:</span>
                <div className="font-semibold">₹{wageMutation.data.annualSalaryCapped}</div>
              </div>
              <div>
                <span className="text-gray-600 dark:text-gray-400">Weekly Hours:</span>
                <div className="font-semibold">{wageMutation.data.weeklyHours}</div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}