import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Phone, 
  Mail, 
  MessageCircle, 
  Calendar, 
  User, 
  Building, 
  MapPin, 
  Clock, 
  AlertTriangle, 
  CheckCircle,
  Search,
  Filter,
  MoreHorizontal,
  Star,
  TrendingUp,
  Users,
  Target,
  RefreshCw
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

// Form schemas
const leadActionFormSchema = z.object({
  action: z.enum(["call", "email", "whatsapp", "meeting"]),
  notes: z.string().min(1, "Notes are required"),
  nextAction: z.string().optional(),
  nextActionAt: z.string().optional()
});

type LeadActionFormData = z.infer<typeof leadActionFormSchema>;

interface Lead {
  id: string;
  firstName: string;
  lastName: string;
  email?: string;
  phone?: string;
  whatsappNumber?: string;
  companyName?: string;
  jobTitle?: string;
  type: 'b2c' | 'b2b';
  source: string;
  campaign?: string;
  status: string;
  stage: string;
  priority: 'low' | 'medium' | 'high';
  score: number;
  qualification: string;
  serviceNeeded: string;
  urgency: string;
  budgetRange: string;
  city: string;
  state: string;
  slaTarget: number;
  slaBreached: boolean;
  nextAction: string;
  nextActionAt: string;
  ownerId: string;
  createdAt: string;
  lastContactAt?: string;
  consentGiven: boolean;
  whatsappReplied: boolean;
  emailOpened: boolean;
}

function LeadScore({ score, qualification }: { score: number; qualification: string }) {
  const getScoreColor = (score: number) => {
    if (score >= 70) return "text-green-600 dark:text-green-400";
    if (score >= 50) return "text-yellow-600 dark:text-yellow-400";
    if (score >= 30) return "text-blue-600 dark:text-blue-400";
    return "text-gray-600 dark:text-gray-400";
  };

  const getQualificationBadge = (qualification: string) => {
    switch (qualification) {
      case 'sql':
        return <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300">SQL</Badge>;
      case 'mql':
        return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">MQL</Badge>;
      default:
        return <Badge variant="secondary">Lead</Badge>;
    }
  };

  return (
    <div className="flex items-center space-x-2">
      <span className={`text-sm font-medium ${getScoreColor(score)}`}>
        {score}
      </span>
      {getQualificationBadge(qualification)}
    </div>
  );
}

function SLAIndicator({ slaTarget, nextActionAt, slaBreached }: { slaTarget: number; nextActionAt: string; slaBreached: boolean }) {
  const now = new Date();
  const actionTime = new Date(nextActionAt);
  const minutesLeft = Math.ceil((actionTime.getTime() - now.getTime()) / (1000 * 60));
  
  if (slaBreached) {
    return (
      <div className="flex items-center space-x-1 text-red-600 dark:text-red-400">
        <AlertTriangle className="h-4 w-4" />
        <span className="text-xs font-medium">Overdue</span>
      </div>
    );
  }
  
  if (minutesLeft <= 5) {
    return (
      <div className="flex items-center space-x-1 text-orange-600 dark:text-orange-400">
        <Clock className="h-4 w-4" />
        <span className="text-xs font-medium">{minutesLeft}m left</span>
      </div>
    );
  }
  
  return (
    <div className="flex items-center space-x-1 text-green-600 dark:text-green-400">
      <CheckCircle className="h-4 w-4" />
      <span className="text-xs font-medium">On time</span>
    </div>
  );
}

function NextBestAction({ lead }: { lead: Lead }) {
  const getActionIcon = (action: string) => {
    switch (action) {
      case 'call':
      case 'urgent_call':
        return <Phone className="h-4 w-4" />;
      case 'email':
        return <Mail className="h-4 w-4" />;
      case 'whatsapp':
        return <MessageCircle className="h-4 w-4" />;
      case 'meeting':
      case 'assessment_call':
      case 'discovery_call':
        return <Calendar className="h-4 w-4" />;
      default:
        return <Target className="h-4 w-4" />;
    }
  };

  const getActionText = (action: string) => {
    switch (action) {
      case 'urgent_call':
        return 'Urgent Call';
      case 'assessment_call':
        return 'Assessment Call';
      case 'discovery_call':
        return 'Discovery Call';
      case 'follow_up_proposal':
        return 'Follow up Proposal';
      case 'first_contact':
        return 'First Contact';
      default:
        return action.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
    }
  };

  return (
    <div className="flex items-center space-x-2">
      <div className={`p-1 rounded ${lead.slaBreached ? 'bg-red-100 text-red-600 dark:bg-red-900/20 dark:text-red-400' : 'bg-blue-100 text-blue-600 dark:bg-blue-900/20 dark:text-blue-400'}`}>
        {getActionIcon(lead.nextAction)}
      </div>
      <span className="text-sm font-medium">
        {getActionText(lead.nextAction)}
      </span>
    </div>
  );
}

function LeadActionDialog({ lead, onAction }: { lead: Lead; onAction: (leadId: string, action: any) => void }) {
  const [open, setOpen] = useState(false);
  const { toast } = useToast();

  const form = useForm<LeadActionFormData>({
    resolver: zodResolver(leadActionFormSchema),
    defaultValues: {
      action: "call",
      notes: "",
      nextAction: "",
      nextActionAt: ""
    }
  });

  const handleAction = (actionType: 'call' | 'email' | 'whatsapp' | 'meeting') => {
    const actionData = {
      action: actionType,
      notes: `${actionType.charAt(0).toUpperCase() + actionType.slice(1)} completed`,
      nextAction: 'follow_up',
      nextActionAt: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString() // 24 hours later
    };
    
    onAction(lead.id, actionData);
    toast({
      title: "Action Recorded",
      description: `${actionType.charAt(0).toUpperCase() + actionType.slice(1)} action recorded for ${lead.firstName} ${lead.lastName}`
    });
  };

  const onSubmit = (data: LeadActionFormData) => {
    onAction(lead.id, data);
    setOpen(false);
    form.reset();
    toast({
      title: "Action Recorded",
      description: `Action recorded for ${lead.firstName} ${lead.lastName}`
    });
  };

  return (
    <>
      {/* Quick action buttons */}
      <div className="flex space-x-1">
        <Button 
          size="sm" 
          variant="outline" 
          onClick={() => handleAction('call')}
          className="p-2"
          data-testid={`button-call-${lead.id}`}
        >
          <Phone className="h-3 w-3" />
        </Button>
        <Button 
          size="sm" 
          variant="outline" 
          onClick={() => handleAction('email')}
          className="p-2"
          data-testid={`button-email-${lead.id}`}
        >
          <Mail className="h-3 w-3" />
        </Button>
        <Button 
          size="sm" 
          variant="outline" 
          onClick={() => handleAction('whatsapp')}
          className="p-2"
          data-testid={`button-whatsapp-${lead.id}`}
        >
          <MessageCircle className="h-3 w-3" />
        </Button>
        
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button size="sm" variant="outline" className="p-2" data-testid={`button-more-${lead.id}`}>
              <MoreHorizontal className="h-3 w-3" />
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Record Action - {lead.firstName} {lead.lastName}</DialogTitle>
              <DialogDescription>
                Record communication and set next action
              </DialogDescription>
            </DialogHeader>
            
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="action"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Action Type</FormLabel>
                      <Select onValueChange={field.onChange} defaultValue={field.value}>
                        <FormControl>
                          <SelectTrigger data-testid="select-action-type">
                            <SelectValue />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="call">Phone Call</SelectItem>
                          <SelectItem value="email">Email</SelectItem>
                          <SelectItem value="whatsapp">WhatsApp</SelectItem>
                          <SelectItem value="meeting">Meeting</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="notes"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Notes</FormLabel>
                      <FormControl>
                        <Textarea 
                          placeholder="Record what happened in this interaction..."
                          {...field}
                          data-testid="textarea-action-notes"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="nextAction"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Next Action</FormLabel>
                      <FormControl>
                        <Input 
                          placeholder="e.g., Follow up call, Send proposal"
                          {...field}
                          data-testid="input-next-action"
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <DialogFooter>
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit" data-testid="button-record-action">
                    Record Action
                  </Button>
                </DialogFooter>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>
    </>
  );
}

function LeadsTable({ leads, selectedLeads, onSelectLead, onSelectAll, onAction }: {
  leads: Lead[];
  selectedLeads: string[];
  onSelectLead: (leadId: string) => void;
  onSelectAll: (checked: boolean) => void;
  onAction: (leadId: string, action: any) => void;
}) {
  const getPriorityBadge = (priority: string) => {
    switch (priority) {
      case 'high':
        return <Badge variant="destructive">High</Badge>;
      case 'medium':
        return <Badge className="bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300">Medium</Badge>;
      case 'low':
        return <Badge variant="secondary">Low</Badge>;
      default:
        return <Badge variant="secondary">{priority}</Badge>;
    }
  };

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'b2c':
        return <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300">B2C</Badge>;
      case 'b2b':
        return <Badge className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300">B2B</Badge>;
      default:
        return <Badge variant="secondary">{type}</Badge>;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="border rounded-lg">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-12">
              <Checkbox 
                checked={selectedLeads.length === leads.length && leads.length > 0}
                onCheckedChange={onSelectAll}
                data-testid="checkbox-select-all"
              />
            </TableHead>
            <TableHead>Lead</TableHead>
            <TableHead>Type</TableHead>
            <TableHead>Contact</TableHead>
            <TableHead>Source</TableHead>
            <TableHead>Score</TableHead>
            <TableHead>Priority</TableHead>
            <TableHead>SLA</TableHead>
            <TableHead>Next Action</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {leads.map((lead) => (
            <TableRow 
              key={lead.id} 
              className={`${selectedLeads.includes(lead.id) ? 'bg-blue-50 dark:bg-blue-900/20' : ''} ${lead.slaBreached ? 'bg-red-50 dark:bg-red-900/20' : ''}`}
            >
              <TableCell>
                <Checkbox 
                  checked={selectedLeads.includes(lead.id)}
                  onCheckedChange={() => onSelectLead(lead.id)}
                  data-testid={`checkbox-select-${lead.id}`}
                />
              </TableCell>
              <TableCell>
                <div className="space-y-1">
                  <div className="font-medium text-gray-900 dark:text-gray-100">
                    {lead.firstName} {lead.lastName}
                  </div>
                  {lead.companyName && (
                    <div className="text-sm text-gray-600 dark:text-gray-400 flex items-center">
                      <Building className="h-3 w-3 mr-1" />
                      {lead.companyName}
                    </div>
                  )}
                  {lead.jobTitle && (
                    <div className="text-xs text-gray-500 dark:text-gray-500">
                      {lead.jobTitle}
                    </div>
                  )}
                  <div className="text-xs text-gray-500 dark:text-gray-500 flex items-center">
                    <MapPin className="h-3 w-3 mr-1" />
                    {lead.city}, {lead.state}
                  </div>
                </div>
              </TableCell>
              <TableCell>{getTypeBadge(lead.type)}</TableCell>
              <TableCell>
                <div className="space-y-1">
                  {lead.email && (
                    <div className="text-sm flex items-center">
                      <Mail className="h-3 w-3 mr-1" />
                      {lead.email}
                      {lead.emailOpened && <CheckCircle className="h-3 w-3 ml-1 text-green-500" />}
                    </div>
                  )}
                  {lead.phone && (
                    <div className="text-sm flex items-center">
                      <Phone className="h-3 w-3 mr-1" />
                      {lead.phone}
                    </div>
                  )}
                  {lead.whatsappNumber && (
                    <div className="text-sm flex items-center">
                      <MessageCircle className="h-3 w-3 mr-1" />
                      WhatsApp
                      {lead.whatsappReplied && <CheckCircle className="h-3 w-3 ml-1 text-green-500" />}
                    </div>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <div className="space-y-1">
                  <span className="text-sm capitalize">{lead.source}</span>
                  {lead.campaign && (
                    <div className="text-xs text-gray-500 dark:text-gray-500">
                      {lead.campaign}
                    </div>
                  )}
                </div>
              </TableCell>
              <TableCell>
                <LeadScore score={lead.score} qualification={lead.qualification} />
              </TableCell>
              <TableCell>{getPriorityBadge(lead.priority)}</TableCell>
              <TableCell>
                <SLAIndicator 
                  slaTarget={lead.slaTarget}
                  nextActionAt={lead.nextActionAt}
                  slaBreached={lead.slaBreached}
                />
              </TableCell>
              <TableCell>
                <NextBestAction lead={lead} />
              </TableCell>
              <TableCell>
                <LeadActionDialog lead={lead} onAction={onAction} />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      
      {leads.length === 0 && (
        <div className="text-center py-12">
          <Users className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-gray-100">
            No leads found
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Adjust your filters or create new leads to get started.
          </p>
        </div>
      )}
    </div>
  );
}

export default function SalesLeadInbox() {
  const [selectedLeads, setSelectedLeads] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [typeFilter, setTypeFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: leadsData, isLoading } = useQuery<{ leads: Lead[]; pagination: any }>({
    queryKey: ['/api/sales/leads', statusFilter, typeFilter, priorityFilter, sourceFilter],
    refetchInterval: 30000 // Refresh every 30 seconds for SLA updates
  });

  const actionMutation = useMutation({
    mutationFn: ({ leadId, action }: { leadId: string; action: any }) => 
      apiRequest(`/api/sales/leads/${leadId}/actions`, 'POST', action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/sales/leads'] });
    }
  });

  const leads = leadsData?.leads || [];
  
  // Apply search filter
  const filteredLeads = leads.filter(lead => {
    const searchLower = searchTerm.toLowerCase();
    return (
      lead.firstName.toLowerCase().includes(searchLower) ||
      lead.lastName.toLowerCase().includes(searchLower) ||
      lead.email?.toLowerCase().includes(searchLower) ||
      lead.phone?.includes(searchTerm) ||
      lead.companyName?.toLowerCase().includes(searchLower)
    );
  });

  const handleSelectLead = (leadId: string) => {
    setSelectedLeads(prev => 
      prev.includes(leadId) 
        ? prev.filter(id => id !== leadId)
        : [...prev, leadId]
    );
  };

  const handleSelectAll = (checked: boolean) => {
    setSelectedLeads(checked ? filteredLeads.map(lead => lead.id) : []);
  };

  const handleAction = (leadId: string, action: any) => {
    actionMutation.mutate({ leadId, action });
  };

  const handleBulkAction = (action: string) => {
    // Implement bulk actions
    toast({
      title: "Bulk Action",
      description: `${action} applied to ${selectedLeads.length} leads`
    });
    setSelectedLeads([]);
  };

  const resetFilters = () => {
    setStatusFilter("all");
    setTypeFilter("all");
    setPriorityFilter("all");
    setSourceFilter("all");
    setSearchTerm("");
  };

  // Calculate metrics
  const totalLeads = filteredLeads.length;
  const slaBreached = filteredLeads.filter(lead => lead.slaBreached).length;
  const highPriority = filteredLeads.filter(lead => lead.priority === 'high').length;
  const sqlLeads = filteredLeads.filter(lead => lead.qualification === 'sql').length;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Lead Inbox
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Unified lead management with SLA tracking and next best actions
          </p>
        </div>
        <Button onClick={() => queryClient.invalidateQueries({ queryKey: ['/api/sales/leads'] })}>
          <RefreshCw className="mr-2 h-4 w-4" />
          Refresh
        </Button>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="flex items-center p-6">
            <div className="rounded-lg p-3 bg-blue-50 dark:bg-blue-900/20 mr-4">
              <Users className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{totalLeads}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Leads</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="flex items-center p-6">
            <div className="rounded-lg p-3 bg-red-50 dark:bg-red-900/20 mr-4">
              <AlertTriangle className="h-6 w-6 text-red-600 dark:text-red-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{slaBreached}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">SLA Breached</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="flex items-center p-6">
            <div className="rounded-lg p-3 bg-orange-50 dark:bg-orange-900/20 mr-4">
              <Star className="h-6 w-6 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{highPriority}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">High Priority</p>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="flex items-center p-6">
            <div className="rounded-lg p-3 bg-green-50 dark:bg-green-900/20 mr-4">
              <TrendingUp className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{sqlLeads}</p>
              <p className="text-sm text-gray-600 dark:text-gray-400">Sales Qualified</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card>
        <CardHeader>
          <CardTitle>Filters & Search</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
            <div>
              <Label htmlFor="search">Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  id="search"
                  placeholder="Search leads..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                  data-testid="input-search-leads"
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="status">Status</Label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger data-testid="select-status-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="new">New</SelectItem>
                  <SelectItem value="attempted">Attempted</SelectItem>
                  <SelectItem value="qualified">Qualified</SelectItem>
                  <SelectItem value="disqualified">Disqualified</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="type">Type</Label>
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger data-testid="select-type-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="b2c">B2C</SelectItem>
                  <SelectItem value="b2b">B2B</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="priority">Priority</Label>
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger data-testid="select-priority-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priorities</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="source">Source</Label>
              <Select value={sourceFilter} onValueChange={setSourceFilter}>
                <SelectTrigger data-testid="select-source-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Sources</SelectItem>
                  <SelectItem value="website">Website</SelectItem>
                  <SelectItem value="linkedin">LinkedIn</SelectItem>
                  <SelectItem value="referral">Referral</SelectItem>
                  <SelectItem value="campaign">Campaign</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex items-end">
              <Button variant="outline" className="w-full" onClick={resetFilters}>
                <Filter className="mr-2 h-4 w-4" />
                Reset
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bulk Actions */}
      {selectedLeads.length > 0 && (
        <Card>
          <CardContent className="flex items-center justify-between p-4">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {selectedLeads.length} lead{selectedLeads.length !== 1 ? 's' : ''} selected
            </span>
            <div className="flex space-x-2">
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => handleBulkAction('assign')}
                data-testid="button-bulk-assign"
              >
                Assign
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => handleBulkAction('update_status')}
                data-testid="button-bulk-status"
              >
                Update Status
              </Button>
              <Button 
                size="sm" 
                variant="outline"
                onClick={() => handleBulkAction('add_to_campaign')}
                data-testid="button-bulk-campaign"
              >
                Add to Campaign
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Leads Table */}
      <Card>
        <CardHeader>
          <CardTitle>Leads</CardTitle>
          <CardDescription>
            {filteredLeads.length} lead{filteredLeads.length !== 1 ? 's' : ''} found
          </CardDescription>
        </CardHeader>
        <CardContent>
          <LeadsTable 
            leads={filteredLeads}
            selectedLeads={selectedLeads}
            onSelectLead={handleSelectLead}
            onSelectAll={handleSelectAll}
            onAction={handleAction}
          />
        </CardContent>
      </Card>
    </div>
  );
}