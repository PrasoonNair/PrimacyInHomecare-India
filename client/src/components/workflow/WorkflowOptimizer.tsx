import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  Zap, 
  Clock, 
  TrendingUp, 
  AlertTriangle, 
  CheckCircle2,
  ArrowRight,
  Bot,
  Target,
  Timer,
  Users
} from "lucide-react";
import { useUser } from "@/hooks/use-user";

interface WorkflowSuggestion {
  id: string;
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  timesSaved: string;
  complexity: 'easy' | 'medium' | 'complex';
  category: 'automation' | 'optimization' | 'integration';
  action: () => void;
}

interface WorkflowMetrics {
  tasksCompleted: number;
  averageTime: number;
  efficiencyScore: number;
  automationLevel: number;
}

export default function WorkflowOptimizer() {
  const { user } = useUser();
  const [metrics, setMetrics] = useState<WorkflowMetrics>({
    tasksCompleted: 0,
    averageTime: 0,
    efficiencyScore: 0,
    automationLevel: 0
  });
  const [suggestions, setSuggestions] = useState<WorkflowSuggestion[]>([]);

  useEffect(() => {
    if (user) {
      loadWorkflowData();
    }
  }, [user]);

  const loadWorkflowData = async () => {
    // Simulate loading workflow metrics
    const roleMetrics = getRoleMetrics(user?.role || '');
    setMetrics(roleMetrics);
    setSuggestions(getRoleSuggestions(user?.role || ''));
  };

  const getRoleMetrics = (role: string): WorkflowMetrics => {
    const baseMetrics = {
      general_manager: { tasksCompleted: 24, averageTime: 8.5, efficiencyScore: 85, automationLevel: 70 },
      administrator: { tasksCompleted: 18, averageTime: 12.3, efficiencyScore: 78, automationLevel: 60 },
      implementor: { tasksCompleted: 6, averageTime: 45.2, efficiencyScore: 82, automationLevel: 45 },
      care_team_member: { tasksCompleted: 12, averageTime: 25.7, efficiencyScore: 88, automationLevel: 55 },
      hr: { tasksCompleted: 15, averageTime: 18.4, efficiencyScore: 75, automationLevel: 65 },
      finance: { tasksCompleted: 22, averageTime: 15.8, efficiencyScore: 90, automationLevel: 80 },
      client: { tasksCompleted: 4, averageTime: 5.2, efficiencyScore: 95, automationLevel: 90 },
      family_member: { tasksCompleted: 3, averageTime: 3.8, efficiencyScore: 92, automationLevel: 85 }
    };
    return baseMetrics[role as keyof typeof baseMetrics] || baseMetrics.general_manager;
  };

  const getRoleSuggestions = (role: string): WorkflowSuggestion[] => {
    const suggestionMap = {
      general_manager: [
        {
          id: 'gm-auto-reports',
          title: 'Automated Daily Reports',
          description: 'Receive AI-generated summaries every morning',
          impact: 'high' as const,
          timesSaved: '45min/day',
          complexity: 'easy' as const,
          category: 'automation' as const,
          action: () => console.log('Enabling auto reports')
        },
        {
          id: 'gm-predictive-alerts',
          title: 'Predictive Staff Alerts',
          description: 'Get notified before staffing issues occur',
          impact: 'high' as const,
          timesSaved: '2hrs/week',
          complexity: 'medium' as const,
          category: 'optimization' as const,
          action: () => console.log('Setting up predictive alerts')
        }
      ],
      administrator: [
        {
          id: 'admin-smart-scheduling',
          title: 'AI-Powered Scheduling',
          description: 'Automatically optimize daily schedules',
          impact: 'high' as const,
          timesSaved: '1.5hrs/day',
          complexity: 'medium' as const,
          category: 'automation' as const,
          action: () => console.log('Enabling smart scheduling')
        },
        {
          id: 'admin-bulk-assign',
          title: 'Bulk Task Assignment',
          description: 'Assign multiple tasks with one click',
          impact: 'medium' as const,
          timesSaved: '30min/day',
          complexity: 'easy' as const,
          category: 'optimization' as const,
          action: () => console.log('Setting up bulk operations')
        }
      ],
      implementor: [
        {
          id: 'impl-voice-notes',
          title: 'Voice-to-Text Documentation',
          description: 'Speak your assessment notes instead of typing',
          impact: 'high' as const,
          timesSaved: '20min/assessment',
          complexity: 'easy' as const,
          category: 'optimization' as const,
          action: () => console.log('Enabling voice notes')
        },
        {
          id: 'impl-risk-detection',
          title: 'Automated Risk Detection',
          description: 'AI identifies potential client risks during assessments',
          impact: 'high' as const,
          timesSaved: '15min/assessment',
          complexity: 'medium' as const,
          category: 'automation' as const,
          action: () => console.log('Setting up risk detection')
        }
      ],
      care_team_member: [
        {
          id: 'care-quick-checkin',
          title: 'One-Tap Check-in',
          description: 'Single button to start visits with GPS verification',
          impact: 'medium' as const,
          timesSaved: '2min/visit',
          complexity: 'easy' as const,
          category: 'optimization' as const,
          action: () => console.log('Enabling quick check-in')
        },
        {
          id: 'care-offline-sync',
          title: 'Offline Documentation',
          description: 'Work without internet, sync when connected',
          impact: 'high' as const,
          timesSaved: '10min/day',
          complexity: 'medium' as const,
          category: 'optimization' as const,
          action: () => console.log('Setting up offline sync')
        }
      ],
      hr: [
        {
          id: 'hr-auto-onboard',
          title: 'Automated Onboarding',
          description: 'Digital workflow for new staff setup',
          impact: 'high' as const,
          timesSaved: '3hrs/hire',
          complexity: 'complex' as const,
          category: 'automation' as const,
          action: () => console.log('Setting up auto onboarding')
        }
      ],
      finance: [
        {
          id: 'fin-auto-invoice',
          title: 'Time-Based Auto Invoicing',
          description: 'Generate invoices automatically from visit logs',
          impact: 'high' as const,
          timesSaved: '2hrs/week',
          complexity: 'medium' as const,
          category: 'automation' as const,
          action: () => console.log('Enabling auto invoicing')
        }
      ],
      client: [
        {
          id: 'client-voice-interface',
          title: 'Voice Commands',
          description: 'Control the app with simple voice commands',
          impact: 'high' as const,
          timesSaved: '5min/day',
          complexity: 'easy' as const,
          category: 'optimization' as const,
          action: () => console.log('Enabling voice interface')
        }
      ],
      family_member: [
        {
          id: 'family-auto-updates',
          title: 'Smart Notifications',
          description: 'Get updates only when important changes occur',
          impact: 'medium' as const,
          timesSaved: '10min/day',
          complexity: 'easy' as const,
          category: 'automation' as const,
          action: () => console.log('Setting up smart notifications')
        }
      ]
    };

    return suggestionMap[role as keyof typeof suggestionMap] || [];
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'bg-green-500 text-white';
      case 'medium': return 'bg-orange-500 text-white';
      case 'low': return 'bg-blue-500 text-white';
      default: return 'bg-gray-500 text-white';
    }
  };

  const getComplexityIcon = (complexity: string) => {
    switch (complexity) {
      case 'easy': return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case 'medium': return <Clock className="h-4 w-4 text-orange-600" />;
      case 'complex': return <AlertTriangle className="h-4 w-4 text-red-600" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'automation': return <Bot className="h-4 w-4" />;
      case 'optimization': return <Zap className="h-4 w-4" />;
      case 'integration': return <Target className="h-4 w-4" />;
      default: return <Zap className="h-4 w-4" />;
    }
  };

  if (!user) return null;

  return (
    <div className="space-y-6">
      {/* Workflow Metrics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-primary" />
            Workflow Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">{metrics.tasksCompleted}</div>
              <div className="text-sm text-gray-600">Tasks Today</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{metrics.averageTime}min</div>
              <div className="text-sm text-gray-600">Avg. Time</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{metrics.efficiencyScore}%</div>
              <div className="text-sm text-gray-600">Efficiency</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-purple-600">{metrics.automationLevel}%</div>
              <div className="text-sm text-gray-600">Automated</div>
            </div>
          </div>
          
          <div className="mt-4 space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Workflow Efficiency</span>
              <span>{metrics.efficiencyScore}%</span>
            </div>
            <Progress value={metrics.efficiencyScore} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {/* Optimization Suggestions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5 text-primary" />
            Optimization Suggestions
            <Badge variant="outline" className="ml-auto">
              {suggestions.length} Available
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {suggestions.map((suggestion) => (
              <div key={suggestion.id} className="border rounded-lg p-4 hover:border-primary transition-colors">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      {getCategoryIcon(suggestion.category)}
                      <h3 className="font-medium">{suggestion.title}</h3>
                      <Badge className={getImpactColor(suggestion.impact)} size="sm">
                        {suggestion.impact} impact
                      </Badge>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{suggestion.description}</p>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1">
                        <Timer className="h-3 w-3 text-green-600" />
                        <span className="text-green-600 font-medium">Saves {suggestion.timesSaved}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        {getComplexityIcon(suggestion.complexity)}
                        <span className="capitalize">{suggestion.complexity} setup</span>
                      </div>
                    </div>
                  </div>
                  <Button 
                    onClick={suggestion.action}
                    size="sm"
                    className="ml-4"
                  >
                    Enable
                    <ArrowRight className="h-3 w-3 ml-1" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-100 rounded-lg">
                <Users className="h-5 w-5 text-blue-600" />
              </div>
              <div>
                <div className="font-medium">Team Efficiency</div>
                <div className="text-sm text-gray-600">Above average</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-100 rounded-lg">
                <Target className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="font-medium">Goals Met</div>
                <div className="text-sm text-gray-600">92% this week</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Zap className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <div className="font-medium">Automation Ready</div>
                <div className="text-sm text-gray-600">{suggestions.length} processes</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}