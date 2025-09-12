import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface RatingQuestionProps {
  question: {
    id: string;
    questionText: string;
    isRequired?: boolean;
    configuration?: {
      ratingScale?: {
        min: number;
        max: number;
        labels?: string[];
      };
      helpText?: string;
    };
  };
  value?: number;
  onChange?: (value: number) => void;
  disabled?: boolean;
  showLabels?: boolean;
  variant?: 'stars' | 'numeric' | 'slider';
  className?: string;
}

export function RatingQuestion({ 
  question, 
  value, 
  onChange, 
  disabled = false,
  showLabels = true,
  variant = 'stars',
  className 
}: RatingQuestionProps) {
  const [hoveredValue, setHoveredValue] = useState<number | null>(null);
  
  const config = question.configuration?.ratingScale || { min: 1, max: 5 };
  const { min, max, labels } = config;
  
  const range = Array.from({ length: max - min + 1 }, (_, i) => min + i);
  
  const handleRatingClick = (rating: number) => {
    if (!disabled && onChange) {
      onChange(rating);
    }
  };

  const getStarVariant = (rating: number) => {
    const currentValue = hoveredValue ?? value ?? 0;
    return rating <= currentValue ? 'filled' : 'outline';
  };

  const renderStarRating = () => (
    <div className="flex items-center gap-1" data-testid={`rating-stars-${question.id}`}>
      {range.map((rating) => (
        <Button
          key={rating}
          type="button"
          variant="ghost"
          size="sm"
          className={cn(
            "p-1 h-8 w-8 hover:bg-transparent",
            disabled && "cursor-not-allowed"
          )}
          onClick={() => handleRatingClick(rating)}
          onMouseEnter={() => !disabled && setHoveredValue(rating)}
          onMouseLeave={() => !disabled && setHoveredValue(null)}
          disabled={disabled}
          data-testid={`rating-star-${question.id}-${rating}`}
        >
          <Star
            className={cn(
              "h-6 w-6 transition-colors",
              getStarVariant(rating) === 'filled' 
                ? "fill-yellow-400 text-yellow-400" 
                : "text-gray-300 hover:text-yellow-400"
            )}
          />
        </Button>
      ))}
      {showLabels && value && (
        <span className="ml-2 text-sm text-muted-foreground" data-testid={`rating-value-${question.id}`}>
          {value} out of {max}
        </span>
      )}
    </div>
  );

  const renderNumericRating = () => (
    <div className="flex flex-wrap gap-2" data-testid={`rating-numeric-${question.id}`}>
      {range.map((rating) => (
        <Button
          key={rating}
          type="button"
          variant={value === rating ? "default" : "outline"}
          size="sm"
          className={cn(
            "min-w-[40px] h-10",
            disabled && "cursor-not-allowed opacity-50"
          )}
          onClick={() => handleRatingClick(rating)}
          disabled={disabled}
          data-testid={`rating-button-${question.id}-${rating}`}
        >
          {rating}
        </Button>
      ))}
    </div>
  );

  const renderSliderRating = () => (
    <div className="space-y-4" data-testid={`rating-slider-${question.id}`}>
      <Slider
        value={value ? [value] : [min]}
        onValueChange={(values) => onChange?.(values[0])}
        min={min}
        max={max}
        step={1}
        disabled={disabled}
        className="w-full"
        data-testid={`rating-slider-input-${question.id}`}
      />
      <div className="flex justify-between text-sm text-muted-foreground">
        <span>{labels?.[0] || min}</span>
        {value && (
          <Badge variant="secondary" data-testid={`rating-slider-value-${question.id}`}>
            {value}
          </Badge>
        )}
        <span>{labels?.[1] || max}</span>
      </div>
    </div>
  );

  const renderRatingComponent = () => {
    switch (variant) {
      case 'stars':
        return renderStarRating();
      case 'numeric':
        return renderNumericRating();
      case 'slider':
        return renderSliderRating();
      default:
        return renderStarRating();
    }
  };

  return (
    <Card className={cn("p-4", className)} data-testid={`rating-question-${question.id}`}>
      <CardContent className="p-0 space-y-4">
        <div className="space-y-2">
          <Label className="text-base font-medium" data-testid={`rating-question-text-${question.id}`}>
            {question.questionText}
            {question.isRequired && <span className="text-destructive ml-1">*</span>}
          </Label>
          
          {question.configuration?.helpText && (
            <p className="text-sm text-muted-foreground" data-testid={`rating-help-text-${question.id}`}>
              {question.configuration.helpText}
            </p>
          )}
        </div>

        {renderRatingComponent()}

        {showLabels && labels && labels.length > 2 && (
          <div className="flex justify-between text-xs text-muted-foreground mt-2">
            {labels.map((label, index) => (
              <span key={index} className="text-center flex-1">
                {label}
              </span>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Configuration component for survey builder
interface RatingQuestionConfigProps {
  config: {
    ratingScale?: {
      min: number;
      max: number;
      labels?: string[];
    };
    helpText?: string;
  };
  onChange: (config: any) => void;
}

export function RatingQuestionConfig({ config, onChange }: RatingQuestionConfigProps) {
  const ratingScale = config.ratingScale || { min: 1, max: 5 };

  const updateRatingScale = (updates: Partial<typeof ratingScale>) => {
    onChange({
      ...config,
      ratingScale: { ...ratingScale, ...updates }
    });
  };

  return (
    <div className="space-y-4" data-testid="rating-question-config">
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="rating-min">Minimum Value</Label>
          <input
            id="rating-min"
            type="number"
            value={ratingScale.min}
            onChange={(e) => updateRatingScale({ min: parseInt(e.target.value) || 1 })}
            className="w-full border rounded px-2 py-1"
            min="0"
            max="10"
            data-testid="input-rating-min"
          />
        </div>
        <div>
          <Label htmlFor="rating-max">Maximum Value</Label>
          <input
            id="rating-max"
            type="number"
            value={ratingScale.max}
            onChange={(e) => updateRatingScale({ max: parseInt(e.target.value) || 5 })}
            className="w-full border rounded px-2 py-1"
            min="1"
            max="10"
            data-testid="input-rating-max"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="rating-labels">Scale Labels (optional)</Label>
        <input
          id="rating-labels"
          type="text"
          placeholder="Poor, Fair, Good, Very Good, Excellent"
          value={ratingScale.labels?.join(', ') || ''}
          onChange={(e) => updateRatingScale({ 
            labels: e.target.value ? e.target.value.split(',').map(s => s.trim()) : undefined 
          })}
          className="w-full border rounded px-2 py-1"
          data-testid="input-rating-labels"
        />
        <p className="text-xs text-muted-foreground mt-1">
          Comma-separated labels for each rating level
        </p>
      </div>

      <div>
        <Label htmlFor="rating-help">Help Text (optional)</Label>
        <input
          id="rating-help"
          type="text"
          placeholder="Rate your overall satisfaction..."
          value={config.helpText || ''}
          onChange={(e) => onChange({ ...config, helpText: e.target.value })}
          className="w-full border rounded px-2 py-1"
          data-testid="input-rating-help"
        />
      </div>
    </div>
  );
}