import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import Header from "@/components/layout/header";
import MobileNav from "@/components/layout/mobile-nav";
import TaskList from "@/components/task-management/task-list";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import PriorityBadge, { type Priority } from "@/components/ui/priority-badge";
import { useI18n } from "@/lib/i18n";
import { 
  Plus, 
  Calendar, 
  BarChart3, 
  Clock, 
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  Users,
  Filter
} from "lucide-react";

interface Task {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  status: "pending" | "in_progress" | "completed" | "overdue" | "cancelled";
  assignedTo?: string;
  assignedToId?: string;
  dueDate?: string;
  estimatedTime?: string;
  completedAt?: string;
  tags?: string[];
  category?: string;
  referralId?: string;
  clientId?: string;
  createdAt?: string;
  updatedAt?: string;
}

export default function TaskManagement() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const { toast } = useToast();
  const { t } = useI18n();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("all");

  // Redirect to home if not authenticated
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      toast({
        title: t("unauthorized"),
        description: "You are logged out. Logging in again...",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
      return;
    }
  }, [isAuthenticated, isLoading, toast]);

  // Fetch tasks
  const { data: tasks = [], isLoading: tasksLoading } = useQuery({
    queryKey: ["/api/tasks"],
    enabled: isAuthenticated,
    retry: false,
  });

  // Task update mutation
  const updateTaskMutation = useMutation({
    mutationFn: async ({ id, updates }: { id: string; updates: Partial<Task> }) => {
      return await apiRequest(`/api/tasks/${id}`, "PATCH", updates);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/tasks"] });
      toast({
        title: "Success",
        description: "Task updated successfully",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "Failed to update task",
        variant: "destructive",
      });
    },
  });

  const handleTaskUpdate = (id: string, updates: Partial<Task>) => {
    updateTaskMutation.mutate({ id, updates });
  };

  const handleCreateTask = () => {
    // This would open a task creation modal or navigate to create page
    toast({
      title: "Coming Soon",
      description: "Task creation interface will be implemented next",
    });
  };

  const handleTaskClick = (task: Task) => {
    // This would open task details modal or navigate to task page
    toast({
      title: "Task Details",
      description: `Opening details for: ${task.title}`,
    });
  };

  // Filter tasks by tab
  const getFilteredTasks = (filter: string) => {
    switch (filter) {
      case "my-tasks":
        return (Array.isArray(tasks) ? tasks : []).filter((task: Task) => task.assignedToId === user?.id);
      case "high-priority":
        return (Array.isArray(tasks) ? tasks : []).filter((task: Task) => 
          task.priority === "critical" || task.priority === "urgent" || task.priority === "high"
        );
      case "overdue":
        return (Array.isArray(tasks) ? tasks : []).filter((task: Task) => task.status === "overdue");
      case "completed":
        return (Array.isArray(tasks) ? tasks : []).filter((task: Task) => task.status === "completed");
      default:
        return tasks;
    }
  };

  const filteredTasks = getFilteredTasks(activeTab);

  // Calculate statistics
  const stats = {
    total: Array.isArray(tasks) ? tasks.length : 0,
    myTasks: (Array.isArray(tasks) ? tasks : []).filter((task: Task) => task.assignedToId === user?.id).length,
    highPriority: (Array.isArray(tasks) ? tasks : []).filter((task: Task) => 
      task.priority === "critical" || task.priority === "urgent" || task.priority === "high"
    ).length,
    overdue: (Array.isArray(tasks) ? tasks : []).filter((task: Task) => task.status === "overdue").length,
    completed: (Array.isArray(tasks) ? tasks : []).filter((task: Task) => task.status === "completed").length,
    inProgress: (Array.isArray(tasks) ? tasks : []).filter((task: Task) => task.status === "in_progress").length,
  };

  const completionRate = stats.total > 0 ? Math.round((stats.completed / stats.total) * 100) : 0;

  if (isLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      <MobileNav />
      
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Task Management</h1>
              <p className="text-gray-600 mt-2">
                Organize and prioritize your healthcare tasks with color-coded priorities
              </p>
            </div>
            
            <Button 
              onClick={handleCreateTask} 
              className="bg-primary-500 hover:bg-primary-600"
              data-testid="header-create-task"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Task
            </Button>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4 mb-6">
            <Card className="border border-blue-200 bg-blue-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-blue-600">Total Tasks</p>
                    <p className="text-2xl font-bold text-blue-900">{stats.total}</p>
                  </div>
                  <BarChart3 className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="border border-purple-200 bg-purple-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-purple-600">My Tasks</p>
                    <p className="text-2xl font-bold text-purple-900">{stats.myTasks}</p>
                  </div>
                  <Users className="w-8 h-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="border border-orange-200 bg-orange-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-orange-600">High Priority</p>
                    <p className="text-2xl font-bold text-orange-900">{stats.highPriority}</p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-orange-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="border border-red-200 bg-red-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-red-600">Overdue</p>
                    <p className="text-2xl font-bold text-red-900">{stats.overdue}</p>
                  </div>
                  <Clock className="w-8 h-8 text-red-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="border border-green-200 bg-green-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-green-600">Completed</p>
                    <p className="text-2xl font-bold text-green-900">{stats.completed}</p>
                  </div>
                  <CheckCircle2 className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="border border-indigo-200 bg-indigo-50">
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-indigo-600">Completion</p>
                    <p className="text-2xl font-bold text-indigo-900">{completionRate}%</p>
                  </div>
                  <TrendingUp className="w-8 h-8 text-indigo-500" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Task Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-5 lg:w-auto lg:grid-cols-5">
            <TabsTrigger value="all" className="flex items-center gap-2">
              All Tasks
              <Badge variant="secondary" className="ml-1">{stats.total}</Badge>
            </TabsTrigger>
            <TabsTrigger value="my-tasks" className="flex items-center gap-2">
              My Tasks
              <Badge variant="secondary" className="ml-1">{stats.myTasks}</Badge>
            </TabsTrigger>
            <TabsTrigger value="high-priority" className="flex items-center gap-2">
              High Priority
              <Badge variant="secondary" className="ml-1">{stats.highPriority}</Badge>
            </TabsTrigger>
            <TabsTrigger value="overdue" className="flex items-center gap-2">
              Overdue
              <Badge variant="secondary" className="ml-1">{stats.overdue}</Badge>
            </TabsTrigger>
            <TabsTrigger value="completed" className="flex items-center gap-2">
              Completed
              <Badge variant="secondary" className="ml-1">{stats.completed}</Badge>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="all">
            <TaskList
              tasks={Array.isArray(filteredTasks) ? filteredTasks : []}
              title="All Tasks"
              onTaskUpdate={handleTaskUpdate}
              onTaskCreate={handleCreateTask}
              onTaskClick={handleTaskClick}
              showFilters={true}
            />
          </TabsContent>

          <TabsContent value="my-tasks">
            <TaskList
              tasks={Array.isArray(filteredTasks) ? filteredTasks : []}
              title="My Tasks"
              onTaskUpdate={handleTaskUpdate}
              onTaskCreate={handleCreateTask}
              onTaskClick={handleTaskClick}
              showFilters={true}
            />
          </TabsContent>

          <TabsContent value="high-priority">
            <TaskList
              tasks={Array.isArray(filteredTasks) ? filteredTasks : []}
              title="High Priority Tasks"
              onTaskUpdate={handleTaskUpdate}
              onTaskCreate={handleCreateTask}
              onTaskClick={handleTaskClick}
              showFilters={false}
            />
          </TabsContent>

          <TabsContent value="overdue">
            <TaskList
              tasks={Array.isArray(filteredTasks) ? filteredTasks : []}
              title="Overdue Tasks"
              onTaskUpdate={handleTaskUpdate}
              onTaskCreate={handleCreateTask}
              onTaskClick={handleTaskClick}
              showFilters={false}
            />
          </TabsContent>

          <TabsContent value="completed">
            <TaskList
              tasks={Array.isArray(filteredTasks) ? filteredTasks : []}
              title="Completed Tasks"
              onTaskUpdate={handleTaskUpdate}
              onTaskCreate={handleCreateTask}
              onTaskClick={handleTaskClick}
              showFilters={true}
            />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
}