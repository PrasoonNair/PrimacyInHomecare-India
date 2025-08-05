import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, Minus } from "lucide-react";

interface KPIData {
  referralSLA: number;
  clientSatisfaction: number;
  staffCompliance: number;
  paymentCollection: number;
}

interface KPIMetric {
  name: string;
  current: string;
  target: string;
  status: "on_target" | "below_target" | "above_target";
  trend: number;
}

export default function KPITracker() {
  const { data: kpiData, isLoading } = useQuery<KPIData>({
    queryKey: ["/api/dashboard/kpi"],
  });

  const CircularProgress = ({ percentage, color, size = 80 }: { 
    percentage: number; 
    color: string; 
    size?: number;
  }) => {
    const strokeWidth = 8;
    const radius = (size - strokeWidth) / 2;
    const circumference = radius * 2 * Math.PI;
    const strokeDashoffset = circumference - (percentage / 100) * circumference;

    return (
      <div className="relative inline-flex items-center justify-center">
        <svg width={size} height={size} className="transform -rotate-90">
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke="#E5E7EB"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={color}
            strokeWidth={strokeWidth}
            fill="transparent"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            className="transition-all duration-500"
          />
        </svg>
        <span className="absolute text-lg font-bold text-gray-900">
          {percentage}%
        </span>
      </div>
    );
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "on_target": return "bg-success/20 text-success";
      case "above_target": return "bg-success/20 text-success";
      case "below_target": return "bg-warning/20 text-warning";
      default: return "bg-gray-200 text-gray-700";
    }
  };

  const getTrendIcon = (trend: number) => {
    if (trend > 0) return <TrendingUp className="w-3 h-3" />;
    if (trend < 0) return <TrendingDown className="w-3 h-3" />;
    return <Minus className="w-3 h-3" />;
  };

  const getTrendColor = (trend: number) => {
    if (trend > 0) return "text-success";
    if (trend < 0) return "text-error";
    return "text-gray-500";
  };

  const kpiMetrics: KPIMetric[] = [
    {
      name: "Referral allocation within 24 hours",
      current: kpiData ? `${Math.round(kpiData.referralSLA)}%` : "0%",
      target: "95%",
      status: kpiData && kpiData.referralSLA >= 95 ? "on_target" : "below_target",
      trend: 5
    },
    {
      name: "Care team onboarding within 5 days",
      current: "100%",
      target: "100%",
      status: "on_target",
      trend: 0
    },
    {
      name: "Invoice accuracy rate",
      current: "98%",
      target: "98%",
      status: "on_target",
      trend: 2
    },
    {
      name: "Client satisfaction score",
      current: kpiData ? `${Math.round(kpiData.clientSatisfaction)}%` : "0%",
      target: "85%",
      status: kpiData && kpiData.clientSatisfaction >= 85 ? "on_target" : "below_target",
      trend: 3
    }
  ];

  if (isLoading) {
    return (
      <Card className="shadow-material-1">
        <CardHeader>
          <div className="animate-pulse">
            <div className="h-6 bg-gray-200 rounded w-1/3 mb-2"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="text-center animate-pulse">
                <div className="w-20 h-20 bg-gray-200 rounded-full mx-auto mb-2"></div>
                <div className="h-4 bg-gray-200 rounded mb-1"></div>
                <div className="h-3 bg-gray-200 rounded w-2/3 mx-auto"></div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="shadow-material-1">
      <CardHeader className="border-b border-gray-200">
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-lg font-medium text-gray-900">
              Key Performance Indicators
            </CardTitle>
            <p className="text-sm text-gray-600 mt-1">
              Track compliance and operational efficiency
            </p>
          </div>
          <div className="flex space-x-2">
            <Button 
              size="sm" 
              variant="default"
              className="bg-primary-500 text-white"
              data-testid="button-filter-today"
            >
              Today
            </Button>
            <Button 
              size="sm" 
              variant="outline"
              data-testid="button-filter-week"
            >
              Week
            </Button>
            <Button 
              size="sm" 
              variant="outline"
              data-testid="button-filter-month"
            >
              Month
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-6">
        {/* Circular KPI Indicators */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="text-center" data-testid="kpi-referral-sla">
            <CircularProgress 
              percentage={kpiData?.referralSLA || 0} 
              color="#1976D2" 
            />
            <p className="text-sm font-medium text-gray-900 mt-2">Referral SLA</p>
            <p className="text-xs text-gray-600">Target: &gt;95%</p>
          </div>

          <div className="text-center" data-testid="kpi-client-satisfaction">
            <CircularProgress 
              percentage={kpiData?.clientSatisfaction || 0} 
              color="#4CAF50" 
            />
            <p className="text-sm font-medium text-gray-900 mt-2">Client Satisfaction</p>
            <p className="text-xs text-gray-600">Target: &gt;85%</p>
          </div>

          <div className="text-center" data-testid="kpi-staff-compliance">
            <CircularProgress 
              percentage={kpiData?.staffCompliance || 0} 
              color="#388E3C" 
            />
            <p className="text-sm font-medium text-gray-900 mt-2">Staff Compliance</p>
            <p className="text-xs text-gray-600">Target: &gt;95%</p>
          </div>

          <div className="text-center" data-testid="kpi-payment-collection">
            <CircularProgress 
              percentage={kpiData?.paymentCollection || 0} 
              color="#FF6F00" 
            />
            <p className="text-sm font-medium text-gray-900 mt-2">Payment Collection</p>
            <p className="text-xs text-gray-600">Target: &gt;95%</p>
          </div>
        </div>

        {/* Detailed KPI Table */}
        <div className="overflow-x-auto">
          <table className="min-w-full" data-testid="kpi-table">
            <thead>
              <tr className="border-b border-gray-200">
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-900">
                  Metric
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-900">
                  Current
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-900">
                  Target
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-900">
                  Status
                </th>
                <th className="text-left py-3 px-4 text-sm font-medium text-gray-900">
                  Trend
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {kpiMetrics.map((metric, index) => (
                <tr key={index} data-testid={`kpi-row-${index}`}>
                  <td className="py-3 px-4 text-sm text-gray-900">
                    {metric.name}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-900">
                    {metric.current}
                  </td>
                  <td className="py-3 px-4 text-sm text-gray-600">
                    {metric.target}
                  </td>
                  <td className="py-3 px-4">
                    <Badge className={getStatusColor(metric.status)}>
                      {metric.status === "on_target" ? "On Target" :
                       metric.status === "above_target" ? "Above Target" : "Below Target"}
                    </Badge>
                  </td>
                  <td className="py-3 px-4">
                    <span className={`flex items-center text-sm ${getTrendColor(metric.trend)}`}>
                      {getTrendIcon(metric.trend)}
                      <span className="ml-1">
                        {metric.trend > 0 ? `+${metric.trend}%` : 
                         metric.trend < 0 ? `${metric.trend}%` : "0%"}
                      </span>
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
