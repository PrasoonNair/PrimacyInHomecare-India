import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { BrandedHeader } from "@/components/branded-header";
import { 
  Send, 
  Search, 
  Phone, 
  Video, 
  Info,
  Paperclip,
  Clock,
  Check,
  CheckCheck,
  MessageCircle,
  Users,
  User
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface Message {
  id: string;
  sender: string;
  senderRole: string;
  content: string;
  timestamp: Date;
  read: boolean;
  sent: boolean;
}

interface Conversation {
  id: string;
  name: string;
  role: string;
  lastMessage: string;
  timestamp: Date;
  unreadCount: number;
  online: boolean;
}

export default function Messages() {
  const { toast } = useToast();
  
  const [conversations] = useState<Conversation[]>([
    {
      id: "1",
      name: "Nurse Priya",
      role: "Senior Nurse",
      lastMessage: "Medication administered successfully",
      timestamp: new Date(Date.now() - 30 * 60000),
      unreadCount: 2,
      online: true
    },
    {
      id: "2",
      name: "Dr. Sharma",
      role: "Medical Director",
      lastMessage: "Please review the care plan changes",
      timestamp: new Date(Date.now() - 2 * 60 * 60000),
      unreadCount: 0,
      online: false
    },
    {
      id: "3",
      name: "Care Team Group",
      role: "Team Chat",
      lastMessage: "Morning handover completed",
      timestamp: new Date(Date.now() - 4 * 60 * 60000),
      unreadCount: 5,
      online: true
    },
    {
      id: "4",
      name: "Support Coordinator",
      role: "Admin",
      lastMessage: "New roster has been updated",
      timestamp: new Date(Date.now() - 24 * 60 * 60000),
      unreadCount: 0,
      online: true
    }
  ]);

  const [selectedConversation, setSelectedConversation] = useState<Conversation>(conversations[0]);
  const [messages] = useState<Message[]>([
    {
      id: "1",
      sender: "Nurse Priya",
      senderRole: "Senior Nurse",
      content: "Good morning! Starting my shift now.",
      timestamp: new Date(Date.now() - 4 * 60 * 60000),
      read: true,
      sent: false
    },
    {
      id: "2",
      sender: "You",
      senderRole: "Carer",
      content: "Good morning! I've completed the morning rounds for Mrs. Khan and Mr. Patel.",
      timestamp: new Date(Date.now() - 3.5 * 60 * 60000),
      read: true,
      sent: true
    },
    {
      id: "3",
      sender: "Nurse Priya",
      senderRole: "Senior Nurse",
      content: "Great! Any concerns to report?",
      timestamp: new Date(Date.now() - 3 * 60 * 60000),
      read: true,
      sent: false
    },
    {
      id: "4",
      sender: "You",
      senderRole: "Carer",
      content: "Mr. Patel seemed a bit agitated this morning. I've documented it in his care notes.",
      timestamp: new Date(Date.now() - 2.5 * 60 * 60000),
      read: true,
      sent: true
    },
    {
      id: "5",
      sender: "Nurse Priya",
      senderRole: "Senior Nurse",
      content: "Thanks for letting me know. I'll check on him during my rounds.",
      timestamp: new Date(Date.now() - 60 * 60000),
      read: true,
      sent: false
    },
    {
      id: "6",
      sender: "Nurse Priya",
      senderRole: "Senior Nurse",
      content: "Medication administered successfully",
      timestamp: new Date(Date.now() - 30 * 60000),
      read: false,
      sent: false
    }
  ]);

  const [newMessage, setNewMessage] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const sendMessage = () => {
    if (!newMessage.trim()) {
      toast({
        title: "Message Empty",
        description: "Please enter a message",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "Message Sent",
      description: `Message sent to ${selectedConversation.name}`,
    });
    
    setNewMessage("");
  };

  const filteredConversations = conversations.filter(conv => 
    conv.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    conv.role.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="p-6 space-y-6">
      <BrandedHeader 
        title="Care Team Messages" 
        subtitle="Communicate with your care team members" 
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 h-[calc(100vh-200px)]">
        {/* Conversations List */}
        <Card className="lg:col-span-1" data-testid="card-conversations">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg">Conversations</CardTitle>
            <div className="relative mt-2">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search conversations..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9"
                data-testid="input-search-conversations"
              />
            </div>
          </CardHeader>
          <CardContent className="p-0">
            <ScrollArea className="h-[500px]">
              <div className="divide-y">
                {filteredConversations.map((conv) => (
                  <div
                    key={conv.id}
                    onClick={() => setSelectedConversation(conv)}
                    className={`p-4 cursor-pointer hover:bg-accent transition-colors ${
                      selectedConversation.id === conv.id ? "bg-accent" : ""
                    }`}
                    data-testid={`conversation-${conv.id}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="relative">
                        <Avatar>
                          <AvatarFallback>
                            {conv.name.split(" ").map(n => n[0]).join("")}
                          </AvatarFallback>
                        </Avatar>
                        {conv.online && (
                          <div className="absolute bottom-0 right-0 h-3 w-3 bg-green-500 rounded-full border-2 border-background" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between">
                          <p className="font-medium text-sm truncate">{conv.name}</p>
                          {conv.unreadCount > 0 && (
                            <Badge variant="destructive" className="ml-2">
                              {conv.unreadCount}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-muted-foreground">{conv.role}</p>
                        <p className="text-sm text-muted-foreground truncate mt-1">
                          {conv.lastMessage}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">
                          {format(conv.timestamp, "h:mm a")}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Chat Area */}
        <Card className="lg:col-span-2" data-testid="card-chat">
          <CardHeader className="border-b">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Avatar>
                  <AvatarFallback>
                    {selectedConversation.name.split(" ").map(n => n[0]).join("")}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <CardTitle className="text-lg">{selectedConversation.name}</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {selectedConversation.role} • {selectedConversation.online ? "Online" : "Offline"}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="icon" data-testid="button-call">
                  <Phone className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" data-testid="button-video">
                  <Video className="h-4 w-4" />
                </Button>
                <Button variant="ghost" size="icon" data-testid="button-info">
                  <Info className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          
          <CardContent className="p-0">
            {/* Messages */}
            <ScrollArea className="h-[400px] p-4">
              <div className="space-y-4">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${message.sent ? "justify-end" : "justify-start"}`}
                  >
                    <div className={`max-w-[70%] ${message.sent ? "items-end" : "items-start"}`}>
                      {!message.sent && (
                        <p className="text-xs text-muted-foreground mb-1">
                          {message.sender} • {message.senderRole}
                        </p>
                      )}
                      <div
                        className={`p-3 rounded-lg ${
                          message.sent
                            ? "bg-primary text-primary-foreground"
                            : "bg-accent"
                        }`}
                      >
                        <p className="text-sm">{message.content}</p>
                      </div>
                      <div className="flex items-center gap-1 mt-1">
                        <p className="text-xs text-muted-foreground">
                          {format(message.timestamp, "h:mm a")}
                        </p>
                        {message.sent && (
                          message.read ? (
                            <CheckCheck className="h-3 w-3 text-blue-500" />
                          ) : (
                            <Check className="h-3 w-3 text-muted-foreground" />
                          )
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
            
            {/* Message Input */}
            <div className="border-t p-4">
              <div className="flex gap-2">
                <Button variant="ghost" size="icon" data-testid="button-attach">
                  <Paperclip className="h-4 w-4" />
                </Button>
                <Textarea
                  placeholder="Type a message..."
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  className="min-h-[40px] max-h-[100px]"
                  rows={1}
                  data-testid="textarea-message"
                />
                <Button 
                  onClick={sendMessage}
                  data-testid="button-send"
                >
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}