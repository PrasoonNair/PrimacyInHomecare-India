import React, { useMemo, useState } from "react";
import Ajv from "ajv";
import addFormats from "ajv-formats";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { X, Plus } from "lucide-react";
import { BrandedFormHeader } from "@/components/branded-header";

// Branded Form Wrapper
interface BrandedFormWrapperProps {
  title: string;
  description?: string;
  schema: any;
  value: any;
  onChange: (value: any) => void;
  className?: string;
  compact?: boolean;
}

export function BrandedFormWrapper({ title, description, schema, value, onChange, className, compact = false }: BrandedFormWrapperProps) {
  return (
    <div className="bg-white rounded-lg shadow-sm border">
      <BrandedFormHeader 
        formTitle={title} 
        formDescription={description} 
        compact={compact} 
      />
      <div className="p-6">
        <FormRenderer 
          schema={schema} 
          value={value} 
          onChange={onChange} 
          className={className} 
        />
      </div>
    </div>
  );
}

// Validator hook
function useAjv(schema: any) {
  return useMemo(() => {
    const ajv = new Ajv({ allErrors: true, strict: false });
    addFormats(ajv);
    const validate = ajv.compile(schema);
    return validate;
  }, [schema]);
}

// Field Components
function TextInput({ label, value, onChange, type = "text", required, placeholder }: any) {
  return (
    <div className="space-y-2">
      <Label>
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      <Input
        type={type}
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full"
      />
    </div>
  );
}

function TextAreaField({ label, value, onChange, required, placeholder }: any) {
  return (
    <div className="space-y-2">
      <Label>
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      <Textarea
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full min-h-[100px]"
      />
    </div>
  );
}

function SelectField({ label, value, onChange, options, required, placeholder }: any) {
  return (
    <div className="space-y-2">
      <Label>
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      <Select value={value ?? ""} onValueChange={onChange}>
        <SelectTrigger>
          <SelectValue placeholder={placeholder || "Select..."} />
        </SelectTrigger>
        <SelectContent>
          {options.map((opt: string) => (
            <SelectItem key={opt} value={opt}>
              {opt}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

function CheckboxField({ label, checked, onChange }: any) {
  return (
    <div className="flex items-center space-x-2">
      <Checkbox 
        checked={!!checked} 
        onCheckedChange={onChange}
        id={label}
      />
      <Label htmlFor={label} className="cursor-pointer">
        {label}
      </Label>
    </div>
  );
}

function NumberInput({ label, value, onChange, required, min, max, placeholder }: any) {
  return (
    <div className="space-y-2">
      <Label>
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </Label>
      <Input
        type="number"
        value={value ?? ""}
        onChange={(e) => onChange(e.target.value === "" ? undefined : parseFloat(e.target.value))}
        placeholder={placeholder}
        min={min}
        max={max}
        className="w-full"
      />
    </div>
  );
}

// Array of primitives
function ArrayChips({ label, value = [], onChange }: any) {
  const [draft, setDraft] = useState("");
  
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex flex-wrap gap-2 mb-2">
        {value.map((v: string, idx: number) => (
          <Badge key={idx} variant="secondary" className="pl-3 pr-1 py-1">
            {v}
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="h-4 w-4 p-0 ml-2"
              onClick={() => onChange(value.filter((_: any, i: number) => i !== idx))}
            >
              <X className="h-3 w-3" />
            </Button>
          </Badge>
        ))}
      </div>
      <div className="flex gap-2">
        <Input
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          placeholder="Add item..."
          onKeyPress={(e) => {
            if (e.key === "Enter" && draft.trim()) {
              e.preventDefault();
              onChange([...(value || []), draft.trim()]);
              setDraft("");
            }
          }}
          className="flex-1"
        />
        <Button
          type="button"
          size="sm"
          onClick={() => {
            if (draft.trim()) {
              onChange([...(value || []), draft.trim()]);
              setDraft("");
            }
          }}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}

// Array of objects
function ArrayOfObjects({ label, value = [], onChange, definition }: any) {
  const fields = Object.entries(definition.properties || {}) as [string, any][];
  
  return (
    <div className="space-y-3">
      <Label>{label}</Label>
      {(value as any[]).map((row, idx) => (
        <Card key={idx}>
          <CardContent className="pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {fields.map(([key, spec]) => {
                const v = row[key];
                const req = (definition.required || []).includes(key);
                const update = (nv: any) => {
                  const next = [...value];
                  next[idx] = { ...next[idx], [key]: nv };
                  onChange(next);
                };
                
                const fieldLabel = spec.title || key;
                
                if (spec.type === "number" || spec.type === "integer") {
                  return (
                    <NumberInput
                      key={key}
                      label={fieldLabel}
                      value={v}
                      onChange={update}
                      required={req}
                      min={spec.minimum}
                      max={spec.maximum}
                    />
                  );
                }
                return (
                  <TextInput
                    key={key}
                    label={fieldLabel}
                    value={v}
                    onChange={update}
                    required={req}
                  />
                );
              })}
            </div>
            <div className="mt-3 text-right">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => onChange(value.filter((_: any, i: number) => i !== idx))}
              >
                Remove
              </Button>
            </div>
          </CardContent>
        </Card>
      ))}
      <Button
        type="button"
        variant="outline"
        onClick={() => onChange([...(value || []), {}])}
      >
        Add {label.replace(/s$/, "")}
      </Button>
    </div>
  );
}

// Main form renderer
interface FormRendererProps {
  schema: any;
  value: any;
  onChange: (value: any) => void;
  className?: string;
}

export function FormRenderer({ schema, value, onChange, className }: FormRendererProps) {
  const properties = schema.properties || {};
  const required = schema.required || [];
  
  return (
    <div className={`grid grid-cols-1 md:grid-cols-2 gap-6 ${className || ""}`}>
      {Object.entries(properties).map(([name, spec]: any) => {
        const val = value?.[name];
        const setVal = (v: any) => onChange({ ...(value || {}), [name]: v });
        const isReq = required.includes(name);
        const fieldLabel = spec.title || name;
        
        // Full-width fields
        const fullWidth = spec.type === "array" || name === "description" || name === "notes" || 
                         name === "medical_history" || name === "needs_summary" || 
                         name === "recommendations" || name === "actions_taken";
        
        const fieldElement = (() => {
          // Arrays of objects
          if (spec.type === "array" && spec.items?.type === "object") {
            return (
              <ArrayOfObjects
                label={fieldLabel}
                value={val || []}
                onChange={setVal}
                definition={spec.items}
              />
            );
          }
          
          // Arrays of primitives
          if (spec.type === "array") {
            return (
              <ArrayChips
                label={fieldLabel}
                value={val || []}
                onChange={setVal}
              />
            );
          }
          
          // Boolean fields
          if (spec.type === "boolean") {
            return (
              <CheckboxField
                label={fieldLabel}
                checked={!!val}
                onChange={setVal}
              />
            );
          }
          
          // Number fields
          if (spec.type === "number" || spec.type === "integer") {
            return (
              <NumberInput
                label={fieldLabel}
                value={val}
                onChange={setVal}
                required={isReq}
                min={spec.minimum}
                max={spec.maximum}
              />
            );
          }
          
          // Enum fields (select)
          if (spec.enum) {
            return (
              <SelectField
                label={fieldLabel}
                value={val}
                onChange={setVal}
                options={spec.enum}
                required={isReq}
              />
            );
          }
          
          // Date/datetime fields
          if (spec.format === "date" || spec.format === "date-time") {
            return (
              <TextInput
                label={fieldLabel}
                value={val}
                onChange={setVal}
                type={spec.format === "date" ? "date" : "datetime-local"}
                required={isReq}
              />
            );
          }
          
          // Long text fields
          if (fullWidth) {
            return (
              <TextAreaField
                label={fieldLabel}
                value={val}
                onChange={setVal}
                required={isReq}
              />
            );
          }
          
          // Default text input
          return (
            <TextInput
              label={fieldLabel}
              value={val}
              onChange={setVal}
              type={spec.format === "email" ? "email" : "text"}
              required={isReq}
            />
          );
        })();
        
        return (
          <div key={name} className={fullWidth ? "md:col-span-2" : ""}>
            {fieldElement}
          </div>
        );
      })}
    </div>
  );
}

// Form validator component
interface FormValidatorProps {
  schema: any;
  data: any;
}

export function FormValidator({ schema, data }: FormValidatorProps) {
  const validate = useAjv(schema);
  const isValid = validate(data);
  const errors = validate.errors || [];
  
  if (isValid) {
    return (
      <div className="text-green-600 text-sm">
        ✓ Form is valid
      </div>
    );
  }
  
  return (
    <div className="space-y-2">
      <div className="text-red-600 text-sm font-medium">Validation Errors:</div>
      {errors.map((err, idx) => (
        <div key={idx} className="text-red-600 text-sm">
          • {err.instancePath || "Form"}: {err.message}
        </div>
      ))}
    </div>
  );
}