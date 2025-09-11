import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Brain,
  TrendingUp,
  TrendingDown,
  AlertTriangle,
  CheckCircle,
  Activity,
  Users,
  Target,
  Lightbulb,
  ChevronRight,
  RefreshCw,
  Sparkles,
  Heart,
  Shield,
  Clock,
  ArrowUp,
  ArrowDown,
  Minus
} from "lucide-react";
import { 
  aiRecommendationsService,
  type CareRecommendation,
  type HealthRiskPrediction,
  type PredictiveInsight
} from '@/services/ai-recommendations-service';
import { cn } from "@/lib/utils";

interface AIInsightsWidgetProps {
  clientId?: string;
  variant?: 'full' | 'compact';
  showPredictions?: boolean;
  showRecommendations?: boolean;
  showInsights?: boolean;
}

export function AIInsightsWidget({
  clientId,
  variant = 'full',
  showPredictions = true,
  showRecommendations = true,
  showInsights = true
}: AIInsightsWidgetProps) {
  const [recommendations, setRecommendations] = useState<CareRecommendation[]>([]);
  const [riskPredictions, setRiskPredictions] = useState<HealthRiskPrediction[]>([]);
  const [insights, setInsights] = useState<PredictiveInsight[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState('recommendations');

  useEffect(() => {
    loadAIInsights();
  }, [clientId]);

  const loadAIInsights = async () => {
    setIsLoading(true);
    try {
      // Load recommendations
      if (showRecommendations) {
        const recs = await aiRecommendationsService.generateCareRecommendations(
          clientId || 'demo',
          {
            mobilityScore: 4,
            cognitiveScore: 6,
            socialIsolationRisk: true,
            medications: ['med1', 'med2', 'med3', 'med4', 'med5', 'med6']
          }
        );
        setRecommendations(recs);
      }

      // Load risk predictions
      if (showPredictions) {
        const predictions = await aiRecommendationsService.predictHealthRisks(
          clientId || 'demo',
          {
            age: 78,
            previousFalls: 2,
            mobilityScore: 4,
            medications: ['med1', 'med2', 'med3', 'med4', 'med5'],
            visionProblems: true,
            chronicConditions: 3,
            recentHospitalizations: 1,
            medicationAdherence: 0.75,
            socialSupport: 'low'
          }
        );
        setRiskPredictions(predictions);
      }

      // Load predictive insights
      if (showInsights) {
        const predictiveInsights = await aiRecommendationsService.generatePredictiveInsights('30days');
        setInsights(predictiveInsights);
      }
    } catch (error) {
      console.error('Failed to load AI insights:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
      case 'critical':
        return 'text-red-600 bg-red-50';
      case 'medium':
        return 'text-yellow-600 bg-yellow-50';
      case 'low':
        return 'text-green-600 bg-green-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving':
        return <ArrowUp className="h-4 w-4 text-green-500" />;
      case 'declining':
        return <ArrowDown className="h-4 w-4 text-red-500" />;
      default:
        return <Minus className="h-4 w-4 text-gray-500" />;
    }
  };

  const getRiskIcon = (riskType: string) => {
    switch (riskType) {
      case 'fall':
        return <AlertTriangle className="h-5 w-5" />;
      case 'hospitalization':
        return <Activity className="h-5 w-5" />;
      case 'medication_non_adherence':
        return <Shield className="h-5 w-5" />;
      default:
        return <Heart className="h-5 w-5" />;
    }
  };

  if (variant === 'compact') {
    return (
      <Card className="bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Brain className="h-5 w-5 text-purple-600" />
              <span className="text-lg">AI Insights</span>
            </div>
            <Badge variant="outline" className="bg-purple-100">
              <Sparkles className="h-3 w-3 mr-1" />
              Powered by AI
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {/* Top Risk */}
            {riskPredictions[0] && (
              <div className="p-3 bg-white rounded-lg border border-red-200">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-2">
                    <div className="p-1.5 bg-red-100 rounded">
                      {getRiskIcon(riskPredictions[0].riskType)}
                    </div>
                    <div>
                      <p className="text-sm font-medium capitalize">
                        {riskPredictions[0].riskType.replace('_', ' ')} Risk
                      </p>
                      <p className="text-xs text-gray-600 mt-1">
                        {Math.round(riskPredictions[0].probability * 100)}% probability in {riskPredictions[0].timeframe}
                      </p>
                    </div>
                  </div>
                  <Badge variant="destructive" className="text-xs">
                    {riskPredictions[0].riskLevel}
                  </Badge>
                </div>
              </div>
            )}

            {/* Top Recommendation */}
            {recommendations[0] && (
              <div className="p-3 bg-white rounded-lg border border-blue-200">
                <div className="flex items-start space-x-2">
                  <div className="p-1.5 bg-blue-100 rounded">
                    <Lightbulb className="h-4 w-4 text-blue-600" />
                  </div>
                  <div className="flex-1">
                    <p className="text-sm font-medium">{recommendations[0].title}</p>
                    <p className="text-xs text-gray-600 mt-1">
                      Confidence: {Math.round(recommendations[0].confidence * 100)}%
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* View All Button */}
            <Button 
              variant="outline" 
              size="sm" 
              className="w-full"
              onClick={() => setSelectedTab('all')}
            >
              View All AI Insights
              <ChevronRight className="h-4 w-4 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-gradient-to-br from-purple-50 to-blue-50 border-purple-200">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Brain className="h-6 w-6 text-purple-600" />
            <span>AI-Powered Insights & Recommendations</span>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="bg-purple-100">
              <Sparkles className="h-3 w-3 mr-1" />
              ML Confidence: 89%
            </Badge>
            <Button
              variant="ghost"
              size="sm"
              onClick={loadAIInsights}
              disabled={isLoading}
            >
              <RefreshCw className={cn("h-4 w-4", isLoading && "animate-spin")} />
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent>
        <Tabs value={selectedTab} onValueChange={setSelectedTab}>
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="recommendations">
              Recommendations ({recommendations.length})
            </TabsTrigger>
            <TabsTrigger value="predictions">
              Risk Predictions ({riskPredictions.length})
            </TabsTrigger>
            <TabsTrigger value="insights">
              Insights ({insights.length})
            </TabsTrigger>
          </TabsList>

          {/* Recommendations Tab */}
          <TabsContent value="recommendations" className="mt-4">
            <ScrollArea className="h-[400px] pr-3">
              <div className="space-y-3">
                {recommendations.map((rec) => (
                  <div
                    key={rec.id}
                    className="p-4 bg-white rounded-lg border hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-start space-x-2">
                        <div className={cn("p-2 rounded", getPriorityColor(rec.priority))}>
                          <Target className="h-4 w-4" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-sm">{rec.title}</h4>
                          <p className="text-xs text-gray-600 mt-1">{rec.description}</p>
                        </div>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {Math.round(rec.confidence * 100)}% confidence
                      </Badge>
                    </div>
                    
                    <div className="mt-3 p-2 bg-blue-50 rounded text-xs">
                      <p className="font-medium text-blue-900 mb-1">Reasoning:</p>
                      <p className="text-blue-700">{rec.reasoning}</p>
                    </div>

                    <div className="mt-3">
                      <p className="text-xs font-medium mb-2">Recommended Actions:</p>
                      <ul className="space-y-1">
                        {rec.actions.slice(0, 3).map((action, idx) => (
                          <li key={idx} className="flex items-start space-x-1">
                            <CheckCircle className="h-3 w-3 text-green-500 mt-0.5" />
                            <span className="text-xs">{action}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="mt-3 pt-3 border-t">
                      <p className="text-xs text-gray-500">
                        <strong>Expected Outcome:</strong> {rec.expectedOutcome}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* Risk Predictions Tab */}
          <TabsContent value="predictions" className="mt-4">
            <ScrollArea className="h-[400px] pr-3">
              <div className="space-y-3">
                {riskPredictions.map((prediction) => (
                  <div
                    key={prediction.id}
                    className="p-4 bg-white rounded-lg border hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-start space-x-2">
                        <div className={cn(
                          "p-2 rounded",
                          prediction.riskLevel === 'critical' ? 'bg-red-100' :
                          prediction.riskLevel === 'high' ? 'bg-orange-100' :
                          prediction.riskLevel === 'medium' ? 'bg-yellow-100' :
                          'bg-green-100'
                        )}>
                          {getRiskIcon(prediction.riskType)}
                        </div>
                        <div>
                          <h4 className="font-medium text-sm capitalize">
                            {prediction.riskType.replace(/_/g, ' ')} Risk
                          </h4>
                          <p className="text-xs text-gray-600 mt-1">
                            Timeframe: {prediction.timeframe}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge 
                          variant={
                            prediction.riskLevel === 'critical' ? 'destructive' :
                            prediction.riskLevel === 'high' ? 'destructive' :
                            'outline'
                          }
                        >
                          {prediction.riskLevel}
                        </Badge>
                        <p className="text-xs text-gray-600 mt-1">
                          {Math.round(prediction.probability * 100)}% probability
                        </p>
                      </div>
                    </div>

                    <div className="mb-3">
                      <Progress 
                        value={prediction.probability * 100} 
                        className="h-2"
                      />
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-medium">Risk Factors:</p>
                      {prediction.factors.slice(0, 2).map((factor, idx) => (
                        <div key={idx} className="p-2 bg-gray-50 rounded text-xs">
                          <div className="flex items-center justify-between mb-1">
                            <span className="font-medium">{factor.name}</span>
                            <Badge variant="outline" className="text-xs">
                              {factor.impact} impact
                            </Badge>
                          </div>
                          <p className="text-gray-600">{factor.description}</p>
                        </div>
                      ))}
                    </div>

                    <div className="mt-3 pt-3 border-t">
                      <p className="text-xs font-medium mb-2">Preventive Actions:</p>
                      <div className="flex flex-wrap gap-1">
                        {prediction.preventiveActions.slice(0, 3).map((action, idx) => (
                          <Badge key={idx} variant="secondary" className="text-xs">
                            {action}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* Insights Tab */}
          <TabsContent value="insights" className="mt-4">
            <ScrollArea className="h-[400px] pr-3">
              <div className="space-y-3">
                {insights.map((insight) => (
                  <div
                    key={insight.id}
                    className="p-4 bg-white rounded-lg border hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-start space-x-2">
                        <div className="p-2 bg-indigo-100 rounded">
                          <Activity className="h-4 w-4 text-indigo-600" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2">
                            <h4 className="font-medium text-sm">{insight.insight}</h4>
                            {getTrendIcon(insight.trend)}
                          </div>
                          <p className="text-xs text-gray-600 mt-1">
                            Category: {insight.category.replace(/_/g, ' ')}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant="outline" className="text-xs">
                          {Math.round(insight.confidence * 100)}% confidence
                        </Badge>
                        <p className="text-xs text-gray-500 mt-1">
                          <Clock className="h-3 w-3 inline mr-1" />
                          {insight.timeframe}
                        </p>
                      </div>
                    </div>

                    <div className="mt-3 p-2 bg-amber-50 rounded">
                      <p className="text-xs font-medium text-amber-900 mb-1">Prediction:</p>
                      <p className="text-xs text-amber-700">{insight.prediction}</p>
                    </div>

                    <div className="mt-3">
                      <p className="text-xs font-medium mb-2">Recommended Actions:</p>
                      <ul className="space-y-1">
                        {insight.recommendedActions.slice(0, 3).map((action, idx) => (
                          <li key={idx} className="flex items-start space-x-1">
                            <ChevronRight className="h-3 w-3 text-gray-400 mt-0.5" />
                            <span className="text-xs">{action}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}