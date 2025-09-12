import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Check, X, ThumbsUp, ThumbsDown } from "lucide-react";
import { cn } from "@/lib/utils";

interface YesNoQuestionProps {
  question: {
    id: string;
    questionText: string;
    isRequired?: boolean;
    configuration?: {
      yesLabel?: string;
      noLabel?: string;
      helpText?: string;
      displayStyle?: 'buttons' | 'radio' | 'thumbs';
    };
  };
  value?: boolean | null;
  onChange?: (value: boolean) => void;
  disabled?: boolean;
  className?: string;
}

export function YesNoQuestion({ 
  question, 
  value, 
  onChange, 
  disabled = false,
  className 
}: YesNoQuestionProps) {
  const config = question.configuration || {};
  const { 
    yesLabel = 'Yes', 
    noLabel = 'No', 
    displayStyle = 'buttons' 
  } = config;

  const handleChange = (newValue: boolean) => {
    if (!disabled && onChange) {
      onChange(newValue);
    }
  };

  const renderButtons = () => (
    <div className="flex gap-3" data-testid={`yes-no-buttons-${question.id}`}>
      <Button
        type="button"
        variant={value === true ? "default" : "outline"}
        className={cn(
          "flex-1 h-12",
          value === true && "bg-green-600 hover:bg-green-700 border-green-600",
          disabled && "cursor-not-allowed opacity-50"
        )}
        onClick={() => handleChange(true)}
        disabled={disabled}
        data-testid={`yes-button-${question.id}`}
      >
        <Check className="h-4 w-4 mr-2" />
        {yesLabel}
      </Button>
      <Button
        type="button"
        variant={value === false ? "default" : "outline"}
        className={cn(
          "flex-1 h-12",
          value === false && "bg-red-600 hover:bg-red-700 border-red-600",
          disabled && "cursor-not-allowed opacity-50"
        )}
        onClick={() => handleChange(false)}
        disabled={disabled}
        data-testid={`no-button-${question.id}`}
      >
        <X className="h-4 w-4 mr-2" />
        {noLabel}
      </Button>
    </div>
  );

  const renderRadio = () => (
    <RadioGroup
      value={value === null || value === undefined ? '' : value.toString()}
      onValueChange={(val) => handleChange(val === 'true')}
      disabled={disabled}
      className="flex flex-col space-y-3"
      data-testid={`yes-no-radio-${question.id}`}
    >
      <div className="flex items-center space-x-2">
        <RadioGroupItem 
          value="true" 
          id={`${question.id}-yes`}
          disabled={disabled}
          data-testid={`yes-radio-${question.id}`}
        />
        <Label 
          htmlFor={`${question.id}-yes`}
          className={cn(
            "cursor-pointer",
            disabled && "cursor-not-allowed opacity-50"
          )}
        >
          {yesLabel}
        </Label>
      </div>
      <div className="flex items-center space-x-2">
        <RadioGroupItem 
          value="false" 
          id={`${question.id}-no`}
          disabled={disabled}
          data-testid={`no-radio-${question.id}`}
        />
        <Label 
          htmlFor={`${question.id}-no`}
          className={cn(
            "cursor-pointer",
            disabled && "cursor-not-allowed opacity-50"
          )}
        >
          {noLabel}
        </Label>
      </div>
    </RadioGroup>
  );

  const renderThumbs = () => (
    <div className="flex gap-3 justify-center" data-testid={`yes-no-thumbs-${question.id}`}>
      <Button
        type="button"
        variant={value === true ? "default" : "outline"}
        size="lg"
        className={cn(
          "h-16 w-20 flex-col gap-1",
          value === true && "bg-green-600 hover:bg-green-700 border-green-600",
          disabled && "cursor-not-allowed opacity-50"
        )}
        onClick={() => handleChange(true)}
        disabled={disabled}
        data-testid={`thumbs-up-${question.id}`}
      >
        <ThumbsUp className="h-6 w-6" />
        <span className="text-xs">{yesLabel}</span>
      </Button>
      <Button
        type="button"
        variant={value === false ? "default" : "outline"}
        size="lg"
        className={cn(
          "h-16 w-20 flex-col gap-1",
          value === false && "bg-red-600 hover:bg-red-700 border-red-600",
          disabled && "cursor-not-allowed opacity-50"
        )}
        onClick={() => handleChange(false)}
        disabled={disabled}
        data-testid={`thumbs-down-${question.id}`}
      >
        <ThumbsDown className="h-6 w-6" />
        <span className="text-xs">{noLabel}</span>
      </Button>
    </div>
  );

  const renderInputComponent = () => {
    switch (displayStyle) {
      case 'radio':
        return renderRadio();
      case 'thumbs':
        return renderThumbs();
      case 'buttons':
      default:
        return renderButtons();
    }
  };

  return (
    <Card className={cn("p-4", className)} data-testid={`yes-no-question-${question.id}`}>
      <CardContent className="p-0 space-y-4">
        <div className="space-y-2">
          <Label className="text-base font-medium" data-testid={`yes-no-question-text-${question.id}`}>
            {question.questionText}
            {question.isRequired && <span className="text-destructive ml-1">*</span>}
          </Label>
          
          {config.helpText && (
            <p className="text-sm text-muted-foreground" data-testid={`yes-no-help-text-${question.id}`}>
              {config.helpText}
            </p>
          )}
        </div>

        {renderInputComponent()}

        {value !== null && (
          <div className="pt-2">
            <Badge 
              variant={value ? "default" : "secondary"} 
              className={cn(
                "text-xs",
                value && "bg-green-600 hover:bg-green-700",
                !value && "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300"
              )}
              data-testid={`yes-no-selection-${question.id}`}
            >
              Selected: {value ? yesLabel : noLabel}
            </Badge>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Configuration component for survey builder
interface YesNoQuestionConfigProps {
  config: {
    yesLabel?: string;
    noLabel?: string;
    helpText?: string;
    displayStyle?: 'buttons' | 'radio' | 'thumbs';
  };
  onChange: (config: any) => void;
}

export function YesNoQuestionConfig({ config, onChange }: YesNoQuestionConfigProps) {
  const updateConfig = (updates: Partial<typeof config>) => {
    onChange({ ...config, ...updates });
  };

  return (
    <div className="space-y-4" data-testid="yes-no-question-config">
      <div>
        <Label htmlFor="display-style">Display Style</Label>
        <select
          id="display-style"
          value={config.displayStyle || 'buttons'}
          onChange={(e) => updateConfig({ displayStyle: e.target.value as any })}
          className="w-full border rounded px-2 py-1 mt-1"
          data-testid="select-display-style"
        >
          <option value="buttons">Buttons</option>
          <option value="radio">Radio Buttons</option>
          <option value="thumbs">Thumbs Up/Down</option>
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="yes-label">Yes Label</Label>
          <Input
            id="yes-label"
            type="text"
            value={config.yesLabel || 'Yes'}
            onChange={(e) => updateConfig({ yesLabel: e.target.value })}
            placeholder="Yes"
            data-testid="input-yes-label"
          />
        </div>
        <div>
          <Label htmlFor="no-label">No Label</Label>
          <Input
            id="no-label"
            type="text"
            value={config.noLabel || 'No'}
            onChange={(e) => updateConfig({ noLabel: e.target.value })}
            placeholder="No"
            data-testid="input-no-label"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="yes-no-help">Help Text (optional)</Label>
        <Input
          id="yes-no-help"
          type="text"
          value={config.helpText || ''}
          onChange={(e) => updateConfig({ helpText: e.target.value })}
          placeholder="Choose the option that applies..."
          data-testid="input-yes-no-help"
        />
      </div>
    </div>
  );
}