import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";

interface TextQuestionProps {
  question: {
    id: string;
    questionText: string;
    isRequired?: boolean;
    configuration?: {
      minLength?: number;
      maxLength?: number;
      placeholder?: string;
      helpText?: string;
      multiline?: boolean;
    };
  };
  value?: string;
  onChange?: (value: string) => void;
  disabled?: boolean;
  className?: string;
}

export function TextQuestion({ 
  question, 
  value = '', 
  onChange, 
  disabled = false,
  className 
}: TextQuestionProps) {
  const config = question.configuration || {};
  const { minLength, maxLength, placeholder, multiline = false } = config;

  const handleChange = (newValue: string) => {
    if (!disabled && onChange) {
      onChange(newValue);
    }
  };

  const currentLength = value?.length || 0;
  const hasLengthLimit = maxLength && maxLength > 0;
  const isValidLength = !minLength || currentLength >= minLength;
  const isWithinMaxLength = !maxLength || currentLength <= maxLength;

  const getCharacterCountColor = () => {
    if (!isWithinMaxLength) return "text-destructive";
    if (hasLengthLimit && currentLength > maxLength * 0.8) return "text-yellow-600";
    return "text-muted-foreground";
  };

  const InputComponent = multiline ? Textarea : Input;

  return (
    <Card className={cn("p-4", className)} data-testid={`text-question-${question.id}`}>
      <CardContent className="p-0 space-y-4">
        <div className="space-y-2">
          <Label className="text-base font-medium" data-testid={`text-question-text-${question.id}`}>
            {question.questionText}
            {question.isRequired && <span className="text-destructive ml-1">*</span>}
          </Label>
          
          {config.helpText && (
            <p className="text-sm text-muted-foreground" data-testid={`text-help-text-${question.id}`}>
              {config.helpText}
            </p>
          )}

          {(minLength || maxLength) && (
            <div className="flex items-center gap-2">
              {minLength && (
                <Badge 
                  variant={isValidLength ? "secondary" : "destructive"} 
                  className="text-xs"
                  data-testid={`text-min-length-badge-${question.id}`}
                >
                  Min: {minLength} chars
                </Badge>
              )}
              {maxLength && (
                <Badge variant="outline" className="text-xs" data-testid={`text-max-length-badge-${question.id}`}>
                  Max: {maxLength} chars
                </Badge>
              )}
            </div>
          )}
        </div>

        <div className="space-y-2">
          <InputComponent
            value={value}
            onChange={(e) => handleChange(e.target.value)}
            placeholder={placeholder || `Enter your ${multiline ? 'response' : 'answer'}...`}
            disabled={disabled}
            className={cn(
              "w-full",
              !isWithinMaxLength && "border-destructive focus:border-destructive",
              multiline && "min-h-[100px] resize-y"
            )}
            rows={multiline ? 4 : undefined}
            maxLength={maxLength || undefined}
            data-testid={`text-input-${question.id}`}
          />

          <div className="flex justify-between items-center text-sm">
            {!isValidLength && minLength && (
              <span className="text-destructive" data-testid={`text-min-error-${question.id}`}>
                Minimum {minLength} characters required
              </span>
            )}
            
            {hasLengthLimit && (
              <span 
                className={cn("ml-auto", getCharacterCountColor())}
                data-testid={`text-char-count-${question.id}`}
              >
                {currentLength}/{maxLength}
              </span>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Configuration component for survey builder
interface TextQuestionConfigProps {
  config: {
    minLength?: number;
    maxLength?: number;
    placeholder?: string;
    helpText?: string;
    multiline?: boolean;
  };
  onChange: (config: any) => void;
}

export function TextQuestionConfig({ config, onChange }: TextQuestionConfigProps) {
  const updateConfig = (updates: Partial<typeof config>) => {
    onChange({ ...config, ...updates });
  };

  return (
    <div className="space-y-4" data-testid="text-question-config">
      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="multiline"
          checked={config.multiline || false}
          onChange={(e) => updateConfig({ multiline: e.target.checked })}
          data-testid="checkbox-multiline"
        />
        <Label htmlFor="multiline">Multi-line text (textarea)</Label>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="min-length">Minimum Length</Label>
          <Input
            id="min-length"
            type="number"
            value={config.minLength || ''}
            onChange={(e) => updateConfig({ minLength: parseInt(e.target.value) || undefined })}
            placeholder="0"
            min="0"
            max="1000"
            data-testid="input-min-length"
          />
        </div>
        <div>
          <Label htmlFor="max-length">Maximum Length</Label>
          <Input
            id="max-length"
            type="number"
            value={config.maxLength || ''}
            onChange={(e) => updateConfig({ maxLength: parseInt(e.target.value) || undefined })}
            placeholder="No limit"
            min="1"
            max="10000"
            data-testid="input-max-length"
          />
        </div>
      </div>

      <div>
        <Label htmlFor="placeholder">Placeholder Text</Label>
        <Input
          id="placeholder"
          type="text"
          value={config.placeholder || ''}
          onChange={(e) => updateConfig({ placeholder: e.target.value })}
          placeholder="Enter your response..."
          data-testid="input-placeholder"
        />
      </div>

      <div>
        <Label htmlFor="text-help">Help Text (optional)</Label>
        <Input
          id="text-help"
          type="text"
          value={config.helpText || ''}
          onChange={(e) => updateConfig({ helpText: e.target.value })}
          placeholder="Provide additional context..."
          data-testid="input-text-help"
        />
      </div>
    </div>
  );
}