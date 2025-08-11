import React, { useState, useRef, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Progress } from "@/components/ui/progress";
import { 
  Mic, 
  MicOff, 
  Play, 
  Pause, 
  Square, 
  Download, 
  Upload, 
  Trash2,
  Edit,
  FileAudio,
  Settings,
  Volume2,
  VolumeX,
  Clock,
  FileText,
  Search,
  Filter,
  Plus,
  RotateCcw,
  Share2,
  Tag
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface VoiceNote {
  id: string;
  title: string;
  filename: string;
  duration: number; // in seconds
  size: number; // in bytes
  url: string;
  waveformUrl?: string;
  recordingDate: string;
  recordedBy: string;
  transcription?: {
    text: string;
    confidence: number;
    language: string;
    processingStatus: "pending" | "processing" | "completed" | "failed";
    keywords?: string[];
  };
  associatedWith?: {
    entityType: "patient" | "care_plan" | "medication" | "appointment" | "incident" | "meeting";
    entityId: string;
    entityName: string;
  };
  tags: string[];
  isPrivate: boolean;
  quality: "low" | "medium" | "high";
  format: "webm" | "mp3" | "wav" | "m4a";
  notes?: string;
  shared?: Array<{
    userId: string;
    userName: string;
    sharedDate: string;
    permissions: "view" | "edit";
  }>;
}

interface RecordingSession {
  id: string;
  status: "recording" | "paused" | "stopped" | "processing";
  startTime: string;
  duration: number;
  currentLevel: number; // audio level 0-100
  quality: "low" | "medium" | "high";
  chunks: Blob[];
}

interface VoiceSettings {
  defaultQuality: "low" | "medium" | "high";
  autoTranscription: boolean;
  noiseReduction: boolean;
  autoGainControl: boolean;
  maxRecordingDuration: number; // in minutes
  transcriptionLanguage: string;
  saveFormat: "webm" | "mp3" | "wav";
  enableKeywordExtraction: boolean;
  autoSave: boolean;
  storageLocation: "local" | "cloud";
}

export default function VoiceNotesRecording() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const audioPlayerRef = useRef<HTMLAudioElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [currentSession, setCurrentSession] = useState<RecordingSession | null>(null);
  const [audioLevel, setAudioLevel] = useState(0);
  const [recordingDuration, setRecordingDuration] = useState(0);
  const [showSettingsDialog, setShowSettingsDialog] = useState(false);
  const [showTranscriptionDialog, setShowTranscriptionDialog] = useState(false);
  const [selectedNote, setSelectedNote] = useState<VoiceNote | null>(null);
  const [playingNoteId, setPlayingNoteId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [filterTag, setFilterTag] = useState("all");

  // Check audio support
  const [audioSupported] = useState(
    'mediaDevices' in navigator && 'getUserMedia' in navigator.mediaDevices
  );

  // Fetch voice notes
  const { data: voiceNotes = [], isLoading: notesLoading } = useQuery({
    queryKey: ["/api/mobile/voice-notes"],
    queryFn: () => apiRequest("GET", "/api/mobile/voice-notes").then(res => res.json())
  });

  // Fetch voice settings
  const { data: settings, isLoading: settingsLoading } = useQuery({
    queryKey: ["/api/mobile/voice-settings"],
    queryFn: () => apiRequest("GET", "/api/mobile/voice-settings").then(res => res.json())
  });

  // Upload voice note mutation
  const uploadNoteMutation = useMutation({
    mutationFn: (noteData: FormData) =>
      apiRequest("POST", "/api/mobile/voice-notes/upload", noteData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mobile/voice-notes"] });
      toast({
        title: "Voice Note Saved",
        description: "Voice note has been saved successfully.",
      });
    },
    onError: () => {
      toast({
        title: "Save Failed",
        description: "Failed to save voice note. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Request transcription mutation
  const requestTranscriptionMutation = useMutation({
    mutationFn: (noteId: string) =>
      apiRequest("POST", `/api/mobile/voice-notes/${noteId}/transcribe`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/mobile/voice-notes"] });
      toast({
        title: "Transcription Started",
        description: "Voice note transcription has been initiated.",
      });
    },
    onError: () => {
      toast({
        title: "Transcription Failed",
        description: "Failed to start transcription. Please try again.",
        variant: "destructive",
      });
    }
  });

  const mockVoiceNotes: VoiceNote[] = [
    {
      id: "1",
      title: "Patient Assessment Notes - Ramesh Patel",
      filename: "assessment_ramesh_2025_01_11.webm",
      duration: 185, // 3:05
      size: 2048576, // 2MB
      url: "/uploads/voice/assessment_ramesh_2025_01_11.webm",
      recordingDate: "2025-01-11T14:30:00Z",
      recordedBy: "Dr. Priya Sharma",
      transcription: {
        text: "Patient Ramesh Patel, 65 years old, diabetes management follow-up. Blood glucose levels have been stable over the past week, averaging 145 mg/dL. Patient reports good adherence to medication schedule. Recommending continuation of current Metformin dosage, 500mg twice daily. Next appointment scheduled in two weeks.",
        confidence: 0.92,
        language: "en-US",
        processingStatus: "completed",
        keywords: ["diabetes", "blood glucose", "Metformin", "medication adherence"]
      },
      associatedWith: {
        entityType: "patient",
        entityId: "patient_123",
        entityName: "Ramesh Patel"
      },
      tags: ["assessment", "diabetes", "follow-up"],
      isPrivate: true,
      quality: "high",
      format: "webm",
      notes: "Important follow-up for diabetes management"
    },
    {
      id: "2",
      title: "Care Plan Discussion",
      filename: "care_plan_discussion.webm",
      duration: 127, // 2:07
      size: 1536000, // 1.5MB
      url: "/uploads/voice/care_plan_discussion.webm",
      recordingDate: "2025-01-11T10:15:00Z",
      recordedBy: "Nurse Anita Desai",
      transcription: {
        text: "Discussed care plan modifications with patient family. They are comfortable with the new physical therapy schedule. Physical therapist will visit twice weekly starting next Monday. Family expressed concerns about medication timing which we addressed.",
        confidence: 0.88,
        language: "en-US",
        processingStatus: "completed",
        keywords: ["care plan", "physical therapy", "family", "medication timing"]
      },
      associatedWith: {
        entityType: "care_plan",
        entityId: "plan_456",
        entityName: "Post-Surgery Rehabilitation Plan"
      },
      tags: ["care_plan", "family_meeting", "physical_therapy"],
      isPrivate: false,
      quality: "medium",
      format: "webm",
      shared: [
        {
          userId: "user_002",
          userName: "Physical Therapist",
          sharedDate: "2025-01-11T11:00:00Z",
          permissions: "view"
        }
      ]
    },
    {
      id: "3",
      title: "Medication Instructions",
      filename: "medication_instructions.webm",
      duration: 95, // 1:35
      size: 1024000, // 1MB
      url: "/uploads/voice/medication_instructions.webm",
      recordingDate: "2025-01-10T16:45:00Z",
      recordedBy: "Pharmacist Raj Patel",
      transcription: {
        processingStatus: "processing",
        text: "",
        confidence: 0,
        language: "en-US"
      },
      associatedWith: {
        entityType: "medication",
        entityId: "med_789",
        entityName: "Evening Medication Schedule"
      },
      tags: ["medication", "instructions", "pharmacy"],
      isPrivate: false,
      quality: "high",
      format: "webm"
    }
  ];

  const mockSettings: VoiceSettings = {
    defaultQuality: "high",
    autoTranscription: true,
    noiseReduction: true,
    autoGainControl: true,
    maxRecordingDuration: 30,
    transcriptionLanguage: "en-US",
    saveFormat: "webm",
    enableKeywordExtraction: true,
    autoSave: true,
    storageLocation: "cloud"
  };

  const displayNotes = voiceNotes.length > 0 ? voiceNotes : mockVoiceNotes;
  const displaySettings = settings || mockSettings;

  // Start recording
  const startRecording = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        audio: {
          echoCancellation: true,
          noiseSuppression: displaySettings.noiseReduction,
          autoGainControl: displaySettings.autoGainControl
        } 
      });

      // Set up audio context for level monitoring
      const audioContext = new AudioContext();
      const analyser = audioContext.createAnalyser();
      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);
      
      audioContextRef.current = audioContext;
      analyserRef.current = analyser;

      // Set up media recorder
      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: 'audio/webm;codecs=opus'
      });
      
      const chunks: Blob[] = [];
      
      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunks.push(event.data);
        }
      };
      
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: 'audio/webm' });
        saveRecording(blob);
        stream.getTracks().forEach(track => track.stop());
      };
      
      mediaRecorderRef.current = mediaRecorder;
      
      // Start recording
      mediaRecorder.start();
      setIsRecording(true);
      setIsPaused(false);
      
      const session: RecordingSession = {
        id: Date.now().toString(),
        status: "recording",
        startTime: new Date().toISOString(),
        duration: 0,
        currentLevel: 0,
        quality: displaySettings.defaultQuality,
        chunks
      };
      setCurrentSession(session);
      
      // Start duration counter
      const startTime = Date.now();
      const interval = setInterval(() => {
        if (mediaRecorderRef.current?.state === 'recording') {
          const duration = Math.floor((Date.now() - startTime) / 1000);
          setRecordingDuration(duration);
          
          // Auto-stop if max duration reached
          if (duration >= displaySettings.maxRecordingDuration * 60) {
            stopRecording();
            clearInterval(interval);
          }
        } else {
          clearInterval(interval);
        }
      }, 1000);
      
      // Monitor audio level
      const monitorLevel = () => {
        if (analyserRef.current) {
          const bufferLength = analyserRef.current.frequencyBinCount;
          const dataArray = new Uint8Array(bufferLength);
          analyserRef.current.getByteFrequencyData(dataArray);
          
          const average = dataArray.reduce((a, b) => a + b) / bufferLength;
          setAudioLevel(average);
          
          if (isRecording) {
            requestAnimationFrame(monitorLevel);
          }
        }
      };
      monitorLevel();
      
      toast({
        title: "Recording Started",
        description: "Voice note recording has begun.",
      });
      
    } catch (error) {
      console.error('Error starting recording:', error);
      toast({
        title: "Recording Error",
        description: "Failed to start recording. Please check microphone permissions.",
        variant: "destructive",
      });
    }
  }, [isRecording, displaySettings]);

  // Stop recording
  const stopRecording = useCallback(() => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    
    if (audioContextRef.current) {
      audioContextRef.current.close();
    }
    
    setIsRecording(false);
    setIsPaused(false);
    setCurrentSession(null);
    setRecordingDuration(0);
    setAudioLevel(0);
    
    toast({
      title: "Recording Stopped",
      description: "Voice note recording has been saved.",
    });
  }, []);

  // Pause/Resume recording
  const togglePauseRecording = useCallback(() => {
    if (!mediaRecorderRef.current) return;
    
    if (mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.pause();
      setIsPaused(true);
    } else if (mediaRecorderRef.current.state === 'paused') {
      mediaRecorderRef.current.resume();
      setIsPaused(false);
    }
  }, []);

  // Save recording
  const saveRecording = useCallback((blob: Blob) => {
    const formData = new FormData();
    formData.append('audio', blob, `voice_note_${Date.now()}.webm`);
    formData.append('duration', recordingDuration.toString());
    formData.append('quality', displaySettings.defaultQuality);
    formData.append('autoTranscription', displaySettings.autoTranscription.toString());
    
    uploadNoteMutation.mutate(formData);
  }, [recordingDuration, displaySettings, uploadNoteMutation]);

  // Play audio
  const playAudio = useCallback((note: VoiceNote) => {
    if (audioPlayerRef.current) {
      if (playingNoteId === note.id) {
        audioPlayerRef.current.pause();
        setPlayingNoteId(null);
      } else {
        audioPlayerRef.current.src = note.url;
        audioPlayerRef.current.play();
        setPlayingNoteId(note.id);
        
        audioPlayerRef.current.onended = () => {
          setPlayingNoteId(null);
        };
      }
    }
  }, [playingNoteId]);

  // Handle file upload
  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('audio', file);
    formData.append('filename', file.name);
    formData.append('size', file.size.toString());
    
    uploadNoteMutation.mutate(formData);
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-green-100 text-green-800";
      case "processing": return "bg-blue-100 text-blue-800";
      case "pending": return "bg-yellow-100 text-yellow-800";
      case "failed": return "bg-red-100 text-red-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const filteredNotes = displayNotes.filter(note => {
    const matchesSearch = note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         note.transcription?.text.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         note.recordedBy.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesFilter = filterTag === "all" || note.tags.includes(filterTag);
    
    return matchesSearch && matchesFilter;
  });

  const allTags = Array.from(new Set(displayNotes.flatMap(note => note.tags)));

  return (
    <div className="space-y-6">
      {/* Header with Recording Controls */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Voice Notes Recording</h3>
          <p className="text-gray-600 dark:text-gray-300">Record, transcribe, and manage voice notes for healthcare documentation</p>
        </div>
        <div className="flex gap-2">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileUpload}
            accept="audio/*"
            className="hidden"
          />
          <Button 
            variant="outline"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload className="h-4 w-4 mr-2" />
            Upload Audio
          </Button>
          
          <Dialog open={showSettingsDialog} onOpenChange={setShowSettingsDialog}>
            <DialogTrigger asChild>
              <Button variant="outline">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Voice Recording Settings</DialogTitle>
                <DialogDescription>
                  Configure voice recording and transcription preferences
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label>Default Quality</Label>
                  <Select defaultValue={displaySettings.defaultQuality}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="low">Low (32kbps)</SelectItem>
                      <SelectItem value="medium">Medium (64kbps)</SelectItem>
                      <SelectItem value="high">High (128kbps)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div>
                  <Label>Max Recording Duration (minutes)</Label>
                  <Input type="number" min="1" max="120" defaultValue={displaySettings.maxRecordingDuration} />
                </div>
                
                <div>
                  <Label>Transcription Language</Label>
                  <Select defaultValue={displaySettings.transcriptionLanguage}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="en-US">English (US)</SelectItem>
                      <SelectItem value="en-IN">English (India)</SelectItem>
                      <SelectItem value="hi-IN">Hindi</SelectItem>
                      <SelectItem value="ta-IN">Tamil</SelectItem>
                      <SelectItem value="te-IN">Telugu</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                
                <div className="space-y-3">
                  <Label>Audio Processing</Label>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">Auto Transcription</Label>
                      <input type="checkbox" defaultChecked={displaySettings.autoTranscription} />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">Noise Reduction</Label>
                      <input type="checkbox" defaultChecked={displaySettings.noiseReduction} />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">Auto Gain Control</Label>
                      <input type="checkbox" defaultChecked={displaySettings.autoGainControl} />
                    </div>
                    <div className="flex items-center justify-between">
                      <Label className="text-sm">Keyword Extraction</Label>
                      <input type="checkbox" defaultChecked={displaySettings.enableKeywordExtraction} />
                    </div>
                  </div>
                </div>
              </div>
              <DialogFooter>
                <Button onClick={() => setShowSettingsDialog(false)}>
                  Save Settings
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Audio Not Supported Alert */}
      {!audioSupported && (
        <Alert className="border-orange-200 bg-orange-50">
          <MicOff className="h-4 w-4 text-orange-600" />
          <AlertTitle className="text-orange-800">Audio Not Supported</AlertTitle>
          <AlertDescription className="text-orange-700">
            Audio recording is not available in this browser. Please use a modern browser or mobile device.
          </AlertDescription>
        </Alert>
      )}

      {/* Recording Interface */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Mic className="h-5 w-5" />
            Voice Recording
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Recording Controls */}
          <div className="flex flex-col items-center space-y-4">
            <div className="flex items-center gap-4">
              {!isRecording ? (
                <Button 
                  size="lg"
                  onClick={startRecording}
                  disabled={!audioSupported}
                  className="rounded-full w-16 h-16 p-0 bg-red-600 hover:bg-red-700"
                >
                  <Mic className="h-6 w-6" />
                </Button>
              ) : (
                <>
                  <Button 
                    size="lg"
                    onClick={togglePauseRecording}
                    className="rounded-full w-12 h-12 p-0"
                    variant="outline"
                  >
                    {isPaused ? <Play className="h-5 w-5" /> : <Pause className="h-5 w-5" />}
                  </Button>
                  
                  <Button 
                    size="lg"
                    onClick={stopRecording}
                    className="rounded-full w-16 h-16 p-0 bg-gray-600 hover:bg-gray-700"
                  >
                    <Square className="h-6 w-6" />
                  </Button>
                </>
              )}
            </div>
            
            {isRecording && (
              <div className="text-center space-y-2">
                <div className="text-2xl font-mono font-bold text-red-600">
                  {formatDuration(recordingDuration)}
                </div>
                <div className="flex items-center gap-2">
                  <Volume2 className="h-4 w-4 text-gray-500" />
                  <div className="w-32 bg-gray-200 rounded-full h-2">
                    <div 
                      className="bg-red-500 h-2 rounded-full transition-all duration-100"
                      style={{ width: `${Math.min(audioLevel, 100)}%` }}
                    />
                  </div>
                  <span className="text-sm text-gray-500">{Math.round(audioLevel)}%</span>
                </div>
                <Badge className={isPaused ? "bg-yellow-100 text-yellow-800" : "bg-red-100 text-red-800"}>
                  {isPaused ? "Paused" : "Recording"}
                </Badge>
              </div>
            )}
          </div>
          
          {/* Recording Status */}
          {currentSession && (
            <div className="text-center text-sm text-gray-600">
              Quality: {currentSession.quality} • 
              Max duration: {displaySettings.maxRecordingDuration} minutes
            </div>
          )}
        </CardContent>
      </Card>

      {/* Voice Notes Management */}
      <div className="space-y-4">
        {/* Search and Filter */}
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
            <Input 
              placeholder="Search voice notes..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Select value={filterTag} onValueChange={setFilterTag}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Tags</SelectItem>
              {allTags.map((tag) => (
                <SelectItem key={tag} value={tag}>
                  {tag}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Voice Notes List */}
        <div className="space-y-4">
          {notesLoading ? (
            <div className="text-center py-8">Loading voice notes...</div>
          ) : filteredNotes.length === 0 ? (
            <Card>
              <CardContent className="p-8 text-center">
                <FileAudio className="h-12 w-12 mx-auto mb-4 text-gray-400" />
                <h3 className="text-lg font-medium mb-2">No voice notes found</h3>
                <p className="text-gray-500 mb-4">
                  {searchTerm || filterTag !== "all" 
                    ? "Try adjusting your search or filter criteria"
                    : "Start recording voice notes for healthcare documentation"
                  }
                </p>
                {!searchTerm && filterTag === "all" && (
                  <Button onClick={startRecording} disabled={!audioSupported}>
                    <Mic className="h-4 w-4 mr-2" />
                    Record First Note
                  </Button>
                )}
              </CardContent>
            </Card>
          ) : (
            filteredNotes.map((note) => (
              <Card key={note.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h4 className="font-medium text-lg">{note.title}</h4>
                        {note.isPrivate && (
                          <Badge variant="outline" className="text-xs">Private</Badge>
                        )}
                        <Badge variant="outline" className="text-xs">
                          {note.quality}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm text-gray-600 mb-4">
                        <div>
                          <strong>Duration:</strong> {formatDuration(note.duration)}
                        </div>
                        <div>
                          <strong>Size:</strong> {formatFileSize(note.size)}
                        </div>
                        <div>
                          <strong>Recorded:</strong> {new Date(note.recordingDate).toLocaleDateString()}
                        </div>
                      </div>
                      
                      <div className="mb-4">
                        <strong>Recorded by:</strong> {note.recordedBy}
                      </div>
                      
                      {note.associatedWith && (
                        <div className="mb-4">
                          <Badge className="bg-blue-100 text-blue-800">
                            {note.associatedWith.entityType}: {note.associatedWith.entityName}
                          </Badge>
                        </div>
                      )}
                      
                      {note.transcription && (
                        <div className="mb-4">
                          <div className="flex items-center gap-2 mb-2">
                            <h5 className="font-medium">Transcription</h5>
                            <Badge className={getStatusColor(note.transcription.processingStatus)}>
                              {note.transcription.processingStatus}
                            </Badge>
                            {note.transcription.confidence > 0 && (
                              <Badge variant="outline" className="text-xs">
                                {Math.round(note.transcription.confidence * 100)}% confidence
                              </Badge>
                            )}
                          </div>
                          
                          {note.transcription.processingStatus === "completed" && note.transcription.text ? (
                            <div className="bg-gray-50 p-3 rounded text-sm max-h-32 overflow-y-auto">
                              {note.transcription.text}
                            </div>
                          ) : note.transcription.processingStatus === "processing" ? (
                            <div className="flex items-center gap-2 text-sm text-blue-600">
                              <div className="animate-spin w-4 h-4 border-2 border-blue-600 border-t-transparent rounded-full"></div>
                              Processing transcription...
                            </div>
                          ) : note.transcription.processingStatus === "failed" ? (
                            <div className="text-sm text-red-600">
                              Transcription failed. Try again.
                            </div>
                          ) : (
                            <div className="text-sm text-yellow-600">
                              Transcription pending...
                            </div>
                          )}
                          
                          {note.transcription.keywords && note.transcription.keywords.length > 0 && (
                            <div className="mt-2">
                              <h6 className="text-xs font-medium text-gray-700 mb-1">Keywords:</h6>
                              <div className="flex flex-wrap gap-1">
                                {note.transcription.keywords.map((keyword) => (
                                  <Badge key={keyword} variant="outline" className="text-xs">
                                    {keyword}
                                  </Badge>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                      
                      {note.tags.length > 0 && (
                        <div className="mb-4">
                          <div className="flex flex-wrap gap-1">
                            {note.tags.map((tag) => (
                              <Badge key={tag} variant="outline" className="text-xs">
                                <Tag className="h-3 w-3 mr-1" />
                                {tag}
                              </Badge>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      {note.notes && (
                        <div className="mb-4">
                          <h5 className="font-medium text-sm mb-1">Notes:</h5>
                          <p className="text-sm text-gray-600">{note.notes}</p>
                        </div>
                      )}
                      
                      {note.shared && note.shared.length > 0 && (
                        <div className="mb-4">
                          <h5 className="font-medium text-sm mb-2">Shared with:</h5>
                          <div className="space-y-1">
                            {note.shared.map((share, index) => (
                              <div key={index} className="flex items-center justify-between text-sm">
                                <span>{share.userName}</span>
                                <Badge variant="outline" className="text-xs">
                                  {share.permissions}
                                </Badge>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  <div className="flex gap-2 pt-4 border-t">
                    <Button 
                      size="sm"
                      onClick={() => playAudio(note)}
                      className="flex items-center gap-2"
                    >
                      {playingNoteId === note.id ? (
                        <>
                          <Pause className="h-3 w-3" />
                          Pause
                        </>
                      ) : (
                        <>
                          <Play className="h-3 w-3" />
                          Play
                        </>
                      )}
                    </Button>
                    
                    <Button variant="outline" size="sm">
                      <Download className="h-3 w-3 mr-1" />
                      Download
                    </Button>
                    
                    {(!note.transcription || note.transcription.processingStatus === "failed") && (
                      <Button 
                        variant="outline" 
                        size="sm"
                        onClick={() => requestTranscriptionMutation.mutate(note.id)}
                        disabled={requestTranscriptionMutation.isPending}
                      >
                        <FileText className="h-3 w-3 mr-1" />
                        Transcribe
                      </Button>
                    )}
                    
                    <Button variant="outline" size="sm">
                      <Share2 className="h-3 w-3 mr-1" />
                      Share
                    </Button>
                    
                    <Button variant="outline" size="sm">
                      <Edit className="h-3 w-3 mr-1" />
                      Edit
                    </Button>
                    
                    <Button variant="outline" size="sm">
                      <Trash2 className="h-3 w-3 mr-1" />
                      Delete
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Hidden audio player for playback */}
      <audio ref={audioPlayerRef} className="hidden" />
    </div>
  );
}