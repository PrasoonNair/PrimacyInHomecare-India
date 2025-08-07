import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  Lightbulb,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Brain,
  Sparkles,
  ArrowRight,
  Activity
} from 'lucide-react';

interface AIInsight {
  id: string;
  type: 'suggestion' | 'warning' | 'opportunity' | 'achievement';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  actionable: boolean;
  action?: {
    label: string;
    callback: () => void;
  };
  metrics?: {
    impact: string;
    confidence: number;
  };
}

interface AIInsightsEngineProps {
  role: string;
  context?: any;
  compact?: boolean;
}

// Role-specific insight generators
const generateInsights = (role: string, context?: any): AIInsight[] => {
  const insights: AIInsight[] = [];
  
  switch (role) {
    case 'general_manager':
      insights.push(
        {
          id: 'gm-1',
          type: 'opportunity',
          priority: 'high',
          title: 'Staffing Optimization Opportunity',
          description: 'Analysis shows 15% efficiency gain possible by redistributing staff across Mumbai and Delhi districts',
          actionable: true,
          action: { label: 'View Optimization Plan', callback: () => {} },
          metrics: { impact: '₹2.5L monthly savings', confidence: 87 }
        },
        {
          id: 'gm-2',
          type: 'warning',
          priority: 'medium',
          title: 'SLA Risk Detection',
          description: 'Bangalore district showing 12% decline in SLA compliance over past 2 weeks',
          actionable: true,
          action: { label: 'Investigate', callback: () => {} },
          metrics: { impact: '8 clients at risk', confidence: 92 }
        },
        {
          id: 'gm-3',
          type: 'suggestion',
          priority: 'low',
          title: 'Training Recommendation',
          description: 'Implement quarterly skills assessment to improve care quality scores',
          actionable: true,
          action: { label: 'Schedule Training', callback: () => {} },
          metrics: { impact: '+5% quality score', confidence: 78 }
        }
      );
      break;
      
    case 'administrator':
      insights.push(
        {
          id: 'admin-1',
          type: 'suggestion',
          priority: 'high',
          title: 'Workflow Automation Available',
          description: 'Automate referral assignments to save 3 hours daily',
          actionable: true,
          action: { label: 'Enable Automation', callback: () => {} },
          metrics: { impact: '21 hrs/week saved', confidence: 95 }
        },
        {
          id: 'admin-2',
          type: 'opportunity',
          priority: 'medium',
          title: 'Staff Utilization Insight',
          description: '3 care team members underutilized in morning shifts',
          actionable: true,
          action: { label: 'Optimize Schedule', callback: () => {} },
          metrics: { impact: '+18% utilization', confidence: 83 }
        }
      );
      break;
      
    case 'care_team_member':
      insights.push(
        {
          id: 'care-1',
          type: 'suggestion',
          priority: 'high',
          title: 'Route Optimization',
          description: 'Reorder today\'s visits to save 45 minutes travel time',
          actionable: true,
          action: { label: 'Optimize Route', callback: () => {} },
          metrics: { impact: '2.8km less travel', confidence: 91 }
        },
        {
          id: 'care-2',
          type: 'achievement',
          priority: 'low',
          title: 'Performance Milestone',
          description: 'You\'ve maintained 100% visit completion for 15 days!',
          actionable: false,
          metrics: { impact: 'Top 5% performer', confidence: 100 }
        }
      );
      break;
      
    case 'client':
      insights.push(
        {
          id: 'client-1',
          type: 'suggestion',
          priority: 'medium',
          title: 'Wellness Tip',
          description: 'Based on your mood patterns, morning meditation may help improve overall wellness',
          actionable: true,
          action: { label: 'Learn More', callback: () => {} },
          metrics: { impact: 'Better mood stability', confidence: 76 }
        }
      );
      break;
      
    case 'implementor':
      insights.push(
        {
          id: 'impl-1',
          type: 'opportunity',
          priority: 'high',
          title: 'Assessment Efficiency',
          description: 'Complete pending assessments in South Mumbai first - highest priority cluster',
          actionable: true,
          action: { label: 'View List', callback: () => {} },
          metrics: { impact: '6 critical cases', confidence: 88 }
        }
      );
      break;
      
    default:
      insights.push(
        {
          id: 'default-1',
          type: 'suggestion',
          priority: 'low',
          title: 'System Update',
          description: 'New features available to enhance your workflow',
          actionable: true,
          action: { label: 'Explore', callback: () => {} }
        }
      );
  }
  
  return insights;
};

export default function AIInsightsEngine({ role, context, compact = false }: AIInsightsEngineProps) {
  const [insights, setInsights] = useState<AIInsight[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedInsight, setSelectedInsight] = useState<string | null>(null);

  useEffect(() => {
    // Simulate AI processing time
    setTimeout(() => {
      setInsights(generateInsights(role, context));
      setLoading(false);
    }, 500);
  }, [role, context]);

  const getInsightIcon = (type: AIInsight['type']) => {
    switch (type) {
      case 'suggestion': return <Lightbulb className="w-4 h-4" />;
      case 'warning': return <AlertTriangle className="w-4 h-4" />;
      case 'opportunity': return <TrendingUp className="w-4 h-4" />;
      case 'achievement': return <CheckCircle className="w-4 h-4" />;
    }
  };

  const getInsightColor = (type: AIInsight['type']) => {
    switch (type) {
      case 'suggestion': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'warning': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'opportunity': return 'bg-green-100 text-green-700 border-green-200';
      case 'achievement': return 'bg-purple-100 text-purple-700 border-purple-200';
    }
  };

  const getPriorityBadge = (priority: AIInsight['priority']) => {
    const colors = {
      high: 'bg-red-100 text-red-700',
      medium: 'bg-yellow-100 text-yellow-700',
      low: 'bg-gray-100 text-gray-700'
    };
    return colors[priority];
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Brain className="w-5 h-5 mr-2 animate-pulse" />
            AI Insights Loading...
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="animate-pulse space-y-3">
            <div className="h-4 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (compact) {
    return (
      <div className="space-y-2">
        <div className="flex items-center space-x-2 mb-2">
          <Sparkles className="w-4 h-4 text-purple-600" />
          <span className="text-sm font-medium">AI Insights</span>
          <Badge variant="secondary" className="text-xs">
            {insights.length} available
          </Badge>
        </div>
        {insights.slice(0, 2).map((insight) => (
          <Alert key={insight.id} className={`${getInsightColor(insight.type)} border`}>
            <div className="flex items-start space-x-2">
              {getInsightIcon(insight.type)}
              <div className="flex-1">
                <p className="text-sm font-medium">{insight.title}</p>
                {insight.actionable && insight.action && (
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="mt-1 h-6 text-xs"
                    onClick={insight.action.callback}
                  >
                    {insight.action.label}
                    <ArrowRight className="w-3 h-3 ml-1" />
                  </Button>
                )}
              </div>
            </div>
          </Alert>
        ))}
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center">
            <Brain className="w-5 h-5 mr-2 text-purple-600" />
            AI-Powered Insights
          </div>
          <Badge variant="outline" className="ml-2">
            <Sparkles className="w-3 h-3 mr-1" />
            {insights.length} insights
          </Badge>
        </CardTitle>
        <CardDescription>
          Personalized recommendations based on real-time data analysis
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {insights.map((insight) => (
          <div
            key={insight.id}
            className={`p-4 rounded-lg border-2 transition-all cursor-pointer ${
              getInsightColor(insight.type)
            } ${selectedInsight === insight.id ? 'ring-2 ring-offset-2' : ''}`}
            onClick={() => setSelectedInsight(insight.id === selectedInsight ? null : insight.id)}
          >
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center space-x-2">
                {getInsightIcon(insight.type)}
                <h4 className="font-semibold">{insight.title}</h4>
              </div>
              <Badge className={getPriorityBadge(insight.priority)}>
                {insight.priority}
              </Badge>
            </div>
            
            <p className="text-sm mb-3">{insight.description}</p>
            
            {insight.metrics && (
              <div className="flex items-center space-x-4 mb-3">
                <div className="flex items-center space-x-1">
                  <Activity className="w-3 h-3" />
                  <span className="text-xs font-medium">Impact: {insight.metrics.impact}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <span className="text-xs">Confidence: {insight.metrics.confidence}%</span>
                </div>
              </div>
            )}
            
            {insight.actionable && insight.action && (
              <Button 
                size="sm" 
                className="w-full"
                onClick={(e) => {
                  e.stopPropagation();
                  insight.action!.callback();
                }}
              >
                {insight.action.label}
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            )}
          </div>
        ))}
      </CardContent>
    </Card>
  );
}