import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BrandedHeader } from "@/components/branded-header";
import { 
  Plus, Edit, Eye, BarChart3, Settings, Users, Play, Pause, 
  FileText, Target, TrendingUp, Clock, CheckCircle, AlertCircle,
  Search, Filter, MoreHorizontal, Star, MessageSquare, Copy
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import type { SurveyTemplate, SurveyInstance } from "@shared/schema";

interface SurveyMetrics {
  totalTemplates: number;
  activeInstances: number;
  totalResponses: number;
  avgResponseRate: number;
  pendingReviews: number;
  recentActivity: number;
}

export default function SurveyManagement() {
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [selectedTemplate, setSelectedTemplate] = useState<SurveyTemplate | null>(null);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // Fetch survey templates
  const { data: templates = [], isLoading: templatesLoading } = useQuery({
    queryKey: ['/api/surveys/templates'],
    queryFn: async () => {
      const response = await fetch('/api/surveys/templates');
      const data = await response.json();
      return data.data || [];
    }
  });

  // Fetch survey instances for overview
  const { data: instances = [], isLoading: instancesLoading } = useQuery({
    queryKey: ['/api/surveys/instances'],
    queryFn: async () => {
      const response = await fetch('/api/surveys/instances');
      const data = await response.json();
      return data.data || [];
    }
  });

  // Fetch survey metrics
  const { data: metrics } = useQuery({
    queryKey: ['/api/surveys/analytics/summary'],
    queryFn: async () => {
      const response = await fetch('/api/surveys/analytics/summary');
      const data = await response.json();
      return data.data || {
        totalTemplates: templates.length,
        activeInstances: instances.filter((i: SurveyInstance) => i.status === 'active').length,
        totalResponses: 0,
        avgResponseRate: 0,
        pendingReviews: 0,
        recentActivity: 0
      };
    }
  });

  // Delete template mutation
  const deleteTemplateMutation = useMutation({
    mutationFn: async (templateId: string) => {
      return await apiRequest('DELETE', `/api/surveys/templates/${templateId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/surveys/templates'] });
      queryClient.invalidateQueries({ queryKey: ['/api/surveys/instances'] });
      setShowDeleteDialog(false);
      setSelectedTemplate(null);
      toast({
        title: "Template deleted",
        description: "Survey template has been deleted successfully"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Delete failed",
        description: error.message || "Failed to delete survey template",
        variant: "destructive"
      });
    }
  });

  // Create instance mutation
  const createInstanceMutation = useMutation({
    mutationFn: async (templateId: string) => {
      return await apiRequest('POST', '/api/surveys/instances', {
        templateId,
        name: `${templates.find((t: SurveyTemplate) => t.id === templateId)?.name} - Instance`,
        deploymentType: 'immediate',
        status: 'draft'
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/surveys/instances'] });
      toast({
        title: "Instance created",
        description: "Survey instance has been created successfully"
      });
    }
  });

  // Filter templates
  const filteredTemplates = templates.filter((template: SurveyTemplate) => {
    const matchesSearch = template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         template.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || (statusFilter === 'active' && template.isActive) || 
                         (statusFilter === 'inactive' && !template.isActive);
    const matchesType = typeFilter === 'all' || template.surveyType === typeFilter;
    
    return matchesSearch && matchesStatus && matchesType;
  });

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'client': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'family': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'stakeholder': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case 'staff': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getStatusColor = (isActive: boolean) => {
    return isActive ? 
      'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' :
      'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
  };

  if (templatesLoading || instancesLoading) {
    return (
      <div className="p-6 space-y-6">
        <BrandedHeader title="Survey Management" subtitle="Loading survey data..." />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-1/2"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <BrandedHeader 
        title="Survey Management" 
        subtitle="Create, manage, and deploy satisfaction surveys across your organization" 
      />

      {/* Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card data-testid="card-total-templates">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Templates</p>
                <p className="text-2xl font-bold" data-testid="text-total-templates">{metrics?.totalTemplates || templates.length}</p>
              </div>
              <FileText className="h-8 w-8 text-muted-foreground" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-active-instances">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Instances</p>
                <p className="text-2xl font-bold" data-testid="text-active-instances">{metrics?.activeInstances || 0}</p>
              </div>
              <Play className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-total-responses">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Responses</p>
                <p className="text-2xl font-bold" data-testid="text-total-responses">{metrics?.totalResponses || 0}</p>
              </div>
              <MessageSquare className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-response-rate">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Response Rate</p>
                <p className="text-2xl font-bold" data-testid="text-response-rate">{metrics?.avgResponseRate?.toFixed(1) || '0.0'}%</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Bar */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-4 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search surveys..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              data-testid="input-search-surveys"
            />
          </div>
          
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="active">Active</SelectItem>
              <SelectItem value="inactive">Inactive</SelectItem>
            </SelectContent>
          </Select>

          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[180px]" data-testid="select-type-filter">
              <SelectValue placeholder="Filter by type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Types</SelectItem>
              <SelectItem value="client">Client Surveys</SelectItem>
              <SelectItem value="family">Family Surveys</SelectItem>
              <SelectItem value="stakeholder">Stakeholder Surveys</SelectItem>
              <SelectItem value="staff">Staff Surveys</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Link href="/surveys/create">
          <Button className="w-full sm:w-auto" data-testid="button-create-survey">
            <Plus className="h-4 w-4 mr-2" />
            Create Survey
          </Button>
        </Link>
      </div>

      {/* Survey Templates */}
      <Tabs defaultValue="templates" className="space-y-6">
        <TabsList>
          <TabsTrigger value="templates" data-testid="tab-templates">Survey Templates</TabsTrigger>
          <TabsTrigger value="instances" data-testid="tab-instances">Active Instances</TabsTrigger>
        </TabsList>

        <TabsContent value="templates">
          {filteredTemplates.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No surveys found</h3>
                <p className="text-muted-foreground text-center mb-4">
                  {searchTerm || statusFilter !== 'all' || typeFilter !== 'all' ? 
                    'No surveys match your current filters. Try adjusting your search criteria.' :
                    'Get started by creating your first survey template.'
                  }
                </p>
                {!searchTerm && statusFilter === 'all' && typeFilter === 'all' && (
                  <Link href="/surveys/create">
                    <Button data-testid="button-create-first-survey">
                      <Plus className="h-4 w-4 mr-2" />
                      Create Your First Survey
                    </Button>
                  </Link>
                )}
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredTemplates.map((template: SurveyTemplate) => (
                <Card key={template.id} className="hover:shadow-md transition-shadow" data-testid={`card-template-${template.id}`}>
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div className="space-y-1 flex-1">
                        <CardTitle className="text-lg leading-none" data-testid={`text-template-name-${template.id}`}>
                          {template.name}
                        </CardTitle>
                        <CardDescription className="text-sm line-clamp-2" data-testid={`text-template-description-${template.id}`}>
                          {template.description || 'No description provided'}
                        </CardDescription>
                      </div>
                      <Badge className={`${getStatusColor(template.isActive ?? false)} ml-2`} data-testid={`badge-template-status-${template.id}`}>
                        {template.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <Badge className={getTypeColor(template.surveyType)} data-testid={`badge-template-type-${template.id}`}>
                          {template.surveyType.charAt(0).toUpperCase() + template.surveyType.slice(1)} Survey
                        </Badge>
                        <span className="text-muted-foreground">v{template.version}</span>
                      </div>
                      
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Users className="h-3 w-3" />
                          <span>{instances.filter((i: SurveyInstance) => i.templateId === template.id).length} instances</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          <span>{template.updatedAt ? new Date(template.updatedAt).toLocaleDateString() : 'No date'}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2 pt-2">
                        <Link href={`/surveys/edit/${template.id}`} className="flex-1">
                          <Button variant="outline" size="sm" className="w-full" data-testid={`button-edit-${template.id}`}>
                            <Edit className="h-3 w-3 mr-1" />
                            Edit
                          </Button>
                        </Link>
                        
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => createInstanceMutation.mutate(template.id)}
                          disabled={createInstanceMutation.isPending}
                          data-testid={`button-deploy-${template.id}`}
                        >
                          <Play className="h-3 w-3 mr-1" />
                          Deploy
                        </Button>
                        
                        <Link href={`/surveys/analytics/${template.id}`}>
                          <Button variant="outline" size="sm" data-testid={`button-analytics-${template.id}`}>
                            <BarChart3 className="h-3 w-3" />
                          </Button>
                        </Link>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="instances">
          <div className="space-y-4">
            {instances.length === 0 ? (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <Target className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-medium mb-2">No active instances</h3>
                  <p className="text-muted-foreground text-center">
                    Deploy survey templates to start collecting responses from your audience.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {instances.map((instance: SurveyInstance) => {
                  const template = templates.find((t: SurveyTemplate) => t.id === instance.templateId);
                  return (
                    <Card key={instance.id} data-testid={`card-instance-${instance.id}`}>
                      <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                          <div className="space-y-1">
                            <h3 className="font-medium" data-testid={`text-instance-name-${instance.id}`}>{instance.name}</h3>
                            <p className="text-sm text-muted-foreground">
                              Template: {template?.name} • {instance.currentResponses || 0} responses
                            </p>
                          </div>
                          <div className="flex items-center gap-2">
                            <Badge className={instance.status === 'active' ? 
                              'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300' :
                              'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300'
                            } data-testid={`badge-instance-status-${instance.id}`}>
                              {instance.status}
                            </Badge>
                            <Link href={`/surveys/responses/${instance.id}`}>
                              <Button variant="outline" size="sm" data-testid={`button-view-responses-${instance.id}`}>
                                <Eye className="h-3 w-3 mr-1" />
                                View Responses
                              </Button>
                            </Link>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            )}
          </div>
        </TabsContent>
      </Tabs>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent data-testid="dialog-delete-template">
          <DialogHeader>
            <DialogTitle>Delete Survey Template</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{selectedTemplate?.name}"? This action cannot be undone.
              All associated instances and responses will also be deleted.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button 
              variant="outline" 
              onClick={() => setShowDeleteDialog(false)}
              data-testid="button-cancel-delete"
            >
              Cancel
            </Button>
            <Button 
              variant="destructive" 
              onClick={() => selectedTemplate && deleteTemplateMutation.mutate(selectedTemplate.id)}
              disabled={deleteTemplateMutation.isPending}
              data-testid="button-confirm-delete"
            >
              {deleteTemplateMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}