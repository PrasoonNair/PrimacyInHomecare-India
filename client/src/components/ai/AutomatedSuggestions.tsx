import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Zap,
  Target,
  TrendingUp,
  Users,
  Clock,
  DollarSign,
  CheckCircle,
  AlertTriangle,
  Info,
  ArrowRight
} from 'lucide-react';

interface Suggestion {
  id: string;
  category: 'efficiency' | 'quality' | 'cost' | 'compliance' | 'growth';
  title: string;
  description: string;
  impact: {
    type: 'time' | 'money' | 'quality' | 'satisfaction';
    value: string;
    percentage?: number;
  };
  priority: 'critical' | 'high' | 'medium' | 'low';
  automated: boolean;
  action: {
    label: string;
    callback: () => void;
    automated?: boolean;
  };
}

interface AutomatedSuggestionsProps {
  role: string;
  metrics?: any;
  onActionTaken?: (suggestionId: string) => void;
}

const generateRoleSuggestions = (role: string, metrics?: any): Suggestion[] => {
  const suggestions: Suggestion[] = [];

  switch (role) {
    case 'general_manager':
      suggestions.push(
        {
          id: 'gm-auto-1',
          category: 'efficiency',
          title: 'Auto-Balance District Workloads',
          description: 'System detected imbalanced workload. Mumbai district at 110% capacity while Delhi at 75%',
          impact: { type: 'time', value: '15 hours/week saved', percentage: 25 },
          priority: 'high',
          automated: true,
          action: { label: 'Auto-Balance Now', callback: () => {}, automated: true }
        },
        {
          id: 'gm-auto-2',
          category: 'cost',
          title: 'Optimize Overtime Costs',
          description: 'Predictive analysis shows ₹3.2L overtime costs next month. Preemptive hiring recommended',
          impact: { type: 'money', value: '₹1.8L savings', percentage: 56 },
          priority: 'critical',
          automated: false,
          action: { label: 'View Hiring Plan', callback: () => {} }
        },
        {
          id: 'gm-auto-3',
          category: 'growth',
          title: 'Expansion Opportunity Detected',
          description: 'Chennai district showing 45% unmet demand. Market entry analysis available',
          impact: { type: 'money', value: '₹25L potential revenue', percentage: 30 },
          priority: 'medium',
          automated: false,
          action: { label: 'View Analysis', callback: () => {} }
        }
      );
      break;

    case 'administrator':
      suggestions.push(
        {
          id: 'admin-auto-1',
          category: 'efficiency',
          title: 'Enable Smart Referral Routing',
          description: 'AI can automatically assign referrals based on staff availability and expertise',
          impact: { type: 'time', value: '3 hours daily', percentage: 40 },
          priority: 'high',
          automated: true,
          action: { label: 'Enable Now', callback: () => {}, automated: true }
        },
        {
          id: 'admin-auto-2',
          category: 'compliance',
          title: 'Certification Renewals Due',
          description: '5 staff members have certifications expiring in 30 days',
          impact: { type: 'quality', value: 'Compliance maintained', percentage: 100 },
          priority: 'critical',
          automated: false,
          action: { label: 'Schedule Training', callback: () => {} }
        }
      );
      break;

    case 'care_team_member':
      suggestions.push(
        {
          id: 'care-auto-1',
          category: 'efficiency',
          title: 'Optimize Today\'s Route',
          description: 'Resequencing visits can save 45 minutes and 8.5km travel',
          impact: { type: 'time', value: '45 minutes saved', percentage: 22 },
          priority: 'high',
          automated: true,
          action: { label: 'Apply Route', callback: () => {}, automated: true }
        },
        {
          id: 'care-auto-2',
          category: 'quality',
          title: 'Client Preference Update',
          description: 'Mrs. Sharma prefers morning visits (8-10 AM) based on feedback patterns',
          impact: { type: 'satisfaction', value: '+15% satisfaction', percentage: 15 },
          priority: 'medium',
          automated: false,
          action: { label: 'Update Schedule', callback: () => {} }
        }
      );
      break;

    case 'implementor':
      suggestions.push(
        {
          id: 'impl-auto-1',
          category: 'efficiency',
          title: 'Batch Similar Assessments',
          description: '3 diabetes assessments in same area - complete together for efficiency',
          impact: { type: 'time', value: '2 hours saved', percentage: 33 },
          priority: 'high',
          automated: false,
          action: { label: 'Group Assessments', callback: () => {} }
        },
        {
          id: 'impl-auto-2',
          category: 'quality',
          title: 'Use Assessment Template',
          description: 'Similar case to REF-2023-1847. Pre-fill assessment with successful care plan',
          impact: { type: 'quality', value: '95% success rate', percentage: 95 },
          priority: 'medium',
          automated: true,
          action: { label: 'Apply Template', callback: () => {}, automated: true }
        }
      );
      break;

    case 'client':
      suggestions.push(
        {
          id: 'client-auto-1',
          category: 'quality',
          title: 'Medication Reminder Setup',
          description: 'Based on your care plan, automated reminders can help with medication adherence',
          impact: { type: 'quality', value: 'Better health outcomes', percentage: 40 },
          priority: 'medium',
          automated: true,
          action: { label: 'Setup Reminders', callback: () => {}, automated: true }
        }
      );
      break;

    default:
      suggestions.push(
        {
          id: 'default-auto-1',
          category: 'efficiency',
          title: 'System Optimization Available',
          description: 'New automation features can improve your workflow',
          impact: { type: 'time', value: 'Time savings', percentage: 20 },
          priority: 'low',
          automated: false,
          action: { label: 'Learn More', callback: () => {} }
        }
      );
  }

  return suggestions;
};

export default function AutomatedSuggestions({ 
  role, 
  metrics, 
  onActionTaken 
}: AutomatedSuggestionsProps) {
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [completedIds, setCompletedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    setSuggestions(generateRoleSuggestions(role, metrics));
  }, [role, metrics]);

  const getCategoryIcon = (category: Suggestion['category']) => {
    switch (category) {
      case 'efficiency': return <Zap className="w-4 h-4" />;
      case 'quality': return <Target className="w-4 h-4" />;
      case 'cost': return <DollarSign className="w-4 h-4" />;
      case 'compliance': return <AlertTriangle className="w-4 h-4" />;
      case 'growth': return <TrendingUp className="w-4 h-4" />;
    }
  };

  const getCategoryColor = (category: Suggestion['category']) => {
    switch (category) {
      case 'efficiency': return 'bg-blue-100 text-blue-700 border-blue-200';
      case 'quality': return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'cost': return 'bg-green-100 text-green-700 border-green-200';
      case 'compliance': return 'bg-orange-100 text-orange-700 border-orange-200';
      case 'growth': return 'bg-indigo-100 text-indigo-700 border-indigo-200';
    }
  };

  const getPriorityColor = (priority: Suggestion['priority']) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-700';
      case 'high': return 'bg-orange-100 text-orange-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'low': return 'bg-gray-100 text-gray-700';
    }
  };

  const handleAction = async (suggestion: Suggestion) => {
    setProcessingId(suggestion.id);
    
    // Simulate automated action processing
    if (suggestion.automated) {
      await new Promise(resolve => setTimeout(resolve, 2000));
      setCompletedIds(prev => new Set(Array.from(prev).concat(suggestion.id)));
    }
    
    suggestion.action.callback();
    onActionTaken?.(suggestion.id);
    setProcessingId(null);
  };

  return (
    <Card className="shadow-lg">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center">
            <Zap className="w-5 h-5 mr-2 text-yellow-500" />
            Automated Suggestions
          </div>
          <Badge variant="outline">
            {suggestions.filter(s => s.automated).length} automated
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {suggestions.map((suggestion) => {
          const isProcessing = processingId === suggestion.id;
          const isCompleted = completedIds.has(suggestion.id);
          
          return (
            <div
              key={suggestion.id}
              className={`p-4 rounded-lg border-2 transition-all ${
                getCategoryColor(suggestion.category)
              } ${isCompleted ? 'opacity-50' : ''}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center space-x-2">
                  {getCategoryIcon(suggestion.category)}
                  <h4 className="font-semibold">{suggestion.title}</h4>
                  {suggestion.automated && (
                    <Badge variant="secondary" className="text-xs">
                      <Zap className="w-3 h-3 mr-1" />
                      Automated
                    </Badge>
                  )}
                </div>
                <Badge className={getPriorityColor(suggestion.priority)}>
                  {suggestion.priority}
                </Badge>
              </div>
              
              <p className="text-sm mb-3">{suggestion.description}</p>
              
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center space-x-4">
                  <div className="flex items-center space-x-1">
                    <TrendingUp className="w-3 h-3" />
                    <span className="text-xs font-medium">
                      Impact: {suggestion.impact.value}
                    </span>
                  </div>
                  {suggestion.impact.percentage && (
                    <Progress 
                      value={suggestion.impact.percentage} 
                      className="w-20 h-2"
                    />
                  )}
                </div>
              </div>
              
              <Button
                size="sm"
                className="w-full"
                onClick={() => handleAction(suggestion)}
                disabled={isProcessing || isCompleted}
                variant={suggestion.automated ? 'default' : 'outline'}
              >
                {isCompleted ? (
                  <>
                    <CheckCircle className="w-4 h-4 mr-2" />
                    Completed
                  </>
                ) : isProcessing ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    Processing...
                  </>
                ) : (
                  <>
                    {suggestion.action.label}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </>
                )}
              </Button>
            </div>
          );
        })}
        
        {suggestions.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <Info className="w-8 h-8 mx-auto mb-2" />
            <p>No suggestions available at this time</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}