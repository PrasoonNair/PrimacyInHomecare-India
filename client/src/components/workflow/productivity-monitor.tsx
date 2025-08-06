import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  TrendingUp, 
  TrendingDown, 
  Activity,
  Target,
  Award,
  Clock,
  CheckCircle,
  AlertTriangle,
  User,
  Users,
  Calendar,
  BarChart3
} from "lucide-react";

interface ProductivityMetric {
  id: string;
  userId: string;
  userName: string;
  role: string;
  metrics: {
    assessmentsCompleted?: number;
    visitsCompleted?: number;
    referralsProcessed?: number;
    avgProcessingTime: number;
    slaCompliance: number;
    clientSatisfaction: number;
    onTimeRate: number;
    utilizationRate: number;
  };
  targets: {
    daily: number;
    achieved: number;
    percentage: number;
  };
  trend: 'up' | 'down' | 'stable';
}

interface ProductivityMonitorProps {
  userRole: 'general_manager' | 'administrator' | 'implementor' | 'hr';
}

export default function ProductivityMonitor({ userRole }: ProductivityMonitorProps) {
  const [selectedPeriod, setSelectedPeriod] = useState('today');
  const [selectedTeam, setSelectedTeam] = useState('all');
  const [productivityData, setProductivityData] = useState<ProductivityMetric[]>([]);

  // Mock data generation based on role
  useEffect(() => {
    const mockData: ProductivityMetric[] = [];
    
    if (userRole === 'general_manager' || userRole === 'administrator') {
      // Show team-wide metrics
      mockData.push(
        {
          id: '1',
          userId: 'impl1',
          userName: 'Dr. Patel',
          role: 'Implementor',
          metrics: {
            assessmentsCompleted: 5,
            avgProcessingTime: 2.5,
            slaCompliance: 95,
            clientSatisfaction: 4.8,
            onTimeRate: 92,
            utilizationRate: 87
          },
          targets: { daily: 6, achieved: 5, percentage: 83 },
          trend: 'up'
        },
        {
          id: '2',
          userId: 'impl2',
          userName: 'Nurse Anita',
          role: 'Implementor',
          metrics: {
            assessmentsCompleted: 4,
            avgProcessingTime: 3.1,
            slaCompliance: 88,
            clientSatisfaction: 4.6,
            onTimeRate: 85,
            utilizationRate: 78
          },
          targets: { daily: 6, achieved: 4, percentage: 67 },
          trend: 'stable'
        },
        {
          id: '3',
          userId: 'care1',
          userName: 'John Smith',
          role: 'Care Team Member',
          metrics: {
            visitsCompleted: 8,
            avgProcessingTime: 1.2,
            slaCompliance: 98,
            clientSatisfaction: 4.9,
            onTimeRate: 95,
            utilizationRate: 92
          },
          targets: { daily: 8, achieved: 8, percentage: 100 },
          trend: 'up'
        }
      );
    } else if (userRole === 'implementor') {
      // Show only personal metrics
      mockData.push({
        id: '1',
        userId: 'self',
        userName: 'My Performance',
        role: 'Implementor',
        metrics: {
          assessmentsCompleted: 5,
          avgProcessingTime: 2.5,
          slaCompliance: 95,
          clientSatisfaction: 4.8,
          onTimeRate: 92,
          utilizationRate: 87
        },
        targets: { daily: 6, achieved: 5, percentage: 83 },
        trend: 'up'
      });
    }

    setProductivityData(mockData);
  }, [userRole]);

  const getPerformanceColor = (percentage: number) => {
    if (percentage >= 90) return 'text-green-600 bg-green-50';
    if (percentage >= 70) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'down': return <TrendingDown className="w-4 h-4 text-red-600" />;
      default: return <Activity className="w-4 h-4 text-gray-600" />;
    }
  };

  // Calculate team averages for managers
  const teamAverages = userRole === 'general_manager' || userRole === 'administrator' ? {
    avgAssessments: productivityData.filter(d => d.metrics.assessmentsCompleted).reduce((sum, d) => sum + (d.metrics.assessmentsCompleted || 0), 0) / productivityData.filter(d => d.metrics.assessmentsCompleted).length || 0,
    avgVisits: productivityData.filter(d => d.metrics.visitsCompleted).reduce((sum, d) => sum + (d.metrics.visitsCompleted || 0), 0) / productivityData.filter(d => d.metrics.visitsCompleted).length || 0,
    avgSLA: productivityData.reduce((sum, d) => sum + d.metrics.slaCompliance, 0) / productivityData.length || 0,
    avgSatisfaction: productivityData.reduce((sum, d) => sum + d.metrics.clientSatisfaction, 0) / productivityData.length || 0,
    avgUtilization: productivityData.reduce((sum, d) => sum + d.metrics.utilizationRate, 0) / productivityData.length || 0
  } : null;

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <h3 className="text-lg font-semibold">Productivity Monitoring</h3>
          {(userRole === 'general_manager' || userRole === 'administrator') && (
            <Badge variant="outline" className="bg-blue-50">
              <Users className="w-3 h-3 mr-1" />
              {productivityData.length} Staff Members
            </Badge>
          )}
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => setSelectedPeriod('today')} 
            className={selectedPeriod === 'today' ? 'bg-blue-50' : ''}>
            Today
          </Button>
          <Button variant="outline" size="sm" onClick={() => setSelectedPeriod('week')}
            className={selectedPeriod === 'week' ? 'bg-blue-50' : ''}>
            This Week
          </Button>
          <Button variant="outline" size="sm" onClick={() => setSelectedPeriod('month')}
            className={selectedPeriod === 'month' ? 'bg-blue-50' : ''}>
            This Month
          </Button>
        </div>
      </div>

      {/* Team Overview - Managers only */}
      {teamAverages && (
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="space-y-1">
                <p className="text-sm text-gray-600">Avg Assessments</p>
                <p className="text-2xl font-bold">{teamAverages.avgAssessments.toFixed(1)}</p>
                <p className="text-xs text-gray-500">per implementor</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="space-y-1">
                <p className="text-sm text-gray-600">Avg Visits</p>
                <p className="text-2xl font-bold">{teamAverages.avgVisits.toFixed(1)}</p>
                <p className="text-xs text-gray-500">per care member</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="space-y-1">
                <p className="text-sm text-gray-600">SLA Compliance</p>
                <p className="text-2xl font-bold">{teamAverages.avgSLA.toFixed(1)}%</p>
                <p className="text-xs text-green-600">Target: 95%</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="space-y-1">
                <p className="text-sm text-gray-600">Client Satisfaction</p>
                <p className="text-2xl font-bold">{teamAverages.avgSatisfaction.toFixed(1)}/5</p>
                <p className="text-xs text-green-600">Target: 4.5</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-4">
              <div className="space-y-1">
                <p className="text-sm text-gray-600">Utilization Rate</p>
                <p className="text-2xl font-bold">{teamAverages.avgUtilization.toFixed(0)}%</p>
                <p className="text-xs text-yellow-600">Target: 85-90%</p>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Individual Performance Cards */}
      <div className="space-y-4">
        {productivityData.map((staff) => (
          <Card key={staff.id} className="overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center">
                    <User className="w-5 h-5" />
                  </div>
                  <div>
                    <CardTitle className="text-base">{staff.userName}</CardTitle>
                    <CardDescription>{staff.role}</CardDescription>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {getTrendIcon(staff.trend)}
                  <Badge className={getPerformanceColor(staff.targets.percentage)}>
                    {staff.targets.percentage}% of target
                  </Badge>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Daily Targets */}
              <div className="space-y-2">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600">Daily Target Achievement</span>
                  <span className="font-medium">{staff.targets.achieved}/{staff.targets.daily}</span>
                </div>
                <Progress value={staff.targets.percentage} className="h-2" />
              </div>

              {/* Metrics Grid */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {staff.metrics.assessmentsCompleted !== undefined && (
                  <div className="space-y-1">
                    <p className="text-xs text-gray-600">Assessments</p>
                    <p className="text-xl font-bold">{staff.metrics.assessmentsCompleted}</p>
                    <Badge variant="outline" className="text-xs">Target: 4-6</Badge>
                  </div>
                )}

                {staff.metrics.visitsCompleted !== undefined && (
                  <div className="space-y-1">
                    <p className="text-xs text-gray-600">Visits</p>
                    <p className="text-xl font-bold">{staff.metrics.visitsCompleted}</p>
                    <Badge variant="outline" className="text-xs">Target: 6-8</Badge>
                  </div>
                )}

                <div className="space-y-1">
                  <p className="text-xs text-gray-600">Avg Time</p>
                  <p className="text-xl font-bold">{staff.metrics.avgProcessingTime}h</p>
                  <Badge variant="outline" className={`text-xs ${staff.metrics.avgProcessingTime <= 3 ? 'text-green-600' : 'text-yellow-600'}`}>
                    {staff.metrics.avgProcessingTime <= 3 ? 'Good' : 'Slow'}
                  </Badge>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-gray-600">SLA Rate</p>
                  <p className="text-xl font-bold">{staff.metrics.slaCompliance}%</p>
                  <Badge variant="outline" className={`text-xs ${staff.metrics.slaCompliance >= 95 ? 'text-green-600' : 'text-yellow-600'}`}>
                    Target: 95%
                  </Badge>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-gray-600">On-Time</p>
                  <p className="text-xl font-bold">{staff.metrics.onTimeRate}%</p>
                  <Badge variant="outline" className={`text-xs ${staff.metrics.onTimeRate >= 90 ? 'text-green-600' : 'text-yellow-600'}`}>
                    Target: 90%
                  </Badge>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-gray-600">Satisfaction</p>
                  <p className="text-xl font-bold">{staff.metrics.clientSatisfaction}/5</p>
                  <Badge variant="outline" className={`text-xs ${staff.metrics.clientSatisfaction >= 4.5 ? 'text-green-600' : 'text-yellow-600'}`}>
                    Target: 4.5
                  </Badge>
                </div>

                <div className="space-y-1">
                  <p className="text-xs text-gray-600">Utilization</p>
                  <p className="text-xl font-bold">{staff.metrics.utilizationRate}%</p>
                  <Badge variant="outline" className={`text-xs ${staff.metrics.utilizationRate >= 85 && staff.metrics.utilizationRate <= 90 ? 'text-green-600' : 'text-yellow-600'}`}>
                    Target: 85-90%
                  </Badge>
                </div>

                {staff.metrics.referralsProcessed !== undefined && (
                  <div className="space-y-1">
                    <p className="text-xs text-gray-600">Referrals</p>
                    <p className="text-xl font-bold">{staff.metrics.referralsProcessed}</p>
                    <Badge variant="outline" className="text-xs">Processed</Badge>
                  </div>
                )}
              </div>

              {/* Performance Indicators */}
              <div className="flex items-center gap-2 pt-2 border-t">
                {staff.metrics.slaCompliance >= 95 && (
                  <Badge className="bg-green-100 text-green-700">
                    <CheckCircle className="w-3 h-3 mr-1" />
                    SLA Champion
                  </Badge>
                )}
                {staff.metrics.clientSatisfaction >= 4.8 && (
                  <Badge className="bg-blue-100 text-blue-700">
                    <Award className="w-3 h-3 mr-1" />
                    Top Rated
                  </Badge>
                )}
                {staff.targets.percentage >= 100 && (
                  <Badge className="bg-purple-100 text-purple-700">
                    <Target className="w-3 h-3 mr-1" />
                    Target Achieved
                  </Badge>
                )}
                {staff.metrics.utilizationRate >= 90 && (
                  <Badge className="bg-orange-100 text-orange-700">
                    <Activity className="w-3 h-3 mr-1" />
                    High Utilization
                  </Badge>
                )}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Empty State for Implementors */}
      {userRole === 'implementor' && productivityData.length === 1 && (
        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-6 text-center">
            <BarChart3 className="w-12 h-12 text-blue-500 mx-auto mb-3" />
            <h3 className="font-semibold text-blue-900 mb-2">Your Productivity Dashboard</h3>
            <p className="text-sm text-blue-700">
              Track your daily performance against targets. Complete assessments efficiently 
              while maintaining high quality standards to improve your metrics.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}