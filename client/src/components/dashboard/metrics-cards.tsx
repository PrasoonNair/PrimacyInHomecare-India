import { useQuery } from "@tanstack/react-query";
import { Users, Calendar, UserCheck, IndianRupee, TrendingUp, TrendingDown, Clock } from "lucide-react";
import { Card } from "@/components/ui/card";

interface DashboardMetrics {
  activeClients?: number;
  todaysVisits?: number;
  staffUtilization?: number;
  monthlyRevenue?: number;
}

export default function MetricsCards() {
  const { data: metrics = {}, isLoading } = useQuery<DashboardMetrics>({
    queryKey: ["/api/dashboard/metrics"],
    refetchInterval: 30000
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="p-6 animate-pulse">
            <div className="h-20 bg-muted rounded"></div>
          </Card>
        ))}
      </div>
    );
  }

  const metricsData = [
    {
      title: "Active Clients",
      value: metrics?.activeClients || 0,
      trend: "+8.2% from last month",
      trendIcon: TrendingUp,
      trendColor: "text-accent",
      icon: Users,
      iconBg: "bg-primary/10",
      iconColor: "text-primary",
      testId: "metric-active-clients"
    },
    {
      title: "Today's Visits",
      value: metrics?.todaysVisits || 0,
      trend: "73 completed",
      trendIcon: Clock,
      trendColor: "text-secondary",
      icon: Calendar,
      iconBg: "bg-secondary/10",
      iconColor: "text-secondary",
      testId: "metric-todays-visits"
    },
    {
      title: "Staff Utilization",
      value: `${metrics?.staffUtilization || 0}%`,
      trend: "Optimal range",
      trendIcon: TrendingUp,
      trendColor: "text-accent",
      icon: UserCheck,
      iconBg: "bg-accent/10",
      iconColor: "text-accent",
      testId: "metric-staff-utilization"
    },
    {
      title: "Revenue (Month)",
      value: `₹${(metrics?.monthlyRevenue || 0) / 100000}L`,
      trend: "-2.1% from target",
      trendIcon: TrendingDown,
      trendColor: "text-destructive",
      icon: IndianRupee,
      iconBg: "bg-destructive/10",
      iconColor: "text-destructive",
      testId: "metric-monthly-revenue"
    }
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {metricsData.map((metric, index) => {
        const Icon = metric.icon;
        const TrendIcon = metric.trendIcon;
        
        return (
          <Card key={index} className="p-6 bg-gradient-to-br from-card to-muted/20">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-muted-foreground text-sm">{metric.title}</p>
                <p 
                  className="text-2xl font-bold text-foreground" 
                  data-testid={metric.testId}
                >
                  {metric.value}
                </p>
                <p className={`text-sm mt-1 ${metric.trendColor} flex items-center`}>
                  <TrendIcon className="w-3 h-3 mr-1" />
                  {metric.trend}
                </p>
              </div>
              <div className={`${metric.iconBg} ${metric.iconColor} p-3 rounded-full`}>
                <Icon className="w-6 h-6" />
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}
