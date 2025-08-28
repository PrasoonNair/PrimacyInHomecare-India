import React, { useState, useEffect } from 'react';
import { DragDropContext, Droppable, Draggable, DropResult } from '@hello-pangea/dnd';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { 
  GripVertical, 
  X, 
  Settings, 
  Plus,
  LayoutGrid,
  Save,
  RotateCcw
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { cn } from '@/lib/utils';

// Widget types
export interface Widget {
  id: string;
  type: string;
  title: string;
  position: number;
  size: 'small' | 'medium' | 'large' | 'full';
  settings?: Record<string, any>;
  visible: boolean;
}

export interface WidgetSystemProps {
  userId: string;
  role: string;
  availableWidgets: WidgetConfig[];
  children?: (widgets: Widget[]) => React.ReactNode;
}

export interface WidgetConfig {
  type: string;
  title: string;
  description: string;
  defaultSize: 'small' | 'medium' | 'large' | 'full';
  component: React.ComponentType<WidgetProps>;
  allowedRoles?: string[];
  icon?: React.ComponentType<{ className?: string }>;
}

export interface WidgetProps {
  widget: Widget;
  onSettings?: () => void;
  onRemove?: () => void;
  isEditing?: boolean;
}

const WidgetSystem: React.FC<WidgetSystemProps> = ({
  userId,
  role,
  availableWidgets,
  children
}) => {
  const { toast } = useToast();
  const [isEditing, setIsEditing] = useState(false);
  const [widgets, setWidgets] = useState<Widget[]>([]);
  const [showAddWidget, setShowAddWidget] = useState(false);

  // Load saved widget configuration
  const { data: savedConfig } = useQuery({
    queryKey: [`/api/widgets/${userId}`],
    enabled: !!userId,
  });

  // Save widget configuration mutation
  const saveWidgetsMutation = useMutation({
    mutationFn: async (widgets: Widget[]) => {
      return apiRequest('POST', `/api/widgets/${userId}`, { widgets });
    },
    onSuccess: () => {
      toast({
        title: "Dashboard Saved",
        description: "Your widget layout has been saved successfully.",
      });
      queryClient.invalidateQueries({ queryKey: [`/api/widgets/${userId}`] });
    },
    onError: () => {
      toast({
        title: "Save Failed",
        description: "Failed to save widget layout. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Initialize widgets from saved config or defaults
  useEffect(() => {
    if (savedConfig && savedConfig.widgets && Array.isArray(savedConfig.widgets)) {
      setWidgets(savedConfig.widgets);
    } else {
      // Create default widgets based on role
      const defaultWidgets = availableWidgets
        .filter(w => !w.allowedRoles || w.allowedRoles.includes(role))
        .slice(0, 6)
        .map((config, index) => ({
          id: `widget-${Date.now()}-${index}`,
          type: config.type,
          title: config.title,
          position: index,
          size: config.defaultSize,
          visible: true
        }));
      setWidgets(defaultWidgets);
    }
  }, [savedConfig, availableWidgets, role]);

  // Handle drag end
  const handleDragEnd = (result: DropResult) => {
    if (!result.destination) return;

    const items = Array.from(widgets);
    const [reorderedItem] = items.splice(result.source.index, 1);
    items.splice(result.destination.index, 0, reorderedItem);

    // Update positions
    const updatedWidgets = items.map((widget, index) => ({
      ...widget,
      position: index
    }));

    setWidgets(updatedWidgets);
  };

  // Add new widget
  const handleAddWidget = (config: WidgetConfig) => {
    const newWidget: Widget = {
      id: `widget-${Date.now()}`,
      type: config.type,
      title: config.title,
      position: widgets.length,
      size: config.defaultSize,
      visible: true
    };
    setWidgets([...widgets, newWidget]);
    setShowAddWidget(false);
    toast({
      title: "Widget Added",
      description: `${config.title} has been added to your dashboard.`,
    });
  };

  // Remove widget
  const handleRemoveWidget = (widgetId: string) => {
    setWidgets(widgets.filter(w => w.id !== widgetId));
    toast({
      title: "Widget Removed",
      description: "The widget has been removed from your dashboard.",
    });
  };

  // Toggle widget visibility
  const handleToggleVisibility = (widgetId: string) => {
    setWidgets(widgets.map(w => 
      w.id === widgetId ? { ...w, visible: !w.visible } : w
    ));
  };

  // Change widget size
  const handleChangeSize = (widgetId: string, size: Widget['size']) => {
    setWidgets(widgets.map(w => 
      w.id === widgetId ? { ...w, size } : w
    ));
  };

  // Save current layout
  const handleSave = () => {
    saveWidgetsMutation.mutate(widgets);
    setIsEditing(false);
  };

  // Reset to default layout
  const handleReset = () => {
    const defaultWidgets = availableWidgets
      .filter(w => !w.allowedRoles || w.allowedRoles.includes(role))
      .slice(0, 6)
      .map((config, index) => ({
        id: `widget-${Date.now()}-${index}`,
        type: config.type,
        title: config.title,
        position: index,
        size: config.defaultSize,
        visible: true
      }));
    setWidgets(defaultWidgets);
    toast({
      title: "Dashboard Reset",
      description: "Your dashboard has been reset to default layout.",
    });
  };

  const getSizeClass = (size: Widget['size']) => {
    switch (size) {
      case 'small': return 'col-span-1';
      case 'medium': return 'col-span-2';
      case 'large': return 'col-span-3';
      case 'full': return 'col-span-4';
      default: return 'col-span-1';
    }
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex justify-between items-center p-4 bg-white rounded-lg shadow-sm">
        <h2 className="text-xl font-bold text-gray-800">Dashboard Widgets</h2>
        <div className="flex gap-2">
          {isEditing ? (
            <>
              <Button
                onClick={() => setShowAddWidget(!showAddWidget)}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <Plus className="h-4 w-4" />
                Add Widget
              </Button>
              <Button
                onClick={handleReset}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                <RotateCcw className="h-4 w-4" />
                Reset
              </Button>
              <Button
                onClick={handleSave}
                size="sm"
                className="gap-2 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800"
              >
                <Save className="h-4 w-4" />
                Save Layout
              </Button>
              <Button
                onClick={() => setIsEditing(false)}
                variant="ghost"
                size="sm"
              >
                Cancel
              </Button>
            </>
          ) : (
            <Button
              onClick={() => setIsEditing(true)}
              variant="outline"
              size="sm"
              className="gap-2"
            >
              <Settings className="h-4 w-4" />
              Customize
            </Button>
          )}
        </div>
      </div>

      {/* Add Widget Panel */}
      {showAddWidget && isEditing && (
        <Card className="p-4">
          <h3 className="font-semibold mb-4">Available Widgets</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {availableWidgets
              .filter(w => !w.allowedRoles || w.allowedRoles.includes(role))
              .filter(w => !widgets.some(widget => widget.type === w.type))
              .map((config) => (
                <Button
                  key={config.type}
                  onClick={() => handleAddWidget(config)}
                  variant="outline"
                  className="h-auto py-3 px-4 flex flex-col items-center gap-2 hover:shadow-md transition-all"
                >
                  {config.icon && <config.icon className="h-5 w-5" />}
                  <span className="text-xs font-medium">{config.title}</span>
                </Button>
              ))}
          </div>
        </Card>
      )}

      {/* Widget Grid */}
      <DragDropContext onDragEnd={handleDragEnd}>
        <Droppable droppableId="widgets" direction="horizontal">
          {(provided) => (
            <div
              {...provided.droppableProps}
              ref={provided.innerRef}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 min-h-[200px]"
            >
              {widgets
                .sort((a, b) => a.position - b.position)
                .map((widget, index) => {
                  const widgetConfig = availableWidgets.find(w => w.type === widget.type);
                  if (!widgetConfig || !widget.visible) return null;

                  const WidgetComponent = widgetConfig.component;

                  return (
                    <Draggable
                      key={widget.id}
                      draggableId={widget.id}
                      index={index}
                      isDragDisabled={!isEditing}
                    >
                      {(provided, snapshot) => (
                        <div
                          ref={provided.innerRef}
                          {...provided.draggableProps}
                          className={cn(
                            getSizeClass(widget.size),
                            'transition-all',
                            snapshot.isDragging && 'opacity-50 rotate-2'
                          )}
                        >
                          <Card className={cn(
                            'relative h-full overflow-hidden',
                            isEditing && 'ring-2 ring-blue-200',
                            'hover:shadow-lg transition-shadow duration-200'
                          )}>
                            {isEditing && (
                              <div className="absolute top-0 left-0 right-0 bg-gradient-to-b from-gray-100 to-transparent p-2 flex justify-between items-center z-10">
                                <div
                                  {...provided.dragHandleProps}
                                  className="cursor-move p-1 hover:bg-gray-200 rounded"
                                >
                                  <GripVertical className="h-4 w-4 text-gray-600" />
                                </div>
                                <div className="flex gap-1">
                                  <select
                                    value={widget.size}
                                    onChange={(e) => handleChangeSize(widget.id, e.target.value as Widget['size'])}
                                    className="text-xs border rounded px-1 py-0.5"
                                    data-testid={`widget-size-${widget.id}`}
                                  >
                                    <option value="small">Small</option>
                                    <option value="medium">Medium</option>
                                    <option value="large">Large</option>
                                    <option value="full">Full</option>
                                  </select>
                                  <Button
                                    size="icon"
                                    variant="ghost"
                                    className="h-6 w-6"
                                    onClick={() => handleRemoveWidget(widget.id)}
                                    data-testid={`remove-widget-${widget.id}`}
                                  >
                                    <X className="h-3 w-3" />
                                  </Button>
                                </div>
                              </div>
                            )}
                            <div className={cn(isEditing && 'pt-10')}>
                              <WidgetComponent
                                widget={widget}
                                isEditing={isEditing}
                                onRemove={() => handleRemoveWidget(widget.id)}
                              />
                            </div>
                          </Card>
                        </div>
                      )}
                    </Draggable>
                  );
                })}
              {provided.placeholder}
            </div>
          )}
        </Droppable>
      </DragDropContext>

      {/* Custom render function */}
      {children && !isEditing && children(widgets.filter(w => w.visible))}
    </div>
  );
};

export default WidgetSystem;