import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import Header from "@/components/layout/header";
import Sidebar from "@/components/layout/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { 
  Mail, 
  Send, 
  Inbox, 
  Archive, 
  Trash2, 
  Star, 
  Search, 
  Paperclip, 
  Reply, 
  ReplyAll, 
  Forward,
  MoreHorizontal,
  RefreshCw,
  Edit3,
  Check,
  X,
  ArrowLeft
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue 
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface EmailMessage {
  id: string;
  messageId: string;
  subject: string;
  fromAddress: string;
  toAddresses: string[];
  ccAddresses?: string[];
  bccAddresses?: string[];
  body?: string;
  htmlBody?: string;
  isRead: boolean;
  isStarred: boolean;
  isArchived: boolean;
  isDeleted: boolean;
  isDraft: boolean;
  direction: 'inbound' | 'outbound';
  priority: string;
  sentAt?: string;
  receivedAt?: string;
  createdAt: string;
}

interface EmailTemplate {
  id: string;
  name: string;
  subject: string;
  body: string;
  htmlBody?: string;
  category: string;
  variables: string[];
}

export default function EmailClient() {
  const { currentRole } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [activeFolder, setActiveFolder] = useState("inbox");
  const [selectedEmail, setSelectedEmail] = useState<EmailMessage | null>(null);
  const [isComposing, setIsComposing] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [composeData, setComposeData] = useState({
    to: "",
    cc: "",
    bcc: "",
    subject: "",
    body: "",
    priority: "normal"
  });

  // Email Messages Query
  const { data: emailMessages, isLoading: messagesLoading, refetch: refetchMessages } = useQuery({
    queryKey: ['/api/emails/messages', activeFolder],
    queryFn: async () => {
      const response = await fetch('/api/emails/messages');
      if (!response.ok) throw new Error('Failed to fetch email messages');
      return response.json() as Promise<EmailMessage[]>;
    }
  });

  // Email Templates Query
  const { data: emailTemplates } = useQuery({
    queryKey: ['/api/emails/templates'],
    queryFn: async () => {
      const response = await fetch('/api/emails/templates');
      if (!response.ok) throw new Error('Failed to fetch email templates');
      return response.json() as Promise<EmailTemplate[]>;
    }
  });

  // Send Email Mutation
  const sendEmailMutation = useMutation({
    mutationFn: async (emailData: any) => {
      const response = await fetch('/api/emails/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(emailData)
      });
      if (!response.ok) throw new Error('Failed to send email');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Email sent successfully" });
      setIsComposing(false);
      setComposeData({
        to: "",
        cc: "",
        bcc: "",
        subject: "",
        body: "",
        priority: "normal"
      });
      queryClient.invalidateQueries({ queryKey: ['/api/emails/messages'] });
    },
    onError: (error: any) => {
      toast({ 
        title: "Failed to send email", 
        description: error.message,
        variant: "destructive" 
      });
    }
  });

  // Mark as Read Mutation
  const markAsReadMutation = useMutation({
    mutationFn: async (messageId: string) => {
      const response = await fetch(`/api/emails/messages/${messageId}/read`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' }
      });
      if (!response.ok) throw new Error('Failed to mark as read');
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/emails/messages'] });
    }
  });

  // Archive Email Mutation
  const archiveEmailMutation = useMutation({
    mutationFn: async (messageId: string) => {
      const response = await fetch(`/api/emails/messages/${messageId}/archive`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' }
      });
      if (!response.ok) throw new Error('Failed to archive email');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Email archived" });
      queryClient.invalidateQueries({ queryKey: ['/api/emails/messages'] });
      setSelectedEmail(null);
    }
  });

  // Delete Email Mutation
  const deleteEmailMutation = useMutation({
    mutationFn: async (messageId: string) => {
      const response = await fetch(`/api/emails/messages/${messageId}`, {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' }
      });
      if (!response.ok) throw new Error('Failed to delete email');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Email moved to trash" });
      queryClient.invalidateQueries({ queryKey: ['/api/emails/messages'] });
      setSelectedEmail(null);
    }
  });

  const getFilteredEmails = () => {
    if (!emailMessages) return [];
    
    let filtered = emailMessages.filter(email => {
      // Filter by folder
      switch (activeFolder) {
        case 'inbox':
          return email.direction === 'inbound' && !email.isArchived && !email.isDeleted;
        case 'sent':
          return email.direction === 'outbound' && !email.isDeleted;
        case 'drafts':
          return email.isDraft && !email.isDeleted;
        case 'starred':
          return email.isStarred && !email.isDeleted;
        case 'archived':
          return email.isArchived && !email.isDeleted;
        case 'trash':
          return email.isDeleted;
        default:
          return true;
      }
    });

    // Filter by search query
    if (searchQuery) {
      filtered = filtered.filter(email => 
        email.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
        email.fromAddress.toLowerCase().includes(searchQuery.toLowerCase()) ||
        email.body?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    return filtered;
  };

  const handleEmailSelect = (email: EmailMessage) => {
    setSelectedEmail(email);
    if (!email.isRead) {
      markAsReadMutation.mutate(email.id);
    }
  };

  const handleCompose = () => {
    setIsComposing(true);
    setSelectedEmail(null);
  };

  const handleReply = (email: EmailMessage) => {
    setComposeData({
      to: email.fromAddress,
      cc: "",
      bcc: "",
      subject: `Re: ${email.subject}`,
      body: `\n\n---\nFrom: ${email.fromAddress}\nDate: ${email.sentAt || email.receivedAt}\nSubject: ${email.subject}\n\n${email.body || ''}`,
      priority: "normal"
    });
    setIsComposing(true);
    setSelectedEmail(null);
  };

  const handleSendEmail = () => {
    if (!composeData.to || !composeData.subject) {
      toast({ 
        title: "Missing required fields", 
        description: "Please fill in recipient and subject",
        variant: "destructive" 
      });
      return;
    }

    sendEmailMutation.mutate({
      from: 'demo@careconnect.com',
      to: composeData.to.split(',').map(email => email.trim()),
      cc: composeData.cc ? composeData.cc.split(',').map(email => email.trim()) : [],
      bcc: composeData.bcc ? composeData.bcc.split(',').map(email => email.trim()) : [],
      subject: composeData.subject,
      text: composeData.body,
      priority: composeData.priority,
      entityType: 'staff',
    });
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else if (diffDays < 7) {
      return date.toLocaleDateString([], { weekday: 'short' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  const getEmailCount = (folder: string) => {
    if (!emailMessages) return 0;
    
    switch (folder) {
      case 'inbox':
        return emailMessages.filter(email => 
          email.direction === 'inbound' && !email.isArchived && !email.isDeleted
        ).length;
      case 'sent':
        return emailMessages.filter(email => 
          email.direction === 'outbound' && !email.isDeleted
        ).length;
      case 'drafts':
        return emailMessages.filter(email => 
          email.isDraft && !email.isDeleted
        ).length;
      case 'starred':
        return emailMessages.filter(email => 
          email.isStarred && !email.isDeleted
        ).length;
      case 'archived':
        return emailMessages.filter(email => 
          email.isArchived && !email.isDeleted
        ).length;
      case 'trash':
        return emailMessages.filter(email => email.isDeleted).length;
      default:
        return 0;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <Header 
        onToggleSidebar={() => setIsSidebarOpen(!isSidebarOpen)}
        onOpenClientModal={() => {}}
      />
      
      <div className="flex h-screen pt-16">
        <Sidebar 
          isOpen={isSidebarOpen}
          onClose={() => setIsSidebarOpen(false)}
        />
        
        {/* Mobile overlay */}
        {isSidebarOpen && (
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          />
        )}

        <main className="flex-1 overflow-hidden">
          <div className="h-full p-6">
            <Card className="h-full">
              <CardHeader className="pb-4">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-2xl font-bold flex items-center gap-2">
                    <Mail className="h-6 w-6" />
                    Email Client
                  </CardTitle>
                  <div className="flex items-center space-x-4">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                      <Input
                        placeholder="Search emails..."
                        className="pl-10 w-60"
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        data-testid="input-search"
                      />
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => refetchMessages()}
                      data-testid="button-refresh"
                    >
                      <RefreshCw className="h-4 w-4 mr-2" />
                      Refresh
                    </Button>
                    <Button onClick={handleCompose} data-testid="button-compose">
                      <Edit3 className="h-4 w-4 mr-2" />
                      Compose
                    </Button>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="p-0">
                <div className="flex h-[calc(100vh-12rem)]">
                  {/* Email Folders Sidebar */}
                  <div className="w-64 border-r bg-muted/20 p-4">
                    <nav className="space-y-1">
                      {[
                        { id: 'inbox', label: 'Inbox', icon: Inbox, count: getEmailCount('inbox') },
                        { id: 'sent', label: 'Sent', icon: Send, count: getEmailCount('sent') },
                        { id: 'drafts', label: 'Drafts', icon: Edit3, count: getEmailCount('drafts') },
                        { id: 'starred', label: 'Starred', icon: Star, count: getEmailCount('starred') },
                        { id: 'archived', label: 'Archived', icon: Archive, count: getEmailCount('archived') },
                        { id: 'trash', label: 'Trash', icon: Trash2, count: getEmailCount('trash') },
                      ].map((folder) => (
                        <Button
                          key={folder.id}
                          variant={activeFolder === folder.id ? "secondary" : "ghost"}
                          className="w-full justify-start"
                          onClick={() => setActiveFolder(folder.id)}
                          data-testid={`button-folder-${folder.id}`}
                        >
                          <folder.icon className="h-4 w-4 mr-3" />
                          <span className="flex-1 text-left">{folder.label}</span>
                          {folder.count > 0 && (
                            <Badge variant="secondary" className="ml-auto">
                              {folder.count}
                            </Badge>
                          )}
                        </Button>
                      ))}
                    </nav>
                  </div>

                  {/* Email List */}
                  <div className="w-96 border-r">
                    <div className="p-4 border-b bg-muted/10">
                      <h3 className="font-semibold text-gray-900 capitalize">{activeFolder}</h3>
                    </div>
                    
                    <ScrollArea className="h-[calc(100vh-15rem)]">
                      {messagesLoading ? (
                        <div className="p-4 text-center text-gray-500">Loading emails...</div>
                      ) : getFilteredEmails().length === 0 ? (
                        <div className="p-4 text-center text-gray-500">
                          {activeFolder === 'inbox' ? 'No emails in inbox' : `No ${activeFolder} emails`}
                        </div>
                      ) : (
                        <div className="divide-y">
                          {getFilteredEmails().map((email) => (
                            <div
                              key={email.id}
                              className={`p-4 cursor-pointer hover:bg-muted/50 ${
                                selectedEmail?.id === email.id ? 'bg-primary/10 border-r-2 border-primary' : ''
                              } ${!email.isRead ? 'bg-blue-25' : ''}`}
                              onClick={() => handleEmailSelect(email)}
                              data-testid={`email-item-${email.id}`}
                            >
                              <div className="flex items-start space-x-3">
                                <Avatar className="h-8 w-8 flex-shrink-0">
                                  <AvatarFallback>
                                    {email.fromAddress.charAt(0).toUpperCase()}
                                  </AvatarFallback>
                                </Avatar>
                                
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center justify-between">
                                    <p className={`text-sm truncate ${!email.isRead ? 'font-semibold' : ''}`}>
                                      {email.direction === 'outbound' ? 'To: ' : ''}{email.direction === 'outbound' ? email.toAddresses[0] : email.fromAddress}
                                    </p>
                                    <div className="flex items-center space-x-1 ml-2">
                                      {email.isStarred && <Star className="h-3 w-3 text-yellow-500 fill-current" />}
                                      <span className="text-xs text-gray-500">
                                        {formatDate(email.sentAt || email.receivedAt)}
                                      </span>
                                    </div>
                                  </div>
                                  
                                  <p className={`text-sm truncate mt-1 ${!email.isRead ? 'font-semibold' : 'text-gray-600'}`}>
                                    {email.subject}
                                  </p>
                                  
                                  <p className="text-xs text-gray-500 truncate mt-1">
                                    {email.body?.substring(0, 100)}...
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </ScrollArea>
                  </div>

                  {/* Email Content / Compose */}
                  <div className="flex-1 flex flex-col">
                    {isComposing ? (
                      /* Compose Email */
                      <div className="flex flex-col h-full">
                        <div className="p-4 border-b flex items-center justify-between bg-muted/10">
                          <h3 className="text-lg font-semibold">Compose Email</h3>
                          <div className="flex space-x-2">
                            <Button
                              onClick={handleSendEmail}
                              disabled={sendEmailMutation.isPending}
                              data-testid="button-send-email"
                            >
                              <Send className="h-4 w-4 mr-2" />
                              {sendEmailMutation.isPending ? 'Sending...' : 'Send'}
                            </Button>
                            <Button
                              variant="outline"
                              onClick={() => setIsComposing(false)}
                              data-testid="button-cancel-compose"
                            >
                              <X className="h-4 w-4 mr-2" />
                              Cancel
                            </Button>
                          </div>
                        </div>
                        
                        <ScrollArea className="flex-1 p-4">
                          <div className="space-y-4 max-w-2xl">
                            <div>
                              <Label htmlFor="to">To *</Label>
                              <Input
                                id="to"
                                placeholder="recipient@example.com"
                                value={composeData.to}
                                onChange={(e) => setComposeData(prev => ({ ...prev, to: e.target.value }))}
                                data-testid="input-to"
                              />
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label htmlFor="cc">CC</Label>
                                <Input
                                  id="cc"
                                  placeholder="cc@example.com"
                                  value={composeData.cc}
                                  onChange={(e) => setComposeData(prev => ({ ...prev, cc: e.target.value }))}
                                  data-testid="input-cc"
                                />
                              </div>
                              <div>
                                <Label htmlFor="bcc">BCC</Label>
                                <Input
                                  id="bcc"
                                  placeholder="bcc@example.com"
                                  value={composeData.bcc}
                                  onChange={(e) => setComposeData(prev => ({ ...prev, bcc: e.target.value }))}
                                  data-testid="input-bcc"
                                />
                              </div>
                            </div>
                            
                            <div>
                              <Label htmlFor="subject">Subject *</Label>
                              <Input
                                id="subject"
                                placeholder="Email subject"
                                value={composeData.subject}
                                onChange={(e) => setComposeData(prev => ({ ...prev, subject: e.target.value }))}
                                data-testid="input-subject"
                              />
                            </div>
                            
                            <div>
                              <Label htmlFor="priority">Priority</Label>
                              <Select value={composeData.priority} onValueChange={(value) => setComposeData(prev => ({ ...prev, priority: value }))}>
                                <SelectTrigger data-testid="select-priority">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="low">Low</SelectItem>
                                  <SelectItem value="normal">Normal</SelectItem>
                                  <SelectItem value="high">High</SelectItem>
                                  <SelectItem value="urgent">Urgent</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>
                            
                            <div>
                              <Label htmlFor="body">Message</Label>
                              <Textarea
                                id="body"
                                placeholder="Write your email message here..."
                                className="min-h-[300px] mt-2"
                                value={composeData.body}
                                onChange={(e) => setComposeData(prev => ({ ...prev, body: e.target.value }))}
                                data-testid="textarea-body"
                              />
                            </div>
                          </div>
                        </ScrollArea>
                      </div>
                    ) : selectedEmail ? (
                      /* Email View */
                      <div className="flex flex-col h-full">
                        <div className="p-4 border-b bg-muted/10">
                          <div className="flex items-center justify-between mb-4">
                            <h3 className="text-lg font-semibold">{selectedEmail.subject}</h3>
                            <div className="flex space-x-2">
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => handleReply(selectedEmail)}
                                data-testid="button-reply"
                              >
                                <Reply className="h-4 w-4 mr-2" />
                                Reply
                              </Button>
                              <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                  <Button variant="outline" size="sm" data-testid="button-more-actions">
                                    <MoreHorizontal className="h-4 w-4" />
                                  </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent>
                                  <DropdownMenuItem
                                    onClick={() => archiveEmailMutation.mutate(selectedEmail.id)}
                                    data-testid="action-archive"
                                  >
                                    <Archive className="h-4 w-4 mr-2" />
                                    Archive
                                  </DropdownMenuItem>
                                  <DropdownMenuItem
                                    onClick={() => deleteEmailMutation.mutate(selectedEmail.id)}
                                    className="text-red-600"
                                    data-testid="action-delete"
                                  >
                                    <Trash2 className="h-4 w-4 mr-2" />
                                    Delete
                                  </DropdownMenuItem>
                                </DropdownMenuContent>
                              </DropdownMenu>
                            </div>
                          </div>
                          
                          <div className="space-y-2 text-sm">
                            <div className="flex items-center space-x-2">
                              <Avatar className="h-8 w-8">
                                <AvatarFallback>
                                  {selectedEmail.fromAddress.charAt(0).toUpperCase()}
                                </AvatarFallback>
                              </Avatar>
                              <div>
                                <p className="font-medium">{selectedEmail.fromAddress}</p>
                                <p className="text-gray-500">
                                  to {selectedEmail.toAddresses.join(', ')}
                                  {selectedEmail.ccAddresses && selectedEmail.ccAddresses.length > 0 && (
                                    <span> cc {selectedEmail.ccAddresses.join(', ')}</span>
                                  )}
                                </p>
                              </div>
                              <div className="ml-auto text-gray-500">
                                {formatDate(selectedEmail.sentAt || selectedEmail.receivedAt)}
                              </div>
                            </div>
                          </div>
                        </div>
                        
                        <ScrollArea className="flex-1 p-4">
                          <div className="prose max-w-none">
                            {selectedEmail.htmlBody ? (
                              <div dangerouslySetInnerHTML={{ __html: selectedEmail.htmlBody }} />
                            ) : (
                              <div className="whitespace-pre-wrap">{selectedEmail.body}</div>
                            )}
                          </div>
                        </ScrollArea>
                      </div>
                    ) : (
                      /* Empty State */
                      <div className="flex-1 flex items-center justify-center">
                        <div className="text-center">
                          <Mail className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                          <h3 className="text-lg font-medium text-gray-900 mb-2">No email selected</h3>
                          <p className="text-gray-500 mb-4">Choose an email from the list to read it here</p>
                          <Button onClick={handleCompose} data-testid="button-compose-empty">
                            <Edit3 className="h-4 w-4 mr-2" />
                            Compose New Email
                          </Button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
}