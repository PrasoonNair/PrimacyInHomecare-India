import { useState } from "react";
import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BrandedHeader } from "@/components/branded-header";
import { 
  Search, Filter, Download, Eye, BarChart3, Users, 
  MessageSquare, Star, Clock, CheckCircle, AlertCircle,
  Calendar, TrendingUp, FileText, Mail
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";
import type { SurveyResponse, SurveyInstance, SurveyTemplate } from "@shared/schema";

interface ResponsesData {
  responses: SurveyResponse[];
  instance?: SurveyInstance;
  template?: SurveyTemplate;
  summary: {
    totalResponses: number;
    completedResponses: number;
    averageCompletionTime: number;
    averageSatisfaction: number;
    responseRate: number;
  };
}

export default function SurveyResponses() {
  const { instanceId } = useParams();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [dateRange, setDateRange] = useState("all");
  const [selectedResponse, setSelectedResponse] = useState<SurveyResponse | null>(null);

  // Fetch responses data
  const { data: responsesData, isLoading } = useQuery<ResponsesData>({
    queryKey: ['/api/surveys/responses', instanceId],
    queryFn: async () => {
      const endpoint = instanceId ? 
        `/api/surveys/instances/${instanceId}/responses` : 
        '/api/surveys/responses';
      const response = await fetch(endpoint);
      const data = await response.json();
      return data.data || { responses: [], summary: {} };
    }
  });

  // Export responses
  const handleExport = async (format: 'csv' | 'excel') => {
    try {
      const endpoint = instanceId ? 
        `/api/surveys/instances/${instanceId}/export?format=${format}` :
        `/api/surveys/responses/export?format=${format}`;
      
      const response = await fetch(endpoint);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `survey-responses-${Date.now()}.${format === 'excel' ? 'xlsx' : 'csv'}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      window.URL.revokeObjectURL(url);

      toast({
        title: "Export successful",
        description: `Responses exported as ${format.toUpperCase()}`
      });
    } catch (error) {
      toast({
        title: "Export failed",
        description: "Please try again",
        variant: "destructive"
      });
    }
  };

  // Filter responses
  const filteredResponses = responsesData?.responses?.filter((response: SurveyResponse) => {
    const matchesSearch = !searchTerm || 
      response.respondentMetadata?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      response.respondentMetadata?.email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesStatus = statusFilter === "all" || response.completionStatus === statusFilter;
    
    const matchesDate = dateRange === "all" || (() => {
      const responseDate = response.createdAt ? new Date(response.createdAt) : new Date();
      const now = new Date();
      const days = parseInt(dateRange);
      return (now.getTime() - responseDate.getTime()) <= days * 24 * 60 * 60 * 1000;
    })();
    
    return matchesSearch && matchesStatus && matchesDate;
  }) || [];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'in_progress': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'abandoned': return 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const getRespondentTypeColor = (type: string) => {
    switch (type) {
      case 'client': return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300';
      case 'family': return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300';
      case 'stakeholder': return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300';
      case 'staff': return 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300';
      case 'anonymous': return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
      default: return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300';
    }
  };

  const formatCompletionTime = (seconds: number) => {
    if (seconds < 60) return `${seconds}s`;
    if (seconds < 3600) return `${Math.round(seconds / 60)}m`;
    return `${Math.round(seconds / 3600)}h`;
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <BrandedHeader title="Survey Responses" subtitle="Loading response data..." />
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
      <div className="flex items-center justify-between">
        <BrandedHeader 
          title={responsesData?.instance ? 
            `Responses: ${responsesData.instance.name}` : 
            "Survey Responses"
          } 
          subtitle={responsesData?.template ? 
            `Template: ${responsesData.template.name}` :
            "View and analyze survey responses"
          } 
        />
        <div className="flex items-center gap-2">
          {instanceId && (
            <Link href={`/surveys/analytics/${instanceId}`}>
              <Button variant="outline" data-testid="button-view-analytics">
                <BarChart3 className="h-4 w-4 mr-2" />
                Analytics
              </Button>
            </Link>
          )}
          <Button
            variant="outline"
            onClick={() => handleExport('csv')}
            data-testid="button-export-csv"
          >
            <Download className="h-4 w-4 mr-2" />
            Export CSV
          </Button>
          <Button
            variant="outline"
            onClick={() => handleExport('excel')}
            data-testid="button-export-excel"
          >
            <Download className="h-4 w-4 mr-2" />
            Export Excel
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      {responsesData?.summary && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Card data-testid="card-total-responses">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Responses</p>
                  <p className="text-2xl font-bold" data-testid="text-total-responses">
                    {responsesData.summary.totalResponses || 0}
                  </p>
                </div>
                <MessageSquare className="h-8 w-8 text-blue-600" />
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-completed-responses">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Completed</p>
                  <p className="text-2xl font-bold" data-testid="text-completed-responses">
                    {responsesData.summary.completedResponses || 0}
                  </p>
                </div>
                <CheckCircle className="h-8 w-8 text-green-600" />
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-response-rate">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Response Rate</p>
                  <p className="text-2xl font-bold" data-testid="text-response-rate">
                    {responsesData.summary.responseRate?.toFixed(1) || '0.0'}%
                  </p>
                </div>
                <TrendingUp className="h-8 w-8 text-purple-600" />
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-avg-completion-time">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Avg Time</p>
                  <p className="text-2xl font-bold" data-testid="text-avg-completion-time">
                    {formatCompletionTime(responsesData.summary.averageCompletionTime || 0)}
                  </p>
                </div>
                <Clock className="h-8 w-8 text-orange-600" />
              </div>
            </CardContent>
          </Card>

          <Card data-testid="card-avg-satisfaction">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Avg Satisfaction</p>
                  <p className="text-2xl font-bold" data-testid="text-avg-satisfaction">
                    {responsesData.summary.averageSatisfaction?.toFixed(1) || 'N/A'}
                  </p>
                </div>
                <Star className="h-8 w-8 text-yellow-600" />
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div className="flex flex-col sm:flex-row gap-4 flex-1">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
            <Input
              placeholder="Search respondents..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
              data-testid="input-search-responses"
            />
          </div>
          
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="abandoned">Abandoned</SelectItem>
            </SelectContent>
          </Select>

          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-[180px]" data-testid="select-date-filter">
              <SelectValue placeholder="Filter by date" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Time</SelectItem>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Responses List */}
      <Tabs defaultValue="list" className="space-y-6">
        <TabsList>
          <TabsTrigger value="list" data-testid="tab-responses-list">Responses List</TabsTrigger>
          <TabsTrigger value="summary" data-testid="tab-responses-summary">Summary View</TabsTrigger>
        </TabsList>

        <TabsContent value="list">
          {filteredResponses.length === 0 ? (
            <Card>
              <CardContent className="flex flex-col items-center justify-center py-12">
                <MessageSquare className="h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-medium mb-2">No responses found</h3>
                <p className="text-muted-foreground text-center">
                  {searchTerm || statusFilter !== 'all' || dateRange !== 'all' ? 
                    'No responses match your current filters.' :
                    'No responses have been submitted yet.'
                  }
                </p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-4">
              {filteredResponses.map((response: SurveyResponse) => (
                <Card key={response.id} className="hover:shadow-md transition-shadow" data-testid={`response-card-${response.id}`}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between">
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-3">
                          <h3 className="font-medium" data-testid={`response-name-${response.id}`}>
                            {response.respondentMetadata?.name || 'Anonymous'}
                          </h3>
                          <Badge className={getRespondentTypeColor(response.respondentType)}>
                            {response.respondentType}
                          </Badge>
                          <Badge className={getStatusColor(response.completionStatus)}>
                            {response.completionStatus}
                          </Badge>
                        </div>
                        
                        <div className="flex items-center gap-6 text-sm text-muted-foreground">
                          {response.respondentMetadata?.email && (
                            <span className="flex items-center gap-1">
                              <Mail className="h-3 w-3" />
                              {response.respondentMetadata.email}
                            </span>
                          )}
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {response.createdAt ? new Date(response.createdAt).toLocaleDateString() : 'No date'}
                          </span>
                          {response.completionTime && (
                            <span className="flex items-center gap-1">
                              <Clock className="h-3 w-3" />
                              {formatCompletionTime(response.completionTime)}
                            </span>
                          )}
                          {response.overallSatisfaction && (
                            <span className="flex items-center gap-1">
                              <Star className="h-3 w-3 text-yellow-500" />
                              {response.overallSatisfaction}/5
                            </span>
                          )}
                        </div>

                        <div className="flex items-center gap-2 text-sm">
                          <span>{response.responses?.length || 0} answers</span>
                          {response.npsScore !== null && response.npsScore !== undefined && (
                            <Badge variant="outline">
                              NPS: {response.npsScore}/10
                            </Badge>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setSelectedResponse(response)}
                          data-testid={`button-view-response-${response.id}`}
                        >
                          <Eye className="h-3 w-3 mr-1" />
                          View
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="summary">
          <Card>
            <CardHeader>
              <CardTitle>Response Summary</CardTitle>
              <CardDescription>
                Overview of response patterns and statistics
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Response Status Distribution */}
                <div>
                  <h4 className="font-medium mb-3">Response Status</h4>
                  <div className="space-y-2">
                    {['completed', 'in_progress', 'abandoned'].map(status => {
                      const count = filteredResponses.filter(r => r.completionStatus === status).length;
                      const percentage = filteredResponses.length > 0 ? (count / filteredResponses.length * 100).toFixed(1) : '0';
                      return (
                        <div key={status} className="flex items-center justify-between">
                          <Badge className={getStatusColor(status)} variant="secondary">
                            {status}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {count} ({percentage}%)
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Respondent Type Distribution */}
                <div>
                  <h4 className="font-medium mb-3">Respondent Types</h4>
                  <div className="space-y-2">
                    {['client', 'family', 'stakeholder', 'staff', 'anonymous'].map(type => {
                      const count = filteredResponses.filter(r => r.respondentType === type).length;
                      const percentage = filteredResponses.length > 0 ? (count / filteredResponses.length * 100).toFixed(1) : '0';
                      if (count === 0) return null;
                      return (
                        <div key={type} className="flex items-center justify-between">
                          <Badge className={getRespondentTypeColor(type)} variant="secondary">
                            {type}
                          </Badge>
                          <span className="text-sm text-muted-foreground">
                            {count} ({percentage}%)
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Time Statistics */}
                <div>
                  <h4 className="font-medium mb-3">Completion Times</h4>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span>Average:</span>
                      <span>{formatCompletionTime(responsesData?.summary?.averageCompletionTime || 0)}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Fastest:</span>
                      <span>
                        {formatCompletionTime(
                          Math.min(...filteredResponses.filter(r => r.completionTime).map(r => r.completionTime || 0)) || 0
                        )}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Slowest:</span>
                      <span>
                        {formatCompletionTime(
                          Math.max(...filteredResponses.filter(r => r.completionTime).map(r => r.completionTime || 0)) || 0
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Response Detail Modal would go here */}
      {selectedResponse && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Response Details</CardTitle>
                  <CardDescription>
                    {selectedResponse.respondentMetadata?.name || 'Anonymous'} • 
                    {selectedResponse.createdAt ? new Date(selectedResponse.createdAt).toLocaleDateString() : 'No date'}
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  onClick={() => setSelectedResponse(null)}
                  data-testid="button-close-response-detail"
                >
                  Close
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                {/* Response Metadata */}
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="font-medium">Status:</span>
                    <Badge className={`ml-2 ${getStatusColor(selectedResponse.completionStatus)}`}>
                      {selectedResponse.completionStatus}
                    </Badge>
                  </div>
                  <div>
                    <span className="font-medium">Type:</span>
                    <Badge className={`ml-2 ${getRespondentTypeColor(selectedResponse.respondentType)}`}>
                      {selectedResponse.respondentType}
                    </Badge>
                  </div>
                  {selectedResponse.completionTime && (
                    <div>
                      <span className="font-medium">Completion Time:</span>
                      <span className="ml-2">{formatCompletionTime(selectedResponse.completionTime)}</span>
                    </div>
                  )}
                  {selectedResponse.overallSatisfaction && (
                    <div>
                      <span className="font-medium">Overall Satisfaction:</span>
                      <span className="ml-2 flex items-center gap-1">
                        <Star className="h-4 w-4 text-yellow-500" />
                        {selectedResponse.overallSatisfaction}/5
                      </span>
                    </div>
                  )}
                </div>

                {/* Responses */}
                <div className="space-y-4">
                  <h4 className="font-medium">Answers</h4>
                  {selectedResponse.responses?.map((resp: any, index: number) => (
                    <div key={index} className="p-4 border rounded-lg">
                      <p className="font-medium mb-2">{resp.questionText}</p>
                      <div className="text-muted-foreground">
                        {typeof resp.answer === 'string' ? (
                          <p>{resp.answer}</p>
                        ) : Array.isArray(resp.answer) ? (
                          <ul className="list-disc list-inside">
                            {resp.answer.map((item: string, i: number) => (
                              <li key={i}>{item}</li>
                            ))}
                          </ul>
                        ) : (
                          <p>{JSON.stringify(resp.answer)}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}