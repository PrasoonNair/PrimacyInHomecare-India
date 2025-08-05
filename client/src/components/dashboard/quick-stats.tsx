import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { TrendingUp, Users, FileText, IndianRupee } from "lucide-react";
import { useI18n } from "@/lib/i18n";

interface DashboardStats {
  activeClients: number;
  careTeamMembers: number;
  pendingReferrals: number;
  totalRevenue: number;
}

export default function QuickStats() {
  const { t } = useI18n();
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/dashboard/stats"],
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardContent className="p-6">
              <div className="h-4 bg-gray-200 rounded mb-2"></div>
              <div className="h-8 bg-gray-200 rounded mb-2"></div>
              <div className="h-3 bg-gray-200 rounded w-2/3"></div>
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  const statCards = [
    {
      title: t("activeClients"),
      value: stats?.activeClients || 0,
      change: `+12% ${t("fromLastMonth")}`,
      trend: "up",
      icon: <Users className="w-5 h-5 text-primary-500" />,
      bgColor: "bg-primary-50",
      testId: "stat-active-clients"
    },
    {
      title: t("teamMembers"),
      value: stats?.careTeamMembers || 0,
      change: `+8% ${t("fromLastMonth")}`,
      trend: "up",
      icon: <Users className="w-5 h-5 text-secondary-500" />,
      bgColor: "bg-secondary-50",
      testId: "stat-care-team-members"
    },
    {
      title: t("pendingReferrals"),
      value: stats?.pendingReferrals || 0,
      change: `3 ${t("overdueItems")} >24hrs`,
      trend: "warning",
      icon: <FileText className="w-5 h-5 text-warning" />,
      bgColor: "bg-warning/10",
      testId: "stat-pending-referrals"
    },
    {
      title: t("revenue"),
      value: stats?.totalRevenue ? `₹${stats.totalRevenue.toLocaleString('en-IN')}` : "₹0",
      change: `+15% ${t("fromLastMonth")}`,
      trend: "up",
      icon: <IndianRupee className="w-5 h-5 text-success" />,
      bgColor: "bg-success/10",
      testId: "stat-revenue"
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
      {statCards.map((stat, index) => (
        <Card key={index} className="shadow-material-1" data-testid={stat.testId}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-gray-600">{stat.title}</div>
                <div className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</div>
                <div className={`text-xs flex items-center mt-2 ${
                  stat.trend === "up" ? "text-success" : 
                  stat.trend === "warning" ? "text-warning" : "text-gray-500"
                }`}>
                  {stat.trend === "up" && <TrendingUp className="w-3 h-3 mr-1" />}
                  {stat.trend === "warning" && <span className="w-3 h-3 mr-1 flex items-center justify-center">⏰</span>}
                  {stat.change}
                </div>
              </div>
              <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                {stat.icon}
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
