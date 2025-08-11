import React, { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Video, 
  VideoOff, 
  Mic, 
  MicOff, 
  Phone, 
  PhoneOff,
  Calendar, 
  Clock, 
  Users, 
  Plus,
  Settings,
  Smartphone,
  Volume2,
  Camera,
  CameraOff,
  ScreenShare,
  Copy,
  CheckCircle,
  XCircle,
  AlertCircle,
  Play,
  Pause,
  Square
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface VideoConsultation {
  id: string;
  title: string;
  description?: string;
  type: "scheduled" | "instant" | "recurring";
  status: "scheduled" | "ongoing" | "completed" | "cancelled" | "no_show";
  participants: Array<{
    id: string;
    name: string;
    role: string;
    email: string;
    avatar?: string;
    joinedAt?: string;
    leftAt?: string;
    connectionStatus: "connected" | "disconnected" | "joining";
    deviceType: "desktop" | "mobile" | "tablet";
    hasVideo: boolean;
    hasAudio: boolean;
  }>;
  host: {
    id: string;
    name: string;
    role: string;
  };
  scheduledTime: string;
  duration: number; // in minutes
  actualDuration?: number;
  meetingRoom: {
    id: string;
    url: string;
    accessCode?: string;
    isRecording: boolean;
    isScreenSharing: boolean;
    maxParticipants: number;
  };
  settings: {
    requireWaitingRoom: boolean;
    allowRecording: boolean;
    allowScreenShare: boolean;
    requireAuth: boolean;
    audioOnly: boolean;
    autoMute: boolean;
  };
  notes?: string;
  recording?: {
    id: string;
    url: string;
    duration: number;
    size: number;
    startTime: string;
  };
  createdAt: string;
  updatedAt: string;
}

interface VideoDevice {
  id: string;
  name: string;
  type: "camera" | "microphone" | "speaker";
  isDefault: boolean;
  isEnabled: boolean;
}

export default function VideoConsultation() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [activeTab, setActiveTab] = useState("upcoming");
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [isInCall, setIsInCall] = useState(false);
  const [callSettings, setCallSettings] = useState({
    video: true,
    audio: true,
    recording: false,
    screenShare: false
  });

  // Fetch consultations
  const { data: consultations = [], isLoading } = useQuery({
    queryKey: ["/api/video/consultations"],
    queryFn: () => apiRequest("GET", "/api/video/consultations").then(res => res.json())
  });

  // Fetch video devices
  const { data: devices = [], isLoading: devicesLoading } = useQuery({
    queryKey: ["/api/video/devices"],
    queryFn: () => apiRequest("GET", "/api/video/devices").then(res => res.json())
  });

  // Schedule consultation mutation
  const scheduleConsultationMutation = useMutation({
    mutationFn: (consultationData: any) =>
      apiRequest("POST", "/api/video/consultations", consultationData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/video/consultations"] });
      setShowScheduleDialog(false);
      toast({
        title: "Consultation Scheduled",
        description: "Video consultation has been scheduled successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to schedule consultation. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Start instant meeting mutation
  const startInstantMeetingMutation = useMutation({
    mutationFn: () =>
      apiRequest("POST", "/api/video/instant-meeting"),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/video/consultations"] });
      setIsInCall(true);
      toast({
        title: "Meeting Started",
        description: "Instant video meeting has been started.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to start instant meeting. Please try again.",
        variant: "destructive",
      });
    }
  });

  const mockConsultations: VideoConsultation[] = [
    {
      id: "1",
      title: "Weekly Care Review - Ramesh Patel",
      description: "Regular care plan review and assessment discussion",
      type: "scheduled",
      status: "scheduled",
      participants: [
        {
          id: "1",
          name: "Dr. Priya Sharma",
          role: "Primary Doctor",
          email: "priya.sharma@hospital.com",
          connectionStatus: "disconnected",
          deviceType: "desktop",
          hasVideo: true,
          hasAudio: true
        },
        {
          id: "2",
          name: "Aditi Patel",
          role: "Family Member",
          email: "aditi.patel@email.com",
          connectionStatus: "disconnected",
          deviceType: "mobile",
          hasVideo: false,
          hasAudio: true
        },
        {
          id: "3",
          name: "Nurse Anita",
          role: "Care Coordinator",
          email: "anita.desai@care.com",
          connectionStatus: "disconnected",
          deviceType: "tablet",
          hasVideo: true,
          hasAudio: true
        }
      ],
      host: {
        id: "1",
        name: "Dr. Priya Sharma",
        role: "Primary Doctor"
      },
      scheduledTime: new Date(Date.now() + 3600000).toISOString(),
      duration: 30,
      meetingRoom: {
        id: "room_123",
        url: "https://meet.mycareteam.com/room_123",
        accessCode: "123456",
        isRecording: false,
        isScreenSharing: false,
        maxParticipants: 10
      },
      settings: {
        requireWaitingRoom: true,
        allowRecording: true,
        allowScreenShare: true,
        requireAuth: true,
        audioOnly: false,
        autoMute: true
      },
      createdAt: new Date(Date.now() - 86400000).toISOString(),
      updatedAt: new Date(Date.now() - 86400000).toISOString()
    }
  ];

  const mockDevices: VideoDevice[] = [
    {
      id: "1",
      name: "Built-in Camera",
      type: "camera",
      isDefault: true,
      isEnabled: true
    },
    {
      id: "2",
      name: "Built-in Microphone",
      type: "microphone",
      isDefault: true,
      isEnabled: true
    },
    {
      id: "3",
      name: "Built-in Speakers",
      type: "speaker",
      isDefault: true,
      isEnabled: true
    }
  ];

  const displayConsultations = consultations.length > 0 ? consultations : mockConsultations;
  const displayDevices = devices.length > 0 ? devices : mockDevices;

  const getStatusColor = (status: string) => {
    switch (status) {
      case "scheduled": return "bg-blue-100 text-blue-800";
      case "ongoing": return "bg-green-100 text-green-800";
      case "completed": return "bg-gray-100 text-gray-800";
      case "cancelled": return "bg-red-100 text-red-800";
      case "no_show": return "bg-yellow-100 text-yellow-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "ongoing": return <Video className="h-4 w-4 text-green-600" />;
      case "completed": return <CheckCircle className="h-4 w-4 text-gray-600" />;
      case "cancelled": return <XCircle className="h-4 w-4 text-red-600" />;
      case "no_show": return <AlertCircle className="h-4 w-4 text-yellow-600" />;
      default: return <Clock className="h-4 w-4 text-blue-600" />;
    }
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getConnectionStatusColor = (status: string) => {
    switch (status) {
      case "connected": return "bg-green-100 text-green-800";
      case "joining": return "bg-yellow-100 text-yellow-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied",
      description: "Meeting link copied to clipboard.",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Video Consultation</h3>
          <p className="text-gray-600 dark:text-gray-300">Secure video calls for healthcare consultations</p>
        </div>
        <div className="flex gap-2">
          <Button 
            variant="outline"
            onClick={() => startInstantMeetingMutation.mutate()}
            disabled={startInstantMeetingMutation.isPending}
          >
            <Video className="h-4 w-4 mr-2" />
            Start Instant Meeting
          </Button>
          <Dialog open={showScheduleDialog} onOpenChange={setShowScheduleDialog}>
            <DialogTrigger asChild>
              <Button>
                <Calendar className="h-4 w-4 mr-2" />
                Schedule Consultation
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-2xl">
              <DialogHeader>
                <DialogTitle>Schedule Video Consultation</DialogTitle>
                <DialogDescription>
                  Schedule a video consultation with patients and care team members
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4 max-h-96 overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="title">Consultation Title</Label>
                    <Input placeholder="Enter consultation title" />
                  </div>
                  <div>
                    <Label htmlFor="duration">Duration (minutes)</Label>
                    <Select defaultValue="30">
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="15">15 minutes</SelectItem>
                        <SelectItem value="30">30 minutes</SelectItem>
                        <SelectItem value="45">45 minutes</SelectItem>
                        <SelectItem value="60">1 hour</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea placeholder="Enter consultation description" rows={3} />
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="date">Date</Label>
                    <Input type="date" />
                  </div>
                  <div>
                    <Label htmlFor="time">Time</Label>
                    <Input type="time" />
                  </div>
                </div>
                
                <div>
                  <Label>Participants</Label>
                  <div className="space-y-2 mt-2">
                    <Select>
                      <SelectTrigger>
                        <SelectValue placeholder="Add participants" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="dr-priya">Dr. Priya Sharma</SelectItem>
                        <SelectItem value="nurse-anita">Nurse Anita Desai</SelectItem>
                        <SelectItem value="aditi-patel">Aditi Patel (Family)</SelectItem>
                        <SelectItem value="ramesh-patel">Ramesh Patel (Client)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                
                <div>
                  <Label>Meeting Settings</Label>
                  <div className="space-y-3 mt-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">Require waiting room</Label>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">Allow recording</Label>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">Allow screen sharing</Label>
                      <Switch defaultChecked />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">Auto-mute participants</Label>
                      <Switch defaultChecked />
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button type="submit" onClick={() => setShowScheduleDialog(false)}>
                  Schedule Consultation
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Dialog open={showSettingsDialog} onOpenChange={setShowSettingsDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Video Settings</DialogTitle>
                <DialogDescription>
                  Configure your video consultation preferences
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Camera</Label>
                  <Select defaultValue="1">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {displayDevices.filter(d => d.type === "camera").map((device) => (
                        <SelectItem key={device.id} value={device.id}>
                          {device.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Microphone</Label>
                  <Select defaultValue="2">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {displayDevices.filter(d => d.type === "microphone").map((device) => (
                        <SelectItem key={device.id} value={device.id}>
                          {device.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Speakers</Label>
                  <Select defaultValue="3">
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {displayDevices.filter(d => d.type === "speaker").map((device) => (
                        <SelectItem key={device.id} value={device.id}>
                          {device.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-sm">Start with video off</Label>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label className="text-sm">Start with audio muted</Label>
                    <Switch />
                  </div>
                  <div className="flex items-center justify-between">
                    <Label className="text-sm">Auto-join audio</Label>
                    <Switch defaultChecked />
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => setShowSettingsDialog(false)}>Save Settings</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Active Call Interface */}
      {isInCall && (
        <Card className="border-green-200 bg-green-50">
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-3 h-3 bg-red-500 rounded-full animate-pulse"></div>
                <h3 className="text-lg font-semibold">Active Video Call</h3>
                <Badge className="bg-green-100 text-green-800">00:15:32</Badge>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">3 participants</span>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="aspect-video bg-gray-800 rounded-lg relative overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <Avatar className="h-16 w-16">
                    <AvatarFallback>PS</AvatarFallback>
                  </Avatar>
                </div>
                <div className="absolute bottom-2 left-2 text-white text-sm">Dr. Priya Sharma</div>
                <div className="absolute bottom-2 right-2 flex gap-1">
                  <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                    <Mic className="h-3 w-3 text-white" />
                  </div>
                  <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                    <Video className="h-3 w-3 text-white" />
                  </div>
                </div>
              </div>
              
              <div className="aspect-video bg-gray-800 rounded-lg relative overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <Avatar className="h-16 w-16">
                    <AvatarFallback>AP</AvatarFallback>
                  </Avatar>
                </div>
                <div className="absolute bottom-2 left-2 text-white text-sm">Aditi Patel</div>
                <div className="absolute bottom-2 right-2 flex gap-1">
                  <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                    <Mic className="h-3 w-3 text-white" />
                  </div>
                  <div className="w-6 h-6 bg-gray-500 rounded-full flex items-center justify-center">
                    <VideoOff className="h-3 w-3 text-white" />
                  </div>
                </div>
              </div>
              
              <div className="aspect-video bg-gray-800 rounded-lg relative overflow-hidden">
                <div className="absolute inset-0 flex items-center justify-center">
                  <Avatar className="h-16 w-16">
                    <AvatarFallback>AD</AvatarFallback>
                  </Avatar>
                </div>
                <div className="absolute bottom-2 left-2 text-white text-sm">Nurse Anita</div>
                <div className="absolute bottom-2 right-2 flex gap-1">
                  <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                    <Mic className="h-3 w-3 text-white" />
                  </div>
                  <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                    <Video className="h-3 w-3 text-white" />
                  </div>
                </div>
              </div>
            </div>
            
            <div className="flex items-center justify-center gap-4">
              <Button
                variant={callSettings.video ? "default" : "secondary"}
                size="sm"
                onClick={() => setCallSettings(prev => ({ ...prev, video: !prev.video }))}
              >
                {callSettings.video ? <Video className="h-4 w-4" /> : <VideoOff className="h-4 w-4" />}
              </Button>
              <Button
                variant={callSettings.audio ? "default" : "secondary"}
                size="sm"
                onClick={() => setCallSettings(prev => ({ ...prev, audio: !prev.audio }))}
              >
                {callSettings.audio ? <Mic className="h-4 w-4" /> : <MicOff className="h-4 w-4" />}
              </Button>
              <Button
                variant={callSettings.screenShare ? "default" : "outline"}
                size="sm"
                onClick={() => setCallSettings(prev => ({ ...prev, screenShare: !prev.screenShare }))}
              >
                <ScreenShare className="h-4 w-4" />
              </Button>
              <Button
                variant={callSettings.recording ? "destructive" : "outline"}
                size="sm"
                onClick={() => setCallSettings(prev => ({ ...prev, recording: !prev.recording }))}
              >
                {callSettings.recording ? <Square className="h-4 w-4" /> : <Record className="h-4 w-4" />}
              </Button>
              <Button
                variant="destructive"
                size="sm"
                onClick={() => setIsInCall(false)}
              >
                <PhoneOff className="h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Consultations Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
          <TabsTrigger value="recordings">Recordings</TabsTrigger>
          <TabsTrigger value="devices">Devices</TabsTrigger>
        </TabsList>

        {/* Upcoming Consultations */}
        <TabsContent value="upcoming" className="space-y-4">
          {isLoading ? (
            <div className="text-center py-8">Loading consultations...</div>
          ) : displayConsultations.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <Video className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium mb-2">No upcoming consultations</h3>
                <p className="text-gray-500 mb-4">Schedule your first video consultation</p>
                <Button onClick={() => setShowScheduleDialog(true)}>
                  <Calendar className="h-4 w-4 mr-2" />
                  Schedule Consultation
                </Button>
              </CardContent>
            </Card>
          ) : (
            displayConsultations.map((consultation) => (
              <Card key={consultation.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="text-lg font-semibold">{consultation.title}</h3>
                        <Badge className={getStatusColor(consultation.status)}>
                          {consultation.status}
                        </Badge>
                        {getStatusIcon(consultation.status)}
                      </div>
                      {consultation.description && (
                        <p className="text-gray-600 mb-3">{consultation.description}</p>
                      )}
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600 mb-4">
                        <div className="flex items-center gap-2">
                          <Calendar className="h-4 w-4" />
                          <span>{formatDateTime(consultation.scheduledTime)}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Clock className="h-4 w-4" />
                          <span>{consultation.duration} minutes</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          <span>{consultation.participants.length} participants</span>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <Label className="text-sm font-medium">Participants:</Label>
                        <div className="flex flex-wrap gap-2">
                          {consultation.participants.map((participant) => (
                            <div key={participant.id} className="flex items-center gap-2 bg-gray-100 rounded-full px-3 py-1">
                              <Avatar className="h-6 w-6">
                                <AvatarImage src={participant.avatar} />
                                <AvatarFallback className="text-xs">{participant.name.charAt(0)}</AvatarFallback>
                              </Avatar>
                              <span className="text-sm">{participant.name}</span>
                              <Badge variant="outline" className="text-xs">
                                {participant.role}
                              </Badge>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                    
                    <div className="flex flex-col gap-2">
                      {consultation.status === "scheduled" && (
                        <Button className="bg-green-600 hover:bg-green-700">
                          <Video className="h-4 w-4 mr-2" />
                          Join Meeting
                        </Button>
                      )}
                      <Button variant="outline" size="sm">
                        <Settings className="h-4 w-4 mr-2" />
                        Settings
                      </Button>
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => copyToClipboard(consultation.meetingRoom.url)}
                      >
                        <Copy className="h-4 w-4 mr-2" />
                        Copy Link
                      </Button>
                    </div>
                  </div>
                  
                  {consultation.meetingRoom.accessCode && (
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-blue-800">Meeting Access Code</p>
                          <p className="text-lg font-mono text-blue-600">{consultation.meetingRoom.accessCode}</p>
                        </div>
                        <Button 
                          variant="outline" 
                          size="sm"
                          onClick={() => copyToClipboard(consultation.meetingRoom.accessCode!)}
                        >
                          <Copy className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            ))
          )}
        </TabsContent>

        {/* Completed Consultations */}
        <TabsContent value="completed" className="space-y-4">
          <Card>
            <CardContent className="p-8 text-center">
              <CheckCircle className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium mb-2">No completed consultations</h3>
              <p className="text-gray-500">Completed consultations will appear here</p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Recordings */}
        <TabsContent value="recordings" className="space-y-4">
          <Card>
            <CardContent className="p-8 text-center">
              <Play className="h-12 w-12 mx-auto mb-4 text-gray-400" />
              <h3 className="text-lg font-medium mb-2">No recordings available</h3>
              <p className="text-gray-500">Meeting recordings will appear here when available</p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Device Settings */}
        <TabsContent value="devices" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Audio & Video Devices</CardTitle>
              <CardDescription>
                Configure your camera, microphone, and speaker settings
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {displayDevices.map((device) => (
                <div key={device.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center gap-3">
                    {device.type === "camera" && <Camera className="h-5 w-5" />}
                    {device.type === "microphone" && <Mic className="h-5 w-5" />}
                    {device.type === "speaker" && <Volume2 className="h-5 w-5" />}
                    <div>
                      <h4 className="font-medium">{device.name}</h4>
                      <p className="text-sm text-gray-500 capitalize">{device.type}</p>
                    </div>
                    {device.isDefault && (
                      <Badge variant="outline">Default</Badge>
                    )}
                  </div>
                  <div className="flex items-center gap-4">
                    <Switch checked={device.isEnabled} />
                    <Button variant="outline" size="sm">Test</Button>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}