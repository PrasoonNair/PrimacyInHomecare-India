import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface NPSQuestionProps {
  question: {
    id: string;
    questionText: string;
    isRequired?: boolean;
    configuration?: {
      npsLabels?: {
        low: string;
        high: string;
      };
      helpText?: string;
    };
  };
  value?: number | null;
  onChange?: (value: number) => void;
  disabled?: boolean;
  className?: string;
}

export function NPSQuestion({ 
  question, 
  value, 
  onChange, 
  disabled = false,
  className 
}: NPSQuestionProps) {
  const [hoveredValue, setHoveredValue] = useState<number | null>(null);
  
  const config = question.configuration || {};
  const { npsLabels = { low: "Not likely", high: "Very likely" } } = config;
  
  const scores = Array.from({ length: 11 }, (_, i) => i);

  const handleScoreClick = (score: number) => {
    if (!disabled && onChange) {
      onChange(score);
    }
  };

  const getNPSCategory = (score: number | null) => {
    if (score === null || score === undefined) return null;
    if (score <= 6) return 'detractor';
    if (score <= 8) return 'passive';
    return 'promoter';
  };

  const getNPSCategoryColor = (category: string | null) => {
    switch (category) {
      case 'detractor':
        return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      case 'passive':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300';
      case 'promoter':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getNPSCategoryLabel = (category: string | null) => {
    switch (category) {
      case 'detractor':
        return 'Detractor';
      case 'passive':
        return 'Passive';
      case 'promoter':
        return 'Promoter';
      default:
        return '';
    }
  };

  const currentValue = hoveredValue ?? value;
  const category = getNPSCategory(value ?? null);

  return (
    <Card className={cn("p-4", className)} data-testid={`nps-question-${question.id}`}>
      <CardContent className="p-0 space-y-4">
        <div className="space-y-2">
          <Label className="text-base font-medium" data-testid={`nps-question-text-${question.id}`}>
            {question.questionText}
            {question.isRequired && <span className="text-destructive ml-1">*</span>}
          </Label>
          
          {config.helpText && (
            <p className="text-sm text-muted-foreground" data-testid={`nps-help-text-${question.id}`}>
              {config.helpText}
            </p>
          )}
        </div>

        <div className="space-y-4">
          {/* Score Buttons */}
          <div className="flex flex-wrap gap-2 justify-center" data-testid={`nps-scores-${question.id}`}>
            {scores.map((score) => (
              <Button
                key={score}
                type="button"
                variant={value === score ? "default" : "outline"}
                size="sm"
                className={cn(
                  "min-w-[40px] h-10 font-medium",
                  value === score && "ring-2 ring-offset-2 ring-primary",
                  currentValue === score && value !== score && "bg-muted",
                  disabled && "cursor-not-allowed opacity-50"
                )}
                onClick={() => handleScoreClick(score)}
                onMouseEnter={() => !disabled && setHoveredValue(score)}
                onMouseLeave={() => !disabled && setHoveredValue(null)}
                disabled={disabled}
                data-testid={`nps-score-${question.id}-${score}`}
              >
                {score}
              </Button>
            ))}
          </div>

          {/* Labels */}
          <div className="flex justify-between text-sm text-muted-foreground px-2">
            <span data-testid={`nps-low-label-${question.id}`}>{npsLabels.low}</span>
            <span data-testid={`nps-high-label-${question.id}`}>{npsLabels.high}</span>
          </div>

          {/* Score Display and Category */}
          {value !== null && value !== undefined && (
            <div className="flex items-center justify-center gap-3 pt-2">
              <Badge variant="outline" className="text-base px-3 py-1" data-testid={`nps-score-display-${question.id}`}>
                Score: {value}/10
              </Badge>
              {category && (
                <Badge 
                  className={cn("text-sm px-3 py-1", getNPSCategoryColor(category))}
                  data-testid={`nps-category-${question.id}`}
                >
                  {getNPSCategoryLabel(category)}
                </Badge>
              )}
            </div>
          )}

          {/* Category Explanation */}
          {value !== null && value !== undefined && (
            <div className="text-center text-xs text-muted-foreground space-y-1">
              <p data-testid={`nps-category-explanation-${question.id}`}>
                {category === 'detractor' && "Scores 0-6: May discourage others from using our service"}
                {category === 'passive' && "Scores 7-8: Satisfied but not enthusiastic"}
                {category === 'promoter' && "Scores 9-10: Likely to recommend our service to others"}
              </p>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// Configuration component for survey builder
interface NPSQuestionConfigProps {
  config: {
    npsLabels?: {
      low: string;
      high: string;
    };
    helpText?: string;
  };
  onChange: (config: any) => void;
}

export function NPSQuestionConfig({ config, onChange }: NPSQuestionConfigProps) {
  const npsLabels = config.npsLabels || { low: "Not likely", high: "Very likely" };

  const updateNPSLabels = (updates: Partial<typeof npsLabels>) => {
    onChange({
      ...config,
      npsLabels: { ...npsLabels, ...updates }
    });
  };

  return (
    <div className="space-y-4" data-testid="nps-question-config">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="nps-low-label">Low Score Label (0)</Label>
          <Input
            id="nps-low-label"
            type="text"
            value={npsLabels.low}
            onChange={(e) => updateNPSLabels({ low: e.target.value })}
            placeholder="Not likely"
            data-testid="input-nps-low-label"
          />
        </div>
        <div>
          <Label htmlFor="nps-high-label">High Score Label (10)</Label>
          <Input
            id="nps-high-label"
            type="text"
            value={npsLabels.high}
            onChange={(e) => updateNPSLabels({ high: e.target.value })}
            placeholder="Very likely"
            data-testid="input-nps-high-label"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="nps-help">Help Text (optional)</Label>
        <Input
          id="nps-help"
          type="text"
          value={config.helpText || ''}
          onChange={(e) => onChange({ ...config, helpText: e.target.value })}
          placeholder="Rate the likelihood that you would recommend..."
          data-testid="input-nps-help"
        />
      </div>

      <div className="p-3 bg-muted rounded-lg text-sm text-muted-foreground">
        <p className="font-medium mb-2">NPS Score Categories:</p>
        <ul className="space-y-1">
          <li><strong>Detractors (0-6):</strong> May discourage others from using your service</li>
          <li><strong>Passives (7-8):</strong> Satisfied but not enthusiastic</li>
          <li><strong>Promoters (9-10):</strong> Likely to recommend your service to others</li>
        </ul>
      </div>
    </div>
  );
}