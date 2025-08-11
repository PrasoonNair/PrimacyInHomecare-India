import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { DragDropContext, Droppable, Draggable, type DropResult } from "@hello-pangea/dnd";
import { Plus, Settings, Type, CheckSquare, Radio, Calendar, FileText, Trash2, Edit, GripVertical, Eye } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { useToast } from "@/hooks/use-toast";

export function CustomFormBuilder() {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [isBuilderOpen, setIsBuilderOpen] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
  const [formElements, setFormElements] = useState<any[]>([]);

  const elementTypes = [
    {
      type: "text_input",
      label: "Text Input",
      icon: Type,
      description: "Single line text input field"
    },
    {
      type: "textarea",
      label: "Text Area",
      icon: FileText,
      description: "Multi-line text input field"
    },
    {
      type: "radio_group",
      label: "Radio Group",
      icon: Radio,
      description: "Single selection from multiple options"
    },
    {
      type: "checkbox",
      label: "Checkbox",
      icon: CheckSquare,
      description: "Multiple selection checkboxes"
    },
    {
      type: "date_picker",
      label: "Date Picker",
      icon: Calendar,
      description: "Date selection field"
    },
    {
      type: "number_input",
      label: "Number Input",
      icon: Type,
      description: "Numeric input field"
    }
  ];

  // Mock custom templates for demonstration
  const customTemplates = [
    {
      id: "custom-001",
      name: "Diabetes Management Assessment",
      description: "Custom form for diabetes patient monitoring",
      category: "chronic_condition",
      elements: 12,
      lastModified: "2025-01-10",
      status: "active",
      createdBy: "Dr. Priya Patel"
    },
    {
      id: "custom-002",
      name: "Post-Surgery Recovery Form",
      description: "Assessment form for post-operative care monitoring",
      category: "recovery",
      elements: 8,
      lastModified: "2025-01-08",
      status: "draft",
      createdBy: "Nurse Sunita Devi"
    },
    {
      id: "custom-003",
      name: "Mental Health Screening (Tamil)",
      description: "Mental health assessment form in Tamil language",
      category: "mental_health",
      elements: 15,
      lastModified: "2025-01-05",
      status: "active",
      createdBy: "Dr. Meera Krishnan"
    }
  ];

  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const items = Array.from(formElements);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    setFormElements(items);
  };

  const addElement = (elementType: string) => {
    const newElement = {
      id: `element-${Date.now()}`,
      type: elementType,
      label: `New ${elementType.replace('_', ' ')}`,
      required: false,
      options: elementType === 'radio_group' || elementType === 'checkbox' ? ['Option 1', 'Option 2'] : undefined
    };
    setFormElements([...formElements, newElement]);
  };

  const removeElement = (elementId: string) => {
    setFormElements(formElements.filter(el => el.id !== elementId));
  };

  const updateElement = (elementId: string, updates: any) => {
    setFormElements(formElements.map(el => 
      el.id === elementId ? { ...el, ...updates } : el
    ));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            {t('Custom Form Builder')}
          </h2>
          <p className="text-gray-600 dark:text-gray-300">
            {t('Create and customize assessment forms for specific needs')}
          </p>
        </div>
        
        <Dialog open={isBuilderOpen} onOpenChange={setIsBuilderOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2" data-testid="button-create-form">
              <Plus className="w-4 h-4" />
              {t('Create New Form')}
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-hidden">
            <DialogHeader>
              <DialogTitle>{t('Form Builder')}</DialogTitle>
              <DialogDescription>
                {t('Drag and drop elements to build your custom assessment form')}
              </DialogDescription>
            </DialogHeader>
            
            <div className="grid grid-cols-4 gap-4 h-[70vh]">
              {/* Element Palette */}
              <div className="border-r pr-4">
                <h3 className="font-semibold mb-3">{t('Form Elements')}</h3>
                <div className="space-y-2">
                  {elementTypes.map((element) => {
                    const IconComponent = element.icon;
                    return (
                      <Card 
                        key={element.type}
                        className="cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 p-2"
                        onClick={() => addElement(element.type)}
                        data-testid={`element-${element.type}`}
                      >
                        <div className="flex items-center gap-2">
                          <IconComponent className="w-4 h-4" />
                          <div>
                            <div className="text-sm font-medium">{t(element.label)}</div>
                            <div className="text-xs text-gray-500">{t(element.description)}</div>
                          </div>
                        </div>
                      </Card>
                    );
                  })}
                </div>
              </div>

              {/* Form Canvas */}
              <div className="col-span-2 border-r pr-4">
                <h3 className="font-semibold mb-3">{t('Form Preview')}</h3>
                <ScrollArea className="h-full">
                  <DragDropContext onDragEnd={handleDragEnd}>
                    <Droppable droppableId="form-elements">
                      {(provided) => (
                        <div {...provided.droppableProps} ref={provided.innerRef} className="space-y-2">
                          {formElements.map((element, index) => (
                            <Draggable key={element.id} draggableId={element.id} index={index}>
                              {(provided) => (
                                <Card
                                  ref={provided.innerRef}
                                  {...provided.draggableProps}
                                  className="p-3"
                                  data-testid={`form-element-${element.id}`}
                                >
                                  <div className="flex items-center gap-2">
                                    <div {...provided.dragHandleProps}>
                                      <GripVertical className="w-4 h-4 text-gray-400" />
                                    </div>
                                    <div className="flex-1">
                                      <Label className="text-sm font-medium">{element.label}</Label>
                                      {element.required && <span className="text-red-500 ml-1">*</span>}
                                      {element.type === 'text_input' && (
                                        <Input className="mt-1" placeholder="Enter text..." disabled />
                                      )}
                                      {element.type === 'textarea' && (
                                        <Textarea className="mt-1" placeholder="Enter text..." disabled />
                                      )}
                                      {element.type === 'radio_group' && element.options && (
                                        <div className="mt-2 space-y-1">
                                          {element.options.map((option: string, idx: number) => (
                                            <div key={idx} className="flex items-center space-x-2">
                                              <input type="radio" disabled />
                                              <span className="text-sm">{option}</span>
                                            </div>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                    <div className="flex items-center gap-1">
                                      <Button 
                                        variant="ghost" 
                                        size="sm"
                                        onClick={() => updateElement(element.id, { required: !element.required })}
                                        data-testid={`button-toggle-required-${element.id}`}
                                      >
                                        <Settings className="w-4 h-4" />
                                      </Button>
                                      <Button 
                                        variant="ghost" 
                                        size="sm"
                                        onClick={() => removeElement(element.id)}
                                        data-testid={`button-remove-${element.id}`}
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </Button>
                                    </div>
                                  </div>
                                </Card>
                              )}
                            </Draggable>
                          ))}
                          {provided.placeholder}
                          {formElements.length === 0 && (
                            <div className="text-center py-8 text-gray-500">
                              {t('Drag elements here to build your form')}
                            </div>
                          )}
                        </div>
                      )}
                    </Droppable>
                  </DragDropContext>
                </ScrollArea>
              </div>

              {/* Properties Panel */}
              <div className="pl-4">
                <h3 className="font-semibold mb-3">{t('Form Properties')}</h3>
                <div className="space-y-3">
                  <div>
                    <Label>{t('Form Name')}</Label>
                    <Input placeholder="Enter form name" data-testid="input-form-name" />
                  </div>
                  <div>
                    <Label>{t('Description')}</Label>
                    <Textarea placeholder="Enter description" data-testid="textarea-form-description" />
                  </div>
                  <div>
                    <Label>{t('Category')}</Label>
                    <Select>
                      <SelectTrigger data-testid="select-category">
                        <SelectValue placeholder="Select category" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="needs_assessment">Needs Assessment</SelectItem>
                        <SelectItem value="risk_assessment">Risk Assessment</SelectItem>
                        <SelectItem value="chronic_condition">Chronic Condition</SelectItem>
                        <SelectItem value="mental_health">Mental Health</SelectItem>
                        <SelectItem value="recovery">Recovery</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label>{t('Language')}</Label>
                    <Select>
                      <SelectTrigger data-testid="select-form-language">
                        <SelectValue placeholder="Select language" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="hindi">Hindi</SelectItem>
                        <SelectItem value="english">English</SelectItem>
                        <SelectItem value="tamil">Tamil</SelectItem>
                        <SelectItem value="bengali">Bengali</SelectItem>
                        <SelectItem value="marathi">Marathi</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-4 border-t">
              <Button 
                variant="outline" 
                onClick={() => setIsBuilderOpen(false)}
                data-testid="button-cancel-form"
              >
                {t('Cancel')}
              </Button>
              <Button 
                variant="outline"
                data-testid="button-preview-form"
              >
                <Eye className="w-4 h-4 mr-2" />
                {t('Preview')}
              </Button>
              <Button data-testid="button-save-form">
                {t('Save Form')}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Custom Templates Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {customTemplates.map((template) => (
          <Card 
            key={template.id} 
            className="cursor-pointer transition-all hover:shadow-lg"
            onClick={() => setSelectedTemplate(template)}
            data-testid={`card-template-${template.id}`}
          >
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 dark:bg-purple-900/30 rounded-lg">
                    <Settings className="w-5 h-5 text-purple-600 dark:text-purple-400" />
                  </div>
                  <div>
                    <CardTitle className="text-lg" data-testid={`text-template-name-${template.id}`}>
                      {t(template.name)}
                    </CardTitle>
                    <Badge 
                      variant={template.status === 'active' ? 'default' : 'secondary'}
                      data-testid={`badge-status-${template.id}`}
                    >
                      {t(template.status)}
                    </Badge>
                  </div>
                </div>
                <Button variant="ghost" size="sm" data-testid={`button-edit-${template.id}`}>
                  <Edit className="w-4 h-4" />
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <CardDescription className="mb-3" data-testid={`text-template-description-${template.id}`}>
                {t(template.description)}
              </CardDescription>
              <div className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <div className="flex items-center justify-between">
                  <span>{t('Elements:')}</span>
                  <span data-testid={`text-elements-count-${template.id}`}>{template.elements}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>{t('Category:')}</span>
                  <span data-testid={`text-category-${template.id}`}>{t(template.category)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>{t('Created by:')}</span>
                  <span data-testid={`text-created-by-${template.id}`}>{template.createdBy}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span>{t('Last modified:')}</span>
                  <span data-testid={`text-last-modified-${template.id}`}>{template.lastModified}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Recent Activity */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            {t('Recent Form Builder Activity')}
          </CardTitle>
          <CardDescription>
            {t('Latest updates and modifications to custom forms')}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {[
              {
                action: "Created new form",
                form: "Diabetes Management Assessment",
                user: "Dr. Priya Patel",
                time: "2 hours ago"
              },
              {
                action: "Updated form elements",
                form: "Post-Surgery Recovery Form",
                user: "Nurse Sunita Devi",
                time: "1 day ago"
              },
              {
                action: "Activated form",
                form: "Mental Health Screening (Tamil)",
                user: "Dr. Meera Krishnan",
                time: "3 days ago"
              }
            ].map((activity, index) => (
              <div 
                key={index} 
                className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-800 rounded-lg"
                data-testid={`activity-${index}`}
              >
                <div>
                  <span className="font-medium" data-testid={`text-action-${index}`}>{t(activity.action)}</span>
                  <span className="mx-2 text-gray-500">•</span>
                  <span className="text-blue-600 dark:text-blue-400" data-testid={`text-form-${index}`}>{activity.form}</span>
                </div>
                <div className="text-sm text-gray-500">
                  <span data-testid={`text-user-${index}`}>{activity.user}</span>
                  <span className="mx-2">•</span>
                  <span data-testid={`text-time-${index}`}>{activity.time}</span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}