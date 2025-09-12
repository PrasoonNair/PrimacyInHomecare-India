import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Trash2, Plus } from "lucide-react";
import { cn } from "@/lib/utils";

interface MultipleChoiceQuestionProps {
  question: {
    id: string;
    questionText: string;
    isRequired?: boolean;
    configuration?: {
      options?: Array<{ value: string; label: string }>;
      allowMultiple?: boolean;
      helpText?: string;
    };
  };
  value?: string | string[];
  onChange?: (value: string | string[]) => void;
  disabled?: boolean;
  className?: string;
}

export function MultipleChoiceQuestion({ 
  question, 
  value, 
  onChange, 
  disabled = false,
  className 
}: MultipleChoiceQuestionProps) {
  const config = question.configuration || {};
  const { options = [], allowMultiple = false } = config;

  const handleSingleSelect = (selectedValue: string) => {
    if (!disabled && onChange) {
      onChange(selectedValue);
    }
  };

  const handleMultiSelect = (optionValue: string, checked: boolean) => {
    if (!disabled && onChange) {
      const currentValues = Array.isArray(value) ? value : [];
      if (checked) {
        onChange([...currentValues, optionValue]);
      } else {
        onChange(currentValues.filter(v => v !== optionValue));
      }
    }
  };

  const isSelected = (optionValue: string) => {
    if (allowMultiple) {
      return Array.isArray(value) && value.includes(optionValue);
    }
    return value === optionValue;
  };

  const renderSingleSelect = () => (
    <RadioGroup
      value={typeof value === 'string' ? value : ''}
      onValueChange={handleSingleSelect}
      disabled={disabled}
      className="space-y-3"
      data-testid={`multiple-choice-single-${question.id}`}
    >
      {options.map((option, index) => (
        <div 
          key={option.value} 
          className="flex items-center space-x-2 p-2 rounded-lg hover:bg-muted/50 transition-colors"
        >
          <RadioGroupItem 
            value={option.value} 
            id={`${question.id}-option-${index}`}
            disabled={disabled}
            data-testid={`radio-option-${question.id}-${index}`}
          />
          <Label 
            htmlFor={`${question.id}-option-${index}`}
            className={cn(
              "flex-1 cursor-pointer text-sm",
              disabled && "cursor-not-allowed opacity-50"
            )}
            data-testid={`radio-label-${question.id}-${index}`}
          >
            {option.label}
          </Label>
        </div>
      ))}
    </RadioGroup>
  );

  const renderMultiSelect = () => (
    <div className="space-y-3" data-testid={`multiple-choice-multi-${question.id}`}>
      {options.map((option, index) => {
        const isChecked = isSelected(option.value);
        return (
          <div 
            key={option.value} 
            className="flex items-center space-x-2 p-2 rounded-lg hover:bg-muted/50 transition-colors"
          >
            <Checkbox
              id={`${question.id}-option-${index}`}
              checked={isChecked}
              onCheckedChange={(checked) => handleMultiSelect(option.value, checked as boolean)}
              disabled={disabled}
              data-testid={`checkbox-option-${question.id}-${index}`}
            />
            <Label 
              htmlFor={`${question.id}-option-${index}`}
              className={cn(
                "flex-1 cursor-pointer text-sm",
                disabled && "cursor-not-allowed opacity-50"
              )}
              data-testid={`checkbox-label-${question.id}-${index}`}
            >
              {option.label}
            </Label>
          </div>
        );
      })}
    </div>
  );

  if (options.length === 0) {
    return (
      <Card className={cn("p-4", className)} data-testid={`multiple-choice-question-${question.id}`}>
        <CardContent className="p-0">
          <div className="text-center py-8 text-muted-foreground">
            <p>No options configured for this question.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn("p-4", className)} data-testid={`multiple-choice-question-${question.id}`}>
      <CardContent className="p-0 space-y-4">
        <div className="space-y-2">
          <Label className="text-base font-medium" data-testid={`multiple-choice-question-text-${question.id}`}>
            {question.questionText}
            {question.isRequired && <span className="text-destructive ml-1">*</span>}
          </Label>
          
          {config.helpText && (
            <p className="text-sm text-muted-foreground" data-testid={`multiple-choice-help-text-${question.id}`}>
              {config.helpText}
            </p>
          )}

          {allowMultiple && (
            <Badge variant="secondary" className="text-xs" data-testid={`multiple-choice-multi-badge-${question.id}`}>
              Select all that apply
            </Badge>
          )}
        </div>

        {allowMultiple ? renderMultiSelect() : renderSingleSelect()}

        {allowMultiple && Array.isArray(value) && value.length > 0 && (
          <div className="pt-2">
            <p className="text-sm text-muted-foreground" data-testid={`multiple-choice-selection-count-${question.id}`}>
              {value.length} option{value.length !== 1 ? 's' : ''} selected
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Configuration component for survey builder
interface MultipleChoiceQuestionConfigProps {
  config: {
    options?: Array<{ value: string; label: string }>;
    allowMultiple?: boolean;
    helpText?: string;
  };
  onChange: (config: any) => void;
}

export function MultipleChoiceQuestionConfig({ config, onChange }: MultipleChoiceQuestionConfigProps) {
  const options = config.options || [];
  const [newOption, setNewOption] = useState({ value: '', label: '' });

  const addOption = () => {
    if (newOption.label.trim()) {
      const value = newOption.value.trim() || newOption.label.toLowerCase().replace(/[^a-z0-9]/g, '_');
      const updatedOptions = [...options, { value, label: newOption.label.trim() }];
      onChange({ ...config, options: updatedOptions });
      setNewOption({ value: '', label: '' });
    }
  };

  const removeOption = (index: number) => {
    const updatedOptions = options.filter((_, i) => i !== index);
    onChange({ ...config, options: updatedOptions });
  };

  const updateOption = (index: number, field: 'value' | 'label', newValue: string) => {
    const updatedOptions = options.map((option, i) => 
      i === index ? { ...option, [field]: newValue } : option
    );
    onChange({ ...config, options: updatedOptions });
  };

  return (
    <div className="space-y-4" data-testid="multiple-choice-question-config">
      <div className="flex items-center space-x-2">
        <input
          type="checkbox"
          id="allow-multiple"
          checked={config.allowMultiple || false}
          onChange={(e) => onChange({ ...config, allowMultiple: e.target.checked })}
          data-testid="checkbox-allow-multiple"
        />
        <Label htmlFor="allow-multiple">Allow multiple selections</Label>
      </div>

      <div>
        <Label>Answer Options</Label>
        <div className="space-y-2 mt-2">
          {options.map((option, index) => (
            <div key={index} className="flex items-center gap-2 p-2 border rounded" data-testid={`option-config-${index}`}>
              <Input
                value={option.label}
                onChange={(e) => updateOption(index, 'label', e.target.value)}
                placeholder="Option label"
                className="flex-1"
                data-testid={`option-label-${index}`}
              />
              <Input
                value={option.value}
                onChange={(e) => updateOption(index, 'value', e.target.value)}
                placeholder="Option value"
                className="w-32"
                data-testid={`option-value-${index}`}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => removeOption(index)}
                data-testid={`option-remove-${index}`}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))}
          
          <div className="flex items-center gap-2 p-2 border rounded border-dashed">
            <Input
              value={newOption.label}
              onChange={(e) => setNewOption({ ...newOption, label: e.target.value })}
              placeholder="New option label"
              className="flex-1"
              onKeyPress={(e) => e.key === 'Enter' && addOption()}
              data-testid="input-new-option-label"
            />
            <Input
              value={newOption.value}
              onChange={(e) => setNewOption({ ...newOption, value: e.target.value })}
              placeholder="Value (optional)"
              className="w-32"
              onKeyPress={(e) => e.key === 'Enter' && addOption()}
              data-testid="input-new-option-value"
            />
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={addOption}
              disabled={!newOption.label.trim()}
              data-testid="button-add-option"
            >
              <Plus className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>

      <div>
        <Label htmlFor="multiple-choice-help">Help Text (optional)</Label>
        <Input
          id="multiple-choice-help"
          type="text"
          placeholder="Choose the option that best describes..."
          value={config.helpText || ''}
          onChange={(e) => onChange({ ...config, helpText: e.target.value })}
          className="mt-1"
          data-testid="input-multiple-choice-help"
        />
      </div>
    </div>
  );
}