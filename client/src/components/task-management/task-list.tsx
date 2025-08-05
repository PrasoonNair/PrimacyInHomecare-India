import { useState, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import TaskCard from "@/components/ui/task-card";
import { sortByPriority, type Priority } from "@/components/ui/priority-badge";
import { cn } from "@/lib/utils";
import { 
  Search, 
  Filter, 
  Plus, 
  SortAsc, 
  Grid, 
  List,
  Calendar,
  CheckCircle2,
  Clock,
  AlertTriangle
} from "lucide-react";

interface Task {
  id: string;
  title: string;
  description?: string;
  priority: Priority;
  status: "pending" | "in_progress" | "completed" | "overdue" | "cancelled";
  assignedTo?: string;
  dueDate?: string;
  estimatedTime?: string;
  completedAt?: string;
  tags?: string[];
  category?: string;
}

interface TaskListProps {
  tasks: Task[];
  title?: string;
  onTaskUpdate?: (id: string, updates: Partial<Task>) => void;
  onTaskCreate?: () => void;
  onTaskClick?: (task: Task) => void;
  showFilters?: boolean;
  compact?: boolean;
  className?: string;
}

export default function TaskList({
  tasks,
  title = "Tasks",
  onTaskUpdate,
  onTaskCreate,
  onTaskClick,
  showFilters = true,
  compact = false,
  className
}: TaskListProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [priorityFilter, setPriorityFilter] = useState<Priority | "all">("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [sortBy, setSortBy] = useState<"priority" | "dueDate" | "title">("priority");
  const [viewMode, setViewMode] = useState<"grid" | "list">(compact ? "list" : "grid");

  // Calculate task statistics
  const taskStats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === "completed").length;
    const pending = tasks.filter(t => t.status === "pending").length;
    const inProgress = tasks.filter(t => t.status === "in_progress").length;
    const overdue = tasks.filter(t => t.status === "overdue").length;
    const critical = tasks.filter(t => t.priority === "critical").length;
    const urgent = tasks.filter(t => t.priority === "urgent").length;

    return { total, completed, pending, inProgress, overdue, critical, urgent };
  }, [tasks]);

  // Filter and sort tasks
  const filteredAndSortedTasks = useMemo(() => {
    let filtered = tasks.filter(task => {
      const matchesSearch = task.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           task.description?.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesPriority = priorityFilter === "all" || task.priority === priorityFilter;
      const matchesStatus = statusFilter === "all" || task.status === statusFilter;
      
      return matchesSearch && matchesPriority && matchesStatus;
    });

    // Sort tasks
    if (sortBy === "priority") {
      filtered = sortByPriority(filtered);
    } else if (sortBy === "dueDate") {
      filtered.sort((a, b) => {
        if (!a.dueDate && !b.dueDate) return 0;
        if (!a.dueDate) return 1;
        if (!b.dueDate) return -1;
        return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
      });
    } else if (sortBy === "title") {
      filtered.sort((a, b) => a.title.localeCompare(b.title));
    }

    return filtered;
  }, [tasks, searchTerm, priorityFilter, statusFilter, sortBy]);

  const handleTaskStatusChange = (id: string, status: string) => {
    const updates: Partial<Task> = { status: status as Task['status'] };
    if (status === "completed") {
      updates.completedAt = new Date().toISOString();
    }
    onTaskUpdate?.(id, updates);
  };

  const handleTaskPriorityChange = (id: string, priority: Priority) => {
    onTaskUpdate?.(id, { priority });
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* Header with Statistics */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">{title}</h2>
          <div className="flex flex-wrap gap-3">
            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
              <div className="w-2 h-2 bg-blue-500 rounded-full mr-2"></div>
              {taskStats.total} Total
            </Badge>
            <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">
              <CheckCircle2 className="w-3 h-3 mr-1" />
              {taskStats.completed} Completed
            </Badge>
            <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">
              <Clock className="w-3 h-3 mr-1" />
              {taskStats.pending + taskStats.inProgress} Active
            </Badge>
            {taskStats.overdue > 0 && (
              <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">
                <AlertTriangle className="w-3 h-3 mr-1" />
                {taskStats.overdue} Overdue
              </Badge>
            )}
            {(taskStats.critical > 0 || taskStats.urgent > 0) && (
              <Badge variant="outline" className="bg-orange-50 text-orange-700 border-orange-200">
                <AlertTriangle className="w-3 h-3 mr-1" />
                {taskStats.critical + taskStats.urgent} High Priority
              </Badge>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
            className="h-9"
            data-testid="view-mode-toggle"
          >
            {viewMode === "grid" ? <List className="w-4 h-4" /> : <Grid className="w-4 h-4" />}
          </Button>
          
          {onTaskCreate && (
            <Button onClick={onTaskCreate} className="bg-primary-500 hover:bg-primary-600" data-testid="create-task-button">
              <Plus className="w-4 h-4 mr-2" />
              New Task
            </Button>
          )}
        </div>
      </div>

      {/* Filters */}
      {showFilters && (
        <Card className="border border-gray-200 shadow-sm">
          <CardContent className="p-4">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
                  <Input
                    placeholder="Search tasks..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                    data-testid="task-search-input"
                  />
                </div>
              </div>
              
              <div className="flex gap-2">
                <Select value={priorityFilter} onValueChange={(value: string) => setPriorityFilter(value as "all" | Priority)}>
                  <SelectTrigger className="w-32" data-testid="priority-filter">
                    <SelectValue placeholder="Priority" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Priorities</SelectItem>
                    <SelectItem value="critical">Critical</SelectItem>
                    <SelectItem value="urgent">Urgent</SelectItem>
                    <SelectItem value="high">High</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="standard">Standard</SelectItem>
                    <SelectItem value="low">Low</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="w-32" data-testid="status-filter">
                    <SelectValue placeholder="Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Status</SelectItem>
                    <SelectItem value="pending">Pending</SelectItem>
                    <SelectItem value="in_progress">In Progress</SelectItem>
                    <SelectItem value="completed">Completed</SelectItem>
                    <SelectItem value="overdue">Overdue</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>

                <Select value={sortBy} onValueChange={setSortBy as (value: string) => void}>
                  <SelectTrigger className="w-32" data-testid="sort-by">
                    <SortAsc className="w-4 h-4 mr-2" />
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="priority">Priority</SelectItem>
                    <SelectItem value="dueDate">Due Date</SelectItem>
                    <SelectItem value="title">Title</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Task List */}
      <div className="space-y-4">
        {filteredAndSortedTasks.length === 0 ? (
          <Card className="border-dashed border-2 border-gray-300">
            <CardContent className="flex flex-col items-center justify-center py-12 text-center">
              <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <Clock className="w-8 h-8 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">No tasks found</h3>
              <p className="text-gray-500 mb-4">
                {tasks.length === 0 
                  ? "Create your first task to get started."
                  : "Try adjusting your filters or search terms."
                }
              </p>
              {onTaskCreate && tasks.length === 0 && (
                <Button onClick={onTaskCreate} data-testid="empty-state-create-task">
                  <Plus className="w-4 h-4 mr-2" />
                  Create First Task
                </Button>
              )}
            </CardContent>
          </Card>
        ) : (
          <div className={cn(
            viewMode === "grid" 
              ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
              : "space-y-3"
          )}>
            {filteredAndSortedTasks.map((task) => (
              <TaskCard
                key={task.id}
                {...task}
                compact={viewMode === "list"}
                onStatusChange={handleTaskStatusChange}
                onPriorityChange={handleTaskPriorityChange}
                onClick={() => onTaskClick?.(task)}
                data-testid={`task-card-${task.id}`}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}