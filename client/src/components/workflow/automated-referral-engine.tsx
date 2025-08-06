import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Zap, 
  User, 
  MapPin, 
  Star, 
  Clock,
  CheckCircle,
  AlertTriangle,
  Activity,
  Brain,
  Calendar,
  ArrowRight
} from "lucide-react";

interface MatchCandidate {
  id: string;
  name: string;
  role: string;
  matchScore: number;
  factors: {
    skillMatch: number;
    distanceScore: number;
    availabilityScore: number;
    performanceScore: number;
    languageMatch: number;
  };
  specializations: string[];
  currentWorkload: number;
  distance: number;
  rating: number;
  completedCases: number;
}

interface AutomatedReferral {
  id: string;
  clientName: string;
  priority: 'low' | 'standard' | 'urgent' | 'critical';
  stage: string;
  autoAssigned: boolean;
  assignedTo?: string;
  matchScore?: number;
  timeToAssign?: number;
  district: string;
  requirements: string[];
}

export default function AutomatedReferralEngine() {
  const [referrals, setReferrals] = useState<AutomatedReferral[]>([]);
  const [matchCandidates, setMatchCandidates] = useState<MatchCandidate[]>([]);
  const [selectedReferral, setSelectedReferral] = useState<string | null>(null);
  const [automationStats, setAutomationStats] = useState({
    totalAutomated: 156,
    avgMatchScore: 87.5,
    avgTimeToAssign: 12, // minutes
    successRate: 92.3,
    manualInterventions: 8
  });

  // Mock data
  useEffect(() => {
    setReferrals([
      {
        id: '1',
        clientName: 'Mrs. Kapoor',
        priority: 'urgent',
        stage: 'Pending Assignment',
        autoAssigned: false,
        district: 'Mumbai',
        requirements: ['Dementia Care', 'Hindi Speaking', 'Female Caregiver']
      },
      {
        id: '2',
        clientName: 'Mr. Reddy',
        priority: 'standard',
        stage: 'Auto-Assigned',
        autoAssigned: true,
        assignedTo: 'Dr. Sharma',
        matchScore: 92,
        timeToAssign: 8,
        district: 'Bangalore',
        requirements: ['Post-Surgery Care', 'Physiotherapy']
      },
      {
        id: '3',
        clientName: 'Mrs. Gupta',
        priority: 'critical',
        stage: 'In Progress',
        autoAssigned: true,
        assignedTo: 'Nurse Priya',
        matchScore: 88,
        timeToAssign: 5,
        district: 'Delhi',
        requirements: ['24/7 Care', 'Medical Equipment', 'Critical Care']
      }
    ]);

    setMatchCandidates([
      {
        id: '1',
        name: 'Dr. Sharma',
        role: 'Senior Implementor',
        matchScore: 92,
        factors: {
          skillMatch: 95,
          distanceScore: 85,
          availabilityScore: 90,
          performanceScore: 95,
          languageMatch: 100
        },
        specializations: ['Dementia Care', 'Elderly Care', 'Hindi', 'English'],
        currentWorkload: 65,
        distance: 3.2,
        rating: 4.8,
        completedCases: 234
      },
      {
        id: '2',
        name: 'Nurse Anita',
        role: 'Care Team Lead',
        matchScore: 85,
        factors: {
          skillMatch: 88,
          distanceScore: 75,
          availabilityScore: 85,
          performanceScore: 88,
          languageMatch: 90
        },
        specializations: ['Elderly Care', 'Hindi', 'Marathi'],
        currentWorkload: 78,
        distance: 5.8,
        rating: 4.6,
        completedCases: 189
      },
      {
        id: '3',
        name: 'Ms. Preethi',
        role: 'Care Specialist',
        matchScore: 78,
        factors: {
          skillMatch: 80,
          distanceScore: 70,
          availabilityScore: 75,
          performanceScore: 82,
          languageMatch: 85
        },
        specializations: ['General Care', 'Hindi'],
        currentWorkload: 82,
        distance: 8.1,
        rating: 4.5,
        completedCases: 145
      }
    ]);
  }, []);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-700 border-red-300';
      case 'urgent': return 'bg-orange-100 text-orange-700 border-orange-300';
      case 'standard': return 'bg-blue-100 text-blue-700 border-blue-300';
      case 'low': return 'bg-gray-100 text-gray-700 border-gray-300';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getMatchScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600 bg-green-50';
    if (score >= 75) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  return (
    <div className="space-y-6">
      {/* Automation Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="space-y-1">
              <p className="text-sm text-gray-600">Total Automated</p>
              <p className="text-2xl font-bold">{automationStats.totalAutomated}</p>
              <p className="text-xs text-green-600">This month</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="space-y-1">
              <p className="text-sm text-gray-600">Avg Match Score</p>
              <p className="text-2xl font-bold">{automationStats.avgMatchScore}%</p>
              <p className="text-xs text-blue-600">AI accuracy</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="space-y-1">
              <p className="text-sm text-gray-600">Time to Assign</p>
              <p className="text-2xl font-bold">{automationStats.avgTimeToAssign}m</p>
              <p className="text-xs text-purple-600">Average</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="space-y-1">
              <p className="text-sm text-gray-600">Success Rate</p>
              <p className="text-2xl font-bold">{automationStats.successRate}%</p>
              <p className="text-xs text-green-600">Auto-assignments</p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="space-y-1">
              <p className="text-sm text-gray-600">Manual Override</p>
              <p className="text-2xl font-bold">{automationStats.manualInterventions}</p>
              <p className="text-xs text-yellow-600">This week</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Active Referrals */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Automated Referral Queue</CardTitle>
              <CardDescription>AI-powered assignment engine processing</CardDescription>
            </div>
            <Badge className="bg-green-100 text-green-700">
              <Brain className="w-3 h-3 mr-1" />
              AI Engine Active
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {referrals.map((referral) => (
            <div key={referral.id} className="border rounded-lg p-4 space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <h4 className="font-semibold">{referral.clientName}</h4>
                    <Badge className={getPriorityColor(referral.priority)}>
                      {referral.priority.toUpperCase()}
                    </Badge>
                    {referral.autoAssigned && (
                      <Badge className="bg-green-100 text-green-700">
                        <Zap className="w-3 h-3 mr-1" />
                        Auto-Assigned
                      </Badge>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 mt-1">
                    {referral.district} • {referral.stage}
                  </p>
                </div>
                {!referral.autoAssigned && (
                  <Button
                    size="sm"
                    onClick={() => setSelectedReferral(referral.id)}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    View Matches
                  </Button>
                )}
              </div>

              {/* Requirements */}
              <div className="flex flex-wrap gap-2">
                {referral.requirements.map((req, idx) => (
                  <Badge key={idx} variant="outline" className="text-xs">
                    {req}
                  </Badge>
                ))}
              </div>

              {/* Assignment Info */}
              {referral.autoAssigned && (
                <div className="bg-gray-50 rounded p-3 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-blue-600 text-white rounded-full flex items-center justify-center">
                      <User className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="font-medium">{referral.assignedTo}</p>
                      <p className="text-xs text-gray-600">Assigned automatically</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge className={getMatchScoreColor(referral.matchScore || 0)}>
                      {referral.matchScore}% Match
                    </Badge>
                    <p className="text-xs text-gray-600 mt-1">
                      Assigned in {referral.timeToAssign} mins
                    </p>
                  </div>
                </div>
              )}

              {/* Show match candidates for selected referral */}
              {selectedReferral === referral.id && !referral.autoAssigned && (
                <div className="mt-4 space-y-3 border-t pt-4">
                  <h5 className="font-medium text-sm">AI Recommended Matches</h5>
                  {matchCandidates.map((candidate) => (
                    <div key={candidate.id} className="bg-blue-50 rounded-lg p-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 bg-blue-600 text-white rounded-full flex items-center justify-center">
                            {candidate.matchScore}%
                          </div>
                          <div>
                            <p className="font-medium">{candidate.name}</p>
                            <p className="text-sm text-gray-600">{candidate.role}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className="text-xs">
                                <MapPin className="w-3 h-3 mr-1" />
                                {candidate.distance}km
                              </Badge>
                              <Badge variant="outline" className="text-xs">
                                <Star className="w-3 h-3 mr-1" />
                                {candidate.rating}
                              </Badge>
                              <Badge variant="outline" className="text-xs">
                                <Activity className="w-3 h-3 mr-1" />
                                {candidate.currentWorkload}% Load
                              </Badge>
                            </div>
                          </div>
                        </div>
                        <Button size="sm" className="bg-green-600 hover:bg-green-700">
                          Auto-Assign
                        </Button>
                      </div>

                      {/* Match Factors */}
                      <div className="mt-3 grid grid-cols-5 gap-2">
                        <div className="text-center">
                          <p className="text-xs text-gray-600">Skills</p>
                          <Progress value={candidate.factors.skillMatch} className="h-1 mt-1" />
                          <p className="text-xs font-medium mt-1">{candidate.factors.skillMatch}%</p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-gray-600">Distance</p>
                          <Progress value={candidate.factors.distanceScore} className="h-1 mt-1" />
                          <p className="text-xs font-medium mt-1">{candidate.factors.distanceScore}%</p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-gray-600">Availability</p>
                          <Progress value={candidate.factors.availabilityScore} className="h-1 mt-1" />
                          <p className="text-xs font-medium mt-1">{candidate.factors.availabilityScore}%</p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-gray-600">Performance</p>
                          <Progress value={candidate.factors.performanceScore} className="h-1 mt-1" />
                          <p className="text-xs font-medium mt-1">{candidate.factors.performanceScore}%</p>
                        </div>
                        <div className="text-center">
                          <p className="text-xs text-gray-600">Language</p>
                          <Progress value={candidate.factors.languageMatch} className="h-1 mt-1" />
                          <p className="text-xs font-medium mt-1">{candidate.factors.languageMatch}%</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  <Button 
                    variant="outline" 
                    size="sm" 
                    className="w-full"
                    onClick={() => setSelectedReferral(null)}
                  >
                    Close Matches
                  </Button>
                </div>
              )}
            </div>
          ))}
        </CardContent>
      </Card>

      {/* AI Engine Info */}
      <Alert className="border-blue-200 bg-blue-50">
        <Brain className="w-4 h-4" />
        <AlertDescription>
          <strong>AI Matching Algorithm Active</strong>
          <p className="mt-1 text-sm">
            The system uses a weighted algorithm: 30% skill match + 20% distance + 20% availability + 
            20% performance history + 10% language compatibility. Manual override is available for all assignments.
          </p>
        </AlertDescription>
      </Alert>
    </div>
  );
}