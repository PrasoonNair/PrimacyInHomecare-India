import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { BarChart3, Plus, Calculator, TrendingUp, Award, Target, Settings, AlertTriangle } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";

export function AssessmentScoringSystem() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [isCreateScaleOpen, setIsCreateScaleOpen] = useState(false);
  const [selectedScale, setSelectedScale] = useState<any>(null);

  // Mock scoring scales for demonstration
  const scoringScales = [
    {
      id: "barthel-index",
      name: "Barthel Index (Modified for India)",
      description: "Activities of daily living assessment adapted for Indian cultural context",
      category: "functional_assessment",
      minScore: 0,
      maxScore: 100,
      scoringMethod: "weighted_sum",
      interpretationRanges: [
        { min: 0, max: 20, level: "Total Dependency", color: "red", description: "Requires full assistance" },
        { min: 21, max: 60, level: "Severe Dependency", color: "orange", description: "Needs significant help" },
        { min: 61, max: 90, level: "Moderate Dependency", color: "yellow", description: "Some assistance needed" },
        { min: 91, max: 99, level: "Slight Dependency", color: "blue", description: "Minimal assistance" },
        { min: 100, max: 100, level: "Independent", color: "green", description: "Fully independent" }
      ],
      criteria: [
        { item: "Feeding", weight: 10, description: "Ability to feed oneself" },
        { item: "Bathing", weight: 5, description: "Personal hygiene and bathing" },
        { item: "Grooming", weight: 5, description: "Hair, nails, face, shaving, teeth" },
        { item: "Dressing", weight: 10, description: "Clothes, shoes, fasteners, appliances" },
        { item: "Bowel Control", weight: 10, description: "Bowel continence" },
        { item: "Bladder Control", weight: 10, description: "Urinary continence" },
        { item: "Toilet Use", weight: 10, description: "Getting to toilet, cleaning, dressing" },
        { item: "Transfers", weight: 15, description: "Bed to chair and back" },
        { item: "Mobility", weight: 15, description: "Walking or wheelchair use" },
        { item: "Stairs", weight: 10, description: "Up and down stairs" }
      ],
      usage: "widely_used",
      validatedForIndia: true
    },
    {
      id: "mmse-hindi",
      name: "Mini-Mental State Examination (Hindi)",
      description: "Cognitive assessment tool adapted for Hindi-speaking population",
      category: "cognitive_assessment",
      minScore: 0,
      maxScore: 30,
      scoringMethod: "simple_sum",
      interpretationRanges: [
        { min: 0, max: 9, level: "Severe Cognitive Impairment", color: "red", description: "Significant cognitive decline" },
        { min: 10, max: 20, level: "Moderate Cognitive Impairment", color: "orange", description: "Moderate cognitive issues" },
        { min: 21, max: 24, level: "Mild Cognitive Impairment", color: "yellow", description: "Mild cognitive concerns" },
        { min: 25, max: 30, level: "Normal Cognition", color: "green", description: "Normal cognitive function" }
      ],
      criteria: [
        { item: "Orientation to Time", weight: 5, description: "Year, season, date, day, month" },
        { item: "Orientation to Place", weight: 5, description: "State, country, town, hospital, floor" },
        { item: "Registration", weight: 3, description: "Name three objects" },
        { item: "Attention and Calculation", weight: 5, description: "Serial 7s or spell WORLD backwards" },
        { item: "Recall", weight: 3, description: "Recall three objects" },
        { item: "Language", weight: 9, description: "Name, repeat, follow commands, read, write" }
      ],
      usage: "standardized",
      validatedForIndia: true
    },
    {
      id: "gds-indian",
      name: "Geriatric Depression Scale (Indian Version)",
      description: "Depression screening tool culturally adapted for elderly Indians",
      category: "mental_health",
      minScore: 0,
      maxScore: 15,
      scoringMethod: "yes_no_count",
      interpretationRanges: [
        { min: 0, max: 4, level: "Normal", color: "green", description: "No significant depression" },
        { min: 5, max: 8, level: "Mild Depression", color: "yellow", description: "Mild depressive symptoms" },
        { min: 9, max: 11, level: "Moderate Depression", color: "orange", description: "Moderate depression" },
        { min: 12, max: 15, level: "Severe Depression", color: "red", description: "Severe depressive symptoms" }
      ],
      criteria: [
        { item: "Life Satisfaction", weight: 1, description: "Overall satisfaction with life" },
        { item: "Activity Enjoyment", weight: 1, description: "Enjoyment in daily activities" },
        { item: "Social Withdrawal", weight: 1, description: "Preference for staying home" },
        { item: "Hopelessness", weight: 1, description: "Feeling hopeless about future" },
        { item: "Memory Concerns", weight: 1, description: "Worry about memory problems" }
      ],
      usage: "screening",
      validatedForIndia: true
    }
  ];

  // Mock recent assessments with scores
  const recentScoredAssessments = [
    {
      id: "scored-001",
      clientName: "Mrs. Kamala Sharma",
      assessmentType: "Barthel Index",
      score: 85,
      maxScore: 100,
      interpretation: "Moderate Dependency",
      color: "yellow",
      date: "2025-01-11",
      assessor: "Dr. Priya Patel",
      recommendations: ["Mobility assistance needed", "Independent in self-care", "Review in 3 months"]
    },
    {
      id: "scored-002",
      clientName: "Mr. Rajesh Kumar",
      assessmentType: "MMSE (Hindi)",
      score: 22,
      maxScore: 30,
      interpretation: "Mild Cognitive Impairment",
      color: "yellow",
      date: "2025-01-10",
      assessor: "Dr. Amit Verma",
      recommendations: ["Cognitive stimulation activities", "Memory training", "Follow-up in 6 months"]
    },
    {
      id: "scored-003",
      clientName: "Mrs. Lakshmi Iyer",
      assessmentType: "GDS (Indian)",
      score: 6,
      maxScore: 15,
      interpretation: "Mild Depression",
      color: "yellow",
      date: "2025-01-09",
      assessor: "Counselor Meera Shah",
      recommendations: ["Counseling sessions", "Social activities", "Family support"]
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {t('Assessment Scoring System')}
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            {t('Standardized scoring scales and interpretation guidelines for assessments')}
          </p>
        </div>
        
        <Dialog open={isCreateScaleOpen} onOpenChange={setIsCreateScaleOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2" data-testid="button-create-scale">
              <Plus className="w-4 h-4" />
              {t('Create Scoring Scale')}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>{t('Create New Scoring Scale')}</DialogTitle>
              <DialogDescription>
                {t('Define a new scoring scale for assessment interpretation')}
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>{t('Scale Name')}</Label>
                  <Input placeholder="Enter scale name" data-testid="input-scale-name" />
                </div>
                <div>
                  <Label>{t('Category')}</Label>
                  <Select>
                    <SelectTrigger data-testid="select-scale-category">
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="functional_assessment">Functional Assessment</SelectItem>
                      <SelectItem value="cognitive_assessment">Cognitive Assessment</SelectItem>
                      <SelectItem value="mental_health">Mental Health</SelectItem>
                      <SelectItem value="risk_assessment">Risk Assessment</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <Label>{t('Minimum Score')}</Label>
                  <Input type="number" placeholder="0" data-testid="input-min-score" />
                </div>
                <div>
                  <Label>{t('Maximum Score')}</Label>
                  <Input type="number" placeholder="100" data-testid="input-max-score" />
                </div>
                <div>
                  <Label>{t('Scoring Method')}</Label>
                  <Select>
                    <SelectTrigger data-testid="select-scoring-method">
                      <SelectValue placeholder="Select method" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="simple_sum">Simple Sum</SelectItem>
                      <SelectItem value="weighted_sum">Weighted Sum</SelectItem>
                      <SelectItem value="average">Average</SelectItem>
                      <SelectItem value="yes_no_count">Yes/No Count</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="flex justify-end gap-2 pt-4">
                <Button 
                  variant="outline" 
                  onClick={() => setIsCreateScaleOpen(false)}
                  data-testid="button-cancel-scale"
                >
                  {t('Cancel')}
                </Button>
                <Button data-testid="button-save-scale">
                  {t('Save Scale')}
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Scoring Scales */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {scoringScales.map((scale) => (
          <Card 
            key={scale.id} 
            className="cursor-pointer transition-all hover:shadow-lg"
            onClick={() => setSelectedScale(scale)}
            data-testid={`card-scale-${scale.id}`}
          >
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                  <Calculator className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="flex-1">
                  <CardTitle className="text-lg" data-testid={`text-scale-name-${scale.id}`}>
                    {t(scale.name)}
                  </CardTitle>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="secondary" data-testid={`badge-category-${scale.id}`}>
                      {t(scale.category)}
                    </Badge>
                    {scale.validatedForIndia && (
                      <Badge variant="outline" className="text-green-600 border-green-600" data-testid={`badge-validated-${scale.id}`}>
                        India Validated
                      </Badge>
                    )}
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="mb-4" data-testid={`text-scale-description-${scale.id}`}>
                {t(scale.description)}
              </CardDescription>
              
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">{t('Score Range:')}</span>
                  <span className="font-medium" data-testid={`text-score-range-${scale.id}`}>
                    {scale.minScore} - {scale.maxScore}
                  </span>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">{t('Method:')}</span>
                  <span className="font-medium" data-testid={`text-scoring-method-${scale.id}`}>
                    {t(scale.scoringMethod)}
                  </span>
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">{t('Criteria:')}</span>
                  <span className="font-medium" data-testid={`text-criteria-count-${scale.id}`}>
                    {scale.criteria.length} items
                  </span>
                </div>
                
                {/* Score Interpretation Preview */}
                <div className="mt-4">
                  <div className="text-sm font-medium mb-2">{t('Interpretation Levels:')}</div>
                  <div className="space-y-1">
                    {scale.interpretationRanges.slice(0, 3).map((range, index) => (
                      <div key={index} className="flex items-center gap-2 text-xs">
                        <div 
                          className={`w-3 h-3 rounded-full bg-${range.color}-500`}
                          data-testid={`indicator-${scale.id}-${index}`}
                        ></div>
                        <span data-testid={`text-level-${scale.id}-${index}`}>{t(range.level)}</span>
                        <span className="text-gray-500">({range.min}-{range.max})</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Scored Assessments */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BarChart3 className="w-5 h-5" />
            {t('Recent Scored Assessments')}
          </CardTitle>
          <CardDescription>
            {t('Latest assessments with scoring results and interpretations')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ScrollArea className="h-[400px]">
            <div className="space-y-4">
              {recentScoredAssessments.map((assessment) => (
                <Card 
                  key={assessment.id} 
                  className={`border-l-4 border-l-${assessment.color}-500`}
                  data-testid={`card-scored-assessment-${assessment.id}`}
                >
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white" data-testid={`text-client-name-${assessment.id}`}>
                          {assessment.clientName}
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400" data-testid={`text-assessment-type-${assessment.id}`}>
                          {assessment.assessmentType}
                        </p>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-gray-900 dark:text-white" data-testid={`text-score-${assessment.id}`}>
                          {assessment.score}/{assessment.maxScore}
                        </div>
                        <div className="text-sm text-gray-500">
                          {Math.round((assessment.score / assessment.maxScore) * 100)}%
                        </div>
                      </div>
                    </div>
                    
                    <div className="mb-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-gray-600 dark:text-gray-400">{t('Score Progress')}</span>
                        <Badge 
                          variant="outline"
                          className={`border-${assessment.color}-500 text-${assessment.color}-700`}
                          data-testid={`badge-interpretation-${assessment.id}`}
                        >
                          {t(assessment.interpretation)}
                        </Badge>
                      </div>
                      <Progress 
                        value={(assessment.score / assessment.maxScore) * 100} 
                        className="h-2"
                        data-testid={`progress-score-${assessment.id}`}
                      />
                    </div>
                    
                    <div className="grid grid-cols-2 gap-4 text-sm text-gray-600 dark:text-gray-400 mb-3">
                      <div>
                        <span className="font-medium">{t('Date:')}</span>
                        <span className="ml-2" data-testid={`text-date-${assessment.id}`}>{assessment.date}</span>
                      </div>
                      <div>
                        <span className="font-medium">{t('Assessor:')}</span>
                        <span className="ml-2" data-testid={`text-assessor-${assessment.id}`}>{assessment.assessor}</span>
                      </div>
                    </div>
                    
                    <div>
                      <div className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        {t('Recommendations:')}
                      </div>
                      <div className="space-y-1">
                        {assessment.recommendations.map((rec, index) => (
                          <div 
                            key={index} 
                            className="text-sm bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300 px-2 py-1 rounded"
                            data-testid={`text-recommendation-${assessment.id}-${index}`}
                          >
                            • {rec}
                          </div>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </ScrollArea>
        </CardContent>
      </Card>
    </div>
  );
}