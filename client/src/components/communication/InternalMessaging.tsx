import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { 
  MessageSquare, 
  Send, 
  Search, 
  Users, 
  Star, 
  Plus,
  Paperclip,
  Smile,
  MoreVertical,
  Clock,
  CheckCheck
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface Message {
  id: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  senderAvatar?: string;
  recipientId: string;
  recipientName: string;
  subject: string;
  content: string;
  timestamp: string;
  isRead: boolean;
  isStarred: boolean;
  isArchived: boolean;
  priority: "low" | "normal" | "high" | "urgent";
  attachments?: Array<{
    id: string;
    name: string;
    size: number;
    type: string;
  }>;
  thread?: string;
  replyTo?: string;
}

interface Conversation {
  id: string;
  participants: Array<{
    id: string;
    name: string;
    role: string;
    avatar?: string;
    isOnline: boolean;
  }>;
  lastMessage: Message;
  unreadCount: number;
  isGroup: boolean;
  groupName?: string;
}

export default function InternalMessaging() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [filterBy, setFilterBy] = useState("all");
  const [showNewMessageDialog, setShowNewMessageDialog] = useState(false);
  const [messageType, setMessageType] = useState<"individual" | "group">("individual");

  // Fetch conversations
  const { data: conversations = [], isLoading: conversationsLoading } = useQuery({
    queryKey: ["/api/messaging/conversations"],
    queryFn: () => apiRequest("GET", "/api/messaging/conversations").then(res => res.json())
  });

  // Fetch messages for selected conversation
  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ["/api/messaging/messages", selectedConversation],
    queryFn: () => selectedConversation 
      ? apiRequest("GET", `/api/messaging/conversations/${selectedConversation}/messages`).then(res => res.json())
      : Promise.resolve([]),
    enabled: !!selectedConversation
  });

  // Send message mutation
  const sendMessageMutation = useMutation({
    mutationFn: (messageData: { conversationId: string; content: string; priority?: string }) =>
      apiRequest("POST", `/api/messaging/conversations/${messageData.conversationId}/messages`, messageData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messaging/conversations"] });
      queryClient.invalidateQueries({ queryKey: ["/api/messaging/messages", selectedConversation] });
      setNewMessage("");
      toast({
        title: "Message Sent",
        description: "Your message has been sent successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to send message. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Create new conversation mutation
  const createConversationMutation = useMutation({
    mutationFn: (conversationData: { type: string; participants: string[]; groupName?: string; initialMessage: string }) =>
      apiRequest("POST", "/api/messaging/conversations", conversationData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/messaging/conversations"] });
      setShowNewMessageDialog(false);
      toast({
        title: "Conversation Created",
        description: "New conversation started successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to create conversation. Please try again.",
        variant: "destructive",
      });
    }
  });

  const handleSendMessage = () => {
    if (!newMessage.trim() || !selectedConversation) return;
    
    sendMessageMutation.mutate({
      conversationId: selectedConversation,
      content: newMessage,
      priority: "normal"
    });
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const isToday = date.toDateString() === now.toDateString();
    
    if (isToday) {
      return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "urgent": return "bg-red-100 text-red-800 border-red-200";
      case "high": return "bg-orange-100 text-orange-800 border-orange-200";
      case "normal": return "bg-blue-100 text-blue-800 border-blue-200";
      case "low": return "bg-gray-100 text-gray-800 border-gray-200";
      default: return "bg-blue-100 text-blue-800 border-blue-200";
    }
  };

  const mockConversations: Conversation[] = [
    {
      id: "1",
      participants: [
        { id: "1", name: "Dr. Priya Sharma", role: "Doctor", avatar: "", isOnline: true },
        { id: "2", name: "Nurse Anita", role: "Nurse", avatar: "", isOnline: false }
      ],
      lastMessage: {
        id: "1",
        senderId: "1",
        senderName: "Dr. Priya Sharma",
        senderRole: "Doctor",
        recipientId: "2",
        recipientName: "Nurse Anita",
        subject: "Patient Update",
        content: "Patient Ramesh is showing good progress with the new medication.",
        timestamp: new Date().toISOString(),
        isRead: false,
        isStarred: false,
        isArchived: false,
        priority: "normal"
      },
      unreadCount: 2,
      isGroup: false
    }
  ];

  const mockMessages: Message[] = [
    {
      id: "1",
      senderId: "1",
      senderName: "Dr. Priya Sharma",
      senderRole: "Doctor",
      recipientId: "2",
      recipientName: "Nurse Anita",
      subject: "Patient Care Coordination",
      content: "Good morning! I wanted to discuss the care plan updates for our patients today.",
      timestamp: new Date(Date.now() - 3600000).toISOString(),
      isRead: true,
      isStarred: false,
      isArchived: false,
      priority: "normal"
    },
    {
      id: "2",
      senderId: "2",
      senderName: "Nurse Anita",
      senderRole: "Nurse",
      recipientId: "1",
      recipientName: "Dr. Priya Sharma",
      subject: "Re: Patient Care Coordination",
      content: "Good morning Doctor! Yes, I have the updated assessments ready. Should we schedule a quick call?",
      timestamp: new Date(Date.now() - 1800000).toISOString(),
      isRead: true,
      isStarred: false,
      isArchived: false,
      priority: "normal"
    }
  ];

  const displayConversations = conversations.length > 0 ? conversations : mockConversations;
  const displayMessages = messages.length > 0 ? messages : mockMessages;

  return (
    <div className="space-y-6">
      {/* Header with Actions */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Internal Messaging</h3>
          <p className="text-gray-600 dark:text-gray-300">Secure communication platform for healthcare teams</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={showNewMessageDialog} onOpenChange={setShowNewMessageDialog}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2">
                <Plus className="h-4 w-4" />
                New Message
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Start New Conversation</DialogTitle>
                <DialogDescription>
                  Send a message to team members or create a group conversation
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="message-type">Message Type</Label>
                  <Select value={messageType} onValueChange={(value: "individual" | "group") => setMessageType(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="individual">Individual Message</SelectItem>
                      <SelectItem value="group">Group Conversation</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="recipients">Recipients</Label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="Select team members" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="dr-priya">Dr. Priya Sharma</SelectItem>
                      <SelectItem value="nurse-anita">Nurse Anita Desai</SelectItem>
                      <SelectItem value="care-team">Care Team Mumbai</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                {messageType === "group" && (
                  <div>
                    <Label htmlFor="group-name">Group Name</Label>
                    <Input placeholder="Enter group name" />
                  </div>
                )}
                <div>
                  <Label htmlFor="initial-message">Initial Message</Label>
                  <Textarea placeholder="Type your message..." rows={3} />
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" onClick={() => setShowNewMessageDialog(false)}>
                  Start Conversation
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
          <Input 
            placeholder="Search conversations..." 
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-10"
          />
        </div>
        <div className="flex gap-2">
          <Select value={filterBy} onValueChange={setFilterBy}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Messages</SelectItem>
              <SelectItem value="unread">Unread</SelectItem>
              <SelectItem value="starred">Starred</SelectItem>
              <SelectItem value="urgent">Urgent</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Messaging Interface */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-96">
        {/* Conversations List */}
        <Card className="lg:col-span-1">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Conversations</CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="max-h-80 overflow-y-auto">
              {conversationsLoading ? (
                <div className="p-4 text-center">Loading conversations...</div>
              ) : displayConversations.length === 0 ? (
                <div className="p-4 text-center text-gray-500">No conversations found</div>
              ) : (
                displayConversations.map((conversation) => (
                  <div
                    key={conversation.id}
                    className={`p-4 border-b cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
                      selectedConversation === conversation.id ? "bg-blue-50 dark:bg-blue-900" : ""
                    }`}
                    onClick={() => setSelectedConversation(conversation.id)}
                  >
                    <div className="flex items-start gap-3">
                      <div className="relative">
                        <Avatar className="h-10 w-10">
                          <AvatarImage src={conversation.participants[0]?.avatar} />
                          <AvatarFallback>
                            {conversation.isGroup ? <Users className="h-4 w-4" /> : conversation.participants[0]?.name?.charAt(0)}
                          </AvatarFallback>
                        </Avatar>
                        {conversation.participants[0]?.isOnline && (
                          <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex justify-between items-start">
                          <p className="text-sm font-medium truncate">
                            {conversation.isGroup ? conversation.groupName : conversation.participants[0]?.name}
                          </p>
                          <div className="flex items-center gap-1">
                            {conversation.unreadCount > 0 && (
                              <Badge variant="destructive" className="text-xs px-1 py-0 min-w-5 h-5">
                                {conversation.unreadCount}
                              </Badge>
                            )}
                            <span className="text-xs text-gray-500">
                              {formatTimestamp(conversation.lastMessage.timestamp)}
                            </span>
                          </div>
                        </div>
                        <p className="text-xs text-gray-500 truncate mt-1">
                          {conversation.lastMessage.content}
                        </p>
                        <div className="flex items-center gap-2 mt-2">
                          <Badge className={`text-xs ${getPriorityColor(conversation.lastMessage.priority)}`}>
                            {conversation.lastMessage.priority}
                          </Badge>
                          {conversation.lastMessage.isStarred && (
                            <Star className="h-3 w-3 text-yellow-500 fill-current" />
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Message Thread */}
        <Card className="lg:col-span-2">
          {selectedConversation ? (
            <>
              <CardHeader className="pb-3 border-b">
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-lg">
                      {displayConversations.find(c => c.id === selectedConversation)?.isGroup 
                        ? displayConversations.find(c => c.id === selectedConversation)?.groupName
                        : displayConversations.find(c => c.id === selectedConversation)?.participants[0]?.name}
                    </CardTitle>
                    <CardDescription>
                      {displayConversations.find(c => c.id === selectedConversation)?.participants[0]?.role}
                    </CardDescription>
                  </div>
                  <Button variant="ghost" size="sm">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="max-h-64 overflow-y-auto p-4 space-y-4">
                  {messagesLoading ? (
                    <div className="text-center">Loading messages...</div>
                  ) : displayMessages.length === 0 ? (
                    <div className="text-center text-gray-500">No messages in this conversation</div>
                  ) : (
                    displayMessages.map((message) => (
                      <div key={message.id} className="flex gap-3">
                        <Avatar className="h-8 w-8">
                          <AvatarImage src={message.senderAvatar} />
                          <AvatarFallback>{message.senderName.charAt(0)}</AvatarFallback>
                        </Avatar>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <span className="text-sm font-medium">{message.senderName}</span>
                            <span className="text-xs text-gray-500">{formatTimestamp(message.timestamp)}</span>
                            {message.isRead && <CheckCheck className="h-3 w-3 text-blue-500" />}
                          </div>
                          <div className="bg-gray-100 dark:bg-gray-800 rounded-lg p-3">
                            <p className="text-sm">{message.content}</p>
                          </div>
                          {message.attachments && message.attachments.length > 0 && (
                            <div className="mt-2 space-y-1">
                              {message.attachments.map((attachment) => (
                                <div key={attachment.id} className="flex items-center gap-2 text-xs text-blue-600">
                                  <Paperclip className="h-3 w-3" />
                                  <span>{attachment.name}</span>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))
                  )}
                </div>
                <div className="border-t p-4">
                  <div className="flex gap-2">
                    <Input
                      placeholder="Type your message..."
                      value={newMessage}
                      onChange={(e) => setNewMessage(e.target.value)}
                      onKeyPress={(e) => e.key === "Enter" && handleSendMessage()}
                      className="flex-1"
                    />
                    <Button variant="ghost" size="sm">
                      <Paperclip className="h-4 w-4" />
                    </Button>
                    <Button variant="ghost" size="sm">
                      <Smile className="h-4 w-4" />
                    </Button>
                    <Button 
                      onClick={handleSendMessage}
                      disabled={!newMessage.trim() || sendMessageMutation.isPending}
                    >
                      <Send className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </>
          ) : (
            <CardContent className="p-8 text-center">
              <MessageSquare className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium mb-2">Select a conversation</h3>
              <p className="text-gray-500">Choose a conversation from the list to start messaging</p>
            </CardContent>
          )}
        </Card>
      </div>
    </div>
  );
}