import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Zap, Settings, Clock, Target, Users, CheckCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

const automationSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  automationType: z.enum(["schedule_optimization", "task_automation", "workflow_streamlining", "notification_automation", "report_generation"]),
  targetProcess: z.string().min(1, "Target process is required"),
  triggerConditions: z.string().optional(),
  actions: z.string().min(1, "Actions are required"),
  isActive: z.boolean().default(true),
  priority: z.enum(["low", "medium", "high"]).default("medium")
});

interface AutomationTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  estimatedTimeSaving: string;
  complexity: 'low' | 'medium' | 'high';
  roleSpecific: string[];
}

const automationTemplates: AutomationTemplate[] = [
  {
    id: 'client-onboarding',
    name: 'Client Onboarding Automation',
    description: 'Automatically create care plans, assign staff, and send welcome communications when new clients are registered',
    category: 'Client Management',
    estimatedTimeSaving: '2.5 hours per client',
    complexity: 'medium',
    roleSpecific: ['care-coordinator', 'branch-manager', 'admin-staff']
  },
  {
    id: 'schedule-optimization',
    name: 'AI-Powered Schedule Optimization',
    description: 'Automatically optimize staff schedules based on skills, location, availability, and client preferences',
    category: 'Scheduling',
    estimatedTimeSaving: '8 hours per week',
    complexity: 'high',
    roleSpecific: ['branch-manager', 'district-manager', 'care-coordinator']
  },
  {
    id: 'documentation-automation',
    name: 'Automated Documentation',
    description: 'Auto-populate care notes, generate reports, and update client records based on staff inputs',
    category: 'Documentation',
    estimatedTimeSaving: '1.5 hours per day',
    complexity: 'low',
    roleSpecific: ['nurse', 'carer', 'admin-staff']
  },
  {
    id: 'compliance-monitoring',
    name: 'Compliance Monitoring',
    description: 'Automatically track compliance requirements, send renewal reminders, and generate audit reports',
    category: 'Compliance',
    estimatedTimeSaving: '4 hours per week',
    complexity: 'medium',
    roleSpecific: ['branch-manager', 'district-manager', 'admin-staff']
  },
  {
    id: 'billing-automation',
    name: 'Automated Billing & Invoicing',
    description: 'Generate invoices, process payments, and send billing notifications automatically',
    category: 'Finance',
    estimatedTimeSaving: '6 hours per week',
    complexity: 'high',
    roleSpecific: ['admin-staff', 'branch-manager', 'franchise-admin']
  },
  {
    id: 'client-communication',
    name: 'Client Communication Automation',
    description: 'Send appointment reminders, care updates, and satisfaction surveys automatically',
    category: 'Communication',
    estimatedTimeSaving: '3 hours per week',
    complexity: 'low',
    roleSpecific: ['care-coordinator', 'admin-staff', 'nurse']
  }
];

interface AutomationSetupProps {
  roleId?: string;
  onAutomationCreated?: () => void;
}

export default function AutomationSetup({ roleId, onAutomationCreated }: AutomationSetupProps) {
  const [showDialog, setShowDialog] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<AutomationTemplate | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const form = useForm<z.infer<typeof automationSchema>>({
    resolver: zodResolver(automationSchema),
    defaultValues: {
      name: "",
      description: "",
      automationType: "task_automation",
      targetProcess: "",
      triggerConditions: "",
      actions: "",
      isActive: true,
      priority: "medium"
    }
  });

  const createAutomationMutation = useMutation({
    mutationFn: async (data: z.infer<typeof automationSchema>) => {
      const response = await apiRequest('POST', '/api/productivity/automation/setup', data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/productivity'] });
      setShowDialog(false);
      form.reset();
      onAutomationCreated?.();
      toast({
        title: "Success",
        description: "Automation setup initiated successfully"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error?.message || "Failed to setup automation",
        variant: "destructive"
      });
    }
  });

  const handleTemplateSelect = (template: AutomationTemplate) => {
    setSelectedTemplate(template);
    form.setValue('name', template.name);
    form.setValue('description', template.description);
    form.setValue('targetProcess', template.category);
    form.setValue('actions', `Implement ${template.name.toLowerCase()} with estimated saving of ${template.estimatedTimeSaving}`);
  };

  const handleSubmit = (data: z.infer<typeof automationSchema>) => {
    createAutomationMutation.mutate(data);
  };

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Filter templates based on role if provided
  const filteredTemplates = roleId 
    ? automationTemplates.filter(template => 
        template.roleSpecific.includes(roleId) || template.roleSpecific.includes('all')
      )
    : automationTemplates;

  return (
    <div className="space-y-6">
      {/* Quick Automation Templates */}
      <Card data-testid="automation-templates">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Zap className="w-5 h-5" />
            <span>Quick Setup Templates</span>
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Choose from pre-configured automation templates designed for your role
          </p>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredTemplates.map((template) => (
              <Card 
                key={template.id} 
                className="cursor-pointer hover:shadow-md transition-shadow border-2 hover:border-primary/20"
                onClick={() => handleTemplateSelect(template)}
                data-testid={`template-${template.id}`}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium">{template.name}</CardTitle>
                    <Badge className={getComplexityColor(template.complexity)}>
                      {template.complexity}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-xs text-muted-foreground mb-3">{template.description}</p>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center space-x-1">
                        <Clock className="w-3 h-3" />
                        <span>Saves:</span>
                      </span>
                      <span className="font-medium text-green-600">{template.estimatedTimeSaving}</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="flex items-center space-x-1">
                        <Target className="w-3 h-3" />
                        <span>Category:</span>
                      </span>
                      <span className="font-medium">{template.category}</span>
                    </div>
                  </div>
                  <Button size="sm" className="w-full mt-3" variant="outline">
                    <Zap className="w-3 h-3 mr-1" />
                    Setup Now
                  </Button>
                </CardContent>
              </Card>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Custom Automation Setup */}
      <Card data-testid="custom-automation">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Settings className="w-5 h-5" />
            <span>Custom Automation Setup</span>
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Create custom automation workflows tailored to your specific needs
          </p>
        </CardHeader>
        <CardContent>
          <Dialog open={showDialog} onOpenChange={setShowDialog}>
            <DialogTrigger asChild>
              <Button className="w-full" data-testid="button-create-custom-automation">
                <Zap className="w-4 h-4 mr-2" />
                Create Custom Automation
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle>Create Custom Automation</DialogTitle>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Automation Name</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Client Visit Reminders" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="automationType"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Automation Type</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select type" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="schedule_optimization">Schedule Optimization</SelectItem>
                              <SelectItem value="task_automation">Task Automation</SelectItem>
                              <SelectItem value="workflow_streamlining">Workflow Streamlining</SelectItem>
                              <SelectItem value="notification_automation">Notification Automation</SelectItem>
                              <SelectItem value="report_generation">Report Generation</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Describe what this automation will do..."
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="targetProcess"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Target Process</FormLabel>
                          <FormControl>
                            <Input placeholder="e.g., Client Communication" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="priority"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Priority</FormLabel>
                          <Select onValueChange={field.onChange} defaultValue={field.value}>
                            <FormControl>
                              <SelectTrigger>
                                <SelectValue placeholder="Select priority" />
                              </SelectTrigger>
                            </FormControl>
                            <SelectContent>
                              <SelectItem value="low">Low</SelectItem>
                              <SelectItem value="medium">Medium</SelectItem>
                              <SelectItem value="high">High</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="triggerConditions"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Trigger Conditions</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="When should this automation trigger? (e.g., daily at 9 AM, when new client is added)"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="actions"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Actions to Perform</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="What actions should be performed? (e.g., send email, create task, update record)"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="isActive"
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                        <div className="space-y-0.5">
                          <FormLabel className="text-base">Activate Immediately</FormLabel>
                          <div className="text-sm text-muted-foreground">
                            Start this automation as soon as it's created
                          </div>
                        </div>
                        <FormControl>
                          <Switch
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <div className="flex justify-end space-x-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => setShowDialog(false)}
                    >
                      Cancel
                    </Button>
                    <Button 
                      type="submit" 
                      disabled={createAutomationMutation.isPending}
                    >
                      {createAutomationMutation.isPending ? "Creating..." : "Create Automation"}
                    </Button>
                  </div>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </CardContent>
      </Card>

      {/* Selected Template Preview */}
      {selectedTemplate && (
        <Card className="border-primary/20 bg-primary/5" data-testid="selected-template-preview">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <span>Selected: {selectedTemplate.name}</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <h4 className="font-medium mb-2">What it does:</h4>
                <p className="text-sm text-muted-foreground">{selectedTemplate.description}</p>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span>Estimated Time Saving:</span>
                  <span className="font-medium text-green-600">{selectedTemplate.estimatedTimeSaving}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Implementation Complexity:</span>
                  <Badge className={getComplexityColor(selectedTemplate.complexity)}>
                    {selectedTemplate.complexity}
                  </Badge>
                </div>
                <div className="flex justify-between text-sm">
                  <span>Category:</span>
                  <span className="font-medium">{selectedTemplate.category}</span>
                </div>
              </div>
            </div>
            <div className="mt-4 flex space-x-2">
              <Button onClick={() => setShowDialog(true)} data-testid="button-configure-template">
                <Settings className="w-4 h-4 mr-2" />
                Configure & Deploy
              </Button>
              <Button variant="outline" onClick={() => setSelectedTemplate(null)}>
                Clear Selection
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}