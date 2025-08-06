import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Clock, 
  CheckCircle, 
  AlertTriangle,
  XCircle,
  Timer,
  TrendingUp,
  Calendar,
  Filter
} from "lucide-react";

interface SLAItem {
  id: string;
  referralId: string;
  clientName: string;
  stage: string;
  targetTime: Date;
  startTime: Date;
  currentTime: Date;
  slaHours: number;
  elapsedHours: number;
  remainingHours: number;
  status: 'on-track' | 'warning' | 'breached' | 'completed';
  assignee: string;
  district: string;
  priority: 'low' | 'standard' | 'urgent' | 'critical';
}

interface SLATrackerProps {
  userRole: 'general_manager' | 'administrator' | 'implementor' | 'hr';
}

export default function SLATracker({ userRole }: SLATrackerProps) {
  const [slaItems, setSlaItems] = useState<SLAItem[]>([]);
  const [filterStatus, setFilterStatus] = useState('all');
  const [slaStats, setSlaStats] = useState({
    onTrack: 0,
    warning: 0,
    breached: 0,
    completed: 0,
    complianceRate: 0
  });

  // Generate mock SLA data based on role
  useEffect(() => {
    const mockData: SLAItem[] = [];
    const now = new Date();

    if (userRole === 'general_manager' || userRole === 'administrator') {
      // Show all SLAs across districts
      mockData.push(
        {
          id: '1',
          referralId: 'REF001',
          clientName: 'Mrs. Sharma',
          stage: 'Initial Assessment',
          targetTime: new Date(now.getTime() + 6 * 60 * 60 * 1000),
          startTime: new Date(now.getTime() - 42 * 60 * 60 * 1000),
          currentTime: now,
          slaHours: 48,
          elapsedHours: 42,
          remainingHours: 6,
          status: 'warning',
          assignee: 'Dr. Patel',
          district: 'Mumbai',
          priority: 'urgent'
        },
        {
          id: '2',
          referralId: 'REF002',
          clientName: 'Mr. Kumar',
          stage: 'Care Plan Creation',
          targetTime: new Date(now.getTime() + 24 * 60 * 60 * 1000),
          startTime: new Date(now.getTime() - 48 * 60 * 60 * 1000),
          currentTime: now,
          slaHours: 72,
          elapsedHours: 48,
          remainingHours: 24,
          status: 'on-track',
          assignee: 'Nurse Anita',
          district: 'Delhi',
          priority: 'standard'
        },
        {
          id: '3',
          referralId: 'REF003',
          clientName: 'Mrs. Patel',
          stage: 'Referral Assignment',
          targetTime: new Date(now.getTime() - 2 * 60 * 60 * 1000),
          startTime: new Date(now.getTime() - 26 * 60 * 60 * 1000),
          currentTime: now,
          slaHours: 24,
          elapsedHours: 26,
          remainingHours: -2,
          status: 'breached',
          assignee: 'Admin Team',
          district: 'Bangalore',
          priority: 'critical'
        }
      );
    } else if (userRole === 'implementor') {
      // Show only assigned SLAs
      mockData.push(
        {
          id: '1',
          referralId: 'REF004',
          clientName: 'Mr. Singh',
          stage: 'Initial Assessment',
          targetTime: new Date(now.getTime() + 12 * 60 * 60 * 1000),
          startTime: new Date(now.getTime() - 36 * 60 * 60 * 1000),
          currentTime: now,
          slaHours: 48,
          elapsedHours: 36,
          remainingHours: 12,
          status: 'on-track',
          assignee: 'Self',
          district: 'Mumbai',
          priority: 'standard'
        }
      );
    }

    setSlaItems(mockData);

    // Calculate stats
    const stats = {
      onTrack: mockData.filter(item => item.status === 'on-track').length,
      warning: mockData.filter(item => item.status === 'warning').length,
      breached: mockData.filter(item => item.status === 'breached').length,
      completed: mockData.filter(item => item.status === 'completed').length,
      complianceRate: 0
    };
    
    const total = mockData.length;
    if (total > 0) {
      stats.complianceRate = ((stats.onTrack + stats.completed) / total) * 100;
    }
    
    setSlaStats(stats);
  }, [userRole]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'on-track': return 'bg-green-100 text-green-700 border-green-300';
      case 'warning': return 'bg-yellow-100 text-yellow-700 border-yellow-300';
      case 'breached': return 'bg-red-100 text-red-700 border-red-300';
      case 'completed': return 'bg-blue-100 text-blue-700 border-blue-300';
      default: return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'on-track': return <CheckCircle className="w-4 h-4" />;
      case 'warning': return <AlertTriangle className="w-4 h-4" />;
      case 'breached': return <XCircle className="w-4 h-4" />;
      case 'completed': return <CheckCircle className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-500';
      case 'urgent': return 'bg-orange-500';
      case 'standard': return 'bg-blue-500';
      case 'low': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  const formatTimeRemaining = (hours: number) => {
    if (hours < 0) {
      return `${Math.abs(hours)}h overdue`;
    } else if (hours < 24) {
      return `${hours}h remaining`;
    } else {
      const days = Math.floor(hours / 24);
      return `${days}d ${hours % 24}h remaining`;
    }
  };

  const filteredItems = filterStatus === 'all' 
    ? slaItems 
    : slaItems.filter(item => item.status === filterStatus);

  return (
    <div className="space-y-6">
      {/* SLA Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="bg-gradient-to-r from-green-50 to-green-100 border-green-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-green-600 font-medium">On Track</p>
                <p className="text-2xl font-bold text-green-900">{slaStats.onTrack}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-yellow-50 to-yellow-100 border-yellow-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-yellow-600 font-medium">Warning</p>
                <p className="text-2xl font-bold text-yellow-900">{slaStats.warning}</p>
              </div>
              <AlertTriangle className="w-8 h-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-red-50 to-red-100 border-red-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-red-600 font-medium">Breached</p>
                <p className="text-2xl font-bold text-red-900">{slaStats.breached}</p>
              </div>
              <XCircle className="w-8 h-8 text-red-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-blue-50 to-blue-100 border-blue-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-blue-600 font-medium">Completed</p>
                <p className="text-2xl font-bold text-blue-900">{slaStats.completed}</p>
              </div>
              <CheckCircle className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-r from-purple-50 to-purple-100 border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Compliance</p>
                <p className="text-2xl font-bold text-purple-900">{slaStats.complianceRate.toFixed(1)}%</p>
              </div>
              <TrendingUp className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Controls */}
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">SLA Tracking Details</h3>
        <div className="flex gap-2">
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setFilterStatus('all')}
            className={filterStatus === 'all' ? 'bg-blue-50' : ''}
          >
            All
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setFilterStatus('on-track')}
            className={filterStatus === 'on-track' ? 'bg-green-50' : ''}
          >
            On Track
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setFilterStatus('warning')}
            className={filterStatus === 'warning' ? 'bg-yellow-50' : ''}
          >
            Warning
          </Button>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={() => setFilterStatus('breached')}
            className={filterStatus === 'breached' ? 'bg-red-50' : ''}
          >
            Breached
          </Button>
        </div>
      </div>

      {/* SLA Items */}
      <div className="space-y-4">
        {filteredItems.map((item) => {
          const progressPercentage = Math.min((item.elapsedHours / item.slaHours) * 100, 100);
          
          return (
            <Card key={item.id} className={`overflow-hidden border-l-4 ${
              item.status === 'breached' ? 'border-l-red-500' :
              item.status === 'warning' ? 'border-l-yellow-500' :
              item.status === 'on-track' ? 'border-l-green-500' :
              'border-l-blue-500'
            }`}>
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-base">{item.clientName}</CardTitle>
                      <Badge className={getStatusColor(item.status)}>
                        {getStatusIcon(item.status)}
                        <span className="ml-1">{item.status.replace('-', ' ').toUpperCase()}</span>
                      </Badge>
                      <div className={`w-2 h-2 rounded-full ${getPriorityColor(item.priority)}`} />
                      <span className="text-xs text-gray-600">{item.priority}</span>
                    </div>
                    <CardDescription className="mt-1">
                      {item.stage} • Ref: {item.referralId} • {item.district}
                    </CardDescription>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">{item.assignee}</p>
                    <p className="text-xs text-gray-500">Assignee</p>
                  </div>
                </div>
              </CardHeader>

              <CardContent className="space-y-3">
                {/* Time Information */}
                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <p className="text-gray-600">SLA Target</p>
                    <p className="font-medium">{item.slaHours} hours</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Elapsed</p>
                    <p className="font-medium">{item.elapsedHours} hours</p>
                  </div>
                  <div>
                    <p className="text-gray-600">Time Status</p>
                    <p className={`font-medium ${item.remainingHours < 0 ? 'text-red-600' : 'text-green-600'}`}>
                      {formatTimeRemaining(item.remainingHours)}
                    </p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Progress</span>
                    <span className="font-medium">{progressPercentage.toFixed(0)}%</span>
                  </div>
                  <Progress 
                    value={progressPercentage} 
                    className={`h-2 ${
                      item.status === 'breached' ? 'bg-red-100' :
                      item.status === 'warning' ? 'bg-yellow-100' :
                      'bg-gray-100'
                    }`}
                  />
                </div>

                {/* Target Time */}
                <div className="flex items-center justify-between pt-2 border-t">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Calendar className="w-4 h-4" />
                    <span>Target: {item.targetTime.toLocaleString()}</span>
                  </div>
                  {(userRole === 'general_manager' || userRole === 'administrator') && item.status === 'breached' && (
                    <Button variant="destructive" size="sm">
                      Escalate
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Breached Alert for Managers */}
      {slaStats.breached > 0 && (userRole === 'general_manager' || userRole === 'administrator') && (
        <Alert className="border-red-200 bg-red-50">
          <AlertTriangle className="w-4 h-4" />
          <AlertDescription>
            <strong>{slaStats.breached} SLA Breaches Detected</strong>
            <p className="mt-1 text-sm">
              Immediate action required to address breached SLAs. Consider reassigning resources or escalating to senior management.
            </p>
          </AlertDescription>
        </Alert>
      )}
    </div>
  );
}