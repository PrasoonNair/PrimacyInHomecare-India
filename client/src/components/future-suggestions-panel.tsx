import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import {
  AlertTriangle, TrendingUp, DollarSign, Shield, Users, 
  Zap, ChevronRight, Clock, Target, Lightbulb, 
  CheckCircle, AlertCircle, Info, Star, Award,
  BarChart3, Activity, Brain, Sparkles
} from 'lucide-react';
import { suggestionsService, type Suggestion, type UserRole } from '@/services/suggestions-service';
import { useAuth } from '@/hooks/use-auth';

interface SuggestionCardProps {
  suggestion: Suggestion;
  onImplement: (id: string) => void;
}

function SuggestionCard({ suggestion, onImplement }: SuggestionCardProps) {
  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
      case 'high': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
      case 'medium': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'low': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'efficiency': return <Zap className="h-5 w-5 text-blue-500" />;
      case 'compliance': return <Shield className="h-5 w-5 text-purple-500" />;
      case 'growth': return <TrendingUp className="h-5 w-5 text-green-500" />;
      case 'cost': return <DollarSign className="h-5 w-5 text-yellow-500" />;
      case 'quality': return <Star className="h-5 w-5 text-orange-500" />;
      case 'risk': return <AlertTriangle className="h-5 w-5 text-red-500" />;
      default: return <Info className="h-5 w-5 text-gray-500" />;
    }
  };

  return (
    <Card className="hover:shadow-lg transition-shadow cursor-pointer">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-3">
            {getCategoryIcon(suggestion.category)}
            <div className="flex-1">
              <CardTitle className="text-lg">{suggestion.title}</CardTitle>
              <div className="flex items-center gap-2 mt-2">
                <Badge className={getPriorityColor(suggestion.priority)}>
                  {suggestion.priority} priority
                </Badge>
                <Badge variant="outline" className="capitalize">
                  {suggestion.category}
                </Badge>
              </div>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-gray-600 dark:text-gray-400">
          {suggestion.description}
        </p>
        
        {suggestion.impact && (
          <div className="p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <p className="text-sm font-medium text-blue-900 dark:text-blue-300">
              <Target className="inline h-4 w-4 mr-1" />
              Impact: {suggestion.impact}
            </p>
          </div>
        )}

        <div className="grid grid-cols-2 gap-3 text-sm">
          {suggestion.estimatedSavings && (
            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-green-500" />
              <span className="font-medium">{suggestion.estimatedSavings}</span>
            </div>
          )}
          {suggestion.implementationTime && (
            <div className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-blue-500" />
              <span>{suggestion.implementationTime}</span>
            </div>
          )}
        </div>

        {suggestion.actionItems && suggestion.actionItems.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium">Action Steps:</p>
            <ul className="space-y-1">
              {suggestion.actionItems.slice(0, 3).map((item, idx) => (
                <li key={idx} className="text-sm text-gray-600 dark:text-gray-400 flex items-start gap-2">
                  <CheckCircle className="h-3 w-3 text-green-500 mt-0.5 flex-shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
              {suggestion.actionItems.length > 3 && (
                <li className="text-sm text-gray-500 italic">
                  +{suggestion.actionItems.length - 3} more steps...
                </li>
              )}
            </ul>
          </div>
        )}

        <Button 
          onClick={() => onImplement(suggestion.id)}
          className="w-full"
          variant="default"
          data-testid={`button-implement-${suggestion.id}`}
        >
          Start Implementation
          <ChevronRight className="h-4 w-4 ml-2" />
        </Button>
      </CardContent>
    </Card>
  );
}

export default function FutureSuggestionsPanel() {
  const { user } = useAuth();
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [quickWins, setQuickWins] = useState<Suggestion[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'priority' | 'quick-wins'>('priority');
  const [implementedCount, setImplementedCount] = useState(0);

  useEffect(() => {
    if (user?.role) {
      const allSuggestions = suggestionsService.getSuggestionsForRole(user.role);
      const prioritySuggestions = suggestionsService.getPrioritySuggestions(user.role, 5);
      const quickWinSuggestions = suggestionsService.getQuickWins(user.role);
      
      setSuggestions(allSuggestions);
      setQuickWins(quickWinSuggestions);
    }
  }, [user]);

  const handleImplement = (suggestionId: string) => {
    // Track implementation
    setImplementedCount(prev => prev + 1);
    
    // In a real app, this would trigger the implementation workflow
    console.log('Implementing suggestion:', suggestionId);
  };

  const getFilteredSuggestions = () => {
    switch (selectedCategory) {
      case 'priority':
        return suggestionsService.getPrioritySuggestions(user?.role || 'CAREGIVER', 3);
      case 'quick-wins':
        return quickWins;
      default:
        return suggestions;
    }
  };

  const calculatePotentialSavings = () => {
    const filtered = getFilteredSuggestions();
    return filtered.reduce((total, s) => {
      if (s.estimatedSavings) {
        const amount = parseInt(s.estimatedSavings.replace(/[^0-9]/g, '')) || 0;
        return total + amount;
      }
      return total;
    }, 0);
  };

  const getRoleTitle = () => {
    const roleTitles: Record<string, string> = {
      SUPER_ADMIN: 'System Administrator',
      FRANCHISE_ADMIN: 'Franchise Administrator',
      BRANCH_MANAGER: 'Branch Manager',
      DISTRICT_MANAGER: 'District Manager',
      CARE_COORDINATOR: 'Care Coordinator',
      CAREGIVER: 'Caregiver',
      FINANCE: 'Finance Team',
      FAMILY_MEMBER: 'Family Member'
    };
    return roleTitles[user?.role || 'CAREGIVER'];
  };

  return (
    <div className="space-y-6">
      {/* Header Section */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 p-6 rounded-lg">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Brain className="h-8 w-8 text-purple-600" />
            <div>
              <h2 className="text-2xl font-bold">AI-Powered Suggestions</h2>
              <p className="text-gray-600 dark:text-gray-400">
                Personalized recommendations for {getRoleTitle()}
              </p>
            </div>
          </div>
          <Badge className="bg-purple-100 text-purple-800">
            <Sparkles className="h-3 w-3 mr-1" />
            {suggestions.length} Active Suggestions
          </Badge>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-4">
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg">
            <p className="text-xs text-gray-500">Potential Monthly Savings</p>
            <p className="text-xl font-bold text-green-600">
              ₹{(calculatePotentialSavings() / 1000).toFixed(0)}K
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg">
            <p className="text-xs text-gray-500">Quick Wins Available</p>
            <p className="text-xl font-bold text-blue-600">{quickWins.length}</p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg">
            <p className="text-xs text-gray-500">Critical Actions</p>
            <p className="text-xl font-bold text-red-600">
              {suggestions.filter(s => s.priority === 'critical').length}
            </p>
          </div>
          <div className="bg-white dark:bg-gray-800 p-3 rounded-lg">
            <p className="text-xs text-gray-500">Implemented</p>
            <p className="text-xl font-bold text-purple-600">{implementedCount}</p>
          </div>
        </div>
      </div>

      {/* Category Tabs */}
      <Tabs value={selectedCategory} onValueChange={(v: any) => setSelectedCategory(v)} className="space-y-4">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="priority" className="flex items-center gap-2">
            <AlertCircle className="h-4 w-4" />
            Priority Actions
          </TabsTrigger>
          <TabsTrigger value="quick-wins" className="flex items-center gap-2">
            <Zap className="h-4 w-4" />
            Quick Wins
          </TabsTrigger>
          <TabsTrigger value="all" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            All Suggestions
          </TabsTrigger>
        </TabsList>

        <TabsContent value="priority" className="space-y-4">
          <Alert>
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>
              These high-priority actions require immediate attention to prevent issues or capture significant opportunities.
            </AlertDescription>
          </Alert>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {suggestionsService.getPrioritySuggestions(user?.role || 'CAREGIVER', 6).map(suggestion => (
              <SuggestionCard 
                key={suggestion.id} 
                suggestion={suggestion} 
                onImplement={handleImplement}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="quick-wins" className="space-y-4">
          <Alert className="bg-green-50 dark:bg-green-900/20">
            <Zap className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800 dark:text-green-300">
              Quick wins that can be implemented within 2 weeks for immediate impact.
            </AlertDescription>
          </Alert>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {quickWins.map(suggestion => (
              <SuggestionCard 
                key={suggestion.id} 
                suggestion={suggestion} 
                onImplement={handleImplement}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="all" className="space-y-4">
          <div className="flex items-center justify-between mb-4">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              Showing all {suggestions.length} suggestions for your role
            </p>
            <Button variant="outline" size="sm">
              <Activity className="h-4 w-4 mr-2" />
              Generate New Analysis
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {suggestions.map(suggestion => (
              <SuggestionCard 
                key={suggestion.id} 
                suggestion={suggestion} 
                onImplement={handleImplement}
              />
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Implementation Progress */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-900/20 dark:to-blue-900/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="h-5 w-5" />
            Implementation Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-sm">Monthly Target Achievement</span>
              <span className="text-sm font-bold">{implementedCount}/5</span>
            </div>
            <Progress value={(implementedCount / 5) * 100} className="h-2" />
            <p className="text-xs text-gray-500">
              Implement {Math.max(0, 5 - implementedCount)} more suggestions to reach your monthly efficiency target
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}