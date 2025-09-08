import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Bell, CheckCircle, Clock, AlertCircle, MessageSquare, Users, Settings, Zap, Play, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { BrandedHeader } from "@/components/branded-header";

interface Workflow {
  id: string;
  name: string;
  type: string;
  triggerEvent: string;
  conditions: any;
  actions: any;
  isActive: boolean;
  createdAt: string;
}

interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  priority: string;
  isRead: boolean;
  createdAt: string;
}

interface Task {
  id: string;
  title: string;
  description: string;
  status: string;
  priority: string;
  dueDate?: string;
  createdAt: string;
}

interface Message {
  id: string;
  content: string;
  messageType: string;
  isEmergency: boolean;
  isRead: boolean;
  createdAt: string;
}

export default function WorkflowAutomation() {
  const { toast } = useToast();
  const [selectedWorkflow, setSelectedWorkflow] = useState<Workflow | null>(null);
  const [newWorkflow, setNewWorkflow] = useState({
    name: '',
    type: 'form_automation',
    triggerEvent: 'form_submit',
    conditions: {},
    actions: {}
  });

  // Fetch workflows
  const { data: workflows = [] } = useQuery<Workflow[]>({
    queryKey: ['/api/workflows'],
  });

  // Fetch notifications
  const { data: notifications = [] } = useQuery<Notification[]>({
    queryKey: ['/api/notifications'],
  });

  // Fetch tasks
  const { data: tasks = [] } = useQuery<Task[]>({
    queryKey: ['/api/tasks'],
  });

  // Fetch messages
  const { data: messages = [] } = useQuery<Message[]>({
    queryKey: ['/api/messages'],
  });

  // Create workflow mutation
  const createWorkflowMutation = useMutation({
    mutationFn: async (workflow: any) => {
      const response = await apiRequest('POST', '/api/workflows', workflow);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/workflows'] });
      toast({
        title: "Success",
        description: "Workflow created successfully"
      });
      setNewWorkflow({
        name: '',
        type: 'form_automation',
        triggerEvent: 'form_submit',
        conditions: {},
        actions: {}
      });
    }
  });

  // Trigger workflow mutation
  const triggerWorkflowMutation = useMutation({
    mutationFn: async ({ workflowId, entityId, entityType }: any) => {
      const response = await apiRequest('POST', `/api/workflows/${workflowId}/trigger`, { entityId, entityType, triggeredBy: 'manual' });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Success",
        description: "Workflow triggered successfully"
      });
    }
  });

  // Mark notification as read
  const markNotificationReadMutation = useMutation({
    mutationFn: async (notificationId: string) => {
      const response = await apiRequest('PUT', `/api/notifications/${notificationId}/read`);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/notifications'] });
    }
  });

  // Create task mutation
  const createTaskMutation = useMutation({
    mutationFn: async (task: any) => {
      const response = await apiRequest('POST', '/api/tasks', task);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/tasks'] });
      toast({
        title: "Success",
        description: "Task created successfully"
      });
    }
  });

  // Send emergency alert mutation
  const sendEmergencyAlertMutation = useMutation({
    mutationFn: (content: string) => apiRequest('POST', '/api/emergency-alert', { content }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/messages'] });
      toast({
        title: "Emergency Alert Sent",
        description: "Alert has been broadcast to all relevant staff"
      });
    }
  });

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'form_automation': return <Settings className="h-4 w-4" />;
      case 'conditional': return <Zap className="h-4 w-4" />;
      case 'notification': return <Bell className="h-4 w-4" />;
      case 'billing': return <CheckCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-red-100 text-red-800';
      case 'high': return 'bg-orange-100 text-orange-800';
      case 'normal': return 'bg-blue-100 text-blue-800';
      case 'low': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="p-6 space-y-6">
      <BrandedHeader 
        title="Workflow Automation" 
        subtitle="Automate workflows, manage notifications, tasks, and communications" 
      />

      <Tabs defaultValue="workflows" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="workflows">Workflows</TabsTrigger>
          <TabsTrigger value="notifications">
            Notifications
            {notifications.filter(n => !n.isRead).length > 0 && (
              <Badge variant="destructive" className="ml-2">
                {notifications.filter(n => !n.isRead).length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="tasks">
            Tasks
            {tasks.filter(t => t.status === 'pending').length > 0 && (
              <Badge variant="secondary" className="ml-2">
                {tasks.filter(t => t.status === 'pending').length}
              </Badge>
            )}
          </TabsTrigger>
          <TabsTrigger value="messages">Messages</TabsTrigger>
        </TabsList>

        <TabsContent value="workflows" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Automation Workflows</h2>
            <Dialog>
              <DialogTrigger asChild>
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  Create Workflow
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create New Workflow</DialogTitle>
                  <DialogDescription>
                    Define automation rules to streamline your processes
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="workflow-name">Workflow Name</Label>
                    <Input
                      id="workflow-name"
                      value={newWorkflow.name}
                      onChange={(e) => setNewWorkflow({...newWorkflow, name: e.target.value})}
                      placeholder="e.g., Auto-populate Assessment Form"
                    />
                  </div>
                  <div>
                    <Label htmlFor="workflow-type">Type</Label>
                    <Select 
                      value={newWorkflow.type} 
                      onValueChange={(value) => setNewWorkflow({...newWorkflow, type: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="form_automation">Form Automation</SelectItem>
                        <SelectItem value="conditional">Conditional Logic</SelectItem>
                        <SelectItem value="notification">Notifications</SelectItem>
                        <SelectItem value="billing">Billing & Invoicing</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="trigger-event">Trigger Event</Label>
                    <Select 
                      value={newWorkflow.triggerEvent} 
                      onValueChange={(value) => setNewWorkflow({...newWorkflow, triggerEvent: value})}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="form_submit">Form Submission</SelectItem>
                        <SelectItem value="approval">Approval Process</SelectItem>
                        <SelectItem value="schedule">Scheduled Event</SelectItem>
                        <SelectItem value="status_change">Status Change</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <DialogFooter>
                  <Button 
                    onClick={() => createWorkflowMutation.mutate(newWorkflow)}
                    disabled={createWorkflowMutation.isPending}
                  >
                    Create Workflow
                  </Button>
                </DialogFooter>
              </DialogContent>
            </Dialog>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {workflows.map((workflow) => (
              <Card key={workflow.id} className="relative">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      {getTypeIcon(workflow.type)}
                      <CardTitle className="text-lg">{workflow.name}</CardTitle>
                    </div>
                    <Badge variant={workflow.isActive ? "default" : "secondary"}>
                      {workflow.isActive ? "Active" : "Inactive"}
                    </Badge>
                  </div>
                  <CardDescription>
                    {workflow.type.replace('_', ' ').toUpperCase()} • {workflow.triggerEvent.replace('_', ' ')}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full"
                      onClick={() => triggerWorkflowMutation.mutate({
                        workflowId: workflow.id,
                        entityId: 'demo-entity',
                        entityType: 'demo'
                      })}
                      disabled={triggerWorkflowMutation.isPending}
                    >
                      <Play className="h-4 w-4 mr-2" />
                      Test Trigger
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {workflows.length === 0 && (
            <Card>
              <CardContent className="text-center py-12">
                <Zap className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No workflows yet</h3>
                <p className="text-gray-500">Create your first automation workflow to get started.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="notifications" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Smart Notifications</h2>
            <div className="text-sm text-gray-500">
              {notifications.filter(n => !n.isRead).length} unread
            </div>
          </div>

          <div className="space-y-3">
            {notifications.map((notification) => (
              <Card key={notification.id} className={`${notification.isRead ? 'opacity-75' : 'border-blue-200'}`}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start space-x-3">
                      <div className={`p-2 rounded-full ${getPriorityColor(notification.priority)}`}>
                        <Bell className="h-4 w-4" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium">{notification.title}</h4>
                        <p className="text-sm text-gray-600 mt-1">{notification.message}</p>
                        <div className="flex items-center space-x-4 mt-2">
                          <Badge variant="outline" className={getPriorityColor(notification.priority)}>
                            {notification.priority}
                          </Badge>
                          <span className="text-xs text-gray-500">
                            {new Date(notification.createdAt).toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                    {!notification.isRead && (
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => markNotificationReadMutation.mutate(notification.id)}
                      >
                        Mark Read
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {notifications.length === 0 && (
            <Card>
              <CardContent className="text-center py-12">
                <Bell className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No notifications</h3>
                <p className="text-gray-500">You're all caught up!</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="tasks" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Task Management</h2>
            <Button onClick={() => createTaskMutation.mutate({
              title: "Review Care Plan Documentation",
              description: "Review and approve pending care plan submissions",
              assignedTo: "550e8400-e29b-41d4-a716-446655440000",
              priority: "high"
            })}>
              <Plus className="h-4 w-4 mr-2" />
              Create Task
            </Button>
          </div>

          <div className="space-y-3">
            {tasks.map((task) => (
              <Card key={task.id}>
                <CardContent className="p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-medium">{task.title}</h4>
                      <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                      <div className="flex items-center space-x-4 mt-2">
                        <Badge variant={task.status === 'completed' ? 'default' : 'secondary'}>
                          {task.status}
                        </Badge>
                        <Badge variant="outline" className={getPriorityColor(task.priority)}>
                          {task.priority}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {new Date(task.createdAt).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {tasks.length === 0 && (
            <Card>
              <CardContent className="text-center py-12">
                <CheckCircle className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No tasks</h3>
                <p className="text-gray-500">All tasks completed!</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="messages" className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-semibold">Communications</h2>
            <Button 
              variant="destructive"
              onClick={() => {
                const content = "Emergency: Immediate assistance required. Please respond urgently.";
                sendEmergencyAlertMutation.mutate(content);
              }}
              disabled={sendEmergencyAlertMutation.isPending}
            >
              <AlertCircle className="h-4 w-4 mr-2" />
              Send Emergency Alert
            </Button>
          </div>

          <div className="space-y-3">
            {messages.map((message) => (
              <Card key={message.id} className={message.isEmergency ? 'border-red-200 bg-red-50' : ''}>
                <CardContent className="p-4">
                  <div className="flex items-start space-x-3">
                    <div className={`p-2 rounded-full ${
                      message.isEmergency 
                        ? 'bg-red-100 text-red-800' 
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {message.isEmergency ? (
                        <AlertCircle className="h-4 w-4" />
                      ) : (
                        <MessageSquare className="h-4 w-4" />
                      )}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm">{message.content}</p>
                      <div className="flex items-center space-x-4 mt-2">
                        <Badge variant={message.isEmergency ? 'destructive' : 'outline'}>
                          {message.messageType}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {new Date(message.createdAt).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {messages.length === 0 && (
            <Card>
              <CardContent className="text-center py-12">
                <MessageSquare className="h-12 w-12 mx-auto text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">No messages</h3>
                <p className="text-gray-500">No communications yet.</p>
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}