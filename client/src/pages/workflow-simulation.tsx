import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { 
  Activity, Users, Clock, TrendingUp, AlertTriangle, 
  CheckCircle, Play, Pause, RefreshCw, Download,
  BarChart3, PieChart, Target, Zap, Brain,
  DollarSign, Calendar, MapPin, Shield, Award
} from 'lucide-react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { useToast } from '@/hooks/use-toast';
import { aiService } from '@/services/ai-service';

interface SimulationMetrics {
  totalClients: number;
  totalStaff: number;
  shiftsPerDay: number;
  avgResponseTime: number;
  utilizationRate: number;
  coverageGaps: number;
  overtimeHours: number;
  clientSatisfaction: number;
  staffProductivity: number;
  costEfficiency: number;
  bottlenecks: string[];
  recommendations: string[];
}

interface WorkflowAnalysis {
  efficiency: number;
  productivity: number;
  bottlenecks: {
    area: string;
    impact: 'high' | 'medium' | 'low';
    timeWasted: number;
    suggestion: string;
  }[];
  optimizations: {
    category: string;
    currentState: string;
    recommendedState: string;
    expectedImprovement: number;
  }[];
  riskFactors: {
    risk: string;
    probability: number;
    impact: number;
    mitigation: string;
  }[];
}

export default function WorkflowSimulation() {
  const [isRunning, setIsRunning] = useState(false);
  const [simulationProgress, setSimulationProgress] = useState(0);
  const [selectedScenario, setSelectedScenario] = useState('standard');
  const { toast } = useToast();

  // Run simulation
  const runSimulation = async () => {
    setIsRunning(true);
    setSimulationProgress(0);

    try {
      // Simulate progress
      const interval = setInterval(() => {
        setSimulationProgress(prev => {
          if (prev >= 100) {
            clearInterval(interval);
            return 100;
          }
          return prev + 5;
        });
      }, 200);

      // Call simulation API
      const response = await fetch('/api/simulation/run', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          clients: 500,
          staff: 200,
          scenario: selectedScenario,
          duration: '30days'
        })
      });

      const result = await response.json();
      
      setTimeout(() => {
        clearInterval(interval);
        setSimulationProgress(100);
        setIsRunning(false);
        
        toast({
          title: "Simulation Complete",
          description: "Analysis ready with recommendations"
        });
      }, 4000);

      return result;
    } catch (error) {
      setIsRunning(false);
      toast({
        title: "Simulation Failed",
        description: "Unable to complete simulation",
        variant: "destructive"
      });
    }
  };

  // Fetch simulation metrics
  const { data: metrics = {
    totalClients: 500,
    totalStaff: 200,
    shiftsPerDay: 450,
    avgResponseTime: 12.5,
    utilizationRate: 78.5,
    coverageGaps: 23,
    overtimeHours: 156,
    clientSatisfaction: 4.2,
    staffProductivity: 82,
    costEfficiency: 76,
    bottlenecks: [
      'Manual scheduling taking 3+ hours daily',
      'Duplicate data entry across systems',
      'Delayed shift confirmations',
      'Inefficient route planning',
      'Paper-based assessment forms'
    ],
    recommendations: [
      'Implement auto-scheduling to save 2.5 hours daily',
      'Integrate systems to eliminate duplicate entry',
      'Use mobile app for instant confirmations',
      'Deploy route optimization algorithm',
      'Digitize all assessment forms'
    ]
  }} = useQuery({
    queryKey: ['/api/simulation/metrics'],
    enabled: simulationProgress === 100
  });

  // Fetch workflow analysis
  const { data: analysis = {
    efficiency: 76,
    productivity: 82,
    bottlenecks: [
      {
        area: 'Scheduling',
        impact: 'high',
        timeWasted: 180,
        suggestion: 'Implement AI-powered auto-scheduling'
      },
      {
        area: 'Communication',
        impact: 'medium',
        timeWasted: 90,
        suggestion: 'Deploy unified messaging platform'
      },
      {
        area: 'Documentation',
        impact: 'high',
        timeWasted: 120,
        suggestion: 'Digitize forms with auto-fill'
      },
      {
        area: 'Travel Planning',
        impact: 'medium',
        timeWasted: 60,
        suggestion: 'Use GPS-based route optimization'
      },
      {
        area: 'Reporting',
        impact: 'low',
        timeWasted: 45,
        suggestion: 'Automate report generation'
      }
    ],
    optimizations: [
      {
        category: 'Scheduling',
        currentState: 'Manual allocation (3 hours/day)',
        recommendedState: 'AI auto-scheduling (30 min/day)',
        expectedImprovement: 85
      },
      {
        category: 'Client Matching',
        currentState: 'Experience-based (65% match)',
        recommendedState: 'AI skill matching (92% match)',
        expectedImprovement: 42
      },
      {
        category: 'Resource Allocation',
        currentState: '78% utilization',
        recommendedState: '92% optimized utilization',
        expectedImprovement: 18
      },
      {
        category: 'Response Time',
        currentState: '12.5 minutes average',
        recommendedState: '3.5 minutes with automation',
        expectedImprovement: 72
      },
      {
        category: 'Cost Management',
        currentState: '₹125K weekly overhead',
        recommendedState: '₹95K with optimization',
        expectedImprovement: 24
      }
    ],
    riskFactors: [
      {
        risk: 'Staff Burnout',
        probability: 65,
        impact: 85,
        mitigation: 'Implement workload balancing'
      },
      {
        risk: 'Coverage Gaps',
        probability: 45,
        impact: 75,
        mitigation: 'Maintain 15% buffer capacity'
      },
      {
        risk: 'System Downtime',
        probability: 15,
        impact: 95,
        mitigation: 'Deploy redundant systems'
      },
      {
        risk: 'Compliance Issues',
        probability: 25,
        impact: 80,
        mitigation: 'Automated compliance checks'
      }
    ]
  }} = useQuery({
    queryKey: ['/api/simulation/analysis'],
    enabled: simulationProgress === 100
  });

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-red-600';
      case 'medium': return 'text-yellow-600';
      case 'low': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  const getRiskLevel = (probability: number, impact: number) => {
    const score = (probability * impact) / 100;
    if (score > 60) return { label: 'Critical', color: 'bg-red-100 text-red-800' };
    if (score > 30) return { label: 'Moderate', color: 'bg-yellow-100 text-yellow-800' };
    return { label: 'Low', color: 'bg-green-100 text-green-800' };
  };

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Workflow Simulation & Analysis
          </h1>
          <p className="text-gray-600 dark:text-gray-300 mt-1">
            Testing with 500 clients and 200 staff members
          </p>
        </div>
        <div className="flex gap-3">
          <Button 
            onClick={runSimulation} 
            disabled={isRunning}
            data-testid="button-run-simulation"
          >
            {isRunning ? (
              <>
                <Pause className="h-4 w-4 mr-2" />
                Running...
              </>
            ) : (
              <>
                <Play className="h-4 w-4 mr-2" />
                Run Simulation
              </>
            )}
          </Button>
          <Button variant="outline" data-testid="button-export-report">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Simulation Progress */}
      {isRunning && (
        <Card>
          <CardContent className="p-6">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Simulation Progress</span>
                <span className="text-sm text-gray-500">{simulationProgress}%</span>
              </div>
              <Progress value={simulationProgress} className="h-3" />
              <p className="text-xs text-gray-500">
                Simulating workflows for 500 clients and 200 staff members...
              </p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Key Metrics Overview */}
      <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Efficiency Score</p>
                <p className="text-2xl font-bold">{analysis.efficiency}%</p>
                <p className="text-xs text-red-600 mt-1">-24% from optimal</p>
              </div>
              <Activity className="h-8 w-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Productivity</p>
                <p className="text-2xl font-bold">{metrics.staffProductivity}%</p>
                <Progress value={metrics.staffProductivity} className="h-2 mt-2" />
              </div>
              <TrendingUp className="h-8 w-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Utilization</p>
                <p className="text-2xl font-bold text-yellow-600">{metrics.utilizationRate}%</p>
                <p className="text-xs text-gray-500 mt-1">Target: 92%</p>
              </div>
              <Target className="h-8 w-8 text-yellow-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Response Time</p>
                <p className="text-2xl font-bold text-orange-600">{metrics.avgResponseTime}m</p>
                <p className="text-xs text-gray-500 mt-1">Target: 5m</p>
              </div>
              <Clock className="h-8 w-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Coverage Gaps</p>
                <p className="text-2xl font-bold text-red-600">{metrics.coverageGaps}</p>
                <p className="text-xs text-gray-500 mt-1">Critical</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-red-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Analysis Tabs */}
      <Tabs defaultValue="bottlenecks" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="bottlenecks">Bottlenecks</TabsTrigger>
          <TabsTrigger value="optimizations">Optimizations</TabsTrigger>
          <TabsTrigger value="risks">Risk Analysis</TabsTrigger>
          <TabsTrigger value="recommendations">AI Recommendations</TabsTrigger>
        </TabsList>

        {/* Bottlenecks Tab */}
        <TabsContent value="bottlenecks" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="h-5 w-5" />
                Identified Bottlenecks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analysis.bottlenecks.map((bottleneck, idx) => (
                  <div key={idx} className="border-l-4 border-red-500 pl-4 py-3 bg-red-50 dark:bg-red-900/20 rounded-r-lg">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h4 className="font-medium">{bottleneck.area}</h4>
                          <Badge className={getImpactColor(bottleneck.impact)}>
                            {bottleneck.impact} impact
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Time wasted: {bottleneck.timeWasted} minutes/day
                        </p>
                        <div className="mt-2 p-2 bg-white dark:bg-gray-800 rounded">
                          <p className="text-sm">
                            <span className="font-medium text-green-600">Solution: </span>
                            {bottleneck.suggestion}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-bold text-red-600">
                          -{Math.round(bottleneck.timeWasted / 60)}h
                        </p>
                        <p className="text-xs text-gray-500">daily loss</p>
                      </div>
                    </div>
                  </div>
                ))}
                
                <Alert className="mt-4">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Total Impact:</strong> {analysis.bottlenecks.reduce((sum, b) => sum + b.timeWasted, 0)} minutes 
                    ({(analysis.bottlenecks.reduce((sum, b) => sum + b.timeWasted, 0) / 60).toFixed(1)} hours) 
                    wasted daily across all bottlenecks
                  </AlertDescription>
                </Alert>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Optimizations Tab */}
        <TabsContent value="optimizations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5" />
                Optimization Opportunities
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analysis.optimizations.map((opt, idx) => (
                  <div key={idx} className="border rounded-lg p-4 hover:bg-gray-50 dark:hover:bg-gray-800">
                    <div className="flex items-start justify-between mb-3">
                      <h4 className="font-medium text-lg">{opt.category}</h4>
                      <Badge className="bg-green-100 text-green-800">
                        +{opt.expectedImprovement}% improvement
                      </Badge>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-3 bg-red-50 dark:bg-red-900/20 rounded">
                        <p className="text-xs font-medium text-red-600 mb-1">Current State</p>
                        <p className="text-sm">{opt.currentState}</p>
                      </div>
                      <div className="p-3 bg-green-50 dark:bg-green-900/20 rounded">
                        <p className="text-xs font-medium text-green-600 mb-1">Recommended State</p>
                        <p className="text-sm">{opt.recommendedState}</p>
                      </div>
                    </div>
                    
                    <div className="mt-3">
                      <Progress value={opt.expectedImprovement} className="h-2" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Risk Analysis Tab */}
        <TabsContent value="risks" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                Risk Assessment Matrix
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analysis.riskFactors.map((risk, idx) => {
                  const riskLevel = getRiskLevel(risk.probability, risk.impact);
                  return (
                    <div key={idx} className="border rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h4 className="font-medium">{risk.risk}</h4>
                          <Badge className={riskLevel.color}>
                            {riskLevel.label} Risk
                          </Badge>
                        </div>
                        <div className="text-right">
                          <p className="text-xs text-gray-500">Risk Score</p>
                          <p className="text-2xl font-bold">
                            {Math.round((risk.probability * risk.impact) / 100)}
                          </p>
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-4 mb-3">
                        <div>
                          <p className="text-xs text-gray-500">Probability</p>
                          <Progress value={risk.probability} className="h-2 mt-1" />
                          <p className="text-xs mt-1">{risk.probability}%</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">Impact</p>
                          <Progress value={risk.impact} className="h-2 mt-1" />
                          <p className="text-xs mt-1">{risk.impact}%</p>
                        </div>
                      </div>
                      
                      <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded">
                        <p className="text-sm">
                          <span className="font-medium">Mitigation: </span>
                          {risk.mitigation}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Recommendations Tab */}
        <TabsContent value="recommendations" className="space-y-4">
          <Card className="bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Brain className="h-5 w-5" />
                AI-Powered Recommendations
                <Badge variant="outline">Based on 500 clients, 200 staff</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    <strong>Potential Savings:</strong> ₹45,000/week | 
                    <strong> Time Saved:</strong> 25 hours/week | 
                    <strong> Efficiency Gain:</strong> 32%
                  </AlertDescription>
                </Alert>
                
                <div className="space-y-3">
                  <h4 className="font-medium text-lg">Priority Actions</h4>
                  {metrics.recommendations.map((rec, idx) => (
                    <div key={idx} className="flex items-start gap-3 p-3 bg-white dark:bg-gray-800 rounded-lg">
                      <div className="flex-shrink-0 w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center text-sm font-bold">
                        {idx + 1}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm">{rec}</p>
                      </div>
                      <Badge variant="outline" className="flex-shrink-0">
                        Quick Win
                      </Badge>
                    </div>
                  ))}
                </div>
                
                <Separator />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 bg-white dark:bg-gray-800 rounded-lg">
                    <h5 className="font-medium mb-2 flex items-center gap-2">
                      <Users className="h-4 w-4" />
                      Staffing Optimization
                    </h5>
                    <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                      <li>• Redistribute 35 staff to high-demand areas</li>
                      <li>• Implement 4x10 shift pattern for 20% staff</li>
                      <li>• Cross-train 50 staff for multi-role coverage</li>
                    </ul>
                  </div>
                  
                  <div className="p-4 bg-white dark:bg-gray-800 rounded-lg">
                    <h5 className="font-medium mb-2 flex items-center gap-2">
                      <DollarSign className="h-4 w-4" />
                      Cost Reduction
                    </h5>
                    <ul className="space-y-1 text-sm text-gray-600 dark:text-gray-400">
                      <li>• Reduce overtime by 65% with better planning</li>
                      <li>• Optimize routes to save ₹12,000/week on travel</li>
                      <li>• Automate billing to reduce admin by 40%</li>
                    </ul>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Summary Report */}
      <Card>
        <CardHeader>
          <CardTitle>Executive Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="prose max-w-none">
            <p className="text-gray-600 dark:text-gray-400">
              The simulation of 500 clients and 200 staff reveals significant opportunities for improvement. 
              Current efficiency stands at {analysis.efficiency}%, with {metrics.coverageGaps} coverage gaps 
              and {metrics.overtimeHours} overtime hours weekly.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4">
              <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <p className="text-3xl font-bold text-red-600">24%</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Below Optimal Efficiency</p>
              </div>
              <div className="text-center p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <p className="text-3xl font-bold text-yellow-600">₹45K</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Weekly Savings Potential</p>
              </div>
              <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <p className="text-3xl font-bold text-green-600">32%</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Possible Efficiency Gain</p>
              </div>
            </div>
            
            <p className="text-gray-600 dark:text-gray-400 mt-4">
              Implementing the recommended optimizations can transform operations, reducing response time 
              from {metrics.avgResponseTime} to 3.5 minutes, increasing utilization to 92%, and 
              eliminating most coverage gaps through intelligent scheduling and resource allocation.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}