import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Zap, 
  Clock, 
  CheckCircle, 
  AlertTriangle, 
  ArrowRight,
  User,
  MapPin,
  Star,
  Activity,
  TrendingUp,
  Calendar,
  FileText,
  Users
} from "lucide-react";

interface ReferralWorkflowStage {
  id: string;
  name: string;
  status: 'pending' | 'in_progress' | 'completed' | 'delayed' | 'escalated';
  slaHours: number;
  elapsedHours: number;
  assignee?: string;
  completedAt?: string;
  notes?: string;
}

interface AutomatedReferral {
  id: string;
  clientName: string;
  priority: 'low' | 'standard' | 'urgent' | 'critical';
  district: string;
  condition: string;
  createdAt: string;
  currentStage: string;
  overallProgress: number;
  matchScore: number;
  assignedImplementor?: {
    name: string;
    specialization: string;
    distance: number;
    workload: number;
    rating: number;
  };
  stages: ReferralWorkflowStage[];
  flags: string[];
}

export default function AutomatedReferralEngine() {
  const [referrals, setReferrals] = useState<AutomatedReferral[]>([]);
  const [automationStats, setAutomationStats] = useState({
    totalProcessed: 0,
    autoAssigned: 0,
    slaCompliance: 0,
    avgProcessingTime: 0
  });

  // Mock data for demonstration
  useEffect(() => {
    const mockReferrals: AutomatedReferral[] = [
      {
        id: 'REF001',
        clientName: 'Mrs. Sharma',
        priority: 'urgent',
        district: 'Mumbai',
        condition: 'Post-surgery care',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        currentStage: 'assessment_in_progress',
        overallProgress: 40,
        matchScore: 92,
        assignedImplementor: {
          name: 'Dr. Patel',
          specialization: 'Surgical Recovery',
          distance: 3.2,
          workload: 65,
          rating: 4.8
        },
        stages: [
          { id: '1', name: 'Referral Received', status: 'completed', slaHours: 1, elapsedHours: 0.5, completedAt: new Date(Date.now() - 1.5 * 60 * 60 * 1000).toISOString() },
          { id: '2', name: 'Auto-Assignment', status: 'completed', slaHours: 24, elapsedHours: 1, assignee: 'System', completedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString() },
          { id: '3', name: 'Initial Assessment', status: 'in_progress', slaHours: 48, elapsedHours: 2, assignee: 'Dr. Patel' },
          { id: '4', name: 'Care Plan Creation', status: 'pending', slaHours: 72, elapsedHours: 0 },
          { id: '5', name: 'Service Agreement', status: 'pending', slaHours: 24, elapsedHours: 0 },
          { id: '6', name: 'Care Worker Allocation', status: 'pending', slaHours: 48, elapsedHours: 0 }
        ],
        flags: ['High Priority', 'Insurance Verified']
      },
      {
        id: 'REF002',
        clientName: 'Mr. Kumar',
        priority: 'standard',
        district: 'Delhi',
        condition: 'Diabetes management',
        createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
        currentStage: 'care_plan_creation',
        overallProgress: 60,
        matchScore: 88,
        assignedImplementor: {
          name: 'Nurse Anita',
          specialization: 'Chronic Care',
          distance: 5.1,
          workload: 72,
          rating: 4.6
        },
        stages: [
          { id: '1', name: 'Referral Received', status: 'completed', slaHours: 1, elapsedHours: 0.8, completedAt: new Date(Date.now() - 4.5 * 60 * 60 * 1000).toISOString() },
          { id: '2', name: 'Auto-Assignment', status: 'completed', slaHours: 24, elapsedHours: 2, assignee: 'System', completedAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString() },
          { id: '3', name: 'Initial Assessment', status: 'completed', slaHours: 48, elapsedHours: 24, assignee: 'Nurse Anita', completedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString() },
          { id: '4', name: 'Care Plan Creation', status: 'in_progress', slaHours: 72, elapsedHours: 5, assignee: 'Nurse Anita' },
          { id: '5', name: 'Service Agreement', status: 'pending', slaHours: 24, elapsedHours: 0 },
          { id: '6', name: 'Care Worker Allocation', status: 'pending', slaHours: 48, elapsedHours: 0 }
        ],
        flags: ['Routine Care']
      }
    ];

    setReferrals(mockReferrals);
    setAutomationStats({
      totalProcessed: 142,
      autoAssigned: 128,
      slaCompliance: 94.5,
      avgProcessingTime: 18.5
    });
  }, []);

  const getSLAStatus = (stage: ReferralWorkflowStage) => {
    const percentUsed = (stage.elapsedHours / stage.slaHours) * 100;
    if (stage.status === 'completed') return 'completed';
    if (percentUsed > 100) return 'breached';
    if (percentUsed > 75) return 'warning';
    return 'on-track';
  };

  const getSLAColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-green-600 bg-green-50';
      case 'on-track': return 'text-blue-600 bg-blue-50';
      case 'warning': return 'text-yellow-600 bg-yellow-50';
      case 'breached': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-700 border-red-300';
      case 'urgent': return 'bg-orange-100 text-orange-700 border-orange-300';
      case 'standard': return 'bg-blue-100 text-blue-700 border-blue-300';
      case 'low': return 'bg-gray-100 text-gray-700 border-gray-300';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6">
      {/* Automation Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Total Processed</p>
                <p className="text-2xl font-bold">{automationStats.totalProcessed}</p>
                <p className="text-xs text-gray-500">Last 7 days</p>
              </div>
              <Activity className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Auto-Assigned</p>
                <p className="text-2xl font-bold">{automationStats.autoAssigned}</p>
                <p className="text-xs text-green-600">90.1% automation rate</p>
              </div>
              <Zap className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">SLA Compliance</p>
                <p className="text-2xl font-bold">{automationStats.slaCompliance}%</p>
                <p className="text-xs text-gray-500">Target: 95%</p>
              </div>
              <CheckCircle className="w-8 h-8 text-emerald-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600">Avg Processing</p>
                <p className="text-2xl font-bold">{automationStats.avgProcessingTime}h</p>
                <p className="text-xs text-gray-500">Target: 24h</p>
              </div>
              <Clock className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Referrals with Workflow */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold">Automated Referral Pipeline</h3>
          <Badge variant="outline" className="bg-blue-50">
            <Zap className="w-3 h-3 mr-1" />
            AI-Powered Assignment Active
          </Badge>
        </div>

        {referrals.map((referral) => (
          <Card key={referral.id} className="overflow-hidden">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-lg">{referral.clientName}</CardTitle>
                    <Badge className={getPriorityColor(referral.priority)}>
                      {referral.priority.toUpperCase()}
                    </Badge>
                    {referral.flags.map((flag) => (
                      <Badge key={flag} variant="outline" className="text-xs">
                        {flag}
                      </Badge>
                    ))}
                  </div>
                  <CardDescription className="mt-1">
                    {referral.condition} • {referral.district} • ID: {referral.id}
                  </CardDescription>
                </div>
                <div className="text-right">
                  <div className="text-sm text-gray-600">Match Score</div>
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-500 fill-current" />
                    <span className="text-lg font-bold">{referral.matchScore}%</span>
                  </div>
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Assigned Implementor */}
              {referral.assignedImplementor && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center">
                        <User className="w-5 h-5" />
                      </div>
                      <div>
                        <p className="font-medium">{referral.assignedImplementor.name}</p>
                        <p className="text-sm text-gray-600">{referral.assignedImplementor.specialization}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <MapPin className="w-3 h-3" />
                        <span>{referral.assignedImplementor.distance}km</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Activity className="w-3 h-3" />
                        <span>{referral.assignedImplementor.workload}% load</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-yellow-500" />
                        <span>{referral.assignedImplementor.rating}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Workflow Progress */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Overall Progress</span>
                  <span className="text-sm text-gray-600">{referral.overallProgress}%</span>
                </div>
                <Progress value={referral.overallProgress} className="h-2" />
              </div>

              {/* Workflow Stages */}
              <div className="space-y-2">
                <p className="text-sm font-medium text-gray-700">Workflow Stages</p>
                <div className="relative">
                  {referral.stages.map((stage, index) => {
                    const slaStatus = getSLAStatus(stage);
                    const isActive = stage.status === 'in_progress';
                    
                    return (
                      <div key={stage.id} className="flex items-center gap-3 relative">
                        {/* Connection Line */}
                        {index < referral.stages.length - 1 && (
                          <div className="absolute left-4 top-8 w-0.5 h-8 bg-gray-300" />
                        )}
                        
                        {/* Stage Indicator */}
                        <div className={`w-8 h-8 rounded-full flex items-center justify-center z-10 ${
                          stage.status === 'completed' ? 'bg-green-500 text-white' :
                          stage.status === 'in_progress' ? 'bg-blue-500 text-white animate-pulse' :
                          'bg-gray-300 text-gray-600'
                        }`}>
                          {stage.status === 'completed' ? (
                            <CheckCircle className="w-4 h-4" />
                          ) : stage.status === 'in_progress' ? (
                            <Clock className="w-4 h-4" />
                          ) : (
                            <span className="text-xs">{index + 1}</span>
                          )}
                        </div>

                        {/* Stage Details */}
                        <div className={`flex-1 p-2 rounded-lg ${isActive ? 'bg-blue-50 border border-blue-200' : ''}`}>
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="font-medium text-sm">{stage.name}</p>
                              {stage.assignee && (
                                <p className="text-xs text-gray-600">Assigned to: {stage.assignee}</p>
                              )}
                            </div>
                            <div className="flex items-center gap-2">
                              {stage.status !== 'pending' && (
                                <Badge className={`text-xs ${getSLAColor(slaStatus)}`}>
                                  {stage.status === 'completed' ? 
                                    `Completed in ${stage.elapsedHours}h` :
                                    `${stage.elapsedHours}h / ${stage.slaHours}h SLA`
                                  }
                                </Badge>
                              )}
                              {slaStatus === 'breached' && (
                                <AlertTriangle className="w-4 h-4 text-red-500" />
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Actions */}
              <div className="flex justify-between items-center pt-2 border-t">
                <Button variant="outline" size="sm">
                  <FileText className="w-4 h-4 mr-2" />
                  View Details
                </Button>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm">
                    <Users className="w-4 h-4 mr-2" />
                    Reassign
                  </Button>
                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                    <ArrowRight className="w-4 h-4 mr-2" />
                    Progress to Next Stage
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* AI Matching Explanation */}
      <Alert className="border-blue-200 bg-blue-50">
        <Zap className="w-4 h-4" />
        <AlertDescription>
          <strong>AI-Powered Matching Algorithm Active</strong>
          <p className="mt-1 text-sm">
            The system automatically matches referrals to implementors based on:
            Skill Match (30%) + Geographic Proximity (20%) + Current Workload (20%) + 
            Performance Rating (20%) + Language Match (10%)
          </p>
        </AlertDescription>
      </Alert>
    </div>
  );
}